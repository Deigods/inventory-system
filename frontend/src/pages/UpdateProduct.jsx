
import { useState, useEffect } from "react";
import api from "../services/api";
import ProductForm from "../components/ProductForm";

export default function UpdateProduct() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [cargandoProducto, setCargandoProducto] = useState(true);
    const [success, setSuccess] = useState("");
    const [producto, setProducto] = useState(null);

    const productoId = 1;

    useEffect(() => {
        async function cargarDatos() {
            try {
                const response = await api.get(`/products/${productoId}`);
                setProducto(response.data);
            } catch (error) {
                setError(error.response?.data?.detail || "Error al obtener el producto");
            } finally {
                setCargandoProducto(false);
            }
        }

        cargarDatos();
    }, []);

    const modificarProducto = async (datos) => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.patch(`/products/${productoId}/`, datos);
            setSuccess("¡Producto modificado correctamente!");
            return true;
        } catch (error) {
            const detail = error.response?.data?.detail;

            const mensaje = Array.isArray(detail)
                ? detail.map((item) => item.msg).join(", ")
                : detail || "No se pudo modificar el producto";

            setError(mensaje);
            return false;
        } finally {
            setLoading(false);
        }
    };

    if (cargandoProducto) {
        return <p>Cargando producto...</p>;
    }

    if (!producto) {
        return <p>{error || "No se pudo cargar el producto"}</p>;
    }

    return (
        <ProductForm
            key={producto.producto_id}
            onSubmit={modificarProducto}
            error={error}
            loading={loading}
            success={success}
            datosIniciales={producto}
            modo="actualizar"
        />
    );
}
