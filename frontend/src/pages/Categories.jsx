import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function CategoryList() {
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [category, setCategory] = useState([])

    useEffect(() => {
        async function cargarDatos() {
            setError("")
            setLoading(true)
            try {
                const response = await api.get("/category/")
                setCategory(response.data)
                setSuccess(true)
            } catch {
                const mensaje = "Error al cargar las categorías"
                setError(mensaje)
            } finally {
                setLoading(false)
            }
        }
        cargarDatos()
    }, []);

    async function buttonPatch(id_categoria, activo) {
    try {
        const response = await api.patch(
            `/category/${id_categoria}/status/`,
            { activo: !activo }
        );

        setCategory((categoriasActuales) =>
            categoriasActuales.map((categoria) =>
                categoria.categoria_id === id_categoria
                    ? { ...categoria, activo: response.data.activo }
                    : categoria
            )
        );

    } catch (error) {
        console.log(error.response?.data);
        setError("No se pudo modificar el estado de la categoría");
    }
}

    return (
        <>
            <h1 className = "title">Categorías registradas</h1>
            {loading ? (
                <p>Cargando categorías...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : category.length === 0 ? (
                <p>No hay categorías registradas</p>
            ) : (
                <Table columnas = {["ID", "Categoria", "Estado"]}>
                    {category.map((categoria) => (
                        <tr key = {categoria.categoria_id}>
                            <td>{categoria.categoria_id}</td>
                            <td>{categoria.categoria_producto}</td>
                            <td>
                                <button onClick={() => buttonPatch(categoria.categoria_id, categoria.activo)}>
                                    {categoria.activo ? "Desactivar" : "Activar"}
                                </button>
                            </td>
                        </tr>
                    ))}
                
                </Table>
            )}
        </>
    )
}