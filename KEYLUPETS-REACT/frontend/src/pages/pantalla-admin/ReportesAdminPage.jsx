import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import { obtenerProductos, formatearPrecio } from '../../data/productosData';
import { obtenerPedidos } from '../compartido-empleado-admin/PedidosEmpleadoPage';
import { generarReporteDiario } from '../../utils/reporteDiario';
import '../compartido-usuario-empleado-admin/empleado.css';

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

// Devuelve la fecha límite inferior del rango elegido (hoy / semana / mes)
function fechaDesde(periodo) {
  const hoy = new Date();
  if (periodo === 'hoy') {
    return hoy.toISOString().split('T')[0];
  }
  if (periodo === 'semana') {
    const d = new Date(hoy);
    d.setDate(d.getDate() - 6); // últimos 7 días
    return d.toISOString().split('T')[0];
  }
  // mes: últimos 30 días
  const d = new Date(hoy);
  d.setDate(d.getDate() - 29);
  return d.toISOString().split('T')[0];
}

export default function ReportesAdminPage() {
  const [periodo, setPeriodo] = useState('mes');

  const hoyISO = new Date().toISOString().split('T')[0];
  const desde = fechaDesde(periodo);

  // Pedidos pagados dentro del rango seleccionado
  const pedidos = obtenerPedidos();
  const ventas = pedidos.filter((p) => {
    const f = fechaISO(p.fecha);
    return p.estadoPago === 'Pagado' && f >= desde && f <= hoyISO;
  });

  // Totales del rango
  const totalEfectivo = ventas
    .filter((p) => esEfectivo(p.medioPago))
    .reduce((s, p) => s + Number(p.total || 0), 0);
  const totalDigital = ventas
    .filter((p) => !esEfectivo(p.medioPago))
    .reduce((s, p) => s + Number(p.total || 0), 0);
  const totalIngresos = totalEfectivo + totalDigital;

  const unidades = ventas.reduce((s, p) => {
    if (p.items && p.items.length > 0) {
      return s + p.items.reduce((a, it) => a + it.cantidad, 0);
    }
    return s + Number(p.cantidad || 0);
  }, 0);

  // Salidas de mercancía por categoría (desde los items de las ventas)
  const salidasPorCategoria = (() => {
    const productos = obtenerProductos();
    const mapa = {};
    ventas.forEach((p) => {
      (p.items || []).forEach((it) => {
        const prod = productos.find((x) => x.id === it.id);
        const categoria = prod?.categoria || 'Otros';
        if (!mapa[it.id]) {
          mapa[it.id] = { categoria, nombre: it.nombre, id: it.id, cantidad: 0, valor: 0 };
        }
        mapa[it.id].cantidad += it.cantidad;
        mapa[it.id].valor += it.precio * it.cantidad;
      });
    });
    return Object.values(mapa).sort((a, b) =>
      a.categoria.localeCompare(b.categoria, 'es')
    );
  })();

  const etiquetaPeriodo =
    periodo === 'hoy' ? 'Hoy' : periodo === 'semana' ? 'Última semana' : 'Último mes';

  // Descarga el informe ejecutivo en PDF del rango seleccionado
  const exportarReporte = () => {
    generarReporteDiario({
      fecha: `${desde} a ${hoyISO}`,
      ventas,
      totales: {
        efectivo: totalEfectivo,
        digital: totalDigital,
        ingresos: totalIngresos,
        unidades,
      },
      salidasPorCategoria,
    });
  };

  return (
    <>
      <SidebarAdmin activa="reportes" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Reportes y cierre de caja</h1>
              <p className="descripcion">
                Auditoría del cuadre entre efectivo, pagos en línea y salidas de mercancía.
              </p>
            </div>

            <div className="d-flex gap-2">
              <select
                className="form-select"
                value={periodo}
                onChange={(e) => setPeriodo(e.target.value)}
              >
                <option value="hoy">Hoy</option>
                <option value="semana">Última semana</option>
                <option value="mes">Último mes</option>
              </select>

              <button
                type="button"
                className="btn btn-dark text-nowrap"
                onClick={exportarReporte}
              >
                <i className="bi bi-file-earmark-pdf me-2"></i>Descargar PDF
              </button>
            </div>
          </div>

          {/* Tarjetas de cuadre (datos reales del rango) */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-warning">
                <small className="text-warning-emphasis fw-semibold">Efectivo en tienda</small>
                <span className="fs-4 fw-bold text-warning-emphasis">
                  {formatearPrecio(totalEfectivo)}
                </span>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-primary">
                <small className="text-primary fw-semibold">Pagos en línea</small>
                <span className="fs-4 fw-bold text-primary">
                  {formatearPrecio(totalDigital)}
                </span>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-success">
                <small className="text-success fw-semibold">Total recaudado</small>
                <span className="fs-4 fw-bold text-success">
                  {formatearPrecio(totalIngresos)}
                </span>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-dark">
                <small className="text-dark fw-semibold">Unidades vendidas</small>
                <span className="fs-4 fw-bold">{unidades}</span>
              </div>
            </div>
          </div>

          {/* Detalle de transacciones del rango */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
              <h2 className="h5 fw-bold mb-0">Transacciones · {etiquetaPeriodo}</h2>
              <small className="text-muted">{desde} a {hoyISO}</small>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>Código</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Método</th>
                    <th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {ventas.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No hay ventas pagadas en este período.
                      </td>
                    </tr>
                  ) : (
                    ventas.map((venta) => (
                      <tr key={venta.id}>
                        <td className="fw-semibold">{venta.id}</td>
                        <td className="small">{venta.fecha}</td>
                        <td>{venta.cliente}</td>
                        <td>{venta.medioPago || 'Pago en tienda'}</td>
                        <td className="text-end fw-bold">
                          {formatearPrecio(venta.total)}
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
    </>
  );
}
