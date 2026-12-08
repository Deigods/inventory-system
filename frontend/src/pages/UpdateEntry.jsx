import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function UpdateEntry() {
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

    const EntradaId = 4

    useEffect(() => {
        async function cargarProductos() {
            setLoading(true);
            try {
                const response = await api.get("/products/");
                setProducto(response.data);
            } catch (error) {
                console.log(error.response?.data);
                setError("Error al modificar la entrada");
            } finally {
                setLoading(false);
            }
        }
        cargarProductos();
    }, []);
    
    useEffect(() => {
        async function cargarEntrada() {
            setLoading(true);
            try {
                const response = await api.get(`/entrys/${EntradaId}/`);
                const data = response.data;
                setSelectProveedor(String(data.proveedor_id));
                setDescripcion(data.descripcion || "");
                setDocumento(data.tipo_documento || "");
                setNumeroDocumento(data.numero_documento || "");

                setDetalles(
                    data.detalle_entrada.map((item) => ({
                        producto_id: item.producto_id,
                        cantidad: item.cantidad,
                        costo_unitario: item.costo_unitario
                    }))
                );

            } catch (error) {
                console.log(error.response?.data);
                setError("Error al modificar la entrada");

            } finally {
                setLoading(false);
            }
        }
        cargarEntrada();
    }, []);
    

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
            const response = await api.patch(`/entrys/${EntradaId}/`, datosEntrada);
            console.log(response.data);
            setSuccess("Entrada modificada correctamente");
        } catch {
            setError("Error al modificar la entrada");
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
                <h2>Información general de la entrada</h2>

                <div>
                    <label>Proveedor</label>
                    <select
                        required
                        value={selectProveedor}
                        onChange={(e) => setSelectProveedor(e.target.value)}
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
                                {item.nombre_producto}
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
                    {loading ? "Guardando..." : "Guardar cambios"}
                </button>
            </form>

            <Table columnas={["Producto", "Cantidad", "Costo unitario", "Acciones"]}>                {detalles.map((item) => {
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
                                    value={item.costo_unitario}
                                    onChange={(e) =>
                                        modificarDetalle(
                                            item.producto_id,
                                            "costo_unitario",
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

            <h3>Total de la entrada: ${totalEntrada.toLocaleString("es-CL")}</h3>
        </>
    );
}
