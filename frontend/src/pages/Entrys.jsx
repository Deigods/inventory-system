
import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useNavigate } from "react-router-dom";

export default function EntryList() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [entry, setEntry] = useState([]);
    const [procesando, setProcesando] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        async function cargarDatos() {
            setError("");
            setLoading(true);
            try {
                const response = await api.get("/entrys/");
                setEntry(response.data);
                console.log(response.data);
            } catch {
                setError("Error al cargar las entradas");
            } finally {
                setLoading(false);
            }
        }
        cargarDatos();
    }, []);

    async function confirmarEntrada(id) {
        setError("");

        if (!window.confirm("¿Estás seguro de confirmar esta entrada?")) {
            return;
        }

        setProcesando(true);

        try {
            const response = await api.post(`/entrys/${id}/confirm/`);
            setEntry(prev =>
                prev.map(item =>
                    item.entradainv_id === id ? response.data : item
                )
            );

        } catch {
            setError("Error al confirmar la entrada");
        } finally {
            setProcesando(false);
        }
    }

    async function anularEntrada(id) {
        setError("");

        if (!window.confirm("¿Estás seguro de anular esta entrada?")) {
            return;
        }

        setProcesando(true);

        try {
            const response = await api.post(`/entrys/${id}/cancel/`);
            setEntry(prev =>
                prev.map(item =>
                    item.entradainv_id === id ? response.data : item
                )
            );

        } catch {
            setError("Error al anular la entrada");
        } finally {
            setProcesando(false);
        }
    }
    return (
        <div className="entryPage">
            <div className="pageHeader listPageHeader">
                <div>
                    <h1>Entradas registradas</h1>
                    <p>Consulta y administra los ingresos de productos al inventario.</p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={() => navigate("/entries/create")}
                >
                    + Crear entrada
                </button>
            </div>

            {loading && (
                <p className="listMessage">Cargando entradas...</p>
            )}

            {error && (
                <p className="formError">{error}</p>
            )}

            {!loading && !error && (
                <section className="entrySummary">
                    <div className="entrySummaryHeader">
                        <div>
                            <h2>Historial de entradas</h2>
                            <p>Listado de todas las entradas registradas.</p>
                        </div>

                        <span className="entryCount">
                            {entry.length} registros
                        </span>
                    </div>

                    <Table columnas={[
                        "ID",
                        "Proveedor",
                        "Descripción",
                        "Tipo de documento",
                        "N° de documento",
                        "Estado",
                        "Fecha",
                        "Acciones"
                    ]}>
                        {entry.map((entrada) => (
                            <tr key={entrada.entradainv_id}>
                                <td>#{entrada.entradainv_id}</td>
                                <td>{entrada.provider?.razon_social || "Sin proveedor"}</td>
                                <td>{entrada.descripcion || "Sin descripción"}</td>
                                <td>{entrada.tipo_documento || "-"}</td>
                                <td>{entrada.numero_documento || "-"}</td>
                                <td>
                                    <span className={`statusBadge status-${entrada.estado}`}>
                                        {entrada.estado}
                                    </span>
                                </td>
                                <td>
                                    {new Date(entrada.fecha).toLocaleDateString("es-CL")}
                                </td>
                                <td>
                                    <div className="tableActions">
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => navigate(`/entries/${entrada.entradainv_id}/detail`)}
                                        >
                                            Detalles
                                        </button>

                                        {entrada.estado === "pendiente" && (
                                            <>
                                                <button
                                                    className="btn btn-secondary"
                                                    onClick={() => navigate(`/entries/${entrada.entradainv_id}/update`)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn btn-success"
                                                    disabled={procesando}
                                                    onClick={() => confirmarEntrada(entrada.entradainv_id)}
                                                >
                                                    Confirmar
                                                </button>

                                                <button
                                                    className="btn btn-danger"
                                                    disabled={procesando}
                                                    onClick={() => anularEntrada(entrada.entradainv_id)}
                                                >
                                                    Anular
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </Table>

                    {entry.length === 0 && (
                        <p className="emptyList">
                            No hay entradas registradas todavía.
                        </p>
                    )}
                </section>
            )}
        </div>
    );
}