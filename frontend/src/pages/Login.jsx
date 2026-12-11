
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Stethoscope, LogIn } from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/login/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.non_field_errors?.[0] ||
          data.detail ||
          "Invalid username or password."
        );
      }

      if (!data.role) {
        throw new Error(
          "Your account role was not returned by the server."
        );
      }

      // Save login information
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("authUsername", data.username);
      localStorage.setItem("userRole", data.role);

      // Redirect according to account role
      if (data.role === "doctor") {
        navigate("/doctor-dashboard");

      } else if (data.role === "patient") {
        navigate("/dashboard");

      } else if (data.role === "admin") {
        navigate("/admin-dashboard");

      } else {
        localStorage.removeItem("authToken");
        localStorage.removeItem("authUsername");
        localStorage.removeItem("userRole");

        throw new Error("Your account role is not recognised.");
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-brand">
          <Stethoscope size={30} />
          EasyBook
        </Link>

        <h2>Welcome Back!</h2>

        <p className="auth-subtitle">
          Sign in to access your EasyBook account.
        </p>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">
              Username
            </label>

            <input
              type="text"
              name="username"
              className="form-control"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">
              Password
            </label>

            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
            <LogIn size={18} />
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">Register here</Link>
        </p>

        <Link to="/" className="auth-home-link">
          Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Login;
