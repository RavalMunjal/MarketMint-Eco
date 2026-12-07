export type UserRole = "USER" | "ADMIN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export interface ProductVariant {
  name: string;
  price?: number;
  stock?: number;
}

export interface ProductDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface ShippingAddressDTO {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  productId: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface OrderStatusHistoryDTO {
  status: OrderStatus;
  changedBy: string;
  changedByName: string;
  role: UserRole;
  note: string;
  changedAt: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: OrderStatusHistoryDTO[];
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  id: string;
  productId: string;
  productName?: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}
