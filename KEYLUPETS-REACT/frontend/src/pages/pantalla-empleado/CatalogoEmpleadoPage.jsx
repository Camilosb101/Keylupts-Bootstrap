// ============================================================
// CatalogoEmpleadoPage.jsx — Catálogo visto por el empleado
// ------------------------------------------------------------
// Muestra todos los productos (con imágenes) tal como los ve el
// empleado, resaltando el nivel de stock con cintas de color.
//
// Estados (useState):
//   - productos: lista cargada una vez con obtenerProductos().
//   - busqueda: texto para filtrar por nombre.
//   - categoriaActiva: píldora de categoría seleccionada.
//   - productoSeleccionado: producto abierto en el modal de detalle.
//
// La función obtenerBadgeStock() decide el color/etiqueta del stock:
// agotado (0), últimas unidades (<=3), limitado (<=10) o disponible.
// Es solo de consulta: el empleado no edita precios aquí.
// ============================================================
import { useState } from 'react';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import {
  CATEGORIAS,
  obtenerProductos,
  formatearPrecio,
  onErrorImagen,
} from '../../data/productosData';
import '../compartido-usuario-empleado-admin/empleado.css';

function obtenerBadgeStock(stock) {
  if (stock <= 0) {
    return { texto: 'Agotado', clase: 'bg-danger' };
  }
  if (stock <= 3) {
    return { texto: `Últimas ${stock} uds.`, clase: 'bg-danger' };
  }
  if (stock <= 10) {
    return { texto: `Stock limitado (${stock})`, clase: 'bg-warning text-dark' };
  }
  return { texto: `Stock: ${stock}`, clase: 'bg-success' };
}

function CatalogoEmpleadoPage() {
  const [productos] = useState(() => obtenerProductos());
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todo');
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const manejarCambioCategoria = (cat) => {
    setCategoriaActiva(cat);
  };

  const manejarBusqueda = (texto) => {
    setBusqueda(texto);
  };

  const abrirDetalle = (producto) => {
    setProductoSeleccionado(producto);
  };

  const cerrarDetalle = () => {
    setProductoSeleccionado(null);
  };

  // Solo se publican en catálogo los productos aprobados
  const productosPublicados = productos.filter(
    (item) => item.estado !== 'pendiente'
  );

  const productosFiltrados = productosPublicados.filter((item) => {
    const coincideCategoria =
      categoriaActiva === 'Todo' || item.categoria === categoriaActiva;
    const coincideTexto = item.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());
    return coincideCategoria && coincideTexto;
  });

  return (
    <>
      <SidebarEmpleado activa="catalogo" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4">
            <div>
              <p className="eyebrow">Catálogo del empleado</p>
              <h1>Productos disponibles</h1>
              <p className="descripcion">
                Consulta precios, categorías y disponibilidad sincronizada con inventario.
              </p>
            </div>
          </div>

          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-dark text-white border-dark">
                  <i className="bi bi-search" aria-hidden={true}></i>
                </span>
                <input
                  type="search"
                  className="form-control border-dark"
                  placeholder="Buscar producto..."
                  value={busqueda}
                  onChange={(e) => manejarBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-12 col-md-7 d-flex flex-wrap gap-2">
              {CATEGORIAS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`btn btn-sm ${
                    categoriaActiva === cat ? 'btn-dark' : 'btn-outline-dark'
                  }`}
                  onClick={() => manejarCambioCategoria(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {productosFiltrados.map((producto) => {
              const badgeStock = obtenerBadgeStock(producto.stock);
              // Marca visual cuando el producto está agotado o en últimas unidades
              const esCritico = producto.stock <= 3;
              return (
                <div className="col" key={producto.id}>
                  <article
                    className={`card h-100 border-0 shadow-sm rounded-4 card-catalogo-emp ${
                      esCritico ? 'card-stock-critico' : ''
                    }`}
                  >
                    {/* Imagen del producto para identificarlo visualmente */}
                    <div className="img-catalogo-emp">
                      <img
                        src={encodeURI(producto.imagen)}
                        alt={producto.nombre}
                        onError={onErrorImagen}
                      />
                      {/* Cinta de alerta cuando está agotado o por acabarse */}
                      {producto.stock <= 0 && (
                        <span className="cinta-stock cinta-agotado">Agotado</span>
                      )}
                      {producto.stock > 0 && producto.stock <= 3 && (
                        <span className="cinta-stock cinta-poracabar">Por acabarse</span>
                      )}
                    </div>

                    <div className="card-body d-flex flex-column justify-content-between p-4">
                      <div>
                        <div className="d-flex justify-content-between align-items-center mb-2 gap-2">
                          <span className="badge bg-dark">{producto.categoria}</span>
                          <span className={`badge ${badgeStock.clase}`}>
                            {badgeStock.texto}
                          </span>
                        </div>
                        <h2 className="h5 fw-bold mb-2">{producto.nombre}</h2>
                        <p className="text-muted small mb-3">{producto.descripcion}</p>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                        <span className="fw-bold fs-5">
                          {formatearPrecio(producto.precio)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm"
                          onClick={() => abrirDetalle(producto)}
                        >
                          Ver detalle
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {productoSeleccionado && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={cerrarDetalle}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <div>
                  <small className="text-white-50 d-block">
                    Código: {productoSeleccionado.id}
                  </small>
                  <h5 className="modal-title fw-bold">
                    {productoSeleccionado.nombre}
                  </h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={cerrarDetalle}
                ></button>
              </div>

              {/* Imagen del producto en el detalle */}
              <div className="img-detalle-emp">
                <img
                  src={encodeURI(productoSeleccionado.imagen)}
                  alt={productoSeleccionado.nombre}
                  onError={onErrorImagen}
                />
              </div>

              <div className="modal-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="badge bg-dark">
                    {productoSeleccionado.categoria}
                  </span>
                  <span
                    className={`badge ${
                      obtenerBadgeStock(productoSeleccionado.stock).clase
                    }`}
                  >
                    {obtenerBadgeStock(productoSeleccionado.stock).texto}
                  </span>
                </div>

                <p className="text-muted mb-4">
                  {productoSeleccionado.descripcion}
                </p>

                <div className="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center">
                  <span className="text-muted fw-semibold">Precio unitario:</span>
                  <span className="fs-4 fw-bold">
                    {formatearPrecio(productoSeleccionado.precio)}
                  </span>
                </div>
              </div>

              <div className="modal-footer border-0 pt-0 px-4 pb-4">
                <button
                  type="button"
                  className="btn btn-dark w-100"
                  onClick={cerrarDetalle}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CatalogoEmpleadoPage;