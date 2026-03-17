import { useEffect, useState } from "react";
import api from "../../services/api.js";

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const response = await api.get("/prescriptions/my");
        setPrescriptions(response.data);
      } catch (err) {
        const message = err?.response?.data?.message || "Failed to fetch prescriptions.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrescriptions();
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
      <h1 className="h3 mb-4">My Prescriptions</h1>

      {prescriptions.length === 0 ? (
        <div className="alert alert-info">No prescriptions found.</div>
      ) : (
        <div className="row">
          {prescriptions.map((rx) => (
            <div className="col-md-6 mb-4" key={rx.id}>
              <div className="card shadow-sm">
                <div className="card-header bg-light d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">Prescription #{rx.id}</span>
                  <span className="text-muted small">{new Date(rx.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="card-body">
                  <p className="mb-2"><strong>Doctor:</strong> {rx.doctor?.name || "—"}</p>
                  <p className="mb-2">
                    <strong>Appointment Date:</strong>{" "}
                    {rx.appointment ? new Date(rx.appointment.appointmentDate).toLocaleDateString() : "—"}
                  </p>
                  <p className="mb-2"><strong>Time Slot:</strong> {rx.appointment?.timeSlot || "—"}</p>
                  <p className="mb-2"><strong>Notes:</strong> {rx.notes || "—"}</p>
                  {rx.medicines?.length > 0 && (
                    <>
                      <h6 className="mt-3 mb-2">Medicines</h6>
                      <table className="table table-sm table-bordered mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Name</th>
                            <th>Dosage</th>
                            <th>Duration</th>
                            </tr>
                        </thead>
                        <tbody>
                          {rx.medicines.map((med, idx) => (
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
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
