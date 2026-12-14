import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function ExitDetail() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [salida, setSalida] = useState(null);

    const { exitId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        async function cargarSalida() {
            try {
                const response = await api.get(`/exits/${exitId}/`);
                setSalida(response.data);
            } catch (error) {
                console.log(error.response?.data);
                setError("Error al obtener los detalles de la salida");
            } finally {
                setLoading(false);
            }
        }

        cargarSalida();
    }, [exitId]);

    if (loading) return <p>Cargando salida...</p>;
    if (error) return <p>{error}</p>;
    if (!salida) return <p>No se encontró la salida.</p>;

    const totalSalida = salida.detalle_salida.reduce(
        (total, item) =>
            total + item.cantidad * item.precio_unitario,
        0
    );

    return (
        <>
            <h1>Detalle de salida #{salida.salidainv_id}</h1>

            <h2>Información general</h2>

            <p>
                <strong>Usuario:</strong>{" "}
                {salida.owner.nombre} {salida.owner.apellidos}
            </p>

            <p>
                <strong>ID usuario:</strong> {salida.owner.user_id}
            </p>

            <p>
                <strong>Estado:</strong> {salida.estado}
            </p>

            <p>
                <strong>Fecha:</strong>{" "}
                {new Date(salida.fecha).toLocaleDateString("es-CL")}
            </p>

            <h2>Productos de la salida</h2>

            <Table columnas={[
                "Producto",
                "Cantidad",
                "Precio unitario",
                "Subtotal"
            ]}>
                {salida.detalle_salida.map((detalle) => (
                    <tr key={detalle.detalle_salida_id}>
                        <td>{detalle.productos.nombre_producto}</td>
                        <td>{detalle.cantidad}</td>
                        <td>
                            ${Number(detalle.precio_unitario).toLocaleString("es-CL")}
                        </td>
                        <td>
                            ${(detalle.cantidad * detalle.precio_unitario)
                                .toLocaleString("es-CL")}
                        </td>
                    </tr>
                ))}
            </Table>

            <h3>
                Total de la salida: ${totalSalida.toLocaleString("es-CL")}
            </h3>

            <button onClick={() => navigate("/exits")}>
                Volver a salidas
            </button>
        </>
    );
}
