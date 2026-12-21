import { useState } from "react";
import api from "../services/api";
import "../styles/Login.css"

export default function Login({ onLoginSuccess }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        const formData = new URLSearchParams();
        formData.append("username", email);
        formData.append("password", password);

        try {
            const response = await api.post("/auth/token", formData);
            localStorage.setItem("access_token", response.data.access_token);
            onLoginSuccess();
        } catch (error) {
            const mensaje =
                error.response?.data?.detail ||
                "Correo o contraseña incorrectos";
            setError(mensaje);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="loginPage">
            <div className="loginCard">
                <div className="loginBrand">
                    <span className="loginLogo">▦</span>
                    <h1>StockManager</h1>
                </div>

                <div className="loginHeader">
                    <h2>Bienvenido</h2>
                    <p>Ingresa tus credenciales para acceder al sistema.</p>
                </div>

                <form className="loginForm" onSubmit={handleSubmit}>
                    <div className="formGroup">
                        <label htmlFor="email">Correo electrónico</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="ejemplo@correo.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    </div>

                    <div className="formGroup">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Ingresa tu contraseña"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                        />
                    </div>

                    {error && (
                        <p className="loginError">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="loginButton"
                        disabled={loading}
                    >
                        {loading ? "Iniciando sesión..." : "Iniciar sesión"}
                    </button>
                </form>

                <p className="loginFooter">
                    Inventory System · Gestión de inventario
                </p>
            </div>
        </div>
    );
}
