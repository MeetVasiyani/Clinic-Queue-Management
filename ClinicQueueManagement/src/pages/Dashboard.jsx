import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../components/Navbar.jsx";
import api from "../services/api.js";

export default function Dashboard() {
  const { user } = useAuth();
  const [clinicInfo, setClinicInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    if (user.role === "patient") {
      setIsLoading(false);
      return;
    }

    const fetchClinicInfo = async () => {
      try {
        const response = await api.get("/admin/clinic");
        setClinicInfo(response.data);
      } catch (err) {
        console.error("Failed to fetch clinic info:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClinicInfo();
  }, [user]);

  return (
    <>
      <Navbar clinicInfo={clinicInfo} />
      <Outlet context={{ clinicInfo, isLoading }} />
    </>
  );
}