// ============================================================
// NotFoundPage.jsx — Página de error 404
// ------------------------------------------------------------
// Se muestra cuando la URL no coincide con ninguna ruta definida
// en App.jsx (ruta comodín "*"). Solo informa el error y ofrece un
// enlace para volver al panel. No maneja estados ni localStorage.
// ============================================================
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-light text-center p-4">
      <h1 className="display-1 fw-bold text-dark">404</h1>
      <p className="fs-5 text-muted mb-4">
        La página que buscas no existe en KeyluPets.
      </p>
      <Link to="/dashboard" className="btn btn-dark">
        Volver al panel principal
      </Link>
    </div>
  );
}