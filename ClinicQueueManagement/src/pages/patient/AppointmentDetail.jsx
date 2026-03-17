import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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

export default function AppointmentDetail() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const response = await api.get(`/appointments/${id}`);
        setAppointment(response.data);
      } catch (err) {
        const message = err?.response?.data?.message || "Failed to fetch appointment details.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAppointment();
  }, [id]);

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

  if (!appointment) return null;

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center gap-3 mb-4">
        <Link to="/my-appointments" className="btn btn-outline-secondary btn-sm">← Back</Link>
        <h1 className="h3 mb-0">Appointment #{appointment.id}</h1>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <div className="card shadow-sm h-100">
            <div className="card-header bg-light">
              <h5 className="mb-0">Appointment Details</h5>
            </div>
            <div className="card-body">
              <p className="mb-2">
                <strong>Date:</strong> {new Date(appointment.appointmentDate).toLocaleDateString()}
              </p>
              <p className="mb-2"><strong>Time Slot:</strong> {appointment.timeSlot}</p>
              <p className="mb-2">
                <strong>Status: </strong>
                <span className={`badge ${STATUS_COLORS[appointment.status] || "bg-secondary"}`}>
                  {appointment.status}
                </span>
              </p>
              {appointment.queueEntry && (
                <>
                  <hr />
                  <h6 className="text-muted">Queue Info</h6>
                  <p className="mb-2">
                    <strong>Token Number: </strong>
                    <span className="badge bg-dark fs-6">#{appointment.queueEntry.tokenNumber}</span>
                  </p>
                  <p className="mb-0">
                    <strong>Queue Status: </strong>
                    <span className={`badge ${QUEUE_STATUS_COLORS[appointment.queueEntry.status] || "bg-secondary"}`}>
                      {appointment.queueEntry.status}
                    </span>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6 mb-3">
          <div className="card shadow-sm h-100">
            <div className="card-header bg-light">
              <h5 className="mb-0">Prescription</h5>
            </div>
            <div className="card-body">
              {appointment.prescription ? (
                <>
                  <p className="mb-2">
                    <strong>Doctor:</strong> {appointment.prescription.doctor?.name || "—"}
                  </p>
                  <p className="mb-2"><strong>Notes:</strong> {appointment.prescription.notes || "—"}</p>
                  {appointment.prescription.medicines?.length > 0 && (
                    <>
                      <h6 className="mt-3 mb-2">Medicines</h6>
                      <table className="table table-sm table-bordered mb-0">
                        <thead className="table-light">
                          <tr><th>Name</th><th>Dosage</th><th>Duration</th></tr>
                        </thead>
                        <tbody>
                          {appointment.prescription.medicines.map((med, idx) => (
                            <tr key={idx}>
                              <td>{med.name}</td>
                              <td>{med.dosage}</td>
                              <td>{med.duration}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  )}
                </>
              ) : (
                <p className="text-muted mb-0">No prescription available yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Report */}
        <div className="col-md-6 mb-3">
          <div className="card shadow-sm h-100">
            <div className="card-header bg-light">
              <h5 className="mb-0">Report</h5>
            </div>
            <div className="card-body">
              {appointment.report ? (
                <>
                  <p className="mb-2">
                    <strong>Doctor:</strong> {appointment.report.doctor?.name || "—"}
                  </p>
                  <p className="mb-2"><strong>Diagnosis:</strong> {appointment.report.diagnosis || "—"}</p>
                  <p className="mb-2"><strong>Test Recommended:</strong> {appointment.report.testRecommended || "—"}</p>
                  <p className="mb-0"><strong>Remarks:</strong> {appointment.report.remarks || "—"}</p>
                </>
              ) : (
                <p className="text-muted mb-0">No report available yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
