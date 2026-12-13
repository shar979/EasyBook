
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Stethoscope,
  LogIn,
  ShieldCheck,
  UserRound,
  CalendarDays,
  HeartPulse,
  User,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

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

      localStorage.setItem("authToken", data.token);
      localStorage.setItem("authUsername", data.username);
      localStorage.setItem("userRole", data.role);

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
    <div className="easy-auth-page">
      <section className="easy-auth-welcome">
        <Link to="/" className="easy-auth-brand">
          <span className="easy-auth-logo">
            <Stethoscope size={25} />
          </span>
          <span>EasyBook</span>
        </Link>

        <div className="easy-auth-welcome-content">
          <span className="easy-auth-badge">
            <ShieldCheck size={15} />
            YOUR HEALTH MATTERS
          </span>

          <h1>Welcome Back to Better Healthcare.</h1>

          <p>
            Your healthcare journey continues here.
            Sign in to manage your appointments, connect
            with specialists and take control of your health.
          </p>

          <div className="easy-auth-line" />

          <div className="easy-auth-benefit">
            <CalendarDays size={21} />
            <div>
              <strong>Manage your appointments</strong>
              <span>Keep track of your upcoming visits.</span>
            </div>
          </div>

          <div className="easy-auth-benefit">
            <HeartPulse size={21} />
            <div>
              <strong>Healthcare made simpler</strong>
              <span>Access your healthcare services with ease.</span>
            </div>
          </div>

          <div className="easy-auth-benefit">
            <UserRound size={21} />
            <div>
              <strong>Stay connected</strong>
              <span>Connect with doctors and healthcare professionals.</span>
            </div>
          </div>
        </div>

        <p className="easy-auth-footer">
          © {new Date().getFullYear()} EasyBook. Your health, made easier.
        </p>
      </section>

      <section className="easy-auth-form-panel">
        <div className="easy-auth-form-container">
          <Link to="/" className="easy-auth-home">
            Back to home
          </Link>

          <div className="easy-auth-heading">
            <span className="easy-auth-heading-icon">
              <LogIn size={23} />
            </span>

            <p>WELCOME BACK</p>

            <h2>Sign in to EasyBook</h2>

            <span>
              Enter your login details to access your account.
            </span>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="easy-auth-form">
            <div className="easy-auth-field">
              <label className="easy-auth-label">
                Username
              </label>

              <div className="easy-auth-input-wrapper">
                <User size={17} />

                <input
                  type="text"
                  name="username"
                  className="form-control easy-auth-input"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="easy-auth-field">
              <label className="easy-auth-label">
                Password
              </label>

              <div className="easy-auth-input-wrapper">
                <LockKeyhole size={17} />

                <input
                  type="password"
                  name="password"
                  className="form-control easy-auth-input"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="easy-auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="easy-auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;