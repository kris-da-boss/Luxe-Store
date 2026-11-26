import { createUploadSignature } from "../utils/cloudinary.js";
import asyncHandler from "../utils/asyncHandler.js";

// POST /api/uploads/signature  (admin only)
export const getUploadSignature = asyncHandler(async (req, res) => {
  const signature = createUploadSignature();

  if (!signature) {
    res.status(503);
    throw new Error("Photo uploads are not set up yet. Add the Cloudinary settings on the server.");
  }

  res.json(signature);
});
