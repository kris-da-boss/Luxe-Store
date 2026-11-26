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

// Each length has its own price, e.g. { label: "20 inches", price: 210000 }
const lengthPriceSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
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
    // Starting price in Naira. When lengthPrices exist, this is set
    // automatically to the cheapest length (used for "From ..." and sorting).
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    lengthPrices: { type: [lengthPriceSchema], default: [] },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
      index: true,
    },
    images: { type: [imageSchema], default: [] },
    options: {
      colours: { type: [String], default: [] },
      textures: { type: [String], default: [] },
    },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.pre("validate", function (next) {
  // The slug is made once, so a product's web address never changes when it is renamed
  if (!this.slug) {
    this.slug = slugify(this.name);
  }
  if (this.lengthPrices && this.lengthPrices.length > 0) {
    this.price = Math.min(...this.lengthPrices.map((item) => item.price));
  }
  next();
});

export default mongoose.model("Product", productSchema);
