import api from "./api";

export const loginRequest = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data; // { token, admin }
};

export const fetchCurrentAdmin = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};
