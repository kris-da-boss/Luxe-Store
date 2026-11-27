import { Link } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFound() {
  usePageTitle("Page not found");

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:py-32">
      <p className="font-display text-7xl font-medium text-accent">404</p>
      <h1 className="mt-4 font-display text-3xl font-medium text-primary">
        This page does not exist
      </h1>
      <p className="mt-3 text-foreground/70">
        The link may be broken, or the page may have moved.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center justify-center rounded-full bg-primary px-8 py-3.5 font-medium text-background transition-colors hover:bg-primary/85"
      >
        Go to the homepage
      </Link>
    </section>
  );
}
