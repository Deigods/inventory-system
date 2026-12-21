import { useState, useEffect } from "react";
import api from "../services/api";
import { useNavigate, useParams } from "react-router-dom";

export default function CategoryDetail() {
    const [categoria, setCategoria] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { categoriaId } = useParams()
    const navigate = useNavigate();

    useEffect(() => {
        async function cargarCategoria() {
            try {
                const response = await api.get(`/category/${categoriaId}`);
                setCategoria(response.data);
            } catch (error) {
                setError(
                    error.response?.data?.detail ||
                    "Error al obtener la categoría"
                );
            } finally {
                setLoading(false);
            }
        }

        cargarCategoria();
    }, [categoriaId]);

    if (loading) return <p>Cargando categoría...</p>;
    if (error) return <p>{error}</p>;
    if (!categoria) return <p>Categoría no encontrada</p>;

    return (
        <div className="detailPage">
            <div className="detailPageHeader">
                <div>
                    <h1 className="title">Detalles de la categoría</h1>
                    <p className="formDescription">
                        Información de la categoría registrada.
                    </p>
                </div>

                <span className={`statusBadge ${categoria.activo ? "status-activo" : "status-inactivo"}`}>
                    {categoria.activo ? "Activa" : "Inactiva"}
                </span>
            </div>

            <section className="entrySummary">
                <div className="entrySummaryHeader">
                    <div>
                        <h2>{categoria.categoria_producto}</h2>
                        <p>Información general de la categoría.</p>
                    </div>
                </div>

                <div className="detailInfoGrid">
                    <div className="detailInfoItem">
                        <span>ID</span>
                        <strong>{categoria.categoria_id}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Nombre</span>
                        <strong>{categoria.categoria_producto}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Estado</span>
                        <strong>{categoria.activo ? "Activa" : "Inactiva"}</strong>
                    </div>
                </div>

                <div className="detailFooter">
                    <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => navigate("/categories")}
                    >
                        Volver a categorías
                    </button>
                </div>
            </section>
        </div>
    );
}
