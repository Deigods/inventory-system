import { useState } from "react";

export default function ProviderForm({
  onSubmit,
  error,
  loading,
  success,
  datosIniciales,
  modo = "crear",
}) {
  const [razonSocial, setRazonSocial] = useState(datosIniciales?.razon_social ?? "",);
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
    <>
        <form onSubmit={handleSubmit}>
        <div>
            <label htmlFor="input_razon_social">Razón social</label>
            <input
            id="input_razon_social"
            type="text"
            autoComplete="organization"
            required
            value={razonSocial}
            onChange={(e) => setRazonSocial(e.target.value)}
            />
        </div>
        <div>
            <label htmlFor="input_rut">RUT</label>
            <input
            id="input_rut"
            type="text"
            autoComplete="off"
            required
            value={rut}
            onChange={(e) => setRut(e.target.value)}
            />
        </div>
        <div>
            <label htmlFor="input_email">Email</label>
            <input
            id="input_email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        <button type="submit" disabled={loading}>
            {loading
            ? modo === "crear"
                ? "Registrando proveedor..."
                : "Actualizando proveedor..."
            : modo === "crear"
                ? "Registrar proveedor"
                : "Actualizar proveedor"}
        </button>
        </form>
    </>
)}