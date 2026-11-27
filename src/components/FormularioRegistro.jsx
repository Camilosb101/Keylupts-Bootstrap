import { useState } from "react";

function FormularioRegistro() {
    const[datos, setDatos] = useState({ nombre: "", ficha: ""});
    const[error, setError] = useState("");
    const manejarCambio = (e) => {
        setDatos({...datos, [e.target.name]: e.target.value });
    };
    //const manejarEnvio = (e) => {
        // // e.preventDefault();
        // console.log("Datos enviados:", datos);
   // };
    const manejarEnvio = (e) => {
        e.preventDefault();

        if (datos.nombre.trim() === ""){
            setError("El nombre es obligatorio");
            return;
        }
        setError("");
        console.log("Datos enviados", datos);
        setDatos({ nombre: "", ficha: "" });
    }
    return (
        <form onSubmit={manejarEnvio}>
            <div>
                <label>Nombre: </label>
                <input
                    type="text"
                    name="nombre"
                    value={datos.nombre}
                    onChange={manejarCambio}
                />
            </div>
            <div>
                <label>Ficha: </label>
            <input
                type="text"
                name="ficha"
                value={datos.ficha}
                onChange={manejarCambio}
                />
            </div>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button type="submit">Registrar</button>
        </form>
        
    );
}
            
export default FormularioRegistro;






