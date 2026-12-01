import express from "express";
import { createOrder } from "../../../http/controllers/order/orders.controller.js";
import { getOrderSummary, startPayment } from "../../../http/controllers/order/payments.controller.js";

const router = express.Router();
router.post("/orders",createOrder);
router.get("/:orderNumber/summary", getOrderSummary);
router.post("/:orderNumber/payments", startPayment);

export default router;