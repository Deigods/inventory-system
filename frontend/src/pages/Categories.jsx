import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useNavigate } from "react-router-dom";

export default function CategoryList() {
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [category, setCategory] = useState([]);
    const navigate = useNavigate()

    useEffect(() => {
        async function cargarDatos() {
            setError("");
            setLoading(true);
            try {
                const response = await api.get("/category/");
                setCategory(response.data);
            } catch {
                setError("Error al cargar las categorías");
            } finally {
                setLoading(false);
            }
        }
        cargarDatos();
    }, []);

    async function buttonPatch(id_categoria, activo) {
        setActionError("");
        setUpdatingId(id_categoria);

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
        } catch (err) {
            console.log(err.response?.data);
            setActionError("No se pudo modificar el estado de la categoría");
        } finally {
            setUpdatingId(null);
        }
    }

    return (
        <>
            <h1 className="title">Categorías registradas</h1>

            {loading ? (
                <p>Cargando categorías...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : category.length === 0 ? (
                <p>No hay categorías registradas</p>
            ) : (
                <>
                    {actionError && <p style={{ color: "red" }}>{actionError}</p>}

                    <Table columnas={["ID", "Categoria", "Estado", "Acciones"]}>
                        {category.map((categoria) => {
                            const estaActualizando = updatingId === categoria.categoria_id;

                            return (
                                <tr key={categoria.categoria_id}>
                                    <td>{categoria.categoria_id}</td>
                                    <td>{categoria.categoria_producto}</td>
                                    <td>
                                        <button
                                            type="button"
                                            disabled={estaActualizando}
                                            onClick={() =>
                                                buttonPatch(categoria.categoria_id, categoria.activo)
                                            }
                                        >
                                            {estaActualizando
                                                ? "Guardando..."
                                                : categoria.activo
                                                ? "Desactivar"
                                                : "Activar"}
                                        </button>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/categories/${categoria.categoria_id}/edit`)}
                                        >
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/categories/${categoria.categoria_id}/detail`)}
                                        >
                                            Detalle
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </Table>
                    <button
                        type="button"
                        onClick={() => navigate("/categories/create")}
                    >
                        Crear categoría
                    </button>
                </>
            )}
        </>
    );
}