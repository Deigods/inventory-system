import { useEffect, useState } from "react";
import api from "../services/api";

function ProductPanel({ children }) {
    return (
        <div className="container" style={{ border: "1px solid #ccc", padding: "1rem", marginBottom: "1rem", borderRadius: "8px" }}>
            <div className="taskCard">
                {children}
            </div>
        </div>
    );
}

function ProductCard({total_productos, stock_sano, stock_bajo, agotados, valor_inventario}) {
    return(
        <>
            <p>Total productos: {total_productos}</p>
            <p>Stock sano: {stock_sano}</p>
            <p>Stock bajo: {stock_bajo}</p>
            <p>Agotados: {agotados}</p>
            <p>Valor total inventario: {valor_inventario}</p>
        </>
    )
}

export default function Dashboard() {
    const [inventory, setInventory] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function cargarDatos(){
            setError("");
            try {
                const response = await api.get("/dashboard/")
                setInventory(response.data)
            } catch(error) {
                console.log(error)
                const mensaje = "Error al cargar los datos del dashboard"
                setError(mensaje)
            } finally {
                setLoading(false);
            }
        }
        cargarDatos()
    }, [])

    return(
        <>
            <h1>Dashboard inventario</h1>
            <ProductPanel>
                {loading ? (
                    <p>Cargando resumen...</p>
                ) : error ? (
                    <p style={{ color: "red" }}>{error}</p>
                ) : (
                    <ProductCard
                        total_productos={inventory.total_productos}
                        stock_sano={inventory.stock_sano}
                        stock_bajo={inventory.stock_bajo}
                        agotados={inventory.agotados}
                        valor_inventario={inventory.valor_inventario}
                    />
                )}
            </ProductPanel>
        </>
    )
}