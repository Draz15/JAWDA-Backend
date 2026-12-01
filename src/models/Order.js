import mongoose from "mongoose";
import crypto from "crypto";
import { shippingSchema } from "./ShippingDetails.js";

const { Schema, model } = mongoose;

const orderSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "users",
    default: null
  },
  orderNumber: {
    type: String,
    unique: true,
    default: () => "JW-" + crypto.randomBytes(4).toString("hex").toUpperCase(),
  },
  shippingDetails: { type: shippingSchema, required: true },
  items: [{
    ebayItemId: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    image: String,
    price: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: { type: Number, required: true, min: 1 },
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "paid", "shipped", "delivered", "cancelled"],
    default: "pending",
  },
}, { timestamps: true });

export const Order = model("orders", orderSchema);