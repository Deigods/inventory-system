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
        <>
            <h2>Detalle de entrada #{entry.entradainv_id}</h2>

            <section>
                <p><strong>Proveedor:</strong> {entry.provider?.razon_social}</p>
                <p><strong>Descripción:</strong> {entry.descripcion || "Sin descripción"}</p>
                <p><strong>Tipo de documento:</strong> {entry.tipo_documento || "-"}</p>
                <p><strong>Número de documento:</strong> {entry.numero_documento || "-"}</p>
                <p><strong>Estado:</strong> {entry.estado}</p>
                <p><strong>Fecha:</strong> {new Date(entry.fecha).toLocaleDateString("es-CL")}</p>
            </section>

            <h3>Productos de la entrada</h3>

            <Table columnas={[
                "ID detalle",
                "Producto",
                "Cantidad",
                "Costo unitario",
                "Subtotal"
            ]}>
                {entry.detalle_entrada.map((detalle) => (
                    <tr key={detalle.detalle_entrada_id}>
                        <td>{detalle.detalle_entrada_id}</td>
                        <td>{detalle.productos?.nombre_producto}</td>
                        <td>{detalle.cantidad}</td>
                        <td>{detalle.costo_unitario}</td>
                        <td>{detalle.cantidad * detalle.costo_unitario}</td>
                    </tr>
                ))}
            </Table>
        </>
    );
}
