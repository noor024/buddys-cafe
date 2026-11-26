import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginAdmin, loginUser } from "../api/api";
import { useAuth } from "../context/AuthContext";

const Login = ({ adminOnly = false }) => {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.email || !formData.password) {
      setError("Email and password are required");
      return;
    }

    try {
      setLoading(true);

      const data = adminOnly
        ? await loginAdmin(formData)
        : await loginUser(formData);

      if (!data.token || !data.user) {
        throw new Error(
          "Login response is missing token or user"
        );
      }

      const expectedRole = adminOnly ? "ADMIN" : "USER";

      if (data.user.role !== expectedRole) {
        throw new Error(
          adminOnly
            ? "An administrator account is required."
            : "Please use an administrator sign-in for this account."
        );
      }

      login(data.token, data.user);

      navigate(adminOnly ? "/admin" : "/");
    } catch (err) {
      setError(
        err.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{adminOnly ? "Admin Sign In" : "Welcome Back ☕"}</h1>

        <p className="auth-subtitle">
          {adminOnly
            ? "Sign in to manage Buddy Cafe"
            : "Login to your Buddy Cafe account"}
        </p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>

        {adminOnly ? (
          <p className="auth-footer">
            <Link to="/">Back to Buddy Cafe</Link>
          </p>
        ) : (
          <p className="auth-footer">
            Don't have an account?{" "}
            <Link to="/register">
              Register
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;