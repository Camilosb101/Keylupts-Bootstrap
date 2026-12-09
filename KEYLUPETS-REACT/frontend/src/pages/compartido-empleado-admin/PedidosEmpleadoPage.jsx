import { useState } from 'react';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import { obtenerProductos, formatearPrecio } from '../../data/productosData';
import '../compartido-usuario-empleado-admin/empleado.css';

export const ESTADOS_PEDIDO = [
  'Pendiente',
  'En preparación',
  'Enviado',
  'Entregado',
  'Cancelado',
];

const PEDIDOS_INICIALES = [
  {
    id: 'PED-001',
    cliente: 'Camila Herrera',
    telefono: '311 482 9012',
    entrega: 'Domicilio - Sector Porvenir',
    fecha: '2026-12-07',
    producto: 'Alimento para gato',
    cantidad: 2,
    total: 37000,
    estado: 'Pendiente',
    notas: 'Entregar en portería.',
  },
  {
    id: 'PED-002',
    cliente: 'Mateo Rojas',
    telefono: '320 715 3340',
    entrega: 'Recoge en tienda',
    fecha: '2026-12-07',
    producto: 'Alimento para perro',
    cantidad: 1,
    total: 24900,
    estado: 'En preparación',
    notas: 'Cliente pasa después de las 4:00 p. m.',
  },
  {
    id: 'PED-003',
    cliente: 'Valentina Suárez',
    telefono: '314 902 1185',
    entrega: 'Domicilio - Ciudad Verde',
    fecha: '2026-12-06',
    producto: 'Cama para perro',
    cantidad: 1,
    total: 32400,
    estado: 'Enviado',
    notas: 'Llamar al llegar.',
  },
  {
    id: 'PED-004',
    cliente: 'Sebastián Díaz',
    telefono: '300 623 7741',
    entrega: 'Recoge en tienda',
    fecha: '2026-12-05',
    producto: 'Pelota interactiva',
    cantidad: 3,
    total: 29400,
    estado: 'Entregado',
    notas: 'Pagado en efectivo.',
  },
  {
    id: 'PED-005',
    cliente: 'Juliana Pardo',
    telefono: '318 209 5510',
    entrega: 'Domicilio - San Mateo',
    fecha: '2026-12-07',
    producto: 'Vitamina para mascota',
    cantidad: 2,
    total: 31400,
    estado: 'Pendiente',
    notas: 'Confirmar dirección antes de despachar.',
  },
];

const STORAGE_PEDIDOS = 'keylupets_pedidos_v1';

export function obtenerPedidos() {
  try {
    const guardados = localStorage.getItem(STORAGE_PEDIDOS);
    if (guardados) {
      return JSON.parse(guardados);
    }
  } catch (error) {
    console.error('Error leyendo pedidos:', error);
  }
  localStorage.setItem(STORAGE_PEDIDOS, JSON.stringify(PEDIDOS_INICIALES));
  return PEDIDOS_INICIALES;
}

function obtenerBadgeEstado(estado) {
  switch (estado) {
    case 'Pendiente':
      return 'bg-warning text-dark';
    case 'En preparación':
      return 'bg-info text-dark';
    case 'Enviado':
      return 'bg-primary';
    case 'Entregado':
      return 'bg-success';
    case 'Cancelado':
      return 'bg-danger';
    default:
      return 'bg-secondary';
  }
}

function obtenerSiguienteCodigo(lista) {
  const numeros = lista.map((item) => {
    const coincidencia = String(item.id).match(/\d+/);
    return coincidencia ? Number(coincidencia[0]) : 0;
  });
  const maximo = numeros.length > 0 ? Math.max(...numeros) : 0;
  return `PED-${String(maximo + 1).padStart(3, '0')}`;
}

function PedidosEmpleadoPage({ rol = 'empleado' }) {
  const productosDisponibles = obtenerProductos().filter(
    (p) => p.estado !== 'pendiente'
  );

  const [pedidos, setPedidos] = useState(() => obtenerPedidos());
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [pedidoDetalle, setPedidoDetalle] = useState(null);
  const [mostrarModalNuevo, setMostrarModalNuevo] = useState(false);

  // Campos del formulario para nuevo pedido
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [entrega, setEntrega] = useState('Recoge en tienda');
  const [productoId, setProductoId] = useState(productosDisponibles[0]?.id || '');
  const [cantidad, setCantidad] = useState('1');
  const [notas, setNotas] = useState('');

  const guardarPedidos = (nuevaLista) => {
    setPedidos(nuevaLista);
    localStorage.setItem(STORAGE_PEDIDOS, JSON.stringify(nuevaLista));
  };

  const cambiarEstado = (id, nuevoEstado) => {
    const nuevaLista = pedidos.map((ped) =>
      ped.id === id ? { ...ped, estado: nuevoEstado } : ped
    );
    guardarPedidos(nuevaLista);

    if (pedidoDetalle && pedidoDetalle.id === id) {
      setPedidoDetalle({ ...pedidoDetalle, estado: nuevoEstado });
    }
  };

  const eliminarPedido = (ped) => {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar el pedido ${ped.id} de ${ped.cliente}?`
    );
    if (!confirmado) return;
    guardarPedidos(pedidos.filter((item) => item.id !== ped.id));
    if (pedidoDetalle?.id === ped.id) {
      setPedidoDetalle(null);
    }
  };

  const manejarCrearPedido = (e) => {
    e.preventDefault();
    if (!cliente.trim()) return;

    const prodElegido =
      productosDisponibles.find((p) => p.id === productoId) ||
      productosDisponibles[0];

    const cantNum = Math.max(1, Number(cantidad) || 1);
    const precioUnitario = Number(prodElegido?.precio || 0);
    const hoy = new Date().toISOString().split('T')[0];

    const nuevoPedido = {
      id: obtenerSiguienteCodigo(pedidos),
      cliente: cliente.trim(),
      telefono: telefono.trim() || 'Sin teléfono',
      entrega: entrega.trim() || 'Recoge en tienda',
      fecha: hoy,
      producto: prodElegido?.nombre || 'Producto general',
      cantidad: cantNum,
      total: precioUnitario * cantNum,
      estado: 'Pendiente',
      notas: notas.trim() || 'Sin observaciones.',
    };

    guardarPedidos([nuevoPedido, ...pedidos]);
    setCliente('');
    setTelefono('');
    setEntrega('Recoge en tienda');
    setCantidad('1');
    setNotas('');
    setMostrarModalNuevo(false);
  };

  const totalPendientes = pedidos.filter((p) => p.estado === 'Pendiente').length;
  const totalEnProceso = pedidos.filter(
    (p) => p.estado === 'En preparación' || p.estado === 'Enviado'
  ).length;
  const totalEntregados = pedidos.filter((p) => p.estado === 'Entregado').length;

  const pedidosFiltrados = pedidos.filter((ped) => {
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      ped.id.toLowerCase().includes(texto) ||
      ped.cliente.toLowerCase().includes(texto) ||
      ped.producto.toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' || ped.estado === filtroEstado;

    return coincideTexto && coincideEstado;
  });

  const productoSeleccionadoForm = productosDisponibles.find(
    (p) => p.id === productoId
  );
  const totalEstimado =
    Number(productoSeleccionadoForm?.precio || 0) *
    Math.max(1, Number(cantidad) || 1);

  return (
    <>
      {rol === 'admin' ? (
        <SidebarAdmin activa="pedidos" />
      ) : (
        <SidebarEmpleado activa="pedidos" />
      )}

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Pedidos</h1>
              <p className="descripcion mb-0">
                Seguimiento y control del estado de pedidos de KeyluPets.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-dark px-4 py-2 rounded-3"
              onClick={() => setMostrarModalNuevo(true)}
            >
              <i className="bi bi-bag-plus me-2" aria-hidden={true}></i>
              Nuevo pedido
            </button>
          </div>

          {/* Tarjetas resumen */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                <small className="text-muted">Total pedidos</small>
                <span className="fs-3 fw-bold">{pedidos.length}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-warning">
                <small className="text-warning-emphasis fw-semibold">Pendientes</small>
                <span className="fs-3 fw-bold text-warning-emphasis">
                  {totalPendientes}
                </span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-primary">
                <small className="text-primary fw-semibold">En proceso</small>
                <span className="fs-3 fw-bold text-primary">{totalEnProceso}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-success">
                <small className="text-success fw-semibold">Entregados</small>
                <span className="fs-3 fw-bold text-success">{totalEntregados}</span>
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
                  placeholder="Buscar por código, cliente o producto..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-12 col-md-7 d-flex flex-wrap gap-2">
              {['Todos', ...ESTADOS_PEDIDO].map((estado) => (
                <button
                  key={estado}
                  type="button"
                  className={`btn btn-sm ${
                    filtroEstado === estado ? 'btn-dark' : 'btn-outline-dark'
                  }`}
                  onClick={() => setFiltroEstado(estado)}
                >
                  {estado}
                </button>
              ))}
            </div>
          </div>

          {/* Tabla de pedidos */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>Código</th>
                    <th>Cliente</th>
                    <th>Producto</th>
                    <th>Fecha</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">
                        No hay pedidos que coincidan con este filtro.
                      </td>
                    </tr>
                  ) : (
                    pedidosFiltrados.map((ped) => (
                      <tr key={ped.id}>
                        <td className="fw-semibold text-nowrap">{ped.id}</td>
                        <td>
                          <div className="fw-bold">{ped.cliente}</div>
                          <small className="text-muted">{ped.entrega}</small>
                        </td>
                        <td>
                          <div>{ped.producto}</div>
                          <small className="text-muted">
                            Cantidad: {ped.cantidad} ud(s).
                          </small>
                        </td>
                        <td className="text-nowrap">{ped.fecha}</td>
                        <td className="fw-semibold text-nowrap">
                          {formatearPrecio(ped.total)}
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            style={{ minWidth: '145px' }}
                            value={ped.estado}
                            onChange={(e) => cambiarEstado(ped.id, e.target.value)}
                            aria-label={`Cambiar estado de ${ped.id}`}
                          >
                            {ESTADOS_PEDIDO.map((est) => (
                              <option key={est} value={est}>
                                {est}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="text-end text-nowrap">
                          <div className="d-inline-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-outline-dark btn-sm"
                              title="Ver detalle"
                              onClick={() => setPedidoDetalle(ped)}
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              title="Eliminar pedido"
                              onClick={() => eliminarPedido(ped)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal detalle del pedido */}
      {pedidoDetalle && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setPedidoDetalle(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <div>
                  <small className="text-white-50 d-block">
                    Pedido {pedidoDetalle.id} • {pedidoDetalle.fecha}
                  </small>
                  <h5 className="modal-title fw-bold">{pedidoDetalle.cliente}</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setPedidoDetalle(null)}
                ></button>
              </div>

              <div className="modal-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="text-muted small">Estado actual</span>
                  <span
                    className={`badge ${obtenerBadgeEstado(
                      pedidoDetalle.estado
                    )} px-3 py-2`}
                  >
                    {pedidoDetalle.estado}
                  </span>
                </div>

                <ul className="list-group list-group-flush mb-3">
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span className="text-muted">Teléfono</span>
                    <span className="fw-semibold">{pedidoDetalle.telefono}</span>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span className="text-muted">Entrega</span>
                    <span className="fw-semibold">{pedidoDetalle.entrega}</span>
                  </li>
                  {/* Si el pedido viene del carrito del cliente trae varios productos (items) */}
                  {pedidoDetalle.items && pedidoDetalle.items.length > 0 ? (
                    <li className="list-group-item px-0">
                      <span className="text-muted d-block small mb-2">Productos</span>
                      <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                        {pedidoDetalle.items.map((item) => (
                          <li
                            key={item.id}
                            className="d-flex justify-content-between small"
                          >
                            <span>
                              {item.cantidad}x {item.nombre}
                            </span>
                            <strong>{formatearPrecio(item.precio * item.cantidad)}</strong>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li className="list-group-item px-0 d-flex justify-content-between">
                      <span className="text-muted">Producto</span>
                      <span className="fw-semibold">
                        {pedidoDetalle.producto} (x{pedidoDetalle.cantidad})
                      </span>
                    </li>
                  )}
                  <li className="list-group-item px-0">
                    <span className="text-muted d-block small">Observaciones</span>
                    <span>{pedidoDetalle.notas}</span>
                  </li>
                </ul>

                <div className="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center">
                  <span className="text-muted fw-semibold">Total del pedido:</span>
                  <span className="fs-4 fw-bold">
                    {formatearPrecio(pedidoDetalle.total)}
                  </span>
                </div>
              </div>

              <div className="modal-footer border-0 pt-0 px-4 pb-4">
                <button
                  type="button"
                  className="btn btn-dark w-100"
                  onClick={() => setPedidoDetalle(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal nuevo pedido */}
      {mostrarModalNuevo && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMostrarModalNuevo(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">Registrar nuevo pedido</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarModalNuevo(false)}
                ></button>
              </div>

              <form onSubmit={manejarCrearPedido}>
                <div className="modal-body p-4">
                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-7">
                      <label className="form-label fw-semibold">Nombre del cliente</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: Laura Martínez"
                        value={cliente}
                        onChange={(e) => setCliente(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-5">
                      <label className="form-label fw-semibold">Teléfono</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: 310 555 1234"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Modalidad / Dirección</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Recoge en tienda o Domicilio - Porvenir"
                      value={entrega}
                      onChange={(e) => setEntrega(e.target.value)}
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-8">
                      <label className="form-label fw-semibold">Producto</label>
                      <select
                        className="form-select"
                        value={productoId}
                        onChange={(e) => setProductoId(e.target.value)}
                      >
                        {productosDisponibles.map((prod) => (
                          <option key={prod.id} value={prod.id}>
                            {prod.nombre} ({formatearPrecio(prod.precio)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label fw-semibold">Cantidad</label>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={cantidad}
                        onChange={(e) => setCantidad(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Observaciones</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Notas de entrega o pago..."
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="p-3 bg-light rounded-3 d-flex justify-content-between align-items-center">
                    <span className="text-muted fw-semibold">Total estimado:</span>
                    <span className="fs-5 fw-bold">
                      {formatearPrecio(totalEstimado)}
                    </span>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarModalNuevo(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    Guardar pedido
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

export default PedidosEmpleadoPage;