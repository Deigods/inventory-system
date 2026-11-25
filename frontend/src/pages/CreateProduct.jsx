import { useState } from "react";
import api from "../services/api";

export default function CreateProduct() {
    const [nombre, setNombre] = useState("")
    const [categoria, setCategoria] = useState("")
    const [sku, setSku] = useState("")
    const [descripcion, setDescripcion] = useState("")
    const [activo, setActivo] = useState("true")
    const [precio_c, setPrecio_c] = useState("")
    const [precio_v, setPrecio_v] = useState("")
    const [stock_m, setStock_m] = useState("")

    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState("")

    const producto = {
        nombre_producto: nombre,
        categoria_id: Number(categoria),
        sku: sku,
        descripcion: descripcion.trim() || null,
        activo: activo === "true",
        precio_compra: Number(precio_c),
        precio_venta: Number(precio_v),
        stock_minimo: Number(stock_m)
    
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("")
        setSuccess("")
        setLoading(true)

        try {
            const response = await api.post("/products/", producto)
            setSuccess("¡Producto creado correctamente!")
            console.log(response)
        } catch (error) {
            const detail = error.response?.data?.detail;

            const mensaje = Array.isArray(detail)
                ? detail.map((item) => item.msg).join(", ")
                : detail || "No se pudo crear el producto";

            setError(mensaje);
        } finally {
            setLoading(false);
        }
    }

    return(
        <>
            <form onSubmit = {handleSubmit}>
                <div>
                    <div>
                        <label>Nombre del producto</label>
                        <input
                            id = "input_nombre"
                            type = "text"
                            autoComplete = "nombre_producto"
                            required
                            value = {nombre}
                            onChange = {(e) => setNombre(e.target.value)}
                        />
                    </div>
                    <div>
                        <label>Categoria del producto</label>
                        <input
                            id = "input_categoria"
                            type = "number"
                            autoComplete = "categoria_producto"
                            required
                            value = {categoria}
                            onChange = {(e) => setCategoria(e.target.value)}
                        />
                    </div>
                    <div>
                        <label>SKU del producto</label>
                        <input
                            id = "input_sku"
                            type = "text"
                            autoComplete = "sku_producto"
                            required
                            value = {sku}
                            onChange = {(e) => setSku(e.target.value)}
                        />
                    </div>
                    <div>
                        <label>Descripción del producto</label>
                        <input
                            id = "input_descripcion_producto"
                            type = "text"
                            autoComplete = "descripcion_producto"
                            value = {descripcion}
                            onChange = {(e) => setDescripcion(e.target.value)}
                        />
                    </div>
                    <div>
                        <label>Estado del producto</label>
                        <select name="activo" id="estado_producto" value = {activo} onChange = {(e) => setActivo(e.target.value)}>
                            <option value = "true">Activo</option>
                            <option value = "false">Inactivo</option>
                        </select>
                    </div>
                    <div>
                        <label>Precio de compra</label>
                        <input
                            id = "input_precio_compra"
                            type = "number"
                            autoComplete = "precio_compra_producto"
                            required
                            value = {precio_c}
                            onChange = {(e) => setPrecio_c(e.target.value)}
                        />
                    </div>
                    <div>
                        <label>Precio de venta</label>
                        <input
                            id = "input_precio_venta"
                            type = "number"
                            autoComplete = "precio_venta_producto"
                            required
                            value = {precio_v}
                            onChange = {(e) => setPrecio_v(e.target.value)}
                        />
                    </div>
                    <div>
                        <label>Stock mínimo</label>
                        <input
                            id = "input_stock_m_producto"
                            type = "number"
                            autoComplete = "nombre_producto"
                            value = {stock_m}
                            onChange = {(e) => setStock_m(e.target.value)}
                        />
                    </div>
                    {error && <p style={{ color: "red" }}>{error}</p>}
                    {success && <p style={{ color: "green" }}>{success}</p>}
                    <button type="submit" disabled = {loading}>
                        {loading ? "Creando producto" : "Crear producto"}
                    </button>
                </div>
            </form>
        </>
    )
}