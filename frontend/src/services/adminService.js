import axios from "axios";
import api from "./api";

export const createProduct = async (payload) => {
  const { data } = await api.post("/products", payload);
  return data;
};

export const updateProduct = async (id, payload) => {
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
};

export const deleteProduct = async (id) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};

// Uploads one (already shrunk) photo straight to Cloudinary.
// Our server only signs the request, so the photo never passes through it.
// Plain axios is used on purpose: our login token must not be sent to Cloudinary.
export const uploadImage = async (blob) => {
  let permit;
  try {
    const { data } = await api.post("/uploads/signature");
    permit = data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Could not start the upload. Please try again.");
  }

  const form = new FormData();
  form.append("file", blob);
  form.append("api_key", permit.apiKey);
  form.append("timestamp", permit.timestamp);
  form.append("folder", permit.folder);
  form.append("signature", permit.signature);

  try {
    const { data } = await axios.post(
      `https://api.cloudinary.com/v1_1/${permit.cloudName}/image/upload`,
      form,
      { timeout: 120000 }
    );
    return { url: data.secure_url, publicId: data.public_id };
  } catch (err) {
    throw new Error(
      err.response?.data?.error?.message || "Upload failed. Check your connection and try again."
    );
  }
};

// Sets (or, with null, removes) the photo shown on a category's card on the homepage
export const setCategoryImage = async (id, image) => {
  const { data } = await api.put(`/categories/${id}/image`, { image });
  return data;
};
