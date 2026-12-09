// ============================================================
// PerfilesAdminPage.jsx — Gestión del equipo (usuarios internos)
// ------------------------------------------------------------
// Pantalla donde el admin administra el equipo de trabajo:
// crear empleados/administradores, editar sus datos, activar o
// desactivar el acceso y restablecer contraseñas.
//
// localStorage:
//   - "keylupets_equipo" (STORAGE_EQUIPO): lista del equipo. ¡La lee
//     también el Login para validar quién puede entrar! Un usuario
//     marcado como inactivo no podrá iniciar sesión.
//
// Reglas de seguridad: no se puede eliminar al último administrador,
// y las acciones sensibles piden el PIN del admin (ModalPin).
// EQUIPO_INICIAL son los usuarios base si todavía no hay datos.
// ============================================================
import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import ModalPin from '../../components/common/ModalPin';
import '../compartido-usuario-empleado-admin/empleado.css';

// Clave de almacenamiento del equipo / empleados (la lee también el Login)
const STORAGE_EQUIPO = 'keylupets_equipo';

// Equipo base si aún no hay datos guardados (con correo, contraseña y estado)
const EQUIPO_INICIAL = [
  {
    id: 'USR-01',
    nombre: 'Camilo Ramírez',
    correo: 'camilo@keylupets.com',
    telefono: '300 000 0001',
    cargo: 'Gerente',
    rol: 'Administrador',
    contrasena: 'admin123',
    activo: true,
  },
  {
    id: 'USR-02',
    nombre: 'Laura Gómez',
    correo: 'laura@keylupets.com',
    telefono: '300 000 0002',
    cargo: 'Vendedora',
    rol: 'Empleado',
    contrasena: 'laura123',
    activo: true,
  },
  {
    id: 'USR-03',
    nombre: 'Andrés Torres',
    correo: 'andres@keylupets.com',
    telefono: '300 000 0003',
    cargo: 'Bodega',
    rol: 'Empleado',
    contrasena: 'andres123',
    activo: true,
  },
];

// Carga el equipo desde localStorage; si no hay, siembra el inicial
function cargarEquipo() {
  try {
    const guardado = localStorage.getItem(STORAGE_EQUIPO);
    const dato = guardado ? JSON.parse(guardado) : null;
    // El equipo es una lista; si el dato está corrupto, resembramos el inicial
    if (Array.isArray(dato)) return dato;
  } catch {
    // si falla, usa el inicial
  }
  localStorage.setItem(STORAGE_EQUIPO, JSON.stringify(EQUIPO_INICIAL));
  return EQUIPO_INICIAL;
}

// IDs del equipo base (vienen en el código y NO se pueden eliminar)
const IDS_BASE = EQUIPO_INICIAL.map((u) => u.id);

// Genera el siguiente código de usuario (USR-XX)
function siguienteId(lista) {
  const numeros = lista.map((u) => {
    const m = String(u.id).match(/\d+/);
    return m ? Number(m[0]) : 0;
  });
  const maximo = numeros.length > 0 ? Math.max(...numeros) : 0;
  return `USR-${String(maximo + 1).padStart(2, '0')}`;
}

export default function PerfilesAdminPage() {
  const [usuarios, setUsuarios] = useState(() => cargarEquipo());
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todos');

  // Modales
  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [editando, setEditando] = useState(null); // usuario en edición o null

  // Acción crítica pendiente de confirmar con PIN
  const [accionCritica, setAccionCritica] = useState(null);
  const pedirConfirmacion = (descripcion, ejecutar) =>
    setAccionCritica({ descripcion, ejecutar });

  // Campos del formulario de nuevo empleado
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [cargo, setCargo] = useState('');
  const [rol, setRol] = useState('Empleado');
  const [contrasena, setContrasena] = useState('');

  // Campos del formulario de edición / restablecer clave
  const [edNombre, setEdNombre] = useState('');
  const [edCorreo, setEdCorreo] = useState('');
  const [edTelefono, setEdTelefono] = useState('');
  const [edCargo, setEdCargo] = useState('');
  const [edClave, setEdClave] = useState('');

  const guardarEquipo = (lista) => {
    setUsuarios(lista);
    localStorage.setItem(STORAGE_EQUIPO, JSON.stringify(lista));
  };

  // Cuenta cuántos administradores activos hay (para proteger el último)
  const adminsActivos = usuarios.filter(
    (u) => u.rol === 'Administrador' && u.activo
  ).length;

  // Indica si un usuario es el único administrador activo (no se puede degradar/desactivar)
  const esUnicoAdminActivo = (u) =>
    u.rol === 'Administrador' && u.activo && adminsActivos <= 1;

  // Cambiar permisos requiere confirmación de administrador
  const cambiarRol = (id, nuevoRol) => {
    pedirConfirmacion(
      `Cambiar el rol del usuario ${id} a "${nuevoRol}".`,
      () =>
        guardarEquipo(
          usuarios.map((u) => (u.id === id ? { ...u, rol: nuevoRol } : u))
        )
    );
  };

  // Activar/desactivar un acceso requiere confirmación
  const toggleEstado = (id) => {
    const usuario = usuarios.find((u) => u.id === id);
    const accion = usuario?.activo ? 'desactivar' : 'activar';
    pedirConfirmacion(
      `Vas a ${accion} el acceso del usuario ${id}.`,
      () =>
        guardarEquipo(
          usuarios.map((u) => (u.id === id ? { ...u, activo: !u.activo } : u))
        )
    );
  };

  // Crear un nuevo acceso de empleado requiere confirmación
  const crearEmpleado = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !correo.trim() || !contrasena.trim()) return;
    pedirConfirmacion(
      `Crear un nuevo acceso para "${nombre.trim()}" con rol ${rol}.`,
      () => {
        const nuevo = {
          id: siguienteId(usuarios),
          nombre: nombre.trim(),
          correo: correo.trim().toLowerCase(),
          telefono: telefono.trim(),
          cargo: cargo.trim(),
          rol,
          contrasena: contrasena.trim(),
          activo: true,
        };
        guardarEquipo([nuevo, ...usuarios]);
        setNombre('');
        setCorreo('');
        setTelefono('');
        setCargo('');
        setRol('Empleado');
        setContrasena('');
        setMostrarNuevo(false);
      }
    );
  };

  // Abre el modal de edición precargando datos (la clave queda vacía = no cambiar)
  const abrirEditar = (u) => {
    setEditando(u);
    setEdNombre(u.nombre);
    setEdCorreo(u.correo);
    setEdTelefono(u.telefono || '');
    setEdCargo(u.cargo || '');
    setEdClave('');
  };

  // Guarda la edición (pide PIN). La clave solo cambia si se escribió una nueva.
  const guardarEdicion = (e) => {
    e.preventDefault();
    pedirConfirmacion(
      `Guardar los cambios del usuario ${editando.id}.`,
      () => {
        guardarEquipo(
          usuarios.map((u) =>
            u.id === editando.id
              ? {
                  ...u,
                  nombre: edNombre.trim() || u.nombre,
                  correo: edCorreo.trim().toLowerCase() || u.correo,
                  telefono: edTelefono.trim(),
                  cargo: edCargo.trim(),
                  contrasena: edClave.trim() ? edClave.trim() : u.contrasena,
                }
              : u
          )
        );
        setEditando(null);
      }
    );
  };

  // Elimina un usuario creado por el admin (no los del equipo base). Pide PIN.
  const eliminarUsuario = (u) => {
    pedirConfirmacion(
      `Eliminar definitivamente al usuario "${u.nombre}" (${u.id}).`,
      () => guardarEquipo(usuarios.filter((x) => x.id !== u.id))
    );
  };

  // Filtro por texto + píldora
  const filtrados = usuarios.filter((u) => {
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      u.nombre.toLowerCase().includes(texto) ||
      u.correo.toLowerCase().includes(texto);
    if (!coincideTexto) return false;
    if (filtro === 'Administradores') return u.rol === 'Administrador';
    if (filtro === 'Empleados') return u.rol === 'Empleado';
    if (filtro === 'Inactivos') return !u.activo;
    return true;
  });

  const PILDORAS = ['Todos', 'Administradores', 'Empleados', 'Inactivos'];

  return (
    <>
      <SidebarAdmin activa="perfiles" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Equipo y empleados</h1>
              <p className="descripcion mb-0">
                Gestiona los accesos, roles y estado de las cuentas del equipo.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-dark px-4 py-2 rounded-3"
              onClick={() => setMostrarNuevo(true)}
            >
              <i className="bi bi-person-plus me-2"></i>
              Nuevo empleado
            </button>
          </div>

          {/* Buscador + píldoras de filtro */}
          <div className="d-flex flex-wrap gap-3 align-items-center mb-3">
            <input
              type="search"
              className="form-control"
              style={{ maxWidth: '320px' }}
              placeholder="Buscar por nombre o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <div className="d-flex flex-wrap gap-2">
              {PILDORAS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`btn btn-sm rounded-pill ${
                    filtro === p ? 'btn-dark' : 'btn-outline-dark'
                  }`}
                  onClick={() => setFiltro(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>ID</th>
                    <th>Usuario</th>
                    <th>Correo</th>
                    <th>Cargo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((u) => {
                    const bloqueado = esUnicoAdminActivo(u);
                    return (
                      <tr key={u.id}>
                        <td className="fw-semibold">{u.id}</td>
                        <td>
                          <div className="fw-bold">{u.nombre}</div>
                          <small className="text-muted">{u.telefono}</small>
                        </td>
                        <td className="text-muted">{u.correo}</td>
                        <td>{u.cargo || '—'}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            style={{ width: '150px' }}
                            value={u.rol}
                            disabled={bloqueado}
                            title={
                              bloqueado
                                ? 'Debe existir al menos un Administrador activo'
                                : undefined
                            }
                            onChange={(e) => cambiarRol(u.id, e.target.value)}
                          >
                            <option value="Administrador">Administrador</option>
                            <option value="Empleado">Empleado</option>
                          </select>
                        </td>
                        <td>
                          <span className={`badge ${u.activo ? 'bg-dark' : 'bg-secondary'}`}>
                            {u.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="text-end text-nowrap">
                          <div className="d-inline-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-outline-dark btn-sm"
                              title="Editar / restablecer clave"
                              onClick={() => abrirEditar(u)}
                            >
                              <i className="bi bi-key"></i>
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${u.activo ? 'btn-outline-danger' : 'btn-outline-dark'}`}
                              disabled={bloqueado}
                              title={
                                bloqueado
                                  ? 'Debe existir al menos un Administrador activo'
                                  : undefined
                              }
                              onClick={() => toggleEstado(u.id)}
                            >
                              {u.activo ? 'Desactivar' : 'Activar'}
                            </button>

                            {/* Eliminar: solo para usuarios creados (no los del equipo base) */}
                            {!IDS_BASE.includes(u.id) && (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                title="Eliminar usuario"
                                onClick={() => eliminarUsuario(u)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal nuevo empleado */}
      {mostrarNuevo && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMostrarNuevo(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">Crear acceso de empleado</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarNuevo(false)}
                ></button>
              </div>

              <form onSubmit={crearEmpleado}>
                <div className="modal-body p-4">
                  <div className="alert alert-dark py-2 small mb-3">
                    <i className="bi bi-person-badge me-1"></i>
                    ID asignado: <strong>{siguienteId(usuarios)}</strong>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre completo</label>
                    <input
                      type="text"
                      className="form-control"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>
                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Correo</label>
                      <input
                        type="email"
                        className="form-control"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Teléfono / Cargo</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: 310 555 1234 — Vendedor"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="row g-3 mb-2">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Rol</label>
                      <select
                        className="form-select"
                        value={rol}
                        onChange={(e) => setRol(e.target.value)}
                      >
                        <option value="Empleado">Empleado</option>
                        <option value="Administrador">Administrador</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Contraseña inicial</label>
                      <input
                        type="text"
                        className="form-control"
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarNuevo(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    Crear acceso
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal editar / restablecer clave */}
      {editando && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setEditando(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">
                  Editar usuario ({editando.id})
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setEditando(null)}
                ></button>
              </div>

              <form onSubmit={guardarEdicion}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre</label>
                    <input
                      type="text"
                      className="form-control"
                      value={edNombre}
                      onChange={(e) => setEdNombre(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Correo</label>
                    <input
                      type="email"
                      className="form-control"
                      value={edCorreo}
                      onChange={(e) => setEdCorreo(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Teléfono / Cargo</label>
                    <input
                      type="text"
                      className="form-control"
                      value={edTelefono}
                      onChange={(e) => setEdTelefono(e.target.value)}
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label fw-semibold">
                      Nueva contraseña (opcional)
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Déjalo vacío para no cambiarla"
                      value={edClave}
                      onChange={(e) => setEdClave(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setEditando(null)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    Guardar cambios
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación por PIN */}
      {accionCritica && (
        <ModalPin
          descripcion={accionCritica.descripcion}
          onCancelar={() => setAccionCritica(null)}
          onConfirmar={() => {
            accionCritica.ejecutar();
            setAccionCritica(null);
          }}
        />
      )}
    </>
  );
}
