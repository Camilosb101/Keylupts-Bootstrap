// ============================================================
// InventarioEmpleadoPage.jsx — Inventario y autorización de ingresos
// ------------------------------------------------------------
// Pantalla compartida por empleado y admin (importa ambos sidebars
// y pinta el que corresponda al rol). Lista los productos con su
// stock y permite autorizar los ingresos de mercancía pendientes.
//
// localStorage:
//   - productos (obtenerProductos/guardarProductos): el inventario.
//   - "keylupets_ingresos_prov_v1" (STORAGE_INGRESOS): ingresos que
//     registró el empleado en Proveedores y esperan autorización.
//   - "keylupets_pin_admin" (STORAGE_PIN): PIN para autorizar (1234
//     por defecto). Las acciones sensibles piden el PIN con ModalPin.
//
// Al autorizar un ingreso, ajustarStockPorNombre() suma las unidades
// al producto correspondiente.
// ============================================================
import { useState } from 'react';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import ModalPin from '../../components/common/ModalPin';
import {
  CATEGORIAS,
  obtenerProductos,
  guardarProductos,
  formatearPrecio,
  ajustarStockPorNombre,
} from '../../data/productosData';
import '../compartido-usuario-empleado-admin/empleado.css';

// Clave donde Gestión de Proveedores guarda los ingresos de mercancía
const STORAGE_INGRESOS = 'keylupets_ingresos_prov_v1';

// Clave y valor por defecto del PIN de autorización del administrador
const STORAGE_PIN = 'keylupets_pin_admin';
const PIN_POR_DEFECTO = '1234';

// Lee el PIN del administrador (si no hay, usa 1234)
function leerPin() {
  return localStorage.getItem(STORAGE_PIN) || PIN_POR_DEFECTO;
}

// Lee los ingresos de proveedor guardados
function leerIngresos() {
  try {
    const dato = JSON.parse(localStorage.getItem(STORAGE_INGRESOS));
    return Array.isArray(dato) ? dato : [];
  } catch {
    return [];
  }
}

function obtenerEstadoStock(stock) {
  if (stock <= 0) {
    return { texto: 'Agotado', badge: 'bg-danger', tipo: 'critico' };
  }
  if (stock <= 3) {
    return { texto: 'Últimas unidades', badge: 'bg-danger', tipo: 'critico' };
  }
  if (stock <= 10) {
    return { texto: 'Stock limitado', badge: 'bg-warning text-dark', tipo: 'limitado' };
  }
  return { texto: 'Stock suficiente', badge: 'bg-success', tipo: 'suficiente' };
}

function obtenerSiguienteId(lista) {
  const numeros = lista.map((item) => {
    const coincidencia = String(item.id).match(/\d+/);
    return coincidencia ? Number(coincidencia[0]) : 0;
  });
  const maximo = numeros.length > 0 ? Math.max(...numeros) : 0;
  return `PROD-${String(maximo + 1).padStart(2, '0')}`;
}

function InventarioEmpleadoPage({ rol = 'empleado' }) {
  const [productos, setProductos] = useState(() => obtenerProductos());
  const [busqueda, setBusqueda] = useState('');
  const [filtroStock, setFiltroStock] = useState('todos');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);
  const [notificacionPendiente, setNotificacionPendiente] = useState('');

  // Campos del formulario para añadir o editar producto
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Comida');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');

  // Ingresos de mercancía (solo el admin los gestiona desde aquí)
  const [ingresos, setIngresos] = useState(() => leerIngresos());

  // ===== Desbloqueo único de pantalla (Modo edición) =====
  const esAdmin = rol === 'admin';
  // El admin siempre puede editar; el empleado arranca bloqueado
  const [desbloqueado, setDesbloqueado] = useState(esAdmin);
  // Modal para pedir el PIN que desbloquea toda la pantalla
  const [mostrarPinModal, setMostrarPinModal] = useState(false);
  const [pinIngresado, setPinIngresado] = useState('');
  const [errorPin, setErrorPin] = useState('');
  const [avisoAutorizado, setAvisoAutorizado] = useState('');
  // Edición directa del stock: id del producto que se está editando y su valor
  const [editandoStockId, setEditandoStockId] = useState(null);
  const [stockTemporal, setStockTemporal] = useState('');
  // PIN del admin editable (solo visible/configurable en rol admin)
  const [pinAdmin, setPinAdmin] = useState(() => leerPin());

  // Puede editar si es admin o si ya desbloqueó la pantalla con el PIN
  const puedeEditar = esAdmin || desbloqueado;

  // Abre el modal de PIN (para el botón "Desbloquear edición" o un clic bloqueado)
  const pedirDesbloqueo = () => {
    setPinIngresado('');
    setErrorPin('');
    setMostrarPinModal(true);
  };

  // Alterna entre bloquear y desbloquear
  const alternarBloqueo = () => {
    if (desbloqueado) {
      setDesbloqueado(false); // bloquear manualmente
    } else {
      pedirDesbloqueo();
    }
  };

  // Valida el PIN: si es correcto, desbloquea toda la pantalla una sola vez
  const confirmarPin = (e) => {
    e.preventDefault();
    if (pinIngresado === leerPin()) {
      setDesbloqueado(true);
      setMostrarPinModal(false);
      setPinIngresado('');
      setErrorPin('');
      setAvisoAutorizado('Modo edición activado por Administrador.');
      setTimeout(() => setAvisoAutorizado(''), 2500);
    } else {
      setErrorPin('PIN incorrecto. Autorización denegada.');
    }
  };

  // Acción crítica pendiente de confirmar con PIN (cambiar el PIN)
  const [accionCritica, setAccionCritica] = useState(null);

  // Cambiar el PIN del administrador requiere confirmar con el PIN actual
  const guardarPin = () => {
    const limpio = (pinAdmin || '').trim();
    if (limpio.length < 3) return;
    setAccionCritica({
      descripcion: 'Vas a cambiar el PIN de autorización del administrador.',
      ejecutar: () => {
        localStorage.setItem(STORAGE_PIN, limpio);
        setAvisoAutorizado('PIN de administrador actualizado.');
        setTimeout(() => setAvisoAutorizado(''), 2500);
      },
    });
  };

  // Guarda el stock editado directamente (durante un conteo físico)
  const guardarStockDirecto = (id) => {
    const valor = Math.max(0, Number(stockTemporal) || 0);
    const nuevaLista = productos.map((prod) =>
      prod.id === id ? { ...prod, stock: valor } : prod
    );
    actualizarLista(nuevaLista);
    setEditandoStockId(null);
    setStockTemporal('');
  };

  const actualizarLista = (nuevaLista) => {
    setProductos(nuevaLista);
    guardarProductos(nuevaLista);
  };

  const guardarIngresos = (lista) => {
    setIngresos(lista);
    localStorage.setItem(STORAGE_INGRESOS, JSON.stringify(lista));
  };

  // El administrador autoriza un ingreso: cambia el estado y actualiza el inventario
  const autorizarIngreso = (ingreso) => {
    // Guarda anti doble-clic: si el ingreso ya fue procesado, no sumar stock otra vez
    const actual = ingresos.find((i) => i.id === ingreso.id);
    if (!actual || actual.estado !== 'Pendiente por autorizar') return;

    const listaProductos = obtenerProductos();
    const yaExiste = listaProductos.some(
      (p) => p.nombre.toLowerCase() === ingreso.producto.toLowerCase()
    );

    if (ingreso.productoNuevo && !yaExiste) {
      // Producto nuevo: se crea en el catálogo/inventario con el stock aprobado.
      // Respeta el código reservado al registrar el ingreso (si sigue libre).
      const codigoLibre = !listaProductos.some((p) => p.id === ingreso.codigoProducto);
      const nuevoProducto = {
        id: ingreso.codigoProducto && codigoLibre
          ? ingreso.codigoProducto
          : obtenerSiguienteId(listaProductos),
        nombre: ingreso.producto,
        categoria: ingreso.categoria || 'Comida',
        descripcion: ingreso.descripcion || 'Producto ingresado por proveedor.',
        precio: Number(ingreso.precio || 0),
        stock: Number(ingreso.cantidad),
        imagen: '/img/productos/alimento-perro.jpg', // imagen genérica por defecto
        estado: 'aprobado',
        mascotas: ingreso.mascota ? [ingreso.mascota] : ['perro', 'gato'],
      };
      guardarProductos([nuevoProducto, ...listaProductos]);
    } else {
      // Producto existente: solo se suma el stock
      ajustarStockPorNombre(ingreso.producto, Number(ingreso.cantidad));
    }

    // Refresca la lista de productos en pantalla
    setProductos(obtenerProductos());
    guardarIngresos(
      ingresos.map((ing) =>
        ing.id === ingreso.id ? { ...ing, estado: 'Autorizado' } : ing
      )
    );
  };

  // El administrador rechaza un ingreso: cambia el estado sin tocar el stock
  const rechazarIngreso = (ingreso) => {
    guardarIngresos(
      ingresos.map((ing) =>
        ing.id === ingreso.id ? { ...ing, estado: 'Rechazado' } : ing
      )
    );
  };

  // Ingresos que aún están pendientes de autorización
  const ingresosPendientes = ingresos.filter(
    (ing) => ing.estado === 'Pendiente por autorizar'
  );

  const abrirModalNuevo = () => {
    setProductoEditando(null);
    setNombre('');
    setCategoria('Comida');
    setDescripcion('');
    setPrecio('');
    setStock('');
    setMostrarModal(true);
  };

  const abrirModalEditar = (prod) => {
    setProductoEditando(prod);
    setNombre(prod.nombre);
    setCategoria(prod.categoria);
    setDescripcion(prod.descripcion || '');
    setPrecio(String(prod.precio));
    setStock(String(prod.stock));
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    setProductoEditando(null);
  };

  const cambiarStock = (id, cambio) => {
    const nuevaLista = productos.map((prod) => {
      if (prod.id !== id) return prod;
      const nuevoStock = Math.max(0, Number(prod.stock) + cambio);
      return { ...prod, stock: nuevoStock };
    });
    actualizarLista(nuevaLista);
  };

  const eliminarProducto = (prod) => {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar "${prod.nombre}" (${prod.id}) del inventario?`
    );
    if (!confirmado) return;
    actualizarLista(productos.filter((item) => item.id !== prod.id));
  };

  const aprobarProducto = (id) => {
    const nuevaLista = productos.map((prod) =>
      prod.id === id ? { ...prod, estado: 'aprobado' } : prod
    );
    actualizarLista(nuevaLista);
  };

  const rechazarProducto = (id) => {
    const nuevaLista = productos.filter((prod) => prod.id !== id);
    actualizarLista(nuevaLista);
  };

  const manejarGuardarProducto = (e) => {
    e.preventDefault();
    if (!nombre.trim() || precio === '') return;

    if (productoEditando) {
      const nuevaLista = productos.map((prod) => {
        if (prod.id !== productoEditando.id) return prod;
        return {
          ...prod,
          nombre: nombre.trim(),
          categoria,
          descripcion:
            descripcion.trim() || 'Producto registrado desde el módulo de inventario.',
          precio: Number(precio),
          stock: Math.max(0, Number(stock) || 0),
        };
      });
      actualizarLista(nuevaLista);
      cerrarModal();
      return;
    }

    const estadoInicial = rol === 'admin' ? 'aprobado' : 'pendiente';

    const nuevoProducto = {
      id: obtenerSiguienteId(productos),
      nombre: nombre.trim(),
      categoria,
      descripcion:
        descripcion.trim() || 'Producto registrado desde el módulo de inventario.',
      precio: Number(precio),
      stock: Math.max(0, Number(stock) || 0),
      estado: estadoInicial,
    };

    actualizarLista([nuevoProducto, ...productos]);

    if (estadoInicial === 'pendiente') {
      setNotificacionPendiente(
        `"${nuevoProducto.nombre}" fue enviado y está pendiente por aprobación del administrador antes de publicarse en el catálogo.`
      );
    }

    cerrarModal();
  };

  const totalSuficiente = productos.filter((p) => p.stock > 10).length;
  const totalLimitado = productos.filter((p) => p.stock > 3 && p.stock <= 10).length;
  const totalCritico = productos.filter((p) => p.stock <= 3).length;
  const totalPendientes = productos.filter((p) => p.estado === 'pendiente').length;

  const productosFiltrados = productos.filter((prod) => {
    const coincideTexto =
      prod.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      prod.id.toLowerCase().includes(busqueda.toLowerCase()) ||
      prod.categoria.toLowerCase().includes(busqueda.toLowerCase());
    if (!coincideTexto) return false;

    // Filtro por categoría
    const coincideCategoria =
      filtroCategoria === 'Todas' || prod.categoria === filtroCategoria;
    if (!coincideCategoria) return false;

    if (filtroStock === 'todos') return true;
    return obtenerEstadoStock(prod.stock).tipo === filtroStock;
  });

  return (
    <>
      {rol === 'admin' ? (
        <SidebarAdmin activa="inventario" />
      ) : (
        <SidebarEmpleado activa="inventario" />
      )}

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Inventario</h1>
              <p className="descripcion mb-0">
                Consulta y control de existencias en tiempo real de KeyluPets.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              {/* Botón de desbloqueo / bloqueo (solo para empleado; el admin siempre edita) */}
              {!esAdmin && (
                <button
                  type="button"
                  className={`btn px-3 py-2 rounded-3 ${
                    desbloqueado ? 'btn-success' : 'btn-outline-dark'
                  }`}
                  onClick={alternarBloqueo}
                >
                  {desbloqueado ? (
                    <>
                      <i className="bi bi-unlock-fill me-2"></i>
                      Modo edición activo • Bloquear inventario
                    </>
                  ) : (
                    <>
                      <i className="bi bi-lock-fill me-2"></i>
                      Desbloquear edición (Admin)
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                className="btn btn-dark px-4 py-2 rounded-3"
                onClick={abrirModalNuevo}
                disabled={!puedeEditar}
              >
                <i className="bi bi-plus-circle me-2" aria-hidden={true}></i>
                Añadir producto
              </button>
            </div>
          </div>

          {/* ===== Tarjeta para configurar el PIN de autorización rápida (solo admin) ===== */}
          {esAdmin && (
            <div className="card border-0 shadow-sm rounded-4 p-3 mb-4">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <i className="bi bi-shield-lock fs-5"></i>
                <div className="me-auto">
                  <strong className="d-block">PIN de autorización en mostrador</strong>
                  <small className="text-muted">
                    Clave que el empleado debe pedirte para ajustar el inventario.
                  </small>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-control"
                  style={{ maxWidth: '120px' }}
                  value={pinAdmin}
                  onChange={(e) => setPinAdmin(e.target.value)}
                  aria-label="PIN de autorización"
                />
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={guardarPin}
                >
                  Guardar PIN
                </button>
              </div>
            </div>
          )}

          {/* ===== Ingresos de mercancía pendientes por autorizar (solo admin) ===== */}
          {rol === 'admin' && ingresosPendientes.length > 0 && (
            <section className="card border-0 shadow-sm rounded-4 p-4 mb-4 border-start border-4 border-warning">
              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-inboxes fs-5 text-warning-emphasis"></i>
                <h2 className="h5 fw-bold mb-0">
                  Ingresos pendientes por autorizar ({ingresosPendientes.length})
                </h2>
              </div>

              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Registrado por</th>
                      <th>Proveedor</th>
                      <th>Producto</th>
                      <th className="text-center">Cantidad</th>
                      <th>Factura</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingresosPendientes.map((ing) => (
                      <tr key={ing.id}>
                        <td>{ing.registradoPor || 'Empleado'}</td>
                        <td>{ing.proveedor}</td>
                        <td className="fw-semibold">{ing.producto}</td>
                        <td className="text-center">+{ing.cantidad} uds.</td>
                        <td>{ing.factura || '—'}</td>
                        <td className="text-end text-nowrap">
                          <div className="d-inline-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => autorizarIngreso(ing)}
                            >
                              <i className="bi bi-check-circle me-1"></i>
                              Autorizar ingreso
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => rechazarIngreso(ing)}
                            >
                              <i className="bi bi-x-circle me-1"></i>
                              Rechazar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Notificación amarilla cuando hay productos pendientes por aprobación */}
          {(notificacionPendiente || totalPendientes > 0) && (
            <div
              className="alert alert-warning border-warning d-flex justify-content-between align-items-center rounded-4 shadow-sm mb-4"
              role="alert"
            >
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-clock-history fs-5"></i>
                <div>
                  <strong>Pendiente por aprobación: </strong>
                  {notificacionPendiente ||
                    `Tienes ${totalPendientes} producto(s) en espera de autorización del administrador para aparecer en el catálogo.`}
                </div>
              </div>
              {notificacionPendiente && (
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar aviso"
                  onClick={() => setNotificacionPendiente('')}
                ></button>
              )}
            </div>
          )}

          {/* Tarjetas resumen del semáforo */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                <small className="text-muted">Total en inventario</small>
                <span className="fs-3 fw-bold">{productos.length}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-success">
                <small className="text-success fw-semibold">Stock suficiente</small>
                <span className="fs-3 fw-bold text-success">{totalSuficiente}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-warning">
                <small className="text-warning-emphasis fw-semibold">Stock limitado</small>
                <span className="fs-3 fw-bold text-warning-emphasis">{totalLimitado}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100 border-start border-4 border-danger">
                <small className="text-danger fw-semibold">Agotado / Últimas 3</small>
                <span className="fs-3 fw-bold text-danger">{totalCritico}</span>
              </div>
            </div>
          </div>

          {/* Buscador y filtros */}
          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-4">
              <div className="input-group">
                <span className="input-group-text bg-dark text-white border-dark">
                  <i className="bi bi-search" aria-hidden={true}></i>
                </span>
                <input
                  type="search"
                  className="form-control border-dark"
                  placeholder="Buscar por nombre o código..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            {/* Selector rápido de categoría */}
            <div className="col-12 col-md-3">
              <select
                className="form-select border-dark"
                aria-label="Filtrar por categoría"
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
              >
                <option value="Todas">Todas las categorías</option>
                <option value="Comida">Comida</option>
                <option value="Accesorios">Accesorios</option>
                <option value="Juguetes">Juguetes</option>
                <option value="Salud">Salud</option>
              </select>
            </div>

            <div className="col-12 col-md-5 d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'todos' ? 'btn-dark' : 'btn-outline-dark'
                }`}
                onClick={() => setFiltroStock('todos')}
              >
                Todos
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'suficiente' ? 'btn-success' : 'btn-outline-success'
                }`}
                onClick={() => setFiltroStock('suficiente')}
              >
                Suficiente
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'limitado' ? 'btn-warning' : 'btn-outline-warning'
                }`}
                onClick={() => setFiltroStock('limitado')}
              >
                Limitado
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  filtroStock === 'critico' ? 'btn-danger' : 'btn-outline-danger'
                }`}
                onClick={() => setFiltroStock('critico')}
              >
                Agotado / Últimas 3
              </button>
            </div>
          </div>

          {/* Tabla de inventario */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>Código</th>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th className="text-center">Unidades</th>
                    <th>Nivel de stock</th>
                    <th>Publicación</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-muted">
                        No hay productos que coincidan con este filtro.
                      </td>
                    </tr>
                  ) : (
                    productosFiltrados.map((prod) => {
                      const estadoStock = obtenerEstadoStock(prod.stock);
                      const esPendiente = prod.estado === 'pendiente';

                      return (
                        <tr
                          key={prod.id}
                          className={esPendiente ? 'table-warning' : ''}
                        >
                          <td className="fw-semibold text-nowrap">{prod.id}</td>
                          <td>
                            <div className="fw-bold">{prod.nombre}</div>
                            <small className="text-muted">{prod.descripcion}</small>
                          </td>
                          <td>
                            <span className="badge bg-dark">{prod.categoria}</span>
                          </td>
                          <td className="fw-semibold text-nowrap">
                            {formatearPrecio(prod.precio)}
                          </td>
                          <td className="text-center text-nowrap">
                            <div className="d-inline-flex align-items-center gap-2">
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm py-0 px-2"
                                onClick={() => cambiarStock(prod.id, -1)}
                                disabled={!puedeEditar}
                                aria-label="Restar unidad"
                              >
                                -
                              </button>

                              {/* En modo edición se puede escribir la cantidad exacta */}
                              {puedeEditar && editandoStockId === prod.id ? (
                                <input
                                  type="number"
                                  min="0"
                                  className="form-control form-control-sm text-center"
                                  style={{ width: '64px' }}
                                  value={stockTemporal}
                                  autoFocus
                                  onChange={(e) => setStockTemporal(e.target.value)}
                                  onBlur={() => guardarStockDirecto(prod.id)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') guardarStockDirecto(prod.id);
                                  }}
                                />
                              ) : (
                                <span
                                  className="fw-bold"
                                  style={{
                                    minWidth: '28px',
                                    cursor: puedeEditar ? 'pointer' : 'default',
                                  }}
                                  title={puedeEditar ? 'Clic para escribir la cantidad exacta' : undefined}
                                  onClick={() => {
                                    if (!puedeEditar) return;
                                    setEditandoStockId(prod.id);
                                    setStockTemporal(String(prod.stock));
                                  }}
                                >
                                  {prod.stock}
                                </span>
                              )}

                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm py-0 px-2"
                                onClick={() => cambiarStock(prod.id, 1)}
                                disabled={!puedeEditar}
                                aria-label="Sumar unidad"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${estadoStock.badge} px-3 py-2`}>
                              {estadoStock.texto}
                            </span>
                          </td>
                          <td>
                            {esPendiente ? (
                              <div className="d-flex flex-column gap-1">
                                <span className="badge bg-warning text-dark">
                                  <i className="bi bi-hourglass-split me-1"></i>
                                  Pendiente por aprobación
                                </span>
                                {rol === 'admin' && (
                                  <div className="d-flex gap-1 mt-1">
                                    <button
                                      type="button"
                                      className="btn btn-success btn-sm py-0 px-2"
                                      onClick={() => aprobarProducto(prod.id)}
                                    >
                                      Aprobar
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger btn-sm py-0 px-2"
                                      onClick={() => rechazarProducto(prod.id)}
                                    >
                                      Rechazar
                                    </button>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="badge bg-success-subtle text-success border border-success">
                                <i className="bi bi-check-circle me-1"></i>
                                En catálogo
                              </span>
                            )}
                          </td>
                          <td className="text-end text-nowrap">
                            <div className="d-inline-flex gap-2 align-items-center">
                              <button
                                type="button"
                                className="btn btn-outline-dark btn-sm"
                                title="Editar producto"
                                aria-label={`Editar ${prod.nombre}`}
                                disabled={!puedeEditar}
                                onClick={() => abrirModalEditar(prod)}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                title="Eliminar producto"
                                aria-label={`Eliminar ${prod.nombre}`}
                                disabled={!puedeEditar}
                                onClick={() => eliminarProducto(prod)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal de confirmación por PIN para cambiar el PIN de autorización */}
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

      {/* Aviso verde flotante de acción autorizada */}
      {avisoAutorizado && (
        <div
          className="alert alert-success shadow position-fixed d-flex align-items-center gap-2"
          style={{ bottom: '1.5rem', right: '1.5rem', zIndex: 1080 }}
          role="alert"
        >
          <i className="bi bi-check-circle-fill"></i>
          {avisoAutorizado}
        </div>
      )}

      {/* Modal de PIN para desbloquear el modo edición del inventario */}
      {mostrarPinModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMostrarPinModal(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-shield-lock me-2"></i>
                  Desbloquear edición
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarPinModal(false)}
                ></button>
              </div>

              <form onSubmit={confirmarPin}>
                <div className="modal-body p-4">
                  <p className="small text-muted mb-3">
                    Ingresa el PIN del administrador para activar el modo edición del
                    inventario.
                  </p>

                  <label className="form-label fw-semibold small">
                    PIN de autorización
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    className="form-control text-center fs-4"
                    placeholder="••••"
                    value={pinIngresado}
                    onChange={(e) => {
                      setPinIngresado(e.target.value);
                      setErrorPin('');
                    }}
                    autoFocus
                  />

                  {errorPin && (
                    <div className="alert alert-danger py-2 small mt-3 mb-0" role="alert">
                      <i className="bi bi-x-circle me-1"></i>
                      {errorPin}
                    </div>
                  )}
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarPinModal(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    Desbloquear
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal para añadir o editar producto */}
      {mostrarModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={cerrarModal}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">
                  {productoEditando
                    ? `Editar producto (${productoEditando.id})`
                    : 'Añadir producto al inventario'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={cerrarModal}
                ></button>
              </div>

              <form onSubmit={manejarGuardarProducto}>
                <div className="modal-body p-4">
                  {!productoEditando && rol !== 'admin' && (
                    <div className="alert alert-warning py-2 small rounded-3">
                      <i className="bi bi-info-circle me-1"></i>
                      El producto quedará en estado <strong>Pendiente por aprobación</strong> hasta que el administrador lo autorice.
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre del producto</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Correa retráctil para perro"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Categoría</label>
                      <select
                        className="form-select"
                        value={categoria}
                        onChange={(e) => setCategoria(e.target.value)}
                      >
                        {CATEGORIAS.filter((c) => c !== 'Todo').map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold">Precio ($)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="15000"
                        value={precio}
                        onChange={(e) => setPrecio(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label fw-semibold">Stock</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="10"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">Descripción</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Detalles breves del producto..."
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={cerrarModal}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    {productoEditando ? 'Guardar cambios' : 'Guardar producto'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default InventarioEmpleadoPage;