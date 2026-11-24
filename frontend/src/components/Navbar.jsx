import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import storeConfig from "../config/storeConfig";
import { useCart } from "../context/CartContext";
import Logo from "./Logo";
import WhatsAppButton from "./WhatsAppButton";

// Cart icon with a badge showing how many items are inside
function CartLink() {
  const { itemCount } = useCart();

  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
      className="relative p-2 text-primary"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
      {itemCount > 0 && (
        <span className="absolute right-0 top-0 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-primary">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Link>
  );
}

export default function Navbar() {
  const { name, navLinks } = storeConfig;
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the phone menu after tapping a link, or when Escape is pressed
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const linkClass = ({ isActive }) =>
    `text-base transition-colors ${
      isActive
        ? "text-primary underline decoration-accent decoration-2 underline-offset-8"
        : "text-foreground/70 hover:text-primary"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-primary/10 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label={`${name} home`}>
          <Logo />
        </Link>

        {/* Tablet and desktop */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          <CartLink />
          <WhatsAppButton />
        </nav>

        {/* Phone: cart icon and menu button */}
        <div className="-mr-2 flex items-center md:hidden">
          <CartLink />
          <button
            type="button"
            className="p-2 text-primary"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="h-6 w-6" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" className="border-t border-primary/10 bg-background px-4 pb-6 pt-4 md:hidden" aria-label="Mobile">
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  end
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-3 text-lg ${isActive ? "bg-primary/5 text-primary" : "text-foreground/80"}`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <WhatsAppButton size="lg" className="mt-5 w-full" />
        </nav>
      )}
    </header>
  );
}
