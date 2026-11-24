import Product from "../models/Product.js";
import Category from "../models/Category.js";
import asyncHandler from "../utils/asyncHandler.js";

const SORTS = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  name: { name: 1 },
};

// Stop the request with a clear message (our error handler turns it into JSON)
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

// Stops people using special characters to break the search
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parsePrice = (res, value, label) => {
  if (value === undefined || value === "") return undefined;
  const number = Number(value);
  if (Number.isNaN(number) || number < 0) {
    fail(res, 400, `${label} must be a number that is 0 or more`);
  }
  return number;
};

// GET /api/products
// Optional query: search, category (slug), minPrice, maxPrice, sort,
// featured=true, inStock=true, page, limit
export const getProducts = asyncHandler(async (req, res) => {
  const { search, category, sort = "newest", featured, inStock } = req.query;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

  const sortBy = SORTS[String(sort)];
  if (!sortBy) {
    fail(res, 400, "Invalid sort. Use: newest, price-asc, price-desc or name");
  }

  const filter = {};

  if (search && String(search).trim()) {
    const pattern = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ name: pattern }, { description: pattern }];
  }

  if (category) {
    const found = await Category.findOne({ slug: String(category) })
      .select("_id")
      .lean();
    // Unknown category: return an empty list instead of an error
    if (!found) return res.json({ products: [], page, pages: 0, total: 0 });
    filter.category = found._id;
  }

  const minPrice = parsePrice(res, req.query.minPrice, "minPrice");
  const maxPrice = parsePrice(res, req.query.maxPrice, "maxPrice");
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    fail(res, 400, "minPrice cannot be higher than maxPrice");
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  if (featured === "true") filter.featured = true;
  if (inStock === "true") filter.inStock = true;

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate("category", "name slug")
    // _id as a tie-breaker keeps page order stable
    .sort({ ...sortBy, _id: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  res.json({ products, page, pages: Math.ceil(total / limit), total });
});

// GET /api/products/:slug  - one product
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: String(req.params.slug) })
    .populate("category", "name slug")
    .lean();

  if (!product) fail(res, 404, "Product not found");

  res.json(product);
});
