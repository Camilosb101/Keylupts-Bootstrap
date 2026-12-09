import { useState } from 'react';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import {
  CATEGORIAS,
  obtenerProductos,
  guardarProductos,
  formatearPrecio,
} from '../../data/productosData';
import '../compartido-usuario-empleado-admin/empleado.css';

function obtenerEstadoStock(stock) {
  if (stock <= 0) {
    return { texto: 'Agotado', badge: 'bg-danger', tipo: 'critico' };
  }
  if (stock <= 3) {
    return { texto: 'Últimas unidades', badge: 'bg-danger', tipo: 'critico' };
  }
  if (stock <= 10) {
    return { texto: 'Stock limitado', badge: 'bg-warning text-dark', tipo: 'limitado' };
  }
  return { texto: 'Stock suficiente', badge: 'bg-success', tipo: 'suficiente' };
}

function obtenerSiguienteId(lista) {
  const numeros = lista.map((item) => {
    const coincidencia = String(item.id).match(/\d+/);
    return coincidencia ? Number(coincidencia[0]) : 0;
  });
  const maximo = numeros.length > 0 ? Math.max(...numeros) : 0;
  return `PROD-${String(maximo + 1).padStart(2, '0')}`;
}

function InventarioEmpleadoPage({ rol = 'empleado' }) {
  const [productos, setProductos] = useState(() => obtenerProductos());
  const [busqueda, setBusqueda] = useState('');
  const [filtroStock, setFiltroStock] = useState('todos');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);
  const [notificacionPendiente, setNotificacionPendiente] = useState('');

  // Campos del formulario para añadir o editar producto
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Comida');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');

  const actualizarLista = (nuevaLista) => {
    setProductos(nuevaLista);
    guardarProductos(nuevaLista);
  };

  const abrirModalNuevo = () => {
    setProductoEditando(null);
    setNombre('');
    setCategoria('Comida');
    setDescripcion('');
    setPrecio('');
    setStock('');
    setMostrarModal(true);
  };

  const abrirModalEditar = (prod) => {
    setProductoEditando(prod);
    setNombre(prod.nombre);
    setCategoria(prod.categoria);
    setDescripcion(prod.descripcion || '');
    setPrecio(String(prod.precio));
    setStock(String(prod.stock));
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setProductoEditando(null);
  };

  const cambiarStock = (id, cambio) => {
    const nuevaLista = productos.map((prod) => {
      if (prod.id !== id) return prod;
      const nuevoStock = Math.max(0, Number(prod.stock) + cambio);
      return { ...prod, stock: nuevoStock };
    });
    actualizarLista(nuevaLista);
  };

  const eliminarProducto = (prod) => {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar "${prod.nombre}" (${prod.id}) del inventario?`
    );
    if (!confirmado) return;
    actualizarLista(productos.filter((item) => item.id !== prod.id));
  };

  const aprobarProducto = (id) => {
    const nuevaLista = productos.map((prod) =>
      prod.id === id ? { ...prod, estado: 'aprobado' } : prod
    );
    actualizarLista(nuevaLista);
  };

  const rechazarProducto = (id) => {
    const nuevaLista = productos.filter((prod) => prod.id !== id);
    actualizarLista(nuevaLista);
  };

  const manejarGuardarProducto = (e) => {
    e.preventDefault();
    if (!nombre.trim() || precio === '') return;

    if (productoEditando) {
      const nuevaLista = productos.map((prod) => {
        if (prod.id !== productoEditando.id) return prod;
        return {
          ...prod,
          nombre: nombre.trim(),
          categoria,
          descripcion:
            descripcion.trim() || 'Producto registrado desde el módulo de inventario.',
          precio: Number(precio),
          stock: Math.max(0, Number(stock) || 0),
        };
      });
      actualizarLista(nuevaLista);
      cerrarModal();
      return;
    }

    const estadoInicial = rol === 'admin' ? 'aprobado' : 'pendiente';

    const nuevoProducto = {
      id: obtenerSiguienteId(productos),
      nombre: nombre.trim(),
      categoria,
      descripcion:
        descripcion.trim() || 'Producto registrado desde el módulo de inventario.',
      precio: Number(precio),
      stock: Math.max(0, Number(stock) || 0),
      estado: estadoInicial,
    };

    actualizarLista([nuevoProducto, ...productos]);

    if (estadoInicial === 'pendiente') {
      setNotificacionPendiente(
        `"${nuevoProducto.nombre}" fue enviado y está pendiente por aprobación del administrador antes de publicarse en el catálogo.`
      );
    }

    cerrarModal();
  };

  const totalSuficiente = productos.filter((p) => p.stock > 10).length;
  const totalLimitado = productos.filter((p) => p.stock > 3 && p.stock <= 10).length;
  const totalCritico = productos.filter((p) => p.stock <= 3).length;
  const totalPendientes = productos.filter((p) => p.estado === 'pendiente').length;

  const productosFiltrados = productos.filter((prod) => {
    const coincideTexto =
      prod.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      prod.id.toLowerCase().includes(busqueda.toLowerCase()) ||
      prod.categoria.toLowerCase().includes(busqueda.toLowerCase());

    if (!coincideTexto) return false;
    if (filtroStock === 'todos') return true;
    if (filtroStock === 'pendiente') return prod.estado === 'pendiente';
    return obtenerEstadoStock(prod.stock).tipo === filtroStock;
  });

  return (
    <>
      {rol === 'admin' ? (
        <SidebarAdmin activa="inventario" />
      ) : (
        <SidebarEmpleado activa="inventario" />
      )}

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Inventario</h1>
              <p className="descripcion mb-0">
                Consulta y control de existencias en tiempo real de KeyluPets.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-dark px-4 py-2 rounded-3"
              onClick={abrirModalNuevo}
            >
              <i className="bi bi-plus-circle me-2" aria-hidden={true}></i>
              Añadir producto
            </button>
          </div>

          {/* Notificación amarilla cuando hay productos pendientes por aprobación */}
          {(notificacionPendiente || totalPendientes > 0) && (
            <div
              className="alert alert-warning border-warning d-flex justify-content-between align-items-center rounded-4 shadow-sm mb-4"
              role="alert"
            >
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-clock-history fs-5"></i>
                <div>
                  <strong>Pendiente por aprobación: </strong>
                  {notificacionPendiente ||
                    `Tienes ${totalPendientes} producto(s) en espera de autorización del administrador para aparecer en el catálogo.`}
                </div>
              </div>
              {notificacionPendiente && (
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar aviso"
                  onClick={() => setNotificacionPendiente('')}
                ></button>
              )}
            </div>
          )}

          {/* Tarjetas resumen del semáforo */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                <small className="text-muted">Total en inventario</small>
                <span className="fs-3 fw-bold">{productos.length}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-success">
                <small className="text-success fw-semibold">Stock suficiente</small>
                <span className="fs-3 fw-bold text-success">{totalSuficiente}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-warning">
                <small className="text-warning-emphasis fw-semibold">Stock limitado</small>
                <span className="fs-3 fw-bold text-warning-emphasis">{totalLimitado}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-danger">
                <small className="text-danger fw-semibold">Agotado / Últimas 3</small>
                <span className="fs-3 fw-bold text-danger">{totalCritico}</span>
              </div>
            </div>
          </div>

          {/* Buscador y filtros */}
          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-dark text-white border-dark">
                  <i className="bi bi-search" aria-hidden={true}></i>
                </span>
                <input
                  type="search"
                  className="form-control border-dark"
                  placeholder="Buscar por nombre, código o categoría..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-12 col-md-7 d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'todos' ? 'btn-dark' : 'btn-outline-dark'
                }`}
                onClick={() => setFiltroStock('todos')}
              >
                Todos
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'suficiente' ? 'btn-success' : 'btn-outline-success'
                }`}
                onClick={() => setFiltroStock('suficiente')}
              >
                Suficiente
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'limitado' ? 'btn-warning' : 'btn-outline-warning'
                }`}
                onClick={() => setFiltroStock('limitado')}
              >
                Limitado
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'critico' ? 'btn-danger' : 'btn-outline-danger'
                }`}
                onClick={() => setFiltroStock('critico')}
              >
                Agotado / Últimas 3
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'pendiente'
                    ? 'btn-warning text-dark'
                    : 'btn-outline-secondary'
                }`}
                onClick={() => setFiltroStock('pendiente')}
              >
                Pendientes ({totalPendientes})
              </button>
            </div>
          </div>

          {/* Tabla de inventario */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>Código</th>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th className="text-center">Unidades</th>
                    <th>Nivel de stock</th>
                    <th>Publicación</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-muted">
                        No hay productos que coincidan con este filtro.
                      </td>
                    </tr>
                  ) : (
                    productosFiltrados.map((prod) => {
                      const estadoStock = obtenerEstadoStock(prod.stock);
                      const esPendiente = prod.estado === 'pendiente';

                      return (
                        <tr
                          key={prod.id}
                          className={esPendiente ? 'table-warning' : ''}
                        >
                          <td className="fw-semibold text-nowrap">{prod.id}</td>
                          <td>
                            <div className="fw-bold">{prod.nombre}</div>
                            <small className="text-muted">{prod.descripcion}</small>
                          </td>
                          <td>
                            <span className="badge bg-dark">{prod.categoria}</span>
                          </td>
                          <td className="fw-semibold text-nowrap">
                            {formatearPrecio(prod.precio)}
                          </td>
                          <td className="text-center text-nowrap">
                            <div className="d-inline-flex align-items-center gap-2">
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm py-0 px-2"
                                onClick={() => cambiarStock(prod.id, -1)}
                                aria-label="Restar unidad"
                              >
                                -
                              </button>
                              <span className="fw-bold" style={{ minWidth: '28px' }}>
                                {prod.stock}
                              </span>
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm py-0 px-2"
                                onClick={() => cambiarStock(prod.id, 1)}
                                aria-label="Sumar unidad"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${estadoStock.badge} px-3 py-2`}>
                              {estadoStock.texto}
                            </span>
                          </td>
                          <td>
                            {esPendiente ? (
                              <div className="d-flex flex-column gap-1">
                                <span className="badge bg-warning text-dark">
                                  <i className="bi bi-hourglass-split me-1"></i>
                                  Pendiente por aprobación
                                </span>
                                {rol === 'admin' && (
                                  <div className="d-flex gap-1 mt-1">
                                    <button
                                      type="button"
                                      className="btn btn-success btn-sm py-0 px-2"
                                      onClick={() => aprobarProducto(prod.id)}
                                    >
                                      Aprobar
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger btn-sm py-0 px-2"
                                      onClick={() => rechazarProducto(prod.id)}
                                    >
                                      Rechazar
                                    </button>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="badge bg-success-subtle text-success border border-success">
                                <i className="bi bi-check-circle me-1"></i>
                                En catálogo
                              </span>
                            )}
                          </td>
                          <td className="text-end text-nowrap">
                            <div className="d-inline-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm"
                                title="Editar producto"
                                aria-label={`Editar ${prod.nombre}`}
                                onClick={() => abrirModalEditar(prod)}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                title="Eliminar producto"
                                aria-label={`Eliminar ${prod.nombre}`}
                                onClick={() => eliminarProducto(prod)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal para añadir o editar producto */}
      {mostrarModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={cerrarModal}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">
                  {productoEditando
                    ? `Editar producto (${productoEditando.id})`
                    : 'Añadir producto al inventario'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={cerrarModal}
                ></button>
              </div>

              <form onSubmit={manejarGuardarProducto}>
                <div className="modal-body p-4">
                  {!productoEditando && rol !== 'admin' && (
                    <div className="alert alert-warning py-2 small rounded-3">
                      <i className="bi bi-info-circle me-1"></i>
                      El producto quedará en estado <strong>Pendiente por aprobación</strong> hasta que el administrador lo autorice.
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre del producto</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Correa retráctil para perro"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Categoría</label>
                      <select
                        className="form-select"
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                      >
                        {CATEGORIAS.filter((c) => c !== 'Todo').map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold">Precio ($)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="15000"
                        value={precio}
                        onChange={(e) => setPrecio(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold">Stock</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="10"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">Descripción</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Detalles breves del producto..."
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={cerrarModal}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    {productoEditando ? 'Guardar cambios' : 'Guardar producto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default InventarioEmpleadoPage;