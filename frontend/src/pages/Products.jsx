import { useEffect, useState } from "react";
import api from "../services/api";
import Table from "../components/ui/Table";

export default function ProductList() {
  const [product, setProduct] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    async function cargarDatos() {
      setError("");

      try {
        const response = await api.get("/products/");
        setProduct(response.data);
      } catch (error) {
        console.log(error);
        setError("Error al cargar los productos");
      } finally {
        setLoading(false);
      }
    }

    cargarDatos();
  }, []);

  async function buttonPatch(producto_id, activo) {
    setActionError("");
    setUpdatingId(producto_id);

    try {
      const response = await api.patch(`/products/${producto_id}/status/`, {
        activo: !activo,
      });

      setProduct((productosActuales) =>
        productosActuales.map((producto) =>
          producto.producto_id === producto_id
            ? { ...producto, activo: response.data.activo }
            : producto,
        ),
      );
    } catch (err) {
      console.log(err.response?.data);
      setActionError("No se pudo modificar el estado del producto");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <>
      {actionError && <p style={{ color: "red" }}>{actionError}</p>}
      <h1 className="title">Productos en inventario</h1>

      {loading ? (
        <p>Cargando productos...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : product.length === 0 ? (
        <p>No hay productos registrados</p>
      ) : (
        <Table
          columnas={[
            "ID",
            "Nombre",
            "Categoría",
            "Stock actual",
            "Stock mínimo",
            "Estado",
          ]}
        >
          {product.map((producto) => {
            const estaActualizando = updatingId === producto.producto_id;

            return (
              <tr key={producto.producto_id}>
                <td>{producto.producto_id}</td>
                <td>{producto.nombre_producto}</td>
                <td>
                  {producto.category?.categoria_producto ?? "Sin categoría"}
                </td>
                <td>{producto.stock_actual}</td>
                <td>{producto.stock_minimo}</td>
                <td>
                  <button
                    type="button"
                    disabled={estaActualizando}
                    onClick={() =>
                      buttonPatch(producto.producto_id, producto.activo)
                    }
                  >
                    {estaActualizando
                      ? "Guardando..."
                      : producto.activo
                        ? "Desactivar"
                        : "Activar"}
                  </button>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
