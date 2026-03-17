import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api.js";

const STATUS_COLORS = {
  queued: "bg-warning text-dark",
  scheduled: "bg-info text-dark",
  in_progress: "bg-primary",
  completed: "bg-success",
  cancelled: "bg-danger",
};

const QUEUE_STATUS_COLORS = {
  waiting: "bg-warning text-dark",
  in_progress: "bg-primary",
  done: "bg-success",
  skipped: "bg-secondary",
};

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/my");
        setAppointments(response.data);
      } catch (err) {
        const message = err?.response?.data?.message || "Failed to fetch appointments.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  if (isLoading) {
    return (
      <div className="container py-4">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">My Appointments</h1>
        <Link to="/book-appointment" className="btn btn-success">+ Book Appointment</Link>
      </div>

      {appointments.length === 0 ? (
        <div className="alert alert-info">
          No appointments found.{" "}
          <Link to="/book-appointment" className="alert-link">Book your first appointment</Link>.
        </div>
      ) : (
        <div className="row">
          {appointments.map((appt) => (
            <div className="col-md-6 col-lg-4 mb-3" key={appt.id}>
              <div className="card shadow-sm h-100">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h6 className="card-title mb-0">Appointment #{appt.id}</h6>
                    <span className={`badge ${STATUS_COLORS[appt.status] || "bg-secondary"}`}>
                      {appt.status}
                    </span>
                  </div>
                  <p className="text-muted small mb-1">
                    <strong>Date:</strong> {new Date(appt.appointmentDate).toLocaleDateString()}
                  </p>
                  <p className="text-muted small mb-1">
                    <strong>Time:</strong> {appt.timeSlot}
                  </p>
                  {appt.queueEntry && (
                    <>
                      <p className="text-muted small mb-1">
                        <strong>Token:</strong>{" "}
                        <span className="badge bg-dark">#{appt.queueEntry.tokenNumber}</span>
                      </p>
                      <p className="text-muted small mb-2">
                        <strong>Queue Status:</strong>{" "}
                        <span className={`badge ${QUEUE_STATUS_COLORS[appt.queueEntry.status] || "bg-secondary"}`}>
                          {appt.queueEntry.status}
                        </span>
                      </p>
                    </>
                  )}
                  <div className="mt-auto">
                    <Link to={`/my-appointments/${appt.id}`} className="btn btn-outline-success btn-sm">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
