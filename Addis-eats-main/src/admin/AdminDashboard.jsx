
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  initialOrders,
  ORDERS_KEY,
  SESSION_KEY,
  LOGIN_HISTORY_KEY,
} from "./adminData";

import "./Admin.css";

function readOrders() {
  try {
    const savedOrders = localStorage.getItem(ORDERS_KEY);

    if (savedOrders === null) {
      localStorage.setItem(
        ORDERS_KEY,
        JSON.stringify(initialOrders)
      );

      return initialOrders;
    }

    const parsedOrders = JSON.parse(savedOrders);

    return Array.isArray(parsedOrders) ? parsedOrders : [];
  } catch (error) {
    console.error("Could not load orders:", error);
    return [];
  }
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");
  const [loginHistory, setLoginHistory] = useState([]);

  // Load admin session and initial data.
  useEffect(() => {
    const savedSession = localStorage.getItem(SESSION_KEY);

    if (!savedSession) {
      navigate("/admin/login");
      return;
    }

    try {
      setSession(JSON.parse(savedSession));
    } catch (error) {
      console.error("Invalid admin session:", error);
      localStorage.removeItem(SESSION_KEY);
      navigate("/admin/login");
      return;
    }

    setOrders(readOrders());

    try {
      const history = JSON.parse(
        localStorage.getItem(LOGIN_HISTORY_KEY) || "[]"
      );

      setLoginHistory(Array.isArray(history) ? history : []);
    } catch (error) {
      console.error("Could not load login history:", error);
      setLoginHistory([]);
    }
  }, [navigate]);

  // Refresh orders when another browser tab changes localStorage.
  useEffect(() => {
    function refreshOrders(event) {
      if (event && event.key !== ORDERS_KEY) {
        return;
      }

      const updatedOrders = readOrders();

      setOrders(updatedOrders);

      setSelectedOrder((current) => {
        if (!current) return null;

        return (
          updatedOrders.find(
            (order) => order.id === current.id
          ) || null
        );
      });
    }

    function handleVisibilityChange() {
      if (!document.hidden) {
        refreshOrders();
      }
    }

    window.addEventListener("storage", refreshOrders);
    window.addEventListener("focus", refreshOrders);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener("storage", refreshOrders);
      window.removeEventListener("focus", refreshOrders);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  function updateOrderStatus(id, newStatus) {
    const updatedOrders = orders.map((order) =>
      order.id === id
        ? { ...order, status: newStatus }
        : order
    );

    setOrders(updatedOrders);

    try {
      localStorage.setItem(
        ORDERS_KEY,
        JSON.stringify(updatedOrders)
      );
    } catch (error) {
      console.error("Could not save order status:", error);
      alert("Could not save the order status. Please try again.");
      setOrders(readOrders());
      return;
    }

    setSelectedOrder((current) =>
      current?.id === id
        ? { ...current, status: newStatus }
        : current
    );
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    navigate("/admin/login");
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customer = String(order.customer || "").toLowerCase();
      const dish = String(order.dish || "").toLowerCase();
      const orderId = String(order.id || "");
      const searchValue = search.toLowerCase();

      const matchesSearch =
        customer.includes(searchValue) ||
        orderId.includes(searchValue) ||
        dish.includes(searchValue);

      const matchesStatus =
        filter === "All" || order.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, filter]);

  const totalRevenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  if (!session) {
    return (
      <div className="admin-loading">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span>🍽️</span>
          <h2>Addis Eats</h2>
        </div>

        <p className="admin-sidebar-label">MAIN MENU</p>

        <button
          className={activePage === "Dashboard" ? "active" : ""}
          onClick={() => {
            setActivePage("Dashboard");
            setSelectedOrder(null);
          }}
        >
          <span>▦</span> Dashboard
        </button>

        <button
          className={activePage === "Orders" ? "active" : ""}
          onClick={() => {
            setActivePage("Orders");
            setSelectedOrder(null);
          }}
        >
          <span>📦</span> Orders
        </button>

        <button
          className={
            activePage === "Login History" ? "active" : ""
          }
          onClick={() => {
            setActivePage("Login History");
            setSelectedOrder(null);
          }}
        >
          <span>🕒</span> Login History
        </button>

        <div className="admin-sidebar-bottom">
          <p>Logged in as</p>
          <strong>{session.email}</strong>

          <button
            className="admin-logout-button"
            onClick={logout}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{activePage}</h1>
            <p>
              Welcome to your Addis Eats administration panel.
            </p>
          </div>

          <div className="admin-profile">
            <span>👤</span>
            <strong>Administrator</strong>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <>
            <section className="admin-stats">
              <div className="admin-stat-card">
                <span>Total Orders</span>
                <strong>{orders.length}</strong>
                <small>All recorded orders</small>
              </div>

              <div className="admin-stat-card">
                <span>Pending Orders</span>
                <strong>{pendingOrders}</strong>
                <small>Waiting for preparation</small>
              </div>

              <div className="admin-stat-card">
                <span>Delivered Orders</span>
                <strong>{deliveredOrders}</strong>
                <small>Successfully delivered</small>
              </div>

              <div className="admin-stat-card">
                <span>Delivered Revenue</span>
                <strong>
                  {totalRevenue.toLocaleString()} ETB
                </strong>
                <small>From delivered orders</small>
              </div>
            </section>

            <OrderSection
              orders={orders}
              filteredOrders={filteredOrders}
              search={search}
              setSearch={setSearch}
              filter={filter}
              setFilter={setFilter}
              setSelectedOrder={setSelectedOrder}
              updateOrderStatus={updateOrderStatus}
              compact
            />
          </>
        )}

        {activePage === "Orders" && (
          <OrderSection
            orders={orders}
            filteredOrders={filteredOrders}
            search={search}
            setSearch={setSearch}
            filter={filter}
            setFilter={setFilter}
            setSelectedOrder={setSelectedOrder}
            updateOrderStatus={updateOrderStatus}
          />
        )}

        {activePage === "Login History" && (
          <section className="admin-panel">
            <h2>Admin Login Records</h2>

            <p className="admin-muted">
              Previous successful logins on this browser.
            </p>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Admin Email</th>
                    <th>Date and Time</th>
                    <th>Activity</th>
                  </tr>
                </thead>

                <tbody>
                  {loginHistory.length === 0 ? (
                    <tr>
                      <td colSpan="3">
                        No login records found.
                      </td>
                    </tr>
                  ) : (
                    loginHistory.map((record) => (
                      <tr key={record.id}>
                        <td>{record.email}</td>
                        <td>{record.date}</td>
                        <td>{record.action}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {selectedOrder && (
          <div
            className="admin-modal-backdrop"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="admin-order-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="admin-modal-close"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>

              <h2>Order #{selectedOrder.id}</h2>

              <div className="admin-order-details">
                <p>
                  <strong>Customer:</strong>{" "}
                  {selectedOrder.customer}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {selectedOrder.phone}
                </p>

                <p>
                  <strong>Dish:</strong>{" "}
                  {selectedOrder.dish}
                </p>

                <p>
                  <strong>Quantity:</strong>{" "}
                  {selectedOrder.quantity}
                </p>

                <p>
                  <strong>Total:</strong>{" "}
                  {Number(selectedOrder.total || 0).toLocaleString()} ETB
                </p>

                <p>
                  <strong>Address:</strong>{" "}
                  {selectedOrder.address}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {selectedOrder.date}
                </p>

                {selectedOrder.notes && (
                  <p>
                    <strong>Delivery Notes:</strong>{" "}
                    {selectedOrder.notes}
                  </p>
                )}
              </div>

              <label htmlFor="order-status">
                Update order status
              </label>

              <select
                id="order-status"
                value={selectedOrder.status}
                onChange={(event) =>
                  updateOrderStatus(
                    selectedOrder.id,
                    event.target.value
                  )
                }
              >
                <option>Pending</option>
                <option>Preparing</option>
                <option>On the way</option>
                <option>Delivered</option>
                <option>Cancelled</option>
              </select>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function OrderSection({
  orders,
  filteredOrders,
  search,
  setSearch,
  filter,
  setFilter,
  setSelectedOrder,
  updateOrderStatus,
  compact = false,
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>{compact ? "Recent Orders" : "All Orders"}</h2>

          <p className="admin-muted">
            Manage and review customer orders.
          </p>
        </div>

        <span className="admin-order-count">
          {orders.length} orders
        </span>
      </div>

      <div className="admin-filters">
        <input
          type="search"
          placeholder="Search customer, dish or order ID..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option>All</option>
          <option>Pending</option>
          <option>Preparing</option>
          <option>On the way</option>
          <option>Delivered</option>
          <option>Cancelled</option>
        </select>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Dish</th>
              <th>Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="6">
                  No matching orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.dish}</td>

                  <td>
                    {Number(order.total || 0).toLocaleString()} ETB
                  </td>

                  <td>
                    <select
                      className={`admin-status-select status-${String(
                        order.status || ""
                      )
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                      value={order.status}
                      onChange={(event) =>
                        updateOrderStatus(
                          order.id,
                          event.target.value
                        )
                      }
                    >
                      <option>Pending</option>
                      <option>Preparing</option>
                      <option>On the way</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </td>

                  <td>
                    <button
                      className="admin-view-button"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AdminDashboard;
