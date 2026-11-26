import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// The orders card is a placeholder until Phase 8
export default function Dashboard() {
  const { admin } = useAuth();

  return (
    <section>
      <h1 className="font-display text-4xl font-medium text-primary">Welcome back</h1>
      <p className="mt-2 text-foreground/70">You are signed in as {admin.email}.</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          to="/admin/products"
          className="rounded-2xl border border-primary/15 p-6 transition-colors hover:border-primary"
        >
          <h2 className="font-display text-xl font-medium text-primary">Products</h2>
          <p className="mt-2 text-sm text-foreground/60">Add, edit and remove products and photos.</p>
        </Link>
        <div className="rounded-2xl border border-primary/15 p-6">
          <h2 className="font-display text-xl font-medium text-primary">Orders</h2>
          <p className="mt-2 text-sm text-foreground/60">View orders and update their status. Coming in Phase 8.</p>
        </div>
      </div>
    </section>
  );
}
