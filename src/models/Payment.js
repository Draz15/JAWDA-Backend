import mongoose from "mongoose";
import crypto from "crypto";

const { Schema, model } = mongoose;

const paymentSchema = new Schema({
    orderId: { type: Schema.Types.ObjectId, ref: "orders", required: true },
    providerPaymentId: { type: String, unique: true, sparse: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "EGP" },
    // "card", "wallet", "cash"
    method: { type: String, enum: ["cod", "applepay", "card"], required: true },
    provider: { type: String, enum: ["cod", "paymob"], required: true },         // "paymob", "cod", ...

    // order: add "confirmed" for cash on delivery
    status: {
        type: String,
        enum: ["pending", "succeeded", "failed", "refunded"],
        default: "pending",
    },
}, { timestamps: true });

export const Payment = model("payments", paymentSchema);