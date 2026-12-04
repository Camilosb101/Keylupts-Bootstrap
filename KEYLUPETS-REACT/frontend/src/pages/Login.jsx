import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

// Usuarios de prueba (sin base de datos)
const USUARIOS_PRUEBA = [
  { correo: 'admin@keylupets.com', contrasena: '123', rol: 'admin', nombre: 'Administrador' },
  { correo: 'empleado@keylupets.com', contrasena: '123', rol: 'empleado', nombre: 'Empleado' },
  { correo: 'usuario@keylupets.com', contrasena: '123', rol: 'usuario', nombre: 'Usuario' },
];

function Login() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setUsuario } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // 1. Validar que el usuario exista con ese correo, contraseña y rol
    const usuarioValido = USUARIOS_PRUEBA.find(
      (u) => u.correo === correo && u.contrasena === contrasena && u.rol === rol
    );

    if (!usuarioValido) {
      setError('Correo, contraseña o rol incorrectos.');
      return;
    }

    // 2. Generar un token simulado
    const tokenSimulado = btoa(`${usuarioValido.correo}:${usuarioValido.rol}:${Date.now()}`);

    const datosUsuario = {
      nombre: usuarioValido.nombre,
      correo: usuarioValido.correo,
      rol: usuarioValido.rol,
    };

    // 3. Guardar en localStorage y avisarle a AuthContext
    localStorage.setItem('token', tokenSimulado);
    localStorage.setItem('usuario', JSON.stringify(datosUsuario));
    setUsuario(datosUsuario);

    // 4. Redirigir según el rol
    if (usuarioValido.rol === 'empleado') {
      navigate('/empleado', { replace: true });
    } else if (usuarioValido.rol === 'usuario') { // <--- NUEVO
      navigate('/usuario', { replace: true });    // <--- NUEVO
    } else {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <main className="login-page">
      <header className="brand-header">
        <a href="#top" className="brand-link" aria-label="Inicio KeyluPets">
          <img
            src="/img/keylupets.png"
            alt="Logo de KeyluPets"
            style={{ height: '170px', width: 'auto' }}
          />
        </a>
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
              placeholder="Ej: admin@keylupets.com"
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
              placeholder="Ingresa tu contraseña (123)"
              autoComplete="current-password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
            />
          </div>

          <a href="#seleccion-rol" className="enlace-ayuda">
            ¿Olvidaste tu contraseña?
          </a>

          <div className="seleccion-rol" id="seleccion-rol">
            <h2>Selecciona cómo deseas ingresar</h2>
            <p>Elige el rol que utilizarás para acceder al sistema.</p>
            <div className="botones-rol">
              <button
                type="submit"
                className="boton-rol boton-admin"
                onClick={() => setRol('admin')}
              >
                <i className="bi bi-shield-lock" aria-hidden="true"></i>
                Administrador
              </button>
              <button
                type="submit"
                className="boton-rol boton-empleado"
                onClick={() => setRol('empleado')}
              >
                <i className="bi bi-person-badge" aria-hidden="true"></i>
                Empleado
              </button>
              <button
                type="submit"
                className="boton-rol boton-usuario"
                onClick={() => setRol('usuario')}
              >
                <i className="bi bi-person" aria-hidden="true"></i>
                Usuario
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}

export default Login;