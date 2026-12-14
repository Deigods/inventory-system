import { useState, useEffect } from "react";
import api from "../services/api";
import { useParams } from "react-router-dom";

export default function ProviderDetail() {
    const [proveedor, setProveedor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { proveedorId } = useParams()

    useEffect(() => {
        async function cargarProducto() {
            try {
                const response = await api.get(`/providers/${proveedorId}`);
                setProveedor(response.data);
            } catch (error) {
                setError(
                    error.response?.data?.detail ||
                    "Error al obtener el proveedor"
                );
            } finally {
                setLoading(false);
            }
        }

        cargarProducto();
    });

    if (loading) return <p>Cargando datos del proveedor...</p>;
    if (error) return <p>{error}</p>;
    if (!proveedor) return <p>Proveedor no encontrado</p>;

    return (
        <div>
            <h1>Detalles del proveedor</h1>

            <p>Razón social: {proveedor.razon_social}</p>
            <p>RUT: {proveedor.rut}</p>
            <p>Email: {proveedor.email}</p>
            <p>Estado: {proveedor.activo ? "Activa" : "Inactiva"}</p>
        </div>
    );
}
