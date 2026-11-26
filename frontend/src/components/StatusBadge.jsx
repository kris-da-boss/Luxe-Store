const styles = {
  Pending: "bg-accent/30 text-primary",
  Confirmed: "bg-blue-100 text-blue-900",
  Processing: "bg-purple-100 text-purple-900",
  Completed: "bg-green-100 text-green-900",
  Cancelled: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${styles[status] || "bg-primary/10 text-primary"}`}>
      {status}
    </span>
  );
}
