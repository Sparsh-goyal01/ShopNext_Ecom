import { useEffect, useState } from "react";
import { adminCurrency, adminRequest, jsonRequest } from "./adminApi";

const orderStatuses = ["pending", "shipped", "delivered", "cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [draftStatuses, setDraftStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingId, setSavingId] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      try {
        const data = await adminRequest("/api/v1/admin/orders", {
          signal: controller.signal,
        });
        const loadedOrders = Array.isArray(data.orders) ? data.orders : [];
        setOrders(loadedOrders);
        setDraftStatuses(
          Object.fromEntries(
            loadedOrders.map((order) => [
              order._id,
              order.orderStatus || "pending",
            ]),
          ),
        );
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Unable to load orders.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadOrders();
    return () => controller.abort();
  }, [retryCount]);

  const updateStatus = async (order) => {
    const status = draftStatuses[order._id];
    if (!status || status === order.orderStatus) return;

    setSavingId(order._id);
    setError("");
    setNotice("");
    try {
      const data = await adminRequest(
        `/api/v1/admin/order/${order._id}`,
        jsonRequest("PUT", { status }),
      );
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id
            ? { ...item, orderStatus: data.order.orderStatus }
            : item,
        ),
      );
      setNotice(`Order #${String(order._id).slice(-8)} updated to ${status}.`);
    } catch (updateError) {
      setError(updateError.message || "Unable to update order status.");
      setDraftStatuses((current) => ({
        ...current,
        [order._id]: order.orderStatus || "pending",
      }));
    } finally {
      setSavingId("");
    }
  };

  return (
    <div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Fulfillment
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Orders
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Review purchases and keep order fulfillment up to date.
        </p>
      </div>

      {notice && (
        <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </p>
      )}
      {error && (
        <div role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              setRetryCount((count) => count + 1);
            }}
            className="mt-2 font-semibold underline underline-offset-4"
          >
            Reload orders
          </button>
        </div>
      )}

      {loading ? (
        <p className="mt-8 text-slate-600" role="status">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">No orders yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Orders will appear here after customers make a purchase.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const currentStatus = order.orderStatus || "pending";
            const isFinal =
              currentStatus === "delivered" || currentStatus === "cancelled";
            const availableStatuses =
              currentStatus === "shipped"
                ? ["shipped", "delivered"]
                : isFinal
                  ? [currentStatus]
                  : orderStatuses;
            const itemLabels = (order.products || []).map((item) => {
              const productName = item.product?.name || "Product";
              return `${productName} × ${item.quantity}`;
            });

            return (
              <article
                key={order._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Order reference
                    </p>
                    <h2 className="mt-1 break-all font-bold text-slate-950">
                      #{order._id}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleString("en-IN")
                        : "Date unavailable"}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-slate-950">
                    {adminCurrency(order.totalPrice)}
                  </p>
                </div>

                <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Customer
                    </h3>
                    <p className="mt-1 font-medium text-slate-900">
                      {order.user?.name || "Customer"}
                    </p>
                    <p className="text-sm text-slate-600">
                      {order.user?.email || "Email unavailable"}
                    </p>
                    {order.shippingInfo && (
                      <p className="mt-2 text-sm leading-5 text-slate-600">
                        {order.shippingInfo.address}, {order.shippingInfo.city},{" "}
                        {order.shippingInfo.state} {order.shippingInfo.pinCode},{" "}
                        {order.shippingInfo.country}
                      </p>
                    )}
                    {order.shippingInfo?.phoneNo && (
                      <p className="mt-1 text-sm text-slate-600">
                        Phone: {order.shippingInfo.phoneNo}
                      </p>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Items and payment
                    </h3>
                    <ul className="mt-1 space-y-1 text-sm text-slate-700">
                      {itemLabels.length > 0 ? (
                        itemLabels.map((label, index) => (
                          <li key={`${order._id}-${index}`}>{label}</li>
                        ))
                      ) : (
                        <li>Order items unavailable</li>
                      )}
                    </ul>
                    <p className="mt-2 text-sm text-slate-600">
                      {order.paymentInfo?.method || "Payment method unavailable"}{" "}
                      · {order.paymentInfo?.paymentStatus || "pending"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-5">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Fulfillment status
                    </span>
                    <select
                      value={draftStatuses[order._id] || currentStatus}
                      disabled={isFinal || savingId === order._id}
                      onChange={(event) =>
                        setDraftStatuses((current) => ({
                          ...current,
                          [order._id]: event.target.value,
                        }))
                      }
                      className="min-w-44 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
                    >
                      {availableStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={
                      isFinal ||
                      savingId === order._id ||
                      draftStatuses[order._id] === currentStatus
                    }
                    onClick={() => updateStatus(order)}
                    className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {savingId === order._id ? "Updating…" : "Update status"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminOrders;