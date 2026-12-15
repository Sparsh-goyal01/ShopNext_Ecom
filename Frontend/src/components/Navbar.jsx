import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import { useSelector } from "react-redux";

const navLinkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-emerald-50 text-emerald-800"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
  }`;

const actionLinkClass =
  "rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const closeMenu = () => setIsMenuOpen(false);
  const cartItems = useSelector(state => state.cart.cartItems);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 rounded-lg text-xl font-extrabold tracking-tight text-slate-950"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-lg font-black text-white shadow-sm">
            SN
          </span>
          <span>
            Shop<span className="text-emerald-700">Next</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/cart" className={navLinkClass}>
            Cart ({cartItems.length})
          </NavLink>
          {user && (
            <NavLink to="/profile" className={navLinkClass}>
              Profile
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className={actionLinkClass}
            >
              Logout
            </button>
          ) : (
            <NavLink to="/login" className={navLinkClass}>
              Login
            </NavLink>
          )}
        </div>

        <button
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 md:hidden"
        >
          <svg
            aria-hidden="true"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            {isMenuOpen ? (
              <path d="m6 6 12 12M18 6 6 18" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>

      <div
        id="mobile-navigation"
        className={`${isMenuOpen ? "block" : "hidden"} border-t border-slate-100 px-4 py-3 md:hidden`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1">
          <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" onClick={closeMenu} className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/cart" onClick={closeMenu} className={navLinkClass}>
            Cart
          </NavLink>
          {user && (
            <NavLink to="/profile" onClick={closeMenu} className={navLinkClass}>
              Profile
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" onClick={closeMenu} className={navLinkClass}>
              Admin
            </NavLink>
          )}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className={`w-full text-left ${actionLinkClass}`}
            >
              Logout
            </button>
          ) : (
            <NavLink to="/login" onClick={closeMenu} className={navLinkClass}>
              Login
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
