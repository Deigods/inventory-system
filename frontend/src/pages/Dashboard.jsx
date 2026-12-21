import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/Dashboard.css";

const indicators = [
    {
        key: "total_productos",
        label: "Total productos",
        icon: "📦",
        color: "blue"
    },
    {
        key: "stock_sano",
        label: "Stock saludable",
        icon: "✓",
        color: "green"
    },
    {
        key: "stock_bajo",
        label: "Stock bajo",
        icon: "⚠",
        color: "orange"
    },
    {
        key: "agotados",
        label: "Productos agotados",
        icon: "!",
        color: "red"
    },
    {
        key: "valor_inventario",
        label: "Valor del inventario",
        icon: "$",
        color: "purple"
    }
];

function ProductCard({ label, value, icon, color }) {
    const formattedValue = label === "Valor del inventario"
        ? new Intl.NumberFormat("es-CL", {
            style: "currency",
            currency: "CLP",
            maximumFractionDigits: 0
        }).format(value ?? 0)
        : (value ?? 0);

    return (
        <div className="dashboardCard">
            <div className={`dashboardIcon ${color}`}>
                {icon}
            </div>

            <div>
                <p className="dashboardLabel">{label}</p>
                <h2 className="dashboardValue">{formattedValue}</h2>
            </div>
        </div>
    );
}

export default function Dashboard() {
    const [movements, setMovements] = useState([]);
    const [movementError, setMovementError] = useState("");
    const [inventory, setInventory] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [products, setProducts] = useState([]);
    const [productError, setProductError] = useState("");

    useEffect(() => {
        async function cargarDatos() {
            setError("");

            try {
                const response = await api.get("/dashboard/");
                setInventory(response.data);
            } catch (error) {
                console.log(error);
                setError("Error al cargar los datos del dashboard");
            } finally {
                setLoading(false);
            }

            try {
                const response = await api.get("/movements/");
                setMovements(response.data);
            } catch (error) {
                console.log(error);
                setMovementError("No se pudo cargar la actividad reciente");
            }

            try {
                const response = await api.get("/products/");
                setProducts(response.data);
            } catch (error) {
                console.log(error);
                setProductError("No se pudieron cargar las alertas de inventario");
            }
        }
        cargarDatos();
    }, []);

    const lowStockProducts = products.filter(
    product =>
        product.stock_actual > 0 &&
        product.stock_actual <= product.stock_minimo
    );

    const outOfStockProducts = products.filter(
        product => product.stock_actual === 0
    );

    const alertProducts = [...outOfStockProducts, ...lowStockProducts];

    return (
        <div className="dashboard">
            <div className="dashboardHeader">
                <div>
                    <h1>Dashboard</h1>
                    <p>Resumen general del inventario</p>
                </div>
            </div>

            {loading ? (
                <p>Cargando resumen...</p>
            ) : error ? (
                <p className="dashboardError">{error}</p>
            ) : (
                <>
                    <section className="dashboardGrid">
                        {indicators.map(item => (
                            <ProductCard
                                key={item.key}
                                label={item.label}
                                value={inventory[item.key]}
                                icon={item.icon}
                                color={item.color}
                            />
                        ))}
                    </section>

                    <section className="recentActivity">
                        <div className="sectionHeader">
                            <h2>Actividad reciente</h2>
                            <span>Últimos movimientos del inventario</span>
                        </div>

                        {movementError ? (
                            <p className="dashboardError">{movementError}</p>
                        ) : movements.length === 0 ? (
                            <p>No hay movimientos registrados.</p>
                        ) : (
                            <div className="activityList">
                                {movements.slice(0, 5).map((movement, index) => (
                                    <div className="activityItem" key={index}>
                                        <div className={`activityType ${movement.tipo}`}>
                                            {movement.tipo === "entrada" ? "↓" :
                                            movement.tipo === "salida" ? "↑" : "↔"}
                                        </div>

                                        <div className="activityInfo">
                                            <strong>{movement.producto}</strong>
                                            <span>{movement.tipo}</span>
                                        </div>

                                        <strong className={
                                            movement.cantidad > 0 ? "positive" : "negative"
                                        }>
                                            {movement.cantidad > 0 ? "+" : ""}
                                            {movement.cantidad}
                                        </strong>

                                        <span className="activityDate">
                                            {new Date(movement.fecha).toLocaleDateString("es-CL")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="inventoryAlerts">
                        <div className="sectionHeader">
                            <h2>Alertas de inventario</h2>
                            <span>Productos que requieren atención</span>
                        </div>

                        {productError ? (
                            <p className="dashboardError">{productError}</p>
                        ) : alertProducts.length === 0 ? (
                            <p className="noAlerts">
                                ✓ Todos los productos tienen niveles de stock adecuados.
                            </p>
                        ) : (
                            <div className="alertList">
                                {alertProducts.slice(0, 5).map(product => {
                                    const agotado = product.stock_actual === 0;

                                    return (
                                        <div className="alertItem" key={product.producto_id}>
                                            <div className={`alertIcon ${agotado ? "out" : "low"}`}>
                                                {agotado ? "!" : "⚠"}
                                            </div>

                                            <div className="alertInfo">
                                                <strong>{product.nombre_producto}</strong>
                                                <span>
                                                    {agotado ? "Producto agotado" : "Stock bajo"}
                                                </span>
                                            </div>

                                            <div className="alertStock">
                                                <strong>{product.stock_actual}</strong>
                                                <span>Actual</span>
                                            </div>

                                            <div className="alertStock">
                                                <strong>{product.stock_minimo}</strong>
                                                <span>Mínimo</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}
