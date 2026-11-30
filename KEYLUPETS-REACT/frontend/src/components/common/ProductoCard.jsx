function ProductoCard({ producto }) {
  return (
    <div className="col">
      <article className="producto-card" id={producto.id}>
        <img src={producto.imagen} alt={producto.alt} />
        <div className="producto-contenido">
          <span className="categoria">{producto.categoria}</span>
          <h3>{producto.nombre}</h3>
          <p>{producto.descripcion}</p>
          <div className="producto-pie">
            <strong>{producto.precio}</strong>
          </div>
        </div>
      </article>
    </div>
  );
}

export default ProductoCard;