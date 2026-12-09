// ============================================================
// Registro.jsx — Crear cuenta nueva (pública)
// ------------------------------------------------------------
// Formulario para que un visitante cree su cuenta de "usuario".
//
// Estados (useState):
//   - nombre, correo, contrasena, confirmarContrasena: campos del form.
//   - error: mensaje si faltan datos o las contraseñas no coinciden.
//
// Al registrarse, el rol se asigna solo con obtenerRolPorCorreo
// (reutilizada de Login.jsx) según el dominio del correo. Luego
// guarda la sesión con setUsuario (AuthContext) y entra al sistema.
// ============================================================
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { obtenerRolPorCorreo } from './Login';
import './Login.css';

function Registro() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setUsuario } = useAuth();

  const handleRegistro = (e) => {
    e.preventDefault();
    setError('');

    const correoNormalizado = correo.trim().toLowerCase();

    if (contrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (contrasena.length < 3) {
      setError('La contraseña debe tener al menos 3 caracteres.');
      return;
    }

    const guardados = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
    const yaExiste = guardados.some((u) => u.correo.toLowerCase() === correoNormalizado);

    if (yaExiste) {
      setError('Este correo ya está registrado. Inicia sesión.');
      return;
    }

    // Asigna rol automáticamente: @admin -> admin, @empleado -> empleado, otro -> usuario
    const rolAutomatico = obtenerRolPorCorreo(correoNormalizado);

    const nuevoUsuario = {
      nombre: nombre.trim(),
      correo: correoNormalizado,
      contrasena,
      rol: rolAutomatico,
    };

    localStorage.setItem('usuariosRegistrados', JSON.stringify([...guardados, nuevoUsuario]));

    const tokenSimulado = btoa(`${nuevoUsuario.correo}:${rolAutomatico}:${Date.now()}`);
    const datosSesion = {
      nombre: nuevoUsuario.nombre,
      correo: nuevoUsuario.correo,
      rol: rolAutomatico,
    };

    localStorage.setItem('token', tokenSimulado);
    localStorage.setItem('usuario', JSON.stringify(datosSesion));
    setUsuario(datosSesion);

    // Redirección exacta según App.jsx
    if (rolAutomatico === 'admin') {
      navigate('/admin', { replace: true });
    } else if (rolAutomatico === 'empleado') {
      navigate('/empleado', { replace: true });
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
        <p>Crea tu cuenta para acceder a KeyluPets</p>
      </header>

      <section className="login-card" aria-labelledby="titulo-registro">
        <h1 id="titulo-registro">Crear Cuenta</h1>

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleRegistro} className="login-form">
          <div className="campo-formulario">
            <label htmlFor="nombre" className="form-label">
              <i className="bi bi-person" aria-hidden="true"></i>
              Nombre Completo
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              className="form-control"
              placeholder="Ej: Dilan Pineda"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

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
              placeholder="Ej: tu.correo@gmail.com"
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
              placeholder="Crea una contraseña"
              autoComplete="new-password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
            />
          </div>

          <div className="campo-formulario">
            <label htmlFor="confirmarContrasena" className="form-label">
              <i className="bi bi-lock-fill" aria-hidden="true"></i>
              Confirmar Contraseña
            </label>
            <input
              type="password"
              id="confirmarContrasena"
              name="confirmarContrasena"
              className="form-control"
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              value={confirmarContrasena}
              onChange={(e) => setConfirmarContrasena(e.target.value)}
              required
            />
          </div>

          <div className="botones-rol mt-3">
            <button type="submit" className="boton-rol boton-admin">
              <i className="bi bi-person-plus" aria-hidden="true"></i>
              Registrarse
            </button>
          </div>

          <div className="text-center mt-3 pt-3 border-top">
            <span className="text-muted" style={{ fontSize: '0.9rem' }}>
              ¿Ya tienes una cuenta?{' '}
            </span>
            <Link
              to="/login"
              className="fw-semibold text-decoration-none"
              style={{ fontSize: '0.9rem' }}
            >
              Iniciar sesión
            </Link>
          </div>
        </form>
      </section>
    </main>
  );
}

export default Registro;