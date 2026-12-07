import mongoose, { Schema, type Document, type Model } from "mongoose";

export type RevenueType = "SALE" | "REFUND";

export interface IRevenueEntry extends Document {
  order: mongoose.Types.ObjectId;
  type: RevenueType;
  amount: number;
  createdAt: Date;
}

const revenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      validate: {
        validator: function (value: number) {
          const doc = this as { type?: RevenueType };
          if (doc.type === "SALE") {
            return value > 0;
          }
          if (doc.type === "REFUND") {
            return value < 0;
          }
          return true;
        },
        message: "SALE amount must be positive and REFUND amount must be negative",
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

revenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });
revenueEntrySchema.index({ createdAt: -1 });

const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
