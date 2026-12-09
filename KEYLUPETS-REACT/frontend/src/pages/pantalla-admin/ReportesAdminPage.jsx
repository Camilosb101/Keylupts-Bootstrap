import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import '../compartido-usuario-empleado-admin/empleado.css';

const REPORTE_VENTAS = [
  { id: 'VTA-101', fecha: '2026-12-01', cliente: 'María López', total: 43400, estado: 'Completada' },
  { id: 'VTA-102', fecha: '2026-12-01', cliente: 'Carlos Méndez', total: 18500, estado: 'Completada' },
  { id: 'VTA-103', fecha: '2026-11-30', cliente: 'Sofía Castro', total: 64800, estado: 'Pendiente' },
  { id: 'VTA-104', fecha: '2026-11-29', cliente: 'Jorge Herrera', total: 24900, estado: 'Completada' },
];

export default function ReportesAdminPage() {
  const [periodo, setPeriodo] = useState('mes');

  const exportarReporte = () => {
    console.log(`[GET /api/admin/reportes/exportar?periodo=${periodo}] Generando reporte CSV/PDF...`);
    alert(`Reporte del período (${periodo}) generado. Revisa la consola para ver la petición simulada.`);
  };

  const totalIngresos = REPORTE_VENTAS.reduce((acc, item) => acc + item.total, 0);

  return (
    <>
      <SidebarAdmin activa="reportes" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Reportes y Estadísticas</h1>
              <p className="descripcion">
                Resumen financiero, rendimiento de ventas y movimientos del sistema.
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

              <button type="button" className="btn btn-dark text-nowrap" onClick={exportarReporte}>
                <i className="bi bi-download me-2"></i>Exportar
              </button>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="tarjeta-resumen">
                <div className="icono-tarjeta azul">
                  <i className="bi bi-currency-dollar"></i>
                </div>
                <div>
                  <span>Ingresos del período</span>
                  <strong>${totalIngresos.toLocaleString('es-CO')}</strong>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="tarjeta-resumen">
                <div className="icono-tarjeta naranja">
                  <i className="bi bi-receipt"></i>
                </div>
                <div>
                  <span>Ventas registradas</span>
                  <strong>{REPORTE_VENTAS.length}</strong>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="tarjeta-resumen">
                <div className="icono-tarjeta azul">
                  <i className="bi bi-star"></i>
                </div>
                <div>
                  <span>Producto estrella</span>
                  <strong>Alimento gato</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="p-4 border-bottom">
              <h2 className="h5 fw-bold mb-0">Detalle de transacciones</h2>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>Código</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {REPORTE_VENTAS.map((venta) => (
                    <tr key={venta.id}>
                      <td className="fw-semibold">{venta.id}</td>
                      <td>{venta.fecha}</td>
                      <td>{venta.cliente}</td>
                      <td className="fw-bold">${venta.total.toLocaleString('es-CO')}</td>
                      <td>
                        <span className={`badge ${venta.estado === 'Completada' ? 'bg-dark' : 'bg-warning text-dark'}`}>
                          {venta.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}