import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { createOrder } from "../services/orderService";
import { getPendingOrder } from "../utils/orderSession";
import usePageTitle from "../hooks/usePageTitle";
import formatPrice from "../utils/formatPrice";
import WhatsAppButton from "../components/WhatsAppButton";

export default function OrderConfirmed() {
  const { state } = useLocation();
  const summary = state?.summary;
  usePageTitle("Order confirmed");

  // Shows whether the background save worked. "unknown" after a page refresh.
  const [saveState, setSaveState] = useState(getPendingOrder() ? { status: "saving" } : { status: "unknown" });

  useEffect(() => {
    const pending = getPendingOrder();
    if (!pending) return undefined;

    let cancelled = false;
    const update = (next) => !cancelled && setSaveState(next);

    pending.request
      .then(() => update({ status: "saved" }))
      .catch(async (err) => {
        // 400 means the order itself has a problem (for example a sold-out item)
        if (err.status === 400) return update({ status: "rejected", message: err.message });
        // Otherwise try once more (the server may have been asleep)
        try {
          await createOrder(pending.payload);
          update({ status: "saved" });
        } catch (retryError) {
          if (retryError.response?.status === 400) {
            update({ status: "rejected", message: retryError.response.data?.message });
          } else {
            update({ status: "failed" });
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Opened directly (not after an order): nothing to show
  if (!summary) return <Navigate to="/shop" replace />;

  const { whatsappUrl, tabOpened } = state;

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
      <div className="text-center">
        <h1 className="font-display text-4xl font-medium text-primary sm:text-5xl">
          Thank you for your order
        </h1>

        <p className="mt-4 text-foreground/70">
          Your order number is <span className="font-medium text-primary">{summary.orderNumber}</span>
        </p>

        <p className="mx-auto mt-3 max-w-md text-foreground/70">
          {tabOpened
            ? "Your order is ready in WhatsApp. Tap Send there so we can confirm your total and delivery."
            : "Tap the button below to open WhatsApp and send your order so we can confirm your total and delivery."}
        </p>

        <WhatsAppButton
          size="lg"
          label={tabOpened ? "Open WhatsApp again" : "Send order on WhatsApp"}
          url={whatsappUrl}
          className="mt-8 w-full sm:w-auto"
        />

        <p role="status" aria-live="polite" className="mx-auto mt-5 min-h-[1.5rem] max-w-md text-sm text-foreground/60">
          {saveState.status === "saving" && "Saving your order..."}
          {saveState.status === "saved" && "Your order is saved."}
          {saveState.status === "failed" &&
            "We could not save your order online, but your WhatsApp message has all the details."}
          {saveState.status === "rejected" &&
            `${saveState.message || "One of the items is no longer available."} Please mention it when you chat with us.`}
        </p>
      </div>

      <div className="mt-10 rounded-2xl border border-primary/15 p-6">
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
        <Link to="/shop" className="font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
          Continue shopping
        </Link>
      </p>
    </section>
  );
}
