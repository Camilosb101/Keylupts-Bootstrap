// ============================================================
// ProtectedRoute.jsx — Guardián de rutas privadas
// ------------------------------------------------------------
// Este componente protege las pantallas que solo deben ver usuarios
// que iniciaron sesión. Se usa en App.jsx envolviendo las rutas privadas.
//
// Cómo funciona:
//   - Pregunta al AuthContext si hay un usuario logueado (useAuth).
//   - Si todavía está "cargando" (leyendo localStorage), muestra un spinner.
//   - Si NO hay usuario, redirige al login con <Navigate>.
//   - Si SÍ hay usuario, pinta <Outlet /> (la ruta hija que pedía entrar).
// ============================================================
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  // Traemos el usuario actual y si el contexto aún está cargando
  const { usuario, cargando } = useAuth();
  const estaAutenticado = Boolean(usuario);

  // Mientras se verifica la sesión mostramos un indicador de carga
  if (cargando) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="spinner-border text-dark" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  // Sin sesión -> lo mandamos al login (replace: no deja volver atrás)
  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  // Con sesión -> dejamos pasar a la ruta protegida
  return <Outlet />;
}
