import { useState, useEffect } from "react";
import api from "../services/api";
import { useNavigate, useParams } from "react-router-dom";

export default function ProviderDetail() {
    const [proveedor, setProveedor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { proveedorId } = useParams()
    const navigate = useNavigate();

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
    }, [proveedorId]);

    if (loading) return <p>Cargando datos del proveedor...</p>;
    if (error) return <p>{error}</p>;
    if (!proveedor) return <p>Proveedor no encontrado</p>;

    return (
        <div className="detailPage">
            <div className="detailPageHeader">
                <div>
                    <h1 className="title">Detalles del proveedor</h1>
                    <p className="formDescription">
                        Información general del proveedor registrado.
                    </p>
                </div>

                <span className={`statusBadge ${proveedor.activo ? "status-activo" : "status-inactivo"}`}>
                    {proveedor.activo ? "Activo" : "Inactivo"}
                </span>
            </div>

            <section className="entrySummary">
                <div className="entrySummaryHeader">
                    <div>
                        <h2>{proveedor.razon_social}</h2>
                        <p>Información del proveedor</p>
                    </div>
                </div>

                <div className="detailInfoGrid">
                    <div className="detailInfoItem">
                        <span>Razón social</span>
                        <strong>{proveedor.razon_social}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>RUT</span>
                        <strong>{proveedor.rut}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Correo electrónico</span>
                        <strong>{proveedor.email || "Sin correo registrado"}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Estado</span>
                        <strong>{proveedor.activo ? "Activo" : "Inactivo"}</strong>
                    </div>
                </div>

                <div className="detailFooter">
                    <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => navigate("/providers")}
                    >
                        Volver a proveedores
                    </button>
                </div>
            </section>
        </div>
    );
}
