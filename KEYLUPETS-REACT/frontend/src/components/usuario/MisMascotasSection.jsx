import { useState } from 'react';

const FORM_MASCOTA_INICIAL = {
  nombre: '',
  especie: 'Perro',
  raza: '',
  sexo: 'Macho',
  edad: '',
  peso: '',
  color: '',
  esterilizado: 'No',
  comidaFavorita: '',
  alergias: '',
  foto: '',
};

export default function MisMascotasSection({
  mascotas,
  onAgregarMascota,
  onActualizarMascota,
  onEliminarMascota,
}) {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formMascota, setFormMascota] = useState(FORM_MASCOTA_INICIAL);
  const [errorForm, setErrorForm] = useState('');

  const abrirNuevaMascota = () => {
    setEditandoId(null);
    setFormMascota(FORM_MASCOTA_INICIAL);
    setErrorForm('');
    setModalAbierto(true);
  };

  const abrirEditarMascota = (mascota) => {
    setEditandoId(mascota.id);
    setFormMascota({
      nombre: mascota.nombre || '',
      especie: mascota.especie || 'Perro',
      raza: mascota.raza || '',
      sexo: mascota.sexo || 'Macho',
      edad: mascota.edad || '',
      peso: mascota.peso || '',
      color: mascota.color || '',
      esterilizado: mascota.esterilizado || 'No',
      comidaFavorita: mascota.comidaFavorita || '',
      alergias: mascota.alergias || '',
      foto: mascota.foto || '',
    });
    setErrorForm('');
    setModalAbierto(true);
  };

  const handleSubirFoto = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
      setErrorForm('Selecciona un archivo de imagen válido (JPG, PNG o WEBP).');
      return;
    }

    if (archivo.size > 1.5 * 1024 * 1024) {
      setErrorForm('La foto supera 1.5 MB. Elige una imagen más liviana para guardarla.');
      return;
    }

    const lector = new FileReader();
    lector.onload = () => {
      setFormMascota((prev) => ({ ...prev, foto: String(lector.result || '') }));
      setErrorForm('');
    };
    lector.readAsDataURL(archivo);
  };

  const handleGuardarMascota = (e) => {
    e.preventDefault();
    setErrorForm('');

    if (formMascota.nombre.trim().length < 2) {
      setErrorForm('Ingresa el nombre de tu mascota.');
      return;
    }

    if (formMascota.raza.trim().length < 2) {
      setErrorForm('Ingresa la raza de tu mascota (ej: Criollo, Golden Retriever).');
      return;
    }

    const datosLimpios = {
      ...formMascota,
      nombre: formMascota.nombre.trim(),
      raza: formMascota.raza.trim(),
      edad: formMascota.edad.trim(),
      color: formMascota.color.trim(),
      comidaFavorita: formMascota.comidaFavorita.trim(),
      alergias: formMascota.alergias.trim(),
    };

    if (editandoId) {
      onActualizarMascota({
        id: editandoId,
        ...datosLimpios,
      });
    } else {
      onAgregarMascota({
        id: `PET-${Date.now()}`,
        ...datosLimpios,
      });
    }

    setModalAbierto(false);
    setEditandoId(null);
    setFormMascota(FORM_MASCOTA_INICIAL);
  };

  const handleEliminarMascota = (mascota) => {
    if (window.confirm(`¿Seguro que deseas eliminar a ${mascota.nombre} de Mis mascotas?`)) {
      onEliminarMascota(mascota.id);
    }
  };

  return (
    <section className="kp-u-section" aria-labelledby="titulo-mis-mascotas">
      <div className="kp-u-section-head">
        <div>
          <p className="kp-u-eyebrow">Perfil de tus compañeros</p>
          <h2 id="titulo-mis-mascotas">Mis mascotas</h2>
        </div>

        <button type="button" className="kp-u-btn-primary" onClick={abrirNuevaMascota}>
          <i className="bi bi-plus-lg" aria-hidden="true"></i>
          Agregar mascota
        </button>
      </div>

      {mascotas.length === 0 ? (
        <div className="kp-u-empty-state">
          <i className="bi bi-heart" aria-hidden="true"></i>
          <h3>Aún no has registrado mascotas</h3>
          <p>
            Agrega a tu mascota con su foto, raza, comida favorita, alergias y cuidados
            para tener su perfil siempre a la mano.
          </p>
          <button
            type="button"
            className="kp-u-btn-primary"
            style={{ marginTop: '0.75rem' }}
            onClick={abrirNuevaMascota}
          >
            <i className="bi bi-plus-lg" aria-hidden="true"></i>
            Registrar mi primera mascota
          </button>
        </div>
      ) : (
        <div className="kp-u-pets-grid">
          {mascotas.map((mascota) => (
            <article key={mascota.id} className="kp-u-pet-card">
              <div className="kp-u-pet-photo-wrap">
                {mascota.foto ? (
                  <img src={mascota.foto} alt={mascota.nombre} />
                ) : (
                  <div className="kp-u-pet-placeholder">
                    <i className="bi bi-camera" aria-hidden="true"></i>
                    <span style={{ fontSize: '0.85rem' }}>Sin foto cargada</span>
                  </div>
                )}
                <span className="kp-u-stock-chip">{mascota.especie}</span>
              </div>

              <div className="kp-u-pet-body">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
                      {mascota.nombre}
                    </h3>
                    <span style={{ color: '#ff6b00', fontWeight: 700, fontSize: '0.9rem' }}>
                      {mascota.raza}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="kp-u-btn-detail"
                      onClick={() => abrirEditarMascota(mascota)}
                      title="Editar información"
                    >
                      <i className="bi bi-pencil" aria-hidden="true"></i> Editar
                    </button>
                    <button
                      type="button"
                      className="kp-u-btn-danger-soft"
                      style={{ padding: '0.4rem 0.65rem' }}
                      onClick={() => handleEliminarMascota(mascota)}
                      title="Eliminar mascota"
                    >
                      <i className="bi bi-trash3" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>

                {/* Datos básicos */}
                <div className="kp-u-pet-specs">
                  <div className="kp-u-spec-pill">
                    <span>Edad</span>
                    <strong>{mascota.edad || 'No registrada'}</strong>
                  </div>
                  <div className="kp-u-spec-pill">
                    <span>Peso</span>
                    <strong>{mascota.peso ? `${mascota.peso} kg` : 'No registrado'}</strong>
                  </div>
                  <div className="kp-u-spec-pill">
                    <span>Sexo</span>
                    <strong>{mascota.sexo || 'No definido'}</strong>
                  </div>
                  <div className="kp-u-spec-pill">
                    <span>Esterilizado</span>
                    <strong>{mascota.esterilizado || 'No'}</strong>
                  </div>
                </div>

                {mascota.color && (
                  <div style={{ fontSize: '0.86rem', color: '#475569' }}>
                    <strong>Color / señas:</strong> {mascota.color}
                  </div>
                )}

                {/* Comida favorita + Alergias y cuidados */}
                <div className="kp-u-vaccines-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ fontSize: '0.88rem', color: '#334155', lineHeight: 1.45 }}>
                    <strong style={{ display: 'block', color: '#1e293b', marginBottom: '2px' }}>
                      <i
                        className="bi bi-heart-fill"
                        style={{ color: '#ff6b00', marginRight: '6px' }}
                        aria-hidden="true"
                      ></i>
                      Comida favorita
                    </strong>
                    {mascota.comidaFavorita || 'No registrada'}
                  </div>

                  <div
                    style={{
                      fontSize: '0.88rem',
                      color: '#334155',
                      lineHeight: 1.45,
                      paddingTop: '0.6rem',
                      borderTop: '1px solid #fde8d6',
                    }}
                  >
                    <strong style={{ display: 'block', color: '#1e293b', marginBottom: '2px' }}>
                      <i
                        className="bi bi-shield-check"
                        style={{ color: '#ff6b00', marginRight: '6px' }}
                        aria-hidden="true"
                      ></i>
                      Alergias y cuidados
                    </strong>
                    {mascota.alergias || 'Sin alergias ni cuidados especiales'}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Agregar / Editar Mascota */}
      {modalAbierto && (
        <div className="kp-u-modal-overlay" role="dialog" aria-modal="true">
          <div className="kp-u-modal-card">
            <div className="kp-u-drawer-header" style={{ padding: '0 0 1rem', marginBottom: '1rem' }}>
              <div>
                <p className="kp-u-eyebrow">Registro de mascota</p>
                <h2>{editandoId ? 'Editar mascota' : 'Agregar nueva mascota'}</h2>
              </div>
              <button
                type="button"
                className="kp-u-close-circle"
                onClick={() => setModalAbierto(false)}
                aria-label="Cerrar formulario"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>

            {errorForm && <div className="kp-u-error-msg">{errorForm}</div>}

            <form onSubmit={handleGuardarMascota}>
              <div className="kp-u-field">
                <label htmlFor="pet-foto">Foto de tu mascota</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div
                    style={{
                      width: '88px',
                      height: '88px',
                      borderRadius: '14px',
                      background: '#faf7f4',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      padding: '4px',
                    }}
                  >
                    {formMascota.foto ? (
                      <img
                        src={formMascota.foto}
                        alt="Vista previa"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <i className="bi bi-camera" style={{ fontSize: '1.8rem', color: '#94a3b8' }} />
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <input
                      id="pet-foto"
                      type="file"
                      accept="image/*"
                      onChange={handleSubirFoto}
                      style={{ width: '100%' }}
                    />
                    {formMascota.foto && (
                      <button
                        type="button"
                        className="kp-u-btn-danger-soft"
                        style={{ marginTop: '0.45rem', padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
                        onClick={() => setFormMascota((prev) => ({ ...prev, foto: '' }))}
                      >
                        Quitar foto
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="kp-u-form-grid">
                <div className="kp-u-field">
                  <label htmlFor="pet-nombre">Nombre</label>
                  <input
                    id="pet-nombre"
                    type="text"
                    placeholder="Ej: Rocky"
                    value={formMascota.nombre}
                    onChange={(e) => setFormMascota((p) => ({ ...p, nombre: e.target.value }))}
                    required
                  />
                </div>

                <div className="kp-u-field">
                  <label htmlFor="pet-especie">Especie</label>
                  <select
                    id="pet-especie"
                    value={formMascota.especie}
                    onChange={(e) => setFormMascota((p) => ({ ...p, especie: e.target.value }))}
                  >
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                    <option value="Ave">Ave</option>
                    <option value="Roedor">Roedor</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div className="kp-u-field">
                  <label htmlFor="pet-raza">Raza</label>
                  <input
                    id="pet-raza"
                    type="text"
                    placeholder="Ej: Golden Retriever, Criollo"
                    value={formMascota.raza}
                    onChange={(e) => setFormMascota((p) => ({ ...p, raza: e.target.value }))}
                    required
                  />
                </div>

                <div className="kp-u-field">
                  <label htmlFor="pet-sexo">Sexo</label>
                  <select
                    id="pet-sexo"
                    value={formMascota.sexo}
                    onChange={(e) => setFormMascota((p) => ({ ...p, sexo: e.target.value }))}
                  >
                    <option value="Macho">Macho</option>
                    <option value="Hembra">Hembra</option>
                  </select>
                </div>

                <div className="kp-u-field">
                  <label htmlFor="pet-edad">Edad</label>
                  <input
                    id="pet-edad"
                    type="text"
                    placeholder="Ej: 2 años y 4 meses"
                    value={formMascota.edad}
                    onChange={(e) => setFormMascota((p) => ({ ...p, edad: e.target.value }))}
                  />
                </div>

                <div className="kp-u-field">
                  <label htmlFor="pet-peso">Peso (kg)</label>
                  <input
                    id="pet-peso"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="Ej: 12.5"
                    value={formMascota.peso}
                    onChange={(e) => setFormMascota((p) => ({ ...p, peso: e.target.value }))}
                  />
                </div>

                <div className="kp-u-field">
                  <label htmlFor="pet-color">Color / señas particulares</label>
                  <input
                    id="pet-color"
                    type="text"
                    placeholder="Ej: Dorado con mancha blanca"
                    value={formMascota.color}
                    onChange={(e) => setFormMascota((p) => ({ ...p, color: e.target.value }))}
                  />
                </div>

                <div className="kp-u-field">
                  <label htmlFor="pet-esterilizado">¿Está esterilizado?</label>
                  <select
                    id="pet-esterilizado"
                    value={formMascota.esterilizado}
                    onChange={(e) =>
                      setFormMascota((p) => ({ ...p, esterilizado: e.target.value }))
                    }
                  >
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div className="kp-u-field full">
                  <label htmlFor="pet-comida">Comida favorita</label>
                  <input
                    id="pet-comida"
                    type="text"
                    placeholder="Ej: Concentrado de pollo y snacks naturales"
                    value={formMascota.comidaFavorita}
                    onChange={(e) =>
                      setFormMascota((p) => ({ ...p, comidaFavorita: e.target.value }))
                    }
                  />
                </div>

                <div className="kp-u-field full">
                  <label htmlFor="pet-alergias">Alergias y cuidados</label>
                  <textarea
                    id="pet-alergias"
                    rows="2"
                    placeholder="Ej: Sensible al pollo, requiere baño con shampoo hipoalergénico"
                    value={formMascota.alergias}
                    onChange={(e) => setFormMascota((p) => ({ ...p, alergias: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="kp-u-btn-secondary"
                  onClick={() => setModalAbierto(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="kp-u-btn-primary">
                  {editandoId ? 'Guardar cambios' : 'Registrar mascota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}