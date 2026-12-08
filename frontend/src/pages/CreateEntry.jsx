import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function CreateEntry() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const [proveedor, setProveedor] = useState([]);
    const [selectProveedor, setSelectProveedor] = useState("");
    const [producto, setProducto] = useState([]);
    const [selectProducto, setSelectProducto] = useState("");

    const [documento, setDocumento] = useState("");
    const [numeroDocumento, setNumeroDocumento] = useState("");

    const [cantidad, setCantidad] = useState("");
    const [costo, setCosto] = useState("");
    const [descripcion, setDescripcion] = useState("");

    const [detalles, setDetalles] = useState([]);

    const totalEntrada = detalles.reduce(
        (total, item) => total + (item.cantidad * item.costo_unitario),
        0
    );

    const datosEntrada = {
        proveedor_id: Number(selectProveedor),
        descripcion: descripcion,
        tipo_documento: documento,
        numero_documento: numeroDocumento,
        detalle_entrada: detalles
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError("");
        setSuccess("");

        if (detalles.length === 0) {
            setError("Debes agregar al menos un producto a la entrada");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/entrys/", datosEntrada);
            console.log(response.data);

            setSuccess("Entrada registrada correctamente");

            setSelectProveedor("");
            setDescripcion("");
            setDocumento("");
            setNumeroDocumento("");
            setSelectProducto("");
            setCantidad("");
            setCosto("");
            setDetalles([]);

        } catch (error) {
            console.log("Error completo:", error);
            console.log("Respuesta del backend:", error.response?.data);
            setError(
                error.response?.data?.detail || "Error al registrar la entrada"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        async function cargarProveedores() {
            setLoading(true);
            try {
                const response = await api.get("/providers/");
                setProveedor(response.data);
            } catch {
                setError("Error al obtener los proveedores");
            } finally {
                setLoading(false);
            }
        }
        cargarProveedores();
    }, []);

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

        if (!selectProveedor) {
            setError("Primero debes seleccionar un proveedor");
            return;
        }

        if (!selectProducto || !cantidad || !costo || Number(cantidad) <= 0 || Number(costo) < 0) {
            setError("Completa correctamente los datos del producto");
            return;
        }

        setError("");

        const nuevoDetalle = {
            producto_id: Number(selectProducto),
            cantidad: Number(cantidad),
            costo_unitario: Number(costo)
        };

        const existeProducto = detalles.some(
            (item) => item.producto_id === Number(selectProducto)
        );

        if (existeProducto) {
            setError("Este producto ya fue agregado a la entrada");
            return;
        }

        setDetalles([...detalles, nuevoDetalle]);
        setSelectProducto("");
        setCantidad("");
        setCosto("");
    };

    const eliminarProducto = (id) => {
        setError("");
        setDetalles(detalles.filter(
            (item) => item.producto_id !== id
        ));
    };

    return (
        <>
            {error && <p style={{ color: "red" }}>{error}</p>}
            {success && <p style={{ color: "green" }}>{success}</p>}

            <form onSubmit={handleSubmit}>
                <h2>Información general de la entrada</h2>

                <div>
                    <label>Proveedor</label>
                    <select
                        required
                        value={selectProveedor}
                        onChange={(e) => setSelectProveedor(e.target.value)}
                        disabled={detalles.length > 0}
                    >
                        <option value="">Selecciona un proveedor</option>
                        {proveedor.map((item) => (
                            <option key={item.proveedor_id} value={item.proveedor_id}>
                                {item.razon_social} - ID ({item.proveedor_id})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Descripción</label>
                    <input
                        type="text"
                        required
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                </div>

                <div>
                    <label>Tipo de documento</label>
                    <input
                        type="text"
                        required
                        value={documento}
                        onChange={(e) => setDocumento(e.target.value)}
                    />
                </div>

                <div>
                    <label>Número de documento</label>
                    <input
                        type="text"
                        required
                        value={numeroDocumento}
                        onChange={(e) => setNumeroDocumento(e.target.value)}
                    />
                </div>

                <h2>Productos de la entrada</h2>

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
                        <label>Cantidad</label>
                        <input
                            type="number"
                            value={cantidad}
                            onChange={(e) => setCantidad(e.target.value)}
                        />
                    </div>

                    <div>
                        <label>Costo unitario</label>
                        <input
                            type="number"
                            value={costo}
                            onChange={(e) => setCosto(e.target.value)}
                        />
                    </div>

                    <div>
                        <p>Subtotal: {cantidad * costo}</p>
                    </div>
                </div>

                <button type="button" onClick={agregarProducto}>
                    Agregar producto
                </button>

                <button type="submit" disabled={loading}>
                    {loading ? "Registrando..." : "Registrar entrada"}
                </button>
            </form>

            <Table columnas={["Producto", "Cantidad", "Costo unitario", "Acciones"]}>
                {detalles.map((item) => {
                    const productoEncontrado = producto.find(
                        (p) => p.producto_id === item.producto_id
                    );

                    return (
                        <tr key={item.producto_id}>
                            <td>{productoEncontrado?.nombre_producto}</td>
                            <td>{item.cantidad}</td>
                            <td>{item.costo_unitario}</td>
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

            <h3>Total de la entrada: ${totalEntrada.toLocaleString("es-CL")}</h3>
        </>
    );
}
