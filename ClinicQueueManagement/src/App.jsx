import { Navigate, Route, Routes } from "react-router-dom"
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard.jsx";
import MyClinic from "./pages/MyClinic.jsx";
import Users from "./pages/Users.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PatientHome from "./pages/patient/PatientHome.jsx";
import BookAppointment from "./pages/patient/BookAppointment.jsx";
import MyAppointments from "./pages/patient/MyAppointments.jsx";
import AppointmentDetail from "./pages/patient/AppointmentDetail.jsx";
import MyPrescriptions from "./pages/patient/MyPrescriptions.jsx";
import MyReports from "./pages/patient/MyReports.jsx";
import {useAuth } from "./context/AuthContext.jsx";
import QueueManagement from "./pages/receptionist/QueueManagement.jsx";
import TvDisplay from "./pages/receptionist/TvDisplay.jsx";
import DoctorQueue from "./pages/doctor/DoctorQueue.jsx";
import AddPrescription from "./pages/doctor/AddPrescription.jsx";
import AddReport from "./pages/doctor/AddReport.jsx";

const ADMIN_ROLES = ["admin"];
const PATIENT_ROLES = ["patient"];
const RECEPTIONIST_ROLES = ["receptionist"];
const DOCTOR_ROLES = ["doctor"];

function RoleIndex() {
  const { user } = useAuth();
  if (user?.role === "patient") return <PatientHome />;
  if (user?.role === "receptionist") return <QueueManagement />;
  if (user?.role === "doctor") return <DoctorQueue />;
  return <MyClinic />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute> }>
        <Route index element={<RoleIndex />} />
        <Route path="users" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><Users /></ProtectedRoute>} />
        <Route path="book-appointment" element={<ProtectedRoute allowedRoles={PATIENT_ROLES}><BookAppointment /></ProtectedRoute>} />
        <Route path="my-appointments" element={<ProtectedRoute allowedRoles={PATIENT_ROLES}><MyAppointments /></ProtectedRoute>} />
        <Route path="my-appointments/:id" element={<ProtectedRoute allowedRoles={PATIENT_ROLES}><AppointmentDetail /></ProtectedRoute>} />
        <Route path="my-prescriptions" element={<ProtectedRoute allowedRoles={PATIENT_ROLES}><MyPrescriptions /></ProtectedRoute>} />
        <Route path="my-reports" element={<ProtectedRoute allowedRoles={PATIENT_ROLES}><MyReports /></ProtectedRoute>} />
        <Route path="queue" element={<ProtectedRoute allowedRoles={RECEPTIONIST_ROLES}><QueueManagement /></ProtectedRoute>} />
        <Route path="tv-display" element={<ProtectedRoute allowedRoles={RECEPTIONIST_ROLES}><TvDisplay /></ProtectedRoute>} />
        <Route path="doctor/queue" element={<ProtectedRoute allowedRoles={DOCTOR_ROLES}><DoctorQueue /></ProtectedRoute>} />
        <Route path="doctor/add-prescription" element={<ProtectedRoute allowedRoles={DOCTOR_ROLES}><AddPrescription /></ProtectedRoute>} />
        <Route path="doctor/add-report" element={<ProtectedRoute allowedRoles={DOCTOR_ROLES}><AddReport /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App;