import { Link } from 'react-router-dom';
import '../../pages/compartido-usuario-empleado-admin/empleado.css';

function SidebarAdmin({ activa = 'panel' }) {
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
          to="/admin/perfiles"
          className={`opcion-navegacion ${activa === 'perfiles' ? 'activa' : ''}`}
        >
          <i className="bi bi-people" aria-hidden={true}></i>
          <span>Perfiles de usuario</span>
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