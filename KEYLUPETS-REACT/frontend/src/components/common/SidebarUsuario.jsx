import { useState } from 'react';
import '../../pages/empleado.css';
import '../../pages/usuario.css';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MASCOTAS_DISPONIBLES,
  PRODUCTOS_KEYLUPETS,
  CATEGORIAS_PRODUCTOS,
} from '../../data/productosData';

// Tipos de producto para el menú (todas las categorías menos 'Todo')
const TIPOS_PRODUCTO = CATEGORIAS_PRODUCTOS.filter((c) => c !== 'Todo');

// Devuelve los productos de una mascota y un tipo concretos (para el submenú de items)
function productosDe(mascotaClave, tipo) {
  return PRODUCTOS_KEYLUPETS.filter(
    (p) => p.mascotas && p.mascotas.includes(mascotaClave) && p.categoria === tipo
  );
}

// Clave de almacenamiento para los datos extra del perfil del cliente
const STORAGE_PERFIL = 'keylupets_perfil';

// Lee los datos de perfil guardados (teléfono, dirección, ciudad y foto)
function leerPerfil() {
  try {
    const guardado = localStorage.getItem(STORAGE_PERFIL);
    return guardado ? JSON.parse(guardado) : {};
  } catch {
    return {};
  }
}

function SidebarUsuario({ activa = 'catalogo' }) {
  const { usuario, setUsuario } = useAuth();
  const navigate = useNavigate();
  const [perfilAbierto, setPerfilAbierto] = useState(false);
  // Guarda qué modal de cuenta está abierto: 'config' (null = ninguno)
  const [modalActivo, setModalActivo] = useState(null);

  // Datos editables del formulario de configuración
  const [fotoPerfil, setFotoPerfil] = useState('');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [guardado, setGuardado] = useState(false);

  // Abre un modal de cuenta y cierra el menú lateral de perfil
  const abrirModal = (nombreModal) => {
    // Al abrir Configuración, precarga los datos actuales del usuario y del perfil guardado
    if (nombreModal === 'config') {
      const perfil = leerPerfil();
      setFotoPerfil(perfil.fotoPerfil || '');
      setNombre(perfil.nombre || usuario?.nombre || '');
      setCorreo(perfil.correo || usuario?.correo || '');
      setTelefono(perfil.telefono || '');
      setDireccion(perfil.direccion || '');
      setCiudad(perfil.ciudad || '');
      setGuardado(false);
    }
    setModalActivo(nombreModal);
    setPerfilAbierto(false);
  };

  // Cambia la foto de perfil leyendo el archivo elegido y convirtiéndolo a base64
  const cambiarFoto = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => setFotoPerfil(lector.result);
    lector.readAsDataURL(archivo);
  };

  // Guarda todos los datos del perfil en localStorage
  const guardarPerfil = (e) => {
    e.preventDefault();
    const datosPerfil = {
      fotoPerfil,
      nombre: nombre.trim(),
      correo: correo.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      ciudad: ciudad.trim(),
    };
    localStorage.setItem(STORAGE_PERFIL, JSON.stringify(datosPerfil));
    setGuardado(true);
  };

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    if (setUsuario) setUsuario(null);
    setPerfilAbierto(false);
    navigate('/login', { replace: true });
  };

  const cerrarMenu = () => setPerfilAbierto(false);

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
          </span>
        </Link>

        <div className="usuario-superior">
          <button
            type="button"
            className="boton-perfil-top"
            onClick={() => setPerfilAbierto(true)}
            aria-label="Abrir menú de perfil"
            aria-expanded={perfilAbierto}
          >
            <i className="bi bi-person-circle" aria-hidden="true"></i>
            <span>Perfil</span>
            <i className="bi bi-list ms-1" aria-hidden="true"></i>
          </button>
        </div>
      </header>

      {/* Segunda barra de navegación (blanca) debajo del banner negro */}
      <nav className="barra-navegacion-usuario">
        {/* Menú anidado propio de 3 niveles: Mascotas > Tipo de producto > Items */}
        <div className="menu-mascotas">
          <button type="button" className="enlace-navbar">
            <i className="bi bi-grid me-1" aria-hidden="true"></i>
            Mascotas
            <i className="bi bi-caret-down-fill ms-1 small" aria-hidden="true"></i>
          </button>

          {/* Nivel 1: lista de mascotas */}
          <ul className="submenu submenu-nivel1">
            {/* Opción para ver todo el catálogo sin filtrar por mascota */}
            <li>
              <Link className="submenu-item" to="/usuario">
                <i className="bi bi-grid-1x2 me-2"></i>
                Catálogo completo
              </Link>
            </li>

            {MASCOTAS_DISPONIBLES.map((mascota) => (
              <li key={mascota.clave} className="submenu-con-hijos">
                {/* Al hacer clic en la mascota va a su catálogo; al pasar el mouse abre tipos */}
                <Link
                  className="submenu-item"
                  to={`/usuario/mascota/${mascota.clave}`}
                >
                  <span className="d-flex align-items-center">
                    <img
                      src={mascota.imagen}
                      alt={mascota.nombre}
                      className="icono-mascota"
                    />
                    {mascota.nombre}
                  </span>
                  <i className="bi bi-caret-right-fill small" aria-hidden="true"></i>
                </Link>

                {/* Nivel 2: tipos de producto para esa mascota */}
                <ul className="submenu submenu-nivel2">
                  {TIPOS_PRODUCTO.map((tipo) => {
                    const items = productosDe(mascota.clave, tipo);
                    return (
                      <li key={tipo} className="submenu-con-hijos">
                        <Link
                          className="submenu-item"
                          to={`/usuario/mascota/${mascota.clave}`}
                        >
                          <span>{tipo}</span>
                          <i
                            className="bi bi-caret-right-fill small"
                            aria-hidden="true"
                          ></i>
                        </Link>

                        {/* Nivel 3: items concretos de esa mascota y tipo */}
                        <ul className="submenu submenu-nivel3">
                          {items.length === 0 ? (
                            <li className="submenu-vacio">Sin productos</li>
                          ) : (
                            items.map((prod) => (
                              <li key={prod.id}>
                                <Link
                                  className="submenu-item"
                                  to={`/usuario/mascota/${mascota.clave}`}
                                >
                                  {prod.nombre}
                                </Link>
                              </li>
                            ))
                          )}
                        </ul>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>

      </nav>

      {/* Menú lateral desplegable desde la derecha al oprimir Perfil */}
      {perfilAbierto && (
        <>
          <div className="usuario-backdrop" onClick={cerrarMenu}></div>
          <aside
            className="perfil-drawer-derecha"
            aria-label="Menú de perfil y navegación del cliente"
          >
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom border-secondary">
              <div className="d-flex align-items-center gap-3">
                <div className="perfil-avatar">
                  <i className="bi bi-person-fill fs-4" aria-hidden="true"></i>
                </div>
                <div>
                  <strong className="d-block text-white">
                    {usuario?.nombre || 'Cliente KeyluPets'}
                  </strong>
                  <small className="text-white-50">
                    {usuario?.correo || 'cliente@keylupets.com'}
                  </small>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-sm btn-outline-light rounded-circle"
                onClick={cerrarMenu}
                aria-label="Cerrar menú de perfil"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>

            <nav className="p-3 d-flex flex-column gap-2 flex-grow-1 overflow-auto">
              <small className="text-uppercase text-white-50 px-3 pt-2 fw-bold">
                Mi cuenta
              </small>

              <Link
                to="/usuario/pedidos"
                onClick={cerrarMenu}
                className={`opcion-navegacion ${activa === 'pedidos' ? 'activa' : ''}`}
              >
                <i className="bi bi-bag-check" aria-hidden="true"></i>
                <span>Mis pedidos</span>
              </Link>

              {/* Mis mascotas: pantalla dedicada */}
              <Link
                to="/usuario/mascotas"
                onClick={cerrarMenu}
                className={`opcion-navegacion ${activa === 'mascotas' ? 'activa' : ''}`}
              >
                <i className="bi bi-heart" aria-hidden="true"></i>
                <span>Mis mascotas</span>
              </Link>

              {/* Configuración: se maneja con un modal */}
              <button
                type="button"
                onClick={() => abrirModal('config')}
                className="opcion-navegacion"
              >
                <i className="bi bi-gear" aria-hidden="true"></i>
                <span>Configuración</span>
              </button>

              <hr className="border-secondary my-2" />

              {/* Sección Información: botones que antes estaban en la barra superior */}
              <small className="text-uppercase text-white-50 px-3 fw-bold">
                Información
              </small>

              <button
                type="button"
                onClick={() => abrirModal('nosotros')}
                className="opcion-navegacion"
              >
                <i className="bi bi-info-circle" aria-hidden="true"></i>
                <span>Sobre nosotros</span>
              </button>

              <button
                type="button"
                onClick={() => abrirModal('garantias')}
                className="opcion-navegacion"
              >
                <i className="bi bi-shield-check" aria-hidden="true"></i>
                <span>Garantías</span>
              </button>

              <button
                type="button"
                onClick={() => abrirModal('envios')}
                className="opcion-navegacion"
              >
                <i className="bi bi-truck" aria-hidden="true"></i>
                <span>Envíos</span>
              </button>

              <button
                type="button"
                onClick={() => abrirModal('contacto')}
                className="opcion-navegacion"
              >
                <i className="bi bi-telephone" aria-hidden="true"></i>
                <span>Contacto</span>
              </button>
            </nav>

            <div className="p-3 border-top border-secondary">
              <button
                type="button"
                onClick={cerrarSesion}
                className="btn btn-outline-danger w-100 fw-bold d-flex align-items-center justify-content-center gap-2"
              >
                <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                <span>Cerrar sesión</span>
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Modal de cuenta (mascotas, historial o configuración) usando el estilo del proyecto */}
      {modalActivo && (
        <>
          <div className="usuario-backdrop" onClick={() => setModalActivo(null)}></div>
          <div className="usuario-modal-wrap" role="dialog" aria-modal="true">
            <div className="usuario-modal-card p-4">
              {/* Encabezado del modal con título según la sección y botón de cerrar */}
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <p className="eyebrow mb-0">
                    {modalActivo === 'config' ? 'Mi cuenta' : 'Información'}
                  </p>
                  <h2 className="h5 fw-bold mb-0">
                    {modalActivo === 'config' && 'Configuración'}
                    {modalActivo === 'nosotros' && 'Sobre nosotros'}
                    {modalActivo === 'garantias' && 'Garantías de compra'}
                    {modalActivo === 'envios' && 'Envíos'}
                    {modalActivo === 'contacto' && 'Contacto'}
                  </h2>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar"
                  onClick={() => setModalActivo(null)}
                ></button>
              </div>

              {/* Sección Sobre nosotros */}
              {modalActivo === 'nosotros' && (
                <div className="text-muted">
                  <p>
                    En <strong>KeyluPets</strong> somos una tienda dedicada al cuidado y
                    bienestar de perros y gatos. Ofrecemos alimento, accesorios, juguetes
                    y productos de salud seleccionados para consentir a tu mascota.
                  </p>
                  <p className="mb-0">
                    Nuestro compromiso es brindar productos de calidad, buena atención y
                    precios justos para toda la familia peluda.
                  </p>
                </div>
              )}

              {/* Sección Garantías de compra */}
              {modalActivo === 'garantias' && (
                <div className="text-muted">
                  <p>Tu compra en KeyluPets está respaldada por nuestras garantías:</p>
                  <ul className="mb-0">
                    <li>Productos originales y en buen estado.</li>
                    <li>Cambios dentro de los primeros 5 días por defectos de fábrica.</li>
                    <li>Devolución del dinero si el producto llega dañado.</li>
                    <li>Atención a reclamos a través de nuestros canales de contacto.</li>
                  </ul>
                </div>
              )}

              {/* Sección Envíos */}
              {modalActivo === 'envios' && (
                <div className="text-muted">
                  <p>Conoce cómo manejamos los envíos de tus pedidos:</p>
                  <ul className="mb-0">
                    <li>Envíos a domicilio en la ciudad en 1 a 3 días hábiles.</li>
                    <li>Opción de recoger en tienda sin costo adicional.</li>
                    <li>Seguimiento del pedido desde la sección "Mis pedidos".</li>
                    <li>Envío gratis en compras superiores a $80.000.</li>
                  </ul>
                </div>
              )}

              {/* Sección Contacto */}
              {modalActivo === 'contacto' && (
                <div className="text-muted">
                  <p>Estamos para ayudarte. Puedes comunicarte con nosotros:</p>
                  <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                    <li>
                      <i className="bi bi-telephone me-2"></i>
                      (601) 555 1234
                    </li>
                    <li>
                      <i className="bi bi-envelope me-2"></i>
                      contacto@keylupets.com
                    </li>
                    <li>
                      <i className="bi bi-geo-alt me-2"></i>
                      Calle 123 # 45 - 67, Soacha
                    </li>
                    <li>
                      <i className="bi bi-clock me-2"></i>
                      Lunes a sábado, 8:00 a. m. - 7:00 p. m.
                    </li>
                  </ul>
                </div>
              )}

              {/* Botón para cerrar las secciones informativas */}
              {modalActivo !== 'config' && (
                <div className="mt-4">
                  <button
                    type="button"
                    className="btn btn-dark w-100"
                    onClick={() => setModalActivo(null)}
                  >
                    Cerrar
                  </button>
                </div>
              )}

              {/* Formulario editable con todos los datos del cliente (solo en Configuración) */}
              {modalActivo === 'config' && (
              <form onSubmit={guardarPerfil}>
                {/* Foto de perfil con opción de cambiarla */}
                <div className="text-center mb-3">
                  {fotoPerfil ? (
                    <img
                      src={fotoPerfil}
                      alt="Foto de perfil"
                      className="rounded-circle mb-2"
                      style={{ width: '90px', height: '90px', objectFit: 'cover' }}
                    />
                  ) : (
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle bg-dark text-white mb-2"
                      style={{ width: '90px', height: '90px' }}
                    >
                      <i className="bi bi-person-fill fs-1"></i>
                    </span>
                  )}

                  <div>
                    {/* La etiqueta funciona como botón para abrir el selector de archivo */}
                    <label className="btn btn-outline-dark btn-sm">
                      <i className="bi bi-camera me-1"></i>
                      Cambiar foto
                      <input
                        type="file"
                        accept="image/*"
                        className="d-none"
                        onChange={cambiarFoto}
                      />
                    </label>
                  </div>
                </div>

                {/* Aviso de confirmación al guardar */}
                {guardado && (
                  <div className="alert alert-success py-2 small" role="alert">
                    <i className="bi bi-check-circle me-1"></i>
                    Cambios guardados correctamente.
                  </div>
                )}

                <div className="mb-2">
                  <label className="form-label fw-semibold small">Nombre</label>
                  <input
                    type="text"
                    className="form-control"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label fw-semibold small">Correo</label>
                  <input
                    type="email"
                    className="form-control"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label fw-semibold small">Teléfono</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej: 310 555 1234"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                </div>

                <div className="mb-2">
                  <label className="form-label fw-semibold small">Dirección</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej: Calle 123 # 45 - 67"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">Ciudad</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej: Soacha"
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                  />
                </div>

                {/* Botones de guardar y cerrar */}
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-dark w-50"
                    onClick={() => setModalActivo(null)}
                  >
                    Cerrar
                  </button>
                  <button type="submit" className="btn btn-dark w-50 fw-bold">
                    Guardar cambios
                  </button>
                </div>
              </form>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default SidebarUsuario;