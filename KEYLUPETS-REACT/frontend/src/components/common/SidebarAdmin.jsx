// ============================================================
// SidebarAdmin.jsx — Menú lateral del administrador
// ------------------------------------------------------------
// Barra de navegación que aparece en todas las pantallas del admin.
// Recibe la prop "activa" para resaltar el enlace de la sección actual
// y usa <Link> para moverse entre secciones (panel, catálogo, pedidos,
// inventario, autorizaciones, proveedores, equipo, reportes).
// El botón de bloquear llama a bloquearSesion() (utils/seguridadAdmin)
// para que el panel vuelva a pedir el PIN.
// ============================================================
import { Link, useNavigate } from 'react-router-dom';
import { bloquearSesion } from '../../utils/seguridadAdmin';
import '../../pages/compartido-usuario-empleado-admin/empleado.css';

// Cuenta cuántas autorizaciones hay pendientes (ingresos + solicitudes de pedidos)
function contarPendientes() {
  try {
    const ingDato = JSON.parse(localStorage.getItem('keylupets_ingresos_prov_v1'));
    const solDato = JSON.parse(localStorage.getItem('keylupets_solicitudes_admin'));
    const ingresos = Array.isArray(ingDato) ? ingDato : [];
    const solicitudes = Array.isArray(solDato) ? solDato : [];
    const ingresosPend = ingresos.filter(
      (i) => i.estado === 'Pendiente por autorizar'
    ).length;
    const solicitudesPend = solicitudes.filter(
      (s) => s.estado === 'Pendiente'
    ).length;
    return ingresosPend + solicitudesPend;
  } catch {
    return 0;
  }
}

function SidebarAdmin({ activa = 'panel' }) {
  const totalPendientes = contarPendientes();
  const navigate = useNavigate();

  // Bloquea la sesión admin al instante y vuelve al panel principal
  const bloquearSesionAdmin = () => {
    bloquearSesion();
    navigate('/admin');
    // Recarga para que las secciones protegidas vuelvan a pedir verificación
    window.location.reload();
  };

  return (
    <>
      <header className="barra-superior">
        <Link to="/admin" className="marca" aria-label="Inicio de KeyluPets">
          <img
            src="/img/logodoshuellasblancas.png"
            alt="Logo de KeyluPets"
            style={{
              height: '64px',
              width: 'auto',
              transform: 'scale(1.30)',
              transformOrigin: 'left center',
              marginRight: '-5px',
            }}
          />
          <span>
            <strong>KeyluPets</strong>
            <small>Panel administrativo</small>
          </span>
        </Link>

        <div className="usuario-superior">
          <span>
            <i className="bi bi-shield-lock" aria-hidden={true}></i> Admin KeyluPets
          </span>
          {/* Bloquea de nuevo las secciones protegidas con un clic */}
          <button
            type="button"
            className="boton-salir"
            onClick={bloquearSesionAdmin}
            title="Volver a proteger todas las secciones"
          >
            <i className="bi bi-lock-fill me-1"></i>
            Bloquear sesión admin
          </button>
          <Link to="/login" className="boton-salir">
            Cerrar sesión
          </Link>
        </div>
      </header>

      <aside className="panel-navegacion" aria-label="Navegación administrativa">
        <Link
          to="/admin"
          className={`opcion-navegacion ${activa === 'panel' ? 'activa' : ''}`}
        >
          <i className="bi bi-grid-1x2" aria-hidden={true}></i>
          <span>Panel de control</span>
        </Link>

        <Link
          to="/admin/catalogo"
          className={`opcion-navegacion ${activa === 'catalogo' ? 'activa' : ''}`}
        >
          <i className="bi bi-shop" aria-hidden={true}></i>
          <span>Catálogo</span>
        </Link>

        <Link
          to="/admin/inventario"
          className={`opcion-navegacion ${activa === 'inventario' ? 'activa' : ''}`}
        >
          <i className="bi bi-box-seam" aria-hidden={true}></i>
          <span>Inventario</span>
        </Link>

        <Link
          to="/admin/pedidos"
          className={`opcion-navegacion ${activa === 'pedidos' ? 'activa' : ''}`}
        >
          <i className="bi bi-bag-check" aria-hidden={true}></i>
          <span>Pedidos</span>
        </Link>

        <Link
          to="/admin/proveedores"
          className={`opcion-navegacion ${activa === 'proveedores' ? 'activa' : ''}`}
        >
          <i className="bi bi-truck" aria-hidden={true}></i>
          <span>Proveedores</span>
        </Link>

        <Link
          to="/admin/autorizaciones"
          className={`opcion-navegacion ${activa === 'autorizaciones' ? 'activa' : ''}`}
        >
          <i className="bi bi-clipboard-check" aria-hidden={true}></i>
          <span>Autorizaciones</span>
          {/* Insignia numérica con el total de pendientes */}
          {totalPendientes > 0 && (
            <span className="badge bg-danger rounded-pill ms-auto">
              {totalPendientes}
            </span>
          )}
        </Link>

        <Link
          to="/admin/perfiles"
          className={`opcion-navegacion ${activa === 'perfiles' ? 'activa' : ''}`}
        >
          <i className="bi bi-people" aria-hidden={true}></i>
          <span>Equipo y empleados</span>
        </Link>

        <Link
          to="/admin/reportes"
          className={`opcion-navegacion ${activa === 'reportes' ? 'activa' : ''}`}
        >
          <i className="bi bi-graph-up-arrow" aria-hidden={true}></i>
          <span>Reportes</span>
        </Link>
      </aside>
    </>
  );
}

export default SidebarAdmin;