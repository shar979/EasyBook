
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Stethoscope,
  UserPlus,
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  CalendarDays,
  MapPin,
  ArrowRight,
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    date_of_birth: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = { ...formData };

    if (!payload.email) delete payload.email;
    if (!payload.date_of_birth) delete payload.date_of_birth;
    if (!payload.address) delete payload.address;

    try {
      const response = await fetch("http://127.0.0.1:8000/api/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const message = Array.isArray(value)
              ? value.join(" ")
              : typeof value === "string"
                ? value
                : JSON.stringify(value);

            return `${field}: ${message}`;
          })
          .join(" ");

        throw new Error(messages || "Registration failed.");
      }

      navigate("/login", {
        state: {
          message: "Registration successful! Please log in.",
        },
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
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

          <h1>Your Health, Our Priority.</h1>

          <p>
            Create your EasyBook account and take the first step towards
            convenient, stress-free healthcare appointments.
          </p>

          <div className="easy-auth-line" />

          <div className="easy-auth-benefit">
            <CalendarDays size={21} />
            <div>
              <strong>Easy appointment booking</strong>
              <span>Book appointments at your convenience.</span>
            </div>
          </div>

          <div className="easy-auth-benefit">
            <UserRound size={21} />
            <div>
              <strong>Find the right specialist</strong>
              <span>Explore available doctors and services.</span>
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
              <UserPlus size={23} />
            </span>
            <p>GET STARTED</p>
            <h2>Create your account</h2>
            <span>
              Fill in your details below to join EasyBook.
            </span>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="easy-auth-form">
            <div className="easy-auth-two-columns">
              <div className="easy-auth-field">
                <label className="easy-auth-label">First name</label>
                <input
                  type="text"
                  name="first_name"
                  className="form-control easy-auth-input"
                  placeholder="First name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="easy-auth-field">
                <label className="easy-auth-label">Last name</label>
                <input
                  type="text"
                  name="last_name"
                  className="form-control easy-auth-input"
                  placeholder="Last name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="easy-auth-field">
              <label className="easy-auth-label">Username</label>
              <div className="easy-auth-input-wrapper">
                <UserRound size={17} />
                <input
                  type="text"
                  name="username"
                  className="form-control easy-auth-input"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="easy-auth-field">
              <label className="easy-auth-label">Email address</label>
              <div className="easy-auth-input-wrapper">
                <Mail size={17} />
                <input
                  type="email"
                  name="email"
                  className="form-control easy-auth-input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="easy-auth-field">
              <label className="easy-auth-label">Phone number</label>
              <div className="easy-auth-input-wrapper">
                <Phone size={17} />
                <input
                  type="tel"
                  name="phone"
                  className="form-control easy-auth-input"
                  placeholder="0712345678"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="easy-auth-field">
              <label className="easy-auth-label">Password</label>
              <div className="easy-auth-input-wrapper">
                <LockKeyhole size={17} />
                <input
                  type="password"
                  name="password"
                  className="form-control easy-auth-input"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="easy-auth-field">
              <label className="easy-auth-label">Date of birth</label>
              <div className="easy-auth-input-wrapper">
                <CalendarDays size={17} />
                <input
                  type="date"
                  name="date_of_birth"
                  className="form-control easy-auth-input"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="easy-auth-field">
              <label className="easy-auth-label">Address</label>
              <div className="easy-auth-input-wrapper easy-auth-textarea">
                <MapPin size={17} />
                <textarea
                  name="address"
                  className="form-control easy-auth-input"
                  placeholder="Enter your address"
                  rows="2"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              className="easy-auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="easy-auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;