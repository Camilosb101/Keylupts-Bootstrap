// ============================================================
// AdminPanelPage.jsx — Tablero principal del administrador
// ------------------------------------------------------------
// Pantalla de inicio del admin: muestra los indicadores (KPIs) del
// negocio calculados en vivo a partir de los datos reales.
//
// Lee de localStorage (solo lectura, con leer()):
//   - productos (obtenerProductos): total, alertas de stock, categorías.
//   - pedidos (obtenerPedidos): ventas del día, totales, pendientes.
//   - "keylupets_pin_admin": PIN para desbloquear acciones (ModalPin).
//
// Los banners de KPI son clicables y navegan (useNavigate) a la
// sección correspondiente (inventario, pedidos, etc.). No escribe
// datos: es un resumen de consulta.
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import ModalPin from '../../components/common/ModalPin';
import { obtenerProductos, formatearPrecio, CATEGORIAS } from '../../data/productosData';
import { obtenerPedidos } from '../compartido-empleado-admin/PedidosEmpleadoPage';
import '../compartido-usuario-empleado-admin/empleado.css';

// Clave del PIN de autorización (compartida con el inventario)
const STORAGE_PIN = 'keylupets_pin_admin';

// Lee una lista de localStorage de forma segura
function leer(clave) {
  try {
    const dato = JSON.parse(localStorage.getItem(clave));
    // Solo aceptamos arrays; si el dato está corrupto o es de otro tipo, [] seguro
    return Array.isArray(dato) ? dato : [];
  } catch {
    return [];
  }
}

// Pasa cualquier fecha de pedido a 'YYYY-MM-DD'
function fechaISO(fechaTexto) {
  const d = new Date(fechaTexto);
  if (!isNaN(d)) return d.toISOString().split('T')[0];
  return fechaTexto;
}

// Indica si un método de pago es efectivo / en tienda
function esEfectivo(metodo) {
  const m = (metodo || '').toLowerCase();
  return m.includes('efectivo') || m.includes('tienda') || m.includes('contraentrega');
}

function AdminPanelPage() {
  const navigate = useNavigate();

  // Alterna las métricas entre hoy y este mes
  const [rango, setRango] = useState('hoy');

  // PIN de autorización: mostrar/ocultar y editar
  const [pin, setPin] = useState(() => localStorage.getItem(STORAGE_PIN) || '1234');
  const [verPin, setVerPin] = useState(false);
  const [editandoPin, setEditandoPin] = useState(false);

  // ===== Datos reales desde localStorage =====
  const productos = obtenerProductos();
  const pedidos = obtenerPedidos();
  const ingresos = leer('keylupets_ingresos_prov_v1');
  const solicitudes = leer('keylupets_solicitudes_admin');

  // Rango de fechas según el selector
  const hoyISO = new Date().toISOString().split('T')[0];
  const inicioMes = (() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  })();
  const desde = rango === 'hoy' ? hoyISO : inicioMes;

  // Pedidos pagados dentro del rango
  const ventasRango = pedidos.filter((p) => {
    const f = fechaISO(p.fecha);
    return p.estadoPago === 'Pagado' && f >= desde && f <= hoyISO;
  });

  // Total recaudado + desglose tienda / web
  const totalTienda = ventasRango
    .filter((p) => esEfectivo(p.medioPago))
    .reduce((s, p) => s + Number(p.total || 0), 0);
  const totalWeb = ventasRango
    .filter((p) => !esEfectivo(p.medioPago))
    .reduce((s, p) => s + Number(p.total || 0), 0);
  const totalRecaudado = totalTienda + totalWeb;

  // Pedidos activos: todo lo que NO esté Finalizado ni Cancelado
  const pedidosActivos = pedidos.filter(
    (p) => p.estado !== 'Finalizado' && p.estado !== 'Cancelado'
  );

  // Inventario
  const totalProductos = productos.length;
  const stockBajo = productos.filter((p) => p.stock <= 3);

  // Autorizaciones pendientes (ingresos + solicitudes)
  const pendientes =
    ingresos.filter((i) => i.estado === 'Pendiente por autorizar').length +
    solicitudes.filter((s) => s.estado === 'Pendiente').length;

  // Ventas por categoría (sobre las ventas pagadas del rango)
  const ventasPorCategoria = (() => {
    const acum = { Comida: 0, Accesorios: 0, Juguetes: 0, Salud: 0 };
    ventasRango.forEach((p) => {
      (p.items || []).forEach((it) => {
        const prod = productos.find((x) => x.id === it.id);
        const cat = prod?.categoria;
        if (cat && acum[cat] !== undefined) {
          acum[cat] += it.precio * it.cantidad;
        }
      });
    });
    const total = Object.values(acum).reduce((a, b) => a + b, 0);
    return { acum, total };
  })();

  const pedidosRecientes = pedidos.slice(0, 5);
  const etiquetaRango = rango === 'hoy' ? 'Hoy' : 'Este mes';

  // Acción crítica pendiente de confirmar con PIN
  const [accionCritica, setAccionCritica] = useState(null);

  // Cambiar el PIN requiere confirmar con el PIN/contraseña actual
  const guardarPin = () => {
    const limpio = (pin || '').trim();
    if (limpio.length < 3) return;
    setAccionCritica({
      descripcion: 'Vas a cambiar el PIN de autorización del administrador.',
      ejecutar: () => {
        localStorage.setItem(STORAGE_PIN, limpio);
        setEditandoPin(false);
      },
    });
  };

  return (
    <>
      <SidebarAdmin activa="panel" />

      <div className="panel-layout">
        <main className="contenido-panel" id="panel-control">
          <div className="encabezado-contenido mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Panel Principal</h1>
              <p className="descripcion mb-0">
                Resumen general de inventario, pedidos y alertas del sistema.
              </p>
            </div>
            {/* Selector de rango de métricas */}
            <select
              className="form-select"
              style={{ maxWidth: '160px' }}
              value={rango}
              onChange={(e) => setRango(e.target.value)}
            >
              <option value="hoy">Hoy</option>
              <option value="mes">Este mes</option>
            </select>
          </div>

          {/* Tarjetas KPI */}
          <section
            className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-4 mb-4"
            aria-label="Resumen del inventario y pedidos"
          >
            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta azul">
                  <i className="bi bi-box-seam" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Total Productos</span>
                  <strong>{totalProductos}</strong>
                </div>
              </article>
            </div>

            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta naranja">
                  <i className="bi bi-bag" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Pedidos Activos</span>
                  <strong>{pedidosActivos.length}</strong>
                </div>
              </article>
            </div>

            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta rojo">
                  <i className="bi bi-exclamation-triangle" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Stock Bajo</span>
                  <strong>{stockBajo.length}</strong>
                </div>
              </article>
            </div>

            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta azul">
                  <i className="bi bi-cash-coin" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Total Recaudado · {etiquetaRango}</span>
                  <strong>{formatearPrecio(totalRecaudado)}</strong>
                  <small className="text-muted d-block">
                    Tienda: {formatearPrecio(totalTienda)} • Web:{' '}
                    {formatearPrecio(totalWeb)}
                  </small>
                </div>
              </article>
            </div>
          </section>

          {/* Banner de autorizaciones pendientes (clicable) */}
          {pendientes > 0 && (
            <div className="alert alert-warning d-flex flex-wrap justify-content-between align-items-center gap-2 rounded-4 mb-3" role="alert">
              <span>
                <i className="bi bi-clipboard-check me-2" aria-hidden={true}></i>
                <strong>Autorizaciones pendientes:</strong> tienes {pendientes} acción(es)
                por revisar.
              </span>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => navigate('/admin/autorizaciones')}
              >
                Revisar autorizaciones →
              </button>
            </div>
          )}

          {/* Banner de stock bajo (clicable) */}
          {stockBajo.length > 0 && (
            <div className="alert alert-dark d-flex flex-wrap justify-content-between align-items-center gap-2 rounded-4 mb-4" role="alert">
              <span>
                <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden={true}></i>
                <strong>Alerta de stock bajo:</strong>{' '}
                {stockBajo.length === 1
                  ? `"${stockBajo[0].nombre}" con ${stockBajo[0].stock} uds.`
                  : `${stockBajo.length} productos requieren reposición.`}
              </span>
              <button
                type="button"
                className="btn btn-light btn-sm fw-semibold"
                onClick={() => navigate('/admin/inventario')}
              >
                Ver inventario crítico →
              </button>
            </div>
          )}

          {/* Fila de inteligencia de negocio */}
          <div className="row g-4 mb-4">
            {/* Ventas por categoría */}
            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h6 fw-bold mb-0">Ventas por categoría</h2>
                  <small className="text-muted">{etiquetaRango}</small>
                </div>

                {ventasPorCategoria.total === 0 ? (
                  <p className="text-muted small mb-0">
                    No hay ventas registradas en este período.
                  </p>
                ) : (
                  CATEGORIAS.filter((c) => c !== 'Todo').map((cat) => {
                    const monto = ventasPorCategoria.acum[cat] || 0;
                    const pct = Math.round((monto / ventasPorCategoria.total) * 100);
                    return (
                      <div key={cat} className="mb-3">
                        <div className="d-flex justify-content-between small mb-1">
                          <span className="fw-semibold">{cat}</span>
                          <span className="text-muted">
                            {formatearPrecio(monto)} • {pct}%
                          </span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                          <div
                            className="progress-bar bg-dark"
                            style={{ width: `${pct}%` }}
                            aria-valuenow={pct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Control de supervisor y stock crítico */}
            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <h2 className="h6 fw-bold mb-3">Control de supervisor y stock crítico</h2>

                {/* Lista de productos con stock crítico */}
                {stockBajo.length === 0 ? (
                  <p className="text-muted small">No hay productos en stock crítico.</p>
                ) : (
                  <ul className="list-group list-group-flush mb-3">
                    {stockBajo.slice(0, 5).map((p) => (
                      <li
                        key={p.id}
                        className="list-group-item px-0 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <span className="fw-semibold">{p.nombre}</span>
                          <small className="text-muted d-block">{p.id}</small>
                        </div>
                        <span
                          className={`badge ${p.stock === 0 ? 'bg-danger' : 'bg-warning text-dark'}`}
                        >
                          {p.stock === 0 ? 'Agotado' : `${p.stock} uds.`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Mini tarjeta del PIN de autorización */}
                <div className="p-3 bg-light rounded-3 d-flex align-items-center gap-2">
                  <i className="bi bi-shield-lock fs-5"></i>
                  <div className="me-auto">
                    <strong className="d-block small">PIN de mostrador</strong>
                    <span className="fw-bold">
                      {verPin || editandoPin ? '' : '••••'}
                    </span>
                    {(verPin || editandoPin) &&
                      (editandoPin ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          className="form-control form-control-sm"
                          style={{ width: '90px' }}
                          value={pin}
                          onChange={(e) => setPin(e.target.value)}
                        />
                      ) : (
                        <span className="fw-bold">{pin}</span>
                      ))}
                  </div>

                  {editandoPin ? (
                    <button
                      type="button"
                      className="btn btn-dark btn-sm"
                      onClick={guardarPin}
                    >
                      Guardar
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline-dark btn-sm"
                        title={verPin ? 'Ocultar' : 'Ver'}
                        onClick={() => setVerPin((v) => !v)}
                      >
                        <i className={`bi ${verPin ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-dark btn-sm"
                        title="Editar PIN"
                        onClick={() => {
                          setEditandoPin(true);
                          setVerPin(true);
                        }}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Pedidos recientes */}
          <section className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-bell" aria-hidden={true}></i>
                <h2 className="h5 fw-bold mb-0">Pedidos recientes</h2>
              </div>
              <button
                type="button"
                className="btn btn-link btn-sm text-dark p-0 fw-semibold text-decoration-none"
                onClick={() => navigate('/admin/pedidos')}
              >
                Ver todos los pedidos →
              </button>
            </div>

            {pedidosRecientes.length === 0 ? (
              <p className="text-muted small mb-0">
                Aún no hay pedidos registrados en la plataforma.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Código</th>
                      <th>Cliente</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                      <th className="text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidosRecientes.map((ped) => (
                      <tr
                        key={ped.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate('/admin/pedidos')}
                        title="Ver en la sección Pedidos"
                      >
                        <td className="fw-semibold">{ped.id}</td>
                        <td>{ped.cliente}</td>
                        <td className="small">{ped.fecha}</td>
                        <td>
                          <span className="badge bg-dark">{ped.estado}</span>
                        </td>
                        <td className="text-end fw-semibold">
                          {formatearPrecio(ped.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Modal de confirmación por PIN para cambiar el PIN */}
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

export default AdminPanelPage;
