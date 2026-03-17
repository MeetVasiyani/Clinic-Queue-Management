import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api.js";

export default function BookAppointment() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ appointmentDate: "", timeSlot: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(null);
    try {
      setIsSubmitting(true);
      const response = await api.post("/appointments", formData);
      setSuccess(response.data);
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to book appointment.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  if (success) {
    return (
      <div className="container py-4">
        <h1 className="h3 mb-4">Book Appointment</h1>
        <div className="alert alert-success">
          <h5 className="alert-heading">Appointment Booked Successfully!</h5>
          <hr />
          <p className="mb-1"><strong>Date:</strong> {new Date(success.appointmentDate).toLocaleDateString()}</p>
          <p className="mb-1"><strong>Time Slot:</strong> {success.timeSlot}</p>
          <p className="mb-1"><strong>Status:</strong> <span className="badge bg-success">{success.status}</span></p>
          {success.queueEntry && (
            <p className="mb-0">
              <strong>Queue Token: </strong>
              <span className="badge bg-dark fs-6">#{success.queueEntry.tokenNumber}</span>
            </p>
          )}
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-success" onClick={() => navigate("/my-appointments")}>
            View My Appointments
          </button>
          <button
            className="btn btn-outline-secondary"
            onClick={() => { setSuccess(null); setFormData({ appointmentDate: "", timeSlot: "" }); }}
          >
            Book Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="h3 mb-4">Book Appointment</h1>
      <div className="row">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              {error && <div className="alert alert-danger">{error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="appointmentDate" className="form-label">Appointment Date</label>
                  <input type="date" className="form-control" id="appointmentDate" name="appointmentDate" value={formData.appointmentDate} onChange={handleInputChange} min={today} required/>
                </div>
                <div className="mb-4">
                  <label htmlFor="timeSlot" className="form-label">Time Slot</label>
                  <select className="form-select" id="timeSlot" name="timeSlot" value={formData.timeSlot} onChange={handleInputChange} required>
                    <option value="">-- Select a time slot --</option>
                    <option value="09:00-09:15">09:00 - 09:15</option>
                    <option value="09:15-09:30">09:15 - 09:30</option>
                    <option value="09:30-09:45">09:30 - 09:45</option>
                    <option value="09:45-10:00">09:45 - 10:00</option>
                    <option value="10:00-10:15">10:00 - 10:15</option>
                    <option value="10:15-10:30">10:15 - 10:30</option>
                    <option value="10:30-10:45">10:30 - 10:45</option>
                    <option value="10:45-11:00">10:45 - 11:00</option>
                    <option value="11:00-11:15">11:00 - 11:15</option>
                    <option value="11:15-11:30">11:15 - 11:30</option>
                    <option value="11:30-11:45">11:30 - 11:45</option>
                    <option value="11:45-12:00">11:45 - 12:00</option>
                    <option value="14:00-14:15">14:00 - 14:15</option>
                    <option value="14:15-14:30">14:15 - 14:30</option>
                    <option value="14:30-14:45">14:30 - 14:45</option>
                    <option value="14:45-15:00">14:45 - 15:00</option>
                    <option value="15:00-15:15">15:00 - 15:15</option>
                    <option value="15:15-15:30">15:15 - 15:30</option>
                    <option value="15:30-15:45">15:30 - 15:45</option>
                    <option value="15:45-16:00">15:45 - 16:00</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-success w-100" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                      Booking...
                    </>
                  ) : "Book Appointment"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
