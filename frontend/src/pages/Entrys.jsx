import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function EntryList() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [entry, setEntry] = useState([]);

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

    return(
        <>
            {loading && <p>Cargando entradas...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
                <Table columnas={["ID", "Proveedor", "Descripción", "Tipo de documento", "N° de documento", "Estado", "Fecha"]}>
                    {entry.map((entrada) => (
                        <tr key={entrada.entradainv_id}>
                            <td>{entrada.entradainv_id}</td>
                            <td>{entrada.provider?.razon_social}</td>
                            <td>{entrada.descripcion || "Sin descripción"}</td>
                            <td>{entrada.tipo_documento || "-"}</td>
                            <td>{entrada.numero_documento || "-"}</td>
                            <td>{entrada.estado}</td>
                            <td>{new Date(entrada.fecha).toLocaleDateString("es-CL")}</td>
                        </tr>
                    ))}
                </Table>
            )}
        </>
    )
}