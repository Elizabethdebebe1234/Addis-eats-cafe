
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  SESSION_KEY,
  LOGIN_HISTORY_KEY,
} from "./adminData";
import "./Admin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin(event) {
    event.preventDefault();
    setError("");

    if (
      email.trim() !== ADMIN_EMAIL ||
      password !== ADMIN_PASSWORD
    ) {
      setError("Incorrect email or password.");
      return;
    }

    const session = {
      email,
      loginTime: new Date().toISOString(),
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    const history = JSON.parse(
      localStorage.getItem(LOGIN_HISTORY_KEY) || "[]"
    );

    history.unshift({
      id: Date.now(),
      email,
      date: new Date().toLocaleString(),
      action: "Successful login",
    });

    localStorage.setItem(
      LOGIN_HISTORY_KEY,
      JSON.stringify(history.slice(0, 20))
    );

    navigate("/admin");
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-brand">
          <span>🍽️</span>
          <h1>Addis Eats</h1>
          <p>Administration Portal</p>
        </div>

        <h2>Admin Login</h2>
        <p className="admin-muted">
          Sign in to manage your restaurant orders.
        </p>

        <form onSubmit={handleLogin}>
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email"
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && <p className="admin-error">{error}</p>}

          <button type="submit" className="admin-primary-button">
            Sign In
          </button>
        </form>

        <div className="admin-demo-credentials">
          <strong>Demo credentials</strong>
          <p>Email: admin@addiseats.com</p>
          <p>Password: admin123</p>
        </div>

        <button
          className="admin-back-button"
          onClick={() => navigate("/")}
        >
          ← Back to Addis Eats
        </button>
      </div>
    </div>
  );
}

export default AdminLogin;
