import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";
import { destroyImage, isOurImage } from "../utils/cloudinary.js";

// GET /api/categories
// Each category comes with its number of products and, when it has no photo of its own,
// a "coverImage": the first photo of its best product (featured first, then newest).
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 }).lean();

  const [counts, covers] = await Promise.all([
    Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    Product.aggregate([
      { $match: { "images.0": { $exists: true } } },
      { $sort: { featured: -1, createdAt: -1 } },
      { $group: { _id: "$category", cover: { $first: { $arrayElemAt: ["$images.url", 0] } } } },
    ]),
  ]);

  const countById = new Map(counts.map((item) => [String(item._id), item.count]));
  const coverById = new Map(covers.map((item) => [String(item._id), item.cover]));

  res.json(
    categories.map((category) => ({
      ...category,
      productCount: countById.get(String(category._id)) || 0,
      coverImage: coverById.get(String(category._id)) || null,
    }))
  );
});

// GET /api/categories/:slug  - one category
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: String(req.params.slug) }).lean();

  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }

  res.json(category);
});

// PUT /api/categories/:id/image  (admin only)
// Body: { image: { url, publicId } } to set a photo, or { image: null } to remove it
export const setCategoryImage = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404);
    throw new Error("Category not found");
  }

  const category = await Category.findById(req.params.id).lean();
  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }

  const image = req.body?.image;
  let next = null;
  if (image !== null && image !== undefined) {
    if (!isOurImage(image)) {
      res.status(400);
      throw new Error("This photo is not valid. Please upload it again.");
    }
    next = { url: image.url, publicId: image.publicId };
  }

  const updated = await Category.findByIdAndUpdate(
    req.params.id,
    next ? { $set: { image: next } } : { $unset: { image: 1 } },
    { new: true }
  ).lean();

  // The old photo is removed from Cloudinary
  const oldId = category.image?.publicId;
  if (oldId && oldId !== next?.publicId) await destroyImage(oldId);

  res.json(updated);
});
