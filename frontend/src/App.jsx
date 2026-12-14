import { useEffect, useState } from 'react'
import DoctorDashboard from './pages/DoctorDashboard'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'

import {
  Stethoscope,
  CalendarCheck,
  ShieldCheck,
  Clock,
  ArrowRight,
  HeartPulse,
  Menu,
  Phone,
  Music2,
  Mail,
} from 'lucide-react'

import { Routes, Route, Link } from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'

import './App.css'

function Home() {
  const [services, setServices] = useState([])
  const [loadingServices, setLoadingServices] = useState(true)

  useEffect(() => {
    fetch('`${import.meta.env.VITE_API_URL}/api/services/`')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load services')
        }
        return response.json()
      })
      .then((data) => {
        setServices(data)
      })
      .catch((error) => {
        console.error('Error fetching services:', error)
      })
      .finally(() => {
        setLoadingServices(false)
      })
  }, [])
  const features = [
    {
      icon: <CalendarCheck size={30} />,
      title: 'Book Easily',
      description:
        'Schedule your appointments with just a few clicks, anytime and anywhere.',
    },
    {
      icon: <ShieldCheck size={30} />,
      title: 'Secure & Reliable',
      description:
        'Your personal information and health details are handled with care.',
    },
    {
      icon: <Clock size={30} />,
      title: 'Save Time',
      description:
        'Avoid unnecessary waiting and manage your appointments with ease.',
    },
  ]

  return (
    <div className="easybook-page">

      {/* Navigation */}
      <nav className="navbar navbar-expand-lg easybook-navbar">
        <div className="container">
          <a className="navbar-brand easybook-brand" href="#home">
            <Stethoscope size={30} />
            <span>EasyBook</span>
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#easybookNav"
            aria-controls="easybookNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <Menu color="white" />
          </button>

          <div className="collapse navbar-collapse" id="easybookNav">
            <div className="navbar-nav ms-auto align-items-lg-center">
              <a className="nav-link active" href="#home">Home</a>
              <a className="nav-link" href="#services">Services</a>
              <a className="nav-link" href="#about">About</a>
              <a className="nav-link" href="#contact">Contact</a>

              <Link className="nav-link login-link" to="/login">
                Login
              </Link>

              <Link className="btn register-btn" to="/register">
                Register
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <main>
        <section className="hero-section" id="home">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-7 hero-content">

                <div className="hero-label">
                  <HeartPulse size={17} />
                  <span>YOUR HEALTH, OUR PRIORITY</span>
                </div>

                <h1>
                  Healthcare made <span>easier</span> for everyone.
                </h1>

                <p className="hero-description">
                  Welcome to EasyBook, your simple and reliable way to
                  connect with healthcare professionals and manage your
                  medical appointments.
                </p>

                <div className="hero-actions">
                  <Link to="/register" className="btn appointment-btn">
                    Book an Appointment
                    <ArrowRight size={19} />
                  </Link>

                  <a href="#services" className="learn-more">
                    Explore Services
                  </a>
                </div>

                <div className="hero-note">
                  <ShieldCheck size={19} />
                  <span>
                    Simple, convenient and secure healthcare booking.
                  </span>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section className="features-section" id="services">
          <div className="container">
            <div className="section-heading">
              <span className="section-eyebrow">WHY CHOOSE EASYBOOK?</span>
              <h2>Healthcare, made simple.</h2>
              <p>
                We make it easier to access the care you deserve.
              </p>
            </div>

            <div className="row g-4">
              {features.map((feature, index) => (
                <div className="col-md-4" key={index}>
                  <div className="feature-card">
                    <div className="feature-icon">
                      {feature.icon}
                    </div>

                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section className="about-section" id="about">

        {/* Available Medical Services */}
        <section className="features-section" id="medical-services">
          <div className="container">
            <div className="section-heading">
              <span className="section-eyebrow">
                OUR MEDICAL SERVICES
              </span>
              <h2>Explore Our Services & Prices</h2>
              <p>
                Find the healthcare service you need and view its price
                before booking your appointment.
              </p>
            </div>

            {loadingServices ? (
              <p className="text-center">Loading services...</p>
            ) : services.filter((service) => service.is_active !== false).length === 0 ? (
              <p className="text-center">
                No medical services are currently available.
              </p>
            ) : (
              <div className="row g-4">
                {services
                  .filter((service) => service.is_active !== false)
                  .map((service) => (
                    <div className="col-md-6 col-lg-4" key={service.id}>
                      <div className="feature-card h-100">
                        <div className="feature-icon">
                          <Stethoscope size={30} />
                        </div>

                        <h3>{service.name}</h3>

                        <p>
                          {service.description || 'Quality healthcare service.'}
                        </p>

                        <h4 className="text-success fw-bold">
                          KSh {Number(service.price).toLocaleString('en-KE')}
                        </h4>

                        <p className="text-muted mb-3">
                          <Clock size={16} className="me-1" />
                          {service.duration} minutes
                        </p>

                        <Link
                          to="/register"
                          className="btn appointment-btn"
                        >
                          Book This Service
                          <ArrowRight size={17} />
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>

          <div className="container">
            <div className="about-content">
              <span className="section-eyebrow">ABOUT EASYBOOK</span>
              <h2>Making healthcare accessible and convenient.</h2>
              <p>
                EasyBook is designed to simplify the way patients connect
                with healthcare providers. Our goal is to make appointment
                booking easier, save time and improve the healthcare
                experience.
              </p>
            </div>
          </div>
        </section>

        {/* Appointment */}
        <section className="appointment-section" id="appointment">
          <div className="container">
            <div className="appointment-content">
              <div>
                <span className="section-eyebrow">TAKE THE FIRST STEP</span>
                <h2>Your health deserves attention.</h2>
                <p>
                  Ready to schedule your next visit? Let EasyBook make
                  the process simple.
                </p>
              </div>

              <Link to="/register" className="btn appointment-btn cta-btn">
                Get Started
                <ArrowRight size={19} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer" id="contact">
        <div className="container">
          <div className="row gy-4">

            <div className="col-md-6">
              <h4 className="footer-heading">Contact Us</h4>

              <div className="footer-contact">
                <Phone size={19} />
                <a href="tel:0765432819">0765432819</a>
                <span>|</span>
                <a href="tel:0123987456">0123987456</a>
              </div>

              <div className="footer-contact">
                <Music2 size={19} />
                <span>EasyBook</span>
              </div>

              <div className="footer-contact">
                <Mail size={19} />
                <a href="mailto:health@easybook.com">
                  health@easybook.com
                </a>
              </div>
            </div>

            <div className="col-md-6">
              <h4 className="footer-heading">Quick Links</h4>

              <div className="footer-links">
                <a href="#home">Home</a>
                <a href="#services">Services</a>
                <a href="#about">About Us</a>
                <a href="#contact">Contact</a>
              </div>
            </div>

          </div>

          <hr className="footer-divider" />

          <p className="footer-bottom">
            © {new Date().getFullYear()} EasyBook. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
    </Routes>
  )
}

export default App