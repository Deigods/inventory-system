
import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useNavigate } from "react-router-dom";

export default function EntryList() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [entry, setEntry] = useState([]);
    const [procesando, setProcesando] = useState(false);
    const navigate = useNavigate();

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

    async function confirmarEntrada(id) {
        setError("");

        if (!window.confirm("¿Estás seguro de confirmar esta entrada?")) {
            return;
        }

        setProcesando(true);

        try {
            const response = await api.post(`/entrys/${id}/confirm/`);
            setEntry(prev =>
                prev.map(item =>
                    item.entradainv_id === id ? response.data : item
                )
            );

        } catch {
            setError("Error al confirmar la entrada");
        } finally {
            setProcesando(false);
        }
    }

    async function anularEntrada(id) {
        setError("");

        if (!window.confirm("¿Estás seguro de anular esta entrada?")) {
            return;
        }

        setProcesando(true);

        try {
            const response = await api.post(`/entrys/${id}/cancel/`);
            setEntry(prev =>
                prev.map(item =>
                    item.entradainv_id === id ? response.data : item
                )
            );

        } catch {
            setError("Error al anular la entrada");
        } finally {
            setProcesando(false);
        }
    }

    return (
        <>
            <h1>Entradas registradas</h1>

            {loading && <p>Cargando entradas...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && (
                <>
                    <Table columnas={["ID", "Proveedor", "Descripción", "Tipo de documento", "N° de documento", "Estado", "Fecha", "Acciones"]}>
                        {entry.map((entrada) => (
                            <tr key={entrada.entradainv_id}>
                                <td>{entrada.entradainv_id}</td>
                                <td>{entrada.provider?.razon_social}</td>
                                <td>{entrada.descripcion || "Sin descripción"}</td>
                                <td>{entrada.tipo_documento || "-"}</td>
                                <td>{entrada.numero_documento || "-"}</td>
                                <td>{entrada.estado}</td>
                                <td>{new Date(entrada.fecha).toLocaleDateString("es-CL")}</td>
                                <td>
                                    <button
                                        onClick={() => navigate(`/entries/${entrada.entradainv_id}/detail`)}
                                    >
                                        Detalles
                                    </button>

                                    {entrada.estado === "pendiente" && (
                                        <div>
                                            <button
                                                onClick={() => navigate(`/entries/${entrada.entradainv_id}/update`)}
                                            >
                                                Editar
                                            </button>

                                            <button disabled={procesando} onClick={() => confirmarEntrada(entrada.entradainv_id)}>
                                                Confirmar
                                            </button>

                                            <button disabled={procesando} onClick={() => anularEntrada(entrada.entradainv_id)}>
                                                Anular
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </Table>

                    <button onClick={() => navigate("/entries/create")}>
                        Crear entrada
                    </button>
                </>
            )}
        </>
    );
}
