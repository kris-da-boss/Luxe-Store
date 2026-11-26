import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { fetchStats } from "../../services/adminOrderService";
import formatPrice from "../../utils/formatPrice";
import formatDate from "../../utils/formatDate";
import { ORDER_STATUSES } from "../../utils/orderStatus";
import StatusBadge from "../../components/StatusBadge";
import ErrorMessage from "../../components/ErrorMessage";

function StatCard({ label, value, to, highlight }) {
  const classes = `block rounded-2xl border p-5 transition-colors ${
    highlight ? "border-accent bg-accent/15" : "border-primary/15"
  } ${to ? "hover:border-primary" : ""}`;

  const content = (
    <>
      <p className="text-sm text-foreground/70">{label}</p>
      <p className="mt-2 font-display text-3xl font-medium text-primary">{value}</p>
    </>
  );

  return to ? (
    <Link to={to} className={classes}>
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}

export default function Dashboard() {
  const { data, loading, error, retry } = useFetch(fetchStats);

  return (
    <section>
      <h1 className="font-display text-4xl font-medium text-primary">Dashboard</h1>

      {loading && (
        <p className="mt-6 text-foreground/60" aria-busy="true">
          Loading your numbers...
        </p>
      )}

      {error && (
        <div className="mt-6">
          <ErrorMessage message={error} onRetry={retry} />
        </div>
      )}

      {data && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Waiting for you"
              value={data.counts.Pending}
              to="/admin/orders?status=Pending"
              highlight={data.counts.Pending > 0}
            />
            <StatCard label="Orders today" value={data.ordersToday} />
            <StatCard label="All orders" value={data.totalOrders} to="/admin/orders" />
            <StatCard label="Income (completed)" value={formatPrice(data.income)} />
          </div>

          <div className="mt-10">
            <h2 className="font-display text-2xl font-medium text-primary">Orders by status</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {ORDER_STATUSES.map((status) => (
                <Link
                  key={status}
                  to={`/admin/orders?status=${status}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-primary/20 px-4 py-2 text-sm text-foreground hover:border-primary"
                >
                  {status}
                  <span className="font-medium text-primary">{data.counts[status]}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl font-medium text-primary">Latest orders</h2>
              <Link to="/admin/orders" className="text-sm font-medium text-primary underline decoration-accent decoration-2 underline-offset-4">
                View all
              </Link>
            </div>

            {data.recentOrders.length === 0 ? (
              <p className="mt-4 text-foreground/70">No orders yet. They will appear here as customers order.</p>
            ) : (
              <ul className="mt-4 divide-y divide-primary/10 border-y border-primary/10">
                {data.recentOrders.map((order) => (
                  <li key={order._id}>
                    <Link to={`/admin/orders/${order._id}`} className="flex items-start justify-between gap-4 py-4 hover:bg-primary/[0.03]">
                      <div className="min-w-0">
                        <p className="font-medium text-primary">{order.orderNumber}</p>
                        <p className="truncate text-sm text-foreground/70">
                          {order.customer.name} &middot; {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-medium text-primary">{formatPrice(order.total)}</p>
                        <div className="mt-1">
                          <StatusBadge status={order.status} />
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-10">
            <Link
              to="/admin/products"
              className="inline-flex items-center rounded-2xl border border-primary/15 px-5 py-4 text-foreground hover:border-primary"
            >
              Manage products
              <span className="ml-3 font-medium text-primary">{data.productCount}</span>
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
