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
        <div className="entryPage">
            <div className="pageHeader detailPageHeader">
                <div>
                    <h1>Salida #{salida.salidainv_id}</h1>
                    <p>Información y productos de la salida registrada.</p>
                </div>

                <span className={`statusBadge status-${salida.estado}`}>
                    {salida.estado}
                </span>
            </div>

            <section className="entrySummary">
                <h2>Información general</h2>

                <div className="detailInfoGrid">
                    <div className="detailInfoItem">
                        <span>Usuario responsable</span>
                        <strong>
                            {salida.owner.nombre} {salida.owner.apellidos}
                        </strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>ID usuario</span>
                        <strong>{salida.owner.user_id}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Fecha</span>
                        <strong>
                            {new Date(salida.fecha).toLocaleDateString("es-CL")}
                        </strong>
                    </div>
                </div>
            </section>

            <section className="entrySummary detailProductsSection">
                <div className="entrySummaryHeader">
                    <div>
                        <h2>Productos de la salida</h2>
                        <p>Detalle de los productos retirados.</p>
                    </div>

                    <span className="entryCount">
                        {salida.detalle_salida.length} productos
                    </span>
                </div>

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

                <div className="entryTotal">
                    <span>Total de la salida</span>
                    <strong>
                        ${totalSalida.toLocaleString("es-CL")}
                    </strong>
                </div>
            </section>

            <div className="detailFooter">
                <button
                    className="btn btn-secondary"
                    onClick={() => navigate("/exits")}
                >
                    Volver a salidas
                </button>
            </div>
        </div>
    );
}
