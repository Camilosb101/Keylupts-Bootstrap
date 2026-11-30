import SidebarEmpleado from '../components/common/SidebarEmpleado';
import './empleado.css';

function EmpleadoPanelPage() {
  return (
    <>
      <SidebarEmpleado activa="panel" />

      <div className="panel-layout">
        <main className="contenido-panel" id="inicio">
          <div className="encabezado-contenido">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Panel de trabajo</h1>
              <p className="descripcion">Gestiona el inventario y da seguimiento a los pedidos.</p>
            </div>
          </div>

          <section
            className="tarjetas-resumen row row-cols-1 row-cols-md-3 g-4"
            aria-label="Resumen del trabajo"
          >
            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta azul">
                  <i className="bi bi-box-seam" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Productos registrados</span>
                  <strong>0</strong>
                </div>
              </article>
            </div>
            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta naranja">
                  <i className="bi bi-bag" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Pedidos pendientes</span>
                  <strong>0</strong>
                </div>
              </article>
            </div>
            <div className="col">
              <article className="tarjeta-resumen h-100">
                <div className="icono-tarjeta rojo">
                  <i className="bi bi-exclamation-triangle" aria-hidden={true}></i>
                </div>
                <div>
                  <span>Alertas de stock</span>
                  <strong>0</strong>
                </div>
              </article>
            </div>
          </section>

          <section className="acciones-operativas" aria-labelledby="titulo-acciones">
            <div className="seccion-encabezado">
              <h2 id="titulo-acciones">Accesos rápidos</h2>
              <span>Herramientas disponibles</span>
            </div>
            <div className="accesos-grid row row-cols-1 row-cols-md-2 g-3">
              <div className="col">
                <a href="#catalogo" className="acceso-operativo h-100">
                  <i className="bi bi-shop" aria-hidden={true}></i>
                  <span>
                    <strong>Ver catálogo</strong>
                    <small>Explorar productos disponibles</small>
                  </span>
                  <i className="bi bi-arrow-right" aria-hidden={true}></i>
                </a>
              </div>
              <div className="col">
                <a href="#inventario" className="acceso-operativo h-100">
                  <i className="bi bi-box-seam" aria-hidden={true}></i>
                  <span>
                    <strong>Revisar inventario</strong>
                    <small>Consultar productos y stock</small>
                  </span>
                  <i className="bi bi-arrow-right" aria-hidden={true}></i>
                </a>
              </div>
              <div className="col">
                <a href="#pedidos" className="acceso-operativo h-100">
                  <i className="bi bi-bag-check" aria-hidden={true}></i>
                  <span>
                    <strong>Gestionar pedidos</strong>
                    <small>Consultar pedidos registrados</small>
                  </span>
                  <i className="bi bi-arrow-right" aria-hidden={true}></i>
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}

export default EmpleadoPanelPage;