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
        <div className="entryPage">
            <div className="pageHeader">
                <h1>Registrar entrada</h1>
                <p>Registra el ingreso de productos al inventario.</p>
            </div>

            <form onSubmit={handleSubmit} className="formContainer entryForm">
                {error && <p className="formError">{error}</p>}
                {success && <p className="formSuccess">{success}</p>}

                <section className="entrySection">
                    <h2>Información general</h2>
                    <p className="formDescription">
                        Información del proveedor y del documento asociado.
                    </p>

                    <div className="entryFormGrid">
                        <div className="formGroup">
                            <label htmlFor="proveedor">Proveedor</label>
                            <select
                                id="proveedor"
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

                        <div className="formGroup">
                            <label htmlFor="descripcion">Descripción</label>
                            <input
                                id="descripcion"
                                type="text"
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                                placeholder="Descripción de la entrada"
                            />
                        </div>

                        <div className="formGroup">
                            <label htmlFor="documento">Tipo de documento</label>
                            <input
                                id="documento"
                                type="text"
                                required
                                value={documento}
                                onChange={(e) => setDocumento(e.target.value)}
                                placeholder="Ej: Factura"
                            />
                        </div>

                        <div className="formGroup">
                            <label htmlFor="numeroDocumento">Número de documento</label>
                            <input
                                id="numeroDocumento"
                                type="text"
                                required
                                value={numeroDocumento}
                                onChange={(e) => setNumeroDocumento(e.target.value)}
                                placeholder="Número del documento"
                            />
                        </div>
                    </div>
                </section>

                <div className="entryDivider" />

                <section className="entrySection">
                    <h2>Agregar productos</h2>
                    <p className="formDescription">
                        Selecciona los productos y especifica sus cantidades y costos.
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
                            <label htmlFor="cantidad">Cantidad</label>
                            <input
                                id="cantidad"
                                type="number"
                                value={cantidad}
                                onChange={(e) => setCantidad(e.target.value)}
                                placeholder="0"
                            />
                        </div>

                        <div className="formGroup">
                            <label htmlFor="costo">Costo unitario</label>
                            <input
                                id="costo"
                                type="number"
                                value={costo}
                                onChange={(e) => setCosto(e.target.value)}
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <div className="entrySubtotal">
                        <span>Subtotal del producto</span>
                        <strong>
                            ${Number(cantidad * costo).toLocaleString("es-CL")}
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
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? "Registrando..." : "Registrar entrada"}
                    </button>
                </div>
            </form>

            <section className="entrySummary">
                <div className="entrySummaryHeader">
                    <div>
                        <h2>Productos agregados</h2>
                        <p>Detalle de los productos incluidos en esta entrada.</p>
                    </div>
                    <span className="entryCount">
                        {detalles.length} productos
                    </span>
                </div>

                <Table columnas={["Producto", "Cantidad", "Costo unitario", "Acciones"]}>
                    {detalles.map((item) => {
                        const productoEncontrado = producto.find(
                            (p) => p.producto_id === item.producto_id
                        );

                        return (
                            <tr key={item.producto_id}>
                                <td>{productoEncontrado?.nombre_producto}</td>
                                <td>{item.cantidad}</td>
                                <td>${Number(item.costo_unitario).toLocaleString("es-CL")}</td>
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
                    <span>Total de la entrada</span>
                    <strong>
                        ${totalEntrada.toLocaleString("es-CL")}
                    </strong>
                </div>
            </section>
        </div>
    );
}
