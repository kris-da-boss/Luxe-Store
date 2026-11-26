import { useState } from "react";
import { useNavigate } from "react-router-dom";
import storeConfig from "../config/storeConfig";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";
import getErrorMessage from "../utils/errorMessage";
import { buildOrderMessage, buildWhatsAppUrl } from "../utils/whatsapp";
import { WhatsAppIcon } from "./WhatsAppButton";

const FIELD_ORDER = ["name", "phone", "address", "note"];

const validate = (values) => {
  const errors = {};

  const name = values.name.trim();
  if (name.length < 2) errors.name = "Please enter your full name.";
  else if (name.length > 80) errors.name = "That name is too long.";

  const phone = values.phone.replace(/[\s()-]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) {
    errors.phone = "Enter a valid phone number, for example 0801 234 5678.";
  }

  const address = values.address.trim();
  if (address.length < 10) errors.address = "Please enter your full delivery address.";
  else if (address.length > 250) errors.address = "Please keep the address under 250 characters.";

  if (values.note.length > 300) errors.note = "Please keep your note under 300 characters.";

  return errors;
};

const inputClass = (hasError) =>
  `w-full rounded-xl border bg-background px-4 py-3 text-base text-foreground placeholder:text-foreground/40 focus:border-primary ${
    hasError ? "border-red-600" : "border-primary/20"
  }`;

function Field({ id, label, optional, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-primary">
        {label} {optional && <span className="font-normal text-foreground/50">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutForm({ items, subtotal, deliveryFee, total }) {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [values, setValues] = useState({ name: "", phone: "", address: "", note: "" });
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const errors = validate(values);
  const showError = (field) => (touched[field] ? errors[field] : undefined);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ name: true, phone: true, address: true, note: true });
    setError(null);

    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    const customer = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      address: values.address.trim(),
      note: values.note.trim(),
    };

    // Phones only allow a new tab straight after a tap, so we open it now
    // and send it to WhatsApp as soon as the order is saved.
    const tab = window.open("", "_blank");
    if (tab) {
      try {
        tab.document.title = "Opening WhatsApp...";
        tab.document.body.textContent = "Opening WhatsApp...";
      } catch {
        // The tab still works without the text
      }
    }

    setSubmitting(true);

    let order = null;
    try {
      order = await createOrder({
        items: items.map(({ productId, length, colour, texture, quantity }) => ({
          productId,
          length,
          colour,
          texture,
          quantity,
        })),
        customer,
      });
    } catch (err) {
      // 400 means the order itself has a problem (for example a sold-out item): stop and explain
      if (err.response?.status === 400) {
        tab?.close();
        setError(getErrorMessage(err));
        setSubmitting(false);
        return;
      }
      // Anything else (server asleep or offline): carry on to WhatsApp so the sale is not lost
    }

    // Prices come from the saved order when we have one, otherwise from the cart
    const summary = order
      ? {
          orderNumber: order.orderNumber,
          items: order.items.map((item) => ({
            name: item.name,
            length: item.length,
            colour: item.colour,
            texture: item.texture,
            price: item.unitPrice,
            quantity: item.quantity,
          })),
          subtotal: order.subtotal,
          deliveryFee: order.deliveryFee,
          total: order.total,
        }
      : {
          orderNumber: null,
          items: items.map(({ name, length, colour, texture, price, quantity }) => ({
            name,
            length,
            colour,
            texture,
            price,
            quantity,
          })),
          subtotal,
          deliveryFee,
          total,
        };

    const message = buildOrderMessage({ storeName: storeConfig.name, ...summary, customer });
    const whatsappUrl = buildWhatsAppUrl(storeConfig.whatsappNumber, message);

    if (tab && !tab.closed) tab.location.href = whatsappUrl;

    clearCart();
    navigate("/order-confirmed", {
      replace: true,
      state: { summary, whatsappUrl, saved: Boolean(order), tabOpened: Boolean(tab) },
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <h2 className="font-display text-2xl font-medium text-primary">Your details</h2>

      <Field id="field-name" label="Full name" error={showError("name")}>
        <input
          id="field-name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(showError("name"))}
          aria-describedby={showError("name") ? "field-name-error" : undefined}
          className={inputClass(showError("name"))}
        />
      </Field>

      <Field id="field-phone" label="Phone number" error={showError("phone")}>
        <input
          id="field-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(showError("phone"))}
          aria-describedby={showError("phone") ? "field-phone-error" : undefined}
          className={inputClass(showError("phone"))}
        />
      </Field>

      <Field id="field-address" label="Delivery address" error={showError("address")}>
        <textarea
          id="field-address"
          name="address"
          rows={3}
          autoComplete="street-address"
          value={values.address}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(showError("address"))}
          aria-describedby={showError("address") ? "field-address-error" : undefined}
          className={inputClass(showError("address"))}
        />
      </Field>

      <Field id="field-note" label="Note" optional error={showError("note")}>
        <textarea
          id="field-note"
          name="note"
          rows={2}
          maxLength={300}
          placeholder="Anything we should know?"
          value={values.note}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(showError("note"))}
          aria-describedby={showError("note") ? "field-note-error" : undefined}
          className={inputClass(showError("note"))}
        />
      </Field>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="wa-button inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-8 py-4 text-base font-semibold text-[#06301F] transition-colors hover:bg-[#1FBE5A] disabled:opacity-70"
      >
        <WhatsAppIcon className="wa-icon h-5 w-5 shrink-0" />
        {submitting ? "Placing your order..." : "Send order on WhatsApp"}
      </button>
    </form>
  );
}
