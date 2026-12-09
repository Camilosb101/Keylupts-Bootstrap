// ============================================================
// PedidosEmpleadoPage.jsx — Gestión de pedidos (empleado y admin)
// ------------------------------------------------------------
// Pantalla compartida: la usan el empleado y el admin (por eso
// importa los dos sidebars y elige cuál pintar según el rol).
// Muestra todos los pedidos y permite avanzar su estado.
//
// Flujo de estados del pedido:
//   Pendiente -> Realizado -> En preparación -> Listo -> Finalizado
//   (y en cualquier momento se puede Cancelar)
//
// localStorage:
//   - "keylupets_pedidos_v1": los pedidos (los crea el cliente al
//     comprar; aquí se leen y se actualiza su estado).
//   - Al marcar un pedido como pagado/vendido se descuenta inventario
//     con descontarStockDePedido() (por id en pedidos web, por nombre
//     en ventas manuales del punto de venta).
//
// También exporta obtenerPedidos() (lo reusa el panel del empleado)
// y genera el reporte diario en PDF con generarReporteDiario().
// ============================================================
import { useState } from 'react';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import {
  obtenerProductos,
  formatearPrecio,
  ajustarStockPorId,
  ajustarStockPorNombre,
} from '../../data/productosData';
import { generarReporteDiario } from '../../utils/reporteDiario';
import '../compartido-usuario-empleado-admin/empleado.css';

// Descuenta del inventario las unidades de un pedido (venta pagada)
function descontarStockDePedido(pedido) {
  if (pedido.items && pedido.items.length > 0) {
    pedido.items.forEach((it) => ajustarStockPorId(it.id, -it.cantidad));
  } else if (pedido.producto) {
    // Pedido manual del punto de venta: un solo producto por nombre
    ajustarStockPorNombre(pedido.producto, -Number(pedido.cantidad || 0));
  }
}

// Normaliza la fecha de un pedido a formato 'YYYY-MM-DD' para comparar por día
function fechaISO(fechaTexto) {
  // Los pedidos web guardan fecha con hora (es-CO); los manuales ya vienen 'YYYY-MM-DD'
  const d = new Date(fechaTexto);
  if (!isNaN(d)) return d.toISOString().split('T')[0];
  return fechaTexto;
}

// Estados que el empleado puede asignar manualmente (el pedido avanza en este orden)
export const ESTADOS_PEDIDO = [
  'Realizado',
  'En preparación',
  'Listo',
  'Finalizado',
];

// 'Pendiente' (pago no aprobado) y 'Cancelado' (cancelado por el cliente) los pone el sistema/cliente
const ESTADOS_NO_EDITABLES = ['Pendiente', 'Cancelado'];

const PEDIDOS_INICIALES = [
  {
    // Pedido de ejemplo hecho por un cliente en línea, con el pago ya aprobado
    id: 'PED-1001',
    cliente: 'Isabel Gómez',
    telefono: '312 674 8890',
    correo: 'isabel.gomez@gmail.com',
    entrega: 'Recoge en tienda',
    fecha: '2026-12-09',
    producto: 'Alimento para perro y 1 más',
    cantidad: 3,
    total: 62200,
    estado: 'Realizado',
    medioPago: 'Transferencia bancaria (PSE)',
    tipoPago: 'digital',
    estadoPago: 'Pagado',
    referenciaPago: 'TXN-984312',
    fechaPago: '9/12/2026, 10:15:00 a. m.',
    notas: 'Preferible recoger después del mediodía.',
    items: [
      { id: 'PROD-02', nombre: 'Alimento para perro', cantidad: 2, precio: 24900 },
      { id: 'PROD-03', nombre: 'Collar para gato', cantidad: 1, precio: 12300 },
    ],
  },
  {
    id: 'PED-001',
    cliente: 'Camila Herrera',
    telefono: '311 482 9012',
    entrega: 'Domicilio - Sector Porvenir',
    fecha: '2026-12-07',
    producto: 'Alimento para gato',
    cantidad: 2,
    total: 37000,
    estado: 'Realizado',
    notas: 'Pasa a recoger en la tarde.',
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
    entrega: 'Recoge en tienda',
    fecha: '2026-12-06',
    producto: 'Cama para perro',
    cantidad: 1,
    total: 32400,
    estado: 'Listo',
    notas: 'Listo para recoger.',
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
    estado: 'Finalizado',
    notas: 'Entregado al cliente.',
  },
  {
    id: 'PED-005',
    cliente: 'Juliana Pardo',
    telefono: '318 209 5510',
    entrega: 'Recoge en tienda',
    fecha: '2026-12-07',
    producto: 'Vitamina para mascota',
    cantidad: 2,
    total: 31400,
    estado: 'Pendiente',
    notas: 'Esperando aprobación del pago.',
  },
];

const STORAGE_PEDIDOS = 'keylupets_pedidos_v1';

export function obtenerPedidos() {
  try {
    const guardados = localStorage.getItem(STORAGE_PEDIDOS);
    if (guardados) {
      const dato = JSON.parse(guardados);
      // Solo aceptamos un array válido; si está corrupto, resembramos la base
      if (Array.isArray(dato)) return dato;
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
    case 'Realizado':
      return 'bg-success';
    case 'En preparación':
      return 'bg-info text-dark';
    case 'Listo':
      return 'bg-primary';
    case 'Finalizado':
      return 'bg-dark';
    case 'Cancelado':
      return 'bg-danger';
    default:
      return 'bg-secondary';
  }
}

// Indica si un pedido se pagó por pasarela digital (PSE, tarjeta, Nequi/billetera)
function esMetodoDigital(pedido) {
  if (pedido?.tipoPago === 'digital') return true;
  const metodo = (pedido?.medioPago || '').toLowerCase();
  return (
    metodo.includes('pse') ||
    metodo.includes('tarjeta') ||
    metodo.includes('nequi') ||
    metodo.includes('billetera') ||
    metodo.includes('transferencia')
  );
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

  // Fecha fija del día en curso para el cierre automático de caja
  const hoyISO = new Date().toISOString().split('T')[0];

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

  // Confirma manualmente el pago de un pedido que estaba pendiente de validación
  const confirmarPago = (id) => {
    const pedido = pedidos.find((p) => p.id === id);

    // Solo descuenta stock la primera vez que el pago se marca como pagado
    if (pedido && pedido.estadoPago !== 'Pagado' && pedido.estadoPago !== 'Aprobado') {
      descontarStockDePedido(pedido);
    }

    const nuevaLista = pedidos.map((ped) =>
      ped.id === id
        ? {
            ...ped,
            estadoPago: 'Pagado',
            // Si el pedido seguía en Pendiente, al confirmar el pago pasa a Realizado
            estado: ped.estado === 'Pendiente' ? 'Realizado' : ped.estado,
          }
        : ped
    );
    guardarPedidos(nuevaLista);
    if (pedidoDetalle && pedidoDetalle.id === id) {
      const actualizado = nuevaLista.find((p) => p.id === id);
      setPedidoDetalle(actualizado);
    }
  };

  // Envía una solicitud al administrador (eliminar o editar un pedido)
  // El empleado no borra/edita directamente: solo deja la solicitud registrada
  const solicitarAlAdmin = (ped, tipo) => {
    const confirmado = window.confirm(
      tipo === 'eliminar'
        ? `¿Enviar al administrador la solicitud para ELIMINAR el pedido ${ped.id}?`
        : `¿Enviar al administrador la solicitud para EDITAR el pedido ${ped.id}?`
    );
    if (!confirmado) return;

    // Se guarda la solicitud en una lista aparte para que el admin la revise.
    // Lectura tolerante a datos corruptos: si falla, parte de lista vacía.
    let solicitudes = [];
    try {
      const dato = JSON.parse(localStorage.getItem('keylupets_solicitudes_admin'));
      solicitudes = Array.isArray(dato) ? dato : [];
    } catch {
      solicitudes = [];
    }
    solicitudes.unshift({
      id: `SOL-${Date.now().toString().slice(-5)}`,
      tipo,
      pedidoId: ped.id,
      cliente: ped.cliente,
      fecha: new Date().toLocaleString('es-CO'),
      estado: 'Pendiente',
    });
    localStorage.setItem(
      'keylupets_solicitudes_admin',
      JSON.stringify(solicitudes)
    );
    window.alert('Solicitud enviada al administrador.');
  };

  // Estado y campos del formulario de edición del pedido (todo menos el estado)
  const [editando, setEditando] = useState(false);
  const [edCliente, setEdCliente] = useState('');
  const [edTelefono, setEdTelefono] = useState('');
  const [edCorreo, setEdCorreo] = useState('');
  const [edEntrega, setEdEntrega] = useState('');
  const [edNotas, setEdNotas] = useState('');

  // Abre el formulario de edición precargando los datos del pedido
  const abrirEdicion = (ped) => {
    setEdCliente(ped.cliente || '');
    setEdTelefono(ped.telefono || '');
    setEdCorreo(ped.correo || '');
    setEdEntrega(ped.entrega || '');
    setEdNotas(ped.notas || '');
    setEditando(true);
  };

  // Guarda los cambios de la edición (no toca el estado del pedido)
  const guardarEdicion = (e) => {
    e.preventDefault();
    const nuevaLista = pedidos.map((ped) =>
      ped.id === pedidoDetalle.id
        ? {
            ...ped,
            cliente: edCliente.trim() || ped.cliente,
            telefono: edTelefono.trim(),
            correo: edCorreo.trim(),
            entrega: edEntrega.trim(),
            notas: edNotas.trim(),
          }
        : ped
    );
    guardarPedidos(nuevaLista);
    setPedidoDetalle(nuevaLista.find((p) => p.id === pedidoDetalle.id));
    setEditando(false);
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
      // Los pedidos registrados en tienda (física) nacen ya como Realizados
      estado: 'Realizado',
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

  // ===== Cálculos automáticos del cierre de caja (solo el día de hoy) =====

  // Indica si un método de pago es efectivo / en tienda (dinero físico)
  const esEfectivo = (metodo) => {
    const m = (metodo || '').toLowerCase();
    return m.includes('efectivo') || m.includes('tienda') || m.includes('contraentrega');
  };

  // Pedidos pagados HOY (ingresos reales del día)
  const ventasDelDia = pedidos.filter(
    (p) => fechaISO(p.fecha) === hoyISO && p.estadoPago === 'Pagado'
  );

  // Separa el recaudo en efectivo (caja física) y en línea (pasarela)
  const totalEfectivo = ventasDelDia
    .filter((p) => esEfectivo(p.medioPago))
    .reduce((s, p) => s + Number(p.total || 0), 0);
  const totalDigital = ventasDelDia
    .filter((p) => !esEfectivo(p.medioPago))
    .reduce((s, p) => s + Number(p.total || 0), 0);
  const totalIngresos = totalEfectivo + totalDigital;

  const unidadesDespachadas = ventasDelDia.reduce((s, p) => {
    if (p.items && p.items.length > 0) {
      return s + p.items.reduce((a, it) => a + it.cantidad, 0);
    }
    return s + Number(p.cantidad || 0);
  }, 0);

  // Salidas de inventario agrupadas por categoría (a partir de los items vendidos hoy)
  const salidasPorCategoria = (() => {
    const productos = obtenerProductos();
    const mapa = {}; // clave: id de producto
    ventasDelDia.forEach((p) => {
      (p.items || []).forEach((it) => {
        const prod = productos.find((x) => x.id === it.id);
        const categoria = prod?.categoria || 'Otros';
        const clave = it.id;
        if (!mapa[clave]) {
          mapa[clave] = { categoria, nombre: it.nombre, id: it.id, cantidad: 0, valor: 0 };
        }
        mapa[clave].cantidad += it.cantidad;
        mapa[clave].valor += it.precio * it.cantidad;
      });
    });
    return Object.values(mapa).sort((a, b) =>
      a.categoria.localeCompare(b.categoria, 'es')
    );
  })();

  // Genera el PDF de cierre con los datos automáticos del día de hoy
  const descargarReporte = () => {
    generarReporteDiario({
      fecha: hoyISO,
      ventas: ventasDelDia,
      totales: {
        efectivo: totalEfectivo,
        digital: totalDigital,
        ingresos: totalIngresos,
        unidades: unidadesDespachadas,
      },
      salidasPorCategoria,
    });
  };

  const totalPendientes = pedidos.filter((p) => p.estado === 'Pendiente').length;
  const totalEnProceso = pedidos.filter(
    (p) => p.estado === 'Realizado' || p.estado === 'En preparación' || p.estado === 'Listo'
  ).length;
  const totalEntregados = pedidos.filter((p) => p.estado === 'Finalizado').length;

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
                <small className="text-success fw-semibold">Finalizados</small>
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
              {['Todos', 'Pendiente', ...ESTADOS_PEDIDO, 'Cancelado'].map((estado) => (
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
                          {/* Pendiente (pago sin aprobar) o Cancelado no se pueden editar */}
                          {ESTADOS_NO_EDITABLES.includes(ped.estado) ? (
                            <span
                              className={`badge ${obtenerBadgeEstado(ped.estado)} px-3 py-2`}
                            >
                              {ped.estado}
                            </span>
                          ) : (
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
                          )}
                        </td>
                        <td className="text-end text-nowrap">
                          {/* Solo queda el botón de ver detalle (se eliminó el de borrar) */}
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            title="Ver detalle"
                            onClick={() => setPedidoDetalle(ped)}
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ==================== Cierre de caja automático (un solo clic) ==================== */}
          <section className="card border-0 shadow-sm rounded-4 p-4 mt-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <p className="eyebrow mb-1">Operación diaria</p>
                <h2 className="h5 fw-bold mb-0">Cierre de caja y reporte diario</h2>
              </div>
              <span className="badge bg-dark align-self-start">
                <i className="bi bi-calendar-check me-1"></i>
                Hoy: {hoyISO}
              </span>
            </div>

            {/* Resumen automático del día (cuadre de caja) */}
            <div className="row g-3 mb-3">
              <div className="col-6 col-lg-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-warning">
                  <small className="text-warning-emphasis fw-semibold">
                    Efectivo en caja
                  </small>
                  <span className="fs-4 fw-bold text-warning-emphasis">
                    {formatearPrecio(totalEfectivo)}
                  </span>
                  <small className="text-muted">Ventas en tienda</small>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-primary">
                  <small className="text-primary fw-semibold">Pagos en línea</small>
                  <span className="fs-4 fw-bold text-primary">
                    {formatearPrecio(totalDigital)}
                  </span>
                  <small className="text-muted">PSE / Tarjeta / Transf.</small>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-success">
                  <small className="text-success fw-semibold">Total recaudado</small>
                  <span className="fs-4 fw-bold text-success">
                    {formatearPrecio(totalIngresos)}
                  </span>
                  <small className="text-muted">Efectivo + línea</small>
                </div>
              </div>
              <div className="col-6 col-lg-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-dark">
                  <small className="text-dark fw-semibold">Unidades despachadas</small>
                  <span className="fs-4 fw-bold">{unidadesDespachadas}</span>
                  <small className="text-muted">Productos vendidos hoy</small>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-dark w-100 py-2 fw-bold"
              onClick={descargarReporte}
            >
              <i className="bi bi-file-earmark-pdf me-2"></i>
              Generar cierre diario (PDF)
            </button>
          </section>
        </main>
      </div>

      {/* ==================== Modal detalle del pedido (gestión completa) ==================== */}
      {pedidoDetalle && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => {
            setPedidoDetalle(null);
            setEditando(false);
          }}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              {/* Encabezado: nombre del cliente + código, fecha y hora */}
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
                  onClick={() => {
                    setPedidoDetalle(null);
                    setEditando(false);
                  }}
                ></button>
              </div>

              <div className="modal-body p-4">
                {editando ? (
                  /* ---------- Formulario de edición (todo menos el estado) ---------- */
                  <form onSubmit={guardarEdicion} className="d-flex flex-column gap-3">
                    <div className="alert alert-info py-2 small mb-0">
                      <i className="bi bi-pencil me-1"></i>
                      Puedes editar los datos del pedido. El estado no se modifica aquí.
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Cliente</label>
                      <input
                        type="text"
                        className="form-control"
                        value={edCliente}
                        onChange={(e) => setEdCliente(e.target.value)}
                      />
                    </div>
                    <div className="row g-2">
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold small">Teléfono</label>
                        <input
                          type="text"
                          className="form-control"
                          value={edTelefono}
                          onChange={(e) => setEdTelefono(e.target.value)}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold small">Correo</label>
                        <input
                          type="email"
                          className="form-control"
                          value={edCorreo}
                          onChange={(e) => setEdCorreo(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Entrega</label>
                      <input
                        type="text"
                        className="form-control"
                        value={edEntrega}
                        onChange={(e) => setEdEntrega(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Observaciones</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        value={edNotas}
                        onChange={(e) => setEdNotas(e.target.value)}
                      ></textarea>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary w-50"
                        onClick={() => setEditando(false)}
                      >
                        Cancelar
                      </button>
                      <button type="submit" className="btn btn-dark w-50">
                        Guardar cambios
                      </button>
                    </div>
                  </form>
                ) : (
                  /* ---------- Vista de detalle ---------- */
                  <>
                    {/* Estado actual del pedido */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="text-muted small">Estado del pedido</span>
                      <span
                        className={`badge ${obtenerBadgeEstado(
                          pedidoDetalle.estado
                        )} px-3 py-2`}
                      >
                        {pedidoDetalle.estado}
                      </span>
                    </div>

                    {/* Datos del cliente y entrega */}
                    <h6 className="fw-bold mb-2">
                      <i className="bi bi-person-lines-fill me-2"></i>
                      Datos del cliente y entrega
                    </h6>
                    <div className="row g-2 small mb-4">
                      <div className="col-12 col-md-6">
                        <span className="text-muted d-block">Teléfono / WhatsApp</span>
                        {pedidoDetalle.telefono ? (
                          <a
                            href={`https://wa.me/57${pedidoDetalle.telefono.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="fw-semibold text-dark text-decoration-none"
                          >
                            <i className="bi bi-whatsapp me-1 text-success"></i>
                            {pedidoDetalle.telefono}
                          </a>
                        ) : (
                          <span className="fw-semibold">Sin registrar</span>
                        )}
                      </div>
                      <div className="col-12 col-md-6">
                        <span className="text-muted d-block">Correo electrónico</span>
                        <span className="fw-semibold">
                          {pedidoDetalle.correo || 'Sin registrar'}
                        </span>
                      </div>
                      <div className="col-12 col-md-6">
                        <span className="text-muted d-block">Tipo de entrega</span>
                        <span className="fw-semibold">Recogida en tienda</span>
                      </div>
                      <div className="col-12 col-md-6">
                        <span className="text-muted d-block">Referencia de entrega</span>
                        <span className="fw-semibold">{pedidoDetalle.entrega}</span>
                      </div>
                    </div>

                    {/* Información de pago */}
                    <h6 className="fw-bold mb-2">
                      <i className="bi bi-credit-card me-2"></i>
                      Información de pago
                    </h6>
                    <div className="p-3 bg-light rounded-3 mb-4">
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="text-muted">
                          {esMetodoDigital(pedidoDetalle)
                            ? 'Pasarela / Medio'
                            : 'Método de pago'}
                        </span>
                        <span className="fw-semibold">
                          {pedidoDetalle.medioPago || 'Pago en tienda'}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center small mb-1">
                        <span className="text-muted">Estado del pago</span>
                        {/* Insignia automática según la respuesta de la pasarela */}
                        {pedidoDetalle.estadoPago === 'Pagado' ||
                        pedidoDetalle.estadoPago === 'Aprobado' ? (
                          <span className="badge bg-success">
                            <i className="bi bi-check-circle me-1"></i>
                            {esMetodoDigital(pedidoDetalle)
                              ? 'Pagado • Confirmado por pasarela'
                              : 'Pago confirmado'}
                          </span>
                        ) : pedidoDetalle.estadoPago === 'Rechazado' ? (
                          <span className="badge bg-danger">
                            <i className="bi bi-x-circle me-1"></i>
                            Pago rechazado
                          </span>
                        ) : (
                          <span className="badge bg-warning text-dark">
                            <i className="bi bi-hourglass-split me-1"></i>
                            {esMetodoDigital(pedidoDetalle)
                              ? 'Esperando respuesta del banco'
                              : 'Pendiente de validación'}
                          </span>
                        )}
                      </div>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="text-muted">ID de transacción</span>
                        <span className="fw-semibold">
                          {pedidoDetalle.referenciaPago || '—'}
                        </span>
                      </div>
                      {/* Fecha/hora de confirmación (solo si ya hay pago) */}
                      {pedidoDetalle.fechaPago && (
                        <div className="d-flex justify-content-between small">
                          <span className="text-muted">Confirmado el</span>
                          <span className="fw-semibold">{pedidoDetalle.fechaPago}</span>
                        </div>
                      )}
                    </div>

                    {/* Resumen de productos */}
                    <h6 className="fw-bold mb-2">
                      <i className="bi bi-box-seam me-2"></i>
                      Productos
                    </h6>
                    <ul className="list-unstyled mb-3 d-flex flex-column gap-1">
                      {pedidoDetalle.items && pedidoDetalle.items.length > 0 ? (
                        pedidoDetalle.items.map((item) => (
                          <li
                            key={item.id}
                            className="d-flex justify-content-between small"
                          >
                            <span>
                              {item.cantidad}x {item.nombre}
                            </span>
                            <strong>
                              {formatearPrecio(item.precio * item.cantidad)}
                            </strong>
                          </li>
                        ))
                      ) : (
                        <li className="d-flex justify-content-between small">
                          <span>
                            {pedidoDetalle.cantidad}x {pedidoDetalle.producto}
                          </span>
                          <strong>{formatearPrecio(pedidoDetalle.total)}</strong>
                        </li>
                      )}
                    </ul>

                    {/* Desglose de costos: subtotal + envío + total */}
                    <div className="p-3 bg-light rounded-3 mb-3">
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="text-muted">Subtotal</span>
                        <span className="fw-semibold">
                          {formatearPrecio(pedidoDetalle.total)}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between small mb-2">
                        <span className="text-muted">Costo de envío</span>
                        <span className="fw-semibold">$0 (Recogida en tienda)</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                        <span className="fw-semibold">Total del pedido</span>
                        <span className="fs-5 fw-bold">
                          {formatearPrecio(pedidoDetalle.total)}
                        </span>
                      </div>
                    </div>

                    {/* Observaciones: solo notas del cliente */}
                    <h6 className="fw-bold mb-1">Observaciones</h6>
                    <p className="text-muted small mb-0">
                      {pedidoDetalle.notas?.trim()
                        ? pedidoDetalle.notas
                        : 'Sin observaciones del cliente.'}
                    </p>
                  </>
                )}
              </div>

              {/* Pie del modal: acciones operativas del empleado */}
              {!editando && (
                <div className="modal-footer border-0 pt-0 px-4 pb-4 d-flex flex-column gap-2">
                  {/* Fila 1: confirmar pago (si pendiente) + actualizar estado */}
                  <div className="d-flex flex-wrap gap-2 w-100">
                    {/* El pago digital lo confirma la pasarela automáticamente.
                        Solo en efectivo/contraentrega el empleado confirma a mano. */}
                    {!esMetodoDigital(pedidoDetalle) &&
                      pedidoDetalle.estadoPago !== 'Pagado' &&
                      pedidoDetalle.estadoPago !== 'Aprobado' && (
                        <button
                          type="button"
                          className="btn btn-success flex-grow-1"
                          onClick={() => confirmarPago(pedidoDetalle.id)}
                        >
                          <i className="bi bi-cash-coin me-1"></i>
                          Confirmar pago en efectivo
                        </button>
                      )}

                    {/* Actualizar estado solo si el pedido es editable (no Pendiente/Cancelado) */}
                    {!ESTADOS_NO_EDITABLES.includes(pedidoDetalle.estado) && (
                      <select
                        className="form-select flex-grow-1"
                        style={{ minWidth: '170px' }}
                        value={pedidoDetalle.estado}
                        onChange={(e) =>
                          cambiarEstado(pedidoDetalle.id, e.target.value)
                        }
                        aria-label="Actualizar estado del pedido"
                      >
                        {ESTADOS_PEDIDO.map((est) => (
                          <option key={est} value={est}>
                            {est}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Fila 2: solicitudes al administrador + cerrar */}
                  <div className="d-flex flex-wrap gap-2 w-100">
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() => abrirEdicion(pedidoDetalle)}
                    >
                      <i className="bi bi-pencil me-1"></i>
                      Editar pedido
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => solicitarAlAdmin(pedidoDetalle, 'eliminar')}
                    >
                      <i className="bi bi-trash me-1"></i>
                      Solicitar eliminación al admin
                    </button>
                    <button
                      type="button"
                      className="btn btn-dark btn-sm ms-auto"
                      onClick={() => setPedidoDetalle(null)}
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              )}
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