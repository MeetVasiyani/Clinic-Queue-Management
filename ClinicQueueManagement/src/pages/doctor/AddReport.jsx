import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../../services/api.js";

export default function AddReport() {
  const location = useLocation();
  const preselected = location.state;

  const [queue, setQueue] = useState([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(
    preselected?.appointmentId ? String(preselected.appointmentId) : ""
  );
  const [diagnosis, setDiagnosis] = useState("");
  const [testRecommended, setTestRecommended] = useState("");
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const response = await api.get("/doctor/queue");
        setQueue(Array.isArray(response.data) ? response.data : []);
      } catch {
        setQueue([]);
      }
    };
    fetchQueue();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!selectedAppointmentId) {
      setError("Please select an appointment.");
      return;
    }
    if (!diagnosis.trim()) {
      setError("Diagnosis is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post(`/reports/${selectedAppointmentId}`, {
        diagnosis,
        testRecommended,
        remarks,
      });
      setSuccessMsg("Report added successfully!");
      setDiagnosis("");
      setTestRecommended("");
      setRemarks("");
    } catch (err) {
        const data = err?.response?.data;
        const raw =
          (typeof data === "string" ? data : null) ||
          data?.message ||
          data?.error ||
          (Array.isArray(data?.errors) ? data.errors.map((e) => e.message ?? e).join(", ") : null) ||
          "Failed to add report.";
        const msg =
          typeof raw === "string" && raw.toLowerCase().includes("duplicate")
            ? "A report already exists for this appointment."
            : raw;
        setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sortedQueue = [...queue].sort((a, b) => a.tokenNumber - b.tokenNumber);

  return (
    <div className="container py-4" style={{ maxWidth: 600 }}>
      <h1 className="h3 mb-4">Add Report</h1>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label fw-semibold">Select Appointment</label>
          {sortedQueue.length > 0 ? (
            <select className="form-select" value={selectedAppointmentId} onChange={(e) => setSelectedAppointmentId(e.target.value)} required>
              <option value="">— Select a patient —</option>
              {sortedQueue.map((item) => (
                <option key={item.appointmentId} value={String(item.appointmentId)}>
                  Token #{item.tokenNumber} — {item.patientName} (Appointment ID: {item.appointmentId})
                </option>
              ))}
            </select>
          ) : (
            <input type="number" className="form-control" placeholder="Appointment ID" value={selectedAppointmentId} onChange={(e) => setSelectedAppointmentId(e.target.value)} required/>
          )}
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">
            Diagnosis <span className="text-danger">*</span>
          </label>
          <input type="text" className="form-control" placeholder="e.g. Viral Fever" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required/>
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">Test Recommended</label>
          <input type="text" className="form-control" placeholder="e.g. Blood Test" value={testRecommended} onChange={(e) => setTestRecommended(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="form-label fw-semibold">Remarks</label>
          <textarea className="form-control" rows={3} placeholder="e.g. Rest for 3 days" value={remarks} onChange={(e) => setRemarks(e.target.value)}/>
        </div>

        <button type="submit" className="btn btn-success" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Report"}
        </button>
      </form>
    </div>
  );
}
