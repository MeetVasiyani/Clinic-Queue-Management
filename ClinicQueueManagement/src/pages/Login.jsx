import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
    const navigate = useNavigate();
    const { isAuthenticated, login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            await login(formData);
            navigate("/", { replace: true });
        } catch (apiError) {
            const message =
                apiError?.response?.data?.message ||
                "Login failed. Check your credentials and try again.";
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center py-4" style={{backgroundColor : "green"}}>
            <div className="card shadow-sm w-100" style={{ maxWidth: "460px" }}>
                <div className="card-body p-4">
                    <h1 className="h4 mb-1">Clinic Queue</h1>
                    <p className="text-muted mb-4">Sign in</p>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label htmlFor="email" className="form-label">
                                Email
                            </label>
                            <input id="email" name="email" type="email" className="form-control" value={formData.email} onChange={handleChange} required/>
                        </div>

                        <div className="mb-3">
                            <label htmlFor="password" className="form-label">Password</label>
                            <input id="password" name="password" type="password" className="form-control" value={formData.password} onChange={handleChange} required/>
                        </div>
                        <button type="submit" className="btn w-100" style={{backgroundColor : "green", color : "white"}} disabled={isLoading}>
                            {isLoading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}