import { useState } from "react";

export default function ProviderForm({
    onSubmit,
    onCancel,
    error,
    loading,
    success,
    datosIniciales,
    modo = "crear",
}) {
    const [razonSocial, setRazonSocial] = useState(datosIniciales?.razon_social ?? "");
    const [rut, setRut] = useState(datosIniciales?.rut ?? "");
    const [email, setEmail] = useState(datosIniciales?.email ?? "");

    const proveedor = {
        razon_social: razonSocial,
        rut: rut,
        email: email,
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const resultado = await onSubmit(proveedor);

        if (resultado && modo === "crear") {
            setRazonSocial("");
            setRut("");
            setEmail("");
        }
    };

    return (
        <form className="formContainer" onSubmit={handleSubmit}>
            <h2>{modo === "crear" ? "Registrar proveedor" : "Editar proveedor"}</h2>
            <p className="formDescription">
                Completa los datos del proveedor.
            </p>

            <div className="formGroup">
                <label htmlFor="input_razon_social">Razón social</label>
                <input
                    id="input_razon_social"
                    type="text"
                    autoComplete="organization"
                    required
                    value={razonSocial}
                    onChange={(e) => setRazonSocial(e.target.value)}
                    placeholder="Ej. Comercializadora ABC"
                />
            </div>

            <div className="formGroup">
                <label htmlFor="input_rut">RUT</label>
                <input
                    id="input_rut"
                    type="text"
                    autoComplete="off"
                    required
                    value={rut}
                    onChange={(e) => setRut(e.target.value)}
                    placeholder="Ej. 12345678-9"
                />
            </div>

            <div className="formGroup">
                <label htmlFor="input_email">Email</label>
                <input
                    id="input_email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="proveedor@empresa.cl"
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
                <button className="btn btn-primary" type="submit" disabled={loading}>
                    {loading
                        ? modo === "crear" ? "Registrando proveedor..." : "Actualizando proveedor..."
                        : modo === "crear" ? "Registrar proveedor" : "Actualizar proveedor"}
                </button>
            </div>
        </form>
    );
}