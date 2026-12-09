import { useEffect, useState } from 'react';

export default function MiPerfilSection({
  perfil,
  onGuardarPerfil,
  totalPedidos = 0,
  totalMascotas = 0,
}) {
  const [form, setForm] = useState({
    nombre: perfil?.nombre || '',
    correo: perfil?.correo || '',
    telefono: perfil?.telefono || '',
    direccion: perfil?.direccion || '',
  });
  const [error, setError] = useState('');
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    setForm({
      nombre: perfil?.nombre || '',
      correo: perfil?.correo || '',
      telefono: perfil?.telefono || '',
      direccion: perfil?.direccion || '',
    });
  }, [perfil]);

  const iniciales = (form.nombre || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setGuardado(false);

    const nombreLimpio = form.nombre.trim();
    const correoLimpio = form.correo.trim();
    const telLimpio = form.telefono.replace(/\D/g, '');
    const dirLimpia = form.direccion.trim();

    if (nombreLimpio.length < 2) {
      setError('Ingresa un nombre válido (mínimo 2 caracteres).');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      setError('Ingresa un correo electrónico con formato válido.');
      return;
    }

    if (telLimpio.length !== 10) {
      setError('El número de teléfono debe tener 10 dígitos.');
      return;
    }

    if (dirLimpia && dirLimpia.length < 6) {
      setError('La dirección debe ser más detallada (mínimo 6 caracteres).');
      return;
    }

    onGuardarPerfil({
      nombre: nombreLimpio,
      correo: correoLimpio,
      telefono: telLimpio,
      direccion: dirLimpia,
    });
    setGuardado(true);
  };

  const handleRestablecer = () => {
    setForm({
      nombre: perfil?.nombre || '',
      correo: perfil?.correo || '',
      telefono: perfil?.telefono || '',
      direccion: perfil?.direccion || '',
    });
    setError('');
    setGuardado(false);
  };

  return (
    <section className="kp-u-section" aria-labelledby="titulo-mi-perfil">
      <div className="kp-u-section-head">
        <div>
          <p className="kp-u-eyebrow">Mi cuenta</p>
          <h2 id="titulo-mi-perfil">Mi perfil</h2>
        </div>
      </div>

      <div className="kp-u-profile-layout">
        {/* Tarjeta resumen de cuenta */}
        <aside className="kp-u-card">
          <div className="kp-u-profile-avatar" aria-hidden="true">
            {iniciales || 'U'}
          </div>
          <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: 800 }}>
            {perfil?.nombre || 'Usuario'}
          </h3>
          <p style={{ margin: '0 0 0.35rem', color: '#64748b', fontSize: '0.9rem', wordBreak: 'break-all' }}>
            {perfil?.correo}
          </p>
          <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
            <i className="bi bi-telephone" style={{ color: '#ff6b00', marginRight: '6px' }}></i>
            {perfil?.telefono || 'Sin teléfono'}
          </p>
          <p style={{ margin: '0.35rem 0 0', color: '#475569', fontSize: '0.88rem' }}>
            <i className="bi bi-geo-alt" style={{ color: '#ff6b00', marginRight: '6px' }}></i>
            {perfil?.direccion || 'Sin dirección guardada'}
          </p>

          <div className="kp-u-stat-row">
            <div className="kp-u-stat-box">
              <strong>{totalPedidos}</strong>
              <span>Pedidos</span>
            </div>
            <div className="kp-u-stat-box">
              <strong>{totalMascotas}</strong>
              <span>Mascotas</span>
            </div>
          </div>
        </aside>

        {/* Formulario editable */}
        <div className="kp-u-card">
          <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.15rem', fontWeight: 800 }}>
            Información personal y de entrega
          </h3>
          <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: '#64748b' }}>
            Los datos que guardes aquí se usarán automáticamente en tus compras por Nequi o recogida en tienda.
          </p>

          {error && <div className="kp-u-error-msg">{error}</div>}
          {guardado && (
            <div className="kp-u-success-msg">
              <i className="bi bi-check-circle-fill" style={{ marginRight: '6px' }}></i>
              Tus datos fueron actualizados correctamente.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="kp-u-form-grid">
              <div className="kp-u-field">
                <label htmlFor="perfil-nombre">Nombre completo</label>
                <input
                  id="perfil-nombre"
                  type="text"
                  placeholder="Tu nombre y apellido"
                  value={form.nombre}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, nombre: e.target.value }));
                    setGuardado(false);
                  }}
                  required
                />
              </div>

              <div className="kp-u-field">
                <label htmlFor="perfil-telefono">Número de teléfono</label>
                <input
                  id="perfil-telefono"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Ej: 3001234567"
                  value={form.telefono}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, telefono: e.target.value }));
                    setGuardado(false);
                  }}
                  required
                />
              </div>

              <div className="kp-u-field full">
                <label htmlFor="perfil-correo">Correo electrónico</label>
                <input
                  id="perfil-correo"
                  type="email"
                  placeholder="usuario@keylupets.com"
                  value={form.correo}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, correo: e.target.value }));
                    setGuardado(false);
                  }}
                  required
                />
              </div>

              <div className="kp-u-field full">
                <label htmlFor="perfil-direccion">Dirección principal de entrega</label>
                <input
                  id="perfil-direccion"
                  type="text"
                  placeholder="Ej: Carrera 91 # 145-20, Barrio Suba, Bogotá"
                  value={form.direccion}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, direccion: e.target.value }));
                    setGuardado(false);
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="kp-u-btn-secondary"
                onClick={handleRestablecer}
              >
                Restablecer
              </button>
              <button type="submit" className="kp-u-btn-primary">
                <i className="bi bi-save" aria-hidden="true"></i>
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}