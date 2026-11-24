// 185000 -> "₦185,000"
const formatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export default function formatPrice(amount) {
  return formatter.format(amount);
}
