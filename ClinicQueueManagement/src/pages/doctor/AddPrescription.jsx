import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../../services/api.js";

const emptyMedicine = { name: "", dosage: "", duration: "" };

export default function AddPrescription() {
  const location = useLocation();
  const preselected = location.state;

  const [queue, setQueue] = useState([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(
    preselected?.appointmentId ? String(preselected.appointmentId) : ""
  );
  const [medicines, setMedicines] = useState([{ ...emptyMedicine }]);
  const [notes, setNotes] = useState("");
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

  const handleMedicineChange = (idx, field, value) => {
    setMedicines((prev) =>
      prev.map((med, i) => (i === idx ? { ...med, [field]: value } : med))
    );
  };

  const addMedicine = () => setMedicines((prev) => [...prev, { ...emptyMedicine }]);

  const removeMedicine = (idx) =>
    setMedicines((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!selectedAppointmentId) {
      setError("Please select an appointment.");
      return;
    }
    const filledMeds = medicines.filter((m) => m.name.trim());
    if (filledMeds.length === 0) {
      setError("Add at least one medicine with a name.");
      return;
    }
    const incomplete = filledMeds.some((m) => !m.dosage.trim() || !m.duration.trim());
    if (incomplete) {
      setError("Please fill in Dosage and Duration for all medicines.");
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post(`/prescriptions/${selectedAppointmentId}`, {
        medicines: filledMeds,
        notes,
      });
      setSuccessMsg("Prescription added successfully!");
      setMedicines([{ ...emptyMedicine }]);
      setNotes("");
    } catch (err) {
      const data = err?.response?.data;
      const msg =
        (typeof data === "string" ? data : null) ||
        data?.message ||
        data?.error ||
        (Array.isArray(data?.errors) ? data.errors.map((e) => e.message ?? e).join(", ") : null) ||
        "Failed to add prescription.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sortedQueue = [...queue].sort((a, b) => a.tokenNumber - b.tokenNumber);

  return (
    <div className="container py-4" style={{ maxWidth: 700 }}>
      <h1 className="h3 mb-4">Add Prescription</h1>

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
          <label className="form-label fw-semibold">Medicines</label>
          {medicines.map((med, idx) => (
            <div className="card mb-2" key={idx}>
              <div className="card-body py-2">
                <div className="row g-2 align-items-center">
                  <div className="col-md-4">
                    <input type="text" className="form-control" placeholder="Name" value={med.name} onChange={(e) => handleMedicineChange(idx, "name", e.target.value)}
                    />
                  </div>
                  <div className="col-md-3">
                    <input type="text" className="form-control" placeholder="Dosage" value={med.dosage} onChange={(e) => handleMedicineChange(idx, "dosage", e.target.value)}
                    />
                  </div>
                  <div className="col-md-3">
                    <input type="text" className="form-control" placeholder="Duration" value={med.duration} onChange={(e) => handleMedicineChange(idx, "duration", e.target.value)}
                    />
                  </div>
                  <div className="col-md-2 text-end">
                    {medicines.length > 1 && (
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeMedicine(idx)}>
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <button type="button" className="btn btn-sm btn-outline-secondary mt-1" onClick={addMedicine}>
            + Add Medicine
          </button>
        </div>

        <div className="mb-4">
          <label className="form-label fw-semibold">Notes</label>
          <textarea className="form-control" rows={3} placeholder="e.g. After food" value={notes} onChange={(e) => setNotes(e.target.value)}/>
        </div>

        <button type="submit" className="btn btn-success" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Prescription"}
        </button>
      </form>
    </div>
  );
}
