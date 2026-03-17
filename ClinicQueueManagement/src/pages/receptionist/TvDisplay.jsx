import { useEffect, useState } from "react";
import api from "../../services/api.js";

export default function TvDisplay() {
  const today = new Date().toISOString().split("T")[0];
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    const fetch = () =>
      api.get(`/queue?date=${today}`).then((res) => {
        setPatients(Array.isArray(res.data) ? res.data : []);
      });
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container py-4">
      <div className="card shadow-sm">
        <div className="card-header bg-success text-white text-center py-3">
          <h4 className="mb-0">{new Date().toDateString()}</h4>
        </div>
        <div className="card-body p-0">
          {patients.length === 0 ? (
            <p className="text-center text-muted py-4 mb-0">No patients for today.</p>
          ) : (
            <table className="table table-striped align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th className="ps-3">Token</th>
                  <th>Patient Name</th>
                  <th>Time Slot</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((item) => (
                  <tr key={item.id}>
                    <td className="ps-3">#{item.tokenNumber}</td>
                    <td>{item.appointment.patient.name}</td>
                    <td>{item.appointment.timeSlot}</td>
                    <td className="text-capitalize">{item.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
