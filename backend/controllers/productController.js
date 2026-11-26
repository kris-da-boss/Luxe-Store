import Product from "../models/Product.js";
import Category from "../models/Category.js";
import asyncHandler from "../utils/asyncHandler.js";
import mongoose from "mongoose";
import slugify from "../utils/slugify.js";
import { destroyImage, isOurImage } from "../utils/cloudinary.js";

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

// ================= Admin: create, update, delete =================

// Reads and checks the form sent by the admin page. Only these fields are accepted.
const cleanList = (res, value, label) => {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 20) {
    fail(res, 400, `${label} must be a list of up to 20 items`);
  }
  const items = value.map((entry) => {
    if (typeof entry !== "string" || !entry.trim() || entry.trim().length > 40) {
      fail(res, 400, `Each ${label} entry must be 1 to 40 characters`);
    }
    return entry.trim();
  });
  return [...new Set(items)];
};

const parseProductBody = async (res, body = {}) => {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 120) {
    fail(res, 400, "Product name must be 2 to 120 characters");
  }
  if (!slugify(name)) fail(res, 400, "Product name must contain letters or numbers");

  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (description.length > 2000) fail(res, 400, "Description must be under 2000 characters");

  const category = body.category;
  if (
    typeof category !== "string" ||
    !mongoose.isValidObjectId(category) ||
    !(await Category.exists({ _id: category }))
  ) {
    fail(res, 400, "Please choose a valid category");
  }

  // Length-based prices (the starting price is then the cheapest length)
  const rawLengths = body.lengthPrices ?? [];
  if (!Array.isArray(rawLengths) || rawLengths.length > 12) {
    fail(res, 400, "A product can have up to 12 lengths");
  }
  const seenLabels = new Set();
  const lengthPrices = rawLengths.map((item) => {
    const label = typeof item?.label === "string" ? item.label.trim() : "";
    const price = item?.price;
    if (!label || label.length > 40) {
      fail(res, 400, "Each length needs a name (up to 40 characters)");
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0 || price > 100000000) {
      fail(res, 400, `Enter a valid price for ${label}`);
    }
    if (seenLabels.has(label.toLowerCase())) {
      fail(res, 400, `The length "${label}" is listed twice`);
    }
    seenLabels.add(label.toLowerCase());
    return { label, price };
  });

  let price;
  if (lengthPrices.length > 0) {
    price = Math.min(...lengthPrices.map((item) => item.price));
  } else {
    price = Number(body.price);
    if (
      body.price === undefined ||
      body.price === "" ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 100000000
    ) {
      fail(res, 400, "Please enter a valid price");
    }
  }

  const rawImages = body.images ?? [];
  if (!Array.isArray(rawImages) || rawImages.length > 6) {
    fail(res, 400, "A product can have up to 6 photos");
  }
  const images = rawImages.map((image) => {
    if (!isOurImage(image)) {
      fail(res, 400, "One of the photos is not valid. Please upload it again.");
    }
    return { url: image.url, publicId: image.publicId };
  });

  return {
    name,
    description,
    category,
    price,
    lengthPrices,
    images,
    options: {
      colours: cleanList(res, body.colours, "colour"),
      textures: cleanList(res, body.textures, "texture"),
    },
    inStock: body.inStock !== false,
    featured: body.featured === true,
  };
};

// "Body Wave Wig" -> "body-wave-wig", or "body-wave-wig-2" if that web address is taken
const makeUniqueSlug = async (name) => {
  const base = slugify(name);
  let slug = base;
  let counter = 2;
  while (await Product.exists({ slug })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
};

// POST /api/products  (admin only)
export const createProduct = asyncHandler(async (req, res) => {
  const data = await parseProductBody(res, req.body);
  const product = await Product.create({ ...data, slug: await makeUniqueSlug(data.name) });
  res.status(201).json(product);
});

// PUT /api/products/:id  (admin only)
export const updateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) fail(res, 404, "Product not found");
  const product = await Product.findById(req.params.id);
  if (!product) fail(res, 404, "Product not found");

  const data = await parseProductBody(res, req.body);

  // Photos the admin removed are also deleted from Cloudinary
  const keptIds = new Set(data.images.map((image) => image.publicId));
  const removed = product.images.filter((image) => image.publicId && !keptIds.has(image.publicId));

  product.set(data);
  await product.save();
  await Promise.all(removed.map((image) => destroyImage(image.publicId)));

  res.json(product);
});

// DELETE /api/products/:id  (admin only)
export const deleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) fail(res, 404, "Product not found");
  const product = await Product.findById(req.params.id);
  if (!product) fail(res, 404, "Product not found");

  await product.deleteOne();
  await Promise.all(product.images.map((image) => destroyImage(image.publicId)));

  res.json({ message: "Product deleted" });
});
