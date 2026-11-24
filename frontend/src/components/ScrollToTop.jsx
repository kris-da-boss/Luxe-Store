import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Opens every new page at the top (React Router does not do this by itself)
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
