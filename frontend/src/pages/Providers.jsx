import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function ProviderList() {
    const [proveedor, setProveedor] = useState([]);
    const [actionError, setActionError] = useState("");
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function cargarDatos() {
            setError("")

            try{
                const response = await api.get("/providers/")
                setProveedor(response.data)
            } catch {
                const mensaje = "Error al obtener los proveedores"
                setError(mensaje)
            } finally{
                setLoading(false)
            }
        }
        cargarDatos()
    }, [])

    async function buttonPatch(id_proveedor, activo) {
        setActionError("");
        setUpdatingId(id_proveedor);

        try {
            const response = await api.patch(
                `/providers/${id_proveedor}/status/`,
                { activo: !activo }
            );

            setProveedor((proveedoresActuales) =>
                proveedoresActuales.map((providers) =>
                    providers.proveedor_id === id_proveedor
                        ? { ...providers, activo: response.data.activo }
                        : providers
                )
            );
        } catch (err) {
            console.log(err.response?.data);
            setActionError("No se pudo modificar el estado del proveedor");
        } finally {
            setUpdatingId(null);
        }
    }

    return(
        <>
            <h1 className="title">Categorías registradas</h1>

            {loading ? (
                <p>Cargando categorías...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : proveedor.length === 0 ? (
                <p>No hay categorías registradas</p>
            ) : (
                <Table columnas = {["Razón social", "RUT", "Email", "Estado"]}>
                    {proveedor.map((providers) => {
                        const estaActualizando = updatingId === providers.proveedor_id;
                        return (
                            <tr key={providers.proveedor_id}>
                                <td>{providers.razon_social}</td>
                                <td>{providers.rut}</td>
                                <td>{providers.email}</td>
                                <td>
                                    <button
                                        type="button"
                                        disabled={estaActualizando}
                                        onClick={() =>
                                            buttonPatch(providers.proveedor_id, providers.activo)
                                            }
                                        >
                                            {estaActualizando
                                                ? "Guardando..."
                                                : providers.activo
                                                ? "Desactivar"
                                                : "Activar"}
                                    </button>
                                </td>
                            </tr>
                        )
                    })}
                </Table>
            )}
        </>
    )
}