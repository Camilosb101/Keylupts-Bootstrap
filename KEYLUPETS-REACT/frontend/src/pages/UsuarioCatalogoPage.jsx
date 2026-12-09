import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORIAS_PRODUCTOS,
  PRODUCTOS_KEYLUPETS,
  formatearPrecio,
} from '../data/productosData';
import CarritoPanel from '../components/usuario/CarritoPanel';
import MiPerfilSection from '../components/usuario/MiPerfilSection';
import MisMascotasSection from '../components/usuario/MisMascotasSection';
import './usuario.css';

const CONFIG_VISTAS = {
  catalogo: {
    categoriaFija: 'Todo',
    eyebrow: 'Catálogo KeyluPets',
    titulo: 'Todo para el cuidado de tus mascotas',
    descripcion: 'Explora productos para perros, gatos y pequeños animales en una sola tienda.',
    subtituloSeccion: 'Productos destacados',
  },
  comida: {
    categoriaFija: 'Comida',
    eyebrow: 'Nutrición KeyluPets',
    titulo: 'Alimento y snacks para cada etapa',
    descripcion: 'Concentrados balanceados, comida húmeda y premios saludables para perros y gatos.',
    subtituloSeccion: 'Comida disponible',
  },
  accesorios: {
    categoriaFija: 'Accesorios',
    eyebrow: 'Accesorios KeyluPets',
    titulo: 'Comodidad y seguridad en cada paseo',
    descripcion: 'Collares, correas, camas, comederos y guacales resistentes para uso diario.',
    subtituloSeccion: 'Accesorios disponibles',
  },
  juguetes: {
    categoriaFija: 'Juguetes',
    eyebrow: 'Diversión KeyluPets',
    titulo: 'Entretenimiento activo todos los días',
    descripcion: 'Pelotas, rascadores, cuerdas y juguetes interactivos para mantenerlos felices.',
    subtituloSeccion: 'Juguetes disponibles',
  },
  salud: {
    categoriaFija: 'Salud',
    eyebrow: 'Bienestar KeyluPets',
    titulo: 'Higiene, vitaminas y protección diaria',
    descripcion: 'Suplementos, antipulgas, shampoo y cuidado dental para una vida sana.',
    subtituloSeccion: 'Salud e higiene',
  },
};

const RUTAS_CATEGORIA = {
  Todo: '/usuario',
  Comida: '/usuario/comida',
  Accesorios: '/usuario/accesorios',
  Juguetes: '/usuario/juguetes',
  Salud: '/usuario/salud',
};

const MASCOTA_EJEMPLO = [
  {
    id: 'PET-DEMO-1',
    nombre: 'Rocky',
    especie: 'Perro',
    raza: 'Golden Retriever',
    sexo: 'Macho',
    edad: '2 años',
    peso: '26',
    color: 'Dorado claro',
    esterilizado: 'Sí',
    comidaFavorita: 'Alimento para perro adulto y snacks naturales horneados',
    alergias: 'Ninguna conocida. Cepillado 2 veces por semana.',
    foto: '/img/productos/alimento-perro.jpg',
  },
];

function leerStorage(clave, fallback) {
  try {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : fallback;
  } catch {
    return fallback;
  }
}

export default function UsuarioCatalogoPage({ vista = 'catalogo' }) {
  const navigate = useNavigate();
  const auth = useAuth();

  const [perfil, setPerfil] = useState(() => {
    const sesion = leerStorage('usuario', {});
    const guardado = leerStorage('keylupets_perfil_usuario', null);
    return {
      nombre: guardado?.nombre || auth?.usuario?.nombre || sesion?.nombre || 'Usuario',
      correo:
        guardado?.correo ||
        auth?.usuario?.correo ||
        sesion?.correo ||
        'usuario@keylupets.com',
      telefono: guardado?.telefono || '3001234567',
      direccion: guardado?.direccion || '',
    };
  });

  const [carrito, setCarrito] = useState(() => leerStorage('keylupets_carrito', []));
  const [pedidos, setPedidos] = useState(() => leerStorage('keylupets_pedidos', []));
  const [mascotas, setMascotas] = useState(() =>
    leerStorage('keylupets_mascotas_v2', MASCOTA_EJEMPLO)
  );

  const [busqueda, setBusqueda] = useState('');
  const [rangoPrecio, setRangoPrecio] = useState('todos');
  const [orden, setOrden] = useState('relevancia');
  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState(false);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [productoDetalle, setProductoDetalle] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem('keylupets_carrito', JSON.stringify(carrito));
  }, [carrito]);

  useEffect(() => {
    localStorage.setItem('keylupets_pedidos', JSON.stringify(pedidos));
  }, [pedidos]);

  useEffect(() => {
    localStorage.setItem('keylupets_mascotas_v2', JSON.stringify(mascotas));
  }, [mascotas]);

  useEffect(() => {
    localStorage.setItem('keylupets_perfil_usuario', JSON.stringify(perfil));
  }, [perfil]);

  const mostrarToast = (mensaje) => {
    setToast(mensaje);
    window.clearTimeout(window.__kpToastTimer);
    window.__kpToastTimer = window.setTimeout(() => setToast(''), 2400);
  };

  const esVistaCatalogo = Boolean(CONFIG_VISTAS[vista]);
  const configActual = CONFIG_VISTAS[vista] || CONFIG_VISTAS.catalogo;
  const categoriaActiva = configActual.categoriaFija;

  const productosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    const lista = PRODUCTOS_KEYLUPETS.filter((prod) => {
      if (categoriaActiva !== 'Todo' && prod.categoria !== categoriaActiva) {
        return false;
      }

      if (texto) {
        const coincide =
          prod.nombre.toLowerCase().includes(texto) ||
          prod.descripcion.toLowerCase().includes(texto) ||
          prod.categoria.toLowerCase().includes(texto);
        if (!coincide) return false;
      }

      if (rangoPrecio === 'hasta15' && prod.precio > 15000) return false;
      if (rangoPrecio === '15a25' && (prod.precio < 15000 || prod.precio > 25000)) {
        return false;
      }
      if (rangoPrecio === 'mas25' && prod.precio <= 25000) return false;

      return true;
    });

    if (orden === 'precio-asc') return [...lista].sort((a, b) => a.precio - b.precio);
    if (orden === 'precio-desc') return [...lista].sort((a, b) => b.precio - a.precio);
    if (orden === 'nombre-az') return [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre));
    return lista;
  }, [categoriaActiva, busqueda, rangoPrecio, orden]);

  const totalUnidadesCarrito = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const agregarAlCarrito = (producto) => {
    let superoStock = false;
    setCarrito((prev) => {
      const existe = prev.find((i) => i.id === producto.id);
      if (existe) {
        if (existe.cantidad >= producto.stock) {
          superoStock = true;
          return prev;
        }
        return prev.map((i) =>
          i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });

    if (superoStock) {
      mostrarToast(`Stock máximo alcanzado para ${producto.nombre}`);
    } else {
      mostrarToast(`${producto.nombre} agregado al carrito`);
    }
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nuevaCantidad = item.cantidad + delta;
          if (nuevaCantidad > item.stock) return item;
          return { ...item, cantidad: nuevaCantidad };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const eliminarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const confirmarPedido = (datosPedido) => {
    const nuevoPedido = {
      id: `PED-${Date.now().toString().slice(-6)}`,
      fecha: new Date().toLocaleString('es-CO', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      estado:
        datosPedido.metodoPago === 'Pago en tienda'
          ? 'Reservado · Pago en tienda'
          : 'Confirmado · Nequi',
      ...datosPedido,
    };

    setPedidos((prev) => [nuevoPedido, ...prev]);
    setCarrito([]);
    mostrarToast(`Pedido ${nuevoPedido.id} registrado con éxito`);
    navigate('/usuario/pedidos');
  };

  const guardarPerfil = (nuevoPerfil) => {
    setPerfil(nuevoPerfil);
    const sesionActual = leerStorage('usuario', { rol: 'usuario' });
    const sesionActualizada = {
      ...sesionActual,
      nombre: nuevoPerfil.nombre,
      correo: nuevoPerfil.correo,
    };
    localStorage.setItem('usuario', JSON.stringify(sesionActualizada));
    if (auth?.setUsuario) {
      auth.setUsuario(sesionActualizada);
    }
    mostrarToast('Perfil actualizado correctamente');
  };

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    if (auth?.logout) {
      auth.logout();
    } else if (auth?.setUsuario) {
      auth.setUsuario(null);
    }
    navigate('/login', { replace: true });
  };

  const agregarMascota = (nueva) => {
    setMascotas((prev) => [nueva, ...prev]);
    mostrarToast(`${nueva.nombre} agregada a Mis mascotas`);
  };

  const actualizarMascota = (actualizada) => {
    setMascotas((prev) => prev.map((m) => (m.id === actualizada.id ? actualizada : m)));
    mostrarToast(`Información de ${actualizada.nombre} actualizada`);
  };

  const eliminarMascota = (id) => {
    setMascotas((prev) => prev.filter((m) => m.id !== id));
    mostrarToast('Mascota eliminada');
  };

  const irARuta = (ruta) => {
    setMenuPerfilAbierto(false);
    navigate(ruta);
  };

  return (
    <div className="kp-u-app">
      <header className="kp-u-header">
        <button
          type="button"
          className="kp-u-brand"
          onClick={() => navigate('/usuario')}
          aria-label="Inicio del catálogo KeyluPets"
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="17" cy="24" r="6" stroke="#ff6b00" strokeWidth="4.2" />
            <circle cx="31" cy="15" r="6" stroke="#ff6b00" strokeWidth="4.2" />
            <circle cx="46" cy="21" r="6" stroke="#ff6b00" strokeWidth="4.2" />
            <circle cx="52" cy="36" r="5.5" stroke="#ff6b00" strokeWidth="4.2" />
            <path
              d="M21 44C21 35 28 30 35 32C42 34 45 43 41 49C37 54 21 53 21 44Z"
              stroke="#ff6b00"
              strokeWidth="4.2"
            />
          </svg>
          <span>KeyluPets</span>
        </button>

        <form
          className="kp-u-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!esVistaCatalogo) navigate('/usuario');
          }}
        >
          <input
            type="search"
            placeholder="Buscar productos..."
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              if (!esVistaCatalogo) navigate('/usuario');
            }}
            aria-label="Buscar productos"
          />
          <button type="submit" aria-label="Buscar">
            <i className="bi bi-search" aria-hidden="true"></i>
          </button>
        </form>

        <div className="kp-u-header-actions">
          <button
            type="button"
            className="kp-u-btn-pill"
            onClick={() => setCarritoAbierto(true)}
            aria-label="Abrir carrito"
          >
            <i className="bi bi-cart3" aria-hidden="true"></i>
            <span>Carrito</span>
            <span className="kp-u-badge-count">{totalUnidadesCarrito}</span>
          </button>

          <button
            type="button"
            className="kp-u-btn-pill"
            onClick={() => setMenuPerfilAbierto(true)}
            aria-label="Abrir menú de perfil"
          >
            <i className="bi bi-person-circle" aria-hidden="true"></i>
            <span>Perfil</span>
          </button>
        </div>
      </header>

      <nav className="kp-u-categories" aria-label="Categorías del catálogo">
        {CATEGORIAS_PRODUCTOS.map((cat) => {
          const activa = esVistaCatalogo && categoriaActiva === cat;
          return (
            <button
              key={cat}
              type="button"
              className={`kp-u-cat-pill ${activa ? 'is-active' : ''}`}
              onClick={() => navigate(RUTAS_CATEGORIA[cat])}
            >
              {cat}
            </button>
          );
        })}
      </nav>

      {menuPerfilAbierto && (
        <>
          <div
            className="kp-u-backdrop"
            onClick={() => setMenuPerfilAbierto(false)}
            aria-hidden="true"
          />
          <aside className="kp-u-drawer" aria-label="Menú de perfil">
            <div className="kp-u-drawer-header">
              <div>
                <p className="kp-u-eyebrow">Mi cuenta</p>
                <h2>Perfil</h2>
              </div>
              <button
                type="button"
                className="kp-u-close-circle"
                onClick={() => setMenuPerfilAbierto(false)}
                aria-label="Cerrar menú"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>

            <nav className="kp-u-profile-nav">
              <div className="kp-u-profile-summary">
                <strong>{perfil.nombre}</strong>
                <span>{perfil.correo}</span>
              </div>

              <button
                type="button"
                className={`kp-u-nav-item ${vista === 'perfil' ? 'is-active' : ''}`}
                onClick={() => irARuta('/usuario/perfil')}
              >
                <i className="bi bi-person-vcard" aria-hidden="true"></i>
                Mi perfil
              </button>

              <button
                type="button"
                className={`kp-u-nav-item ${vista === 'mascotas' ? 'is-active' : ''}`}
                onClick={() => irARuta('/usuario/mascotas')}
              >
                <i className="bi bi-heart" aria-hidden="true"></i>
                Mis mascotas
              </button>

              <button
                type="button"
                className={`kp-u-nav-item ${esVistaCatalogo ? 'is-active' : ''}`}
                onClick={() => irARuta('/usuario')}
              >
                <i className="bi bi-grid-1x2" aria-hidden="true"></i>
                Catálogo
              </button>

              <button
                type="button"
                className={`kp-u-nav-item ${vista === 'pedidos' ? 'is-active' : ''}`}
                onClick={() => irARuta('/usuario/pedidos')}
              >
                <i className="bi bi-bag-check" aria-hidden="true"></i>
                Mis pedidos ({pedidos.length})
              </button>

              <button
                type="button"
                className="kp-u-nav-item kp-u-nav-logout"
                onClick={cerrarSesion}
              >
                <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                Cerrar sesión
              </button>
            </nav>
          </aside>
        </>
      )}

      <main className="kp-u-main">
        {esVistaCatalogo && (
          <>
            <section className="kp-u-hero">
              <div>
                <p className="kp-u-eyebrow">{configActual.eyebrow}</p>
                <h1>{configActual.titulo}</h1>
                <p className="kp-u-hero-desc">{configActual.descripcion}</p>
              </div>
              <a href="#kp-productos" className="kp-u-btn-primary">
                Ver productos <i className="bi bi-arrow-down" aria-hidden="true"></i>
              </a>
            </section>

            <section className="kp-u-section" id="kp-productos">
              <div className="kp-u-section-head">
                <div>
                  <p className="kp-u-eyebrow">Disponible para ti</p>
                  <h2>{configActual.subtituloSeccion}</h2>
                </div>
              </div>

              <div className="kp-u-filters-bar">
                <div className="kp-u-filter-group">
                  <label htmlFor="filtro-precio">Precio:</label>
                  <select
                    id="filtro-precio"
                    className="kp-u-select"
                    value={rangoPrecio}
                    onChange={(e) => setRangoPrecio(e.target.value)}
                  >
                    <option value="todos">Todos los precios</option>
                    <option value="hasta15">Hasta $15.000</option>
                    <option value="15a25">$15.000 a $25.000</option>
                    <option value="mas25">Más de $25.000</option>
                  </select>
                </div>

                <div className="kp-u-filter-group">
                  <label htmlFor="filtro-orden">Ordenar:</label>
                  <select
                    id="filtro-orden"
                    className="kp-u-select"
                    value={orden}
                    onChange={(e) => setOrden(e.target.value)}
                  >
                    <option value="relevancia">Destacados</option>
                    <option value="precio-asc">Menor a mayor precio</option>
                    <option value="precio-desc">Mayor a menor precio</option>
                    <option value="nombre-az">Nombre (A - Z)</option>
                  </select>
                </div>

                {(busqueda || rangoPrecio !== 'todos' || orden !== 'relevancia') && (
                  <button
                    type="button"
                    className="kp-u-btn-detail"
                    onClick={() => {
                      setBusqueda('');
                      setRangoPrecio('todos');
                      setOrden('relevancia');
                    }}
                  >
                    Limpiar filtros
                  </button>
                )}

                <span className="kp-u-results-count">
                  {productosFiltrados.length}{' '}
                  {productosFiltrados.length === 1 ? 'producto' : 'productos'}
                </span>
              </div>

              {productosFiltrados.length === 0 ? (
                <div className="kp-u-empty-state">
                  <i className="bi bi-search" aria-hidden="true"></i>
                  <h3>No encontramos productos con esos filtros</h3>
                  <p>Prueba cambiando el texto de búsqueda o el rango de precio.</p>
                </div>
              ) : (
                <div className="kp-u-products-grid">
                  {productosFiltrados.map((prod) => (
                    <article key={prod.id} className="kp-u-product-card">
                      <div
                        className="kp-u-product-media"
                        onClick={() => setProductoDetalle(prod)}
                      >
                        <img src={prod.imagen} alt={prod.nombre} loading="lazy" />
                        {prod.stock > 0 && prod.stock < 3 && (
                          <span className="kp-u-stock-chip kp-u-stock-low">
                            Pocas unidades
                          </span>
                        )}
                      </div>

                      <div className="kp-u-product-body">
                        <span className="kp-u-cat-tag">{prod.categoria}</span>
                        <h3 onClick={() => setProductoDetalle(prod)}>{prod.nombre}</h3>
                        <p>{prod.descripcion}</p>

                        <div className="kp-u-product-footer">
                          <span className="kp-u-price">{formatearPrecio(prod.precio)}</span>
                          <div className="kp-u-card-actions">
                            <button
                              type="button"
                              className="kp-u-btn-detail"
                              onClick={() => setProductoDetalle(prod)}
                            >
                              Ver detalle
                            </button>
                            <button
                              type="button"
                              className="kp-u-btn-add"
                              onClick={() => agregarAlCarrito(prod)}
                              aria-label={`Agregar ${prod.nombre} al carrito`}
                              title="Agregar al carrito"
                            >
                              <i className="bi bi-plus-lg" aria-hidden="true"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {vista === 'pedidos' && (
          <section className="kp-u-section" aria-labelledby="titulo-pedidos-kp">
            <div className="kp-u-section-head">
              <div>
                <p className="kp-u-eyebrow">Seguimiento</p>
                <h2 id="titulo-pedidos-kp">Mis pedidos</h2>
              </div>
              <button
                type="button"
                className="kp-u-btn-secondary"
                onClick={() => navigate('/usuario')}
              >
                <i className="bi bi-arrow-left" aria-hidden="true"></i>
                Seguir comprando
              </button>
            </div>

            {pedidos.length === 0 ? (
              <div className="kp-u-empty-state">
                <i className="bi bi-bag-x" aria-hidden="true"></i>
                <h3>Aún no tienes pedidos</h3>
                <p>Cuando realices una compra aparecerá aquí con la miniatura de cada producto.</p>
                <button
                  type="button"
                  className="kp-u-btn-primary"
                  style={{ marginTop: '0.75rem' }}
                  onClick={() => navigate('/usuario')}
                >
                  Explorar catálogo
                </button>
              </div>
            ) : (
              <div className="kp-u-orders-list">
                {pedidos.map((pedido) => (
                  <article key={pedido.id} className="kp-u-order-card">
                    <div className="kp-u-order-head">
                      <div>
                        <strong style={{ fontSize: '1.1rem' }}>Pedido {pedido.id}</strong>
                        <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
                          {pedido.fecha}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <span className="kp-u-order-status">
                          <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                          {pedido.estado}
                        </span>
                        <strong style={{ fontSize: '1.2rem', color: '#ff6b00' }}>
                          {formatearPrecio(pedido.total)}
                        </strong>
                      </div>
                    </div>

                    <div className="kp-u-order-items">
                      {(pedido.items || []).map((item, idx) => (
                        <div key={`${pedido.id}-${item.id || idx}`} className="kp-u-order-item-row">
                          <div className="kp-u-order-thumb">
                            <img
                              src={item.imagen || '/img/productos/alimento-perro.jpg'}
                              alt={item.nombre}
                            />
                          </div>
                          <div style={{ flex: 1 }}>
                            <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                              {item.nombre}
                            </strong>
                            <span style={{ fontSize: '0.83rem', color: '#64748b' }}>
                              Cantidad: {item.cantidad} · Unitario: {formatearPrecio(item.precio)}
                            </span>
                          </div>
                          <strong style={{ color: '#1e293b' }}>
                            {formatearPrecio(item.precio * item.cantidad)}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div className="kp-u-order-meta">
                      <div>
                        <strong>Medio de pago:</strong> {pedido.metodoPago}
                      </div>
                      <div>
                        <strong>Entrega:</strong> {pedido.direccion}
                      </div>
                      <div>
                        <strong>Celular:</strong> {pedido.telefono || 'No registrado'}
                      </div>
                      <div>
                        <strong>Correo de cuenta:</strong> {pedido.correo}
                      </div>
                      {pedido.referenciaNequi && (
                        <div>
                          <strong>Ref. Nequi:</strong> {pedido.referenciaNequi}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {vista === 'perfil' && (
          <MiPerfilSection
            perfil={perfil}
            onGuardarPerfil={guardarPerfil}
            totalPedidos={pedidos.length}
            totalMascotas={mascotas.length}
          />
        )}

        {vista === 'mascotas' && (
          <MisMascotasSection
            mascotas={mascotas}
            onAgregarMascota={agregarMascota}
            onActualizarMascota={actualizarMascota}
            onEliminarMascota={eliminarMascota}
          />
        )}
      </main>

      {productoDetalle && (
        <div
          className="kp-u-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setProductoDetalle(null)}
        >
          <div className="kp-u-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
              <button
                type="button"
                className="kp-u-close-circle"
                onClick={() => setProductoDetalle(null)}
                aria-label="Cerrar detalle"
              >
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>

            <div className="kp-u-detail-grid">
              <div className="kp-u-detail-img-box">
                <img src={productoDetalle.imagen} alt={productoDetalle.nombre} />
              </div>

              <div>
                <span className="kp-u-cat-tag">{productoDetalle.categoria}</span>
                <h2 style={{ margin: '0.4rem 0', fontSize: '1.5rem', fontWeight: 800 }}>
                  {productoDetalle.nombre}
                </h2>
                <p style={{ color: '#64748b', lineHeight: 1.55 }}>
                  {productoDetalle.descripcion}
                </p>
                <p style={{ fontSize: '0.88rem', color: '#475569' }}>
                  Código: <strong>{productoDetalle.id}</strong>
                  {productoDetalle.stock > 0 && productoDetalle.stock < 3 && (
                    <span
                      className="kp-u-stock-low"
                      style={{
                        marginLeft: '0.6rem',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                      }}
                    >
                      Pocas unidades
                    </span>
                  )}
                </p>
                <div
                  style={{
                    fontSize: '1.65rem',
                    fontWeight: 800,
                    color: '#ff6b00',
                    margin: '0.75rem 0 1.25rem',
                  }}
                >
                  {formatearPrecio(productoDetalle.precio)}
                </div>
                <button
                  type="button"
                  className="kp-u-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    agregarAlCarrito(productoDetalle);
                    setProductoDetalle(null);
                  }}
                >
                  <i className="bi bi-cart-plus" aria-hidden="true"></i>
                  Agregar al carrito
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CarritoPanel
        abierto={carritoAbierto}
        onCerrar={() => setCarritoAbierto(false)}
        carrito={carrito}
        perfil={perfil}
        onCambiarCantidad={cambiarCantidad}
        onEliminar={eliminarDelCarrito}
        onConfirmarPedido={confirmarPedido}
        onIrAPerfil={() => navigate('/usuario/perfil')}
      />

      <button
        type="button"
        className="kp-u-floating-cart"
        onClick={() => setCarritoAbierto(true)}
        aria-label="Abrir carrito"
      >
        <i className="bi bi-cart3" aria-hidden="true"></i>
        <span>Carrito</span>
        <span className="kp-u-floating-badge">{totalUnidadesCarrito}</span>
      </button>

      {toast && (
        <div className="kp-u-toast" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}