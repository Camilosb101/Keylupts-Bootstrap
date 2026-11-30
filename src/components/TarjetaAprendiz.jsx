function TarjetaAprendiz({nombre, ficha, programa}) {
return (
    <div
        style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            padding: "16px",
            margin: "8px",
            width: "260px",
        }}    
    >
    <h3>{nombre}</h3>
    <p>Ficha: {ficha}</p>
    <p>Programa: {programa}</p>
    </div>
    );
}
export default TarjetaAprendiz;