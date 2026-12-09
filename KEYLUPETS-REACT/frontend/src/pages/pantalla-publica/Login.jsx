// ============================================================
// Login.jsx — Inicio de sesión (pública)
// ------------------------------------------------------------
// Pantalla donde el usuario escribe correo y contraseña.
//
// Estados que maneja (useState):
//   - correo / contrasena: lo que el usuario va escribiendo.
//   - error: mensaje rojo cuando los datos no son válidos.
//
// Cómo valida (sin backend, todo con datos simulados):
//   1) Revisa el "equipo" creado por el admin en localStorage
//      (clave "keylupets_equipo") y bloquea empleados inactivos.
//   2) Si no está ahí, usa los USUARIOS_BASE de ejemplo.
//   3) Como último recurso, deduce el rol por el dominio del correo
//      (obtenerRolPorCorreo): @admin->admin, @empleado->empleado,
//      cualquier otro -> usuario.
//
// Al autenticar guarda el usuario con setUsuario (AuthContext) y
// navega al panel según el rol. La regla de dominio tambien la usa
// la pantalla de Registro.
// ============================================================
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

// Usuarios base por defecto siguiendo la regla de dominios
const USUARIOS_BASE = [
  { correo: 'admin@admin.com', contrasena: '123', rol: 'admin', nombre: 'Administrador' },
  { correo: 'empleado@empleado.com', contrasena: '123', rol: 'empleado', nombre: 'Empleado' },
  { correo: 'usuario@gmail.com', contrasena: '123', rol: 'usuario', nombre: 'Usuario' },
];

// Lee una lista (array) de localStorage de forma segura: si el dato está
// corrupto o no es un array, devuelve [] en vez de romper el login.
// Se exporta para reusarla en Registro y RecuperarPassword.
export function leerLista(clave) {
  try {
    const dato = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(dato) ? dato : [];
  } catch {
    return [];
  }
}

// Regla automática: @admin -> admin | @empleado -> empleado | correo personal -> usuario
export const obtenerRolPorCorreo = (correo) => {
  const correoLimpio = correo.trim().toLowerCase();
  const dominio = correoLimpio.split('@')[1] || '';

  if (dominio.startsWith('admin')) {
    return 'admin';
  }
  if (dominio.startsWith('empleado')) {
    return 'empleado';
  }
  return 'usuario';
};

function Login() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setUsuario } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const correoNormalizado = correo.trim().toLowerCase();

    // 1) Primero se valida contra el equipo creado por el administrador (keylupets_equipo)
    const equipo = leerLista('keylupets_equipo');
    const miembro = equipo.find(
      (u) => u.correo.toLowerCase() === correoNormalizado && u.contrasena === contrasena
    );

    if (miembro) {
      // Si la cuenta está inactiva, no puede iniciar sesión
      if (!miembro.activo) {
        setError('Tu cuenta está inactiva. Contacta al administrador.');
        return;
      }
      // El rol lo define el administrador (no el dominio del correo)
      const rolEquipo = miembro.rol === 'Administrador' ? 'admin' : 'empleado';
      const token = btoa(`${miembro.correo}:${rolEquipo}:${Date.now()}`);
      const datos = { nombre: miembro.nombre, correo: miembro.correo, rol: rolEquipo };
      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify(datos));
      setUsuario(datos);
      navigate(rolEquipo === 'admin' ? '/admin' : '/empleado', { replace: true });
      return;
    }

    // 2) Si no está en el equipo, se usa el flujo original (usuarios base + registrados)
    const guardados = leerLista('usuariosRegistrados');
    const todosLosUsuarios = [...USUARIOS_BASE, ...guardados];

    const usuarioValido = todosLosUsuarios.find(
      (u) => u.correo.toLowerCase() === correoNormalizado && u.contrasena === contrasena
    );

    if (!usuarioValido) {
      setError('Correo o contraseña incorrectos.');
      return;
    }

    // Asignar permisos según el dominio del correo
    const rolAsignado = obtenerRolPorCorreo(usuarioValido.correo);

    const tokenSimulado = btoa(`${usuarioValido.correo}:${rolAsignado}:${Date.now()}`);
    const datosUsuario = {
      nombre: usuarioValido.nombre,
      correo: usuarioValido.correo,
      rol: rolAsignado,
    };

    localStorage.setItem('token', tokenSimulado);
    localStorage.setItem('usuario', JSON.stringify(datosUsuario));
    setUsuario(datosUsuario);

    // Redirección exacta según App.jsx
    if (rolAsignado === 'admin') {
      navigate('/admin', { replace: true });
    } else if (rolAsignado === 'empleado') {
      navigate('/empleado', { replace: true });
    } else if (usuarioValido.rol === 'usuario') { // <--- NUEVO
      navigate('/usuario', { replace: true });    // <--- NUEVO
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <main className="login-page">
      <header className="brand-header">
        <Link to="/" className="brand-link" aria-label="Inicio KeyluPets">
          <img
            src="/img/keylupets.png"
            alt="Logo de KeyluPets"
            style={{ height: '170px', width: 'auto' }}
          />
        </Link>
        <p>¡Bienvenido de vuelta! Inicia sesión en tu cuenta</p>
      </header>

      <section className="login-card" aria-labelledby="titulo-login">
        <h1 id="titulo-login">Iniciar Sesión</h1>

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="campo-formulario">
            <label htmlFor="correo" className="form-label">
              <i className="bi bi-envelope" aria-hidden="true"></i>
              Correo Electrónico
            </label>
            <input
              type="email"
              id="correo"
              name="correo"
              className="form-control"
              placeholder="Ej: usuario@gmail.com"
              autoComplete="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="campo-formulario">
            <label htmlFor="contrasena" className="form-label">
              <i className="bi bi-lock" aria-hidden="true"></i>
              Contraseña
            </label>
            <input
              type="password"
              id="contrasena"
              name="contrasena"
              className="form-control"
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
            />
          </div>

          <Link to="/recuperar" className="enlace-ayuda">
            ¿Olvidaste tu contraseña?
          </Link>

          <div className="botones-rol mt-3">
            <button type="submit" className="boton-rol boton-admin">
              <i className="bi bi-box-arrow-in-right" aria-hidden="true"></i>
              Iniciar Sesión
            </button>
          </div>

          <div className="text-center mt-3 pt-3 border-top">
            <span className="text-muted" style={{ fontSize: '0.9rem' }}>
              ¿No tienes una cuenta?{' '}
            </span>
            <Link
              to="/registro"
              className="fw-semibold text-decoration-none"
              style={{ fontSize: '0.9rem' }}
            >
              Crear cuenta
            </Link>
          </div>
        </form>
      </section>
    </main>
  );
}

export default Login;