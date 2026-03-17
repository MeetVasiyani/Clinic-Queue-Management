import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ clinicInfo }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const isPatient = user?.role === "patient";
  const isReceptionist = user?.role === "receptionist";
  const isDoctor = user?.role === "doctor";

  return (
    <nav className="navbar navbar-expand-lg" style={{ backgroundColor: "#28a745" }}>
      <div className="container-fluid">
        <div className="d-flex align-items-center gap-3">
          <span className="navbar-brand mb-0 h1 text-white">Clinic Queue</span>
          {clinicInfo && (
            <div className="text-white">
              <p className="mb-0 small d-inline">{clinicInfo.name}</p>
            </div>
          )}
          <span className="badge bg-white text-dark ms-2">{user.role.toUpperCase()}</span>
          </div>
        <div className="d-flex gap-3 align-items-center">
          {isPatient ? (
            <>
              <Link to="/" className="text-white text-decoration-none fw-semibold">Dashboard</Link>
              <Link to="/book-appointment" className="text-white text-decoration-none fw-semibold">Book Appointment</Link>
              <Link to="/my-appointments" className="text-white text-decoration-none fw-semibold">My Appointments</Link>
              <Link to="/my-prescriptions" className="text-white text-decoration-none fw-semibold">My Prescriptions</Link>
              <Link to="/my-reports" className="text-white text-decoration-none fw-semibold">My Reports</Link>
            </>
          ) : isDoctor ? (
            <>
              <Link to="/doctor/queue" className="text-white text-decoration-none fw-semibold">Today's Queue</Link>
              <Link to="/doctor/add-prescription" className="text-white text-decoration-none fw-semibold">Add Prescription</Link>
              <Link to="/doctor/add-report" className="text-white text-decoration-none fw-semibold">Add Report</Link>
            </>
          ) : isReceptionist ? (
            <>
              <Link to="/queue" className="text-white text-decoration-none fw-semibold">Queue(manage)</Link>
              <Link to="/tv-display" className="text-white text-decoration-none fw-semibold">TV display</Link>
            </>
          ) : (
            <>
              <Link to="/" className="text-white text-decoration-none fw-semibold">My Clinic</Link>
              <Link to="/users" className="text-white text-decoration-none fw-semibold">Users</Link>
            </>
          )}
          <button type="button" className="btn btn-sm btn-outline-light" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}
