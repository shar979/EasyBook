
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  Check,
  Clock,
  LogOut,
  RefreshCw,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react'
import './DoctorDashboard.css'

const API_URL = 'http://127.0.0.1:8000/api'

function DoctorDashboard() {
  const navigate = useNavigate()
  const token = localStorage.getItem('authToken')

  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadAppointments = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/appointments/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })

      const data = await response.json()

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('authToken')
        navigate('/login')
        return
      }

      if (!response.ok) {
        throw new Error(data.detail || 'Could not load appointments.')
      }

      setAppointments(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Something went wrong while loading appointments.')
    } finally {
      setLoading(false)
    }
  }, [navigate, token])

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    loadAppointments()
  }, [token, navigate, loadAppointments])

  const updateAppointmentStatus = async (appointmentId, status) => {
    setActionId(appointmentId)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}/appointments/${appointmentId}/status/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      )

      const data = await response.json()

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('authToken')
        navigate('/login')
        return
      }

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || 'Could not update this appointment.',
        )
      }

      setSuccess(`Appointment successfully ${status.toLowerCase()}.`)
      await loadAppointments()
    } catch (err) {
      setError(err.message || 'Could not update appointment.')
    } finally {
      setActionId(null)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('authToken')
    navigate('/login')
  }

  const getPatientName = (patient) => {
    if (patient && typeof patient === 'object') {
      return (
        patient.full_name ||
        patient.name ||
        `${patient.user?.first_name || ''} ${patient.user?.last_name || ''}`.trim() ||
        `Patient #${patient.id}`
      )
    }

    return `Patient #${patient}`
  }

  const pendingCount = appointments.filter(
    (appointment) => appointment.status === 'Pending',
  ).length

  const approvedCount = appointments.filter(
    (appointment) => appointment.status === 'Approved',
  ).length

  const getStatusClass = (status) => {
    return status?.toLowerCase() || 'pending'
  }

  return (
    <div className="doctor-dashboard-page">
      <nav className="doctor-navbar">
        <div className="doctor-navbar-inner">
          <div className="doctor-brand">
            <Stethoscope size={25} />
            <span>EasyBook</span>
            <small>Doctor Portal</small>
          </div>

          <button className="doctor-logout-btn" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </nav>

      <main className="doctor-dashboard-main">
        <section className="doctor-welcome">
          <div>
            <p className="doctor-eyebrow">DOCTOR PORTAL</p>
            <h1>
  Welcome, {localStorage.getItem("authUsername") || "Doctor"}!
</h1>
            <p>Manage your patient appointments from here.</p>
          </div>

          <button
            className="doctor-refresh-btn"
            onClick={loadAppointments}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </section>

        {error && <div className="doctor-alert doctor-error">{error}</div>}
        {success && <div className="doctor-alert doctor-success">{success}</div>}

        <section className="doctor-stats">
          <div className="doctor-stat-card">
            <CalendarDays size={25} />
            <div>
              <h2>{appointments.length}</h2>
              <p>Total appointments</p>
            </div>
          </div>

          <div className="doctor-stat-card pending-stat">
            <Clock size={25} />
            <div>
              <h2>{pendingCount}</h2>
              <p>Pending requests</p>
            </div>
          </div>

          <div className="doctor-stat-card approved-stat">
            <Check size={25} />
            <div>
              <h2>{approvedCount}</h2>
              <p>Approved appointments</p>
            </div>
          </div>
        </section>

        <section className="doctor-appointments-card">
          <div className="doctor-section-heading">
            <div>
              <h2>My Appointments</h2>
              <p>Review and manage appointments assigned to you.</p>
            </div>
          </div>

          {loading ? (
            <div className="doctor-empty-state">Loading appointments...</div>
          ) : appointments.length === 0 ? (
            <div className="doctor-empty-state">
              <CalendarDays size={42} />
              <h3>No appointments yet</h3>
              <p>Appointments assigned to you will appear here.</p>
            </div>
          ) : (
            <div className="doctor-table-wrapper">
              <table className="doctor-appointments-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Service ID</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>
                        <div className="doctor-patient-cell">
                          <UserRound size={17} />
                          {getPatientName(appointment.patient)}
                        </div>
                      </td>

                      <td>
                        {typeof appointment.service === 'object'
                          ? appointment.service?.name || appointment.service?.id
                          : appointment.service}
                      </td>

                      <td>{appointment.appointment_date}</td>
                      <td>{appointment.appointment_time}</td>
                      <td>{appointment.reason || 'Not provided'}</td>

                      <td>
                        <span
                          className={`doctor-status ${getStatusClass(appointment.status)}`}
                        >
                          {appointment.status}
                        </span>
                      </td>

                     
<td>
  {appointment.status === 'Pending' && (
    <div className="doctor-action-buttons">
      <button
        className="doctor-approve-btn"
        onClick={() =>
          updateAppointmentStatus(appointment.id, 'Approved')
        }
        disabled={actionId === appointment.id}
      >
        <Check size={16} />
        Approve
      </button>

      <button
        className="doctor-reject-btn"
        onClick={() =>
          updateAppointmentStatus(appointment.id, 'Cancelled')
        }
        disabled={actionId === appointment.id}
      >
        <X size={16} />
        Cancel
      </button>
    </div>
  )}

  {appointment.status === 'Approved' && (
    <div className="doctor-action-buttons">
      <button
        className="doctor-approve-btn"
        onClick={() =>
          updateAppointmentStatus(appointment.id, 'Completed')
        }
        disabled={actionId === appointment.id}
      >
        <Check size={16} />
        Mark Completed
      </button>

      <button
        className="doctor-reject-btn"
        onClick={() =>
          updateAppointmentStatus(appointment.id, 'Cancelled')
        }
        disabled={actionId === appointment.id}
      >
        <X size={16} />
        Cancel
      </button>
    </div>
  )}

  {(appointment.status === 'Completed' ||
    appointment.status === 'Cancelled') && (
    <span className="doctor-no-action">No actions</span>
  )}
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default DoctorDashboard