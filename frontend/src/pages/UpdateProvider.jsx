import { useState, useEffect } from "react";
import api from "../services/api";
import ProviderForm from "../components/ProviderForm";
import { useParams, useNavigate } from "react-router-dom";

export default function UpdateProvider() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const [cargandoProveedor, setCargandoProveedor] = useState(true);
    const [proveedor, setProveedor] = useState(null)
    
    const { proveedorId } = useParams()
    const navigate = useNavigate("")

    useEffect(() => {
        async function cargarDatos() {
            try {
                const response = await api.get(`/providers/${proveedorId}`);
                setProveedor(response.data);
            } catch (error) {
                setError(error.response?.data?.detail || "Error al obtener el proveedor");
            } finally {
                setCargandoProveedor(false);
            }
        }

        cargarDatos();
    }, [proveedorId]);

    const modificarProveedor = async (datos) => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.put(`/providers/${proveedorId}/`, datos);
            setSuccess("¡Proveedor modificado correctamente!");
            return true;
        } catch (error) {
            const detail = error.response?.data?.detail;
            const mensaje = Array.isArray(detail)
                ? detail.map((item) => item.msg).join(", ")
                : detail || "No se pudo modificar el proveedor";

            setError(mensaje);
            return false;
        } finally {
            setLoading(false);
        }
    };

    if (cargandoProveedor) {
            return <p>Cargando proveedor...</p>;
        }
    
    if (!proveedor) {
        return <p>{error || "No se pudo cargar el proveedor"}</p>;
    }
    
    return (
        <ProviderForm
            key={proveedor.proveedor_id}
            onSubmit={modificarProveedor}
            onCancel={() => navigate("/providers")}
            error={error}
            loading={loading}
            success={success}
            datosIniciales={proveedor}
            modo="actualizar"
        />
    );
}