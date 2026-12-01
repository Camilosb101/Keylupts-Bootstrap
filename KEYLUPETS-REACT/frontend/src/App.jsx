// Pertenece a: Clase 04
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import EmpleadoPanelPage from './pages/EmpleadoPanelPage';
import CatalogoEmpleadoPage from './pages/CatalogoEmpleadoPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/empleado" element={<EmpleadoPanelPage />} />
        <Route path="/empleado/catalogo" element={<CatalogoEmpleadoPage />} />

        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          {/* Próximas clases: usuarios, categorias, productos, inventario, pedidos */}
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}