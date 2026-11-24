import { Link } from "react-router-dom";

export default function SectionHeading({ title, subtitle, linkTo, linkLabel }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
      <div>
        <h2 className="font-display text-3xl font-medium text-primary sm:text-4xl">
          {title}
        </h2>
        {subtitle && <p className="mt-2 max-w-xl text-foreground/70">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="shrink-0 text-sm font-medium text-primary underline decoration-accent decoration-2 underline-offset-4 hover:text-foreground"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
