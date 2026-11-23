import storeConfig from "../config/storeConfig";
import WhatsAppButton from "../components/WhatsAppButton";

// Temporary homepage. The full homepage is built in Phase 3.
export default function Home() {
  const { description, hero } = storeConfig;

  return (
    <section className="bg-primary text-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
        <h1 className="max-w-4xl font-display text-4xl font-medium leading-[1.1] sm:text-6xl lg:text-7xl">
          {hero.title}
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-background/70 sm:text-lg">
          {description}
        </p>
        <WhatsAppButton size="lg" className="mt-10 w-full sm:w-auto" />
        <p className="mt-8 text-sm text-background/60">
          The full collection is coming soon.
        </p>
      </div>
    </section>
  );
}
