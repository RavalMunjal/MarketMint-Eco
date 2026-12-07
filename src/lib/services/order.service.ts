import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import { canTransitionOrder } from "@/lib/order-status";
import { calculateShippingFee } from "@/lib/shipping";
import { resolveProductVariant } from "@/lib/services/cart.service";
import { escapeRegex } from "@/lib/services/product.service";
import { isValidObjectId } from "@/lib/validations/common";
import type { AuthenticatedUser } from "@/lib/auth-helpers";
import type { OrderDTO, OrderStatus, ShippingAddressDTO } from "@/types";

export class ServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function serializeOrder(doc: {
  _id: { toString(): string };
  orderNumber: string;
  user:
    | { toString(): string }
    | { _id: { toString(): string }; name?: string; email?: string };
  items: Array<{
    product: { toString(): string };
    name: string;
    image?: string;
    price: number;
    variant?: string;
    quantity: number;
  }>;
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    changedBy: { toString(): string };
    changedByName: string;
    role: "USER" | "ADMIN";
    note?: string;
    changedAt: Date | string;
  }>;
  deliveredAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}): OrderDTO {
  const populatedUser =
    typeof doc.user === "object" && doc.user !== null && "_id" in doc.user
      ? doc.user
      : null;

  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    userId: populatedUser
      ? populatedUser._id.toString()
      : doc.user.toString(),
    customerName: populatedUser?.name,
    customerEmail: populatedUser?.email,
    items: doc.items.map((item) => ({
      productId: item.product.toString(),
      name: item.name,
      image: item.image || "",
      price: item.price,
      variant: item.variant || "",
      quantity: item.quantity,
    })),
    shippingAddress: {
      fullName: doc.shippingAddress.fullName,
      phone: doc.shippingAddress.phone,
      addressLine: doc.shippingAddress.addressLine,
      city: doc.shippingAddress.city,
      state: doc.shippingAddress.state,
      pincode: doc.shippingAddress.pincode,
    },
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    statusHistory: (doc.statusHistory || []).map((entry) => ({
      status: entry.status,
      changedBy: entry.changedBy.toString(),
      changedByName: entry.changedByName,
      role: entry.role,
      note: entry.note || "",
      changedAt: new Date(entry.changedAt).toISOString(),
    })),
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt).toISOString()
      : null,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MM-${y}${m}${d}-${rand}`;
}

export async function createOrderFromUserCart(
  actorUser: AuthenticatedUser,
  shippingAddress: ShippingAddressDTO
): Promise<OrderDTO> {
  await connectToDatabase();
  const session = await mongoose.startSession();

  try {
    let createdOrderDoc: OrderDTO | null = null;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: actorUser.id }).session(session);
      if (!cart || cart.items.length === 0) {
        throw new ServiceError("Your cart is empty.", 400);
      }

      const productIds = cart.items.map((item) => item.product);
      const products = await Product.find({ _id: { $in: productIds } }).session(
        session
      );
      const productMap = new Map(
        products.map((product) => [product._id.toString(), product])
      );

      const snapshotItems: Array<{
        product: mongoose.Types.ObjectId;
        name: string;
        image: string;
        price: number;
        variant: string;
        quantity: number;
      }> = [];

      // Group requested quantities per product so shared-stock variants are checked accurately
      const productTotals = new Map<string, number>();
      let subtotal = 0;

      for (const cartItem of cart.items) {
        const productId = cartItem.product.toString();
        const product = productMap.get(productId);

        if (!product || !product.isActive) {
          throw new ServiceError(
            "One or more products in your cart are no longer available.",
            409
          );
        }

        const resolved = resolveProductVariant(product, cartItem.variant || "");
        if (!resolved.valid) {
          throw new ServiceError(
            `Selected variant for "${product.name}" is no longer available.`,
            409
          );
        }

        if (cartItem.quantity < 1 || resolved.stock < cartItem.quantity) {
          throw new ServiceError(
            `Insufficient stock for "${product.name}". Only ${resolved.stock} available.`,
            409
          );
        }

        const prevTotal = productTotals.get(productId) || 0;
        const nextTotal = prevTotal + cartItem.quantity;
        if (nextTotal > product.stock) {
          throw new ServiceError(
            `Insufficient total stock for "${product.name}". Only ${product.stock} available.`,
            409
          );
        }
        productTotals.set(productId, nextTotal);

        subtotal += resolved.price * cartItem.quantity;
        snapshotItems.push({
          product: product._id,
          name: product.name,
          image: product.images[0] || "",
          price: resolved.price,
          variant: resolved.variantName,
          quantity: cartItem.quantity,
        });
      }

      // Conditional atomic stock decrements to prevent overselling
      for (const [productId, totalQty] of productTotals.entries()) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: totalQty },
          },
          { $inc: { stock: -totalQty } },
          { session, new: true }
        );

        if (!updatedProduct) {
          throw new ServiceError(
            "Stock changed while placing your order. Please review your cart.",
            409
          );
        }
      }

      // Decrement variant-level stock if the product tracks stock per variant
      for (const item of snapshotItems) {
        if (!item.variant) continue;
        const product = productMap.get(item.product.toString());
        const matchedVariant = product?.variants.find(
          (v) => v.name === item.variant
        );
        if (matchedVariant && typeof matchedVariant.stock === "number") {
          const variantUpdate = await Product.findOneAndUpdate(
            {
              _id: item.product,
              variants: {
                $elemMatch: {
                  name: item.variant,
                  stock: { $gte: item.quantity },
                },
              },
            },
            { $inc: { "variants.$.stock": -item.quantity } },
            { session, new: true }
          );
          if (!variantUpdate) {
            throw new ServiceError(
              `Variant "${item.variant}" of "${item.name}" is out of stock.`,
              409
            );
          }
        }
      }

      const shippingFee = calculateShippingFee(subtotal);
      const total = subtotal + shippingFee;

      const createdOrders = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            user: new mongoose.Types.ObjectId(actorUser.id),
            items: snapshotItems,
            shippingAddress,
            subtotal,
            shippingFee,
            total,
            paymentMethod: "COD",
            status: "PENDING",
            statusHistory: [
              {
                status: "PENDING",
                changedBy: new mongoose.Types.ObjectId(actorUser.id),
                changedByName: actorUser.name,
                role: actorUser.role,
                note: "Order placed (Cash on Delivery)",
                changedAt: new Date(),
              },
            ],
            deliveredAt: null,
          },
        ],
        { session }
      );

      await Cart.updateOne(
        { user: actorUser.id },
        { $set: { items: [] } },
        { session }
      );

      createdOrderDoc = serializeOrder(createdOrders[0].toObject());
    });

    if (!createdOrderDoc) {
      throw new ServiceError("Could not create order.", 500);
    }

    return createdOrderDoc;
  } finally {
    await session.endSession();
  }
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorUser: AuthenticatedUser;
  reason?: string;
}): Promise<OrderDTO> {
  const { orderId, nextStatus, actorUser, reason } = params;

  if (!isValidObjectId(orderId)) {
    throw new ServiceError("Invalid order ID.", 400);
  }

  await connectToDatabase();
  const session = await mongoose.startSession();

  try {
    let updatedOrderDto: OrderDTO | null = null;

    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order) {
        throw new ServiceError("Order not found.", 404);
      }

      if (
        actorUser.role !== "ADMIN" &&
        order.user.toString() !== actorUser.id
      ) {
        throw new ServiceError("You do not have access to this order.", 403);
      }

      const check = canTransitionOrder({
        currentStatus: order.status,
        nextStatus,
        role: actorUser.role,
        deliveredAt: order.deliveredAt,
        reason,
      });

      if (!check.allowed) {
        throw new ServiceError(
          check.error || "Invalid order status change.",
          409
        );
      }

      const now = new Date();
      const noteText =
        reason && reason.trim()
          ? reason.trim()
          : `Status updated to ${nextStatus}`;

      const updateFields: Record<string, unknown> = {
        status: nextStatus,
      };
      if (nextStatus === "DELIVERED") {
        updateFields.deliveredAt = now;
      }

      // Conditional update ensures concurrent requests cannot double-transition or double-restore stock
      const updatedOrder = await Order.findOneAndUpdate(
        {
          _id: order._id,
          status: order.status,
        },
        {
          $set: updateFields,
          $push: {
            statusHistory: {
              status: nextStatus,
              changedBy: new mongoose.Types.ObjectId(actorUser.id),
              changedByName: actorUser.name,
              role: actorUser.role,
              note: noteText,
              changedAt: now,
            },
          },
        },
        { session, new: true }
      ).populate("user", "name email");

      if (!updatedOrder) {
        throw new ServiceError(
          "Order status was updated by another request. Please refresh.",
          409
        );
      }

      // Restore stock only for CANCELLED, REJECTED, or RETURNED
      if (
        nextStatus === "CANCELLED" ||
        nextStatus === "REJECTED" ||
        nextStatus === "RETURNED"
      ) {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );

          if (item.variant) {
            await Product.updateOne(
              {
                _id: item.product,
                variants: {
                  $elemMatch: {
                    name: item.variant,
                    stock: { $exists: true },
                  },
                },
              },
              { $inc: { "variants.$.stock": item.quantity } },
              { session }
            );
          }
        }
      }

      // Record RevenueEntry ledger entries cleanly without duplicates
      if (nextStatus === "DELIVERED") {
        const existingSale = await RevenueEntry.findOne({
          order: order._id,
          type: "SALE",
        }).session(session);

        if (!existingSale && order.total > 0) {
          await RevenueEntry.create(
            [
              {
                order: order._id,
                type: "SALE",
                amount: order.total,
                createdAt: now,
              },
            ],
            { session }
          );
        }
      }

      if (nextStatus === "RETURNED") {
        const existingRefund = await RevenueEntry.findOne({
          order: order._id,
          type: "REFUND",
        }).session(session);

        if (!existingRefund && order.total > 0) {
          await RevenueEntry.create(
            [
              {
                order: order._id,
                type: "REFUND",
                amount: -Math.abs(order.total),
                createdAt: now,
              },
            ],
            { session }
          );
        }
      }

      updatedOrderDto = serializeOrder(updatedOrder.toObject());
    });

    if (!updatedOrderDto) {
      throw new ServiceError("Could not update order status.", 500);
    }

    return updatedOrderDto;
  } finally {
    await session.endSession();
  }
}

export async function getUserOrders(
  userId: string,
  filterGroup: string = "all"
): Promise<OrderDTO[]> {
  if (!isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();

  const query: Record<string, unknown> = { user: userId };

  if (filterGroup === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterGroup === "delivered") {
    query.status = "DELIVERED";
  } else if (filterGroup === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterGroup === "returns") {
    query.status = {
      $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
    };
  }

  const docs = await Order.find(query).sort({ createdAt: -1 }).lean();
  return docs.map((doc) => serializeOrder(doc));
}

export async function getOrderByIdForActor(
  orderId: string,
  actorUser: AuthenticatedUser
): Promise<OrderDTO | null> {
  if (!isValidObjectId(orderId)) {
    return null;
  }

  await connectToDatabase();
  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();

  if (!doc) {
    return null;
  }

  const populatedUser = doc.user as unknown as {
    _id?: { toString(): string };
  };
  const ownerId = populatedUser?._id
    ? populatedUser._id.toString()
    : String(doc.user);

  if (actorUser.role !== "ADMIN" && ownerId !== actorUser.id) {
    return null;
  }

  return serializeOrder(doc);
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  orders: OrderDTO[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}> {
  await connectToDatabase();

  const limit = Math.max(1, Math.min(params.limit || 10, 50));
  const requestedPage = Math.max(1, Math.floor(params.page || 1));

  const query: Record<string, unknown> = {};

  if (params.status && params.status !== "ALL") {
    query.status = params.status;
  }

  if (params.search && params.search.trim()) {
    const safePattern = escapeRegex(params.search.trim());
    const matchingUsers = await User.find({
      email: { $regex: safePattern, $options: "i" },
    })
      .select("_id")
      .lean();

    const userIds = matchingUsers.map((u) => u._id);

    query.$or = [
      { orderNumber: { $regex: safePattern, $options: "i" } },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const totalCount = await Order.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const currentPage = Math.min(requestedPage, totalPages);
  const skip = (currentPage - 1) * limit;

  const docs = await Order.find(query)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    orders: docs.map((doc) => serializeOrder(doc)),
    totalCount,
    totalPages: totalCount === 0 ? 0 : totalPages,
    currentPage,
  };
}
