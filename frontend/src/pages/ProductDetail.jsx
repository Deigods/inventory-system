import { useState, useEffect } from "react";
import api from "../services/api";
import { useParams, useNavigate } from "react-router-dom";

export default function ProductDetail() {
    const [producto, setProducto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { productId } = useParams();
    const navigate = useNavigate();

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
    }, [productId]);

    if (loading) return <p>Cargando producto...</p>;
    if (error) return <p>{error}</p>;
    if (!producto) return <p>Producto no encontrado</p>;

    return (
        <div className="detailPage">
            <div className="detailPageHeader">
                <div>
                    <h1 className="title">Detalles del producto</h1>
                    <p className="formDescription">
                        Información y estado actual del producto.
                    </p>
                </div>

                <span className={`statusBadge ${producto.activo ? "status-activo" : "status-inactivo"}`}>
                    {producto.activo ? "Activo" : "Inactivo"}
                </span>
            </div>

            <section className="entrySummary">
                <div className="entrySummaryHeader">
                    <div>
                        <h2>{producto.nombre_producto}</h2>
                        <p>Información general del producto</p>
                    </div>
                </div>

                <div className="detailInfoGrid">
                    <div className="detailInfoItem">
                        <span>Nombre</span>
                        <strong>{producto.nombre_producto}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Categoría</span>
                        <strong>
                            {producto.category?.categoria_producto || "Sin categoría"}
                        </strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>SKU</span>
                        <strong>{producto.sku || "Sin SKU"}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Descripción</span>
                        <strong>{producto.descripcion || "Sin descripción"}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Precio de compra</span>
                        <strong>{producto.precio_compra}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Precio de venta</span>
                        <strong>{producto.precio_venta}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Stock actual</span>
                        <strong>{producto.stock_actual}</strong>
                    </div>

                    <div className="detailInfoItem">
                        <span>Stock mínimo</span>
                        <strong>{producto.stock_minimo}</strong>
                    </div>
                </div>

                <div className="detailFooter">
                    <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => navigate("/products")}
                    >
                        Volver a productos
                    </button>
                </div>
            </section>
        </div>
    );
}
