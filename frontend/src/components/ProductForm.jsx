
import { useState, useEffect } from "react";
import api from "../services/api";

export default function ProductForm({onSubmit, error, loading, success, datosIniciales, modo = "crear"}) {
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
        <form onSubmit={handleSubmit}>
            <div>
                <div>
                    <label>Nombre del producto</label>
                    <input
                        type="text"
                        required
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                    />
                </div>

                <div>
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

                <div>
                    <label>SKU del producto</label>
                    <input
                        type="text"
                        required
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                    />
                </div>

                <div>
                    <label>Descripción del producto</label>
                    <input
                        type="text"
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                </div>

                <div>
                    <label>Estado del producto</label>
                    <select
                        value={activo}
                        onChange={(e) => setActivo(e.target.value)}
                    >
                        <option value="true">Activo</option>
                        <option value="false">Inactivo</option>
                    </select>
                </div>

                <div>
                    <label>Precio de compra</label>
                    <input
                        type="number"
                        required
                        value={precio_c}
                        onChange={(e) => setPrecio_c(e.target.value)}
                    />
                </div>

                <div>
                    <label>Precio de venta</label>
                    <input
                        type="number"
                        required
                        value={precio_v}
                        onChange={(e) => setPrecio_v(e.target.value)}
                    />
                </div>

                <div>
                    <label>Stock mínimo</label>
                    <input
                        type="number"
                        value={stock_m}
                        onChange={(e) => setStock_m(e.target.value)}
                    />
                </div>

                {error && <p style={{ color: "red" }}>{error}</p>}
                {success && <p style={{ color: "green" }}>{success}</p>}

                <button type="submit" disabled={loading}>
                    {loading
                        ? modo === "crear" ? "Creando producto..." : "Actualizando producto..."
                        : modo === "crear" ? "Crear producto" : "Actualizar producto"}
                </button>
            </div>
        </form>
    );
}
