import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import '../compartido-usuario-empleado-admin/empleado.css';

const PRODUCTOS_INICIALES = [
  { id: 'PROD-01', nombre: 'Alimento para gato', categoria: 'Comida', precio: 18500, stock: 24 },
  { id: 'PROD-02', nombre: 'Alimento para perro', categoria: 'Comida', precio: 24900, stock: 15 },
  { id: 'PROD-03', nombre: 'Collar para gato', categoria: 'Accesorios', precio: 12300, stock: 8 },
  { id: 'PROD-04', nombre: 'Pelota interactiva', categoria: 'Juguetes', precio: 9800, stock: 30 },
  { id: 'PROD-05', nombre: 'Vitamina para mascota', categoria: 'Salud', precio: 15700, stock: 5 },
  { id: 'PROD-06', nombre: 'Cama para perro', categoria: 'Accesorios', precio: 32400, stock: 11 },
];

export default function CatalogoAdminPage() {
  const [productos, setProductos] = useState(PRODUCTOS_INICIALES);
  const [busqueda, setBusqueda] = useState('');
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaCategoria, setNuevaCategoria] = useState('Comida');
  const [nuevoPrecio, setNuevoPrecio] = useState('');

  const agregarProducto = (e) => {
    e.preventDefault();
    if (!nuevoNombre.trim() || !nuevoPrecio) return;

    const nuevo = {
      id: `PROD-0${productos.length + 1}`,
      nombre: nuevoNombre.trim(),
      categoria: nuevaCategoria,
      precio: Number(nuevoPrecio),
      stock: 10,
    };

    setProductos([nuevo, ...productos]);
    console.log('[POST /api/admin/productos] Producto creado:', nuevo);
    setNuevoNombre('');
    setNuevoPrecio('');
  };

  const eliminarProducto = (id) => {
    setProductos(productos.filter((p) => p.id !== id));
    console.log('[DELETE /api/admin/productos] Producto eliminado:', id);
  };

  const filtrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <>
      <SidebarAdmin activa="catalogo" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Catálogo de Productos</h1>
              <p className="descripcion">Administra los productos visibles en la tienda.</p>
            </div>
          </div>

          {/* Formulario rápido para agregar producto */}
          <form onSubmit={agregarProducto} className="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <h2 className="h6 fw-bold mb-3">Agregar nuevo producto</h2>
            <div className="row g-3">
              <div className="col-12 col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nombre del producto"
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  required
                />
              </div>
              <div className="col-12 col-md-3">
                <select
                  className="form-select"
                  value={nuevaCategoria}
                  onChange={(e) => setNuevaCategoria(e.target.value)}
                >
                  <option value="Comida">Comida</option>
                  <option value="Accesorios">Accesorios</option>
                  <option value="Juguetes">Juguetes</option>
                  <option value="Salud">Salud</option>
                </select>
              </div>
              <div className="col-12 col-md-3">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Precio ($)"
                  value={nuevoPrecio}
                  onChange={(e) => setNuevoPrecio(e.target.value)}
                  required
                />
              </div>
              <div className="col-12 col-md-2 d-grid">
                <button type="submit" className="btn btn-dark">
                  <i className="bi bi-plus-lg me-1"></i> Crear
                </button>
              </div>
            </div>
          </form>

          {/* Buscador */}
          <div className="mb-4" style={{ maxWidth: '400px' }}>
            <input
              type="search"
              className="form-control"
              placeholder="Buscar producto por nombre..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          {/* Grilla de productos */}
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {filtrados.map((prod) => (
              <div className="col" key={prod.id}>
                <article className="card h-100 border-0 shadow-sm rounded-4 p-4 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-dark">{prod.categoria}</span>
                      <small className="text-muted">Stock: {prod.stock}</small>
                    </div>
                    <h3 className="h5 fw-bold mb-1">{prod.nombre}</h3>
                    <p className="text-muted small mb-3">Código: {prod.id}</p>
                  </div>
                  <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                    <span className="fw-bold fs-5">${prod.precio.toLocaleString('es-CO')}</span>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => eliminarProducto(prod.id)}
                    >
                      <i className="bi bi-trash"></i> Eliminar
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}