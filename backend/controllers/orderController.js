import mongoose from "mongoose";
import Order, { ORDER_STATUSES } from "../models/Order.js";
import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateOrderNumber, { ORDER_NUMBER_PATTERN } from "../utils/orderNumber.js";

// Stop the request with a clear message (our error handler turns it into JSON)
const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The flat delivery fee, in Naira. Change it with DELIVERY_FEE on the server.
const getDeliveryFee = () => {
  const fee = Number(process.env.DELIVERY_FEE || 4500);
  return Number.isFinite(fee) && fee >= 0 ? fee : 4500;
};

const text = (value) => (typeof value === "string" ? value.trim() : "");

const parseCustomer = (res, raw) => {
  const customer = raw && typeof raw === "object" ? raw : {};
  const name = text(customer.name);
  const phone = text(customer.phone);
  const address = text(customer.address);
  const note = text(customer.note);

  if (name.length < 2 || name.length > 80) fail(res, 400, "Please enter your full name.");
  if (!/^\+?\d{10,15}$/.test(phone.replace(/[\s()-]/g, ""))) {
    fail(res, 400, "Please enter a valid phone number.");
  }
  if (address.length < 10 || address.length > 250) fail(res, 400, "Please enter your full delivery address.");
  if (note.length > 300) fail(res, 400, "Please keep your note under 300 characters.");

  return { name, phone, address, note };
};

// ================= Public: place an order =================

// POST /api/orders
// The browser only says WHAT was chosen. Names and prices always come from our own
// database, so changing prices in the browser has no effect.
export const createOrder = asyncHandler(async (req, res) => {
  const customer = parseCustomer(res, req.body?.customer);

  const rawItems = req.body?.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 20) {
    fail(res, 400, "Your cart is empty or has too many items.");
  }

  const ids = rawItems.map((item) => {
    if (typeof item?.productId !== "string" || !mongoose.isValidObjectId(item.productId)) {
      fail(res, 400, "One of the items in your cart is not valid.");
    }
    return item.productId;
  });

  const products = await Product.find({ _id: { $in: ids } }).lean();
  const productById = new Map(products.map((product) => [String(product._id), product]));

  const items = rawItems.map((raw) => {
    const product = productById.get(raw.productId);
    if (!product) {
      fail(res, 400, "An item in your cart is no longer available. Please remove it and try again.");
    }
    if (!product.inStock) {
      fail(res, 400, `"${product.name}" is currently sold out. Please remove it from your cart.`);
    }

    const quantity = raw.quantity;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      fail(res, 400, "Quantities must be between 1 and 10.");
    }

    let unitPrice = product.price;
    let length;
    if (product.lengthPrices && product.lengthPrices.length > 0) {
      const match = product.lengthPrices.find((entry) => entry.label === raw.length);
      if (!match) fail(res, 400, `Please choose the length for "${product.name}" again.`);
      length = match.label;
      unitPrice = match.price;
    }

    const pick = (list, value, label) => {
      if (!list || list.length === 0) return undefined;
      if (!list.includes(value)) fail(res, 400, `Please choose the ${label} for "${product.name}" again.`);
      return value;
    };

    return {
      product: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0]?.url,
      length,
      colour: pick(product.options?.colours, raw.colour, "colour"),
      texture: pick(product.options?.textures, raw.texture, "texture"),
      unitPrice,
      quantity,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = getDeliveryFee();

  // The customer's phone picks the order number BEFORE opening WhatsApp, so the same
  // number is in their message and in our records. Sending the same order twice
  // (a retry) just returns the saved order instead of creating a duplicate.
  const requested = text(req.body?.orderNumber).toUpperCase();
  let chosenNumber = null;
  if (ORDER_NUMBER_PATTERN.test(requested)) {
    const existing = await Order.findOne({ orderNumber: requested }).lean();
    if (!existing) chosenNumber = requested;
    else if (existing.customer.phone === customer.phone) return res.status(200).json(existing);
  }

  // Try again with a new number in the (very unlikely) case two orders get the same one
  let order;
  for (let attempt = 0; attempt < 5 && !order; attempt += 1) {
    try {
      order = await Order.create({
        orderNumber: attempt === 0 && chosenNumber ? chosenNumber : generateOrderNumber(),
        items,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        customer,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }
  if (!order) fail(res, 500, "We could not create your order. Please try again.");

  res.status(201).json(order);
});

// ================= Admin only =================

// GET /api/orders?status=&search=&page=&limit=
export const getOrders = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const filter = {};
  if (status) {
    if (!ORDER_STATUSES.includes(String(status))) fail(res, 400, "Invalid status");
    filter.status = String(status);
  }
  if (search && String(search).trim()) {
    const pattern = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ orderNumber: pattern }, { "customer.name": pattern }, { "customer.phone": pattern }];
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  res.json({ orders, page, pages: Math.ceil(total / limit), total });
});

// GET /api/orders/stats  - numbers for the dashboard
export const getStats = asyncHandler(async (req, res) => {
  const grouped = await Order.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 }, income: { $sum: "$total" } } },
  ]);

  const counts = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
  let income = 0;
  let totalOrders = 0;
  grouped.forEach((group) => {
    counts[group._id] = group.count;
    totalOrders += group.count;
    if (group._id === "Completed") income = group.income;
  });

  // "Today" in Nigerian time (UTC+1)
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  const startOfToday = new Date(Math.floor((Date.now() + hour) / day) * day - hour);

  const [ordersToday, productCount, recentOrders] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    Product.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  res.json({ counts, totalOrders, income, ordersToday, productCount, recentOrders });
});

// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) fail(res, 404, "Order not found");
  const order = await Order.findById(req.params.id).lean();
  if (!order) fail(res, 404, "Order not found");
  res.json(order);
});

// PATCH /api/orders/:id/status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) fail(res, 404, "Order not found");

  const status = req.body?.status;
  if (typeof status !== "string" || !ORDER_STATUSES.includes(status)) {
    fail(res, 400, `Status must be one of: ${ORDER_STATUSES.join(", ")}`);
  }

  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true }).lean();
  if (!order) fail(res, 404, "Order not found");
  res.json(order);
});
