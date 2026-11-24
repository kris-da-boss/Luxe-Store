import Category from "../models/Category.js";
import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/categories  - all categories, each with its number of products
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 }).lean();

  const counts = await Product.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countById = new Map(counts.map((c) => [String(c._id), c.count]));

  res.json(
    categories.map((category) => ({
      ...category,
      productCount: countById.get(String(category._id)) || 0,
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
