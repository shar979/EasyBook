
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Stethoscope,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  LogOut,
  PlusCircle,
  RefreshCw,
} from 'lucide-react'

import './Dashboard.css'

const API_URL = 'http://127.0.0.1:8000/api'

function Dashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('authToken')

  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    doctor: '',
    service: '',
    appointment_date: '',
    appointment_time: '',
    reason: '',
  })

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    loadDashboard()
  }, [token])

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const [appointmentsResponse, doctorsResponse, servicesResponse] =
        await Promise.all([
          fetch(`${API_URL}/appointments/`, {
            headers: {
              Authorization: `Token ${token}`,
            },
          }),
          fetch(`${API_URL}/doctors/`),
          fetch(`${API_URL}/services/`),
        ])

      if (appointmentsResponse.status === 401 ||
          appointmentsResponse.status === 403) {
        localStorage.removeItem('authToken')
        navigate('/login')
        return
      }

      if (!appointmentsResponse.ok ||
          !doctorsResponse.ok ||
          !servicesResponse.ok) {
        throw new Error('Could not load dashboard information.')
      }

      const appointmentsData = await appointmentsResponse.json()
      const doctorsData = await doctorsResponse.json()
      const servicesData = await servicesResponse.json()

      setAppointments(
        Array.isArray(appointmentsData)
          ? appointmentsData
          : appointmentsData.results || []
      )

      setDoctors(
        Array.isArray(doctorsData) ? doctorsData : doctorsData.results || []
      )

      setServices(
        Array.isArray(servicesData) ? servicesData : servicesData.results || []
      )
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  async function handleBooking(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!token) {
      navigate('/login')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/appointments/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(form),
      })

      const data = await response.json()

      if (!response.ok) {
        const message = Object.entries(data)
          .map(([field, messages]) =>
            `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`
          )
          .join(' | ')

        throw new Error(message || 'Appointment booking failed.')
      }

      setSuccess('Your appointment has been booked successfully!')
      setForm({
        doctor: '',
        service: '',
        appointment_date: '',
        appointment_time: '',
        reason: '',
      })

      await loadDashboard()
    } catch (err) {
      setError(err.message || 'Unable to book your appointment.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('authToken')
    navigate('/login')
  }

  const pendingCount = appointments.filter(
    (appointment) => appointment.status?.toLowerCase() === 'pending'
  ).length

  const approvedCount = appointments.filter(
    (appointment) => appointment.status?.toLowerCase() === 'approved'
  ).length

  const completedCount = appointments.filter(
    (appointment) => appointment.status?.toLowerCase() === 'completed'
  ).length

  function getDoctorName(doctorId) {
    const doctor = doctors.find(
      (item) => String(item.id) === String(doctorId)
    )
    return doctor?.full_name || doctor?.name || `Doctor #${doctorId}`
  }

  function getServiceName(serviceId) {
    const service = services.find(
      (item) => String(item.id) === String(serviceId)
    )
    return service?.name || service?.title || `Service #${serviceId}`
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-navbar">
        <div className="container dashboard-nav-content">
          <Link to="/" className="dashboard-brand">
            <Stethoscope size={28} />
            <span>EasyBook</span>
          </Link>

          <button className="dashboard-logout" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="container dashboard-main">
        <div className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">PATIENT PORTAL</span>
            <h1>
  Welcome, {localStorage.getItem("authUsername") || "Patient"}!
</h1>
            <p>Manage your healthcare appointments in one place.</p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && <div className="dashboard-alert error-alert">{error}</div>}
        {success && (
          <div className="dashboard-alert success-alert">{success}</div>
        )}

        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon"><CalendarDays /></div>
            <div>
              <span>Total Appointments</span>
              <h2>{appointments.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pending-icon"><Clock /></div>
            <div>
              <span>Pending</span>
              <h2>{pendingCount}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon approved-icon"><CheckCircle /></div>
            <div>
              <span>Approved</span>
              <h2>{approvedCount}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon completed-icon"><CheckCircle /></div>
            <div>
              <span>Completed</span>
              <h2>{completedCount}</h2>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <h2>My Appointments</h2>
              <p>View the status of your appointment requests.</p>
            </div>
          </div>

          {loading ? (
            <p className="dashboard-message">Loading your appointments...</p>
          ) : appointments.length === 0 ? (
            <div className="empty-appointments">
              <CalendarDays size={38} />
              <h3>No appointments yet</h3>
              <p>Your appointment bookings will appear here.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table dashboard-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{getDoctorName(appointment.doctor)}</td>
                      <td>{getServiceName(appointment.service)}</td>
                      <td>{appointment.appointment_date}</td>
                      <td>{appointment.appointment_time}</td>
                      <td>
                        <span className={`status-badge ${appointment.status?.toLowerCase()}`}>
                          {appointment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="dashboard-section booking-section">
          <div className="dashboard-section-heading">
            <div>
              <h2><PlusCircle size={22} /> Book an Appointment</h2>
              <p>Complete the form below to request a new appointment.</p>
            </div>
          </div>

          <form onSubmit={handleBooking} className="booking-form">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Choose a Doctor</label>
                <select
                  className="form-select"
                  name="doctor"
                  value={form.doctor}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.full_name || doctor.name}
                      {doctor.specialization
                        ? ` - ${doctor.specialization}`
                        : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Choose a Service</label>
                <select
                  className="form-select"
                  name="service"
                  value={form.service}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name || service.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Appointment Date</label>
                <input
                  type="date"
                  className="form-control"
                  name="appointment_date"
                  value={form.appointment_date}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString('en-CA')}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Appointment Time</label>
                <input
                  type="time"
                  className="form-control"
                  name="appointment_time"
                  value={form.appointment_time}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">Reason for Appointment</label>
                <textarea
                  className="form-control"
                  rows="4"
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Briefly describe why you need an appointment..."
                  required
                />
              </div>

              <div className="col-12">
                <button
                  type="submit"
                  className="booking-submit-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Book Appointment'}
                </button>
              </div>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default Dashboard