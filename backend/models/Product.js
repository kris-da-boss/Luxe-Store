import mongoose from "mongoose";
import slugify from "../utils/slugify.js";

// Photos are added in Phase 7 (Cloudinary), so images can be empty for now
const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [120, "Product name is too long"],
    },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    // Price in Naira (starting price)
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
      index: true,
    },
    images: { type: [imageSchema], default: [] },
    // Choices a customer can make, e.g. lengths: ["14 inches", "18 inches"]
    options: {
      lengths: { type: [String], default: [] },
      colours: { type: [String], default: [] },
      textures: { type: [String], default: [] },
    },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.pre("validate", function (next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = slugify(this.name);
  }
  next();
});

export default mongoose.model("Product", productSchema);
