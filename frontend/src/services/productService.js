import api from "./api";

// All catalogue requests live here, so pages never build URLs themselves
export const fetchCategories = async () => {
  const { data } = await api.get("/categories");
  return data;
};

// params can include: category, search, minPrice, maxPrice, sort, featured, page, limit
export const fetchProducts = async (params = {}) => {
  const { data } = await api.get("/products", { params });
  return data;
};
