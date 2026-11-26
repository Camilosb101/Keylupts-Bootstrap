// Pertenece a: Clase 04
import { useAuth } from '../context/AuthContext';

const tarjetasResumen = [
  { titulo: 'Productos registrados', valor: '15', detalle: 'Catálogo activo' },
  { titulo: 'Categorías', valor: '7', detalle: 'Alimentos, arenas y accesorios' },
  { titulo: 'Proveedores', valor: '2', detalle: 'Purina y Accesorios Peludos' },
  { titulo: 'Pedidos', valor: '1', detalle: 'Recogida y ventas en tienda' },
];

export default function DashboardHome() {
  const { usuario } = useAuth();

  return (
    <div>
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h3 className="fw-bold text-dark mb-1">
            ¡Bienvenido, {usuario?.nombre}!
          </h3>
          <p className="text-muted mb-0">
            Has iniciado sesión en KeyluPets con el rol de{' '}
            <strong className="text-dark">{usuario?.rol}</strong>.
          </p>
        </div>
      </div>

      <div className="row g-3">
        {tarjetasResumen.map((tarjeta) => (
          <div key={tarjeta.titulo} className="col-12 col-sm-6 col-lg-3">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <p className="text-muted small mb-1">{tarjeta.titulo}</p>
                <h2 className="fw-bold text-dark mb-1">{tarjeta.valor}</h2>
                <small className="text-secondary">{tarjeta.detalle}</small>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}