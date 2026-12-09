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
    return JSON.parse(localStorage.getItem(clave)) || [];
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

    guardarIngresos(
      ingresos.map((ing) =>
        ing.id === ingreso.id ? { ...ing, estado: 'Autorizado' } : ing
      )
    );
  };

  const rechazarIngreso = (ingreso) => {
    guardarIngresos(
      ingresos.map((ing) =>
        ing.id === ingreso.id ? { ...ing, estado: 'Rechazado' } : ing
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

    guardarSolicitudes(
      solicitudes.map((s) =>
        s.id === solicitud.id ? { ...s, estado: 'Aprobada' } : s
      )
    );
  };

  const rechazarSolicitud = (solicitud) => {
    guardarSolicitudes(
      solicitudes.map((s) =>
        s.id === solicitud.id ? { ...s, estado: 'Rechazada' } : s
      )
    );
  };

  const ingresosPendientes = ingresos.filter(
    (i) => i.estado === 'Pendiente por autorizar'
  );
  const solicitudesPendientes = solicitudes.filter((s) => s.estado === 'Pendiente');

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
                        <td colSpan="8" className="text-center py-4 text-muted">
                          No hay ingresos pendientes por autorizar.
                        </td>
                      </tr>
                    ) : (
                      ingresosPendientes.map((ing) => (
                        <tr key={ing.id}>
                          <td className="fw-semibold">{ing.id}</td>
                          <td>{ing.fecha}</td>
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
                      <th>Pedido</th>
                      <th>Cliente</th>
                      <th>Fecha</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {solicitudesPendientes.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-4 text-muted">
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
