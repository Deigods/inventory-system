
import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function ExitList() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [exit, setExit] = useState([]);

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

    return (
        <>
            {loading && <p>Cargando salidas...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
                <>
                    <h2>Listado de salidas</h2>

                    <Table columnas={["ID", "Usuario", "Estado", "Fecha"]}>
                        {exit.map((salida) => (
                            <tr key={salida.salidainv_id}>
                                <td>{salida.salidainv_id}</td>
                                <td>
                                    {salida.owner.nombre} {salida.owner.apellidos}
                                    - ({salida.owner.user_id})
                                </td>
                                <td>{salida.estado}</td>
                                <td>
                                    {new Date(salida.fecha).toLocaleDateString("es-CL")}
                                </td>
                            </tr>
                        ))}
                    </Table>

                    <h2>Detalles de las salidas</h2>

                    <Table columnas={[
                        "Salida ID",
                        "Detalle ID",
                        "Producto",
                        "Cantidad",
                        "Precio unitario",
                        "Subtotal"
                    ]}>
                        {exit.map((salida) =>
                            salida.detalle_salida.map((detalle) => (
                                <tr key={detalle.detalle_salida_id}>
                                    <td>{salida.salidainv_id}</td>
                                    <td>{detalle.detalle_salida_id}</td>
                                    <td>{detalle.productos.nombre_producto}</td>
                                    <td>{detalle.cantidad}</td>
                                    <td>
                                        {Number(detalle.precio_unitario).toLocaleString("es-CL")}
                                    </td>
                                    <td>
                                        {(detalle.cantidad * detalle.precio_unitario)
                                            .toLocaleString("es-CL")}
                                    </td>
                                </tr>
                            ))
                        )}
                    </Table>
                </>
            )}
        </>
    );
}
