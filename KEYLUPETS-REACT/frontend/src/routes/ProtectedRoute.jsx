// ============================================================
// ProtectedRoute.jsx — Guardián de rutas privadas
// ------------------------------------------------------------
// Este componente protege las pantallas que solo deben ver usuarios
// que iniciaron sesión, y opcionalmente las que son exclusivas de un rol.
// Se usa en App.jsx envolviendo las rutas privadas.
//
// Cómo funciona:
//   - Pregunta al AuthContext si hay un usuario logueado (useAuth).
//   - Si todavía está "cargando" (leyendo localStorage), muestra un spinner.
//   - Si NO hay usuario, redirige al login con <Navigate>.
//   - Si se pasa "rolesPermitidos" y el rol del usuario no está incluido,
//     lo manda a SU panel (según su rol), evitando que entre por URL a una
//     sección de otro rol (ej: un cliente escribiendo /admin).
//   - Si todo está bien, pinta <Outlet /> (la ruta hija que pedía entrar).
// ============================================================
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Panel de inicio que le corresponde a cada rol
const INICIO_POR_ROL = {
  admin: '/admin',
  empleado: '/empleado',
  usuario: '/usuario',
};

export default function ProtectedRoute({ rolesPermitidos = null }) {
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

  // Con sesión pero rol no autorizado para esta zona -> a su propio panel
  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    const destino = INICIO_POR_ROL[usuario.rol] || '/';
    return <Navigate to={destino} replace />;
  }

  // Todo correcto -> dejamos pasar a la ruta protegida
  return <Outlet />;
}
