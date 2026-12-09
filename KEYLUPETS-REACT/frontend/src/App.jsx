// ============================================================================
// App.jsx — Mapa de rutas de KeyluPets (React Router)
// ----------------------------------------------------------------------------
// Aquí se define qué componente se muestra en cada URL. Hay 4 grupos:
//   1. Públicas:  /, /login, /registro, /recuperar  (sin sesión)
//   2. Empleado:  /empleado/*                        (protegidas)
//   3. Admin:     /admin/*                            (protegidas + BloqueoSeccion por PIN)
//   4. Usuario:   /usuario/*                          (tienda del cliente)
//
// - <ProtectedRoute> envuelve las rutas que requieren haber iniciado sesión.
// - <BloqueoSeccion> protege las secciones sensibles del admin pidiendo PIN.
// - Inventario y Pedidos son componentes COMPARTIDOS: el mismo componente se
//   reutiliza para empleado y admin cambiando la prop `rol`.
// ============================================================================

import { Routes, Route, Navigate } from 'react-router-dom';
// Páginas públicas (login, registro, inicio)
import Login from './pages/pantalla-publica/Login';
import Registro from './pages/pantalla-publica/Registro';
import RecuperarPassword from './pages/pantalla-publica/RecuperarPassword';
import Home from './pages/pantalla-publica/Home';
import ProtectedRoute from './routes/ProtectedRoute';
// Páginas del empleado
import EmpleadoPanelPage from './pages/pantalla-empleado/EmpleadoPanelPage';
import CatalogoEmpleadoPage from './pages/pantalla-empleado/CatalogoEmpleadoPage';
import ProveedoresEmpleadoPage from './pages/pantalla-empleado/ProveedoresEmpleadoPage';
// Páginas compartidas por empleado y admin (reutilizadas con la prop rol)
import InventarioEmpleadoPage from './pages/compartido-empleado-admin/InventarioEmpleadoPage';
import PedidosEmpleadoPage from './pages/compartido-empleado-admin/PedidosEmpleadoPage';
// Páginas del administrador
import AdminPanelPage from './pages/pantalla-admin/AdminPanelPage';
import CatalogoAdminPage from './pages/pantalla-admin/CatalogoAdminPage';
import PerfilesAdminPage from './pages/pantalla-admin/PerfilesAdminPage';
import ReportesAdminPage from './pages/pantalla-admin/ReportesAdminPage';
import AutorizacionesAdminPage from './pages/pantalla-admin/AutorizacionesAdminPage';
import BloqueoSeccion from './components/common/BloqueoSeccion';
// Páginas del usuario / cliente
import UsuarioCatalogoPage from './pages/pantalla-usuario/UsuarioCatalogoPage';
import MisMascotasPage from './pages/pantalla-usuario/MisMascotasPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/recuperar" element={<RecuperarPassword />} />

      {/* Zona Empleado: requiere sesión y rol empleado o admin */}
      <Route element={<ProtectedRoute rolesPermitidos={['empleado', 'admin']} />}>
        <Route path="/empleado" element={<EmpleadoPanelPage />} />
        <Route path="/empleado/catalogo" element={<CatalogoEmpleadoPage />} />
        <Route path="/empleado/inventario" element={<InventarioEmpleadoPage />} />
        <Route path="/empleado/pedidos" element={<PedidosEmpleadoPage />} />
        <Route path="/empleado/proveedores" element={<ProveedoresEmpleadoPage />} />
      </Route>

      {/* Zona Administrador: requiere sesión y rol admin */}
      <Route element={<ProtectedRoute rolesPermitidos={['admin']} />}>
        <Route path="/admin" element={<AdminPanelPage />} />
        <Route path="/admin/catalogo" element={<CatalogoAdminPage />} />
        <Route
          path="/admin/inventario"
          element={
            <BloqueoSeccion titulo="Acceso Protegido — Inventario">
              <InventarioEmpleadoPage rol="admin" />
            </BloqueoSeccion>
          }
        />
        <Route path="/admin/pedidos" element={<PedidosEmpleadoPage rol="admin" />} />
        <Route path="/admin/proveedores" element={<ProveedoresEmpleadoPage rol="admin" />} />
        <Route
          path="/admin/autorizaciones"
          element={
            <BloqueoSeccion titulo="Acceso Protegido — Autorizaciones">
              <AutorizacionesAdminPage />
            </BloqueoSeccion>
          }
        />
        <Route
          path="/admin/perfiles"
          element={
            <BloqueoSeccion titulo="Acceso Protegido — Equipo y empleados">
              <PerfilesAdminPage />
            </BloqueoSeccion>
          }
        />
        <Route
          path="/admin/reportes"
          element={
            <BloqueoSeccion titulo="Acceso Protegido — Reportes">
              <ReportesAdminPage />
            </BloqueoSeccion>
          }
        />

      </Route>

      {/* Zona Usuario / Cliente: requiere sesión y rol usuario */}
      <Route element={<ProtectedRoute rolesPermitidos={['usuario']} />}>
        <Route path="/usuario" element={<UsuarioCatalogoPage vista="catalogo" />} />
        <Route path="/usuario/comida" element={<UsuarioCatalogoPage vista="comida" />} />
        <Route path="/usuario/accesorios" element={<UsuarioCatalogoPage vista="accesorios" />} />
        <Route path="/usuario/juguetes" element={<UsuarioCatalogoPage vista="juguetes" />} />
        <Route path="/usuario/salud" element={<UsuarioCatalogoPage vista="salud" />} />
        <Route path="/usuario/pedidos" element={<UsuarioCatalogoPage vista="pedidos" />} />
        <Route path="/usuario/mascota/:mascota" element={<UsuarioCatalogoPage vista="mascota" />} />
        <Route path="/usuario/mascotas" element={<MisMascotasPage />} />
      </Route>

      {/* Redirección del dashboard antiguo (cualquier sesión activa) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard/*" element={<Navigate to="/admin" replace />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}