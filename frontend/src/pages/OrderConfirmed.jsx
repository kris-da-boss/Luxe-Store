import { Link, Navigate, useLocation } from "react-router-dom";
import formatPrice from "../utils/formatPrice";
import WhatsAppButton from "../components/WhatsAppButton";

export default function OrderConfirmed() {
  const { state } = useLocation();

  // Opened directly (not after an order): nothing to show
  if (!state?.summary) return <Navigate to="/shop" replace />;

  const { summary, whatsappUrl, saved, tabOpened } = state;

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
      <div className="text-center">
        <h1 className="font-display text-4xl font-medium text-primary sm:text-5xl">
          {saved ? "Order placed" : "Almost done"}
        </h1>

        {saved && summary.orderNumber && (
          <p className="mt-4 text-foreground/70">
            Your order number is{" "}
            <span className="font-medium text-primary">{summary.orderNumber}</span>
          </p>
        )}

        <p className="mx-auto mt-3 max-w-md text-foreground/70">
          {saved
            ? tabOpened
              ? "Your order is ready in WhatsApp. Tap Send there so we can confirm your total and delivery."
              : "Tap the button below to open WhatsApp and send your order so we can confirm your total and delivery."
            : "We could not save your order online, but all your details are in the WhatsApp message. Tap Send there and we will take it from there."}
        </p>

        <WhatsAppButton
          size="lg"
          label={tabOpened ? "Open WhatsApp again" : "Send order on WhatsApp"}
          url={whatsappUrl}
          className="mt-8 w-full sm:w-auto"
        />
      </div>

      <div className="mt-12 rounded-2xl border border-primary/15 p-6">
        <h2 className="font-display text-2xl font-medium text-primary">Your order</h2>
        <ul className="mt-4 divide-y divide-primary/10">
          {summary.items.map((item, index) => {
            const options = [item.length, item.colour, item.texture].filter(Boolean);
            return (
              <li key={index} className="flex justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="font-medium text-primary">{item.name}</p>
                  {options.length > 0 && (
                    <p className="mt-0.5 text-sm text-foreground/60">{options.join(" \u00b7 ")}</p>
                  )}
                  <p className="mt-0.5 text-sm text-foreground/60">
                    {formatPrice(item.price)} x {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 font-medium text-primary">{formatPrice(item.price * item.quantity)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-primary/10 pt-4 text-foreground/80">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(summary.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{formatPrice(summary.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between text-lg font-medium text-primary">
            <dt>Total</dt>
            <dd>{formatPrice(summary.total)}</dd>
          </div>
        </dl>
      </div>

      <p className="mt-8 text-center">
        <Link
          to="/shop"
          className="font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
        >
          Continue shopping
        </Link>
      </p>
    </section>
  );
}
