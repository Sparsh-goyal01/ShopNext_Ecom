import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { adminCurrency, adminRequest } from "./adminApi";

const PAGE_SIZE = 8;

function AdminProducts() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [productsCount, setProductsCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [deletingId, setDeletingId] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const data = await adminRequest(
          `/api/v1/products?page=${page}`,
          { signal: controller.signal },
        );
        setProducts(Array.isArray(data.products) ? data.products : []);
        setProductsCount(Number(data.productsCount) || 0);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Unable to load products.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [page, retryCount]);

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(product._id);
    setError("");
    setNotice("");
    try {
      await adminRequest(
        `/api/v1/admin/product/${product._id}`,
        { method: "DELETE" },
      );
      const nextCount = Math.max(0, productsCount - 1);
      const nextPageCount = Math.max(1, Math.ceil(nextCount / PAGE_SIZE));
      setProducts((current) =>
        current.filter((item) => item._id !== product._id),
      );
      setProductsCount(nextCount);
      if (products.length === 1 && page > nextPageCount) {
        setLoading(true);
        setPage(nextPageCount);
      }
      setNotice(`${product.name} was deleted.`);
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this product.");
    } finally {
      setDeletingId("");
    }
  };

  const totalPages = Math.max(1, Math.ceil(productsCount / PAGE_SIZE));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Catalog management
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Products
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Manage product listings, pricing, and inventory.
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          Add product
        </Link>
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
            Retry
          </button>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-slate-600" role="status">
            Loading products…
          </p>
        ) : products.length === 0 ? (
          <div className="p-8 text-center">
            <h2 className="font-semibold text-slate-900">No products found</h2>
            <p className="mt-2 text-sm text-slate-600">
              Add your first product to start building your catalog.
            </p>
            <Link
              to="/admin/products/new"
              className="mt-4 inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Add product
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Product</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Price</th>
                    <th className="px-5 py-3 font-semibold">Stock</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td className="px-5 py-4">
                        <div className="flex min-w-56 items-center gap-3">
                          <img
                            src={product.productImageUrl}
                            alt=""
                            className="size-12 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {product.name}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {product.category || "—"}
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {adminCurrency(product.price)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            Number(product.Stock) > 0
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {Number(product.Stock) || 0} in stock
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          <Link
                            to={`/admin/products/${product._id}/edit`}
                            className="font-semibold text-emerald-700 hover:text-emerald-900"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={deletingId === product._id}
                            onClick={() => deleteProduct(product)}
                            className="font-semibold text-red-700 hover:text-red-900 disabled:opacity-50"
                          >
                            {deletingId === product._id ? "Deleting…" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages} · {productsCount} products
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => current - 1);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => current + 1);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AdminProducts;