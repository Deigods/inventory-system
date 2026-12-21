import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function CreateExit() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const [producto, setProducto] = useState([]);
    const [selectProducto, setSelectProducto] = useState("");

    const [cantidad, setCantidad] = useState("");
    const [detalles, setDetalles] = useState([]);

    const productoSeleccionado = producto.find(
        (item) => item.producto_id === Number(selectProducto)
    );

    const totalSalida = detalles.reduce(
        (total, item) => total + (item.cantidad * item.precio_unitario),
        0
    );

    const datosSalida = {
        detalle_salida: detalles
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError("");
        setSuccess("");

        if (detalles.length === 0) {
            setError("Debes agregar al menos un producto a la salida");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/exits/", datosSalida);
            console.log(response.data);

            setSuccess("Salida registrada correctamente");
            setSelectProducto("");
            setCantidad("");
            setDetalles([]);

        } catch {
            setError("Error al registrar la salida");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        async function cargarProductos() {
            setLoading(true);
            try {
                const response = await api.get("/products/");
                setProducto(response.data);
            } catch {
                setError("Error al obtener los productos");
            } finally {
                setLoading(false);
            }
        }
        cargarProductos();
    }, []);

    const agregarProducto = () => {
        setSuccess("");

        if (!selectProducto || !cantidad || Number(cantidad) <= 0) {
            setError("Completa correctamente los datos del producto");
            return;
        }

        if (!productoSeleccionado) {
            setError("No se pudo encontrar el producto seleccionado");
            return;
        }

        if (Number(cantidad) > productoSeleccionado.stock_actual) {
            setError(`Solo quedan ${productoSeleccionado.stock_actual} unidades disponibles.`);
            return;
        }

        setError("");

        const nuevoDetalle = {
            producto_id: Number(selectProducto),
            cantidad: Number(cantidad),
            precio_unitario: productoSeleccionado.precio_venta
        };

        const existeProducto = detalles.some(
            (item) => item.producto_id === Number(selectProducto)
        );

        if (existeProducto) {
            setError("Este producto ya fue agregado a la salida");
            return;
        }

        setDetalles([...detalles, nuevoDetalle]);
        setSelectProducto("");
        setCantidad("");
    };

    const eliminarProducto = (id) => {
        setError("");
        setDetalles(detalles.filter(
            (item) => item.producto_id !== id
        ));
    };


    return (
        <div className="entryPage">
            <div className="pageHeader">
                <h1>Registrar salida</h1>
                <p>Registra la salida de productos del inventario.</p>
            </div>

            <form onSubmit={handleSubmit} className="formContainer entryForm">
                {error && <p className="formError">{error}</p>}
                {success && <p className="formSuccess">{success}</p>}

                <section className="entrySection">
                    <h2>Agregar productos</h2>
                    <p className="formDescription">
                        Selecciona los productos y especifica las cantidades que deseas retirar.
                    </p>

                    <div className="entryFormGrid">
                        <div className="formGroup entryProductSelect">
                            <label htmlFor="producto">Producto</label>
                            <select
                                id="producto"
                                value={selectProducto}
                                onChange={(e) => setSelectProducto(e.target.value)}
                            >
                                <option value="">Selecciona un producto</option>
                                {producto.map((item) => (
                                    <option key={item.producto_id} value={item.producto_id}>
                                        {item.nombre_producto} - ID ({item.producto_id})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="formGroup">
                            <label htmlFor="cantidad">
                                Cantidad
                            </label>
                            <input
                                id="cantidad"
                                type="number"
                                min={1}
                                max={productoSeleccionado?.stock_actual ?? undefined}
                                value={cantidad}
                                onChange={(e) => setCantidad(e.target.value)}
                                placeholder="0"
                            />
                        </div>

                        <div className="formGroup">
                            <label>Precio unitario</label>
                            <input
                                type="text"
                                disabled
                                value={
                                    productoSeleccionado
                                        ? `$${Number(productoSeleccionado.precio_venta).toLocaleString("es-CL")}`
                                        : "Selecciona un producto"
                                }
                            />
                        </div>
                    </div>

                    {productoSeleccionado && (
                        <div className="stockAvailable">
                            <span>Stock disponible</span>
                            <strong>{productoSeleccionado.stock_actual} unidades</strong>
                        </div>
                    )}

                    <div className="entrySubtotal">
                        <span>Subtotal del producto</span>
                        <strong>
                            ${Number(
                                cantidad * (productoSeleccionado?.precio_venta ?? 0)
                            ).toLocaleString("es-CL")}
                        </strong>
                    </div>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={agregarProducto}
                    >
                        + Agregar producto
                    </button>
                </section>

                <div className="formActions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Registrando..." : "Registrar salida"}
                    </button>
                </div>
            </form>

            <section className="entrySummary">
                <div className="entrySummaryHeader">
                    <div>
                        <h2>Productos agregados</h2>
                        <p>Detalle de los productos incluidos en esta salida.</p>
                    </div>

                    <span className="entryCount">
                        {detalles.length} productos
                    </span>
                </div>

                <Table columnas={["Producto", "Cantidad", "Precio unitario", "Acciones"]}>
                    {detalles.map((item) => {
                        const productoEncontrado = producto.find(
                            (p) => p.producto_id === item.producto_id
                        );

                        return (
                            <tr key={item.producto_id}>
                                <td>{productoEncontrado?.nombre_producto}</td>
                                <td>{item.cantidad}</td>
                                <td>
                                    ${Number(item.precio_unitario).toLocaleString("es-CL")}
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={() => eliminarProducto(item.producto_id)}
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </Table>

                <div className="entryTotal">
                    <span>Total de la salida</span>
                    <strong>
                        ${totalSalida.toLocaleString("es-CL")}
                    </strong>
                </div>
            </section>
        </div>
    );
}
