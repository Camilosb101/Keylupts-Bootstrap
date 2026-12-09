// ============================================================
// RecuperarPassword.jsx — Restablecer contraseña (pública)
// ------------------------------------------------------------
// Formulario simple para simular el cambio de contraseña.
//
// Estados (useState):
//   - correo, nuevaContrasena, confirmarContrasena: campos del form.
//   - error: mensaje si algo no coincide o falta.
//   - exito: mensaje verde cuando el cambio se "guarda".
//
// Nota: al ser 100% frontend con datos simulados, aquí solo se
// valida el formulario y se muestra el resultado; luego redirige
// al login. No hay envío de correos reales ni backend.
// ============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { leerLista } from './Login';
import './Login.css';

function RecuperarPassword() {
  const [correo, setCorreo] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const navigate = useNavigate();

  const handleRecuperar = (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    const correoNormalizado = correo.trim().toLowerCase();

    if (nuevaContrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (nuevaContrasena.length < 3) {
      setError('La contraseña debe tener al menos 3 caracteres.');
      return;
    }

    const guardados = leerLista('usuariosRegistrados');
    const indice = guardados.findIndex(
      (u) => u.correo.toLowerCase() === correoNormalizado
    );

    if (indice === -1) {
      setError('No encontramos ninguna cuenta registrada con ese correo.');
      return;
    }

    // Actualizar la contraseña del usuario encontrado
    guardados[indice].contrasena = nuevaContrasena;
    localStorage.setItem('usuariosRegistrados', JSON.stringify(guardados));

    setExito('¡Contraseña actualizada correctamente! Redirigiendo al login...');
    setTimeout(() => {
      navigate('/login');
    }, 1800);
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
        <p>Recupera el acceso a tu cuenta de KeyluPets</p>
      </header>

      <section className="login-card" aria-labelledby="titulo-recuperar">
        <h1 id="titulo-recuperar">Restablecer Contraseña</h1>

        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        {exito && (
          <div className="alert alert-success py-2" role="alert">
            {exito}
          </div>
        )}

        <form onSubmit={handleRecuperar} className="login-form">
          <div className="campo-formulario">
            <label htmlFor="correo" className="form-label">
              <i className="bi bi-envelope" aria-hidden="true"></i>
              Correo Electrónico Registrado
            </label>
            <input
              type="email"
              id="correo"
              className="form-control"
              placeholder="Ej: usuario@gmail.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="campo-formulario">
            <label htmlFor="nuevaContrasena" className="form-label">
              <i className="bi bi-lock" aria-hidden="true"></i>
              Nueva Contraseña
            </label>
            <input
              type="password"
              id="nuevaContrasena"
              className="form-control"
              placeholder="Escribe tu nueva contraseña"
              value={nuevaContrasena}
              onChange={(e) => setNuevaContrasena(e.target.value)}
              required
            />
          </div>

          <div className="campo-formulario">
            <label htmlFor="confirmarContrasena" className="form-label">
              <i className="bi bi-lock-fill" aria-hidden="true"></i>
              Confirmar Nueva Contraseña
            </label>
            <input
              type="password"
              id="confirmarContrasena"
              className="form-control"
              placeholder="Repite la nueva contraseña"
              value={confirmarContrasena}
              onChange={(e) => setConfirmarContrasena(e.target.value)}
              required
            />
          </div>

          <div className="botones-rol mt-3">
            <button type="submit" className="boton-rol boton-admin">
              <i className="bi bi-key" aria-hidden="true"></i>
              Guardar Nueva Contraseña
            </button>
          </div>

          <div className="text-center mt-3 pt-3 border-top">
            <Link
              to="/login"
              className="fw-semibold text-decoration-none"
              style={{ fontSize: '0.9rem' }}
            >
              Volver a Iniciar Sesión
            </Link>
          </div>
        </form>
      </section>
    </main>
  );
}

export default RecuperarPassword;