// ============================================================
// BloqueoSeccion.jsx — Candado por PIN de las secciones admin
// ------------------------------------------------------------
// Componente "envoltorio" que protege las secciones sensibles del
// panel admin (Inventario, Autorizaciones, Equipo, Reportes). Se usa
// en App.jsx rodeando esas rutas.
//
// Estado (useState):
//   - desbloqueado: arranca leyendo sesionDesbloqueada() (sessionStorage).
//   - clave / error: entrada del PIN y mensaje de fallo.
//
// Si la sesión no está verificada (o caducó a los 10 min), muestra la
// tarjeta "Acceso Protegido" pidiendo PIN/contraseña; al validar con
// validarClaveAdmin() marca el desbloqueo y deja ver los children.
// El botón "Bloquear sesión" del SidebarAdmin limpia esa verificación.
// ============================================================
import { useState } from 'react';
import SidebarAdmin from './SidebarAdmin';
import {
  validarClaveAdmin,
  marcarDesbloqueo,
  sesionDesbloqueada,
} from '../../utils/seguridadAdmin';

/**
 * Envuelve una sección protegida del Panel Administrativo.
 * Si la sesión admin no está verificada (o caducó), muestra una tarjeta de
 * "Acceso Protegido" pidiendo el PIN o la contraseña. Una vez verificada,
 * renderiza el contenido (children) durante la sesión activa.
 */
function BloqueoSeccion({ titulo = 'Acceso Protegido', children }) {
  const [desbloqueado, setDesbloqueado] = useState(() => sesionDesbloqueada());
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');

  const verificar = (e) => {
    e.preventDefault();
    if (validarClaveAdmin(clave)) {
      marcarDesbloqueo();
      setDesbloqueado(true);
      setClave('');
      setError('');
    } else {
      setError('PIN o contraseña incorrectos.');
    }
  };

  if (desbloqueado) {
    return children;
  }

  return (
    <>
      {/* Mantiene la barra del admin visible mientras la sección está bloqueada */}
      <SidebarAdmin />
      <div className="panel-layout">
        <main className="contenido-panel d-flex align-items-center justify-content-center">
          <div
            className="card border-0 shadow rounded-4 p-4 text-center"
            style={{ maxWidth: '420px', width: '100%' }}
          >
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle bg-dark text-white mx-auto mb-3"
          style={{ width: '64px', height: '64px' }}
        >
          <i className="bi bi-shield-lock fs-3"></i>
        </div>
        <h2 className="h5 fw-bold mb-1">{titulo}</h2>
        <p className="text-muted small mb-4">
          Verificación de seguridad. Ingresa tu PIN o contraseña de administrador para
          continuar.
        </p>

        <form onSubmit={verificar}>
          <input
            type="password"
            className="form-control text-center fs-5 mb-3"
            placeholder="••••"
            value={clave}
            onChange={(e) => {
              setClave(e.target.value);
              setError('');
            }}
            autoFocus
          />
          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              <i className="bi bi-x-circle me-1"></i>
              {error}
            </div>
          )}
          <button type="submit" className="btn btn-dark w-100 fw-bold">
            <i className="bi bi-unlock me-1"></i>
            Desbloquear sección
          </button>
        </form>
          </div>
        </main>
      </div>
    </>
  );
}

export default BloqueoSeccion;
