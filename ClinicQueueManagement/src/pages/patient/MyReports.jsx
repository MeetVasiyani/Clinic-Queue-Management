import { useEffect, useState } from "react";
import api from "../../services/api.js";

const APPT_STATUS_COLORS = {
  queued: "bg-warning text-dark",
  scheduled: "bg-info text-dark",
  in_progress: "bg-primary",
  completed: "bg-success",
  cancelled: "bg-danger",
};

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await api.get("/reports/my");
        setReports(response.data);
      } catch (err) {
        const message = err?.response?.data?.message || "Failed to fetch reports.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReports();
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
      <h1 className="h3 mb-4">My Reports</h1>

      {reports.length === 0 ? (
        <div className="alert alert-info">No reports found.</div>
      ) : (
        <div className="row">
          {reports.map((rpt) => (
            <div className="col-md-6 mb-4" key={rpt.id}>
              <div className="card shadow-sm">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">Report #{rpt.id}</span>
                  <span className="text-muted small">{new Date(rpt.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="card-body">
                  <p className="mb-2"><strong>Doctor:</strong> {rpt.doctor?.name || "—"}</p>
                  <p className="mb-2">
                    <strong>Appointment Date:</strong>{" "}
                    {rpt.appointment ? new Date(rpt.appointment.appointmentDate).toLocaleDateString() : "—"}
                  </p>
                  <p className="mb-2"><strong>Time Slot:</strong> {rpt.appointment?.timeSlot || "—"}</p>
                  <p className="mb-2">
                    <strong>Appointment Status:</strong>{" "}
                    {rpt.appointment?.status ? (
                      <span className={`badge ${APPT_STATUS_COLORS[rpt.appointment.status] || "bg-secondary"}`}>
                        {rpt.appointment.status}
                      </span>
                    ) : "—"}
                  </p>
                  <hr />
                  <p className="mb-2"><strong>Diagnosis:</strong> {rpt.diagnosis || "—"}</p>
                  <p className="mb-2"><strong>Test Recommended:</strong> {rpt.testRecommended || "—"}</p>
                  <p className="mb-0"><strong>Remarks:</strong> {rpt.remarks || "—"}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
