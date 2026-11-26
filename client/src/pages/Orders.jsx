import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import { apiRequest } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function Orders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    if (!token) {
      setLoading(false);
      setError("Please log in to view your orders.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setOrders(data.orders || []);
    } catch (loadError) {
      setError(loadError.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <main>
      <section className="page-banner">
        <div className="container">
          <span className="eyebrow light">YOUR ACCOUNT</span>
          <h1>My Orders</h1>
          <p>Check the status and details of your orders.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading && <div className="empty-state" role="status">Loading your orders...</div>}

          {!loading && error && (
            <div className="empty-state" role="alert">
              <p>{error}</p>
              {token ? (
                <button className="btn btn-dark" onClick={loadOrders}>Try Again</button>
              ) : (
                <Link to="/login" className="btn btn-dark">Login</Link>
              )}
            </div>
          )}

          {!loading && !error && !orders.length && (
            <div className="empty-state">
              <ClipboardList size={48} />
              <h2>No orders yet</h2>
              <p>Your placed orders will show up here.</p>
              <Link to="/menu" className="btn btn-dark">Browse Menu</Link>
            </div>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="orders-list">
              {orders.map((order) => (
                <article className="form-card" key={order.id}>
                  <div className="form-heading">
                    <h2>Order #{order.id}</h2>
                    <p>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleString("en-IN")
                        : "Date unavailable"}
                    </p>
                  </div>
                  <p><strong>Status:</strong> {order.status}</p>
                  <p>
                    <strong>Type:</strong> {order.orderType}
                    {order.orderType === "Delivery" && order.deliveryAddress
                      ? ` — ${order.deliveryAddress}`
                      : ""}
                  </p>
                  <ul>
                    {(order.items || []).map((item) => (
                      <li key={item.id}>
                        {item.menuItemName || `Menu item #${item.menuItemId}`} × {item.quantity}
                        {" — "}₹{Number(item.price) * item.quantity}
                      </li>
                    ))}
                  </ul>
                  <p><strong>Total:</strong> ₹{Number(order.totalAmount || 0)}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
