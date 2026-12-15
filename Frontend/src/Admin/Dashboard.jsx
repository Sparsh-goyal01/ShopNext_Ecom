import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminCurrency, adminRequest } from "./adminApi";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        const [statsData, ordersData] = await Promise.all([
          adminRequest("/api/v1/admin/analytics", { signal: controller.signal }),
          adminRequest("/api/v1/admin/orders", { signal: controller.signal }),
        ]);
        setStats(statsData);
        setOrders(Array.isArray(ordersData.orders) ? ordersData.orders : []);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Unable to load the dashboard.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [retryCount]);

  const metrics = stats
    ? [
        { label: "Customers", value: stats.totalUsers ?? 0 },
        { label: "Products", value: stats.totalProducts ?? 0 },
        { label: "Orders", value: stats.totalOrders ?? 0 },
        { label: "Revenue", value: adminCurrency(stats.totalRevenue) },
      ]
    : [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Store overview
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Monitor your ShopNext store and manage day-to-day operations.
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          Add product
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              setRetryCount((count) => count + 1);
            }}
            className="font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-slate-600" role="status">
          Loading store metrics…
        </p>
      ) : (
        <>
          <section
            aria-label="Store metrics"
            className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {metrics.map((metric) => (
              <article
                key={metric.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-sm font-medium text-slate-500">
                  {metric.label}
                </p>
                <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950">
                  {metric.value}
                </p>
              </article>
            ))}
          </section>

          <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="font-bold text-slate-950">Recent orders</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest orders placed in your store
                </p>
              </div>
              <Link
                to="/admin/orders"
                className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                View all orders
              </Link>
            </div>
            {orders.length === 0 ? (
              <p className="px-5 py-8 text-sm text-slate-600">
                No orders have been placed yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Order</th>
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order._id}>
                        <td className="px-5 py-4 font-medium text-slate-900">
                          #{String(order._id).slice(-8)}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {order.user?.name || "Customer"}
                        </td>
                        <td className="px-5 py-4 capitalize text-slate-600">
                          {order.orderStatus || "pending"}
                        </td>
                        <td className="px-5 py-4 text-right font-semibold text-slate-900">
                          {adminCurrency(order.totalPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;