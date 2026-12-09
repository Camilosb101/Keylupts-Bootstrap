// ============================================================
// MisMascotasPage.jsx — Mascotas del cliente
// ------------------------------------------------------------
// Pantalla del rol "usuario" para registrar y ver sus mascotas.
//
// Estados (useState):
//   - mascotas: lista mostrada en pantalla (se inicia leyendo localStorage).
//   - nombre, especie, raza...: campos del formulario para agregar una.
//
// localStorage:
//   - "keylupets_mascotas" (STORAGE_MASCOTAS): guarda la lista. Cada
//     vez que se agrega o elimina una mascota se vuelve a guardar.
//
// Es personal del usuario: no se comparte con empleado ni admin.
// ============================================================
import { useEffect, useState } from 'react';
import SidebarUsuario from '../../components/common/SidebarUsuario';
import '../compartido-usuario-empleado-admin/empleado.css';
import './usuario.css';

// Clave de almacenamiento para las mascotas del usuario
const STORAGE_MASCOTAS = 'keylupets_mascotas';

// Lee las mascotas guardadas en localStorage (si no hay, devuelve lista vacía)
function leerMascotas() {
  try {
    const guardadas = localStorage.getItem(STORAGE_MASCOTAS);
    return guardadas ? JSON.parse(guardadas) : [];
  } catch {
    return [];
  }
}

function MisMascotasPage() {
  const [mascotas, setMascotas] = useState(() => leerMascotas());

  // Campos del formulario para agregar una mascota
  const [nombre, setNombre] = useState('');
  const [especie, setEspecie] = useState('Perro');
  const [raza, setRaza] = useState('');
  const [edad, setEdad] = useState('');

  // Cada vez que cambian las mascotas, se guardan en localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_MASCOTAS, JSON.stringify(mascotas));
  }, [mascotas]);

  // Agrega una nueva mascota a la lista
  const agregarMascota = (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    const nuevaMascota = {
      id: `MAS-${Date.now()}`,
      nombre: nombre.trim(),
      especie,
      raza: raza.trim() || 'Sin especificar',
      edad: edad.trim() || 'Sin especificar',
    };

    setMascotas((prev) => [nuevaMascota, ...prev]);

    // Limpia el formulario
    setNombre('');
    setEspecie('Perro');
    setRaza('');
    setEdad('');
  };

  // Elimina una mascota por su id (con confirmación)
  const eliminarMascota = (mascota) => {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar a "${mascota.nombre}" de tus mascotas?`
    );
    if (!confirmado) return;
    setMascotas((prev) => prev.filter((m) => m.id !== mascota.id));
  };

  return (
    <>
      <SidebarUsuario activa="mascotas" />

      <div className="panel-layout panel-layout-usuario">
        <main className="contenido-panel contenido-panel-usuario">
          {/* Banner superior igual al del catálogo */}
          <section className="skin-banner mb-4">
            <p className="eyebrow-claro">Mi cuenta</p>
            <h1 className="h2 fw-bold mb-1">Mis mascotas</h1>
            <p className="mb-0 text-white-50">
              Registra a tus mascotas, consúltalas y elimínalas cuando quieras.
            </p>
          </section>

          <div className="row g-4">
            {/* Formulario para agregar mascota */}
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm rounded-4 p-4">
                <h2 className="h5 fw-bold mb-3">Agregar mascota</h2>
                <form onSubmit={agregarMascota} className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label fw-semibold small">Nombre</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Firulais"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label fw-semibold small">Especie</label>
                    <select
                      className="form-select"
                      value={especie}
                      onChange={(e) => setEspecie(e.target.value)}
                    >
                      <option value="Perro">Perro</option>
                      <option value="Gato">Gato</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label fw-semibold small">Raza</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Criollo"
                      value={raza}
                      onChange={(e) => setRaza(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="form-label fw-semibold small">Edad</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: 2 años"
                      value={edad}
                      onChange={(e) => setEdad(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn btn-dark w-100 fw-bold">
                    <i className="bi bi-plus-circle me-1"></i>
                    Guardar mascota
                  </button>
                </form>
              </div>
            </div>

            {/* Listado de mascotas registradas */}
            <div className="col-12 col-lg-8">
              {mascotas.length === 0 ? (
                <div className="card border-0 shadow-sm rounded-4 p-5 text-center h-100 d-flex align-items-center justify-content-center">
                  <div>
                    <i className="bi bi-heart fs-1 text-muted d-block mb-2"></i>
                    <h2 className="h5 fw-bold">Aún no tienes mascotas registradas</h2>
                    <p className="text-muted mb-0">
                      Usa el formulario para agregar tu primera mascota.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="row row-cols-1 row-cols-md-2 g-3">
                  {mascotas.map((mascota) => (
                    <div className="col" key={mascota.id}>
                      <article className="card border-0 shadow-sm rounded-4 p-4 h-100">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="d-flex align-items-center gap-2">
                            <span
                              className="d-inline-flex align-items-center justify-content-center rounded-circle bg-dark text-white"
                              style={{ width: '42px', height: '42px' }}
                            >
                              <i className="bi bi-heart-fill"></i>
                            </span>
                            <div>
                              <h3 className="h6 fw-bold mb-0">{mascota.nombre}</h3>
                              <small className="text-muted">{mascota.especie}</small>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            title="Eliminar mascota"
                            onClick={() => eliminarMascota(mascota)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>

                        <ul className="list-unstyled mb-0 small text-muted">
                          <li>
                            <strong className="text-dark">Raza:</strong> {mascota.raza}
                          </li>
                          <li>
                            <strong className="text-dark">Edad:</strong> {mascota.edad}
                          </li>
                        </ul>
                      </article>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default MisMascotasPage;
