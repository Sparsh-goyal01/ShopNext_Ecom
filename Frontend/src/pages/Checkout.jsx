import { useContext, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import { clearCart } from "../store/cartSlice";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(value);

const initialAddress = {
  address: "",
  city: "",
  state: "",
  country: "India",
  pinCode: "",
  phoneNo: "",
};

async function loadRazorpay() {
  if (window.Razorpay) return true;

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function Checkout() {
  const { user, isLoading: isAuthLoading } = useContext(AuthContext);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const [address, setAddress] = useState(initialAddress);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Razorpay");
  const [paymentGatewayUnavailable, setPaymentGatewayUnavailable] = useState(false);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0,
  );

  const saveOrder = async (paymentInfo) => {
    const response = await fetch("/api/v1/order/new", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        products: cartItems.map((item) => ({
          product: item._id ?? item.id,
          quantity: Number(item.quantity),
        })),
        shippingInfo: {
          ...address,
          pinCode: Number(address.pinCode),
          phoneNo: Number(address.phoneNo.replace(/\D/g, "")),
        },
        totalPrice,
        paymentInfo,
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "We couldn't save your order.");
    }

    dispatch(clearCart());
    setOrderId(data.order?._id || "");
  };

  const placeCodOrder = async () => {
    if (!user || cartItems.length === 0 || paymentSubmitted) return;

    setError("");
    setIsProcessing(true);
    try {
      await saveOrder({
        id: "COD",
        paymentStatus: "pending",
        method: "Cash on Delivery",
      });
    } catch (orderError) {
      setError(orderError.message || "We couldn't place your COD order.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async (event) => {
    event.preventDefault();
    setError("");

    if (!user) {
      setError("Please sign in before placing your order.");
      return;
    }

    if (cartItems.length === 0 || totalPrice <= 0) {
      setError("Your cart is empty.");
      return;
    }

    setIsProcessing(true);
    try {
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) {
        throw new Error("Payment service couldn't be loaded.");
      }

      const orderResponse = await fetch("/api/v1/order", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: totalPrice }),
      });
      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.message || "Unable to start payment.");
      }

      const paymentOrder = orderData.order;
      if (!paymentOrder?.id || !orderData.keyId) {
        throw new Error("The payment service returned an invalid order.");
      }

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "ShopNext",
        description: "Your ShopNext order",
        order_id: paymentOrder.id,
        prefill: {
          name: user.name || "",
          email: user.email || "",
          contact: address.phoneNo,
        },
        theme: { color: "#047857" },
        handler: async (paymentResponse) => {
          setPaymentSubmitted(true);
          try {
            const verifyResponse = await fetch("/api/v1/payment/verify", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(paymentResponse),
            });
            const verification = await verifyResponse.json();

            if (!verifyResponse.ok || !verification.success) {
              throw new Error(
                verification.message || "Payment verification failed.",
              );
            }

            await saveOrder({
              id: paymentResponse.razorpay_payment_id,
              paymentStatus: "completed",
              method: "Razorpay",
            });
          } catch (paymentError) {
            setError(
              `${paymentError.message || "Payment could not be confirmed."} Do not place a duplicate COD order. Contact support with payment ID ${paymentResponse.razorpay_payment_id}.`,
            );
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            setError("Online payment was cancelled. You can try again or choose Cash on Delivery.");
          },
        },
      });

      razorpay.on("payment.failed", (paymentFailure) => {
        setPaymentGatewayUnavailable(true);
        setError(
          paymentFailure.error?.description ||
            "Online payment failed. You can retry or choose Cash on Delivery.",
        );
        setIsProcessing(false);
      });
      razorpay.open();
    } catch (paymentError) {
      setPaymentGatewayUnavailable(true);
      setError(
        `${paymentError.message || "Payment could not be started."} Choose Cash on Delivery below or try again.`,
      );
      setIsProcessing(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (paymentMethod === "Cash on Delivery") {
      placeCodOrder();
      return;
    }
    handlePayment(event);
  };

  if (orderId) {
    return (
      <main className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <section className="max-w-lg text-center">
          <div
            aria-hidden="true"
            className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700"
          >
            ✓
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950">
            Order placed successfully
          </h1>
          <p className="mt-3 text-slate-600">
            Thank you for shopping with ShopNext.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Order reference: <span className="font-medium">{orderId}</span>
          </p>
          <Link
            to="/"
            className="mt-7 inline-flex rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Continue shopping
          </Link>
        </section>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Your cart is empty
        </h1>
        <p className="mt-3 text-slate-600">
          Add some products before proceeding to checkout.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
          Almost yours
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Checkout
        </h1>
      </div>

      {isAuthLoading ? (
        <p className="text-slate-600" role="status">Checking your account…</p>
      ) : !user ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-slate-900">Sign in to continue</h2>
          <p className="mt-2 text-sm text-slate-600">
            Your cart will be saved while you sign in.
          </p>
          <Link
            to="/login"
            state={{ from: "/checkout" }}
            className="mt-4 inline-flex rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Sign in
          </Link>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]"
        >
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
            <h2 className="text-xl font-bold text-slate-950">
              Shipping information
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Shipping for {user.name} ({user.email})
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Street address
                </span>
                <input
                  type="text"
                  autoComplete="street-address"
                  required
                  value={address.address}
                  onChange={(event) =>
                    setAddress({ ...address, address: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              {[
                ["city", "City", "address-level2"],
                ["state", "State / Province", "address-level1"],
                ["country", "Country", "country-name"],
                ["pinCode", "PIN / Postal code", "postal-code"],
                ["phoneNo", "Phone number", "tel"],
              ].map(([field, label, autocomplete]) => (
                <label key={field}>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    {label}
                  </span>
                  <input
                    type={field === "phoneNo" || field === "pinCode" ? "tel" : "text"}
                    inputMode={field === "phoneNo" || field === "pinCode" ? "numeric" : undefined}
                    pattern={
                      field === "pinCode"
                        ? "[0-9]{4,10}"
                        : field === "phoneNo"
                          ? "[0-9+() -]{7,20}"
                          : undefined
                    }
                    autoComplete={autocomplete}
                    required
                    value={address[field]}
                    onChange={(event) =>
                      setAddress({ ...address, [field]: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </label>
              ))}
            </div>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-950">Order summary</h2>
            <ul className="mt-5 max-h-56 divide-y divide-slate-200 overflow-y-auto">
              {cartItems.map((item) => (
                <li
                  key={item._id ?? item.id}
                  className="flex justify-between gap-4 py-3 text-sm"
                >
                  <span className="min-w-0 text-slate-600">
                    {item.name} <span className="text-slate-400">× {item.quantity}</span>
                  </span>
                  <span className="shrink-0 font-medium text-slate-900">
                    {formatCurrency((Number(item.price) || 0) * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-slate-200 pt-4">
              <div className="flex justify-between gap-4 text-base font-bold text-slate-950">
                <span>Total</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Shipping charges and taxes are not included. Payment will be processed securely by Razorpay.
              </p>
            </div>

            <fieldset className="mt-5 space-y-3">
              <legend className="mb-2 text-sm font-semibold text-slate-900">
                Payment method
              </legend>
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                paymentMethod === "Razorpay"
                  ? "border-emerald-600 bg-emerald-50"
                  : "border-slate-200 bg-white"
              } ${paymentSubmitted ? "cursor-not-allowed opacity-60" : ""}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Razorpay"
                  checked={paymentMethod === "Razorpay"}
                  disabled={isProcessing || paymentSubmitted}
                  onChange={() => setPaymentMethod("Razorpay")}
                  className="mt-1 accent-emerald-700"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900">
                    Pay online with Razorpay
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Secure online payment
                  </span>
                </span>
              </label>
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                paymentMethod === "Cash on Delivery"
                  ? "border-emerald-600 bg-emerald-50"
                  : "border-slate-200 bg-white"
              } ${paymentSubmitted ? "cursor-not-allowed opacity-60" : ""}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash on Delivery"
                  checked={paymentMethod === "Cash on Delivery"}
                  disabled={isProcessing || paymentSubmitted}
                  onChange={() => setPaymentMethod("Cash on Delivery")}
                  className="mt-1 accent-emerald-700"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900">
                    Cash on Delivery
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Pay when your order arrives
                  </span>
                </span>
              </label>
            </fieldset>

            {paymentGatewayUnavailable && (
              <p className="mt-3 text-xs leading-5 text-amber-800">
                Razorpay is currently unavailable. You can place this order with Cash on Delivery instead.
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isProcessing || isAuthLoading || !user}
              className="mt-6 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isProcessing
                ? "Processing…"
                : paymentMethod === "Cash on Delivery"
                  ? "Place COD order"
                  : "Pay securely"}
            </button>
            <Link
              to="/cart"
              className="mt-4 block text-center text-sm font-medium text-emerald-700 transition hover:text-emerald-800"
            >
              Return to cart
            </Link>
          </aside>
        </form>
      )}
    </main>
  );
}

export default Checkout;
