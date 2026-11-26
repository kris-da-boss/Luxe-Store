import api from "./api";

export const fetchOrders = async (params = {}) => {
  const { data } = await api.get("/orders", { params });
  return data;
};

export const fetchOrder = async (id) => {
  const { data } = await api.get(`/orders/${id}`);
  return data;
};

export const updateOrderStatus = async (id, status) => {
  const { data } = await api.patch(`/orders/${id}/status`, { status });
  return data;
};

export const fetchStats = async () => {
  const { data } = await api.get("/orders/stats");
  return data;
};
