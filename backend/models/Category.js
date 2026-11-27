import mongoose from "mongoose";
import slugify from "../utils/slugify.js";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
      maxlength: [60, "Category name is too long"],
    },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    // Optional photo for the category card on the homepage (uploaded in the admin area)
    image: {
      url: { type: String },
      publicId: { type: String },
    },
    // Lower numbers appear first
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Create the URL slug from the name automatically
categorySchema.pre("validate", function (next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = slugify(this.name);
  }
  next();
});

export default mongoose.model("Category", categorySchema);
