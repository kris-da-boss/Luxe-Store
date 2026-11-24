export default function ErrorMessage({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-2xl border border-primary/15 px-6 py-10 text-center">
      <p className="font-display text-xl text-primary">Something went wrong</p>
      <p className="mt-2 text-foreground/70">{message}</p>
      <p className="mt-1 text-sm text-foreground/50">
        If this keeps happening, please try again in a minute.
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-primary/85"
        >
          Try again
        </button>
      )}
    </div>
  );
}
