import { useEffect, useState } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useNavigate } from "react-router-dom";

export default function ProductList() {
    const [product, setProduct] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [actionError, setActionError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [mostrarMovimientos, setMostrarMovimientos] = useState(false);
    const [movimientos, setMovimientos] = useState([]);
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        async function cargarDatos() {
            setError("");

            try {
                const response = await api.get("/products/");
                setProduct(response.data);
            } catch (error) {
                console.log(error);
                setError("Error al cargar los productos");
            } finally {
                setLoading(false);
            }
        }

        cargarDatos();
    }, []);

    async function buttonPatch(producto_id, activo) {
        setActionError("");
        setUpdatingId(producto_id);

        try {
            const response = await api.patch(
                `/products/${producto_id}/status/`,
                {
                    activo: !activo,
                },
            );

            setProduct((productosActuales) =>
                productosActuales.map((producto) =>
                    producto.producto_id === producto_id
                        ? { ...producto, activo: response.data.activo }
                        : producto,
                ),
            );
        } catch (err) {
            console.log(err.response?.data);
            setActionError("No se pudo modificar el estado del producto");
        } finally {
            setUpdatingId(null);
        }
    }

    async function cargarMovimientos(producto_id) {
        try {
            const response = await api.get(
                `/products/${producto_id}/movements/`
            );

            setMovimientos(response.data);
        } catch (error) {
            console.log(error);
            setActionError("Error al cargar los movimientos");
        }
    }

    return (
        <>
            {actionError && <p style={{ color: "red" }}>{actionError}</p>}
            <h1 className="title">Productos en inventario</h1>

            {loading ? (
                <p>Cargando productos...</p>
            ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
            ) : product.length === 0 ? (
                <p>No hay productos registrados</p>
            ) : (
                <Table
                    columnas={[
                        "ID",
                        "Nombre",
                        "Categoría",
                        "Stock actual",
                        "Stock mínimo",
                        "Estado",
                        "Acciones",
                    ]}
                >
                    {product.map((producto) => {
                        const estaActualizando =
                            updatingId === producto.producto_id;

                        return (
                            <tr key={producto.producto_id}>
                                <td>{producto.producto_id}</td>
                                <td>{producto.nombre_producto}</td>
                                <td>
                                    {producto.category?.categoria_producto ??
                                        "Sin categoría"}
                                </td>
                                <td>{producto.stock_actual}</td>
                                <td>{producto.stock_minimo}</td>
                                <td>
                                    <button
                                        type="button"
                                        disabled={estaActualizando}
                                        onClick={() =>
                                            buttonPatch(
                                                producto.producto_id,
                                                producto.activo,
                                            )
                                        }
                                    >
                                        {estaActualizando
                                            ? "Guardando..."
                                            : producto.activo
                                              ? "Desactivar"
                                              : "Activar"}
                                    </button>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        disabled={estaActualizando}
                                        onClick={() => {
                                            if (
                                                productoSeleccionado ===
                                                producto.producto_id
                                            ) {
                                                setProductoSeleccionado(null);
                                                setMostrarMovimientos(false);
                                            } else {
                                                setProductoSeleccionado(
                                                    producto.producto_id,
                                                );
                                                setMostrarMovimientos(true);
                                                cargarMovimientos(producto.producto_id);
                                            }
                                        }}
                                    >
                                        {productoSeleccionado ===
                                        producto.producto_id
                                            ? "Ocultar"
                                            : "Mostrar"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/products/${producto.producto_id}/edit`)}
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate(`/products/${producto.producto_id}/detail`)}
                                    >
                                        Detalle
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </Table>
            )}
            {mostrarMovimientos && (
                <div>
                    <h2>Historial del producto #{productoSeleccionado}</h2>

                    {movimientos.length === 0 ? (
                        <p>No hay movimientos registrados para este producto.</p>
                    ) : (
                        <Table columnas={["Fecha", "Tipo", "Cantidad"]}>
                            {movimientos.map((movimiento, index) => (
                                <tr key={index}>
                                    <td>{new Date(movimiento.fecha).toLocaleDateString("es-CL")}</td>
                                    <td>{movimiento.tipo}</td>
                                    <td>{movimiento.cantidad}</td>
                                </tr>
                            ))}
                        </Table>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            setMostrarMovimientos(false);
                            setProductoSeleccionado(null);
                        }}
                    >
                        Cerrar historial
                    </button>
                </div>
            )}
            <button
                type="button"
                onClick={() => navigate("/products/create")}
            >
                Crear producto
            </button>
        </>
    );
}
