import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        const response = await fetch("/api/v1/products", {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load featured products.");
        }

        setProducts(Array.isArray(data.products) ? data.products.slice(0, 4) : []);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to load featured products.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchProducts();
    return () => controller.abort();
  }, [retryCount]);

  return (
    <div className="bg-white">
      <section className="relative isolate overflow-hidden bg-slate-950">
        <div
          aria-hidden="true"
          className="absolute -right-36 -top-40 size-[30rem] rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-48 left-1/3 size-[28rem] rounded-full bg-teal-500/10 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
              <span className="size-2 rounded-full bg-emerald-400" />
              Welcome to ShopNext
            </span>
            <h1 className="mt-7 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find your next
              <span className="block text-emerald-300">favorite thing.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Discover thoughtful finds for everyday life, with a shopping
              experience that keeps things simple from browsing to checkout.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#featured-products"
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                Explore products
                <span aria-hidden="true" className="ml-2 text-lg">→</span>
              </a>
              <Link
                to="/cart"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                View your cart
              </Link>
            </div>
            <p className="mt-5 text-xs text-slate-400">
              Secure online payments and cash on delivery available.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div
              aria-hidden="true"
              className="absolute inset-5 rotate-3 rounded-[2rem] bg-gradient-to-br from-emerald-400/40 to-cyan-400/10 blur-sm"
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-slate-800 to-slate-900 p-6 shadow-2xl shadow-black/30 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-300">
                  A better way to shop
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-200">
                  ShopNext
                </span>
              </div>
              <div className="relative mt-8 flex aspect-[1.3/1] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-700">
                <div
                  aria-hidden="true"
                  className="absolute -right-12 -top-16 size-56 rounded-full border border-white/20"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-24 -left-10 size-64 rounded-full border border-white/20"
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 180"
                  fill="none"
                  className="relative size-36 drop-shadow-xl sm:size-44"
                >
                  <path
                    d="M47 64h86l8 83H39l8-83Z"
                    fill="white"
                    fillOpacity=".94"
                  />
                  <path
                    d="M68 68V51a22 22 0 0 1 44 0v17"
                    stroke="#047857"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <path
                    d="M74 105h32"
                    stroke="#10B981"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <circle cx="90" cy="125" r="5" fill="#10B981" />
                </svg>
                <span className="absolute bottom-4 left-4 rounded-full bg-slate-950/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                  Made for your everyday
                </span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[
                  ["Discover", "Great finds"],
                  ["Choose", "Your favorites"],
                  ["Checkout", "With confidence"],
                ].map(([title, subtitle]) => (
                  <div key={title} className="rounded-xl bg-white/5 px-2 py-3">
                    <p className="text-xs font-bold text-white">{title}</p>
                    <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                      {subtitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Shopping benefits"
        className="border-b border-slate-200 bg-white"
      >
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-7 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            {
              title: "A curated selection",
              text: "Explore products across categories in one place.",
              icon: "◇",
            },
            {
              title: "Simple checkout",
              text: "A straightforward path from cart to order.",
              icon: "✓",
            },
            {
              title: "Flexible payment",
              text: "Choose online payment or cash on delivery.",
              icon: "₹",
            },
          ].map((benefit) => (
            <article key={benefit.title} className="flex items-start gap-4 py-2">
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-700"
              >
                {benefit.icon}
              </span>
              <div>
                <h2 className="font-semibold text-slate-900">{benefit.title}</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  {benefit.text}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        id="featured-products"
        aria-labelledby="featured-products-heading"
        className="scroll-mt-24 bg-slate-50"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Handpicked for you
              </p>
              <h2
                id="featured-products-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-slate-950"
              >
                Featured products
              </h2>
              <p className="mt-2 text-slate-600">
                A few favorites to get your shopping started.
              </p>
            </div>
          </div>

          {loading ? (
            <div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
              role="status"
              aria-label="Loading featured products"
            >
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="aspect-[4/3] animate-pulse bg-slate-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                    <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-white p-6"
            >
              <p className="font-medium text-red-800">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setLoading(true);
                  setRetryCount((count) => count + 1);
                }}
                className="mt-3 text-sm font-semibold text-emerald-700 underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          ) : products.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <h3 className="text-lg font-semibold text-slate-900">
                Products are on their way
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Check back soon to discover what’s new at ShopNext.
              </p>
            </div>
          )}

          <div className="mt-8 text-center">
            <Link
              to="/products"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              Browse all products
              <span aria-hidden="true" className="ml-2 text-lg">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
