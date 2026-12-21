import { useState, useEffect } from "react";
import api from "../services/api";
import ProductForm from "../components/ProductForm";
import { useNavigate, useParams } from "react-router-dom";

export default function UpdateProduct() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [cargandoProducto, setCargandoProducto] = useState(true);
    const [success, setSuccess] = useState("");
    const [producto, setProducto] = useState(null);
    const { productId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        async function cargarDatos() {
            try {
                const response = await api.get(`/products/${productId}`);
                setProducto(response.data);
            } catch (error) {
                setError(error.response?.data?.detail || "Error al obtener el producto");
            } finally {
                setCargandoProducto(false);
            }
        }

        cargarDatos();
    }, [productId]);

    const modificarProducto = async (datos) => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await api.patch(`/products/${productId}/`, datos);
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
            onCancel={() => navigate("/products")}
            error={error}
            loading={loading}
            success={success}
            datosIniciales={producto}
            modo="actualizar"
        />
    );
}
