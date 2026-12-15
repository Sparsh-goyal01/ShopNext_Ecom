import { useContext } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../context/authContext";

const adminLinks = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/users", label: "Users" },
];

function AdminLayout() {
  const { user, isLoading } = useContext(AuthContext);
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center" role="status">
        <p className="text-slate-600">Checking administrator access…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-700">
          Access denied
        </p>
        <h1 className="mt-3 text-3xl font-bold text-slate-950">
          Administrator access required
        </h1>
        <p className="mt-3 max-w-md text-slate-600">
          Your account does not have permission to manage this store.
        </p>
        <Link
          to="/"
          className="mt-7 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
        >
          Return to store
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid min-h-[70vh] max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8">
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <Link to="/admin" className="block px-3 py-2">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            ShopNext
          </span>
          <span className="mt-1 block text-lg font-bold text-slate-950">
            Store admin
          </span>
        </Link>
        <nav
          aria-label="Admin navigation"
          className="mt-3 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          {adminLinks.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `shrink-0 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  );
}

export default AdminLayout;
