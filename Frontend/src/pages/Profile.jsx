import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value) || 0);

const statusClass = (status) => {
  switch (status) {
    case "delivered":
      return "bg-emerald-100 text-emerald-800";
    case "shipped":
      return "bg-blue-100 text-blue-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
};

function Profile() {
  const { user, logout, isLoading: isAuthLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (isAuthLoading) return undefined;
    if (!user) {
      navigate("/login", {
        replace: true,
        state: { from: "/profile" },
      });
      return undefined;
    }

    const controller = new AbortController();

    async function fetchOrders() {
      try {
        const response = await fetch("/api/v1/orders/me", {
          credentials: "include",
          signal: controller.signal,
        });
        const data = await response.json();

        if (response.status === 401) {
          logout();
          navigate("/login", {
            replace: true,
            state: { from: "/profile" },
          });
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your orders.");
        }

        setOrders(Array.isArray(data.orders) ? data.orders : []);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to load your orders.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingOrders(false);
        }
      }
    }

    fetchOrders();
    return () => controller.abort();
  }, [isAuthLoading, logout, navigate, retryCount, user]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  if (isAuthLoading || !user) {
    return (
      <main
        className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8"
        role="status"
      >
        <p className="text-slate-600">
          {isAuthLoading ? "Loading your account…" : "Redirecting to sign in…"}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Your account
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Sign out
        </button>
      </div>

      <section
        aria-labelledby="account-details-heading"
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800"
          >
            {(user.name || user.email || "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2
              id="account-details-heading"
              className="text-xl font-bold text-slate-950"
            >
              Account details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your ShopNext account information
            </p>
          </div>
        </div>
        <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-slate-500">Name</dt>
            <dd className="mt-1 break-words font-semibold text-slate-900">
              {user.name || "Not provided"}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Email</dt>
            <dd className="mt-1 break-words font-semibold text-slate-900">
              {user.email || "Not provided"}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="orders-heading" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="orders-heading"
              className="text-2xl font-bold tracking-tight text-slate-950"
            >
              Order history
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Review your recent ShopNext purchases.
            </p>
          </div>
          {!loadingOrders && !error && orders.length > 0 && (
            <span className="text-sm text-slate-500">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </span>
          )}
        </div>

        {loadingOrders ? (
          <p
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-600"
            role="status"
          >
            Loading your orders…
          </p>
        ) : error ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <p className="font-medium text-red-800">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError("");
                setLoadingOrders(true);
                setRetryCount((count) => count + 1);
              }}
              className="mt-3 text-sm font-semibold text-red-800 underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div
              aria-hidden="true"
              className="mx-auto flex size-14 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-500"
            >
              ▤
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No orders yet
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Your purchases will appear here after you place an order.
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => {
              const productNames = (order.products || [])
                .map((item) => item.product?.name || "Product")
                .slice(0, 3);
              const additionalProducts = Math.max(
                0,
                (order.products || []).length - productNames.length,
              );

              return (
                <article
                  key={order._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Order
                      </p>
                      <p className="mt-1 break-all font-semibold text-slate-900">
                        #{order._id}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : "Date unavailable"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClass(order.orderStatus)}`}
                    >
                      {order.orderStatus || "pending"}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Items
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        {productNames.length > 0
                          ? productNames.join(", ")
                          : "Order items unavailable"}
                        {additionalProducts > 0 &&
                          `, and ${additionalProducts} more`}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        Payment: {order.paymentInfo?.method || "Not available"} ·{" "}
                        <span className="capitalize">
                          {order.paymentInfo?.paymentStatus || "pending"}
                        </span>
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Total
                      </p>
                      <p className="mt-1 text-lg font-bold text-slate-950">
                        {formatCurrency(order.totalPrice)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default Profile;
