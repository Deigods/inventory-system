import { useState, useEffect } from "react";
import api from "../services/api";
import { useParams } from "react-router-dom";

export default function ProductDetail() {
    const [producto, setProducto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { productId } = useParams();

    useEffect(() => {
        async function cargarProducto() {
            try {
                const response = await api.get(`/products/${productId}`);
                setProducto(response.data);
            } catch (error) {
                setError(
                    error.response?.data?.detail ||
                    "Error al obtener el producto"
                );
            } finally {
                setLoading(false);
            }
        }

        cargarProducto();
    });

    if (loading) return <p>Cargando producto...</p>;
    if (error) return <p>{error}</p>;
    if (!producto) return <p>Producto no encontrado</p>;

    return (
        <div>
            <h1>Detalles del producto</h1>

            <p>Nombre: {producto.nombre_producto}</p>
            <p>Categoría: {producto.category?.categoria_producto}</p>
            <p>SKU: {producto.sku}</p>
            <p>Descripción: {producto.descripcion || "Sin descripción"}</p>
            <p>Estado: {producto.activo ? "Activo" : "Inactivo"}</p>
            <p>Precio de compra: {producto.precio_compra}</p>
            <p>Precio de venta: {producto.precio_venta}</p>
            <p>Stock actual: {producto.stock_actual}</p>
            <p>Stock mínimo: {producto.stock_minimo}</p>
        </div>
    );
}
