import { Component } from "react";

// If something crashes while a customer is browsing, show a friendly page
// instead of a blank screen. Also covers "a new version was released" errors.
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Page error:", error, info?.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-4xl font-medium text-primary">Something went wrong</h1>
        <p className="mt-3 max-w-md text-foreground/70">
          Please reload the page. If it keeps happening, send us a message on WhatsApp.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-8 inline-flex items-center justify-center rounded-full bg-primary px-8 py-4 text-base font-medium text-background transition-colors hover:bg-primary/85"
        >
          Reload page
        </button>
        <a href="/" className="mt-4 font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
          Go to the homepage
        </a>
      </main>
    );
  }
}
