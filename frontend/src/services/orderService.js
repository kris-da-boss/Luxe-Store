import api from "./api";

// Saves a customer's order. Short timeout: if the server is asleep we do not
// keep the customer waiting, we continue straight to WhatsApp instead.
export const createOrder = async (payload) => {
  const { data } = await api.post("/orders", payload, { timeout: 25000 });
  return data;
};
