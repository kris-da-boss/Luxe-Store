// Asks Cloudinary for a smaller, optimized copy of a photo (faster pages).
// Photos that are not on Cloudinary are returned unchanged.
export default function optimizeImage(url, width = 800) {
  if (!url || !url.includes("/image/upload/")) return url;
  return url.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
}
