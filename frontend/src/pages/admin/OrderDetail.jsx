import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import storeConfig from "../../config/storeConfig";
import useFetch from "../../hooks/useFetch";
import { fetchOrder, updateOrderStatus } from "../../services/adminOrderService";
import getErrorMessage from "../../utils/errorMessage";
import formatPrice from "../../utils/formatPrice";
import formatDate from "../../utils/formatDate";
import optimizeImage from "../../utils/imageUrl";
import { ORDER_STATUSES } from "../../utils/orderStatus";
import { buildWhatsAppUrl, toInternationalPhone } from "../../utils/whatsapp";
import StatusBadge from "../../components/StatusBadge";
import ErrorMessage from "../../components/ErrorMessage";
import { BagIcon } from "../../components/Logo";

function OrderView({ initialOrder }) {
  const [order, setOrder] = useState(initialOrder);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const changeStatus = async (status) => {
    if (status === order.status || saving) return;
    if (status === "Cancelled" && !window.confirm("Mark this order as cancelled?")) return;

    setSaving(true);
    setError(null);
    try {
      setOrder(await updateOrderStatus(order._id, status));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const { customer } = order;
  const whatsappUrl = buildWhatsAppUrl(
    toInternationalPhone(customer.phone),
    `Hello ${customer.name}, this is ${storeConfig.name} about your order ${order.orderNumber}.`
  );
  const linkButton =
    "inline-flex min-h-[44px] items-center justify-center rounded-full border border-primary/30 px-5 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-background";

  return (
    <section className="mx-auto max-w-3xl">
      <Link to="/admin/orders" className="text-sm font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
        Back to orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-medium text-primary">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-foreground/60">Placed {formatDate(order.createdAt)}</p>

      {/* Status */}
      <div className="mt-8">
        <h2 className="font-display text-2xl font-medium text-primary">Status</h2>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Order status">
          {ORDER_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              role="radio"
              aria-checked={order.status === status}
              disabled={saving}
              onClick={() => changeStatus(status)}
              className={`min-h-[44px] rounded-full border px-5 py-2 text-sm transition-colors disabled:opacity-60 ${
                order.status === status
                  ? "border-primary bg-primary text-background"
                  : "border-primary/20 text-foreground hover:border-primary"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        {saving && <p className="mt-3 text-sm text-foreground/60">Saving...</p>}
        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
      </div>

      {/* Customer */}
      <div className="mt-10 rounded-2xl border border-primary/15 p-6">
        <h2 className="font-display text-2xl font-medium text-primary">Customer</h2>
        <dl className="mt-4 space-y-3">
          <div>
            <dt className="text-sm text-foreground/60">Name</dt>
            <dd className="text-foreground">{customer.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-foreground/60">Phone</dt>
            <dd className="text-foreground">{customer.phone}</dd>
          </div>
          <div>
            <dt className="text-sm text-foreground/60">Delivery address</dt>
            <dd className="whitespace-pre-line text-foreground">{customer.address}</dd>
          </div>
          {customer.note && (
            <div>
              <dt className="text-sm text-foreground/60">Note</dt>
              <dd className="whitespace-pre-line text-foreground">{customer.note}</dd>
            </div>
          )}
        </dl>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={`tel:${customer.phone.replace(/[\s()-]/g, "")}`} className={linkButton}>
            Call customer
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={linkButton}>
            Message on WhatsApp
          </a>
        </div>
      </div>

      {/* Items */}
      <div className="mt-6 rounded-2xl border border-primary/15 p-6">
        <h2 className="font-display text-2xl font-medium text-primary">Items</h2>
        <ul className="mt-4 divide-y divide-primary/10">
          {order.items.map((item, index) => {
            const options = [item.length, item.colour, item.texture].filter(Boolean);
            return (
              <li key={index} className="flex gap-4 py-4">
                <div className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/[0.06]">
                  {item.image ? (
                    <img src={optimizeImage(item.image, 160)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <BagIcon className="h-6 w-6 text-accent/60" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-primary">{item.name}</p>
                  {options.length > 0 && <p className="mt-0.5 text-sm text-foreground/60">{options.join(" \u00b7 ")}</p>}
                  <p className="mt-0.5 text-sm text-foreground/60">
                    {formatPrice(item.unitPrice)} x {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 font-medium text-primary">{formatPrice(item.unitPrice * item.quantity)}</p>
              </li>
            );
          })}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-primary/10 pt-4 text-foreground/80">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{formatPrice(order.deliveryFee)}</dd>
          </div>
          <div className="flex justify-between text-lg font-medium text-primary">
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const { data, loading, error, retry } = useFetch(() => fetchOrder(id), [id]);

  if (loading) return <p className="text-foreground/60" aria-busy="true">Loading order...</p>;

  if (error) {
    return (
      <div className="mx-auto max-w-xl">
        <ErrorMessage message={error} onRetry={retry} />
        <p className="mt-6 text-center">
          <Link to="/admin/orders" className="font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
            Back to orders
          </Link>
        </p>
      </div>
    );
  }

  // key resets the page when a different order is opened
  return <OrderView key={data._id} initialOrder={data} />;
}
