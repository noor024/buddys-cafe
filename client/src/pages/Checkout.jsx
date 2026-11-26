import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/api";

export default function Checkout() {
  const {
    cart,
    subtotal,
    clearCart,
  } = useCart();

  const {
    user,
    token,
    isAuthenticated,
  } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    orderType: "Pickup",
    address: "",
    paymentMethod: "Pay at café",
  });

  // -------------------------------------------------
  // Load logged-in user details into checkout form
  // -------------------------------------------------

  useEffect(() => {
    if (!user) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      name: user.name || "",
      phone: user.phone || "",
      email: user.email || "",
    }));
  }, [user]);

  // -------------------------------------------------
  // Calculate tax and final total
  // -------------------------------------------------

  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  // -------------------------------------------------
  // Handle form changes
  // -------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // -------------------------------------------------
  // Submit order
  // -------------------------------------------------

  const submit = async (e) => {
    e.preventDefault();

    setError("");

    // -------------------------------------------------
    // Authentication check
    // -------------------------------------------------

    if (!isAuthenticated || !user) {
      setError(
        "Please login before placing an order."
      );
      return;
    }

    // -------------------------------------------------
    // Cart check
    // -------------------------------------------------

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    // -------------------------------------------------
    // Customer information validation
    // -------------------------------------------------

    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.email.trim()
    ) {
      setError(
        "Name, phone and email are required."
      );
      return;
    }

    // -------------------------------------------------
    // Delivery address validation
    // -------------------------------------------------

    if (
      formData.orderType === "Delivery" &&
      !formData.address.trim()
    ) {
      setError(
        "Please enter your delivery address."
      );
      return;
    }

    try {
      setLoading(true);

      // -------------------------------------------------
      // Prepare cart items
      // -------------------------------------------------

      const items = cart.map((item) => ({
        menuItemId: item.id,
        quantity: item.quantity,
      }));

      // -------------------------------------------------
      // Send order to backend
      // -------------------------------------------------

      const data = await apiRequest(
        "/orders",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            items,

            customerName:
              formData.name.trim(),

            customerPhone:
              formData.phone.trim(),

            customerEmail:
              formData.email.trim(),

            orderType:
              formData.orderType,

            deliveryAddress:
              formData.orderType === "Delivery"
                ? formData.address.trim()
                : null,

            paymentMethod:
              formData.paymentMethod,
          }),
        }
      );

      if (!data.success) {
        throw new Error(
          data.message ||
            "Failed to place order."
        );
      }

      // -------------------------------------------------
      // Store successful order
      // -------------------------------------------------

      setOrder(data.order);

      // -------------------------------------------------
      // Clear cart after successful order
      // -------------------------------------------------

      clearCart();
    } catch (err) {
      console.error(
        "Order creation failed:",
        err
      );

      setError(
        err.message ||
          "Failed to place order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // Empty Cart
  // =====================================================

  if (!cart.length && !order) {
    return (
      <main className="section">
        <div className="container empty-state">
          <h2>No items to checkout</h2>

          <p>
            Please add some items from the menu
            before checking out.
          </p>

          <Link
            to="/menu"
            className="btn btn-dark"
          >
            Go to Menu
          </Link>
        </div>
      </main>
    );
  }

  // =====================================================
  // Order Success
  // =====================================================

  if (order) {
    return (
      <main className="section">
        <div className="container">
          <div className="success-card">

            <h2>
              🎉 Order placed successfully!
            </h2>

            <p>
              Thank you,{" "}
              <strong>
                {user?.name || "Customer"}
              </strong>.
            </p>

            <p>
              Your order number is{" "}
              <strong>
                #{order.id}
              </strong>.
            </p>

            <p>
              Order status:{" "}
              <strong>
                {order.status || "PENDING"}
              </strong>
            </p>

            <p>
              Total amount:{" "}
              <strong>
                ₹{Number(order.totalAmount)}
              </strong>
            </p>

            <div className="success-actions">
              <Link
                to="/menu"
                className="btn btn-dark"
              >
                Continue Shopping
              </Link>

              <Link
                to="/"
                className="btn btn-outline"
              >
                Back to Home
              </Link>
            </div>

          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // Checkout Page
  // =====================================================

  return (
    <main className="section">

      <div className="container">

        <div className="section-heading">
          <span className="eyebrow">
            Checkout
          </span>

          <h1>
            Complete Your Order
          </h1>

          <p>
            Enter your details and confirm your
            order.
          </p>
        </div>

        {!isAuthenticated && (
          <div className="empty-state">
            <p>Please log in to place your order. Your cart will be saved.</p>
            <Link to="/login" className="btn btn-dark">Login to Continue</Link>
          </div>
        )}

        {error && (
          <div className="form-error">
            {error}
          </div>
        )}

        <div className="checkout-layout">

          {/* =================================================
              Checkout Form
          ================================================= */}

          <form
            className="form-card"
            onSubmit={submit}
          >

            <h2>
              Customer Details
            </h2>

            {/* Name */}

            <div className="form-group">

              <label htmlFor="name">
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />

            </div>

            {/* Phone */}

            <div className="form-group">

              <label htmlFor="phone">
                Phone Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
              />

            </div>

            {/* Email */}

            <div className="form-group">

              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />

            </div>

            {/* Order Type */}

            <div className="form-group">

              <label htmlFor="orderType">
                Order Type
              </label>

              <select
                id="orderType"
                name="orderType"
                value={formData.orderType}
                onChange={handleChange}
              >
                <option value="Pickup">
                  Pickup
                </option>

                <option value="Delivery">
                  Delivery
                </option>
              </select>

            </div>

            {/* Delivery Address */}

            {formData.orderType ===
              "Delivery" && (
              <div className="form-group">

                <label htmlFor="address">
                  Delivery Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your delivery address"
                  rows="4"
                  required
                />

              </div>
            )}

            {/* Payment Method */}

            <div className="form-group">

              <label htmlFor="paymentMethod">
                Payment Method
              </label>

              <select
                id="paymentMethod"
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
              >
                <option value="Pay at café">
                  Pay at café
                </option>

                <option value="Cash on delivery">
                  Cash on delivery
                </option>
              </select>

            </div>

            {/* Submit */}

            <button
              type="submit"
              className="btn btn-dark checkout-submit"
              disabled={loading}
            >
              {loading
                ? "Placing Order..."
                : "Place Order"}
            </button>

          </form>

          {/* =================================================
              Order Summary
          ================================================= */}

          <aside className="summary">

            <h2>
              Order Summary
            </h2>

            {/* Cart Items */}

            <div className="summary-items">

              {cart.map((item) => (
                <div
                  className="summary-item"
                  key={item.id}
                >

                  <div>
                    <strong>
                      {item.name}
                    </strong>

                    <span>
                      × {item.quantity}
                    </span>
                  </div>

                  <strong>
                    ₹
                    {Number(item.price) *
                      item.quantity}
                  </strong>

                </div>
              ))}

            </div>

            {/* Subtotal */}

            <div className="summary-row">

              <span>
                Subtotal
              </span>

              <strong>
                ₹{subtotal}
              </strong>

            </div>

            {/* Tax */}

            <div className="summary-row">

              <span>
                Tax (5%)
              </span>

              <strong>
                ₹{tax}
              </strong>

            </div>

            {/* Total */}

            <div className="summary-total">

              <span>
                Total
              </span>

              <strong>
                ₹{total}
              </strong>

            </div>

          </aside>

        </div>

      </div>

    </main>
  );
}