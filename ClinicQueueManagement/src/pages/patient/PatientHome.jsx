import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function PatientHome() {
  const { user } = useAuth();

  return (
    <div className="container py-4">
      <h1 className="h3 mb-1">Dashboard</h1>
      <p className="text-muted mb-4">Welcome back, {user?.name || "Patient"}!</p>

      <div className="row g-3">
        <div className="col-sm-6 col-lg-3">
          <div className="card shadow-sm h-100 border-0" style={{ borderLeft: "4px solid #28a745" }}>
            <div className="card-body d-flex flex-column justify-content-between">
              <h6 className="card-title text-muted small">Book Appointment</h6>
              <p className="mb-3 text-muted small">Schedule a new appointment at your clinic.</p>
              <Link to="/book-appointment" className="btn btn-success btn-sm">Book Now</Link>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="card shadow-sm h-100 border-0">
            <div className="card-body d-flex flex-column justify-content-between">
              <h6 className="card-title text-muted small">My Appointments</h6>
              <p className="mb-3 text-muted small">View all your appointments and queue tokens.</p>
              <Link to="/my-appointments" className="btn btn-outline-success btn-sm">View Appointments</Link>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="card shadow-sm h-100 border-0">
            <div className="card-body d-flex flex-column justify-content-between">
              <h6 className="card-title text-muted small">My Prescriptions</h6>
              <p className="mb-3 text-muted small">Access prescriptions issued by your doctor.</p>
              <Link to="/my-prescriptions" className="btn btn-outline-success btn-sm">View Prescriptions</Link>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-lg-3">
          <div className="card shadow-sm h-100 border-0">
            <div className="card-body d-flex flex-column justify-content-between">
              <h6 className="card-title text-muted small">My Reports</h6>
              <p className="mb-3 text-muted small">View medical reports and diagnoses.</p>
              <Link to="/my-reports" className="btn btn-outline-success btn-sm">View Reports</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
