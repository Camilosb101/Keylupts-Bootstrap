import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Registro from './pages/Registro';
import RecuperarPassword from './pages/RecuperarPassword';
import Home from './pages/Home';
import ProtectedRoute from './routes/ProtectedRoute';
import EmpleadoPanelPage from './pages/EmpleadoPanelPage';
import CatalogoEmpleadoPage from './pages/CatalogoEmpleadoPage';
import InventarioEmpleadoPage from './pages/InventarioEmpleadoPage';
import PedidosEmpleadoPage from './pages/PedidosEmpleadoPage';
import ProveedoresEmpleadoPage from './pages/ProveedoresEmpleadoPage';
import AdminPanelPage from './pages/AdminPanelPage';
import CatalogoAdminPage from './pages/CatalogoAdminPage';
import PerfilesAdminPage from './pages/PerfilesAdminPage';
import ReportesAdminPage from './pages/ReportesAdminPage';
import UsuarioCatalogoPage from './pages/UsuarioCatalogoPage'; // <--- NUEVO (1)
import MisMascotasPage from './pages/MisMascotasPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/recuperar" element={<RecuperarPassword />} />

      <Route element={<ProtectedRoute />}>
        {/* Rutas Empleado */}
        <Route path="/empleado" element={<EmpleadoPanelPage />} />
        <Route path="/empleado/catalogo" element={<CatalogoEmpleadoPage />} />
        <Route path="/empleado/inventario" element={<InventarioEmpleadoPage />} />
        <Route path="/empleado/pedidos" element={<PedidosEmpleadoPage />} />
        <Route path="/empleado/proveedores" element={<ProveedoresEmpleadoPage />} />

        {/* Rutas Administrador */}
        <Route path="/admin" element={<AdminPanelPage />} />
        <Route path="/admin/catalogo" element={<CatalogoAdminPage />} />
        <Route path="/admin/inventario" element={<InventarioEmpleadoPage rol="admin" />} />
        <Route path="/admin/pedidos" element={<PedidosEmpleadoPage rol="admin" />} />
        <Route path="/admin/perfiles" element={<PerfilesAdminPage />} />
        <Route path="/admin/reportes" element={<ReportesAdminPage />} />

        {/* Rutas Usuario / Cliente - NUEVO (2) */}
        <Route path="/usuario" element={<UsuarioCatalogoPage vista="catalogo" />} />
        <Route path="/usuario/comida" element={<UsuarioCatalogoPage vista="comida" />} />
        <Route path="/usuario/accesorios" element={<UsuarioCatalogoPage vista="accesorios" />} />
        <Route path="/usuario/juguetes" element={<UsuarioCatalogoPage vista="juguetes" />} />
        <Route path="/usuario/salud" element={<UsuarioCatalogoPage vista="salud" />} />
        <Route path="/usuario/pedidos" element={<UsuarioCatalogoPage vista="pedidos" />} />
        <Route path="/usuario/mascota/:mascota" element={<UsuarioCatalogoPage vista="mascota" />} />
        <Route path="/usuario/mascotas" element={<MisMascotasPage />} />

        {/* Redirección del dashboard antiguo */}
        <Route path="/dashboard/*" element={<Navigate to="/admin" replace />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}