import storeConfig from "../config/storeConfig";
import { buildWhatsAppUrl } from "../utils/whatsapp";

// Temporary homepage. The full homepage is built in Phase 3.
export default function Home() {
  const { name, description, hero, whatsappNumber } = storeConfig;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello ${name}, I would like to make an enquiry.`
  );

  return (
    <section className="bg-primary text-background">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
        <h1 className="max-w-4xl font-display text-4xl font-medium leading-[1.1] sm:text-6xl lg:text-7xl">
          {hero.title}
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-background/70 sm:text-lg">
          {description}
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex w-full items-center justify-center rounded-full bg-accent px-8 py-4 text-base font-medium text-primary transition-colors hover:bg-background sm:w-auto"
        >
          Chat on WhatsApp
        </a>
        <p className="mt-8 text-sm text-background/60">
          The full collection is coming soon.
        </p>
      </div>
    </section>
  );
}
