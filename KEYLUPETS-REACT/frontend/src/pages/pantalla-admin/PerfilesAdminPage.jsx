import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import ModalPin from '../../components/common/ModalPin';
import '../compartido-usuario-empleado-admin/empleado.css';

// Clave de almacenamiento del equipo / empleados
const STORAGE_EQUIPO = 'keylupets_equipo';

// Equipo base si aún no hay datos guardados
const EQUIPO_INICIAL = [
  { id: 'USR-01', nombre: 'Camilo Ramírez', correo: 'camilo@keylupets.com', rol: 'Administrador', activo: true },
  { id: 'USR-02', nombre: 'Laura Gómez', correo: 'laura@keylupets.com', rol: 'Empleado', activo: true },
  { id: 'USR-03', nombre: 'Andrés Torres', correo: 'andres@keylupets.com', rol: 'Empleado', activo: true },
];

// Carga el equipo desde localStorage; si no hay, siembra el inicial
function cargarEquipo() {
  try {
    const guardado = localStorage.getItem(STORAGE_EQUIPO);
    if (guardado) return JSON.parse(guardado);
  } catch {
    // si falla, usa el inicial
  }
  localStorage.setItem(STORAGE_EQUIPO, JSON.stringify(EQUIPO_INICIAL));
  return EQUIPO_INICIAL;
}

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
  const [mostrarModal, setMostrarModal] = useState(false);

  // Acción crítica pendiente de confirmar con PIN
  const [accionCritica, setAccionCritica] = useState(null);
  const pedirConfirmacion = (descripcion, ejecutar) =>
    setAccionCritica({ descripcion, ejecutar });

  // Campos del formulario de nuevo empleado
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [rol, setRol] = useState('Empleado');

  const guardarEquipo = (lista) => {
    setUsuarios(lista);
    localStorage.setItem(STORAGE_EQUIPO, JSON.stringify(lista));
  };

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
    if (!nombre.trim() || !correo.trim()) return;
    pedirConfirmacion(
      `Crear un nuevo acceso para "${nombre.trim()}" con rol ${rol}.`,
      () => {
        const nuevo = {
          id: siguienteId(usuarios),
          nombre: nombre.trim(),
          correo: correo.trim(),
          rol,
          activo: true,
        };
        guardarEquipo([nuevo, ...usuarios]);
        setNombre('');
        setCorreo('');
        setRol('Empleado');
        setMostrarModal(false);
      }
    );
  };

  const filtrados = usuarios.filter(
    (u) =>
      u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.correo.toLowerCase().includes(busqueda.toLowerCase())
  );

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
              onClick={() => setMostrarModal(true)}
            >
              <i className="bi bi-person-plus me-2"></i>
              Nuevo empleado
            </button>
          </div>

          <div className="mb-3" style={{ maxWidth: '400px' }}>
            <input
              type="search"
              className="form-control"
              placeholder="Buscar por nombre o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>ID</th>
                    <th>Usuario</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((u) => (
                    <tr key={u.id}>
                      <td className="fw-semibold">{u.id}</td>
                      <td>{u.nombre}</td>
                      <td className="text-muted">{u.correo}</td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          style={{ width: '150px' }}
                          value={u.rol}
                          onChange={(e) => cambiarRol(u.id, e.target.value)}
                        >
                          <option value="Administrador">Administrador</option>
                          <option value="Empleado">Empleado</option>
                          <option value="Cliente">Cliente</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${u.activo ? 'bg-dark' : 'bg-secondary'}`}>
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className={`btn btn-sm ${u.activo ? 'btn-outline-danger' : 'btn-outline-dark'}`}
                          onClick={() => toggleEstado(u.id)}
                        >
                          {u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal nuevo empleado */}
      {mostrarModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMostrarModal(false)}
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
                  onClick={() => setMostrarModal(false)}
                ></button>
              </div>

              <form onSubmit={crearEmpleado}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre completo</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Daniela Pérez"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Correo</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="Ej: daniela@keylupets.com"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-2">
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
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarModal(false)}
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

      {/* Modal de confirmación por PIN para gestión de empleados */}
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
