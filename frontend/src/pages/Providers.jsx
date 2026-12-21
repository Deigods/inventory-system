import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useNavigate } from "react-router-dom";

export default function ProviderList() {
    const [proveedor, setProveedor] = useState([]);
    const [actionError, setActionError] = useState("");
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate()

    useEffect(() => {
        async function cargarDatos() {
            setError("")

            try{
                const response = await api.get("/providers/")
                setProveedor(response.data)
            } catch {
                const mensaje = "Error al obtener los proveedores"
                setError(mensaje)
            } finally{
                setLoading(false)
            }
        }
        cargarDatos()
    }, [])

    async function buttonPatch(id_proveedor, activo) {
        setActionError("");
        setUpdatingId(id_proveedor);

        try {
            const response = await api.patch(
                `/providers/${id_proveedor}/status/`,
                { activo: !activo }
            );

            setProveedor((proveedoresActuales) =>
                proveedoresActuales.map((providers) =>
                    providers.proveedor_id === id_proveedor
                        ? { ...providers, activo: response.data.activo }
                        : providers
                )
            );
        } catch (err) {
            console.log(err.response?.data);
            setActionError("No se pudo modificar el estado del proveedor");
        } finally {
            setUpdatingId(null);
        }
    }

    return (
        <div className="listPage">
            <div className="listPageHeader">
                <div>
                    <h1 className="title">Proveedores registrados</h1>
                    <p className="formDescription">
                        Consulta y administra los proveedores del inventario.
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => navigate("/providers/create")}
                >
                    Registrar proveedor
                </button>
            </div>

            {actionError && <p className="listError">{actionError}</p>}

            {loading ? (
                <p className="listMessage">Cargando proveedores...</p>
            ) : error ? (
                <p className="listError">{error}</p>
            ) : proveedor.length === 0 ? (
                <div className="emptyList">
                    No hay proveedores registrados.
                </div>
            ) : (
                <section className="entrySummary">
                    <div className="entrySummaryHeader">
                        <div>
                            <h2>Proveedores disponibles</h2>
                            <p>Listado general de proveedores.</p>
                        </div>

                        <span className="entryCount">
                            {proveedor.length} proveedores
                        </span>
                    </div>

                    <Table
                        columnas={[
                            "Razón social",
                            "RUT",
                            "Email",
                            "Estado",
                            "Acciones",
                        ]}
                    >
                        {proveedor.map((providers) => {
                            const estaActualizando =
                                updatingId === providers.proveedor_id;

                            return (
                                <tr key={providers.proveedor_id}>
                                    <td>{providers.razon_social}</td>
                                    <td>{providers.rut}</td>
                                    <td>{providers.email || "Sin correo"}</td>
                                    <td>
                                        <span className={`statusBadge ${providers.activo ? "status-activo" : "status-inactivo"}`}>
                                            {providers.activo ? "Activo" : "Inactivo"}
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
                                                        providers.proveedor_id,
                                                        providers.activo
                                                    )
                                                }
                                            >
                                                {estaActualizando
                                                    ? "Guardando..."
                                                    : providers.activo
                                                    ? "Desactivar"
                                                    : "Activar"}
                                            </button>

                                            <button
                                                className="btn btn-secondary"
                                                type="button"
                                                onClick={() =>
                                                    navigate(`/providers/${providers.proveedor_id}/edit`)
                                                }
                                            >
                                                Editar
                                            </button>

                                            <button
                                                className="btn btn-primary"
                                                type="button"
                                                onClick={() =>
                                                    navigate(`/providers/${providers.proveedor_id}/detail`)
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