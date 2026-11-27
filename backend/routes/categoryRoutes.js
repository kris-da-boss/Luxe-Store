import { Router } from "express";
import {
  getCategories,
  getCategoryBySlug,
  setCategoryImage,
} from "../controllers/categoryController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

// Public
router.get("/", getCategories);
router.get("/:slug", getCategoryBySlug);

// Admin only
router.put("/:id/image", protect, setCategoryImage);

export default router;
