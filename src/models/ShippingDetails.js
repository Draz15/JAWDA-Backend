import mongoose from "mongoose";
import validator from "validator";
import crypto from "crypto";
import { type } from "os";

const { Schema, model } = mongoose;

export const shippingSchema = new Schema({
  fullName: { type: String, required: true, trim: true, minlength: 3 },
  street: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  postalCode: { type: String, required: true, trim: true },
  phone: {
    type: String,
    required: true,
    trim: true,
    validate(v) {
      if (!validator.isMobilePhone(v, "ar-EG")) throw new Error("Invalid phone number");
    },
  },
  billingAddress: {
    type: Boolean
  }
}, { _id: false });
