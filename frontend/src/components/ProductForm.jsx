import { useState, useEffect } from "react";
import api from "../services/api";

export default function ProductForm({onSubmit, onCancel, error, loading, success, datosIniciales, modo = "crear"}) {
    const [nombre, setNombre] = useState(datosIniciales?.nombre_producto ?? "");
    const [categoria, setCategoria] = useState(String(datosIniciales?.categoria_id ?? ""));
    const [sku, setSku] = useState(datosIniciales?.sku ?? "");
    const [descripcion, setDescripcion] = useState(datosIniciales?.descripcion ?? "");
    const [activo, setActivo] = useState(String(datosIniciales?.activo ?? true));
    const [precio_c, setPrecio_c] = useState(datosIniciales?.precio_compra ?? "");
    const [precio_v, setPrecio_v] = useState(datosIniciales?.precio_venta ?? "");
    const [stock_m, setStock_m] = useState(datosIniciales?.stock_minimo ?? "");

    const [cargaCategoria, setCargaCategoria] = useState([]);

    const producto = {
        nombre_producto: nombre,
        categoria_id: Number(categoria),
        sku: sku,
        descripcion: descripcion.trim() || null,
        activo: activo === "true",
        precio_compra: Number(precio_c),
        precio_venta: Number(precio_v),
        stock_minimo: Number(stock_m)
    };

    useEffect(() => {
        async function cargarCategorias() {
            try {
                const response = await api.get("/category/");
                setCargaCategoria(response.data);
            } catch (error) {
                console.error("Error al cargar categorías:", error);
            }
        }

        cargarCategorias();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const resultado = await onSubmit(producto);

        if (resultado && modo === "crear") {
            setNombre("");
            setCategoria("");
            setSku("");
            setDescripcion("");
            setActivo("true");
            setPrecio_c("");
            setPrecio_v("");
            setStock_m("");
        }
    };

    return (
        <form className="formContainer productForm" onSubmit={handleSubmit}>
            <h2>{modo === "crear" ? "Crear producto" : "Editar producto"}</h2>
            <p className="formDescription">
                Completa la información del producto.
            </p>

            <div className="productFormGrid">
                <div className="formGroup">
                    <label>Nombre del producto</label>
                    <input
                        type="text"
                        required
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej. Monitor Samsung"
                    />
                </div>

                <div className="formGroup">
                    <label>Categoría del producto</label>
                    <select
                        required
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                    >
                        <option value="">Selecciona una categoría</option>
                        {cargaCategoria.map((item) => (
                            <option key={item.categoria_id} value={item.categoria_id}>
                                {item.categoria_producto} - ID ({item.categoria_id})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="formGroup">
                    <label>SKU del producto</label>
                    <input
                        type="text"
                        required
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        placeholder="Ej. MON-001"
                    />
                </div>

                <div className="formGroup">
                    <label>Estado del producto</label>
                    <select
                        value={activo}
                        onChange={(e) => setActivo(e.target.value)}
                    >
                        <option value="true">Activo</option>
                        <option value="false">Inactivo</option>
                    </select>
                </div>

                <div className="formGroup">
                    <label>Precio de compra</label>
                    <input
                        type="number"
                        required
                        value={precio_c}
                        onChange={(e) => setPrecio_c(e.target.value)}
                        placeholder="0"
                    />
                </div>

                <div className="formGroup">
                    <label>Precio de venta</label>
                    <input
                        type="number"
                        required
                        value={precio_v}
                        onChange={(e) => setPrecio_v(e.target.value)}
                        placeholder="0"
                    />
                </div>

                <div className="formGroup">
                    <label>Stock mínimo</label>
                    <input
                        type="number"
                        value={stock_m}
                        onChange={(e) => setStock_m(e.target.value)}
                        placeholder="0"
                    />
                </div>

                <div className="formGroup productDescription">
                    <label>Descripción del producto</label>
                    <textarea
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                        placeholder="Descripción opcional del producto"
                    />
                </div>
            </div>

            {error && <p className="formError">{error}</p>}
            {success && <p className="formSuccess">{success}</p>}

            <div className="formActions">
                {modo === "actualizar" && (
                    <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={onCancel}
                    >
                        Volver
                    </button>
                )}

                <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? modo === "crear"
                            ? "Creando producto..."
                            : "Actualizando producto..."
                        : modo === "crear"
                        ? "Crear producto"
                        : "Actualizar producto"}
                </button>
            </div>
        </form>
    );
}
