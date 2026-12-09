// ============================================================
// SidebarEmpleado.jsx — Menú lateral del empleado
// ------------------------------------------------------------
// Barra de navegación de las pantallas del empleado. La prop "activa"
// indica qué sección está abierta para resaltarla. Usa <Link> para
// navegar entre panel, catálogo, inventario, pedidos y proveedores.
// ============================================================
import "../../pages/compartido-usuario-empleado-admin/empleado.css";
import { Link } from 'react-router-dom';

function SidebarEmpleado({ activa = 'panel' }) {
  return (
    <>
      <header className="barra-superior">
        <Link to="/" className="marca" aria-label="Inicio de KeyluPets">
          <img
            src="/img/logodoshuellasblancas.png"
            alt="Logo de KeyluPets"
            style={{
              height: '64px',
              width: 'auto',
              transform: 'scale(1.30)',
              transformOrigin: 'left center',
              marginRight: '-5px'
            }}
          />
          <span>
            <strong>KeyluPets</strong>
            <small>Panel del empleado</small>
          </span>
        </Link>

        <div className="usuario-superior">
          <span>
            <i className="bi bi-person-badge" aria-hidden={true}></i> Empleado
          </span>
          <Link to="/login" className="boton-salir">
            Cerrar sesión
          </Link>
        </div>
      </header>

      <aside className="panel-navegacion" aria-label="Navegación del empleado">
        <Link
          to="/empleado"
          className={`opcion-navegacion ${activa === 'panel' ? 'activa' : ''}`}
          aria-current={activa === 'panel' ? 'page' : undefined}
        >
          <i className="bi bi-grid-1x2" aria-hidden={true}></i>
          <span>Panel de trabajo</span>
        </Link>

        <Link
          to="/empleado/catalogo"
          className={`opcion-navegacion ${activa === 'catalogo' ? 'activa' : ''}`}
          aria-current={activa === 'catalogo' ? 'page' : undefined}
        >
          <i className="bi bi-shop" aria-hidden={true}></i>
          <span>Catálogo</span>
        </Link>

        <Link
          to="/empleado/inventario"
          className={`opcion-navegacion ${activa === 'inventario' ? 'activa' : ''}`}
          aria-current={activa === 'inventario' ? 'page' : undefined}
        >
          <i className="bi bi-box-seam" aria-hidden={true}></i>
          <span>Inventario</span>
        </Link>

        <Link
          to="/empleado/pedidos"
          className={`opcion-navegacion ${activa === 'pedidos' ? 'activa' : ''}`}
          aria-current={activa === 'pedidos' ? 'page' : undefined}
        >
          <i className="bi bi-bag" aria-hidden={true}></i>
          <span>Pedidos</span>
        </Link>

        <Link
          to="/empleado/proveedores"
          className={`opcion-navegacion ${activa === 'proveedores' ? 'activa' : ''}`}
          aria-current={activa === 'proveedores' ? 'page' : undefined}
        >
          <i className="bi bi-truck" aria-hidden={true}></i>
          <span>Gestión de proveedores</span>
        </Link>
      </aside>
    </>
  );
}

export default SidebarEmpleado;