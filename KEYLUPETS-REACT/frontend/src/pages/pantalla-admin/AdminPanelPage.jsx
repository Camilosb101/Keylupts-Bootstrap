import { useEffect } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import '../compartido-usuario-empleado-admin/empleado.css';

function AdminPanelPage() {
  useEffect(() => {
    console.log('[GET /api/admin/resumen] Cargando métricas del panel principal...');
  }, []);

  return (
    <>
      <SidebarAdmin activa="panel" />

      <div className="panel-layout">
        <main className="contenido-panel" id="panel-control">
          <div className="encabezado-contenido mb-4">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Panel Principal</h1>
              <p className="descripcion">
                Resumen general de inventario, pedidos y alertas del sistema.
              </p>
            </div>
          </div>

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
                  <strong>24</strong>
                </div>
              </article>
            </div>

            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta naranja">
                  <i className="bi bi-bag" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Pedidos Pendientes</span>
                  <strong>6</strong>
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
                  <strong>3</strong>
                </div>
              </article>
            </div>

            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta azul">
                  <i className="bi bi-clock" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Por Vencer Pronto</span>
                  <strong>2</strong>
                </div>
              </article>
            </div>
          </section>

          <div className="alert alert-dark d-flex align-items-center gap-2 rounded-4 mb-4" role="alert">
            <i className="bi bi-exclamation-triangle-fill" aria-hidden={true}></i>
            <strong>Alerta de Stock Bajo:</strong>
            <span>3 productos requieren reposición pronta.</span>
          </div>

          <section className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className="bi bi-bell" aria-hidden={true}></i>
              <h2 className="h5 fw-bold mb-0">Pedidos Recientes</h2>
            </div>
            <p className="text-muted small mb-0">
              Últimos movimientos registrados en la plataforma.
            </p>
          </section>
        </main>
      </div>
    </>
  );
}

export default AdminPanelPage;