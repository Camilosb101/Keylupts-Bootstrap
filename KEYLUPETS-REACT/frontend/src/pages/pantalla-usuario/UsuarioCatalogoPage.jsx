// ============================================================
// UsuarioCatalogoPage.jsx — Tienda del cliente (catálogo + compra)
// ------------------------------------------------------------
// Pantalla principal del rol "usuario". Muestra la tienda, permite
// filtrar por categoría y por tipo de mascota, ver el detalle de un
// producto y agregarlo al carrito para comprar.
//
// Es la misma página reutilizada para varias rutas (catálogo general
// y cada categoría); CONFIG_VISTAS define el título/categoría fija
// según la URL (useParams).
//
// Estados importantes (useState): producto seleccionado, filtros de
// categoría/mascota, y el carrito (gestionado dentro de CarritoPanel).
//
// Conexión con otros roles:
//   - Lee productos con obtenerProductos() (misma fuente que empleado/admin).
//   - Al comprar, ajustarStockPorId() descuenta stock y el pedido se
//     guarda en localStorage ("keylupets_pedidos_v1"), de modo que el
//     empleado lo ve en su pantalla de Pedidos en tiempo real.
// ============================================================
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SidebarUsuario from '../../components/common/SidebarUsuario';
import CarritoPanel from '../../components/usuario/CarritoPanel';
import {
  CATEGORIAS_PRODUCTOS,
  obtenerProductos,
  MASCOTAS_DISPONIBLES,
  formatearPrecio,
  ajustarStockPorId,
  onErrorImagen,
} from '../../data/productosData';
import '../compartido-usuario-empleado-admin/empleado.css';
import './usuario.css';

const CONFIG_VISTAS = {
  catalogo: {
    eyebrow: 'Catálogo KeyluPets',
    titulo: 'Todo para el cuidado de tus mascotas',
    descripcion:
      'Explora nuestros 24 productos, filtra por categoría y arma tu pedido.',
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
    const dato = guardado ? JSON.parse(guardado) : [];
    // Carrito y pedidos siempre deben ser arrays; si no, devolvemos [] seguro
    return Array.isArray(dato) ? dato : [];
  } catch {
    return [];
  }
}

// Devuelve las clases de color del badge según el estado del pedido
function clasesEstadoPedido(estado) {
  switch (estado) {
    case 'Pendiente':
      return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
    case 'Realizado':
      return 'bg-success-subtle text-success border border-success-subtle';
    case 'En preparación':
      return 'bg-info-subtle text-info-emphasis border border-info-subtle';
    case 'Listo':
      return 'bg-primary-subtle text-primary-emphasis border border-primary-subtle';
    case 'Finalizado':
      return 'bg-dark text-white';
    case 'Cancelado':
      return 'bg-danger-subtle text-danger border border-danger-subtle';
    default:
      return 'bg-secondary-subtle text-secondary';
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

    // Precio que realmente se cobra: usa la oferta solo si es válida (>0 y menor al normal)
    const hayOferta =
      producto.precioOferta > 0 && producto.precioOferta < producto.precio;
    const precioCobrado = hayOferta ? producto.precioOferta : producto.precio;

    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);
      if (existente) {
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: Math.min(producto.stock, item.cantidad + aSumar) }
            : item
        );
      }
      // Guardamos el precio efectivo en el item para que el carrito y el pago cobren la oferta
      return [...prev, { ...producto, precio: precioCobrado, cantidad: aSumar }];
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
    // El pedido llega ya PAGADO desde la pasarela simulada del carrito.
    // 1. Lo guarda en el historial del cliente
    setPedidos((prev) => [nuevoPedido, ...prev]);

    // 2. Lo registra en la lista del empleado/admin para que vean la venta
    registrarPedidoParaEmpleado(nuevoPedido);

    // 3. Descuenta del inventario las unidades vendidas (venta pagada)
    nuevoPedido.items.forEach((item) => {
      ajustarStockPorId(item.id, -item.cantidad);
    });

    setCarrito([]);
  };

  // Estados en los que ya NO se puede cancelar un pedido
  const NO_CANCELABLES = ['Listo', 'Finalizado', 'Cancelado'];

  // El cliente cancela su pedido (solo si aún no está listo/finalizado/cancelado)
  const cancelarPedido = (idPedido) => {
    const confirmado = window.confirm(
      '¿Seguro que deseas cancelar este pedido?'
    );
    if (!confirmado) return;

    // Actualiza el historial del cliente
    setPedidos((prev) =>
      prev.map((p) =>
        p.id === idPedido && !NO_CANCELABLES.includes(p.estado)
          ? { ...p, estado: 'Cancelado' }
          : p
      )
    );

    // Actualiza la lista del empleado/admin
    const listaEmpleado = leerStorage('keylupets_pedidos_v1');
    const actualizada = listaEmpleado.map((p) =>
      p.id === idPedido && !NO_CANCELABLES.includes(p.estado)
        ? { ...p, estado: 'Cancelado' }
        : p
    );
    localStorage.setItem('keylupets_pedidos_v1', JSON.stringify(actualizada));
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
      // Teléfono y correo reales del cliente (campos propios, no en Observaciones)
      telefono: pedidoCliente.telefono || 'Sin registrar',
      correo: pedidoCliente.correo,
      // La tienda solo maneja recogida en tienda (sin domicilios)
      entrega: 'Recoge en tienda',
      fecha: new Date().toISOString().split('T')[0],
      producto: resumenProducto,
      cantidad: unidadesTotales,
      total: pedidoCliente.total,
      // El pago ya viene aprobado por la pasarela, así que entra listo para gestionar
      estado: 'En preparación',
      // Datos de pago reales que trae el pedido pagado
      medioPago: pedidoCliente.medioPago,
      tipoPago: 'digital', // compra web = pasarela (confirmación automática)
      estadoPago: pedidoCliente.estadoPago || 'Pagado',
      referenciaPago: pedidoCliente.referenciaPago,
      fechaPago: pedidoCliente.fechaPago,
      // Observaciones: solo notas del cliente (si no hay, queda vacío)
      notas: pedidoCliente.notas || '',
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
    setOrden('destacados');
  };

  const abrirModalDetalle = (producto) => {
    setProductoDetalle(producto);
    setCantidadModal(1);
  };

  // Filtrado y ordenamiento de productos
  // El catálogo se lee del estado central (lo que edita el admin se refleja aquí)
  const productosFiltrados = obtenerProductos().filter((item) => {
    // Oculta los productos marcados como no visibles por el administrador
    if (item.visible === false) return false;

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

    return coincideCategoria && coincideTexto;
  }).sort((a, b) => {
    if (orden === 'precio-asc') return a.precio - b.precio;
    if (orden === 'precio-desc') return b.precio - a.precio;
    if (orden === 'nombre-asc') return a.nombre.localeCompare(b.nombre, 'es');
    // En "destacados", los productos marcados como destacado van primero
    return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0);
  });

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    (!config.categoriaFija && categoriaActiva !== 'Todo') ||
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
                        <span className={`badge ${clasesEstadoPedido(pedido.estado)}`}>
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

                      {/* Botón Cancelar: solo si el pedido aún no está Listo/Finalizado/Cancelado */}
                      {!NO_CANCELABLES.includes(pedido.estado) && (
                        <div className="pt-3 mt-3 border-top text-end">
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => cancelarPedido(pedido.id)}
                          >
                            <i className="bi bi-x-circle me-1"></i>
                            Cancelar pedido
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : (
            /* ==================== VISTA CATÁLOGO Y CATEGORÍAS ==================== */
            <>
              {/* Barra de filtros compacta sobre el fondo claro (sin caja pesada) */}
              <section className="mb-4" aria-label="Filtros de productos">
                {/* Fila superior: categorías a la izquierda, búsqueda y orden a la derecha */}
                <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
                  {/* Píldoras de categoría (solo en Catálogo completo) */}
                  {!config.categoriaFija && (
                    <div className="d-flex flex-wrap gap-2">
                      {CATEGORIAS_PRODUCTOS.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`btn btn-sm rounded-pill px-3 ${
                            categoriaActiva === cat ? 'btn-dark' : 'btn-outline-dark'
                          }`}
                          onClick={() => setCategoriaActiva(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Búsqueda + ordenamiento */}
                  <div className="d-flex flex-column flex-sm-row gap-2 ms-lg-auto">
                    <div className="input-group input-group-pill">
                      <span className="input-group-text bg-white text-dark border-end-0">
                        <i className="bi bi-search" aria-hidden="true"></i>
                      </span>
                      <input
                        type="search"
                        className="form-control border-start-0"
                        placeholder="Buscar por nombre o descripción..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                      />
                    </div>

                    <select
                      className="form-select rounded-pill"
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

                {/* Fila inferior: contador y botón limpiar (si hay filtros activos) */}
                <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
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
                    Prueba cambiando el término de búsqueda o la categoría.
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
                    // Diferenciamos "sin stock real" (Agotado) de "ya tengo todo en el carrito" (Límite alcanzado)
                    const agotado = producto.stock <= 0;
                    // Oferta válida (>0 y menor al precio normal) para mostrar precio tachado
                    const tieneOferta =
                      producto.precioOferta > 0 && producto.precioOferta < producto.precio;

                    return (
                      <div className="col" key={producto.id}>
                        <article className="card h-100 border-0 shadow-sm rounded-4 producto-card">
                          {/* Imagen a ancho completo, clickable para abrir el detalle */}
                          <button
                            type="button"
                            className="producto-img-top"
                            onClick={() => abrirModalDetalle(producto)}
                            aria-label={`Ver detalle de ${producto.nombre}`}
                          >
                            <img
                              src={encodeURI(producto.imagen)}
                              alt={producto.nombre}
                              onError={onErrorImagen}
                            />
                            {/* Botón flotante discreto que aparece al pasar el mouse */}
                            <span className="producto-vista-rapida">
                              <i className="bi bi-eye me-1"></i>
                              Vista rápida
                            </span>
                          </button>

                          <div className="card-body d-flex flex-column justify-content-between p-4">
                            <div>
                              <div className="mb-2">
                                <span className="badge-categoria">{producto.categoria}</span>
                              </div>
                              {/* Título clickable para abrir el detalle */}
                              <h2
                                className="h5 fw-bold mb-2 producto-titulo"
                                onClick={() => abrirModalDetalle(producto)}
                              >
                                {producto.nombre}
                              </h2>
                              <p className="text-muted small mb-3">
                                {producto.descripcion}
                              </p>
                            </div>

                            <div className="pt-3 border-top">
                              {/* Precio destacado (muestra oferta solo si es válida) */}
                              <div className="mb-3">
                                {tieneOferta ? (
                                  <span className="fw-bold fs-4">
                                    <span className="text-decoration-line-through text-muted fs-6 me-2">
                                      {formatearPrecio(producto.precio)}
                                    </span>
                                    {formatearPrecio(producto.precioOferta)}
                                  </span>
                                ) : (
                                  <span className="fw-bold fs-4">
                                    {formatearPrecio(producto.precio)}
                                  </span>
                                )}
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
                                  className={`btn flex-grow-1 btn-sm fw-bold rounded-pill ${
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
                                  {agotado
                                    ? 'Agotado'
                                    : sinDisponibilidad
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

      {/* Modal de detalle del producto: 2 columnas en escritorio, vertical en móvil */}
      {productoDetalle && (
        <>
          <div
            className="usuario-backdrop"
            onClick={() => setProductoDetalle(null)}
          ></div>
          <div className="usuario-modal-wrap" role="dialog" aria-modal="true">
            <div className="usuario-modal-card detalle-modal overflow-hidden">
              {/* Botón de cierre con X en la esquina superior derecha */}
              <button
                type="button"
                className="btn-close detalle-cerrar"
                aria-label="Cerrar"
                onClick={() => setProductoDetalle(null)}
              ></button>

              <div className="detalle-grid">
                {/* Columna izquierda: imagen grande */}
                <div className="detalle-img">
                  <img
                    src={encodeURI(productoDetalle.imagen)}
                    alt={productoDetalle.nombre}
                    onError={onErrorImagen}
                  />
                </div>

                {/* Columna derecha: información del producto */}
                <div className="detalle-info">
                  {(() => {
                    const disponibleModal =
                      obtenerDisponibleParaAgregar(productoDetalle);
                    const cantidadSegura =
                      disponibleModal <= 0
                        ? 0
                        : Math.min(cantidadModal, disponibleModal);
                    const hayStock = disponibleModal > 0;
                    // Agotado real (stock 0) vs. límite por lo que ya está en el carrito
                    const agotadoModal = productoDetalle.stock <= 0;
                    // Oferta válida para mostrar y cobrar el precio rebajado
                    const ofertaModal =
                      productoDetalle.precioOferta > 0 &&
                      productoDetalle.precioOferta < productoDetalle.precio;

                    return (
                      <>
                        {/* Categoría + código discreto */}
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <span className="badge-categoria">
                            {productoDetalle.categoria}
                          </span>
                          <small className="text-muted">{productoDetalle.id}</small>
                        </div>

                        {/* Título grande */}
                        <h2 className="h3 fw-bold mb-3">{productoDetalle.nombre}</h2>

                        {/* Descripción detallada (usa la larga si existe, si no la corta) */}
                        <p className="text-muted mb-3" style={{ lineHeight: 1.7 }}>
                          {productoDetalle.descripcionDetalle ||
                            productoDetalle.descripcion}
                        </p>

                        {/* Sección de características / especificaciones */}
                        {productoDetalle.especificaciones && (
                          <ul className="detalle-specs mb-4">
                            {productoDetalle.especificaciones.map((spec) => (
                              <li key={spec.etiqueta}>
                                <strong>{spec.etiqueta}:</strong> {spec.valor}
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* Precio destacado (muestra oferta tachando el original si aplica) */}
                        <div className="fw-bold mb-4" style={{ fontSize: '2rem' }}>
                          {ofertaModal ? (
                            <>
                              <span
                                className="text-decoration-line-through text-muted me-2"
                                style={{ fontSize: '1.2rem' }}
                              >
                                {formatearPrecio(productoDetalle.precio)}
                              </span>
                              {formatearPrecio(productoDetalle.precioOferta)}
                            </>
                          ) : (
                            formatearPrecio(productoDetalle.precio)
                          )}
                        </div>

                        {/* Selector de cantidad + botón amplio de agregar */}
                        <div className="d-flex align-items-center gap-3 mt-auto">
                          <div className="selector-cantidad">
                            <button
                              type="button"
                              className="btn-cantidad"
                              disabled={!hayStock || cantidadSegura <= 1}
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
                                !hayStock || cantidadSegura >= disponibleModal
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
                            className="btn btn-dark fw-bold rounded-pill flex-grow-1 py-2"
                            disabled={!hayStock}
                            onClick={() => {
                              agregarAlCarrito(productoDetalle, cantidadSegura);
                              setProductoDetalle(null);
                            }}
                          >
                            <i className="bi bi-cart-plus me-2"></i>
                            {agotadoModal
                              ? 'Agotado'
                              : hayStock
                              ? 'Agregar al carrito'
                              : 'Límite alcanzado'}
                          </button>
                        </div>
                      </>
                    );
                  })()}
                </div>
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