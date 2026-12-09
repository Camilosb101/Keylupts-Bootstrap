// ============================================================
// EmpleadoPanelPage.jsx — Panel de inicio del empleado
// ------------------------------------------------------------
// Primera pantalla al entrar como empleado. Es un "tablero" que
// resume el estado del negocio y ofrece accesos rápidos.
//
// Datos que lee (solo lectura, desde localStorage vía helpers):
//   - obtenerProductos(): para contar productos, alertas de stock
//     (stock <= 3 crítico, 4-10 limitado) y pendientes de aprobar.
//   - obtenerPedidos(): para contar los pedidos en estado "Pendiente".
//
// No escribe nada; solo muestra conteos y enlaces (<Link>) hacia
// catálogo, inventario, pedidos y proveedores.
// ============================================================
import { Link } from 'react-router-dom';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import { obtenerProductos, formatearPrecio } from '../../data/productosData';
import { obtenerPedidos } from '../compartido-empleado-admin/PedidosEmpleadoPage';
import '../compartido-usuario-empleado-admin/empleado.css';

function EmpleadoPanelPage() {
  const productos = obtenerProductos();
  const pedidos = obtenerPedidos();

  const totalProductos = productos.length;
  const pedidosPendientesLista = pedidos.filter((p) => p.estado === 'Pendiente');
  const alertasStockLista = productos.filter((p) => p.stock <= 3);
  const stockLimitado = productos.filter((p) => p.stock > 3 && p.stock <= 10).length;
  const pendientesAprobacion = productos.filter((p) => p.estado === 'pendiente').length;

  const accesosRapidos = [
    {
      titulo: 'Ver catálogo',
      descripcion: 'Explorar productos disponibles y precios',
      ruta: '/empleado/catalogo',
      icono: 'bi-shop',
    },
    {
      titulo: 'Revisar inventario',
      descripcion: 'Controlar stock y añadir productos',
      ruta: '/empleado/inventario',
      icono: 'bi-box-seam',
    },
    {
      titulo: 'Gestionar pedidos',
      descripcion: 'Actualizar estados y registrar pedidos',
      ruta: '/empleado/pedidos',
      icono: 'bi-bag',
    },
    {
      titulo: 'Gestión de proveedores',
      descripcion: 'Administrar proveedores y entradas',
      ruta: '/empleado/proveedores',
      icono: 'bi-truck',
    },
  ];

  return (
    <>
      <SidebarEmpleado activa="panel" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Panel de trabajo</h1>
              <p className="descripcion mb-0">
                Resumen general de inventario, pedidos y accesos rápidos de KeyluPets.
              </p>
            </div>
          </div>

          {/* Tarjetas con métricas reales */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <small className="text-muted fw-semibold">Productos registrados</small>
                  <i className="bi bi-box-seam fs-5 text-dark"></i>
                </div>
                <span className="fs-2 fw-bold">{totalProductos}</span>
                <small className="text-muted">En inventario total</small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-warning">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <small className="text-warning-emphasis fw-semibold">Pedidos pendientes</small>
                  <i className="bi bi-bag fs-5 text-warning-emphasis"></i>
                </div>
                <span className="fs-2 fw-bold text-warning-emphasis">
                  {pedidosPendientesLista.length}
                </span>
                <small className="text-muted">De {pedidos.length} pedidos totales</small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-danger">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <small className="text-danger fw-semibold">Alertas de stock</small>
                  <i className="bi bi-exclamation-triangle fs-5 text-danger"></i>
                </div>
                <span className="fs-2 fw-bold text-danger">{alertasStockLista.length}</span>
                <small className="text-muted">
                  Agotados / últimas 3 ({stockLimitado} limitados)
                </small>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-dark">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <small className="text-dark fw-semibold">Por aprobar</small>
                  <i className="bi bi-clock-history fs-5 text-dark"></i>
                </div>
                <span className="fs-2 fw-bold">{pendientesAprobacion}</span>
                <small className="text-muted">En espera del administrador</small>
              </div>
            </div>
          </div>

          {/* Accesos rápidos funcionales */}
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0">Accesos rápidos</h2>
              <small className="text-muted">Herramientas disponibles</small>
            </div>

            <div className="row g-3">
              {accesosRapidos.map((item) => (
                <div className="col-12 col-md-6" key={item.ruta}>
                  <Link
                    to={item.ruta}
                    className="d-flex align-items-center justify-content-between p-3 border rounded-4 text-decoration-none text-dark bg-light-subtle h-100"
                  >
                    <div className="d-flex align-items-center gap-3">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-3 bg-dark text-white"
                        style={{ width: '44px', height: '44px' }}
                      >
                        <i className={`bi ${item.icono} fs-5`}></i>
                      </span>
                      <div>
                        <div className="fw-bold">{item.titulo}</div>
                        <small className="text-muted">{item.descripcion}</small>
                      </div>
                    </div>
                    <i className="bi bi-arrow-right fs-5 text-muted"></i>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Resumen rápido de alertas y pedidos pendientes */}
          <div className="row g-4">
            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h6 fw-bold mb-0">Productos con stock crítico</h2>
                  <Link to="/empleado/inventario" className="btn btn-outline-dark btn-sm">
                    Ir a inventario
                  </Link>
                </div>

                {alertasStockLista.length === 0 ? (
                  <p className="text-muted small mb-0">
                    No hay productos agotados ni en últimas unidades.
                  </p>
                ) : (
                  <ul className="list-group list-group-flush">
                    {alertasStockLista.slice(0, 4).map((prod) => (
                      <li
                        key={prod.id}
                        className="list-group-item px-0 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-semibold">{prod.nombre}</div>
                          <small className="text-muted">{prod.id} • {prod.categoria}</small>
                        </div>
                        <span className="badge bg-danger">
                          {prod.stock === 0 ? 'Agotado' : `${prod.stock} uds.`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h6 fw-bold mb-0">Pedidos pendientes por atender</h2>
                  <Link to="/empleado/pedidos" className="btn btn-outline-dark btn-sm">
                    Ver todos
                  </Link>
                </div>

                {pedidosPendientesLista.length === 0 ? (
                  <p className="text-muted small mb-0">
                    No hay pedidos pendientes en este momento.
                  </p>
                ) : (
                  <ul className="list-group list-group-flush">
                    {pedidosPendientesLista.slice(0, 4).map((ped) => (
                      <li
                        key={ped.id}
                        className="list-group-item px-0 d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <div className="fw-semibold">{ped.cliente}</div>
                          <small className="text-muted">
                            {ped.id} • {ped.producto} (x{ped.cantidad})
                          </small>
                        </div>
                        <span className="fw-bold">{formatearPrecio(ped.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default EmpleadoPanelPage;