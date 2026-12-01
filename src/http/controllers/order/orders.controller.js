import { Order } from "../../../models/Order.js";
import { fetchItemById, getEbayToken,  } from "../../../services/productServices.js";

export async function createOrder(req, res) {
  try {
    const { items, shippingDetails } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }
    for (const { quantity } of items) {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        return res.status(400).json({ error: "Invalid quantity" });
      }
    }

    // prices come from eBay, never from the browser
    const token = await getEbayToken();
    const orderItems = await Promise.all(
      items.map(async ({ id, quantity }) => {
        const item = await fetchItemById(id, token);
        return {
          ebayItemId: item?.itemId,
          title: item?.title,
          image: item.image?.imageUrl,
          price: Number(item?.price?.value),
          quantity,
        };
      })
    );
    const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      userId: req.user?.id ?? null, // from the token only, never from the body
      shippingDetails,
      items: orderItems,
      totalAmount,
    });

    res.status(201).json({ orderNumber: order.orderNumber, totalAmount });
  } catch (err) {
     console.error("CREATE ORDER ERROR:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Could not create order" });
  }
}