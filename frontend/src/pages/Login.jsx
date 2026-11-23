import { useState } from "react";
import api from "../services/api";

export default function Login({ onLoginSuccess }) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        
        const formData = new URLSearchParams();
        formData.append("username", email);
        formData.append("password", password);
    
        try {
            const response = await api.post("/auth/token", formData);
            localStorage.setItem("access_token", response.data.access_token);
            onLoginSuccess()
            console.log(response.data)
        } catch (error) {
            console.error(error.response?.data || error.message)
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

                <button type="submit">
                    Iniciar sesión
                </button>

            </form>
        </div>
    );
}