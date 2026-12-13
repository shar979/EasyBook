
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Stethoscope,
  Users,
  UserRound,
  CalendarDays,
  ClipboardList,
  LogOut,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import "./AdminDashboard.css";

const API_URL = "http://127.0.0.1:8000/api";

const emptyDoctorForm = {
  full_name: "",
  specialization: "",
  email: "",
  phone: "",
  services: [],
  is_available: true,
};

const emptyServiceForm = {
  name: "",
  description: "",
  price: "",
  duration: "",
  is_active: true,
};


function AdminDashboard() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // DOCTOR FORM STATES
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState(emptyDoctorForm);
  const [savingDoctor, setSavingDoctor] = useState(false);

  // SERVICE FORM STATES
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [savingService, setSavingService] = useState(false);
const [selectedServiceDoctors, setSelectedServiceDoctors] = useState([]);

  const token = localStorage.getItem("authToken");
  const username = localStorage.getItem("authUsername");

  const getHeaders = () => ({
    Authorization: `Token ${token}`,
    "Content-Type": "application/json",
  });

  // FETCH DASHBOARD DATA
  const fetchData = useCallback(async () => {
    if (!token || localStorage.getItem("userRole") !== "admin") {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = getHeaders();

      const [
        patientResponse,
        doctorResponse,
        serviceResponse,
        appointmentResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/patients/`, { headers }),
        fetch(`${API_URL}/admin/doctors/`, { headers }),
        fetch(`${API_URL}/admin/services/`, { headers }),
        fetch(`${API_URL}/appointments/`, { headers }),
      ]);

      const responses = [
        patientResponse,
        doctorResponse,
        serviceResponse,
        appointmentResponse,
      ];

      if (responses.some((response) => response.status === 401)) {
        ["authToken", "authUsername", "userRole"].forEach((key) =>
          localStorage.removeItem(key)
        );
        navigate("/login");
        return;
      }

      if (responses.some((response) => response.status === 403)) {
        throw new Error(
          "You do not have permission to access this information."
        );
      }

      if (responses.some((response) => !response.ok)) {
        throw new Error("Unable to load dashboard information.");
      }

      const [patientData, doctorData, serviceData, appointmentData] =
        await Promise.all(responses.map((response) => response.json()));

      setPatients(patientData);
      setDoctors(doctorData);
      setServices(serviceData);
      setAppointments(appointmentData);

    } catch (err) {
      setError(err.message || "Something went wrong while loading data.");
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // LOGOUT
  const handleLogout = () => {
    ["authToken", "authUsername", "userRole"].forEach((key) =>
      localStorage.removeItem(key)
    );
    navigate("/login");
  };

  // DOCTOR MANAGEMENT
  const openAddDoctorForm = () => {
    setEditingDoctor(null);
    setDoctorForm(emptyDoctorForm);
    setShowDoctorForm(true);
  };

 const openEditDoctorForm = (doctor) => {
  console.log("Edit button clicked:", doctor);

  setEditingDoctor(doctor);

  setDoctorForm({
    full_name: doctor.full_name || "",
    specialization: doctor.specialization || "",
    email: doctor.email || "",
    phone: doctor.phone || "",
    services: doctor.services || [],
    is_available: doctor.is_available,
  });

  setShowDoctorForm(true);
};

  const handleDoctorChange = (e) => {
    const { name, value, checked, type } = e.target;

    setDoctorForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handles selecting services when adding or editing a doctor
const handleDoctorServicesChange = (e) => {
  const selectedServices = Array.from(
    e.target.selectedOptions,
    (option) => Number(option.value)
  );

  setDoctorForm((previous) => ({
    ...previous,
    services: selectedServices,
  }));
};

// Handles typing in the Clinic Services form
const handleServiceChange = (e) => {
  const { name, value, checked, type } = e.target;

  setServiceForm((previous) => ({
    ...previous,
    [name]: type === "checkbox" ? checked : value,
  }));
};

  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    setSavingDoctor(true);
    setError("");

    const url = editingDoctor
      ? `${API_URL}/admin/doctors/${editingDoctor.id}/`
      : `${API_URL}/admin/doctors/`;

    try {
      const response = await fetch(url, {
        method: editingDoctor ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(doctorForm),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Object.entries(data)
          .map(([field, messages]) =>
            `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
          )
          .join(" | ");

        throw new Error(message || "Unable to save doctor.");
      }

      setShowDoctorForm(false);
      setEditingDoctor(null);
      setDoctorForm(emptyDoctorForm);

      await fetchData();

    } catch (err) {
      setError(err.message || "Unable to save doctor.");
    } finally {
      setSavingDoctor(false);
    }
  };

  const handleDeleteDoctor = async (doctor) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete Dr. ${doctor.full_name}?`
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/doctors/${doctor.id}/`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to delete doctor. The doctor may have existing appointments."
        );
      }

      await fetchData();

    } catch (err) {
      setError(err.message || "Unable to delete doctor.");
    }
  };

  // SERVICE MANAGEMENT
  const openAddServiceForm = () => {
    setEditingService(null);
    setServiceForm(emptyServiceForm);
    setShowServiceForm(true);
  };




const openEditServiceForm = (service) => {
  setEditingService(service);

  setServiceForm({
    name: service.name || "",
    description: service.description || "",
    price: service.price || "",
    duration: service.duration || "",
    is_active: service.is_active,
  });

  setShowServiceForm(true);
};
  const handleServiceSubmit = async (e) => {
    e.preventDefault();

    setSavingService(true);
    setError("");

    const url = editingService
      ? `${API_URL}/admin/services/${editingService.id}/`
      : `${API_URL}/admin/services/`;

    try {
      const response = await fetch(url, {
        method: editingService ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          ...serviceForm,
          price: Number(serviceForm.price),
          duration: Number(serviceForm.duration),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const message = Object.entries(data)
          .map(([field, messages]) =>
            `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
          )
          .join(" | ");

        throw new Error(message || "Unable to save service.");
      }

      setShowServiceForm(false);
      setEditingService(null);
      setServiceForm(emptyServiceForm);

      await fetchData();

    } catch (err) {
      setError(err.message || "Unable to save service.");
    } finally {
      setSavingService(false);
    }
  };

  const toggleServiceStatus = async (service) => {
    const action = service.is_active ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${service.name}?`
      )
    ) {
      return;
    }

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/services/${service.id}/`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({
            is_active: !service.is_active,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update service status.");
      }

      await fetchData();

    } catch (err) {
      setError(err.message || "Unable to update service.");
    }
  };

// APPOINTMENT MANAGEMENT
const handleAppointmentStatus = async (appointment, newStatus) => {
  const confirmed = window.confirm(
    `Are you sure you want to change this appointment to ${newStatus}?`
  );

  if (!confirmed) return;

  setError("");

  try {
    const response = await fetch(
      `${API_URL}/appointments/${appointment.id}/status/`,
      {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({
          status: newStatus,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.status?.[0] ||
        data.detail ||
        "Unable to update appointment status."
      );
    }

    await fetchData();

  } catch (err) {
    setError(err.message || "Unable to update appointment.");
  }
};
  
  // DASHBOARD STATISTICS
  const stats = [
    {
      title: "Total Patients",
      value: patients.length,
      icon: <Users />,
    },
    {
      title: "Total Doctors",
      value: doctors.length,
      icon: <Stethoscope />,
    },
    {
      title: "Appointments",
      value: appointments.length,
      icon: <CalendarDays />,
    },
    {
      title: "Services",
      value: services.length,
      icon: <ClipboardList />,
    },
  ];

  return (
    <div className="admin-page">

      <nav className="admin-navbar">
        <div className="admin-brand">
          <Stethoscope size={28} />
          <span>EasyBook Admin</span>
        </div>

        <button className="admin-logout" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </nav>

      <main className="admin-main">

        <div className="admin-welcome">
          <div>
            <h1>Welcome, {username || "Admin"}!</h1>
            <p>Manage your clinic from one place.</p>
          </div>

          <button
            className="admin-refresh"
            onClick={fetchData}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            Loading dashboard information...
          </div>
        ) : (
          <>

            {/* DASHBOARD STATISTICS */}
            <section className="admin-stats">
              {stats.map((stat) => (
                <div className="admin-stat-card" key={stat.title}>
                  <div className="admin-stat-icon">
                    {stat.icon}
                  </div>

                  <div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>
                </div>
              ))}
            </section>

            {/* PATIENT MANAGEMENT */}
            <section className="admin-section">
              <div className="admin-section-heading">
                <h2>
                  <UserRound size={21} />
                  Patient Management
                </h2>
                <span>{patients.length} patients</span>
              </div>

              <div className="table-responsive">
                <table className="table admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Phone</th>
                    </tr>
                  </thead>

                  <tbody>
                    {patients.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="admin-empty">
                          No patients registered yet.
                        </td>
                      </tr>
                    ) : (
                      patients.map((patient) => (
                        <tr key={patient.id}>
                          <td>
                            {patient.first_name} {patient.last_name}
                          </td>
                          <td>{patient.username}</td>
                          <td>{patient.email || "Not provided"}</td>
                          <td>{patient.phone}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* DOCTOR MANAGEMENT */}
            <section className="admin-section">

              <div className="admin-section-heading">
                <h2>
                  <Stethoscope size={21} />
                  Doctor Management
                </h2>

                <div className="d-flex align-items-center gap-3">
                  <span>{doctors.length} doctors</span>

                  <button
                    className="btn btn-success btn-sm"
                    onClick={openAddDoctorForm}
                  >
                    <Plus size={16} />
                    Add Doctor
                  </button>
                </div>
              </div>

              {showDoctorForm && (
                <div className="card shadow-sm p-4 mb-4">

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4>
                      {editingDoctor ? "Edit Doctor" : "Add New Doctor"}
                    </h4>

                    <button
                      type="button"
                      className="btn btn-light"
                      onClick={() => setShowDoctorForm(false)}
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <form onSubmit={handleDoctorSubmit}>

                    <div className="row g-3">

                      <div className="col-md-6">
                        <label className="form-label">Doctor's Full Name</label>
                        <input
                          type="text"
                          name="full_name"
                          className="form-control"
                          value={doctorForm.full_name}
                          onChange={handleDoctorChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Specialization</label>
                        <input
                          type="text"
                          name="specialization"
                          className="form-control"
                          value={doctorForm.specialization}
                          onChange={handleDoctorChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Email</label>
                        <input
                          type="email"
                          name="email"
                          className="form-control"
                          value={doctorForm.email}
                          onChange={handleDoctorChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Phone</label>
                        <input
                          type="text"
                          name="phone"
                          className="form-control"
                          value={doctorForm.phone}
                          onChange={handleDoctorChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Clinic Services</label>

                        <select
                          multiple
                          className="form-select"
                          value={doctorForm.services.map(String)}
                          onChange={handleDoctorServicesChange}
                          size="4"
                        >
                          {services.map((service) => (
                            <option
                              key={service.id}
                              value={service.id}
                            >
                              {service.name}
                            </option>
                          ))}
                        </select>

                        <small className="text-muted">
                          Hold Ctrl (Windows) to select multiple services.
                        </small>
                      </div>

                      <div className="col-md-6 d-flex align-items-center">
                        <div className="form-check mt-3">
                          <input
                            type="checkbox"
                            name="is_available"
                            className="form-check-input"
                            id="doctorAvailable"
                            checked={doctorForm.is_available}
                            onChange={handleDoctorChange}
                          />

                          <label
                            className="form-check-label"
                            htmlFor="doctorAvailable"
                          >
                            Doctor is available
                          </label>
                        </div>
                      </div>

                    </div>

                    <div className="d-flex gap-2 mt-4">
                      <button
                        type="submit"
                        className="btn btn-success"
                        disabled={savingDoctor}
                      >
                        {savingDoctor
                          ? "Saving..."
                          : editingDoctor
                          ? "Update Doctor"
                          : "Save Doctor"}
                      </button>

                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowDoctorForm(false)}
                      >
                        Cancel
                      </button>
                    </div>

                  </form>
                </div>
              )}

              <div className="table-responsive">
                <table className="table admin-table">

                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Specialization</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Availability</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {doctors.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No doctors registered yet.
                        </td>
                      </tr>
                    ) : (
                      doctors.map((doctor) => (
                        <tr key={doctor.id}>
                          <td>{doctor.full_name}</td>
                          <td>{doctor.specialization}</td>
                          <td>{doctor.email || "Not provided"}</td>
                          <td>{doctor.phone || "Not provided"}</td>

                          <td>
                            <span className={
                              doctor.is_available
                                ? "admin-status available"
                                : "admin-status unavailable"
                            }>
                              {doctor.is_available
                                ? "Available"
                                : "Unavailable"}
                            </span>
                          </td>

                          <td>
                            <div className="d-flex gap-2">

                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => openEditDoctorForm(doctor)}
                                title="Edit doctor"
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDeleteDoctor(doctor)}
                                title="Delete doctor"
                              >
                                <Trash2 size={15} />
                              </button>

                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>

                </table>
              </div>
            </section>

            {/* APPOINTMENT MANAGEMENT */}
            <section className="admin-section">
              <div className="admin-section-heading">
                <h2>
                  <CalendarDays size={21} />
                  Appointment Management
                </h2>
                <span>{appointments.length} appointments</span>
              </div>

              <div className="table-responsive">
                <table className="table admin-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="admin-empty">
                          No appointments available.
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appointment) => (
                        <tr key={appointment.id}>
                          <td>{appointment.patient_name || `Patient #${appointment.patient}`}</td>
                          <td>{appointment.doctor_name || `Doctor #${appointment.doctor}`}</td>
                          <td>{appointment.service_name || `Service #${appointment.service}`}</td>
                          <td>{appointment.appointment_date}</td>
                          <td>{appointment.appointment_time}</td>
                          <td>
                            <span className={`admin-status ${appointment.status?.toLowerCase()}`}>
                              {appointment.status}
                            </span>
                          </td>
                          <td>
  <div className="d-flex flex-wrap gap-2">
    {appointment.status === "Pending" && (
      <>
        <button
          className="btn btn-sm btn-success"
          onClick={() =>
            handleAppointmentStatus(appointment, "Approved")
          }
        >
          Approve
        </button>

        <button
          className="btn btn-sm btn-outline-danger"
          onClick={() =>
            handleAppointmentStatus(appointment, "Cancelled")
          }
        >
          Cancel
        </button>
      </>
    )}

    {appointment.status === "Approved" && (
      <>
        <button
          className="btn btn-sm btn-primary"
          onClick={() =>
            handleAppointmentStatus(appointment, "Completed")
          }
        >
          Mark Completed
        </button>

        <button
          className="btn btn-sm btn-outline-danger"
          onClick={() =>
            handleAppointmentStatus(appointment, "Cancelled")
          }
        >
          Cancel
        </button>
      </>
    )}

    {(appointment.status === "Completed" ||
      appointment.status === "Cancelled") && "—"}
  </div>
</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* SERVICE MANAGEMENT */}
            <section className="admin-section">

              <div className="admin-section-heading">
                <h2>
                  <ClipboardList size={21} />
                  Clinic Services
                </h2>

                <div className="d-flex align-items-center gap-3">
                  <span>{services.length} services</span>

                  <button
                    className="btn btn-success btn-sm"
                    onClick={openAddServiceForm}
                  >
                    <Plus size={16} />
                    Add Service
                  </button>
                </div>
              </div>

              {showServiceForm && (
                <div className="card shadow-sm p-4 mb-4">

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4>
                      {editingService ? "Edit Service" : "Add New Service"}
                    </h4>

                    <button
                      type="button"
                      className="btn btn-light"
                      onClick={() => setShowServiceForm(false)}
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <form onSubmit={handleServiceSubmit}>

                    <div className="row g-3">

                      <div className="col-md-6">
                        <label className="form-label">Service Name</label>
                        <input
                          type="text"
                          name="name"
                          className="form-control"
                          value={serviceForm.name}
                          onChange={handleServiceChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Price (KSh)</label>
                        <input
                          type="number"
                          name="price"
                          className="form-control"
                          value={serviceForm.price}
                          onChange={handleServiceChange}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Duration (minutes)</label>
                        <input
                          type="number"
                          name="duration"
                          className="form-control"
                          value={serviceForm.duration}
                          onChange={handleServiceChange}
                          min="1"
                          step="1"
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Description</label>
                        <textarea
                          name="description"
                          className="form-control"
                          value={serviceForm.description}
                          onChange={handleServiceChange}
                          rows="2"
                        />
                      </div>

                      <div className="col-12">
                        <div className="form-check">
                          <input
                            type="checkbox"
                            name="is_active"
                            id="serviceActive"
                            className="form-check-input"
                            checked={serviceForm.is_active}
                            onChange={handleServiceChange}
                          />

                          <label
                            className="form-check-label"
                            htmlFor="serviceActive"
                          >
                            Service is active
                          </label>
                        </div>
                      </div>

                    </div>

                    <div className="d-flex gap-2 mt-4">
                      <button
                        type="submit"
                        className="btn btn-success"
                        disabled={savingService}
                      >
                        {savingService
                          ? "Saving..."
                          : editingService
                          ? "Update Service"
                          : "Save Service"}
                      </button>

                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowServiceForm(false)}
                      >
                        Cancel
                      </button>
                    </div>

                  </form>
                </div>
              )}

              <div className="table-responsive">
                <table className="table admin-table">

                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Description</th>
                      <th>Price</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {services.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-empty">
                          No services available.
                        </td>
                      </tr>
                    ) : (
                      services.map((service) => (
                        <tr key={service.id}>
                          <td>{service.name}</td>
                          <td>{service.description || "No description"}</td>
                          <td>KSh {service.price}</td>
                          <td>{service.duration} minutes</td>

                          <td>
                            <span className={
                              service.is_active
                                ? "admin-status available"
                                : "admin-status unavailable"
                            }>
                              {service.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td>
                            <div className="d-flex gap-2">

                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => openEditServiceForm(service)}
                                title="Edit service"
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                className="btn btn-sm btn-outline-warning"
                                onClick={() => toggleServiceStatus(service)}
                              >
                                {service.is_active ? "Deactivate" : "Activate"}
                              </button>

                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>

                </table>
              </div>
            </section>

          </>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;
