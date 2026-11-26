// Pertenece a: Clase 04
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Topbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center">
      <span className="fw-semibold text-dark">
        Gestión de Inventario y Ventas
      </span>

      <div className="d-flex align-items-center gap-3">
        <div className="text-end">
          <div className="fw-semibold small text-dark">{usuario?.nombre}</div>
          <span className="badge bg-dark">{usuario?.rol}</span>
        </div>

        <button
          type="button"
          className="btn btn-outline-dark btn-sm"
          onClick={handleLogout}
        >
          Salir
        </button>
      </div>
    </header>
  );
}