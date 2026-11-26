// Shrinks a phone photo before uploading it (longest side 1600px, saved as JPEG).
// A 6MB camera photo becomes a few hundred KB, so uploads are quick on mobile data.
export default async function compressImage(file, maxSize = 1600, quality = 0.85) {
  if (!file.type.startsWith("image/")) {
    throw new Error("This file is not an image.");
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This photo format is not supported. Please use a JPG or PNG.");
  }

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not process this photo."))),
      "image/jpeg",
      quality
    );
  });
}
