import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { adminRequest } from "./adminApi";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      try {
        const data = await adminRequest(`/api/v1/product/${id}`, {
          signal: controller.signal,
        });
        setProduct(data.product);
        setLoadError(null);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setLoadError({ id, message: requestError.message });
        }
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id, retryCount]);

  const updateField = (event) => {
    setProduct((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!product) return;

    setError("");
    setSaving(true);
    const formData = new FormData();
    ["name", "description", "price", "category", "Stock"].forEach((key) =>
      formData.append(key, product[key]),
    );
    if (image) formData.append("image", image);

    try {
      await adminRequest(`/api/v1/admin/product/${id}`, {
        method: "PUT",
        body: formData,
      });
      navigate("/admin/products", {
        replace: true,
        state: { notice: "Product updated successfully." },
      });
    } catch (saveError) {
      setError(saveError.message || "Unable to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (!product || product._id !== id) {
    if (loadError?.id === id) {
      return (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p role="alert" className="text-sm text-red-800">
            {loadError.message}
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-3 text-sm font-semibold text-red-800 underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      );
    }
    return (
      <p className="py-8 text-slate-600" role="status">
        Loading product…
      </p>
    );
  }

  return (
    <div>
      <Link
        to="/admin/products"
        className="text-sm font-semibold text-emerald-700 hover:text-emerald-900"
      >
        ← Back to products
      </Link>
      <div className="mt-4">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Catalog management
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Edit product
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-4">
          <img
            src={product.productImageUrl}
            alt=""
            className="size-20 rounded-lg border border-slate-200 bg-white object-contain p-1"
          />
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Current product image
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Choose a new JPEG or PNG below to replace it.
            </p>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Product name
          </span>
          <input
            name="name"
            value={product.name || ""}
            onChange={updateField}
            required
            maxLength={120}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Description
          </span>
          <textarea
            name="description"
            value={product.description || ""}
            onChange={updateField}
            required
            rows={5}
            className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-3">
          <label>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Price (INR)
            </span>
            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={product.price ?? ""}
              onChange={updateField}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </span>
            <input
              name="category"
              value={product.category || ""}
              onChange={updateField}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Stock quantity
            </span>
            <input
              name="Stock"
              type="number"
              min="0"
              step="1"
              value={product.Stock ?? 0}
              onChange={updateField}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Replace image (optional)
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={(event) => setImage(event.target.files?.[0] || null)}
            className="block w-full rounded-xl border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:bg-emerald-50 file:px-4 file:py-3 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
          />
        </label>

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            to="/admin/products"
            className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditProduct;