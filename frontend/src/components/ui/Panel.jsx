export default function Panel({ children }) {
    return (
        <div
            className="panel"
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "16px",
                padding: "16px",
            }}
        >
            {children}
        </div>
    );
}