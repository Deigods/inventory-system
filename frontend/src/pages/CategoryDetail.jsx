import { useState, useEffect } from "react";
import api from "../services/api";
import { useParams } from "react-router-dom";

export default function CategoryDetail() {
    const [categoria, setCategoria] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { categoriaId } = useParams()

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
    });

    if (loading) return <p>Cargando categoría...</p>;
    if (error) return <p>{error}</p>;
    if (!categoria) return <p>Categoría no encontrada</p>;

    return (
        <div>
            <h1>Detalles de la categoría</h1>

            <p>ID: {categoria.categoria_id}</p>
            <p>Nombre: {categoria.categoria_producto}</p>
            <p>Estado: {categoria.activo ? "Activa" : "Inactiva"}</p>
        </div>
    );
}
