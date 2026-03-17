import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

export default function MyClinic() {
  const { user } = useAuth();
  const [clinicInfo, setClinicInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClinicInfo = async () => {
      try {
        setIsLoading(true);
        const response = await api.get("/admin/clinic");
        setClinicInfo(response.data);
      } catch (err) {
        const message = err?.response?.data?.message || "Failed to fetch clinic information.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchClinicInfo();
    }
  }, [user]);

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
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="h3 mb-4">My Clinic</h1>

      {clinicInfo && (
        <div className="row">
          <div className="col-md-6 col-lg-6 mb-3">
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h6 className="card-title text-muted small">Clinic Name</h6>
                <p className="h5 mb-4">{clinicInfo.name}</p>
                <h6 className="card-title text-muted small">Clinic Code</h6>
                <p className="h5 mb-4">{clinicInfo.code}</p>
                <h6 className="card-title text-muted small">No. of Users</h6>
                <p className="h5 mb-4">{clinicInfo.userCount}</p>
                <h6 className="card-title text-muted small">No. of Appointments</h6>
                <p className="h5 mb-4">{clinicInfo.appointmentCount}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
