import { useState } from 'react';
import SidebarEmpleado from '../components/common/SidebarEmpleado';
import './empleado.css';

const PRODUCTOS_INICIALES = [
  {
    id: 'PROD-01',
    nombre: 'Alimento para gato',
    categoria: 'Comida',
    descripcion: 'Nutrición completa para mantenerlo activo.',
    precio: '$18.500',
    stock: 24,
  },
  {
    id: 'PROD-02',
    nombre: 'Alimento para perro',
    categoria: 'Comida',
    descripcion: 'Comida balanceada para perros adultos.',
    precio: '$24.900',
    stock: 15,
  },
  {
    id: 'PROD-03',
    nombre: 'Collar para gato',
    categoria: 'Accesorios',
    descripcion: 'Diseño cómodo y resistente para diario.',
    precio: '$12.300',
    stock: 8,
  },
  {
    id: 'PROD-04',
    nombre: 'Pelota interactiva',
    categoria: 'Juguetes',
    descripcion: 'Ideal para actividad y entretenimiento.',
    precio: '$9.800',
    stock: 30,
  },
  {
    id: 'PROD-05',
    nombre: 'Vitamina para mascota',
    categoria: 'Salud',
    descripcion: 'Complemento para bienestar y energía.',
    precio: '$15.700',
    stock: 5,
  },
  {
    id: 'PROD-06',
    nombre: 'Cama para perro',
    categoria: 'Accesorios',
    descripcion: 'Confort para descanso y relajación.',
    precio: '$32.400',
    stock: 11,
  },
];

const CATEGORIAS = ['Todo', 'Comida', 'Accesorios', 'Juguetes', 'Salud'];

function CatalogoEmpleadoPage() {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todo');
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const manejarCambioCategoria = (cat) => {
    setCategoriaActiva(cat);
    console.log('[GET /api/empleado/catalogo] Filtro categoría:', cat);
  };

  const manejarBusqueda = (texto) => {
    setBusqueda(texto);
    console.log('[GET /api/empleado/catalogo] Búsqueda:', texto);
  };

  const abrirDetalle = (producto) => {
    console.log('[GET /api/empleado/producto]', producto);
    setProductoSeleccionado(producto);
  };

  const cerrarDetalle = () => {
    setProductoSeleccionado(null);
  };

  const productosFiltrados = PRODUCTOS_INICIALES.filter((item) => {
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
                Consulta precios, categorías y disponibilidad en tienda.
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
            {productosFiltrados.map((producto) => (
              <div className="col" key={producto.id}>
                <article className="card h-100 border-0 shadow-sm rounded-4">
                  <div className="card-body d-flex flex-column justify-content-between p-4">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-dark">{producto.categoria}</span>
                        <small className="text-muted">Stock: {producto.stock}</small>
                      </div>
                      <h2 className="h5 fw-bold mb-2">{producto.nombre}</h2>
                      <p className="text-muted small mb-3">{producto.descripcion}</p>
                    </div>

                    <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                      <span className="fw-bold fs-5">{producto.precio}</span>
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
            ))}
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

              <div className="modal-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="badge bg-dark">
                    {productoSeleccionado.categoria}
                  </span>
                  <span
                    className={`badge ${
                      productoSeleccionado.stock <= 8
                        ? 'bg-warning text-dark'
                        : 'bg-secondary'
                    }`}
                  >
                    Stock disponible: {productoSeleccionado.stock} unidades
                  </span>
                </div>

                <p className="text-muted mb-4">
                  {productoSeleccionado.descripcion}
                </p>

                <div className="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center">
                  <span className="text-muted fw-semibold">Precio unitario:</span>
                  <span className="fs-4 fw-bold">
                    {productoSeleccionado.precio}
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