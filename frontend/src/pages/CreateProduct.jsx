import { useState } from "react";
import api from "../services/api";
import ProductForm from "../components/ProductForm";

export default function CreateProduct( ) {
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState("")

    const crearProducto = async (datos)  => {
        setError("")
        setSuccess("")
        setLoading(true)

        try {
            const response = await api.post("/products/", datos)
            setSuccess("¡Producto creado correctamente!")
            console.log(response)
            return true

        } catch (error) {
            const detail = error.response?.data?.detail;
            const mensaje = Array.isArray(detail)
                ? detail.map((item) => item.msg).join(", ")
                : detail || "No se pudo crear el producto";

            setError(mensaje);
            return false

        } finally {
            setLoading(false);
        }
    }
    return (
        <ProductForm
            onSubmit = {crearProducto}
            error = {error}
            loading = {loading}
            success = {success}
        />
    )
}