import { useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import usePageTitle from "../hooks/usePageTitle";
import { useCart } from "../context/CartContext";
import formatPrice from "../utils/formatPrice";
import CartItem from "../components/CartItem";
import CheckoutForm from "../components/CheckoutForm";

export default function Cart() {
  const { items, itemCount, subtotal, deliveryFee, total, updateQuantity, removeItem, clearCart } =
    useCart();

  // Wake the server up while the customer fills in the form (the free Render plan sleeps)
  useEffect(() => {
    api.get("/health").catch(() => {});
  }, []);

  usePageTitle("Your cart");

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center sm:py-28">
        <h1 className="font-display text-4xl font-medium text-primary">Your cart is empty</h1>
        <p className="mt-3 text-foreground/70">
          Browse the collection and add the pieces you love.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-primary px-8 py-4 text-base font-medium text-background transition-colors hover:bg-primary/85"
        >
          Shop the collection
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="font-display text-4xl font-medium text-primary sm:text-5xl">Your cart</h1>
      <p className="mt-2 text-foreground/60">
        {itemCount} {itemCount === 1 ? "item" : "items"}
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_26rem] lg:gap-16">
        <div>
          <ul className="divide-y divide-primary/10 border-y border-primary/10">
            {items.map((item) => (
              <CartItem
                key={item.key}
                item={item}
                onQuantityChange={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link
              to="/shop"
              className="font-medium text-primary underline decoration-accent decoration-2 underline-offset-4"
            >
              Continue shopping
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Remove everything from your cart?")) clearCart();
              }}
              className="min-h-[44px] px-2 text-foreground/60 underline underline-offset-4 hover:text-primary"
            >
              Clear cart
            </button>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-primary/15 p-6">
            <h2 className="font-display text-2xl font-medium text-primary">Order summary</h2>
            <dl className="mt-5 space-y-3 text-foreground/80">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd>{formatPrice(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-primary/10 pt-3 text-lg font-medium text-primary">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-foreground/60">
              Delivery is a flat rate. We confirm your final total with you on WhatsApp.
            </p>

            <div className="mt-8 border-t border-primary/10 pt-8">
              <CheckoutForm
                items={items}
                subtotal={subtotal}
                deliveryFee={deliveryFee}
                total={total}
              />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
