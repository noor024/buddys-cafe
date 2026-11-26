import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { apiRequest } from "../api/api";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingBag,
  Clock,
  IndianRupee,
  RefreshCw,
  ShieldAlert,
  LogOut,
  Coffee,
  CheckCircle,
  Save,
  Pencil,
  Trash2,
  X,
  Utensils,
  CalendarDays,
  TrendingUp,
} from "lucide-react";

const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "COMPLETED",
  "CANCELLED",
];

const Admin = () => {
  const { user, token, loading: authLoading, logout } = useAuth();

  const [orders, setOrders] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(true);
  const [bookingStatuses, setBookingStatuses] = useState({});
  const [updatingBooking, setUpdatingBooking] = useState(null);
  const [deletingBooking, setDeletingBooking] = useState(null);

  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [savingMenu, setSavingMenu] = useState(false);
  const [deletingMenu, setDeletingMenu] = useState(null);
  const [editingMenuId, setEditingMenuId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [menuForm, setMenuForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    category: "Coffee",
    isAvailable: true,
  });

  // ---------------- FETCH MENU ----------------

  const fetchMenu = async () => {
    try {
      setMenuLoading(true);

      const data = await apiRequest("/menu?all=true", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMenuItems(data.menu || []);
    } catch (err) {
      setError(err.message || "Failed to load menu items");
    } finally {
      setMenuLoading(false);
    }
  };

  // ---------------- FETCH BOOKINGS ----------------

  const fetchBookings = async () => {
    try {
      setBookingLoading(true);

      const data = await apiRequest("/bookings", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const fetchedBookings = data.bookings || [];

      setBookings(fetchedBookings);

      const statuses = {};

      fetchedBookings.forEach((booking) => {
        statuses[booking.id] = booking.status;
      });

      setBookingStatuses(statuses);
    } catch (err) {
      setError(err.message || "Failed to load table bookings");
    } finally {
      setBookingLoading(false);
    }
  };

  // ---------------- UPDATE BOOKING ----------------

  const updateBookingStatus = async (bookingId) => {
    const status = bookingStatuses[bookingId];

    try {
      setUpdatingBooking(bookingId);
      setError("");
      setSuccess("");

      const data = await apiRequest(`/bookings/${bookingId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const updatedStatus = data.booking?.status || status;

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: updatedStatus }
            : booking
        )
      );

      setBookingStatuses((previous) => ({
        ...previous,
        [bookingId]: updatedStatus,
      }));

      setSuccess(`Booking #${bookingId} updated successfully.`);
    } catch (err) {
      setError(err.message || "Failed to update booking");
    } finally {
      setUpdatingBooking(null);
    }
  };

  // ---------------- DELETE BOOKING ----------------

  const deleteBooking = async (booking) => {
    if (
      !window.confirm(
        `Delete booking #${booking.id} for ${booking.name}?`
      )
    ) {
      return;
    }

    try {
      setDeletingBooking(booking.id);
      setError("");
      setSuccess("");

      await apiRequest(`/bookings/${booking.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBookings((previous) =>
        previous.filter((item) => item.id !== booking.id)
      );

      setSuccess(`Booking #${booking.id} deleted successfully.`);
    } catch (err) {
      setError(err.message || "Failed to delete booking");
    } finally {
      setDeletingBooking(null);
    }
  };

  // ---------------- FETCH ORDERS ----------------

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/admin/orders", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const fetchedOrders = data.orders || [];

      setOrders(fetchedOrders);

      const statuses = {};

      fetchedOrders.forEach((order) => {
        statuses[order.id] = order.status;
      });

      setSelectedStatuses(statuses);
    } catch (err) {
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- INITIAL LOAD ----------------

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (token && user?.role === "ADMIN") {
      fetchOrders();
      fetchMenu();
      fetchBookings();
    } else {
      setLoading(false);
      setMenuLoading(false);
      setBookingLoading(false);
    }
  }, [authLoading, token, user]);

  // ---------------- UPDATE ORDER STATUS ----------------

  const handleStatusChange = (orderId, status) => {
    setSelectedStatuses((previous) => ({
      ...previous,
      [orderId]: status,
    }));
  };

  const updateOrderStatus = async (orderId) => {
    const newStatus = selectedStatuses[orderId];

    if (!newStatus) {
      setError("Please select an order status.");
      return;
    }

    try {
      setUpdatingOrder(orderId);
      setError("");
      setSuccess("");

      const data = await apiRequest(
        `/admin/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      if (data.success) {
        setOrders((previous) =>
          previous.map((order) =>
            order.id === orderId
              ? { ...order, status: data.order.status }
              : order
          )
        );

        setSelectedStatuses((previous) => ({
          ...previous,
          [orderId]: data.order.status,
        }));

        setSuccess(
          `Order #${orderId} updated to ${data.order.status}.`
        );
      }
    } catch (err) {
      setError(err.message || "Failed to update order status");
    } finally {
      setUpdatingOrder(null);
    }
  };

  // ---------------- MENU FORM ----------------

  const resetMenuForm = () => {
    setMenuForm({
      name: "",
      description: "",
      price: "",
      image: "",
      category: "Coffee",
      isAvailable: true,
    });

    setEditingMenuId(null);
  };

  const handleMenuFormChange = (event) => {
    const { name, value, type, checked } = event.target;

    setMenuForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const editMenuItem = (item) => {
    setMenuForm({
      name: item.name || "",
      description: item.description || "",
      price: String(item.price ?? ""),
      image: item.image || "",
      category: item.category || "Coffee",
      isAvailable: Boolean(item.isAvailable),
    });

    setEditingMenuId(item.id);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ---------------- SAVE MENU ITEM ----------------

  const saveMenuItem = async (event) => {
    event.preventDefault();

    if (!menuForm.name.trim() || !menuForm.category.trim()) {
      setError("Menu item name and category are required.");
      return;
    }

    const price = Number(menuForm.price);

    if (!Number.isFinite(price) || price < 0) {
      setError("Please enter a valid non-negative price.");
      return;
    }

    const payload = {
      name: menuForm.name.trim(),
      description: menuForm.description.trim() || null,
      price,
      image: menuForm.image.trim() || null,
      category: menuForm.category.trim(),
      isAvailable: Boolean(menuForm.isAvailable),
    };

    try {
      setSavingMenu(true);
      setError("");
      setSuccess("");

      const endpoint = editingMenuId
        ? `/menu/${editingMenuId}`
        : "/menu";

      const data = await apiRequest(endpoint, {
        method: editingMenuId ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      setSuccess(data.message || "Menu item saved successfully.");

      resetMenuForm();
      await fetchMenu();
    } catch (err) {
      setError(err.message || "Failed to save menu item");
    } finally {
      setSavingMenu(false);
    }
  };

  // ---------------- DELETE MENU ITEM ----------------

  const removeMenuItem = async (item) => {
    const confirmed = window.confirm(
      `Permanently delete "${item.name}"? Any references to this item in past orders will also be removed. This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingMenu(item.id);
      setError("");
      setSuccess("");

      const data = await apiRequest(`/menu/${item.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMenuItems((previous) =>
        previous.filter((menuItem) => menuItem.id !== item.id)
      );

      if (editingMenuId === item.id) {
        resetMenuForm();
      }

      setSuccess(data.message || "Menu item deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete menu item");
    } finally {
      setDeletingMenu(null);
    }
  };

  // ---------------- TOGGLE MENU AVAILABILITY ----------------

  const toggleMenuAvailability = async (item) => {
    try {
      setError("");
      setSuccess("");

      const data = await apiRequest(`/menu/${item.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isAvailable: !item.isAvailable,
        }),
      });

      setMenuItems((previous) =>
        previous.map((menuItem) =>
          menuItem.id === item.id
            ? {
                ...menuItem,
                isAvailable:
                  data.menuItem?.isAvailable ?? !item.isAvailable,
              }
            : menuItem
        )
      );

      setSuccess(
        `${item.name} is now ${
          !item.isAvailable ? "available" : "unavailable"
        }.`
      );
    } catch (err) {
      setError(err.message || "Failed to update item availability");
    }
  };

  // ---------------- ANALYTICS CALCULATIONS ----------------

  const completedOrders = orders.filter(
    (order) => order.status === "COMPLETED"
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "CANCELLED"
  ).length;

  const completedCount = completedOrders.length;

  const totalRevenue = completedOrders.reduce(
    (total, order) =>
      total + Number(order.totalAmount || 0),
    0
  );

  const averageOrderValue =
    completedCount > 0
      ? totalRevenue / completedCount
      : 0;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const monthlyRevenue = Array.from(
    { length: 6 },
    (_, index) => {
      const date = new Date();

      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));

      const month = date.toLocaleString("en-IN", {
        month: "short",
        year: "2-digit",
      });

      const revenue = completedOrders
        .filter((order) => {
          const orderDate = new Date(order.createdAt);

          return (
            orderDate.getMonth() === date.getMonth() &&
            orderDate.getFullYear() === date.getFullYear()
          );
        })
        .reduce(
          (total, order) =>
            total + Number(order.totalAmount || 0),
          0
        );

      return {
        month,
        revenue,
      };
    }
  );

  const maxMonthlyRevenue = Math.max(
    ...monthlyRevenue.map((item) => item.revenue),
    1
  );

  // ---------------- FORMAT HELPERS ----------------

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const getStatusStyle = (status) => {
    const colors = {
      PENDING: {
        background: "#fff2d8",
        color: "#9a6718",
      },
      CONFIRMED: {
        background: "#dbeafe",
        color: "#1d4ed8",
      },
      PREPARING: {
        background: "#f3e8ff",
        color: "#7e22ce",
      },
      READY: {
        background: "#dcfce7",
        color: "#15803d",
      },
      COMPLETED: {
        background: "#d1fae5",
        color: "#065f46",
      },
      CANCELLED: {
        background: "#fee2e2",
        color: "#b91c1c",
      },
    };

    return colors[status] || colors.PENDING;
  };

  // ---------------- ACCESS PROTECTION ----------------

  if (authLoading) {
    return (
      <div style={styles.denied} role="status">
        Loading admin dashboard...
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (user?.role !== "ADMIN") {
    return (
      <div style={styles.denied}>
        <ShieldAlert size={55} color="#b45309" />
        <h2>Access Denied</h2>
        <p>Sign in with an administrator account to access this page.</p>
        <Link to="/admin/login">Admin sign in</Link>
      </div>
    );
  }

  // ---------------- REFRESH ALL DATA ----------------

  const refreshDashboard = () => {
    fetchOrders();
    fetchMenu();
    fetchBookings();
  };

  // ---------------- UI ----------------

  return (
    <div style={styles.page}>
      {/* HEADER */}

      <header style={styles.header}>
        <div style={styles.brand}>
          <div style={styles.logo}>
            <Coffee size={25} />
          </div>

          <div>
            <h2 style={styles.brandTitle}>Buddy Cafe</h2>
            <p style={styles.brandSubtitle}>ADMIN PANEL</p>
          </div>
        </div>

        <div style={styles.headerRight}>
          <div style={styles.adminInfo}>
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>

          <button
            style={styles.logoutButton}
            onClick={logout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main style={styles.container}>
        {/* PAGE HEADING */}

        <div style={styles.pageHeading}>
          <div>
            <p style={styles.eyebrow}>WELCOME BACK, ADMIN</p>

            <h1 style={styles.heading}>Dashboard</h1>

            <p style={styles.description}>
              Manage your cafe and track business performance.
            </p>
          </div>

          <button
            style={styles.refreshButton}
            onClick={refreshDashboard}
            disabled={
              loading ||
              updatingOrder !== null ||
              bookingLoading
            }
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {/* SUCCESS */}

        {success && (
          <div style={styles.success}>
            <CheckCircle size={18} />
            {success}
          </div>
        )}

        {/* ANALYTICS STAT CARDS */}

        <section style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <ShoppingBag size={23} />
            </div>

            <p style={styles.statLabel}>Total Orders</p>

            <h2 style={styles.statValue}>
              {loading ? "..." : orders.length}
            </h2>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <CheckCircle size={23} />
            </div>

            <p style={styles.statLabel}>Completed Orders</p>

            <h2 style={styles.statValue}>
              {loading ? "..." : completedCount}
            </h2>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <Clock size={23} />
            </div>

            <p style={styles.statLabel}>Pending Orders</p>

            <h2 style={styles.statValue}>
              {loading ? "..." : pendingOrders}
            </h2>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <IndianRupee size={23} />
            </div>

            <p style={styles.statLabel}>Completed Revenue</p>

            <h2 style={styles.statValue}>
              {loading ? "..." : formatPrice(totalRevenue)}
            </h2>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <TrendingUp size={23} />
            </div>

            <p style={styles.statLabel}>Average Order Value</p>

            <h2 style={styles.statValue}>
              {loading ? "..." : formatPrice(averageOrderValue)}
            </h2>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <CalendarDays size={23} />
            </div>

            <p style={styles.statLabel}>Total Bookings</p>

            <h2 style={styles.statValue}>
              {bookingLoading ? "..." : bookings.length}
            </h2>
          </div>
        </section>

        {/* ORDER AND BOOKING OVERVIEW */}

        <section style={styles.analyticsGrid}>
          <div style={styles.analyticsCard}>
            <h2 style={styles.sectionTitle}>
              Order Overview
            </h2>

            <p style={styles.sectionSubtitle}>
              Current order status breakdown
            </p>

            {[
              {
                label: "Completed",
                value: completedCount,
                color: "#15803d",
              },
              {
                label: "Pending",
                value: pendingOrders,
                color: "#d97706",
              },
              {
                label: "Cancelled",
                value: cancelledOrders,
                color: "#dc2626",
              },
            ].map((item) => (
              <div
                key={item.label}
                style={styles.overviewRow}
              >
                <span>{item.label}</span>

                <strong style={{ color: item.color }}>
                  {loading ? "..." : item.value}
                </strong>
              </div>
            ))}
          </div>

          <div style={styles.analyticsCard}>
            <h2 style={styles.sectionTitle}>
              Booking Overview
            </h2>

            <p style={styles.sectionSubtitle}>
              Current table reservation statistics
            </p>

            <div style={styles.overviewRow}>
              <span>Total Bookings</span>
              <strong>
                {bookingLoading ? "..." : bookings.length}
              </strong>
            </div>

            <div style={styles.overviewRow}>
              <span>Confirmed</span>
              <strong style={{ color: "#15803d" }}>
                {bookingLoading ? "..." : confirmedBookings}
              </strong>
            </div>

            <div style={styles.overviewRow}>
              <span>Pending</span>
              <strong style={{ color: "#d97706" }}>
                {bookingLoading ? "..." : pendingBookings}
              </strong>
            </div>
          </div>
        </section>

        {/* MONTHLY REVENUE CHART */}

        <section style={styles.analyticsCard}>
          <h2 style={styles.sectionTitle}>
            Monthly Revenue
          </h2>

          <p style={styles.sectionSubtitle}>
            Revenue from completed orders over the last six months
          </p>

          {loading ? (
            <div style={styles.message}>
              Loading revenue data...
            </div>
          ) : (
            <div style={styles.chart}>
              {monthlyRevenue.map((item) => (
                <div
                  key={item.month}
                  style={styles.chartColumn}
                >
                  <strong style={styles.chartAmount}>
                    {formatPrice(item.revenue)}
                  </strong>

                  <div style={styles.chartBarArea}>
                    <div
                      style={{
                        ...styles.chartBar,
                        height:
                          item.revenue > 0
                            ? `${Math.max(
                                (item.revenue / maxMonthlyRevenue) * 100,
                                4
                              )}%`
                            : "0%",
                      }}
                    />
                  </div>

                  <span style={styles.chartLabel}>
                    {item.month}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* MENU MANAGEMENT */}

        <section style={styles.menuSection}>
          <div style={styles.ordersHeading}>
            <div>
              <h2 style={styles.sectionTitle}>
                Menu Management
              </h2>

              <p style={styles.sectionSubtitle}>
                Add, edit, remove and manage cafe menu items.
              </p>
            </div>

            <span style={styles.orderCount}>
              {menuItems.length} Items
            </span>
          </div>

          {/* MENU FORM */}

          <form
            onSubmit={saveMenuItem}
            style={styles.menuForm}
          >
            <h3 style={styles.formTitle}>
              {editingMenuId
                ? `Edit Menu Item #${editingMenuId}`
                : "Add New Menu Item"}
            </h3>

            <div style={styles.menuFormGrid}>
              <label style={styles.fieldLabel}>
                Item Name *
                <input
                  name="name"
                  value={menuForm.name}
                  onChange={handleMenuFormChange}
                  placeholder="e.g. Cappuccino"
                  required
                  style={styles.fieldInput}
                />
              </label>

              <label style={styles.fieldLabel}>
                Price (₹) *
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={menuForm.price}
                  onChange={handleMenuFormChange}
                  placeholder="e.g. 199"
                  required
                  style={styles.fieldInput}
                />
              </label>

              <label style={styles.fieldLabel}>
                Category *
                <input
                  name="category"
                  value={menuForm.category}
                  onChange={handleMenuFormChange}
                  placeholder="e.g. Coffee"
                  required
                  style={styles.fieldInput}
                />
              </label>

              <label style={styles.fieldLabel}>
                Image URL
                <input
                  name="image"
                  type="url"
                  value={menuForm.image}
                  onChange={handleMenuFormChange}
                  placeholder="https://example.com/image.jpg"
                  style={styles.fieldInput}
                />
              </label>

              <label
                style={{
                  ...styles.fieldLabel,
                  gridColumn: "1 / -1",
                }}
              >
                Description
                <textarea
                  name="description"
                  value={menuForm.description}
                  onChange={handleMenuFormChange}
                  placeholder="Describe this menu item..."
                  rows={3}
                  style={styles.fieldTextarea}
                />
              </label>

              <label style={styles.availabilityLabel}>
                <input
                  type="checkbox"
                  name="isAvailable"
                  checked={menuForm.isAvailable}
                  onChange={handleMenuFormChange}
                />
                Available for customers
              </label>
            </div>

            <div style={styles.formActions}>
              <button
                type="submit"
                style={styles.primaryButton}
                disabled={savingMenu}
              >
                <Save size={16} />

                {savingMenu
                  ? "Saving..."
                  : editingMenuId
                  ? "Save Changes"
                  : "Add Menu Item"}
              </button>

              {editingMenuId && (
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={resetMenuForm}
                  disabled={savingMenu}
                >
                  <X size={16} />
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {/* MENU ITEMS */}

          {menuLoading ? (
            <div style={styles.message}>
              Loading menu items...
            </div>
          ) : menuItems.length === 0 ? (
            <div style={styles.message}>
              No menu items found. Add your first item above.
            </div>
          ) : (
            <div style={styles.menuGrid}>
              {menuItems.map((item) => (
                <article
                  key={item.id}
                  style={styles.menuCard}
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      style={styles.menuImage}
                    />
                  ) : (
                    <div style={styles.menuImagePlaceholder}>
                      <Utensils size={27} />
                    </div>
                  )}

                  <div style={styles.menuCardBody}>
                    <div style={styles.menuCardTop}>
                      <h3 style={styles.menuItemName}>
                        {item.name}
                      </h3>

                      <strong style={styles.menuPrice}>
                        {formatPrice(item.price)}
                      </strong>
                    </div>

                    <p style={styles.menuCategory}>
                      {item.category}
                    </p>

                    <p style={styles.menuDescription}>
                      {item.description || "No description added."}
                    </p>

                    <label style={styles.menuAvailability}>
                      <input
                        type="checkbox"
                        checked={Boolean(item.isAvailable)}
                        onChange={() =>
                          toggleMenuAvailability(item)
                        }
                      />

                      {item.isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </label>

                    <div style={styles.menuCardActions}>
                      <button
                        type="button"
                        style={styles.editButton}
                        onClick={() => editMenuItem(item)}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        style={styles.deleteButton}
                        onClick={() => removeMenuItem(item)}
                        disabled={deletingMenu === item.id}
                      >
                        <Trash2 size={15} />

                        {deletingMenu === item.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* TABLE BOOKINGS */}

        <section
          style={{
            ...styles.ordersSection,
            marginBottom: "30px",
          }}
        >
          <div style={styles.ordersHeading}>
            <div>
              <h2 style={styles.sectionTitle}>
                <CalendarDays
                  size={20}
                  style={{
                    verticalAlign: "-3px",
                    marginRight: 8,
                  }}
                />
                Table Bookings
              </h2>

              <p style={styles.sectionSubtitle}>
                View reservations and manage booking status.
              </p>
            </div>

            <span style={styles.orderCount}>
              {bookings.length} Bookings
            </span>
          </div>

          {bookingLoading ? (
            <div style={styles.message}>
              Loading bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div style={styles.message}>
              No table bookings found.
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Booking</th>
                    <th style={styles.th}>Customer</th>
                    <th style={styles.th}>Booking Date</th>
                    <th style={styles.th}>Guests</th>
                    <th style={styles.th}>Message</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Update</th>
                    <th style={styles.th}>Delete</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => {
                    const currentStatus =
                      bookingStatuses[booking.id] ||
                      booking.status;

                    const hasChanged =
                      currentStatus !== booking.status;

                    const isUpdating =
                      updatingBooking === booking.id;

                    return (
                      <tr key={booking.id}>
                        <td style={styles.td}>
                          <strong>#{booking.id}</strong>
                        </td>

                        <td style={styles.td}>
                          <strong>
                            {booking.name || "Customer"}
                          </strong>

                          <small style={styles.smallText}>
                            {booking.email || "No email"}
                          </small>

                          <small style={styles.smallText}>
                            {booking.phone || "No phone"}
                          </small>
                        </td>

                        <td style={styles.td}>
                          {formatDate(booking.bookingDate)}
                        </td>

                        <td style={styles.td}>
                          {booking.guests}
                        </td>

                        <td style={styles.td}>
                          {booking.message || "—"}
                        </td>

                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.status,
                              ...getStatusStyle(booking.status),
                            }}
                          >
                            {booking.status}
                          </span>
                        </td>

                        <td style={styles.td}>
                          <div style={styles.updateBox}>
                            <select
                              value={currentStatus}
                              onChange={(event) =>
                                setBookingStatuses((previous) => ({
                                  ...previous,
                                  [booking.id]: event.target.value,
                                }))
                              }
                              disabled={isUpdating}
                              style={styles.select}
                            >
                              {BOOKING_STATUSES.map((status) => (
                                <option
                                  key={status}
                                  value={status}
                                >
                                  {status}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              style={{
                                ...styles.updateButton,
                                opacity:
                                  !hasChanged || isUpdating
                                    ? 0.5
                                    : 1,
                              }}
                              onClick={() =>
                                updateBookingStatus(booking.id)
                              }
                              disabled={!hasChanged || isUpdating}
                            >
                              <Save size={15} />

                              {isUpdating
                                ? "Saving..."
                                : "Update"}
                            </button>
                          </div>
                        </td>

                        <td style={styles.td}>
                          <button
                            type="button"
                            style={styles.deleteButton}
                            onClick={() => deleteBooking(booking)}
                            disabled={
                              deletingBooking === booking.id
                            }
                          >
                            <Trash2 size={15} />

                            {deletingBooking === booking.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ORDERS TABLE */}

        <section style={styles.ordersSection}>
          <div style={styles.ordersHeading}>
            <div>
              <h2 style={styles.sectionTitle}>
                Recent Orders
              </h2>

              <p style={styles.sectionSubtitle}>
                Manage orders and update their status.
              </p>
            </div>

            <span style={styles.orderCount}>
              {orders.length} Orders
            </span>
          </div>

          {loading ? (
            <div style={styles.message}>
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div style={styles.message}>
              No orders found.
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Order</th>
                    <th style={styles.th}>Customer</th>
                    <th style={styles.th}>Items</th>
                    <th style={styles.th}>Order Type</th>
                    <th style={styles.th}>Payment</th>
                    <th style={styles.th}>Total</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Date</th>
                    <th style={styles.th}>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => {
                    const currentStatus =
                      selectedStatuses[order.id] ||
                      order.status;

                    const isUpdating =
                      updatingOrder === order.id;

                    const hasChanged =
                      currentStatus !== order.status;

                    return (
                      <tr key={order.id}>
                        <td style={styles.td}>
                          <strong>#{order.id}</strong>
                        </td>

                        <td style={styles.td}>
                          <strong>
                            {order.customerName || "Customer"}
                          </strong>

                          <small style={styles.smallText}>
                            {order.customerPhone || "No phone"}
                          </small>

                          <small style={styles.smallText}>
                            {order.customerEmail || "No email"}
                          </small>
                        </td>

                        <td style={styles.td}>
                          {order.items?.map((item) => (
                            <div
                              key={item.id}
                              style={styles.itemLine}
                            >
                              {item.menuItem?.name || "Menu item"}
                              {" × "}
                              {item.quantity}
                            </div>
                          ))}
                        </td>

                        <td style={styles.td}>
                          {order.orderType}
                        </td>

                        <td style={styles.td}>
                          {order.paymentMethod}
                        </td>

                        <td style={styles.td}>
                          <strong>
                            {formatPrice(order.totalAmount)}
                          </strong>
                        </td>

                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.status,
                              ...getStatusStyle(order.status),
                            }}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td style={styles.td}>
                          {formatDate(order.createdAt)}
                        </td>

                        <td style={styles.td}>
                          <div style={styles.updateBox}>
                            <select
                              value={currentStatus}
                              onChange={(event) =>
                                handleStatusChange(
                                  order.id,
                                  event.target.value
                                )
                              }
                              disabled={isUpdating}
                              style={styles.select}
                            >
                              {ORDER_STATUSES.map((status) => (
                                <option
                                  key={status}
                                  value={status}
                                >
                                  {status}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              style={{
                                ...styles.updateButton,
                                opacity:
                                  !hasChanged || isUpdating
                                    ? 0.5
                                    : 1,
                              }}
                              onClick={() =>
                                updateOrderStatus(order.id)
                              }
                              disabled={!hasChanged || isUpdating}
                            >
                              <Save size={15} />

                              {isUpdating
                                ? "Saving..."
                                : "Update"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

// ==================================================
// STYLES
// ==================================================

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f5f0",
    color: "#29231f",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    background: "#2d211b",
    color: "#fff",
    padding: "17px 5%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  logo: {
    background: "#c58b54",
    padding: "10px",
    borderRadius: "12px",
    display: "flex",
  },

  brandTitle: {
    margin: 0,
    fontSize: "20px",
  },

  brandSubtitle: {
    margin: "4px 0 0",
    fontSize: "11px",
    letterSpacing: "2px",
    color: "#d5b18d",
  },

  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
  },

  adminInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    textAlign: "right",
  },

  logoutButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    background: "#49362b",
    border: "1px solid #755943",
    color: "#fff",
    padding: "10px 14px",
    borderRadius: "8px",
    cursor: "pointer",
  },

  container: {
    maxWidth: "1450px",
    margin: "0 auto",
    padding: "35px 5%",
  },

  pageHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "28px",
  },

  eyebrow: {
    color: "#a56c3c",
    fontSize: "11px",
    fontWeight: "bold",
    letterSpacing: "2px",
    margin: "0 0 8px",
  },

  heading: {
    fontSize: "34px",
    margin: 0,
  },

  description: {
    color: "#81766e",
    marginBottom: 0,
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#8b542e",
    color: "#fff",
    border: "none",
    padding: "12px 17px",
    borderRadius: "8px",
    cursor: "pointer",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },

  statCard: {
    background: "#fff",
    padding: "23px",
    borderRadius: "13px",
    border: "1px solid #eee7df",
    boxShadow: "0 3px 12px rgba(0,0,0,0.03)",
  },

  statIcon: {
    width: "43px",
    height: "43px",
    borderRadius: "10px",
    background: "#f4e8dc",
    color: "#8b542e",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  statLabel: {
    color: "#81766e",
    fontSize: "14px",
    margin: "17px 0 8px",
  },

  statValue: {
    fontSize: "27px",
    margin: 0,
    overflowWrap: "anywhere",
  },

  analyticsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },

  analyticsCard: {
    background: "#fff",
    border: "1px solid #eee7df",
    borderRadius: "13px",
    padding: "24px",
    marginBottom: "25px",
  },

  overviewRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 0",
    borderBottom: "1px solid #eee9e3",
    fontSize: "14px",
    color: "#65564b",
  },

  chart: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-around",
    gap: "12px",
    height: "230px",
    paddingTop: "25px",
    marginTop: "15px",
  },

  chartColumn: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "8px",
  },

  chartAmount: {
    fontSize: "11px",
    color: "#8b542e",
    textAlign: "center",
    overflowWrap: "anywhere",
  },

  chartBarArea: {
    width: "100%",
    maxWidth: "55px",
    height: "145px",
    display: "flex",
    alignItems: "flex-end",
    background: "#f8f5f1",
    borderRadius: "7px 7px 0 0",
    overflow: "hidden",
  },

  chartBar: {
    width: "100%",
    background: "#a56c3c",
    borderRadius: "7px 7px 0 0",
    transition: "height 0.3s ease",
  },

  chartLabel: {
    fontSize: "11px",
    color: "#81766e",
  },

  ordersSection: {
    background: "#fff",
    border: "1px solid #eee7df",
    borderRadius: "13px",
    padding: "24px",
    overflow: "hidden",
  },

  ordersHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "22px",
    flexWrap: "wrap",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "21px",
  },

  sectionSubtitle: {
    color: "#81766e",
    fontSize: "13px",
    marginBottom: 0,
  },

  orderCount: {
    background: "#f4e8dc",
    color: "#8b542e",
    padding: "8px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    minWidth: "1250px",
  },

  th: {
    padding: "13px 12px",
    background: "#f8f5f1",
    color: "#78685d",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },

  td: {
    padding: "15px 12px",
    borderBottom: "1px solid #eee9e3",
    fontSize: "13px",
    verticalAlign: "top",
  },

  smallText: {
    display: "block",
    color: "#81766e",
    fontSize: "11px",
    marginTop: "5px",
  },

  itemLine: {
    marginBottom: "5px",
    whiteSpace: "nowrap",
  },

  status: {
    display: "inline-block",
    padding: "6px 9px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },

  updateBox: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    minWidth: "125px",
  },

  select: {
    padding: "9px",
    border: "1px solid #ddd1c6",
    borderRadius: "7px",
    background: "#fff",
    color: "#38291f",
    outline: "none",
    cursor: "pointer",
    fontSize: "12px",
  },

  updateButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "9px",
    border: "none",
    borderRadius: "7px",
    background: "#8b542e",
    color: "#fff",
    fontWeight: "bold",
    fontSize: "12px",
    cursor: "pointer",
  },

  message: {
    padding: "35px 10px",
    textAlign: "center",
    color: "#81766e",
  },

  error: {
    padding: "13px",
    marginBottom: "20px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#991b1b",
  },

  success: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "13px",
    marginBottom: "20px",
    borderRadius: "8px",
    background: "#dcfce7",
    color: "#166534",
  },

  menuSection: {
    background: "#fff",
    border: "1px solid #eee7df",
    borderRadius: "13px",
    padding: "24px",
    marginBottom: "30px",
  },

  menuForm: {
    background: "#fbf8f4",
    border: "1px solid #eee3d8",
    borderRadius: "11px",
    padding: "20px",
    marginBottom: "24px",
  },

  formTitle: {
    margin: "0 0 17px",
    fontSize: "17px",
    color: "#38291f",
  },

  menuFormGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "15px",
  },

  fieldLabel: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    fontSize: "12px",
    fontWeight: "bold",
    color: "#65564b",
  },

  fieldInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #ddd1c6",
    borderRadius: "7px",
    background: "#fff",
    fontSize: "13px",
    outlineColor: "#a56c3c",
  },

  fieldTextarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px",
    border: "1px solid #ddd1c6",
    borderRadius: "7px",
    background: "#fff",
    fontSize: "13px",
    resize: "vertical",
    fontFamily: "Arial, sans-serif",
  },

  availabilityLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#65564b",
    fontSize: "13px",
  },

  formActions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "17px",
  },

  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    padding: "11px 15px",
    border: "none",
    borderRadius: "7px",
    background: "#8b542e",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },

  cancelButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    padding: "11px 15px",
    border: "1px solid #d8c8ba",
    borderRadius: "7px",
    background: "#fff",
    color: "#65564b",
    cursor: "pointer",
  },

  menuGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "16px",
  },

  menuCard: {
    overflow: "hidden",
    border: "1px solid #eee7df",
    borderRadius: "11px",
    background: "#fff",
  },

  menuImage: {
    width: "100%",
    height: "155px",
    objectFit: "cover",
    display: "block",
    background: "#f4e8dc",
  },

  menuImagePlaceholder: {
    height: "155px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f4e8dc",
    color: "#8b542e",
  },

  menuCardBody: {
    padding: "15px",
  },

  menuCardTop: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "10px",
  },

  menuItemName: {
    margin: 0,
    fontSize: "16px",
    color: "#38291f",
  },

  menuPrice: {
    color: "#8b542e",
    whiteSpace: "nowrap",
    fontSize: "14px",
  },

  menuCategory: {
    margin: "7px 0",
    color: "#a56c3c",
    fontSize: "12px",
    fontWeight: "bold",
  },

  menuDescription: {
    minHeight: "36px",
    margin: "8px 0 13px",
    color: "#81766e",
    fontSize: "12px",
    lineHeight: 1.5,
  },

  menuAvailability: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    fontSize: "12px",
    color: "#65564b",
  },

  menuCardActions: {
    display: "flex",
    gap: "8px",
    marginTop: "14px",
    flexWrap: "wrap",
  },

  editButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 11px",
    border: "none",
    borderRadius: "6px",
    background: "#f4e8dc",
    color: "#8b542e",
    cursor: "pointer",
    fontWeight: "bold",
  },

  deleteButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 11px",
    border: "none",
    borderRadius: "6px",
    background: "#fee2e2",
    color: "#b91c1c",
    cursor: "pointer",
    fontWeight: "bold",
  },

  denied: {
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    fontFamily: "Arial, sans-serif",
  },
};

export default Admin;