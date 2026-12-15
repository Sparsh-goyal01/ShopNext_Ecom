import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-lg text-xl font-extrabold tracking-tight text-slate-950"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-lg font-black text-white shadow-sm">
              SN
            </span>
            <span>
              Shop<span className="text-emerald-700">Next</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
            Find your next favorite thing with a simple, enjoyable shopping
            experience.
          </p>
        </div>

        <nav aria-label="Shop">
          <h2 className="text-sm font-semibold text-slate-900">Shop</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link
                to="/api/v1/product"
                className="text-sm text-slate-600 transition-colors hover:text-emerald-700"
              >
                Browse products
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="text-sm text-slate-600 transition-colors hover:text-emerald-700"
              >
                Shopping cart
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Company information">
          <h2 className="text-sm font-semibold text-slate-900">Information</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link
                to="/about"
                className="text-sm text-slate-600 transition-colors hover:text-emerald-700"
              >
                About us
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                className="text-sm text-slate-600 transition-colors hover:text-emerald-700"
              >
                Contact
              </Link>
            </li>
            <li>
              <Link
                to="/privacy"
                className="text-sm text-slate-600 transition-colors hover:text-emerald-700"
              >
                Privacy policy
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-slate-200">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-slate-500 sm:px-6 sm:text-left lg:px-8">
          &copy; 2026 ShopNext. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
