// ============================================================
// ModalPin.jsx — Confirmación de acciones críticas con PIN
// ------------------------------------------------------------
// Ventana emergente reutilizable que pide el PIN (o la contraseña)
// del administrador antes de ejecutar una acción sensible (eliminar
// un producto, autorizar, cambiar un rol, etc.).
//
// Estados (useState):
//   - clave: lo que el admin escribe.
//   - error: mensaje si el PIN/contraseña es incorrecto.
//
// Valida con validarClaveAdmin() (utils/seguridadAdmin). Si es
// correcto llama a onConfirmar; si no, muestra el error.
// Lo usan CatalogoAdminPage, AutorizacionesAdminPage, PerfilesAdminPage
// e InventarioEmpleadoPage.
// ============================================================
import { useState } from 'react';
import { validarClaveAdmin } from '../../utils/seguridadAdmin';

/**
 * Modal reutilizable para confirmar una acción crítica con PIN o contraseña de admin.
 * Props:
 *  - titulo: título del modal
 *  - descripcion: texto que explica qué acción se va a ejecutar
 *  - onConfirmar: función que se ejecuta si la clave es válida
 *  - onCancelar: función para cerrar sin ejecutar
 */
function ModalPin({ titulo = 'Confirmación de administrador', descripcion, onConfirmar, onCancelar }) {
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');

  const confirmar = (e) => {
    e.preventDefault();
    if (validarClaveAdmin(clave)) {
      onConfirmar();
    } else {
      setError('PIN o contraseña incorrectos.');
    }
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', zIndex: 1090 }}
      onClick={onCancelar}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content border-0 shadow rounded-4">
          <div className="modal-header bg-dark text-white rounded-top-4">
            <h5 className="modal-title fw-bold">
              <i className="bi bi-shield-lock me-2"></i>
              {titulo}
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="Cerrar"
              onClick={onCancelar}
            ></button>
          </div>

          <form onSubmit={confirmar}>
            <div className="modal-body p-4">
              {descripcion && (
                <p className="small text-muted mb-3">{descripcion}</p>
              )}
              <label className="form-label fw-semibold small">
                PIN o contraseña de administrador
              </label>
              <input
                type="password"
                className="form-control text-center fs-5"
                placeholder="••••"
                value={clave}
                onChange={(e) => {
                  setClave(e.target.value);
                  setError('');
                }}
                autoFocus
              />
              {error && (
                <div className="alert alert-danger py-2 small mt-3 mb-0" role="alert">
                  <i className="bi bi-x-circle me-1"></i>
                  {error}
                </div>
              )}
            </div>

            <div className="modal-footer border-0 pt-0 px-4 pb-4">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-dark">
                Confirmar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ModalPin;
