import { fetchEbaySearch, fetchItemById, getEbayToken } from "../../services/productServices.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

//////////// fetch all required categories from ebay controller  /////////
const __filename = fileURLToPath(import.meta.url)
const __direname = path.dirname(__filename)

export async function searchProducts(request, response) {
    try {
        const { category_id, category_name } = request.query;
        const cachePath = path.join(__direname, "../../cache", `${category_name}products.json`);
        if (fs.existsSync(cachePath)) {
            const data = fs.readFileSync(cachePath, "utf-8");
            if (Array.isArray(data) && data.length > 0) {
                fs.unlink(cachePath)
                return;
            }
            return response.json(JSON.parse(data));
        }
        const token = await getEbayToken();
        const data = await fetchEbaySearch(category_id, token);
        if (data.length !== 0) {
            fs.writeFileSync(cachePath, JSON.stringify(data), "utf-8");
        }
        response.json(data);
    } catch (error) {
        console.log(error);
        response.status(500).json({ error: error || "Something went wrong" });
    }

}

//////////// fetch all item details using id from ebay controller  /////////

export const getProductById = async (request, response) => {

    try {
        const { itemId } = request.params
        console.log(itemId)
        const usedItemId = itemId.replaceAll("|", "_")
        const cachePath = path.join(__direname, "../../cache/items", `${usedItemId}.json`);
        if (fs.existsSync(cachePath)) {
            const data = fs.readFileSync(cachePath, "utf-8");
            return response.json(JSON.parse(data));
        }

        const accessToken = await getEbayToken();

        const itemData = await fetchItemById(itemId, accessToken)
        if (itemData) {
            fs.writeFileSync(cachePath, JSON.stringify(itemData), "utf-8")
        }
        response.json(itemData)
    } catch (error) {
        return response.status(500).json({ message: error.message })
    }
}

//////////// fetch all related products from ebay controller  /////////

export async function relatedProducts(request, response) {
    try {
        const { category_id } = request.query;
        const cachePath = path.join(__direname, "../../cache/relatedItems", `${category_id}.json`);
        if (fs.existsSync(cachePath)) {
            const data = fs.readFileSync(cachePath, "utf-8");
            if (Array.isArray(data) && data.length > 0) {
                fs.unlink(cachePath)
                return;
            }
            return response.json(JSON.parse(data));
        }
        const token = await getEbayToken();
        const data = await fetchEbaySearch(category_id, token);
        if (data.length !== 0) {
            fs.writeFileSync(cachePath, JSON.stringify(data), "utf-8");
        }
        response.json(data);
    } catch (error) {
        console.log(error);
        response.status(500).json({ error: error || "Something went wrong" });
    }

}