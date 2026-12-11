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
        <>
            <h1 className="title">Historial general del inventario</h1>

            {loading ? (
                <p>Cargando productos...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : (
                <div>
                    <h2>Movimientos registrados</h2>

                    {movimientos.length === 0 ? (
                        <p>No hay movimientos registrados.</p>
                    ) : (
                        <Table columnas={["Fecha", "Tipo", "Producto", "Cantidad"]}>
                            {movimientos.map((movimiento, index) => (
                                <tr key={index}>
                                    <td>{new Date(movimiento.fecha).toLocaleDateString("es-CL")}</td>
                                    <td>{movimiento.tipo}</td>
                                    <td>{movimiento.producto}</td>
                                    <td>{movimiento.cantidad > 0 ? `+${movimiento.cantidad}` : movimiento.cantidad}</td>
                                </tr>
                            ))}
                        </Table>
                    )}
                </div>
            )}
        </>
    );
}