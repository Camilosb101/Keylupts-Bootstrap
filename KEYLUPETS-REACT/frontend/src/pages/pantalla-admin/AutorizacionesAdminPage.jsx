// ============================================================
// AutorizacionesAdminPage.jsx — Bandeja de solicitudes del admin
// ------------------------------------------------------------
// Aquí el admin aprueba o rechaza lo que el empleado deja pendiente:
//   1. Ingresos de mercancía (suman stock al autorizarse).
//   2. Solicitudes sobre pedidos (editar/eliminar) que pide el empleado.
//
// localStorage (compartido con el empleado):
//   - "keylupets_ingresos_prov_v1" (STORAGE_INGRESOS): ingresos.
//   - "keylupets_solicitudes_admin" (STORAGE_SOLICITUDES): peticiones.
//   - "keylupets_pedidos_v1" (STORAGE_PEDIDOS): pedidos afectados.
//
// Muestra columna "Registrado por" e historial de lo ya procesado
// (con fecha de revisión). Al autorizar un ingreso ajusta el stock
// con ajustarStockPorId/PorNombre. Las acciones piden PIN (ModalPin).
// ============================================================
import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import ModalPin from '../../components/common/ModalPin';
import {
  obtenerProductos,
  guardarProductos,
  ajustarStockPorId,
  ajustarStockPorNombre,
  formatearPrecio,
} from '../../data/productosData';
import { obtenerPedidos } from '../compartido-empleado-admin/PedidosEmpleadoPage';
import '../compartido-usuario-empleado-admin/empleado.css';

// Claves de almacenamiento compartidas con empleado
const STORAGE_INGRESOS = 'keylupets_ingresos_prov_v1';
const STORAGE_SOLICITUDES = 'keylupets_solicitudes_admin';
const STORAGE_PEDIDOS = 'keylupets_pedidos_v1';

function leer(clave) {
  try {
    const dato = JSON.parse(localStorage.getItem(clave));
    // Solo aceptamos arrays; si el dato está corrupto o es de otro tipo, [] seguro
    return Array.isArray(dato) ? dato : [];
  } catch {
    return [];
  }
}

// Genera el siguiente código PROD-XX según el catálogo actual
function siguienteIdProducto(lista) {
  const numeros = lista.map((p) => {
    const m = String(p.id).match(/\d+/);
    return m ? Number(m[0]) : 0;
  });
  const maximo = numeros.length > 0 ? Math.max(...numeros) : 0;
  return `PROD-${String(maximo + 1).padStart(2, '0')}`;
}

function AutorizacionesAdminPage() {
  const [pestana, setPestana] = useState('ingresos');
  const [ingresos, setIngresos] = useState(() => leer(STORAGE_INGRESOS));
  const [solicitudes, setSolicitudes] = useState(() => leer(STORAGE_SOLICITUDES));

  // Acción crítica pendiente de confirmar con PIN
  const [accionCritica, setAccionCritica] = useState(null);
  const pedirConfirmacion = (descripcion, ejecutar) =>
    setAccionCritica({ descripcion, ejecutar });

  const guardarIngresos = (lista) => {
    setIngresos(lista);
    localStorage.setItem(STORAGE_INGRESOS, JSON.stringify(lista));
  };

  const guardarSolicitudes = (lista) => {
    setSolicitudes(lista);
    localStorage.setItem(STORAGE_SOLICITUDES, JSON.stringify(lista));
  };

  // ===== Ingresos de mercancía =====

  // Autoriza un ingreso: suma stock (o crea el producto nuevo) y marca Autorizado
  const autorizarIngreso = (ingreso) => {
    // Guarda anti doble-clic: si el ingreso ya no está pendiente (porque un
    // clic anterior lo procesó), se ignora para no sumar stock dos veces.
    const actual = ingresos.find((i) => i.id === ingreso.id);
    if (!actual || actual.estado !== 'Pendiente por autorizar') return;

    const listaProductos = obtenerProductos();
    const yaExiste = listaProductos.some(
      (p) => p.nombre.toLowerCase() === ingreso.producto.toLowerCase()
    );

    if (ingreso.productoNuevo && !yaExiste) {
      const codigoLibre = !listaProductos.some((p) => p.id === ingreso.codigoProducto);
      const nuevoProducto = {
        id:
          ingreso.codigoProducto && codigoLibre
            ? ingreso.codigoProducto
            : siguienteIdProducto(listaProductos),
        nombre: ingreso.producto,
        categoria: ingreso.categoria || 'Comida',
        descripcion: ingreso.descripcion || 'Producto ingresado por proveedor.',
        precio: Number(ingreso.precio || 0),
        stock: Number(ingreso.cantidad),
        imagen: '/img/productos/alimento-perro.jpg',
        estado: 'aprobado',
        mascotas: ingreso.mascota ? [ingreso.mascota] : ['perro', 'gato'],
      };
      guardarProductos([nuevoProducto, ...listaProductos]);
    } else {
      ajustarStockPorNombre(ingreso.producto, Number(ingreso.cantidad));
    }

    const ahora = new Date().toLocaleString('es-CO');
    guardarIngresos(
      ingresos.map((ing) =>
        ing.id === ingreso.id
          ? { ...ing, estado: 'Autorizado', fechaRevision: ahora }
          : ing
      )
    );
  };

  const rechazarIngreso = (ingreso) => {
    const ahora = new Date().toLocaleString('es-CO');
    guardarIngresos(
      ingresos.map((ing) =>
        ing.id === ingreso.id
          ? { ...ing, estado: 'Rechazado', fechaRevision: ahora }
          : ing
      )
    );
  };

  // ===== Solicitudes de eliminación de pedidos =====

  // Pide PIN antes de aprobar la eliminación de un pedido
  const aprobarSolicitud = (solicitud) => {
    pedirConfirmacion(
      `Aprobar la eliminación del pedido ${solicitud.pedidoId} y devolver su stock.`,
      () => ejecutarAprobarSolicitud(solicitud)
    );
  };

  // Ejecuta la eliminación: borra el pedido y devuelve sus unidades al inventario
  const ejecutarAprobarSolicitud = (solicitud) => {
    const pedidos = obtenerPedidos();
    const pedido = pedidos.find((p) => p.id === solicitud.pedidoId);

    // Devuelve el stock de los productos del pedido eliminado
    if (pedido) {
      if (pedido.items && pedido.items.length > 0) {
        pedido.items.forEach((it) => ajustarStockPorId(it.id, it.cantidad));
      } else if (pedido.producto) {
        ajustarStockPorNombre(pedido.producto, Number(pedido.cantidad || 0));
      }
      // Elimina el pedido de la lista
      const pedidosRestantes = pedidos.filter((p) => p.id !== solicitud.pedidoId);
      localStorage.setItem(STORAGE_PEDIDOS, JSON.stringify(pedidosRestantes));
    }

    const ahora = new Date().toLocaleString('es-CO');
    guardarSolicitudes(
      solicitudes.map((s) =>
        s.id === solicitud.id
          ? { ...s, estado: 'Aprobada', fechaRevision: ahora }
          : s
      )
    );
  };

  const rechazarSolicitud = (solicitud) => {
    const ahora = new Date().toLocaleString('es-CO');
    guardarSolicitudes(
      solicitudes.map((s) =>
        s.id === solicitud.id
          ? { ...s, estado: 'Rechazada', fechaRevision: ahora }
          : s
      )
    );
  };

  const ingresosPendientes = ingresos.filter(
    (i) => i.estado === 'Pendiente por autorizar'
  );
  const solicitudesPendientes = solicitudes.filter((s) => s.estado === 'Pendiente');

  // Historial: ingresos y solicitudes ya procesados (autorizados/rechazados/aprobadas)
  const historial = [
    ...ingresos
      .filter((i) => i.estado !== 'Pendiente por autorizar')
      .map((i) => ({
        id: i.id,
        tipo: 'Ingreso de mercancía',
        detalle: `${i.producto} (${i.proveedor})`,
        registradoPor: i.registradoPor || 'Empleado',
        estado: i.estado,
        fechaRevision: i.fechaRevision || i.fecha,
      })),
    ...solicitudes
      .filter((s) => s.estado !== 'Pendiente')
      .map((s) => ({
        id: s.id,
        tipo: `Solicitud (${s.tipo})`,
        detalle: `Pedido ${s.pedidoId} · ${s.cliente}`,
        registradoPor: s.registradoPor || 'Empleado',
        estado: s.estado,
        fechaRevision: s.fechaRevision || s.fecha,
      })),
  ];

  // Devuelve el color del badge según el estado final
  const badgeEstadoFinal = (estado) => {
    if (estado === 'Autorizado' || estado === 'Aprobada') return 'bg-success';
    if (estado === 'Rechazado' || estado === 'Rechazada') return 'bg-danger';
    return 'bg-secondary';
  };

  return (
    <>
      <SidebarAdmin activa="autorizaciones" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4">
            <div>
              <p className="eyebrow">Control del administrador</p>
              <h1>Autorizaciones pendientes</h1>
              <p className="descripcion mb-0">
                Revisa y aprueba las acciones registradas por los empleados.
              </p>
            </div>
          </div>

          {/* Pestañas */}
          <ul className="nav nav-tabs mb-4">
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${pestana === 'ingresos' ? 'active' : ''}`}
                onClick={() => setPestana('ingresos')}
              >
                Ingresos de mercancía ({ingresosPendientes.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${pestana === 'solicitudes' ? 'active' : ''}`}
                onClick={() => setPestana('solicitudes')}
              >
                Solicitudes de pedidos ({solicitudesPendientes.length})
              </button>
            </li>
          </ul>

          {/* ===== Pestaña ingresos de mercancía ===== */}
          {pestana === 'ingresos' && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-dark">
                    <tr>
                      <th>ID</th>
                      <th>Fecha</th>
                      <th>Registrado por</th>
                      <th>Proveedor</th>
                      <th>Factura</th>
                      <th>Tipo</th>
                      <th className="text-center">Cantidad</th>
                      <th>Precio</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingresosPendientes.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="text-center py-4 text-muted">
                          No hay ingresos pendientes por autorizar.
                        </td>
                      </tr>
                    ) : (
                      ingresosPendientes.map((ing) => (
                        <tr key={ing.id}>
                          <td className="fw-semibold">{ing.id}</td>
                          <td>{ing.fecha}</td>
                          <td>{ing.registradoPor || 'Empleado'}</td>
                          <td>{ing.proveedor}</td>
                          <td>{ing.factura || '—'}</td>
                          <td>
                            {ing.productoNuevo ? (
                              <span className="badge bg-info-subtle text-info-emphasis">
                                Producto nuevo {ing.codigoProducto}
                              </span>
                            ) : (
                              <span className="badge bg-secondary-subtle text-secondary">
                                Reabastecer
                              </span>
                            )}
                            <div className="small text-muted mt-1">{ing.producto}</div>
                          </td>
                          <td className="text-center">+{ing.cantidad} uds.</td>
                          <td>{ing.precio ? formatearPrecio(ing.precio) : '—'}</td>
                          <td className="text-end text-nowrap">
                            <div className="d-inline-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => autorizarIngreso(ing)}
                              >
                                <i className="bi bi-check-circle me-1"></i>
                                Autorizar
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => rechazarIngreso(ing)}
                              >
                                <i className="bi bi-x-circle me-1"></i>
                                Rechazar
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
          )}

          {/* ===== Pestaña solicitudes de pedidos ===== */}
          {pestana === 'solicitudes' && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-dark">
                    <tr>
                      <th>ID</th>
                      <th>Tipo</th>
                      <th>Registrado por</th>
                      <th>Pedido</th>
                      <th>Cliente</th>
                      <th>Fecha</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {solicitudesPendientes.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-muted">
                          No hay solicitudes pendientes.
                        </td>
                      </tr>
                    ) : (
                      solicitudesPendientes.map((sol) => (
                        <tr key={sol.id}>
                          <td className="fw-semibold">{sol.id}</td>
                          <td>
                            <span className="badge bg-dark text-capitalize">
                              {sol.tipo}
                            </span>
                          </td>
                          <td>{sol.registradoPor || 'Empleado'}</td>
                          <td>{sol.pedidoId}</td>
                          <td>{sol.cliente}</td>
                          <td className="small">{sol.fecha}</td>
                          <td className="text-end text-nowrap">
                            <div className="d-inline-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => aprobarSolicitud(sol)}
                              >
                                <i className="bi bi-check-circle me-1"></i>
                                Aprobar
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => rechazarSolicitud(sol)}
                              >
                                <i className="bi bi-x-circle me-1"></i>
                                Rechazar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {pestana === 'solicitudes' && solicitudesPendientes.length > 0 && (
                <div className="p-3 small text-muted border-top">
                  <i className="bi bi-info-circle me-1"></i>
                  Al <strong>aprobar</strong> una solicitud de eliminación, el pedido se
                  elimina y sus unidades se devuelven al inventario.
                </div>
              )}
            </div>
          )}

          {/* ===== Historial de autorizaciones procesadas ===== */}
          <section className="card border-0 shadow-sm rounded-4 p-4 mt-4">
            <h2 className="h6 fw-bold mb-3">
              <i className="bi bi-clock-history me-2"></i>
              Historial de autorizaciones procesadas
            </h2>

            {historial.length === 0 ? (
              <p className="text-muted small mb-0">
                Aún no has autorizado ni rechazado solicitudes.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Tipo</th>
                      <th>Detalle</th>
                      <th>Registrado por</th>
                      <th>Estado final</th>
                      <th>Revisado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historial.map((h) => (
                      <tr key={h.id}>
                        <td className="fw-semibold">{h.id}</td>
                        <td className="small">{h.tipo}</td>
                        <td className="small">{h.detalle}</td>
                        <td className="small">{h.registradoPor}</td>
                        <td>
                          <span className={`badge ${badgeEstadoFinal(h.estado)}`}>
                            {h.estado}
                          </span>
                        </td>
                        <td className="small text-muted">{h.fechaRevision}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Modal de confirmación por PIN para aprobar eliminación de pedidos */}
      {accionCritica && (
        <ModalPin
          descripcion={accionCritica.descripcion}
          onCancelar={() => setAccionCritica(null)}
          onConfirmar={() => {
            accionCritica.ejecutar();
            setAccionCritica(null);
          }}
        />
      )}
    </>
  );
}

export default AutorizacionesAdminPage;
