import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addToCart } from "../store/cartSlice";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(value);

function ProductDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProduct() {
      setLoading(true);
      setError("");
      setProduct(null);
      setQuantity(1);
      setAddedToCart(false);

      try {
        const response = await fetch(`/api/v1/product/${id}`, {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "We couldn't load this product.");
        }

        if (!data.product) {
          throw new Error("This product could not be found.");
        }

        setProduct(data.product);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "We couldn't load this product.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProduct();
    return () => controller.abort();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || Number(product.Stock) < 1) return;

    dispatch(
      addToCart({
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.productImageUrl,
        quantity,
        Stock: product.Stock,
      }),
    );
    setAddedToCart(true);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" role="status">
        <p className="text-center text-slate-600">Loading product…</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
          Product unavailable
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          We couldn’t find that product
        </h1>
        <p className="mt-3 text-slate-600">
          {error || "This product may have been removed or the link may be incorrect."}
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Return to home
        </Link>
      </section>
    );
  }

  const stock = Math.max(0, Number(product.Stock) || 0);
  const rating = Math.min(5, Math.max(0, Number(product.ratings) || 0));
  const reviewCount = Number(product.numOfReviews) || 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm">
        <ol className="flex flex-wrap items-center gap-2 text-slate-500">
          <li>
            <Link to="/" className="transition hover:text-emerald-700">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {product.category && (
            <>
              <li className="text-slate-600">{product.category}</li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li aria-current="page" className="max-w-56 truncate font-medium text-slate-900">
            {product.name}
          </li>
        </ol>
      </nav>

      <section className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
          <img
            src={product.productImageUrl}
            alt={product.name}
            className="aspect-square w-full object-contain p-6 sm:p-10"
          />
        </div>

        <div className="flex flex-col py-2">
          {product.category && (
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              {product.category}
            </p>
          )}
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1 text-amber-500" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <span key={index}>{index < Math.round(rating) ? "★" : "☆"}</span>
              ))}
            </span>
            <span className="text-sm text-slate-600">
              {reviewCount > 0
                ? `${rating.toFixed(1)} (${reviewCount} ${
                    reviewCount === 1 ? "review" : "reviews"
                  })`
                : "No reviews yet"}
            </span>
          </div>

          <p className="mt-6 text-3xl font-bold tracking-tight text-slate-950">
            {formatCurrency(product.price)}
          </p>
          <p className="mt-6 whitespace-pre-line leading-7 text-slate-600">
            {product.description}
          </p>

          <div className="mt-7 flex items-center gap-2 text-sm">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-full ${stock > 0 ? "bg-emerald-500" : "bg-red-500"}`}
            />
            <span className={stock > 0 ? "font-medium text-emerald-700" : "font-medium text-red-700"}>
              {stock > 0 ? `${stock} in stock` : "Out of stock"}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 w-fit items-center rounded-xl border border-slate-300">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1 || stock === 0}
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                className="h-full w-12 rounded-l-xl text-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                −
              </button>
              <input
                aria-label="Quantity"
                type="number"
                min="1"
                max={stock}
                step="1"
                value={quantity}
                disabled={stock === 0}
                onChange={(event) => {
                  const nextQuantity = Number(event.target.value);
                  if (Number.isInteger(nextQuantity) && nextQuantity >= 1) {
                    setQuantity(Math.min(nextQuantity, stock));
                  }
                }}
                className="h-full w-14 border-x border-slate-200 bg-transparent text-center font-semibold text-slate-900 outline-none disabled:opacity-50"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= stock || stock === 0}
                onClick={() => setQuantity((current) => Math.min(stock, current + 1))}
                className="h-full w-12 rounded-r-xl text-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={stock === 0}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {stock > 0 ? "Add to cart" : "Currently unavailable"}
            </button>
          </div>

          <p aria-live="polite" className="mt-3 min-h-5 text-sm font-medium text-emerald-700">
            {addedToCart ? `${quantity} added to your cart.` : ""}
          </p>

          <div className="mt-6 grid gap-3 border-t border-slate-200 pt-6 text-sm text-slate-600 sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <span aria-hidden="true" className="text-emerald-700">✓</span>
              Secure checkout
            </p>
            <p className="flex items-center gap-2">
              <span aria-hidden="true" className="text-emerald-700">✓</span>
              Quality you can trust
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ProductDetail;
