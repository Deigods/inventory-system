import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useParams } from "react-router-dom";

export default function UpdateExit() {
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

    const { exitId } = useParams()

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError("");
        setSuccess("");

        if (detalles.length === 0) {
            setError("Debes agregar al menos un producto a la salida");
            return;
        }

        for (const item of detalles) {
            const productoEncontrado = producto.find(
                (p) => p.producto_id === item.producto_id
            );

            if (
                item.cantidad <= 0 ||
                item.cantidad > productoEncontrado?.stock_actual
            ) {
                setError(
                    `Stock insuficiente para ${productoEncontrado?.nombre_producto}`
                );
                return;
            }

            if (item.precio_unitario < 0) {
                setError("El precio no puede ser negativo");
                return;
            }
        }

        setLoading(true);

        try {
            const response = await api.patch(`/exits/${exitId}/`, datosSalida);
            console.log(response.data)
            console.log("Respuesta PATCH:", response.data);
            setSuccess("Salida modificada correctamente");

        } catch {
            setError("Error al modificar la salida");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        async function cargarSalida() {
            setLoading(true);
            try {
                const response = await api.get(`/exits/${exitId}/`);
                const data = response.data;

                setDetalles(
                    data.detalle_salida.map((item) => ({
                        producto_id: item.producto_id,
                        cantidad: item.cantidad,
                        precio_unitario: item.precio_unitario
                    }))
                )

            } catch (error) {
                console.log(error.response?.data);
                setError("Error al modificar la salida");

            } finally {
                setLoading(false);
            }
        }
        cargarSalida();
    }, [exitId]);
    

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

    const modificarDetalle = (id, campo, valor) => {
        setDetalles(detalles.map((item) =>
            item.producto_id === id
                ? { ...item, [campo]: Number(valor) }
                : item
        ));
    };

    return (
        <>
            {error && <p style={{ color: "red" }}>{error}</p>}
            {success && <p style={{ color: "green" }}>{success}</p>}

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Producto</label>
                    <select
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

                    <div>
                        <label>
                            Cantidad
                            {productoSeleccionado && (
                                <span> (Stock disponible: {productoSeleccionado.stock_actual})</span>
                            )}
                        </label>
                        <input
                            min={1}
                            max={productoSeleccionado?.stock_actual ?? undefined}
                            value={cantidad}
                            onChange={(e) => setCantidad(e.target.value)}
                        />
                    </div>

                    <div>
                        <p>
                            Precio unitario: ${productoSeleccionado?.precio_venta}
                        </p>
                    </div>

                    <div>
                        <p>Subtotal: {cantidad * productoSeleccionado?.precio_venta}</p>
                    </div>
                </div>

                <button type="button" onClick={agregarProducto}>
                    Agregar producto
                </button>

                <button type="submit" disabled={loading}>
                    {loading ? "Guardando..." : "Guardar cambios"}
                </button>
            </form>
            <Table columnas={["Producto", "Cantidad", "Precio unitario", "Acciones"]}>
                {detalles.map((item) => {
                    const productoEncontrado = producto.find(
                        (p) => p.producto_id === item.producto_id
                );
        
                return (
                    <tr key={item.producto_id}>
                        <td>{productoEncontrado?.nombre_producto}</td>
        
                        <td>
                            <input
                                type="number"
                                min="1"
                                value={item.cantidad}
                                onChange={(e) =>
                                    modificarDetalle(
                                    item.producto_id,
                                    "cantidad",
                                    e.target.value
                                    )
                                }
                            />
                            </td>
                            <td>
                                <input
                                    type="number"
                                    min="0"
                                    value={item.precio_unitario}
                                    onChange={(e) =>
                                        modificarDetalle(
                                            item.producto_id,
                                            "precio_unitario",
                                            e.target.value
                                        )
                                    }
                                />
                            </td>
                            <td>
                                <button
                                    type="button"
                                    onClick={() => eliminarProducto(item.producto_id)}
                                >
                                    Eliminar
                                </button>
                            </td>
                    </tr>
                    );
                })}
            </Table>

            <h3>Total de la salida: ${totalSalida.toLocaleString("es-CL")}</h3>
        </>
    );
}