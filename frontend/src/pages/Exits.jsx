import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useNavigate } from "react-router-dom";

export default function ExitList() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [exit, setExit] = useState([]);
    const [procesando, setProcesando] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        async function cargarDatos() {
            setError("");
            setLoading(true);

            try {
                const response = await api.get("/exits/");
                setExit(response.data);
            } catch {
                setError("Error al cargar las salidas");
            } finally {
                setLoading(false);
            }
        }

        cargarDatos();
    }, []);

    async function confirmarSalida(id) {
        setError("");

        if (!window.confirm("¿Estás seguro de confirmar esta salida?")) {
            return;
        }

        setProcesando(true);

        try {
            const response = await api.post(`/exits/${id}/confirm/`);
            setExit(prev =>
                prev.map(item =>
                    item.salidainv_id === id ? response.data : item
                )
            );

        } catch {
            setError("Error al confirmar la salida");
        } finally {
            setProcesando(false);
        }
    }

    async function anularSalida(id) {
        setError("");

        if (!window.confirm("¿Estás seguro de anular esta salida?")) {
            return;
        }

        setProcesando(true);

        try {
            const response = await api.post(`/exits/${id}/cancel/`);
            setExit(prev =>
                prev.map(item =>
                    item.salidainv_id === id ? response.data : item
                )
            );

        } catch {
            setError("Error al anular la salida");
        } finally {
            setProcesando(false);
        }
    }
    return (
        <div className="entryPage">
            <div className="pageHeader listPageHeader">
                <div>
                    <h1>Salidas registradas</h1>
                    <p>Consulta y administra las salidas de productos del inventario.</p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={() => navigate("/exits/create")}
                >
                    + Crear salida
                </button>
            </div>

            {loading && (
                <p className="listMessage">Cargando salidas...</p>
            )}

            {error && (
                <p className="formError">{error}</p>
            )}

            {!loading && !error && (
                <>
                    <section className="entrySummary">
                        <div className="entrySummaryHeader">
                            <div>
                                <h2>Historial de salidas</h2>
                                <p>Resumen de las operaciones registradas.</p>
                            </div>

                            <span className="entryCount">
                                {exit.length} registros
                            </span>
                        </div>

                        <Table columnas={["ID", "Usuario", "Estado", "Fecha"]}>
                            {exit.map((salida) => (
                                <tr key={salida.salidainv_id}>
                                    <td>#{salida.salidainv_id}</td>
                                    <td>
                                        {salida.owner.nombre} {salida.owner.apellidos}
                                        {" "}({salida.owner.user_id})
                                    </td>
                                    <td>
                                        <span className={`statusBadge status-${salida.estado}`}>
                                            {salida.estado}
                                        </span>
                                    </td>
                                    <td>
                                        {new Date(salida.fecha).toLocaleDateString("es-CL")}
                                    </td>
                                </tr>
                            ))}
                        </Table>

                        {exit.length === 0 && (
                            <p className="emptyList">
                                No hay salidas registradas todavía.
                            </p>
                        )}
                    </section>

                    <section className="entrySummary exitDetailsSection">
                        <div className="entrySummaryHeader">
                            <div>
                                <h2>Detalles de las salidas</h2>
                                <p>Productos, cantidades y valores de cada operación.</p>
                            </div>
                        </div>

                        <Table columnas={[
                            "Salida ID",
                            "Detalle ID",
                            "Producto",
                            "Cantidad",
                            "Precio unitario",
                            "Subtotal",
                            "Estado",
                            "Acciones"
                        ]}>
                            {exit.map((salida) =>
                                salida.detalle_salida.map((detalle) => (
                                    <tr key={detalle.detalle_salida_id}>
                                        <td>#{salida.salidainv_id}</td>
                                        <td>{detalle.detalle_salida_id}</td>
                                        <td>{detalle.productos.nombre_producto}</td>
                                        <td>{detalle.cantidad}</td>
                                        <td>
                                            ${Number(detalle.precio_unitario).toLocaleString("es-CL")}
                                        </td>
                                        <td>
                                            ${(detalle.cantidad * detalle.precio_unitario)
                                                .toLocaleString("es-CL")}
                                        </td>
                                        <td>
                                            <span className={`statusBadge status-${salida.estado}`}>
                                                {salida.estado}
                                            </span>
                                        </td>
                                        <td>
                                            {salida.estado === "pendiente" && (
                                                <div className="tableActions">
                                                    <button
                                                        className="btn btn-secondary"
                                                        onClick={() => navigate(`/exits/${salida.salidainv_id}/update`)}
                                                    >
                                                        Editar
                                                    </button>

                                                    <button
                                                        className="btn btn-secondary"
                                                        onClick={() => navigate(`/exits/${salida.salidainv_id}/detail`)}
                                                    >
                                                        Detalle
                                                    </button>

                                                    <button
                                                        className="btn btn-success"
                                                        disabled={procesando}
                                                        onClick={() => confirmarSalida(salida.salidainv_id)}
                                                    >
                                                        Confirmar
                                                    </button>

                                                    <button
                                                        className="btn btn-danger"
                                                        disabled={procesando}
                                                        onClick={() => anularSalida(salida.salidainv_id)}
                                                    >
                                                        Anular
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </Table>

                        {exit.length > 0 && exit.every(
                            (salida) => salida.detalle_salida.length === 0
                        ) && (
                            <p className="emptyList">
                                No hay detalles de productos registrados.
                            </p>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}