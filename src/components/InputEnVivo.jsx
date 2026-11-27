import { useState } from "react";

function InputEnVivo() {
    const [texto, setTexto] = useState("");

    return (
        <div>
            <input
                type="text"
                placeholder="Escribe algo..."
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
            />
            <p>Escribiste: {texto}</p>
        </div>
    );
}
export default InputEnVivo;