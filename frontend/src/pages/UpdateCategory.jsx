import { useState, useEffect } from "react";
import CategoryForm from "../components/CategoryForm";
import api from "../services/api";

export default function UpdateCategory() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [cargandoCategoria, setCargandoCategoria] = useState(false);
    const [success, setSuccess] = useState("");
    const [categoria, setCategoria] = useState("")
    const [categoriaId, setCategoriaId] = useState("")
    const [cargarCategorias, setCargaCategoria] = useState([])

    const handleSubmit = async (e) => {
        e.preventDefault();
    }

    useEffect(() => {
        async function cargarCategorias() {
            try {
                const response = await api.get("/category/");
                setCargaCategoria(response.data);
            } catch (error) {
                console.error("Error al cargar categorías:", error);
            }
        }
        cargarCategorias();
    }, []);
    
    useEffect(() => {
        if (!categoriaId) return;
        async function cargarDatos() {
            try {
                const response = await api.get(`/category/${categoriaId}`);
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
            const response = await api.put(`/category/${categoriaId}`, datos);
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
            <div onSubmit={handleSubmit}>
                <label htmlFor="categoria_select">Categoría</label>
                <select
                    required
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                >
                    <option value="">Selecciona una categoría</option>
                    {cargarCategorias.map((item) => (
                        <option key={item.categoria_id} value={item.categoria_id}>
                            {item.categoria_producto} - ID ({item.categoria_id})
                        </option>
                    ))}
                </select>
            </div>
            
            {categoria && (
                <CategoryForm
                    onSubmit={modificarCategoria}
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
