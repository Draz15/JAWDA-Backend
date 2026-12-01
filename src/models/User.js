import mongoose from "mongoose";
import validator from "validator";

const { Schema, model } = mongoose;

const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        minlength: 3,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error("Invalid email");
            }
        }
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        trim: true
    },
    city: {
        type: String,
        default: "cairo",
        minlength: 2
    },
    roles: {
        type: [String],
        default: ["user"],
    }
    ,
    refreshTokens: [
        {
            type: String,
            default: null
        }
    ]

}, {
    timestamps: true,
}
)

userSchema.virtual("orders", {
    ref: "orders",
    localField: "_id",
    foreignField: "userId"
})

export const User = model("users", userSchema)