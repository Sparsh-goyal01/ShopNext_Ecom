import { Link } from "react-router-dom";

function ProductCard({ product }) {
  const productId = product._id ?? product.id;

  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link
        to={`/product/${productId}`}
        className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={product.productImageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          {product.category && (
            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
              {product.category}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="line-clamp-1 text-lg font-semibold text-slate-900 transition-colors group-hover:text-emerald-700">
            {product.name}
          </h3>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
            {product.description}
          </p>
          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-xl font-bold tracking-tight text-slate-900">
              {new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
              }).format(product.price)}
            </p>
            <span className="text-sm font-medium text-emerald-700">
              View product
              <span aria-hidden="true" className="ml-1 transition group-hover:ml-2">
                &rarr;
              </span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default ProductCard;
