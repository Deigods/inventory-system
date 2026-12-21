import { useState, useEffect } from "react";
import CategoryForm from "../components/CategoryForm";
import api from "../services/api";
import { useParams, useNavigate } from "react-router-dom";

export default function UpdateCategory() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [cargandoCategoria, setCargandoCategoria] = useState(true);
    const [success, setSuccess] = useState("");
    const [categoria, setCategoria] = useState("")
    const { categoriaId  } = useParams();
    const navigate = useNavigate()
    
    useEffect(() => {
        if (!categoriaId ) return;
        async function cargarDatos() {
            try {
                const response = await api.get(`/category/${categoriaId }`);
                setCategoria(response.data);
            } catch (error) {
                setError(error.response?.data?.detail || "Error al obtener la categoría");
            } finally {
                setCargandoCategoria(false);
            }
        }
        cargarDatos();
    }, [categoriaId]);

    const modificarCategoria = async (datos) => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.put(`/category/${categoriaId }`, datos);
            setSuccess("Categoría modificada correctamente!");
            console.log(response.data)
            return true
        } catch {
            const mensaje = "Error al modificar la categoría";
            setError(mensaje);
            return false
        } finally {
            setLoading(false);
        }
    }

    if (cargandoCategoria) {
        return <p>Cargando categoría...</p>;
    }

    return (
        <div>
            {categoria && (
                <CategoryForm
                    onSubmit={modificarCategoria}
                    onCancel={() => navigate("/categories")}
                    error={error}
                    loading={loading}
                    success={success}
                    datosIniciales={categoria}
                    modo="actualizar"
                />
            )}
        </div>
    )
}
