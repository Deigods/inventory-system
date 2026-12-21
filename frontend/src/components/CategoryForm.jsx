import { useState } from "react";

export default function CategoryForm({
    onSubmit,
    onCancel,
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
        <form className="formContainer" onSubmit={handleSubmit}>
            <h2>{modo === "crear" ? "Crear categoría" : "Editar categoría"}</h2>

            <div className="formGroup">
                <label htmlFor="input_categoria">Nombre de la categoría</label>

                <input
                    id="input_categoria"
                    type="text"
                    autoComplete="off"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Ej. Electrónica"
                />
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
                            ? "Creando categoría..."
                            : "Actualizando categoría..."
                        : modo === "crear"
                          ? "Crear categoría"
                          : "Actualizar categoría"}
                </button>
            </div>
        </form>
    );
}
