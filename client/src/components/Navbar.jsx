import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Coffee,
  ShoppingBag,
  ClipboardList,
  User,
  LogOut,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    logout,
  } = useAuth();
  const { itemCount } = useCart();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Coffee size={22} />
          </span>

          <span>Buddy Cafe</span>
        </Link>

        {/* Navigation */}
        <nav className="nav-links">
          <NavLink to="/">Home</NavLink>

          <NavLink to="/menu">Menu</NavLink>

          <NavLink to="/about">About</NavLink>

          <NavLink to="/gallery">Gallery</NavLink>

          <NavLink to="/booking">Booking</NavLink>

          <NavLink to="/contact">Contact</NavLink>

          <NavLink to="/assistant">
            🤖 Cafe Assistant
          </NavLink>

          <NavLink to="/cart" className="cart-link">
            <ShoppingBag size={18} />
            <span>Cart</span>
            {itemCount > 0 && <b className="cart-badge">{itemCount}</b>}
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/orders" className="cart-link">
                <ClipboardList size={18} />
                <span>My Orders</span>
              </NavLink>

              <div className="user-menu">
                <button
                  type="button"
                  className="user-button"
                >
                  <User size={18} />

                  <span>
                    {user?.name || "User"}
                  </span>
                </button>

                <div className="user-dropdown">
                  <div className="user-info">
                    <strong>
                      {user?.name || "User"}
                    </strong>

                    <small>
                      {user?.email || ""}
                    </small>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="logout-button"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <NavLink
              to="/login"
              className="login-link"
            >
              <User size={18} />
              <span>Login</span>
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;