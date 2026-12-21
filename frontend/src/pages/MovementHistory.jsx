import { useEffect, useState } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function MovementsHistory() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [movimientos, setMovimientos] = useState([]);

    useEffect(() => {
        async function cargarMovimientos() {
            try {
                const response = await api.get("/movements/");

                setMovimientos(response.data);
            } catch (error) {
                console.log(error);
                setError("Error al cargar los movimientos");
            }
            finally {
                setLoading(false);
            }
    }
        cargarMovimientos();
    }, []);

    return (
        <div className="listPage">
            <div className="listPageHeader">
                <div>
                    <h1 className="title">Historial general del inventario</h1>
                    <p className="formDescription">
                        Consulta las entradas, salidas y ajustes registrados.
                    </p>
                </div>
            </div>

            {loading ? (
                <p className="listMessage">Cargando movimientos...</p>
            ) : error ? (
                <p className="listError">{error}</p>
            ) : (
                <section className="entrySummary">
                    <div className="entrySummaryHeader">
                        <div>
                            <h2>Movimientos registrados</h2>
                            <p>Registro de actividad del inventario.</p>
                        </div>

                        <span className="entryCount">
                            {movimientos.length} movimientos
                        </span>
                    </div>

                    {movimientos.length === 0 ? (
                        <div className="emptyList">
                            No hay movimientos registrados.
                        </div>
                    ) : (
                        <Table
                            columnas={[
                                "Fecha",
                                "Tipo",
                                "Producto",
                                "Cantidad",
                            ]}
                        >
                            {movimientos.map((movimiento, index) => (
                                <tr key={index}>
                                    <td>
                                        {new Date(
                                            movimiento.fecha,
                                        ).toLocaleDateString("es-CL")}
                                    </td>
                                    <td>
                                        <span className={`statusBadge ${
                                            movimiento.tipo === "Entrada"
                                                ? "status-confirmada"
                                                : movimiento.tipo === "Salida"
                                                ? "status-anulada"
                                                : "status-pendiente"
                                        }`}>
                                            {movimiento.tipo}
                                        </span>
                                    </td>
                                    <td>{movimiento.producto}</td>
                                    <td>
                                        {movimiento.cantidad > 0
                                            ? `+${movimiento.cantidad}`
                                            : movimiento.cantidad}
                                    </td>
                                </tr>
                            ))}
                        </Table>
                    )}
                </section>
            )}
        </div>
    );
}