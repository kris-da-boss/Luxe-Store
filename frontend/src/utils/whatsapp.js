// Builds a link that opens WhatsApp chat with an optional ready-typed message
export const buildWhatsAppUrl = (number, message = "") => {
  const digits = String(number).replace(/\D/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
};
