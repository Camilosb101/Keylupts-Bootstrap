import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import '../compartido-usuario-empleado-admin/empleado.css';

const USUARIOS_INICIALES = [
  { id: 'USR-01', nombre: 'Camilo Ramírez', correo: 'camilo@keylupets.com', rol: 'Administrador', activo: true },
  { id: 'USR-02', nombre: 'Laura Gómez', correo: 'laura@keylupets.com', rol: 'Empleado', activo: true },
  { id: 'USR-03', nombre: 'Andrés Torres', correo: 'andres@keylupets.com', rol: 'Empleado', activo: true },
  { id: 'USR-04', nombre: 'Valentina Ruiz', correo: 'valentina@correo.com', rol: 'Cliente', activo: false },
];

export default function PerfilesAdminPage() {
  const [usuarios, setUsuarios] = useState(USUARIOS_INICIALES);
  const [busqueda, setBusqueda] = useState('');

  const cambiarRol = (id, nuevoRol) => {
    setUsuarios((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        console.log(`[PATCH /api/admin/usuarios/${id}/rol] Nuevo rol: ${nuevoRol}`);
        return { ...u, rol: nuevoRol };
      })
    );
  };

  const toggleEstado = (id) => {
    setUsuarios((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nuevoEstado = !u.activo;
        console.log(`[PATCH /api/admin/usuarios/${id}/estado] Activo: ${nuevoEstado}`);
        return { ...u, activo: nuevoEstado };
      })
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
          <div className="encabezado-contenido mb-4">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Perfiles de Usuario</h1>
              <p className="descripcion">
                Gestiona roles, permisos y estado de las cuentas registradas.
              </p>
            </div>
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
    </>
  );
}