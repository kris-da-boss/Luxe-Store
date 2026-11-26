import formatPrice from "./formatPrice";

// Builds a link that opens WhatsApp chat with an optional ready-typed message
export const buildWhatsAppUrl = (number, message = "") => {
  const digits = String(number).replace(/\D/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
};

// 0813 421 1169 -> 2348134211169 (WhatsApp links need the country code)
export const toInternationalPhone = (phone) => {
  const trimmed = String(phone).trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+") || digits.startsWith("234")) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `234${digits.slice(1)}`;
  return digits;
};

// Writes the whole order as a clear WhatsApp message (*text* shows as bold)
export const buildOrderMessage = ({ storeName, orderNumber, items, subtotal, deliveryFee, total, customer }) => {
  const lines = [`Hello ${storeName}, I would like to place an order.`];
  if (orderNumber) lines.push(`Order number: ${orderNumber}`);
  lines.push("", "*Order*");

  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.name}`);

    const options = [
      item.length && `Length: ${item.length}`,
      item.colour && `Colour: ${item.colour}`,
      item.texture && `Texture: ${item.texture}`,
    ].filter(Boolean);
    if (options.length > 0) lines.push(`   ${options.join(" | ")}`);

    lines.push(`   ${formatPrice(item.price)} x ${item.quantity} = ${formatPrice(item.price * item.quantity)}`);
  });

  lines.push(
    "",
    `Subtotal: ${formatPrice(subtotal)}`,
    `Delivery: ${formatPrice(deliveryFee)}`,
    `*Total: ${formatPrice(total)}*`,
    "",
    "*My details*",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Address: ${customer.address}`
  );
  if (customer.note) lines.push(`Note: ${customer.note}`);

  return lines.join("\n");
};
