import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminRequest } from "./adminApi";

const initialProduct = {
  name: "",
  description: "",
  price: "",
  category: "",
  Stock: "1",
};

function AddProduct() {
  const navigate = useNavigate();
  const [product, setProduct] = useState(initialProduct);
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    setProduct((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    const formData = new FormData();
    Object.entries(product).forEach(([key, value]) => formData.append(key, value));
    if (image) formData.append("image", image);

    try {
      await adminRequest("/api/v1/admin/product/new", {
        method: "POST",
        body: formData,
      });
      navigate("/admin/products", {
        replace: true,
        state: { notice: "Product created successfully." },
      });
    } catch (saveError) {
      setError(saveError.message || "Unable to create product.");
    } finally {
      setSaving(false);
    }
  };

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
          Add product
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
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Product name
          </span>
          <input
            name="name"
            value={product.name}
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
            value={product.description}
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
              value={product.price}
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
              value={product.category}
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
              value={product.Stock}
              onChange={updateField}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Product image
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            required
            onChange={(event) => setImage(event.target.files?.[0] || null)}
            className="block w-full rounded-xl border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:bg-emerald-50 file:px-4 file:py-3 file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
          />
          <span className="mt-1 block text-xs text-slate-500">
            JPEG or PNG, uploaded securely to the product image store.
          </span>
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
            disabled={saving || !image}
            className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Creating…" : "Create product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;