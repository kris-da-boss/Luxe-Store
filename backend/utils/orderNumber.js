import crypto from "crypto";

// No 0, O, 1 or I, so numbers are easy to read out and type
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Example: DBE-7K2M9Q  (set ORDER_PREFIX in the environment to change "DBE")
export default function generateOrderNumber() {
  const prefix = (process.env.ORDER_PREFIX || "DBE").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5) || "ORD";
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (const byte of bytes) code += ALPHABET[byte % ALPHABET.length];
  return `${prefix}-${code}`;
}
