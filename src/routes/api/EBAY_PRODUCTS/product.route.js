import express from "express";
import { getProductById, relatedProducts, searchProducts } from "../../../http/controllers/productController.js";

const router = express.Router();
router.get("/search", searchProducts);
router.get("/products/relatedProducts", relatedProducts);
router.get("/products/:itemId", getProductById);

export default router;