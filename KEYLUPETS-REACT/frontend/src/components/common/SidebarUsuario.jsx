import { useState } from 'react';
import '../../pages/empleado.css';
import '../../pages/usuario.css';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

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
                Explorar tienda
              </small>

              <Link
                to="/usuario"
                onClick={cerrarMenu}
                className={`opcion-navegacion ${activa === 'catalogo' ? 'activa' : ''}`}
              >
                <i className="bi bi-grid-1x2" aria-hidden="true"></i>
                <span>Catálogo completo</span>
              </Link>

              <Link
                to="/usuario/comida"
                onClick={cerrarMenu}
                className={`opcion-navegacion ${activa === 'comida' ? 'activa' : ''}`}
              >
                <i className="bi bi-cup-hot" aria-hidden="true"></i>
                <span>Comida</span>
              </Link>

              <Link
                to="/usuario/accesorios"
                onClick={cerrarMenu}
                className={`opcion-navegacion ${activa === 'accesorios' ? 'activa' : ''}`}
              >
                <i className="bi bi-tag" aria-hidden="true"></i>
                <span>Accesorios</span>
              </Link>

              <Link
                to="/usuario/juguetes"
                onClick={cerrarMenu}
                className={`opcion-navegacion ${activa === 'juguetes' ? 'activa' : ''}`}
              >
                <i className="bi bi-dribbble" aria-hidden="true"></i>
                <span>Juguetes</span>
              </Link>

              <Link
                to="/usuario/salud"
                onClick={cerrarMenu}
                className={`opcion-navegacion ${activa === 'salud' ? 'activa' : ''}`}
              >
                <i className="bi bi-heart-pulse" aria-hidden="true"></i>
                <span>Salud</span>
              </Link>

              <hr className="border-secondary my-2" />

              <small className="text-uppercase text-white-50 px-3 fw-bold">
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
              {/* Encabezado del modal con botón de cerrar */}
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <p className="eyebrow mb-0">Mi cuenta</p>
                  <h2 className="h5 fw-bold mb-0">Configuración</h2>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar"
                  onClick={() => setModalActivo(null)}
                ></button>
              </div>

              {/* Formulario editable con todos los datos del cliente */}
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
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default SidebarUsuario;