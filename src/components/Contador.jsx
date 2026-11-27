import { useState } from "react";

function Contador() {
    const [cuenta, setCuenta] = useState(0);

    return (
        <div>
            <h2>Contador: {cuenta}</h2>
            <button onClick={() => setCuenta(cuenta + 1)}>Sumar</button>
            <button onClick={() => setCuenta(cuenta - 1)}>Restar</button>
            <button onClick={() => setCuenta(0)}>Reiniciar</button>
        </div>
    );
}

export default Contador;
