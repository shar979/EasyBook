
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
  UserRound,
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
  payment_method: 'mpesa',
  phone_number: '',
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
  const { name, value } = event.target

  setForm((previous) => {
    const updatedForm = {
      ...previous,
      [name]: value,
    }

    if (name === 'doctor' && value) {
      const selectedDoctor = doctors.find(
        (doctor) => String(doctor.id) === String(value)
      )

      const doctorOffersService = selectedDoctor?.services?.some(
        (serviceId) => String(serviceId) === String(previous.service)
      )

      if (previous.service && !doctorOffersService) {
        updatedForm.service = ''
      }
    }

    if (name === 'service' && value) {
      const selectedService = String(value)

      const selectedDoctor = doctors.find(
        (doctor) => String(doctor.id) === String(previous.doctor)
      )

      const doctorOffersService = selectedDoctor?.services?.some(
        (serviceId) => String(serviceId) === selectedService
      )

      if (previous.doctor && !doctorOffersService) {
        updatedForm.doctor = ''
      }
    }

    return updatedForm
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
        payment_method: 'mpesa',
        phone_number: '',
      })

      await loadDashboard()
    } catch (err) {
      setError(err.message || 'Unable to book your appointment.')
    } finally {
      setSubmitting(false)
    }
  }
function handleChooseService(serviceId) {
  setForm((previous) => ({
    ...previous,
    service: String(serviceId),
  }))

  document.getElementById('booking-section')?.scrollIntoView({
    behavior: 'smooth',
  })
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

<section className="dashboard-section services-section">
  <div className="dashboard-section-heading">
    <div>
      <span className="dashboard-eyebrow">OUR HEALTHCARE</span>
      <h2>Available Medical Services</h2>
      <p>Explore our treatments, prices and qualified specialists.</p>
    </div>
  </div>

  {services.filter((service) => service.is_active !== false).length === 0 ? (
    <p className="dashboard-message">
      No medical services are currently available.
    </p>
  ) : (
    <div className="row g-4">
      {services
        .filter((service) => service.is_active !== false)
        .map((service) => {
          const serviceDoctors = doctors.filter((doctor) =>
            doctor.is_available !== false &&
            doctor.services?.some(
              (serviceId) => String(serviceId) === String(service.id)
            )
          )

          return (
            <div className="col-md-6 col-xl-4" key={service.id}>
              <div className="service-card h-100">

                <div className="service-card-top">
                  <div className="service-icon">
                    <Stethoscope size={25} />
                  </div>
                  <span className="service-available">
                    Available
                  </span>
                </div>

                <h3>{service.name}</h3>

                <p className="service-description">
                  {service.description || 'Quality healthcare service provided by our medical team.'}
                </p>

                <div className="service-details">
                  <div>
                    <span>Service Price</span>
                    <strong>
                      KSh {Number(service.price).toLocaleString('en-KE')}
                    </strong>
                  </div>

                  <div>
                    <span>Duration</span>
                    <strong>
                      <Clock size={15} />
                      {service.duration} min
                    </strong>
                  </div>
                </div>

                <div className="service-specialists">
                  <h5>
                    <UserRound size={18} />
                    Available Specialists
                  </h5>

                  {serviceDoctors.length === 0 ? (
                    <p className="no-specialists">
                      No available specialists assigned yet.
                    </p>
                  ) : (
                    serviceDoctors.map((doctor) => (
                      <div className="service-doctor" key={doctor.id}>
                        <div className="doctor-avatar">
                          <UserRound size={19} />
                        </div>

                        <div>
                          <strong>{doctor.full_name}</strong>
                          <small>{doctor.specialization}</small>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  className="service-book-btn"
                  onClick={() => handleChooseService(service.id)}
                >
                  Book This Service
                  <PlusCircle size={17} />
                </button>

              </div>
            </div>
          )
        })}
    </div>
  )}
</section>

       <section id="booking-section" className="dashboard-section booking-section">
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
                  {doctors
  .filter((doctor) => {
    if (doctor.is_available === false) return false

    if (!form.service) return true

    return doctor.services?.some(
      (serviceId) => String(serviceId) === String(form.service)
    )
  })
  .map((doctor) => (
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
                 {services
  .filter((service) => {
    if (service.is_active === false) return false

    if (!form.doctor) return true

    const selectedDoctor = doctors.find(
      (doctor) => String(doctor.id) === String(form.doctor)
    )

    return selectedDoctor?.services?.some(
      (serviceId) => String(serviceId) === String(service.id)
    )
  })
  .map((service) => (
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
  <label className="form-label">Choose Payment Method</label>

  <select
    className="form-select"
    name="payment_method"
    value={form.payment_method}
    onChange={handleChange}
    required
  >
    <option value="mpesa">M-Pesa</option>
    <option value="pay_at_clinic">Pay at Clinic</option>
  </select>
</div>

{form.payment_method === 'mpesa' && (
  <div className="col-12">
    <label className="form-label">M-Pesa Phone Number</label>

    <input
      type="tel"
      className="form-control"
      name="phone_number"
      value={form.phone_number}
      onChange={handleChange}
      placeholder="e.g. 0712345678"
      pattern="^(07|01)[0-9]{8}$"
      title="Enter a valid Kenyan mobile number, e.g. 0712345678"
      required
    />

    <small className="text-muted">
      Enter the Safaricom number you want to use for payment.
    </small>
  </div>
)}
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