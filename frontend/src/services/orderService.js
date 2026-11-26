import api from "./api";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Saves the order WITHOUT making the customer wait. keepalive lets the request
// finish even while the phone has switched over to the WhatsApp app.
export const sendOrderInBackground = async (payload) => {
  const response = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const error = new Error(data.message || "Your order could not be saved.");
    error.status = response.status;
    throw error;
  }
  return response.json();
};

// A second try (used if the first one did not get through). Sending the same
// order number twice is safe: the server returns the saved order, not a copy.
export const createOrder = async (payload) => {
  const { data } = await api.post("/orders", payload, { timeout: 25000 });
  return data;
};
