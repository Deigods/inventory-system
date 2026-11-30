import { useState } from "react";

export default function CategoryForm({
  onSubmit,
  error,
  loading,
  success,
  datosIniciales,
  modo = "crear",
}) {
  const [category, setCategory] = useState(
    datosIniciales?.categoria_producto ?? "",
  );

  const objeto = {
    categoria_producto: category,
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resultado = await onSubmit(objeto);

    if (resultado && modo === "crear") {
      setCategory("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Nombre de la categoría</label>
        <input
          id="input_categoria"
          type="text"
          autoComplete="nombre_categoria"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {success && <p style={{ color: "green" }}>{success}</p>}
      <button type="submit" disabled={loading}>
        {loading
          ? modo === "crear"
            ? "Creando categoría..."
            : "Actualizando categoría..."
          : modo === "crear"
            ? "Crear categoría"
            : "Actualizar la categoría"}
      </button>
    </form>
  );
}
