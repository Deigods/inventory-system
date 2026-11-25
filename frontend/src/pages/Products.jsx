import { useEffect, useState } from "react";
import api from "../services/api";

function Panel({ children }) {
    return (
        <div
            className="productContainer"
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "16px",
                padding: "16px",
            }}
        >
            {children}
        </div>
    );
}

function Card({nombre, categoria, stock_a, stock_m, activo}) {
    return(
        <div className="productList" style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "12px",
            backgroundColor: "#fff",
        }}>
            <p style={{ margin: "4px 0" }}><strong>Nombre</strong> : {nombre}</p>
            <p style={{ margin: "4px 0" }}><strong>Categoría</strong> : {categoria}</p>
            <p style={{ margin: "4px 0" }}><strong>Stock actual</strong> : {stock_a}</p>
            <p style={{ margin: "4px 0" }}><strong>Stock mínimo</strong> : {stock_m}</p>
            <p style={{margin: "4px 0", color: activo ? "green" : "gray"}}><strong>Activo</strong> : {activo ? "Sí" : "No"}</p>
        </div>
    )
}

export default function ProductList() {
    const [products, setProducts] = useState([])
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function cargarDatos() {
            setError("")
            try {
                const response = await api.get("/products/")
                setProducts(response.data)
            } catch (error){
                console.log(error)
                const mensaje = "Error al cargar los productos"
                setError(mensaje)
            } finally {
                setLoading(false);
            }
        }
        cargarDatos()
    }, [])

    return (
        <>
            <h1>Productos en inventario</h1>

            {loading ? (
                <p>Cargando productos...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : products.length === 0 ? (
                <p>No hay productos registrados</p>
            ) : (
                <Panel>
                    {products.map((producto) => (
                        <div key={producto.producto_id}>
                            <Card
                                nombre={producto.nombre_producto}
                                categoria={producto.category.categoria_producto}
                                stock_a={producto.stock_actual}
                                stock_m={producto.stock_minimo}
                                activo={producto.activo}
                            />
                        </div>
                    ))}
                </Panel>
            )}
        </>
    )
}