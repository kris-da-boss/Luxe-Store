import { useAuth } from "../../context/AuthContext";

// Placeholder: the real dashboard arrives with products (Phase 7) and orders (Phase 8)
export default function Dashboard() {
  const { admin } = useAuth();

  return (
    <section>
      <h1 className="font-display text-4xl font-medium text-primary">Welcome back</h1>
      <p className="mt-2 text-foreground/70">You are signed in as {admin.email}.</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-primary/15 p-6">
          <h2 className="font-display text-xl font-medium text-primary">Products</h2>
          <p className="mt-2 text-sm text-foreground/60">Add, edit and remove products. Coming in Phase 7.</p>
        </div>
        <div className="rounded-2xl border border-primary/15 p-6">
          <h2 className="font-display text-xl font-medium text-primary">Orders</h2>
          <p className="mt-2 text-sm text-foreground/60">View orders and update their status. Coming in Phase 8.</p>
        </div>
      </div>
    </section>
  );
}
