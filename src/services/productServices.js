//////////////////////////// set up ebay keys /////////////////////////////////////////

const isSandbox = process.env.EBAY_ENV == "sandbox"
const EBAY_BASE_URL = isSandbox ? "https://api.sandbox.ebay.com" : "https://api.ebay.com";
const APP_ID = isSandbox ? process.env.EBAY_SANDBOX_CLIENT_ID : process.env.EBAY_PROD_CLIENT_ID;
const CERT_ID = isSandbox ? process.env.EBAY_SANDBOX_CLIENT_SECRET : process.env.EBAY_PROD_CLIENT_SECRET;

/////////// get the token from ebay api using app id and cert id ////////////////////////////

export async function getEbayToken() {
    const credentials = Buffer.from(`${APP_ID}:${CERT_ID}`).toString('base64');

    const res = await fetch(`${EBAY_BASE_URL}/identity/v1/oauth2/token`, {
        method: 'POST',
        headers: {
            Authorization: `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: "grant_type=client_credentials&scope=https://api.ebay.com/oauth/api_scope",
    })

    const { access_token } = await res.json()
    return access_token
}


//////////////////// get the search results from ebay api using token and query user input ///////////////////////

export async function fetchEbaySearch(category_ids, token, offset = 0) {

    const url = new URL(`${EBAY_BASE_URL}/buy/browse/v1/item_summary/search`);
    if (category_ids) url.searchParams.set("category_ids", category_ids);
    url.searchParams.set("limit", "200");
    url.searchParams.set("offset", String(offset));

    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json()

    if (!res.ok) {
        throw new Error(data.errors?.[0]?.message || "eBay request failed");
    }

    let CategoryWithImage = (data.itemSummaries ?? []).filter(item =>
        item?.image?.imageUrl
    );

    if (CategoryWithImage.length > 30) CategoryWithImage = CategoryWithImage.slice(0, 20);

    return CategoryWithImage;

}

////////////////////// get the item data using item id sended from the request  ////////////////


export async function fetchItemById(itemId, accessToken) {
    const response = await fetch(
        `${EBAY_BASE_URL}/buy/browse/v1/item/${encodeURIComponent(itemId)}`,
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
            },
        }
    );

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.errors?.[0]?.message || "Failed to fetch item");
    }

    return data;
}
