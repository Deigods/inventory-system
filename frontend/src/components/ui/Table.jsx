export default function Table({ columnas, children }) {
    return (
        <div className="tableContainer">
            <table className="dataTable">
                <thead>
                    <tr>
                        {columnas.map((columna) => (
                            <th key={columna} scope="col">
                                {columna}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {children}
                </tbody>
            </table>
        </div>
    );
}