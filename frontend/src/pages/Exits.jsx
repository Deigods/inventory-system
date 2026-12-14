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
                        "Subtotal",
                        "Estado",
                        "Acciones"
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
                                    <td>{salida.estado}</td>
                                    <td>
                                        {salida.estado === "pendiente" && (
                                            <div>
                                                <button
                                                    onClick={() => navigate(`/exits/${salida.salidainv_id}/update`)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/exits/${salida.salidainv_id}/detail`)}
                                                >
                                                    Detalle
                                                </button>
                                                <button
                                                    disabled={procesando}
                                                    onClick={() => confirmarSalida(salida.salidainv_id)}
                                                >
                                                    Confirmar
                                                </button>

                                                <button
                                                    disabled={procesando}
                                                    onClick={() => anularSalida(salida.salidainv_id)}
                                                >
                                                    Anular
                                                </button>                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </Table>

                    <button onClick={() => navigate("/exits/create")}>
                        Crear salida
                    </button>
                </>
            )}
        </>
    );
}
