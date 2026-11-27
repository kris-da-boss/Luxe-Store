import storeConfig from "../config/storeConfig";
import usePageTitle from "../hooks/usePageTitle";

const UPDATED = "27 November 2026";

function Section({ title, children }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-medium text-primary">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-foreground/80">{children}</div>
    </section>
  );
}

export default function Privacy() {
  usePageTitle("Privacy policy", "How we handle the information you give us when you order from our store.");
  const { name, contact } = storeConfig;

  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-4xl font-medium text-primary sm:text-5xl">Privacy policy</h1>
      <p className="mt-3 text-sm text-foreground/60">Last updated: {UPDATED}</p>

      <p className="mt-8 leading-relaxed text-foreground/80">
        {name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) runs this website. This page explains what information we
        collect when you browse or place an order, and what we do with it.
      </p>

      <Section title="What we collect">
        <p>When you place an order, we collect:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>your name, phone number and delivery address,</li>
          <li>an optional note, if you write one,</li>
          <li>the items you ordered, the total, the order number and the time of the order.</li>
        </ul>
        <p>
          You do not need an account to shop. This website does not take card payments and does not collect
          card details.
        </p>
        <p>
          Your cart is saved on your own phone or computer, in your browser, so it is still there when you come
          back. You can empty it at any time from the cart page.
        </p>
      </Section>

      <Section title="How we use it">
        <ul className="list-disc space-y-1 pl-6">
          <li>to prepare, confirm and deliver your order,</li>
          <li>to contact you about your order by WhatsApp or phone,</li>
          <li>to keep the records every business needs.</li>
        </ul>
        <p>We do not sell your information, and we do not use it for third-party advertising.</p>
      </Section>

      <Section title="WhatsApp">
        <p>
          Orders are sent to us through WhatsApp. WhatsApp is run by Meta, and your messages are handled by
          WhatsApp under its own terms and privacy policy.
        </p>
      </Section>

      <Section title="Where your information is kept">
        <p>
          Order details are stored in an online database (MongoDB Atlas). Only our private admin login can view
          them. The website itself is hosted on Vercel and Render, and product photos are stored on Cloudinary.
        </p>
        <p>
          This website loads its text fonts from Google Fonts, which means your browser contacts Google&rsquo;s
          servers when a page loads.
        </p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep order records for as long as we need them to run the business and to meet our legal and tax
          responsibilities.
        </p>
      </Section>

      <Section title="Your choices">
        <p>
          You can ask us what information we hold about you, ask us to correct it, or ask us to delete it where
          we are allowed to. Contact us using the details below.
        </p>
      </Section>

      <Section title="Security">
        <p>
          This website uses secure (HTTPS) connections, and only we can view orders. No online system is
          completely risk-free, but we take care to protect your information.
        </p>
      </Section>

      <Section title="Changes to this page">
        <p>If we change how we handle information, we will update this page and its date.</p>
      </Section>

      <Section title="Contact us">
        <ul className="space-y-1">
          {contact.email && (
            <li>
              Email:{" "}
              <a href={`mailto:${contact.email}`} className="text-primary underline decoration-accent decoration-2 underline-offset-4">
                {contact.email}
              </a>
            </li>
          )}
          {contact.phone && (
            <li>
              Phone:{" "}
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="text-primary underline decoration-accent decoration-2 underline-offset-4">
                {contact.phone}
              </a>
            </li>
          )}
          {contact.address && <li>Address: {contact.address}</li>}
        </ul>
      </Section>
    </article>
  );
}
