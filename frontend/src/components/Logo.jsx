import storeConfig from "../config/storeConfig";

function BagIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

// Shopping bag icon + business name. Use light on dark backgrounds.
export default function Logo({ light = false }) {
  const { name, logo } = storeConfig;

  return (
    <span
      className={`inline-flex items-center gap-2.5 ${
        light ? "text-background" : "text-primary"
      }`}
    >
      {logo ? (
        <img src={logo} alt="" className="h-8 w-auto" />
      ) : (
        <BagIcon className={`h-6 w-6 ${light ? "text-accent" : "text-accent"}`} />
      )}
      <span className="font-display text-xl font-semibold tracking-wide sm:text-2xl">
        {name}
      </span>
    </span>
  );
}
