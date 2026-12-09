import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SidebarUsuario from '../components/common/SidebarUsuario';
import CarritoPanel from '../components/usuario/CarritoPanel';
import {
  CATEGORIAS_PRODUCTOS,
  PRODUCTOS_KEYLUPETS,
  MASCOTAS_DISPONIBLES,
  formatearPrecio,
} from '../data/productosData';
import './empleado.css';
import './usuario.css';

const CONFIG_VISTAS = {
  catalogo: {
    eyebrow: 'Catálogo KeyluPets',
    titulo: 'Todo para el cuidado de tus mascotas',
    descripcion:
      'Explora nuestros 24 productos, filtra por categoría o precio y arma tu pedido.',
    categoriaFija: null,
  },
  comida: {
    eyebrow: 'Categoría Comida',
    titulo: 'Nutrición para cada etapa',
    descripcion:
      'Alimento balanceado, comida húmeda y snacks saludables para perros y gatos.',
    categoriaFija: 'Comida',
  },
  accesorios: {
    eyebrow: 'Categoría Accesorios',
    titulo: 'Comodidad y seguridad diaria',
    descripcion:
      'Collares, camas, correas, comederos y guacales pensados para el día a día.',
    categoriaFija: 'Accesorios',
  },
  juguetes: {
    eyebrow: 'Categoría Juguetes',
    titulo: 'Juego y estimulación activa',
    descripcion:
      'Pelotas, rascadores, cuerdas y juguetes interactivos para mantenerlos activos.',
    categoriaFija: 'Juguetes',
  },
  salud: {
    eyebrow: 'Categoría Salud',
    titulo: 'Bienestar e higiene integral',
    descripcion:
      'Vitaminas, suplementos, antipulgas y cuidado dental y dermatológico.',
    categoriaFija: 'Salud',
  },
  pedidos: {
    eyebrow: 'Seguimiento de compras',
    titulo: 'Mis pedidos',
    descripcion:
      'Consulta el historial y el detalle de las compras realizadas en KeyluPets.',
    categoriaFija: null,
  },
  // Vista por tipo de mascota: el título se arma con el nombre de la mascota
  mascota: {
    eyebrow: 'Productos por mascota',
    titulo: 'Todo para tu mascota',
    descripcion:
      'Filtra dentro de esta mascota por comida, accesorios, juguetes o salud.',
    categoriaFija: null,
  },
};

function leerStorage(clave) {
  try {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : [];
  } catch {
    return [];
  }
}

function UsuarioCatalogoPage({ vista = 'catalogo' }) {
  const config = CONFIG_VISTAS[vista] || CONFIG_VISTAS.catalogo;

  // Lee el tipo de mascota desde la URL (solo aplica en la vista 'mascota')
  const { mascota } = useParams();
  // Busca los datos de la mascota (nombre e icono) para mostrarlos en el banner
  const infoMascota = MASCOTAS_DISPONIBLES.find((m) => m.clave === mascota);

  // Usuario logueado para registrar su nombre y correo en el pedido del empleado/admin
  const { usuario } = useAuth();

  // Carrito y pedidos persistentes en localStorage
  const [carrito, setCarrito] = useState(() => leerStorage('keylupets_carrito'));
  const [pedidos, setPedidos] = useState(() => leerStorage('keylupets_pedidos'));
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  // Estados de filtros de productos
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todo');
  const [rangoPrecio, setRangoPrecio] = useState('todos');
  const [orden, setOrden] = useState('destacados');

  // Cantidades seleccionadas por producto antes de añadir al carrito
  const [cantidadesSeleccionadas, setCantidadesSeleccionadas] = useState({});
  const [cantidadModal, setCantidadModal] = useState(1);

  // Modal de detalle y confirmación visual al agregar
  const [productoDetalle, setProductoDetalle] = useState(null);
  const [ultimoAgregadoId, setUltimoAgregadoId] = useState(null);

  useEffect(() => {
    localStorage.setItem('keylupets_carrito', JSON.stringify(carrito));
  }, [carrito]);

  useEffect(() => {
    localStorage.setItem('keylupets_pedidos', JSON.stringify(pedidos));
  }, [pedidos]);

  // Reinicia filtros cuando el cliente cambia de vista o de mascota
  useEffect(() => {
    setBusqueda('');
    setCategoriaActiva('Todo');
    setRangoPrecio('todos');
    setOrden('destacados');
    setProductoDetalle(null);
  }, [vista, mascota]);

  const cantidadTotalCarrito = carrito.reduce((acum, item) => acum + item.cantidad, 0);

  // Devuelve cuántas unidades aún puede agregar el cliente sin exceder el stock real
  const obtenerDisponibleParaAgregar = (producto) => {
    const enCarrito = carrito.find((item) => item.id === producto.id)?.cantidad || 0;
    return Math.max(0, producto.stock - enCarrito);
  };

  const obtenerCantidadCard = (producto) => {
    const disponible = obtenerDisponibleParaAgregar(producto);
    if (disponible === 0) return 0;
    const actual = cantidadesSeleccionadas[producto.id] || 1;
    return Math.min(actual, disponible);
  };

  const ajustarCantidadCard = (producto, delta) => {
    const disponible = obtenerDisponibleParaAgregar(producto);
    if (disponible <= 0) return;
    const actual = obtenerCantidadCard(producto);
    const siguiente = Math.max(1, Math.min(disponible, actual + delta));
    setCantidadesSeleccionadas((prev) => ({ ...prev, [producto.id]: siguiente }));
  };

  const agregarAlCarrito = (producto, cantidad = 1) => {
    const disponible = obtenerDisponibleParaAgregar(producto);
    const aSumar = Math.min(cantidad, disponible);
    if (aSumar <= 0) return;

    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);
      if (existente) {
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: Math.min(producto.stock, item.cantidad + aSumar) }
            : item
        );
      }
      return [...prev, { ...producto, cantidad: aSumar }];
    });

    // Reinicia el selector de la tarjeta a 1 para la próxima selección
    setCantidadesSeleccionadas((prev) => ({ ...prev, [producto.id]: 1 }));

    setUltimoAgregadoId(producto.id);
    setTimeout(() => {
      setUltimoAgregadoId((actual) => (actual === producto.id ? null : actual));
    }, 1000);
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nuevaCantidad = Math.min(item.stock, item.cantidad + delta);
          return { ...item, cantidad: nuevaCantidad };
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const eliminarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const registrarPedido = (nuevoPedido) => {
    // 1. Guarda el pedido en el historial del cliente (como siempre)
    setPedidos((prev) => [nuevoPedido, ...prev]);

    // 2. También lo registra en la lista de pedidos del empleado/admin para que vean la venta
    registrarPedidoParaEmpleado(nuevoPedido);

    setCarrito([]);
  };

  // Adapta el pedido del cliente al formato que usa la pantalla de Pedidos (empleado/admin)
  const registrarPedidoParaEmpleado = (pedidoCliente) => {
    const listaEmpleado = leerStorage('keylupets_pedidos_v1');

    // Suma total de unidades del pedido
    const unidadesTotales = pedidoCliente.items.reduce(
      (acum, item) => acum + item.cantidad,
      0
    );

    // Resumen para la columna "Producto": el primero y cuántos más hay
    const primerProducto = pedidoCliente.items[0]?.nombre || 'Productos varios';
    const resumenProducto =
      pedidoCliente.items.length > 1
        ? `${primerProducto} y ${pedidoCliente.items.length - 1} más`
        : primerProducto;

    const pedidoEmpleado = {
      id: pedidoCliente.id,
      cliente: usuario?.nombre || 'Cliente en línea',
      telefono: 'Compra web',
      entrega: pedidoCliente.direccion || 'Domicilio',
      fecha: new Date().toISOString().split('T')[0],
      producto: resumenProducto,
      cantidad: unidadesTotales,
      total: pedidoCliente.total,
      estado: 'Pendiente',
      notas: `Pago: ${pedidoCliente.medioPago}. Correo: ${pedidoCliente.correo}`,
      // Se guarda el detalle completo para mostrar todos los productos en el modal
      items: pedidoCliente.items,
    };

    localStorage.setItem(
      'keylupets_pedidos_v1',
      JSON.stringify([pedidoEmpleado, ...listaEmpleado])
    );
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setCategoriaActiva('Todo');
    setRangoPrecio('todos');
    setOrden('destacados');
  };

  const abrirModalDetalle = (producto) => {
    setProductoDetalle(producto);
    setCantidadModal(1);
  };

  // Filtrado y ordenamiento de productos
  const productosFiltrados = PRODUCTOS_KEYLUPETS.filter((item) => {
    // Si estamos en la vista por mascota, solo deja pasar los productos de esa mascota
    const coincideMascota =
      vista !== 'mascota' ||
      (item.mascotas && item.mascotas.includes(mascota));
    if (!coincideMascota) return false;

    const categoriaObjetivo = config.categoriaFija || categoriaActiva;
    const coincideCategoria =
      categoriaObjetivo === 'Todo' || item.categoria === categoriaObjetivo;

    const texto = busqueda.trim().toLowerCase();
    const coincideTexto =
      texto === '' ||
      item.nombre.toLowerCase().includes(texto) ||
      item.descripcion.toLowerCase().includes(texto) ||
      item.categoria.toLowerCase().includes(texto);

    let coincidePrecio = true;
    if (rangoPrecio === 'bajo') coincidePrecio = item.precio <= 15000;
    if (rangoPrecio === 'medio')
      coincidePrecio = item.precio > 15000 && item.precio <= 25000;
    if (rangoPrecio === 'alto') coincidePrecio = item.precio > 25000;

    return coincideCategoria && coincideTexto && coincidePrecio;
  }).sort((a, b) => {
    if (orden === 'precio-asc') return a.precio - b.precio;
    if (orden === 'precio-desc') return b.precio - a.precio;
    if (orden === 'nombre-asc') return a.nombre.localeCompare(b.nombre, 'es');
    return 0;
  });

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    (!config.categoriaFija && categoriaActiva !== 'Todo') ||
    rangoPrecio !== 'todos' ||
    orden !== 'destacados';

  return (
    <>
      <SidebarUsuario activa={vista} />

      <div className="panel-layout panel-layout-usuario">
        <main className="contenido-panel contenido-panel-usuario">
          {/* Banner superior del catálogo. En vista mascota muestra el nombre e icono de la mascota */}
          <section className="skin-banner mb-4">
            <p className="eyebrow-claro">{config.eyebrow}</p>
            <h1 className="h2 fw-bold mb-1 d-flex align-items-center">
              {vista === 'mascota' && infoMascota ? (
                <>
                  <img
                    src={infoMascota.imagen}
                    alt={infoMascota.nombre}
                    style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                    className="me-2"
                  />
                  Todo para tu {infoMascota.nombre.toLowerCase()}
                </>
              ) : (
                config.titulo
              )}
            </h1>
            <p className="mb-0 text-white-50">{config.descripcion}</p>
          </section>

          {vista === 'pedidos' ? (
            /* ==================== VISTA MIS PEDIDOS ==================== */
            <section aria-label="Listado de mis pedidos">
              {pedidos.length === 0 ? (
                <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
                  <i className="bi bi-bag-x fs-1 text-muted d-block mb-2"></i>
                  <h2 className="h5 fw-bold">Aún no tienes pedidos registrados</h2>
                  <p className="text-muted mb-3">
                    Cuando completes una compra desde el carrito aparecerá aquí con todo su detalle.
                  </p>
                  <div>
                    <Link to="/usuario" className="btn btn-dark">
                      Explorar catálogo
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {pedidos.map((pedido) => (
                    <article
                      key={pedido.id}
                      className="card border-0 shadow-sm rounded-4 p-4"
                    >
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 border-bottom">
                        <div>
                          <span className="badge bg-dark me-2">{pedido.id}</span>
                          <small className="text-muted">{pedido.fecha}</small>
                        </div>
                        <span className="badge bg-success-subtle text-success border border-success-subtle">
                          {pedido.estado}
                        </span>
                      </div>

                      <div className="row g-3 pt-3">
                        <div className="col-12 col-md-7">
                          <h3 className="h6 fw-bold mb-2">Productos comprados</h3>
                          <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                            {pedido.items.map((item) => (
                              <li
                                key={item.id}
                                className="d-flex justify-content-between small text-muted"
                              >
                                <span>
                                  {item.cantidad}x {item.nombre}
                                </span>
                                <strong className="text-dark">
                                  {formatearPrecio(item.precio * item.cantidad)}
                                </strong>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="col-12 col-md-5 border-md-start">
                          <div className="small text-muted mb-1">
                            <strong className="text-dark">Pago:</strong> {pedido.medioPago}
                          </div>
                          <div className="small text-muted mb-1">
                            <strong className="text-dark">Dirección:</strong> {pedido.direccion}
                          </div>
                          <div className="small text-muted mb-2">
                            <strong className="text-dark">Correo:</strong> {pedido.correo}
                          </div>
                          <div className="pt-2 border-top d-flex justify-content-between align-items-center">
                            <span className="small text-muted">Total pagado</span>
                            <strong className="fs-5">{formatearPrecio(pedido.total)}</strong>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : (
            /* ==================== VISTA CATÁLOGO Y CATEGORÍAS ==================== */
            <>
              {/* Barra completa de filtros */}
              <section
                className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4"
                aria-label="Filtros de productos"
              >
                <div className="row g-3 align-items-center">
                  {/* Buscador */}
                  <div className="col-12 col-lg-5">
                    <div className="input-group">
                      <span className="input-group-text bg-dark text-white border-dark">
                        <i className="bi bi-search" aria-hidden="true"></i>
                      </span>
                      <input
                        type="search"
                        className="form-control border-dark"
                        placeholder="Buscar por nombre o descripción..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Filtro por rango de precio */}
                  <div className="col-12 col-sm-6 col-lg-3">
                    <select
                      className="form-select border-dark"
                      aria-label="Filtrar por rango de precio"
                      value={rangoPrecio}
                      onChange={(e) => setRangoPrecio(e.target.value)}
                    >
                      <option value="todos">Todos los precios</option>
                      <option value="bajo">Hasta $15.000</option>
                      <option value="medio">$15.001 a $25.000</option>
                      <option value="alto">Más de $25.000</option>
                    </select>
                  </div>

                  {/* Ordenar resultados */}
                  <div className="col-12 col-sm-6 col-lg-4">
                    <select
                      className="form-select border-dark"
                      aria-label="Ordenar productos"
                      value={orden}
                      onChange={(e) => setOrden(e.target.value)}
                    >
                      <option value="destacados">Ordenar: Destacados</option>
                      <option value="precio-asc">Precio: menor a mayor</option>
                      <option value="precio-desc">Precio: mayor a menor</option>
                      <option value="nombre-asc">Nombre: A - Z</option>
                    </select>
                  </div>
                </div>

                {/* Botones rápidos de categoría (solo en Catálogo completo) */}
                {!config.categoriaFija && (
                  <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
                    {CATEGORIAS_PRODUCTOS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`btn btn-sm ${
                          categoriaActiva === cat ? 'btn-dark' : 'btn-outline-dark'
                        }`}
                        onClick={() => setCategoriaActiva(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                {/* Resumen de resultados + botón limpiar */}
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                  <small className="text-muted">
                    Mostrando <strong>{productosFiltrados.length}</strong>{' '}
                    {productosFiltrados.length === 1 ? 'producto' : 'productos'}
                  </small>

                  {hayFiltrosActivos && (
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-dark p-0 fw-semibold"
                      onClick={limpiarFiltros}
                    >
                      <i className="bi bi-arrow-counterclockwise me-1"></i>
                      Limpiar filtros
                    </button>
                  )}
                </div>
              </section>

              {/* Grilla de productos */}
              {productosFiltrados.length === 0 ? (
                <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
                  <i className="bi bi-search fs-1 text-muted d-block mb-2"></i>
                  <h2 className="h5 fw-bold">No encontramos productos con esos filtros</h2>
                  <p className="text-muted mb-3">
                    Prueba cambiando el término de búsqueda o el rango de precio.
                  </p>
                  <div>
                    <button
                      type="button"
                      className="btn btn-dark"
                      onClick={limpiarFiltros}
                    >
                      Ver todos los productos
                    </button>
                  </div>
                </div>
              ) : (
                <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
                  {productosFiltrados.map((producto) => {
                    const recienAgregado = ultimoAgregadoId === producto.id;
                    const disponible = obtenerDisponibleParaAgregar(producto);
                    const cantidadElegida = obtenerCantidadCard(producto);
                    const sinDisponibilidad = disponible <= 0;

                    return (
                      <div className="col" key={producto.id}>
                        <article className="card h-100 border-0 shadow-sm rounded-4">
                          <div className="producto-img-box">
                            <img
                              src={encodeURI(producto.imagen)}
                              alt={producto.nombre}
                            />
                          </div>

                          <div className="card-body d-flex flex-column justify-content-between p-4">
                            <div>
                              <div className="mb-2">
                                <span className="badge bg-dark">{producto.categoria}</span>
                              </div>
                              <h2 className="h5 fw-bold mb-2">{producto.nombre}</h2>
                              <p className="text-muted small mb-3">
                                {producto.descripcion}
                              </p>
                            </div>

                            <div className="pt-3 border-top">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="fw-bold fs-5">
                                  {formatearPrecio(producto.precio)}
                                </span>
                                <button
                                  type="button"
                                  className="btn btn-outline-dark btn-sm"
                                  onClick={() => abrirModalDetalle(producto)}
                                >
                                  Ver detalle
                                </button>
                              </div>

                              {/* Selector de cantidad + Botón agregar */}
                              <div className="d-flex align-items-center gap-2">
                                <div
                                  className="selector-cantidad"
                                  role="group"
                                  aria-label={`Cantidad de ${producto.nombre}`}
                                >
                                  <button
                                    type="button"
                                    className="btn-cantidad"
                                    onClick={() => ajustarCantidadCard(producto, -1)}
                                    disabled={sinDisponibilidad || cantidadElegida <= 1}
                                    aria-label="Disminuir cantidad"
                                  >
                                    −
                                  </button>
                                  <span className="valor-cantidad">
                                    {sinDisponibilidad ? 0 : cantidadElegida}
                                  </span>
                                  <button
                                    type="button"
                                    className="btn-cantidad"
                                    onClick={() => ajustarCantidadCard(producto, 1)}
                                    disabled={
                                      sinDisponibilidad || cantidadElegida >= disponible
                                    }
                                    aria-label="Aumentar cantidad"
                                  >
                                    +
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  className={`btn flex-grow-1 btn-sm fw-bold ${
                                    recienAgregado ? 'btn-secondary' : 'btn-dark'
                                  }`}
                                  disabled={sinDisponibilidad}
                                  onClick={() =>
                                    agregarAlCarrito(producto, cantidadElegida)
                                  }
                                >
                                  <i
                                    className={`bi ${
                                      recienAgregado ? 'bi-check2' : 'bi-cart-plus'
                                    } me-1`}
                                    aria-hidden="true"
                                  ></i>
                                  {sinDisponibilidad
                                    ? 'Límite alcanzado'
                                    : recienAgregado
                                    ? 'Agregado'
                                    : 'Agregar'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Botón flotante del carrito de compras */}
      <button
        type="button"
        className="carrito-flotante"
        onClick={() => setCarritoAbierto(true)}
        aria-label={`Abrir carrito de compras con ${cantidadTotalCarrito} productos`}
      >
        <i className="bi bi-cart3 fs-4" aria-hidden="true"></i>
        {cantidadTotalCarrito > 0 && (
          <span className="carrito-flotante-badge">{cantidadTotalCarrito}</span>
        )}
      </button>

      {/* Modal de detalle del producto (sin mostrar stock) */}
      {productoDetalle && (
        <>
          <div
            className="usuario-backdrop"
            onClick={() => setProductoDetalle(null)}
          ></div>
          <div className="usuario-modal-wrap" role="dialog" aria-modal="true">
            <div className="usuario-modal-card overflow-hidden">
              <div style={{ height: '240px', background: '#f8f9fa' }}>
                <img
                  src={encodeURI(productoDetalle.imagen)}
                  alt={productoDetalle.nombre}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="badge bg-dark">{productoDetalle.categoria}</span>
                  <small className="text-muted">Código: {productoDetalle.id}</small>
                </div>

                <h2 className="h4 fw-bold mb-2">{productoDetalle.nombre}</h2>
                <p className="text-muted mb-3">{productoDetalle.descripcion}</p>

                {(() => {
                  const disponibleModal =
                    obtenerDisponibleParaAgregar(productoDetalle);
                  const cantidadSegura =
                    disponibleModal <= 0
                      ? 0
                      : Math.min(cantidadModal, disponibleModal);

                  return (
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pt-3 border-top">
                      <strong className="fs-4">
                        {formatearPrecio(productoDetalle.precio)}
                      </strong>

                      <div className="d-flex align-items-center gap-2">
                        <div className="selector-cantidad">
                          <button
                            type="button"
                            className="btn-cantidad"
                            disabled={disponibleModal <= 0 || cantidadSegura <= 1}
                            onClick={() =>
                              setCantidadModal((c) => Math.max(1, c - 1))
                            }
                          >
                            −
                          </button>
                          <span className="valor-cantidad">{cantidadSegura}</span>
                          <button
                            type="button"
                            className="btn-cantidad"
                            disabled={
                              disponibleModal <= 0 ||
                              cantidadSegura >= disponibleModal
                            }
                            onClick={() =>
                              setCantidadModal((c) =>
                                Math.min(disponibleModal, c + 1)
                              )
                            }
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn btn-outline-dark"
                          onClick={() => setProductoDetalle(null)}
                        >
                          Cerrar
                        </button>
                        <button
                          type="button"
                          className="btn btn-dark fw-bold"
                          disabled={disponibleModal <= 0}
                          onClick={() => {
                            agregarAlCarrito(productoDetalle, cantidadSegura);
                            setProductoDetalle(null);
                          }}
                        >
                          <i className="bi bi-cart-plus me-1"></i>
                          {disponibleModal <= 0 ? 'Límite alcanzado' : 'Agregar'}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Panel lateral del carrito + pasarela de pago */}
      <CarritoPanel
        abierto={carritoAbierto}
        onCerrar={() => setCarritoAbierto(false)}
        carrito={carrito}
        onCambiarCantidad={cambiarCantidad}
        onEliminar={eliminarDelCarrito}
        onRegistrarPedido={registrarPedido}
      />
    </>
  );
}

export default UsuarioCatalogoPage;