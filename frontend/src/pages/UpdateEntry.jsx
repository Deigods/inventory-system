import { useState, useEffect } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";
import { useNavigate, useParams } from "react-router-dom";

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

    const { entryId } = useParams()
    const navigate = useNavigate();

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
                const response = await api.get(`/entrys/${entryId}/`);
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
    }, [entryId]);
    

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
            const response = await api.patch(`/entrys/${entryId}/`, datosEntrada);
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
        <div className="entryPage">
            <div className="pageHeader">
                <div>
                    <h1>Editar entrada</h1>
                    <p className="formDescription">
                        Modifica la información y los productos de esta entrada de inventario.
                    </p>
                </div>
            </div>

            {error && <p className="formError">{error}</p>}
            {success && <p className="formSuccess">{success}</p>}

            <form className="entryForm" onSubmit={handleSubmit}>
                <section className="entrySection">
                    <h2>Información general</h2>
                    <p className="formDescription">
                        Actualiza los datos del proveedor y del documento asociado.
                    </p>

                    <div className="entryFormGrid">
                        <div className="formGroup">
                            <label>Proveedor</label>
                            <select
                                required
                                value={selectProveedor}
                                onChange={(e) => setSelectProveedor(e.target.value)}
                            >
                                <option value="">Selecciona un proveedor</option>
                                {proveedor.map((item) => (
                                    <option
                                        key={item.proveedor_id}
                                        value={item.proveedor_id}
                                    >
                                        {item.razon_social} - ID ({item.proveedor_id})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="formGroup">
                            <label>Descripción</label>
                            <input
                                type="text"
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                            />
                        </div>

                        <div className="formGroup">
                            <label>Tipo de documento</label>
                            <input
                                type="text"
                                value={documento}
                                onChange={(e) => setDocumento(e.target.value)}
                            />
                        </div>

                        <div className="formGroup">
                            <label>Número de documento</label>
                            <input
                                type="text"
                                value={numeroDocumento}
                                onChange={(e) => setNumeroDocumento(e.target.value)}
                            />
                        </div>
                    </div>
                </section>

                <section className="entrySection">
                    <h2>Agregar productos</h2>
                    <p className="formDescription">
                        Selecciona los productos y define sus cantidades y costos.
                    </p>

                    <div className="entryFormGrid">
                        <div className="formGroup">
                            <label>Producto</label>
                            <select
                                value={selectProducto}
                                onChange={(e) => setSelectProducto(e.target.value)}
                            >
                                <option value="">Selecciona un producto</option>
                                {producto.map((item) => (
                                    <option
                                        key={item.producto_id}
                                        value={item.producto_id}
                                    >
                                        {item.nombre_producto} - ID ({item.producto_id})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="formGroup">
                            <label>Cantidad</label>
                            <input
                                type="number"
                                min="1"
                                value={cantidad}
                                onChange={(e) => setCantidad(e.target.value)}
                            />
                        </div>

                        <div className="formGroup">
                            <label>Costo unitario</label>
                            <input
                                type="number"
                                min="0"
                                value={costo}
                                onChange={(e) => setCosto(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="entrySubtotal">
                        <span>Subtotal del producto</span>
                        <strong>
                            ${(Number(cantidad) * Number(costo)).toLocaleString("es-CL")}
                        </strong>
                    </div>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={agregarProducto}
                    >
                        Agregar producto
                    </button>
                </section>

                <section className="entrySummary">
                    <div className="entrySummaryHeader">
                        <div>
                            <h2>Productos de la entrada</h2>
                            <p className="formDescription">
                                Revisa y modifica los productos registrados.
                            </p>
                        </div>
                        <span className="entryCount">
                            {detalles.length} productos
                        </span>
                    </div>

                    <Table columnas={["Producto", "Cantidad", "Costo unitario", "Subtotal", "Acciones"]}>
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
                                        ${(item.cantidad * item.costo_unitario).toLocaleString("es-CL")}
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

                    {detalles.length === 0 && (
                        <p className="emptyList">
                            No hay productos agregados a esta entrada.
                        </p>
                    )}

                    <div className="entryTotal">
                        <span>Total de la entrada</span>
                        <strong>${totalEntrada.toLocaleString("es-CL")}</strong>
                    </div>
                </section>

                <div className="formActions">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate("/entries")}
                    >
                        Volver
                    </button>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Guardando..." : "Guardar cambios"}
                    </button>
                </div>
            </form>
        </div>
    );
}
