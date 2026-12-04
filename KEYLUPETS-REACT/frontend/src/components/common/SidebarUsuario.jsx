import '../../pages/empleado.css';
import '../../pages/usuario.css';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function SidebarUsuario({ activa = 'catalogo', cantidadCarrito = 0, onAbrirCarrito }) {
  const { usuario, setUsuario } = useAuth();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    if (setUsuario) setUsuario(null);
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="barra-superior">
        <Link to="/usuario" className="marca" aria-label="Inicio catálogo KeyluPets">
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
            <small>Tienda del cliente</small>
          </span>
        </Link>

        <div className="usuario-superior">
          <button
            type="button"
            className="boton-carrito-top"
            onClick={onAbrirCarrito}
            aria-label="Abrir carrito de compras"
          >
            <i className="bi bi-cart3" aria-hidden="true"></i>
            <span>Carrito</span>
            <span className="badge bg-dark rounded-pill">{cantidadCarrito}</span>
          </button>

          <span className="d-none d-md-inline">
            <i className="bi bi-person-circle me-1" aria-hidden="true"></i>
            {usuario?.nombre || 'Cliente'}
          </span>

          <button
            type="button"
            onClick={cerrarSesion}
            className="boton-salir bg-transparent border-0 fw-bold p-0"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <aside className="panel-navegacion" aria-label="Navegación del cliente">
        <Link
          to="/usuario"
          className={`opcion-navegacion ${activa === 'catalogo' ? 'activa' : ''}`}
        >
          <i className="bi bi-grid-1x2" aria-hidden="true"></i>
          <span>Catálogo completo</span>
        </Link>

        <Link
          to="/usuario/comida"
          className={`opcion-navegacion ${activa === 'comida' ? 'activa' : ''}`}
        >
          <i className="bi bi-cup-hot" aria-hidden="true"></i>
          <span>Comida</span>
        </Link>

        <Link
          to="/usuario/accesorios"
          className={`opcion-navegacion ${activa === 'accesorios' ? 'activa' : ''}`}
        >
          <i className="bi bi-tag" aria-hidden="true"></i>
          <span>Accesorios</span>
        </Link>

        <Link
          to="/usuario/juguetes"
          className={`opcion-navegacion ${activa === 'juguetes' ? 'activa' : ''}`}
        >
          <i className="bi bi-dribbble" aria-hidden="true"></i>
          <span>Juguetes</span>
        </Link>

        <Link
          to="/usuario/salud"
          className={`opcion-navegacion ${activa === 'salud' ? 'activa' : ''}`}
        >
          <i className="bi bi-heart-pulse" aria-hidden="true"></i>
          <span>Salud</span>
        </Link>

        <hr className="border-secondary my-2" />

        <Link
          to="/usuario/pedidos"
          className={`opcion-navegacion ${activa === 'pedidos' ? 'activa' : ''}`}
        >
          <i className="bi bi-bag-check" aria-hidden="true"></i>
          <span>Mis pedidos</span>
        </Link>
      </aside>
    </>
  );
}

export default SidebarUsuario;