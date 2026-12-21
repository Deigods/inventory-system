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
        <div className="listPage">
            <div className="listPageHeader">
                <div>
                    <h1 className="title">Categorías registradas</h1>
                    <p className="formDescription">
                        Administra las categorías del inventario.
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => navigate("/categories/create")}
                >
                    Crear categoría
                </button>
            </div>

            {actionError && <p className="listError">{actionError}</p>}

            {loading ? (
                <p className="listMessage">Cargando categorías...</p>
            ) : error ? (
                <p className="listError">{error}</p>
            ) : category.length === 0 ? (
                <div className="emptyList">
                    No hay categorías registradas.
                </div>
            ) : (
                <section className="entrySummary">
                    <div className="entrySummaryHeader">
                        <div>
                            <h2>Categorías disponibles</h2>
                            <p>Listado general de categorías.</p>
                        </div>

                        <span className="entryCount">
                            {category.length} categorías
                        </span>
                    </div>

                    <Table columnas={["ID", "Categoría", "Estado", "Acciones"]}>
                        {category.map((categoria) => {
                            const estaActualizando =
                                updatingId === categoria.categoria_id;

                            return (
                                <tr key={categoria.categoria_id}>
                                    <td>{categoria.categoria_id}</td>
                                    <td>{categoria.categoria_producto}</td>
                                    <td>
                                        <span className={`statusBadge ${categoria.activo ? "status-activo" : "status-inactivo"}`}>
                                            {categoria.activo ? "Activa" : "Inactiva"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="tableActions">
                                            <button
                                                className="btn btn-secondary"
                                                type="button"
                                                disabled={estaActualizando}
                                                onClick={() =>
                                                    buttonPatch(
                                                        categoria.categoria_id,
                                                        categoria.activo
                                                    )
                                                }
                                            >
                                                {estaActualizando
                                                    ? "Guardando..."
                                                    : categoria.activo
                                                    ? "Desactivar"
                                                    : "Activar"}
                                            </button>

                                            <button
                                                className="btn btn-secondary"
                                                type="button"
                                                onClick={() =>
                                                    navigate(`/categories/${categoria.categoria_id}/edit`)
                                                }
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="btn btn-primary"
                                                type="button"
                                                onClick={() =>
                                                    navigate(`/categories/${categoria.categoria_id}/detail`)
                                                }
                                            >
                                                Detalle
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </Table>
                </section>
            )}
        </div>
    );
}