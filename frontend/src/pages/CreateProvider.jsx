import { useState } from "react";
import api from "../services/api";
import ProviderForm from "../components/ProviderForm";

export default function CreateProvider() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const registrarProveedor = async (datos) => {
        setError("")
        setSuccess("")
        setLoading(true)

        try {
            const response = await api.post("/providers/", datos);
            setSuccess("Proveedor registrado correctamente.");
            console.log(response)

        } catch (error) {
            const mensajeBackend = error?.response?.data?.detail;
        setError(
            typeof mensajeBackend === "string"
            ? mensajeBackend
            : "Error al crear el proveedor",)

        } finally {
            setLoading(false);
        }
    }
    return(
        <ProviderForm
            onSubmit = {registrarProveedor}
            error = {error}
            loading = {loading}
            success = {success}
        />
    )
}