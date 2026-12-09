// ============================================================
// ReportesAdminPage.jsx — Reportes y estadísticas del admin
// ------------------------------------------------------------
// Pantalla de análisis: permite elegir un rango de fechas (incluido
// rango personalizado) y ver ventas, ganancia bruta, salidas e
// ingresos de mercancía, además de exportar el reporte en PDF.
//
// Lee de localStorage (solo lectura):
//   - pedidos (obtenerPedidos): ventas, para agrupar por día/método.
//   - productos (obtenerProductos): costos, para calcular ganancia.
//
// Funciones auxiliares: fechaISO() normaliza fechas, esEfectivo()
// distingue pagos en efectivo/tienda y haceDias() arma los rangos.
// El PDF se genera con generarReporteDiario() (misma lógica que usa
// el cierre diario del empleado, para que los números coincidan).
// ============================================================
import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import { obtenerProductos, formatearPrecio } from '../../data/productosData';
import { obtenerPedidos } from '../compartido-empleado-admin/PedidosEmpleadoPage';
import { generarReporteDiario } from '../../utils/reporteDiario';
import '../compartido-usuario-empleado-admin/empleado.css';

// Pasa cualquier fecha a 'YYYY-MM-DD'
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

// Resta días a hoy y devuelve la fecha en 'YYYY-MM-DD'
function haceDias(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export default function ReportesAdminPage() {
  const [periodo, setPeriodo] = useState('mes');
  const hoyISO = new Date().toISOString().split('T')[0];

  // Fechas del rango personalizado
  const [desdePers, setDesdePers] = useState(hoyISO);
  const [hastaPers, setHastaPers] = useState(hoyISO);

  // Calcula el rango [desde, hasta] según el período elegido
  const { desde, hasta } = (() => {
    if (periodo === 'hoy') return { desde: hoyISO, hasta: hoyISO };
    if (periodo === 'semana') return { desde: haceDias(6), hasta: hoyISO };
    if (periodo === 'mes') return { desde: haceDias(29), hasta: hoyISO };
    // personalizado
    return { desde: desdePers, hasta: hastaPers };
  })();

  // ===== Datos del rango =====
  const pedidos = obtenerPedidos();
  const productos = obtenerProductos();
  const ingresos = (() => {
    try {
      const dato = JSON.parse(localStorage.getItem('keylupets_ingresos_prov_v1'));
      return Array.isArray(dato) ? dato : [];
    } catch {
      return [];
    }
  })();

  // Ventas pagadas dentro del rango
  const ventas = pedidos.filter((p) => {
    const f = fechaISO(p.fecha);
    return p.estadoPago === 'Pagado' && f >= desde && f <= hasta;
  });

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

  // Ganancia bruta estimada: (precio venta - costo proveedor) por unidad vendida
  const gananciaBruta = (() => {
    let ganancia = 0;
    ventas.forEach((p) => {
      (p.items || []).forEach((it) => {
        const prod = productos.find((x) => x.id === it.id);
        const costo = Number(prod?.costoProveedor || 0);
        // Solo suma margen si hay costo registrado; si no, no descuenta de más
        const margen = costo > 0 ? it.precio - costo : 0;
        ganancia += margen * it.cantidad;
      });
    });
    return ganancia;
  })();

  // Salidas de mercancía agrupadas por categoría
  const salidasPorCategoria = (() => {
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

  // Resumen de salidas agrupado solo por categoría (para la tabla en pantalla)
  const resumenCategorias = (() => {
    const mapa = {};
    salidasPorCategoria.forEach((s) => {
      if (!mapa[s.categoria]) mapa[s.categoria] = { categoria: s.categoria, cantidad: 0, valor: 0 };
      mapa[s.categoria].cantidad += s.cantidad;
      mapa[s.categoria].valor += s.valor;
    });
    return Object.values(mapa);
  })();

  // Ingresos de proveedor AUTORIZADOS dentro del rango
  const ingresosAutorizados = ingresos.filter((i) => {
    const f = fechaISO(i.fecha);
    return i.estado === 'Autorizado' && f >= desde && f <= hasta;
  });

  const etiquetaPeriodo =
    periodo === 'hoy'
      ? 'Hoy'
      : periodo === 'semana'
      ? 'Últimos 7 días'
      : periodo === 'mes'
      ? 'Último mes'
      : 'Rango personalizado';

  // Descarga el informe ejecutivo en PDF del rango seleccionado
  const exportarReporte = () => {
    generarReporteDiario({
      fecha: `${desde} a ${hasta}`,
      ventas,
      totales: {
        efectivo: totalEfectivo,
        digital: totalDigital,
        ingresos: totalIngresos,
        unidades,
        ganancia: gananciaBruta,
      },
      salidasPorCategoria,
      ingresosAutorizados,
    });
  };

  return (
    <>
      <SidebarAdmin activa="reportes" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4 d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Reportes y cierre de caja</h1>
              <p className="descripcion mb-0">
                Auditoría del cuadre entre efectivo, pagos en línea y salidas de mercancía.
              </p>
            </div>

            <div className="d-flex flex-wrap align-items-end gap-2">
              <div>
                <label className="form-label small fw-semibold mb-1">Período</label>
                <select
                  className="form-select"
                  value={periodo}
                  onChange={(e) => setPeriodo(e.target.value)}
                >
                  <option value="hoy">Hoy</option>
                  <option value="semana">Últimos 7 días</option>
                  <option value="mes">Último mes</option>
                  <option value="personalizado">Rango personalizado</option>
                </select>
              </div>

              {/* Inputs de rango personalizado */}
              {periodo === 'personalizado' && (
                <>
                  <div>
                    <label className="form-label small fw-semibold mb-1">Desde</label>
                    <input
                      type="date"
                      className="form-control"
                      value={desdePers}
                      max={hastaPers}
                      onChange={(e) => setDesdePers(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold mb-1">Hasta</label>
                    <input
                      type="date"
                      className="form-control"
                      value={hastaPers}
                      min={desdePers}
                      max={hoyISO}
                      onChange={(e) => setHastaPers(e.target.value)}
                    />
                  </div>
                </>
              )}

              <button
                type="button"
                className="btn btn-dark text-nowrap"
                onClick={exportarReporte}
              >
                <i className="bi bi-file-earmark-pdf me-2"></i>Descargar PDF
              </button>
            </div>
          </div>

          {/* Tarjetas de cuadre */}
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
                {/* Ganancia bruta estimada */}
                <small className="text-muted">
                  Ganancia bruta est.: {formatearPrecio(gananciaBruta)}
                </small>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-dark">
                <small className="text-dark fw-semibold">Unidades vendidas</small>
                <span className="fs-4 fw-bold">{unidades}</span>
              </div>
            </div>
          </div>

          {/* Detalle de transacciones */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
            <div className="p-4 border-bottom d-flex justify-content-between align-items-center">
              <h2 className="h5 fw-bold mb-0">Transacciones · {etiquetaPeriodo}</h2>
              <small className="text-muted">{desde} a {hasta}</small>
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

          {/* Fila de auditoría: salidas por categoría + ingresos autorizados */}
          <div className="row g-4">
            {/* Salidas de mercancía por categoría */}
            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <h2 className="h6 fw-bold mb-3">Salidas de mercancía por categoría</h2>
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Categoría</th>
                        <th className="text-center">Unidades</th>
                        <th className="text-end">Total recaudado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resumenCategorias.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="text-center py-3 text-muted small">
                            Sin salidas en el período.
                          </td>
                        </tr>
                      ) : (
                        resumenCategorias.map((c) => (
                          <tr key={c.categoria}>
                            <td>{c.categoria}</td>
                            <td className="text-center">{c.cantidad}</td>
                            <td className="text-end fw-semibold">
                              {formatearPrecio(c.valor)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Ingresos de proveedores autorizados */}
            <div className="col-12 col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <h2 className="h6 fw-bold mb-3">Ingresos de proveedores autorizados</h2>
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Fecha</th>
                        <th>Proveedor</th>
                        <th>Producto</th>
                        <th className="text-center">Uds.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ingresosAutorizados.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center py-3 text-muted small">
                            Sin ingresos autorizados en el período.
                          </td>
                        </tr>
                      ) : (
                        ingresosAutorizados.map((i) => (
                          <tr key={i.id}>
                            <td className="fw-semibold">{i.id}</td>
                            <td className="small">{i.fecha}</td>
                            <td className="small">{i.proveedor}</td>
                            <td className="small">{i.producto}</td>
                            <td className="text-center">+{i.cantidad}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
