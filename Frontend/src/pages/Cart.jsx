import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { addToCart, clearCart, removeFromCart } from "../store/cartSlice";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(value);

function Cart() {
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();

  const itemCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  );
  const subtotal = cartItems.reduce(
    (total, item) =>
      total + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0,
  );

  const updateQuantity = (item, requestedQuantity) => {
    const stock = Number(item.Stock);
    const maxQuantity =
      Number.isFinite(stock) && stock > 0 ? stock : Number.MAX_SAFE_INTEGER;
    const quantity = Math.min(maxQuantity, Math.max(1, requestedQuantity));

    if (Number.isInteger(quantity) && quantity !== Number(item.quantity)) {
      dispatch(addToCart({ ...item, quantity }));
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <section className="max-w-md text-center">
          <div
            aria-hidden="true"
            className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-3xl text-emerald-700"
          >
            ♡
          </div>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Your shopping bag
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Your cart is empty
          </h1>
          <p className="mt-3 leading-6 text-slate-600">
            Find something you love and it will be waiting here.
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

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Your shopping bag
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Shopping cart
          </h1>
          <p className="mt-2 text-slate-600">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Items in your cart" className="divide-y divide-slate-200">
          {cartItems.map((item) => {
            const productId = item._id ?? item.id;
            const stock = Number(item.Stock);
            const hasStockLimit = Number.isFinite(stock) && stock > 0;
            const quantity = Number(item.quantity) || 1;

            return (
              <article
                key={productId}
                className="grid gap-4 py-6 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center"
              >
                <Link
                  to={`/product/${productId}`}
                  aria-label={`View ${item.name}`}
                  className="block overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt=""
                      className="aspect-square w-full object-contain p-2"
                    />
                  ) : (
                    <div className="flex aspect-square items-center justify-center text-sm text-slate-400">
                      No image
                    </div>
                  )}
                </Link>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/product/${productId}`}
                        className="font-semibold text-slate-900 transition hover:text-emerald-700"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-sm text-slate-600">
                        {formatCurrency(Number(item.price) || 0)} each
                      </p>
                    </div>
                    <p className="font-semibold text-slate-950 sm:hidden">
                      {formatCurrency((Number(item.price) || 0) * quantity)}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="flex h-10 items-center rounded-lg border border-slate-300">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        disabled={quantity <= 1}
                        onClick={() => updateQuantity(item, quantity - 1)}
                        className="h-full w-10 rounded-l-lg text-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        aria-label={`${item.name} quantity`}
                        min="1"
                        max={hasStockLimit ? stock : undefined}
                        step="1"
                        value={quantity}
                        onChange={(event) => {
                          const nextQuantity = Number(event.target.value);
                          if (Number.isInteger(nextQuantity) && nextQuantity >= 1) {
                            updateQuantity(item, nextQuantity);
                          }
                        }}
                        className="h-full w-12 border-x border-slate-200 bg-transparent text-center text-sm font-medium text-slate-900 outline-none"
                      />
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        disabled={hasStockLimit && quantity >= stock}
                        onClick={() => updateQuantity(item, quantity + 1)}
                        className="h-full w-10 rounded-r-lg text-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    {hasStockLimit && (
                      <span className="text-xs text-slate-500">
                        {stock} available
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart(productId))}
                      className="text-sm font-medium text-slate-500 underline-offset-4 transition hover:text-red-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <p className="hidden text-right font-semibold text-slate-950 sm:block">
                  {formatCurrency((Number(item.price) || 0) * quantity)}
                </p>
              </article>
            );
          })}

          <Link
            to="/"
            className="inline-flex py-5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
          >
            <span aria-hidden="true" className="mr-2">←</span>
            Continue shopping
          </Link>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-950">Order summary</h2>
          <div className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Subtotal ({itemCount} items)</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Shipping and taxes</span>
              <span className="text-right">Calculated at checkout</span>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <div className="flex justify-between gap-4 text-base font-bold text-slate-950">
                <span>Merchandise total</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Shipping and taxes will be confirmed before your order is placed.
              </p>
            </div>
          </div>

          <Link
            to="/checkout"
            className="mt-6 block w-full rounded-xl bg-emerald-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Proceed to checkout
          </Link>
          <p className="mt-3 text-center text-xs text-slate-500">
            Secure payment processing by Razorpay.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default Cart;
