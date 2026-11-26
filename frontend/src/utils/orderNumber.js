// Makes the order number in the browser, e.g. DBE-7K2M9Q.
// No 0, O, 1 or I, so it is easy to read out and type.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export default function generateOrderNumber(prefix = "DBE") {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let code = "";
  bytes.forEach((byte) => {
    code += ALPHABET[byte % ALPHABET.length];
  });
  return `${prefix}-${code}`;
}
