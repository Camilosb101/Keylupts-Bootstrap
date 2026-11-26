// Pertenece a: Clase 04
import { NavLink } from 'react-router-dom';

const opcionesMenu = [
  { ruta: '/dashboard', texto: 'Inicio', end: true },
  { ruta: '/dashboard/usuarios', texto: 'Usuarios' },
  { ruta: '/dashboard/categorias', texto: 'Categorías' },
  { ruta: '/dashboard/productos', texto: 'Productos' },
  { ruta: '/dashboard/inventario', texto: 'Inventario' },
  { ruta: '/dashboard/pedidos', texto: 'Pedidos' },
];

export default function Sidebar() {
  return (
    <aside
      className="bg-dark text-white d-flex flex-column p-3"
      style={{ width: '240px', minHeight: '100vh' }}
    >
      <div className="border-bottom border-secondary pb-3 mb-3">
        <h4 className="fw-bold mb-0">KeyluPets</h4>
        <small className="text-secondary">Panel administrativo</small>
      </div>

      <nav className="nav nav-pills flex-column gap-1">
        {opcionesMenu.map((opcion) => (
          <NavLink
            key={opcion.ruta}
            to={opcion.ruta}
            end={opcion.end}
            className={({ isActive }) =>
              `nav-link ${
                isActive ? 'bg-white text-dark fw-semibold' : 'text-white-50'
              }`
            }
          >
            {opcion.texto}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}