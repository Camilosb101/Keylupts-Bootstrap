// ============================================================
// Home.jsx — Pantalla pública de inicio (landing)
// ------------------------------------------------------------
// Es la primera pantalla que ve cualquier visitante (ruta "/").
// No necesita sesión. Solo muestra la marca KeyluPets, una breve
// presentación del sistema y un botón que lleva al login ("/login").
// No maneja estados ni localStorage: es una página informativa.
// ============================================================
import { Link } from 'react-router-dom';
import './home.css';

function Home() {
  return (
    <main className="inicio-pagina">
      <header className="barra-marca">
        <Link to="/" className="marca" aria-label="Inicio KeyluPets">
          <img
            src="/img/keylupets.png"
            alt="Logo de KeyluPets"
            style={{ height: '170px', width: 'auto' }}
          />
        </Link>
      </header>

      <section className="inicio-contenido" aria-labelledby="titulo-inicio">
        <div className="inicio-presentacion">
          <p className="etiqueta">Sistema digital de pedidos con stock</p>
          <h1 id="titulo-inicio">Gestiona KeyluPets desde un solo lugar.</h1>
          <p className="descripcion">
            Accede al sistema y selecciona el perfil con el que deseas trabajar.
          </p>
          <Link to="/login" className="boton-acceso">
            Iniciar sesión
            <i className="bi bi-arrow-right" aria-hidden="true"></i>
          </Link>
        </div>

        <aside className="resumen-sistema" aria-label="Módulos del sistema">
          <h2>Módulos disponibles</h2>
          <ul>
            <li>
              <i className="bi bi-box-seam" aria-hidden="true"></i> Gestión de
              inventario
            </li>
            <li>
              <i className="bi bi-cart3" aria-hidden="true"></i> Ventas y
              carrito
            </li>
            <li>
              <i className="bi bi-people" aria-hidden="true"></i> Usuarios y
              roles
            </li>
            <li>
              <i className="bi bi-bar-chart" aria-hidden="true"></i> Reportes y
              seguimiento
            </li>
          </ul>
        </aside>
      </section>
    </main>
  );
}

export default Home;