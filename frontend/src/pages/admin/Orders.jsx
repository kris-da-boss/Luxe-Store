import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchOrders } from "../../services/adminOrderService";
import getErrorMessage from "../../utils/errorMessage";
import formatPrice from "../../utils/formatPrice";
import formatDate from "../../utils/formatDate";
import { ORDER_STATUSES } from "../../utils/orderStatus";
import SearchBar from "../../components/SearchBar";
import StatusBadge from "../../components/StatusBadge";
import ErrorMessage from "../../components/ErrorMessage";

const PAGE_SIZE = 20;

export default function Orders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryKey = searchParams.toString();
  const status = searchParams.get("status") || "";
  const q = searchParams.get("q") || "";

  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 0, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(null);

  const toParams = (page) => ({
    status: status || undefined,
    search: q || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const updateFilters = (patch, { replace = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next, { replace });
  };

  useEffect(() => {
    let cancelled = false;
    const current = new URLSearchParams(queryKey);
    setLoading(true);
    setError(null);
    setMoreError(null);

    fetchOrders({
      status: current.get("status") || undefined,
      search: current.get("q") || undefined,
      page: 1,
      limit: PAGE_SIZE,
    })
      .then((data) => {
        if (cancelled) return;
        setOrders(data.orders);
        setMeta({ page: data.page, pages: data.pages, total: data.total });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setOrders([]);
        setError(getErrorMessage(err));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, attempt]);

  const loadMore = async () => {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const data = await fetchOrders(toParams(meta.page + 1));
      setOrders((current) => [...current, ...data.orders]);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      setMoreError(getErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const chipClass = (active) =>
    `min-h-[44px] rounded-full border px-4 py-2 text-sm transition-colors ${
      active ? "border-primary bg-primary text-background" : "border-primary/20 text-foreground hover:border-primary"
    }`;

  return (
    <section>
      <h1 className="font-display text-4xl font-medium text-primary">Orders</h1>

      <div className="mt-6">
        <SearchBar
          value={q}
          onSearch={(value) => updateFilters({ q: value }, { replace: true })}
          placeholder="Search order number, name or phone"
          label="Search orders"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        <button type="button" aria-pressed={!status} onClick={() => updateFilters({ status: "" })} className={chipClass(!status)}>
          All
        </button>
        {ORDER_STATUSES.map((item) => (
          <button key={item} type="button" aria-pressed={status === item} onClick={() => updateFilters({ status: item })} className={chipClass(status === item)}>
            {item}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {!loading && !error && (
          <p className="mb-4 text-sm text-foreground/60">
            {meta.total} {meta.total === 1 ? "order" : "orders"}
          </p>
        )}

        {loading && orders.length === 0 && (
          <p className="text-foreground/60" aria-busy="true">
            Loading orders...
          </p>
        )}

        {error && <ErrorMessage message={error} onRetry={() => setAttempt((n) => n + 1)} />}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-2xl border border-primary/15 px-6 py-14 text-center">
            <p className="font-display text-xl text-primary">No orders found</p>
            <p className="mt-2 text-foreground/70">
              {status || q ? "Try a different search or status." : "New orders will appear here."}
            </p>
          </div>
        )}

        {!error && orders.length > 0 && (
          <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <ul className="divide-y divide-primary/10 border-y border-primary/10">
              {orders.map((order) => (
                <li key={order._id}>
                  <Link to={`/admin/orders/${order._id}`} className="flex items-start justify-between gap-4 py-5 hover:bg-primary/[0.03]">
                    <div className="min-w-0">
                      <p className="font-medium text-primary">{order.orderNumber}</p>
                      <p className="mt-0.5 truncate text-foreground/80">{order.customer.name}</p>
                      <p className="mt-0.5 text-sm text-foreground/60">
                        {formatDate(order.createdAt)} &middot; {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-medium text-primary">{formatPrice(order.total)}</p>
                      <div className="mt-1.5">
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {moreError && (
              <div className="mt-8">
                <ErrorMessage message={moreError} onRetry={loadMore} />
              </div>
            )}

            {meta.page < meta.pages && !moreError && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center justify-center rounded-full border border-primary px-8 py-3.5 font-medium text-primary transition-colors hover:bg-primary hover:text-background disabled:opacity-60"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
