import { useState } from "react";
import CategoryForm from "../components/CategoryForm";
import api from "../services/api";

export default function CreateCategory() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const crearCategoria = async (datos) => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.post("/category/", datos);
            setSuccess("Categoría creada correctamente!");
            console.log(response.data)
        } catch {
            const mensaje = "Error al crear la categoría";
            setError(mensaje);
        } finally {
            setLoading(false);
        }
    }
    return (
        <CategoryForm
            onSubmit = {crearCategoria}
            error = {error}
            loading = {loading}
            success = {success}
        />
    )
}
