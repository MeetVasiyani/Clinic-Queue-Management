import { useEffect, useMemo, useState } from "react";
import api from "../../services/api.js";

const STATUS_LABELS = {
  waiting: "Waiting",
  in_progress: "In Progress",
  skipped: "Skipped",
  done: "Done",
};

const STATUS_BADGE_CLASS = {
  waiting: "warning",
  in_progress: "primary",
  skipped: "secondary",
  done: "success",
};

function normalizeStatus(status) {
  return typeof status === "string" ? status.replace(/-/g, "_") : status;
}

function toApiStatus(status) {
  return typeof status === "string" ? status.replace(/_/g, "-") : status;
}

function normalizeQueueItem(item) {
  return {
    ...item,
    status: normalizeStatus(item.status),
    appointment: item.appointment
      ? {
          ...item.appointment,
          status: normalizeStatus(item.appointment.status),
        }
      : item.appointment,
  };
}

function getTodayDateString() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

function getAllowedTransitions(status) {
  if (status === "waiting") return ["in_progress", "skipped"];
  if (status === "in_progress") return ["done"];
  return [];
}

export default function QueueManagement() {
  const [queueDate, setQueueDate] = useState(getTodayDateString());
  const [queueItems, setQueueItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const sortedQueue = useMemo(
    () => [...queueItems].sort((a, b) => a.tokenNumber - b.tokenNumber),
    [queueItems]
  );

  const fetchQueue = async (date) => {
    try {
      setIsLoading(true);
      setError("");
      const response = await api.get(`/queue?date=${date}`);
      setQueueItems(
        Array.isArray(response.data)
          ? response.data.map(normalizeQueueItem)
          : []
      );
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to fetch queue.";
      setError(message);
      setQueueItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue(queueDate);
  }, [queueDate]);

  const handleStatusUpdate = async (itemId, nextStatus) => {
    try {
      setUpdatingId(itemId);
      setError("");
      await api.patch(`/queue/${itemId}`, { status: toApiStatus(nextStatus) });
      setQueueItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                status: nextStatus,
                appointment: item.appointment
                  ? { ...item.appointment, status: nextStatus }
                  : item.appointment,
              }
            : item
        )
      );
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to update queue status.";
      setError(message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h1 className="h3 mb-0">Queue Management</h1>
        <div className="d-flex align-items-center gap-2">
          <label htmlFor="queueDate" className="form-label mb-0 fw-semibold">
            Date
          </label>
          <input
            id="queueDate"
            type="date"
            className="form-control"
            value={queueDate}
            onChange={(event) => setQueueDate(event.target.value)}
            style={{ minWidth: "170px" }}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : sortedQueue.length === 0 ? (
        <div className="alert alert-info" role="alert">
          No queue entries found for this date.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Phone</th>
                <th>Time Slot</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedQueue.map((item) => {
                const allowedTransitions = getAllowedTransitions(item.status);
                const patientName = item.appointment?.patient?.name || "-";
                const patientPhone = item.appointment?.patient?.phone || "-";
                const timeSlot = item.appointment?.timeSlot || "-";

                return (
                  <tr key={item.id}>
                    <td className="fw-semibold">#{item.tokenNumber}</td>
                    <td>{patientName}</td>
                    <td>{patientPhone}</td>
                    <td>{timeSlot}</td>
                    <td>
                      <span className={`badge bg-${STATUS_BADGE_CLASS[item.status] || "dark"}`}>
                        {STATUS_LABELS[item.status] || item.status}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2 flex-wrap">
                        {allowedTransitions.length === 0 ? (
                          <span className="text-muted small">No actions</span>
                        ) : (
                          allowedTransitions.map((nextStatus) => (
                            <button key={nextStatus} type="button" className="btn btn-sm btn-outline-success" disabled={updatingId === item.id} onClick={() => handleStatusUpdate(item.id, nextStatus)}>
                              {updatingId === item.id
                                ? "Updating..."
                                : `Mark ${STATUS_LABELS[nextStatus]}`}
                            </button>
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
