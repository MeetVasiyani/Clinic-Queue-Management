import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api.js";

const STATUS_BADGE = {
  waiting: "warning",
  in_progress: "primary",
  done: "success",
  skipped: "secondary",
};

function normalizeStatus(s) {
  return typeof s === "string" ? s.replace(/-/g, "_") : s;
}

export default function DoctorQueue() {
  const [queue, setQueue] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const response = await api.get("/doctor/queue");
        setQueue(
          Array.isArray(response.data)
            ? response.data.map((item) => ({ ...item, status: normalizeStatus(item.status) }))
            : []
        );
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to fetch queue.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchQueue();
  }, []);

  const sorted = useMemo(
    () => [...queue].sort((a, b) => a.tokenNumber - b.tokenNumber),
    [queue]
  );

  if (isLoading) {
    return (
      <div className="container py-4">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="h3 mb-4">Today's Queue</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {sorted.length === 0 && !error ? (
        <div className="alert alert-info">No patients in today's queue.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-success">
              <tr>
                <th>Token</th>
                <th>Patient Name</th>
                <th>Appointment ID</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((item) => (
                <tr key={item.id}>
                  <td className="fw-bold">#{item.tokenNumber}</td>
                  <td>{item.patientName}</td>
                  <td>{item.appointmentId}</td>
                  <td>
                    <span className={`badge bg-${STATUS_BADGE[item.status] || "secondary"}`}>
                      {item.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() =>
                          navigate("/doctor/add-prescription", {
                            state: {
                              appointmentId: item.appointmentId,
                              patientName: item.patientName,
                              tokenNumber: item.tokenNumber,
                            },
                          })
                        }
                      >
                        Add Prescription
                      </button>
                      <button
                        className="btn btn-sm btn-outline-success"
                        onClick={() =>
                          navigate("/doctor/add-report", {
                            state: {
                              appointmentId: item.appointmentId,
                              patientName: item.patientName,
                              tokenNumber: item.tokenNumber,
                            },
                          })
                        }
                      >
                        Add Report
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
