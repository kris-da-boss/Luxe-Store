import crypto from "crypto";

// All product photos live in this Cloudinary folder
export const FOLDER = "luxe-store/products";

const getConfig = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
};

export const isCloudinaryConfigured = () => getConfig() !== null;

// Cloudinary's signing rule: sort the parameters, join as key=value&key=value,
// add the API secret to the end, then SHA-1 the result.
export const signParams = (params, apiSecret) => {
  const text = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto.createHash("sha1").update(text + apiSecret).digest("hex");
};

// Gives the browser a short-lived permit to upload one photo to our folder.
// The API secret never leaves the server.
export const createUploadSignature = () => {
  const config = getConfig();
  if (!config) return null;

  const timestamp = Math.round(Date.now() / 1000);
  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    folder: FOLDER,
    signature: signParams({ folder: FOLDER, timestamp }, config.apiSecret),
  };
};

// Only photos from OUR Cloudinary account and folder may be saved on a product
export const isOurImage = (image) => {
  const config = getConfig();
  return Boolean(
    config &&
      image &&
      typeof image.url === "string" &&
      typeof image.publicId === "string" &&
      image.url.startsWith(`https://res.cloudinary.com/${config.cloudName}/`) &&
      image.publicId.startsWith(`${FOLDER}/`)
  );
};

// Deletes a photo from Cloudinary. A failure is logged but never blocks the admin.
export const destroyImage = async (publicId) => {
  const config = getConfig();
  if (!config || !publicId) return;

  const timestamp = Math.round(Date.now() / 1000);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: config.apiKey,
    signature: signParams({ public_id: publicId, timestamp }, config.apiSecret),
  });

  try {
    await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/destroy`, {
      method: "POST",
      body,
    });
  } catch (error) {
    console.error("Could not delete image from Cloudinary:", error.message);
  }
};
