import { Order } from "../../../models/Order.js";
import { Payment } from "../../../models/Payment.js";


export async function getOrderSummary(req, res) {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) return res.status(404).json({ error: "Order not found" });

    // no name, address or phone here: this endpoint has no login check
    res.status(201).json({
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount,
        itemCount: order.items.length,
    });
}

const METHODS = ["cod", "apple pay", "card"];

export async function startPayment(req, res) {
    try {

        const { method } = req.body;
        console.log("current method", method)
        if (!METHODS.includes(method)) {
            return res.status(400).json({ error: "Invalid payment method" });
        }

        const order = await Order.findOne({ orderNumber: req.params.orderNumber });
        if (!order || order.status !== "pending") {
            return res.status(400).json({ error: "Order can't be paid" });
        }

        const base = {
            orderId: order._id,
            method,
            amount: order.totalAmount,   // from the database, never from the request
            currency: order.currency,
        };

        if (method === "cod") {
            await Payment.create({ ...base, provider: "cod" }); // stays "pending" until the courier collects
            order.status = "confirmed";
            await order.save();
            console.log(order.orderNumber)
            return res.status(201).json({ orderNumber: order?.orderNumber });
        }

        // card and applepay go through your provider
        const payment = await Payment.create({ ...base, provider: "paymob" });

        // call the provider here, save its ID in payment.providerPaymentId
        res.status(201).json({ checkoutUrl: "...", orderNumber: order.orderNumber });
    } catch (error) {
        return res.status(500).json({
            error: error?.message
        })
    }
}