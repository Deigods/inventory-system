import { useState } from "react";
import api from "../services/api";

export default function Login({ onLoginSuccess }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true)
        
        const formData = new URLSearchParams();
        formData.append("username", email);
        formData.append("password", password);
    
        try {
            const response = await api.post("/auth/token", formData);
            localStorage.setItem("access_token", response.data.access_token);
            onLoginSuccess()
        } catch (error) {
            const mensaje = error.response?.data?.detail || "Correo o contraseña incorrectos";
            setError(mensaje)
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1>Inventory System</h1>
            <h2>Iniciar sesión</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="email"
                    placeholder="Correo electrónico"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />

                <input
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />

                {error && <p style={{ color: "red" }}>{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Iniciando sesión..." : "Iniciar sesión"}
                </button>

            </form>
        </div>
    );
}