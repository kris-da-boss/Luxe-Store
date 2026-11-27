import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useNoIndex from "../hooks/useNoIndex";
import usePageTitle from "../hooks/usePageTitle";
import Logo from "../components/Logo";

const adminLinks = [
  { label: "Dashboard", to: "/admin", end: true },
  { label: "Products", to: "/admin/products", end: false },
  { label: "Categories", to: "/admin/categories", end: false },
  { label: "Orders", to: "/admin/orders", end: false },
];

// The frame around every admin page (separate from the public website)
export default function AdminLayout() {
  useNoIndex();
  usePageTitle("Admin");
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/admin" aria-label="Admin dashboard">
            <Logo light />
          </Link>
          <div className="flex items-center gap-3 text-sm sm:gap-5">
            <span className="hidden text-background/70 md:inline">{admin.email}</span>
            <Link to="/" className="text-background/80 hover:text-accent">
              View store
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-background/30 px-4 py-2 transition-colors hover:bg-background hover:text-primary"
            >
              Log out
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-7xl gap-6 px-4 pb-3 text-sm sm:px-6 lg:px-8" aria-label="Admin">
          {adminLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `py-1 transition-colors ${
                  isActive
                    ? "text-accent underline decoration-accent decoration-2 underline-offset-8"
                    : "text-background/70 hover:text-background"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
