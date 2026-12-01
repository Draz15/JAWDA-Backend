import express from "express";
import "dotenv/config";
import "./db/mongoose.js";
import cookieParser from "cookie-parser";
import cors from "cors";

import { corsOptions } from "./config/corsOptions.js";
import { credentials } from "./http/middleware/credentials.js";
import product from "./routes/api/EBAY_PRODUCTS/product.route.js";
import orders from "./routes/api/orders/orders.route.js";
import authRouter from "./routes/auth/authRoutes.js";
import { verifyJWT } from "./http/middleware/verifyUser.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(credentials);
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());

// Public product routes
app.use("/api/v1/jawda", product);
app.use("/api/v1/jawda", orders);

// Authentication routes
app.use("/", authRouter);

// app.use("/api/data/orderDetails", orders);
// Protect only routes that require authentication
app.use(verifyJWT);


app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});