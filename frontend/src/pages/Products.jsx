import { useEffect, useState } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarDatos() {
      setError("");

      try {
        const response = await api.get("/products/");
        setProducts(response.data);
      } catch (error) {
        console.log(error);
        setError("Error al cargar los productos");
      } finally {
        setLoading(false);
      }
    }

    cargarDatos();
  }, []);

  return (
    <>
      <h1 className = "title">Productos en inventario</h1>

      {loading ? (
        <p>Cargando productos...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : products.length === 0 ? (
        <p>No hay productos registrados</p>
      ) : (
        <Table columnas={["ID", "Nombre", "Categoría", "Stock actual", "Stock mínimo", "Activo"]}>
            {products.map((producto) => (
                <tr key = {producto.producto_id}>
                    <td>{producto.producto_id}</td>
                    <td>{producto.nombre_producto}</td>
                    <td>{producto.category.categoria_producto}</td>
                    <td>{producto.stock_actual}</td>
                    <td>{producto.stock_minimo}</td>
                    <td>{producto.activo ? "Sí" : "No"}</td>
                </tr>
            ))}
        </Table>
      )}
    </>
  );
}
