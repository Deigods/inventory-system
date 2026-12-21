import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useParams } from "react-router-dom";

export default function EntryDetail() {
    const [entry, setEntry] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { entryId } = useParams()

    useEffect(() => {
        async function cargarEntrada() {
            setError("");
            setLoading(true);

            try {
                const response = await api.get(`/entrys/${entryId}`);
                setEntry(response.data);
            } catch {
                setError("Error al obtener la entrada");
            } finally {
                setLoading(false);
            }
        }

        cargarEntrada();
    }, []);

    if (loading) return <p>Cargando entrada...</p>;
    if (error) return <p>{error}</p>;
    if (!entry) return null;

    return (
        <div className="entryPage">
            <div className="pageHeader detailPageHeader">
                <div>
                    <h1>Entrada #{entry.entradainv_id}</h1>
                    <p>Información y productos de la entrada registrada.</p>
                </div>

                <span className={`statusBadge status-${entry.estado}`}>
                    {entry.estado}
                </span>
            </div>

            <section className="entrySummary">
                <h2>Información general</h2>

                <div className="detailInfoGrid">
                    <div className="detailInfoItem">
                        <span>Proveedor</span>
                        <strong>{entry.provider?.razon_social || "Sin proveedor"}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Descripción</span>
                        <strong>{entry.descripcion || "Sin descripción"}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Tipo de documento</span>
                        <strong>{entry.tipo_documento || "-"}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Número de documento</span>
                        <strong>{entry.numero_documento || "-"}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Fecha</span>
                        <strong>
                            {new Date(entry.fecha).toLocaleDateString("es-CL")}
                        </strong>
                    </div>
                </div>
            </section>

            <section className="entrySummary detailProductsSection">
                <div className="entrySummaryHeader">
                    <div>
                        <h2>Productos de la entrada</h2>
                        <p>Detalle de los productos recibidos.</p>
                    </div>

                    <span className="entryCount">
                        {entry.detalle_entrada.length} productos
                    </span>
                </div>

                <Table columnas={[
                    "ID detalle",
                    "Producto",
                    "Cantidad",
                    "Costo unitario",
                    "Subtotal"
                ]}>
                    {entry.detalle_entrada.map((detalle) => (
                        <tr key={detalle.detalle_entrada_id}>
                            <td>#{detalle.detalle_entrada_id}</td>
                            <td>{detalle.productos?.nombre_producto}</td>
                            <td>{detalle.cantidad}</td>
                            <td>
                                ${Number(detalle.costo_unitario).toLocaleString("es-CL")}
                            </td>
                            <td>
                                ${(detalle.cantidad * detalle.costo_unitario)
                                    .toLocaleString("es-CL")}
                            </td>
                        </tr>
                    ))}
                </Table>
            </section>

            <div className="detailFooter">
                <button
                    className="btn btn-secondary"
                    onClick={() => window.history.back()}
                >
                    Volver
                </button>
            </div>
        </div>
    );
}
