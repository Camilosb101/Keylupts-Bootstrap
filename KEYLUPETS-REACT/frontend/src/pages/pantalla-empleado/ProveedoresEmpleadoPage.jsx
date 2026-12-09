// ============================================================
// ProveedoresEmpleadoPage.jsx — Proveedores e ingresos de mercancía
// ------------------------------------------------------------
// Pantalla donde el empleado gestiona proveedores y registra la
// entrada de mercancía. Esos ingresos NO suman stock de inmediato:
// quedan "pendientes" hasta que el admin los autorice.
//
// localStorage que usa:
//   - "keylupets_proveedores_v1": lista de proveedores.
//   - "keylupets_ingresos_prov_v1": ingresos de mercancía (pendientes
//     y autorizados). El admin los aprueba en Autorizaciones.
//   - productos (obtenerProductos/guardarProductos) cuando se crea un
//     producto nuevo o se reabastece uno existente.
//
// Al autorizar un ingreso, ajustarStockPorNombre() suma al stock.
// siguienteCodigo()/siguienteCodigoProducto() generan códigos
// consecutivos (PROV-01, PROV-02...) de forma automática.
// ============================================================
import { useState } from 'react';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import {
  obtenerProductos,
  guardarProductos,
  ajustarStockPorNombre,
  MASCOTAS_DISPONIBLES,
  siguienteCodigoProducto,
} from '../../data/productosData';
import '../compartido-usuario-empleado-admin/empleado.css';

// Calcula el siguiente código consecutivo a partir del número más alto ya usado.
// Ej: prefijo 'PROV', ancho 2 -> 'PROV-05'
function siguienteCodigo(lista, prefijo, ancho = 2) {
  const numeros = lista.map((item) => {
    const m = String(item.id).match(/\d+/);
    return m ? Number(m[0]) : 0;
  });
  const maximo = numeros.length > 0 ? Math.max(...numeros) : 0;
  return `${prefijo}-${String(maximo + 1).padStart(ancho, '0')}`;
}

const PROVEEDORES_INICIALES = [
  {
    id: 'PROV-01',
    empresa: 'NutriPet Distribuciones S.A.S.',
    contacto: 'Carlos Mendoza',
    telefono: '310 452 8890',
    categoria: 'Comida',
    productosQueIngresa: [
      'Alimento para gato',
      'Alimento para perro',
      'Snacks dentales para perro',
    ],
    ultimaEntrega: '2026-12-05',
    estado: 'Activo',
  },
  {
    id: 'PROV-02',
    empresa: 'Accesorios Patitas del Sur',
    contacto: 'Laura Gómez',
    telefono: '315 789 2341',
    categoria: 'Accesorios',
    productosQueIngresa: [
      'Collar para gato',
      'Cama para perro',
      'Arena sanitaria para gato',
    ],
    ultimaEntrega: '2026-12-03',
    estado: 'Activo',
  },
  {
    id: 'PROV-03',
    empresa: 'Juguetes Mascota Feliz Ltda.',
    contacto: 'Andrés Ramírez',
    telefono: '320 611 4509',
    categoria: 'Juguetes',
    productosQueIngresa: ['Pelota interactiva', 'Cuerda mordedora'],
    ultimaEntrega: '2026-11-29',
    estado: 'Activo',
  },
  {
    id: 'PROV-04',
    empresa: 'BioVet Salud Animal',
    contacto: 'Dra. Paola Castillo',
    telefono: '301 934 1122',
    categoria: 'Salud',
    productosQueIngresa: ['Vitamina para mascota', 'Shampoo antipulgas'],
    ultimaEntrega: '2026-12-01',
    estado: 'Activo',
  },
];

const INGRESOS_INICIALES = [
  {
    id: 'ING-01',
    fecha: '2026-12-05',
    proveedor: 'NutriPet Distribuciones S.A.S.',
    producto: 'Alimento para gato',
    cantidad: 20,
    factura: 'FAC-1205',
    registradoPor: 'Empleado',
    estado: 'Autorizado',
    fechaRevision: '5/12/2026, 9:30:00 a. m.',
  },
  {
    id: 'ING-02',
    fecha: '2026-12-03',
    proveedor: 'Accesorios Patitas del Sur',
    producto: 'Cama para perro',
    cantidad: 8,
    factura: 'FAC-1203',
    registradoPor: 'Empleado',
    estado: 'Autorizado',
    fechaRevision: '3/12/2026, 2:10:00 p. m.',
  },
  {
    id: 'ING-03',
    fecha: '2026-12-01',
    proveedor: 'BioVet Salud Animal',
    producto: 'Vitamina para mascota',
    cantidad: 12,
    factura: 'FAC-1201',
    registradoPor: 'Empleado',
    estado: 'Autorizado',
    fechaRevision: '1/12/2026, 11:00:00 a. m.',
  },
  {
    // Ingreso pendiente de ejemplo para que el admin lo autorice o rechace
    id: 'ING-04',
    fecha: '2026-12-09',
    proveedor: 'NutriPet Distribuciones S.A.S.',
    producto: 'Alimento para gato',
    cantidad: 15,
    factura: 'FAC-1209',
    registradoPor: 'Empleado',
    estado: 'Pendiente por autorizar',
  },
];

// Devuelve las clases de la insignia según el estado del ingreso
function badgeEstadoIngreso(estado) {
  switch (estado) {
    case 'Autorizado':
      return 'bg-success';
    case 'Rechazado':
      return 'bg-danger';
    default:
      return 'bg-warning text-dark';
  }
}

const STORAGE_PROV = 'keylupets_proveedores_v1';
const STORAGE_ING = 'keylupets_ingresos_prov_v1';

function cargarLocal(clave, valorBase) {
  try {
    const guardado = localStorage.getItem(clave);
    const dato = guardado ? JSON.parse(guardado) : null;
    // Proveedores e ingresos son listas; si el dato está corrupto, resembramos la base
    if (Array.isArray(dato)) return dato;
  } catch (error) {
    console.error('Error cargando datos:', error);
  }
  localStorage.setItem(clave, JSON.stringify(valorBase));
  return valorBase;
}

function ProveedoresEmpleadoPage({ rol = 'empleado' }) {
  const esAdmin = rol === 'admin';
  const [proveedores, setProveedores] = useState(() =>
    cargarLocal(STORAGE_PROV, PROVEEDORES_INICIALES)
  );
  const [ingresos, setIngresos] = useState(() =>
    cargarLocal(STORAGE_ING, INGRESOS_INICIALES)
  );
  const [busqueda, setBusqueda] = useState('');
  const [mostrarModalProveedor, setMostrarModalProveedor] = useState(false);
  // Modal de ingreso de material: se abre con mostrarModalIngreso y usa proveedorSelId
  const [mostrarModalIngreso, setMostrarModalIngreso] = useState(false);
  const [proveedorSelId, setProveedorSelId] = useState('');

  // Catálogo de productos para el selector del modal de ingreso
  const catalogoProductos = obtenerProductos();

  // Formulario nuevo proveedor
  const [empresa, setEmpresa] = useState('');
  const [contacto, setContacto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [categoria, setCategoria] = useState('Comida');
  const [productosTexto, setProductosTexto] = useState('');

  // Formulario registrar entrada de mercancía
  const [productoEntrante, setProductoEntrante] = useState('');
  const [cantidadEntrante, setCantidadEntrante] = useState('');
  const [facturaEntrante, setFacturaEntrante] = useState('');
  // Filtro en cascada del modal de ingreso
  const [filtroMascota, setFiltroMascota] = useState('Todas');
  const [filtroCatIngreso, setFiltroCatIngreso] = useState('Todas');
  // Pestaña activa del modal: 'existente' (reabastecer) o 'nuevo' (crear referencia)
  const [pestanaIngreso, setPestanaIngreso] = useState('existente');
  // Datos del producto nuevo que trae el proveedor
  const [nombreProductoNuevo, setNombreProductoNuevo] = useState('');
  const [precioProductoNuevo, setPrecioProductoNuevo] = useState('');
  const [descripcionProductoNuevo, setDescripcionProductoNuevo] = useState('');
  const [mascotaProductoNuevo, setMascotaProductoNuevo] = useState('perro');

  const guardarProveedores = (lista) => {
    setProveedores(lista);
    localStorage.setItem(STORAGE_PROV, JSON.stringify(lista));
  };

  const guardarIngresos = (lista) => {
    setIngresos(lista);
    localStorage.setItem(STORAGE_ING, JSON.stringify(lista));
  };

  const manejarCrearProveedor = (e) => {
    e.preventDefault();
    if (!empresa.trim() || !contacto.trim()) return;

    const listaProductos = productosTexto
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const hoy = new Date().toISOString().split('T')[0];
    const nuevo = {
      // Código consecutivo automático (PROV-XX) según el mayor existente
      id: siguienteCodigo(proveedores, 'PROV'),
      empresa: empresa.trim(),
      contacto: contacto.trim(),
      telefono: telefono.trim() || 'Sin teléfono',
      categoria,
      productosQueIngresa:
        listaProductos.length > 0 ? listaProductos : ['Productos varios'],
      ultimaEntrega: hoy,
      estado: 'Activo',
    };

    guardarProveedores([nuevo, ...proveedores]);
    setEmpresa('');
    setContacto('');
    setTelefono('');
    setCategoria('Comida');
    setProductosTexto('');
    setMostrarModalProveedor(false);
  };

  // Abre el modal de ingreso; si se pasa un proveedor, queda preseleccionado
  const abrirModalIngreso = (prov = null) => {
    const proveedorBase = prov || proveedores[0] || null;
    setProveedorSelId(proveedorBase ? proveedorBase.id : '');
    setProductoEntrante('');
    setCantidadEntrante('');
    setFacturaEntrante('');
    setFiltroMascota('Todas');
    // Precarga la categoría principal del proveedor (si tiene)
    setFiltroCatIngreso(proveedorBase?.categoria || 'Todas');
    setPestanaIngreso('existente');
    setNombreProductoNuevo('');
    setPrecioProductoNuevo('');
    setDescripcionProductoNuevo('');
    setMascotaProductoNuevo('perro');
    setMostrarModalIngreso(true);
  };

  const manejarRegistrarIngreso = (e) => {
    e.preventDefault();
    const proveedorSel = proveedores.find((p) => p.id === proveedorSelId);
    if (!proveedorSel || !cantidadEntrante) return;

    const esNuevo = pestanaIngreso === 'nuevo';

    // Nombre del producto: el nuevo o el seleccionado del catálogo
    const nombreProd = esNuevo
      ? nombreProductoNuevo.trim()
      : productoEntrante.trim();
    if (!nombreProd) return;
    if (esNuevo && precioProductoNuevo === '') return;

    const hoy = new Date().toISOString().split('T')[0];

    const categoriaNueva =
      filtroCatIngreso !== 'Todas' ? filtroCatIngreso : 'Comida';
    const codigoNuevo = esNuevo ? siguienteCodigoProducto() : null;

    const nuevoIngreso = {
      // Código consecutivo automático (ING-XX)
      id: siguienteCodigo(ingresos, 'ING'),
      fecha: hoy,
      proveedor: proveedorSel.empresa,
      producto: nombreProd,
      // Cantidad siempre positiva (nunca negativa ni NaN)
      cantidad: Math.max(1, Number(cantidadEntrante) || 0),
      factura: facturaEntrante.trim() || 'Sin factura',
      registradoPor: esAdmin ? 'Administrador' : 'Empleado',
      // El empleado deja el ingreso pendiente; el admin lo aprueba al instante
      estado: esAdmin ? 'Autorizado' : 'Pendiente por autorizar',
      // Datos para el caso de producto nuevo
      productoNuevo: esNuevo,
      codigoProducto: codigoNuevo,
      categoria: esNuevo ? categoriaNueva : null,
      mascota: esNuevo ? mascotaProductoNuevo : null,
      precio: esNuevo ? Math.max(0, Number(precioProductoNuevo) || 0) : null,
      descripcion: esNuevo ? descripcionProductoNuevo.trim() : null,
    };

    // Si es administrador, el stock se aplica de inmediato (sin pasar por autorización)
    if (esAdmin) {
      if (esNuevo) {
        const listaProductos = obtenerProductos();
        const yaExiste = listaProductos.some(
          (p) => p.nombre.toLowerCase() === nombreProd.toLowerCase()
        );
        if (!yaExiste) {
          const nuevoProducto = {
            id: codigoNuevo,
            nombre: nombreProd,
            categoria: categoriaNueva,
            descripcion:
              descripcionProductoNuevo.trim() || 'Producto ingresado por proveedor.',
            precio: Number(precioProductoNuevo),
            stock: Number(cantidadEntrante),
            imagen: '/img/productos/alimento-perro.jpg',
            estado: 'aprobado',
            mascotas: [mascotaProductoNuevo],
          };
          guardarProductos([nuevoProducto, ...listaProductos]);
        } else {
          ajustarStockPorNombre(nombreProd, Number(cantidadEntrante));
        }
      } else {
        ajustarStockPorNombre(nombreProd, Number(cantidadEntrante));
      }
    }

    guardarIngresos([nuevoIngreso, ...ingresos]);

    // Actualizar última entrega y añadir el producto si no estaba en su lista
    const actualizados = proveedores.map((prov) => {
      if (prov.id !== proveedorSel.id) return prov;
      const yaExiste = prov.productosQueIngresa.some(
        (p) => p.toLowerCase() === nombreProd.toLowerCase()
      );
      return {
        ...prov,
        ultimaEntrega: hoy,
        productosQueIngresa: yaExiste
          ? prov.productosQueIngresa
          : [...prov.productosQueIngresa, nombreProd],
      };
    });

    guardarProveedores(actualizados);
    setMostrarModalIngreso(false);
  };

  const eliminarProveedor = (id) => {
    guardarProveedores(proveedores.filter((p) => p.id !== id));
  };

  const proveedoresFiltrados = proveedores.filter((prov) => {
    const texto = busqueda.toLowerCase();
    return (
      prov.empresa.toLowerCase().includes(texto) ||
      prov.contacto.toLowerCase().includes(texto) ||
      prov.categoria.toLowerCase().includes(texto) ||
      prov.productosQueIngresa.some((prod) => prod.toLowerCase().includes(texto))
    );
  });

  return (
    <>
      {esAdmin ? (
        <SidebarAdmin activa="proveedores" />
      ) : (
        <SidebarEmpleado activa="proveedores" />
      )}

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <p className="eyebrow">Área operativa</p>
              <h1>Gestión de proveedores</h1>
              <p className="descripcion mb-0">
                Administra los proveedores y controla qué productos ingresa cada uno a KeyluPets.
              </p>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline-dark px-4 py-2 rounded-3"
                onClick={() => setMostrarModalProveedor(true)}
              >
                <i className="bi bi-truck me-2" aria-hidden={true}></i>
                Nuevo proveedor
              </button>
              <button
                type="button"
                className="btn btn-dark px-4 py-2 rounded-3"
                onClick={() => abrirModalIngreso()}
                disabled={proveedores.length === 0}
              >
                <i className="bi bi-box-arrow-in-down me-2" aria-hidden={true}></i>
                Registrar ingreso de material
              </button>
            </div>
          </div>

          {/* Tarjetas resumen */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                <small className="text-muted">Proveedores registrados</small>
                <span className="fs-3 fw-bold">{proveedores.length}</span>
              </div>
            </div>
            <div className="col-6 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                <small className="text-muted">Entregas registradas</small>
                <span className="fs-3 fw-bold">{ingresos.length}</span>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                <small className="text-muted">Último ingreso</small>
                <span className="fs-5 fw-bold mt-1">
                  {ingresos[0]?.producto || 'Sin registros'}
                </span>
              </div>
            </div>
          </div>

          {/* Buscador */}
          <div className="mb-4" style={{ maxWidth: '460px' }}>
            <div className="input-group">
              <span className="input-group-text bg-dark text-white border-dark">
                <i className="bi bi-search" aria-hidden={true}></i>
              </span>
              <input
                type="search"
                className="form-control border-dark"
                placeholder="Buscar proveedor o producto que ingresa..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          {/* Tabla de proveedores */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>Código</th>
                    <th>Proveedor</th>
                    <th>Categoría</th>
                    <th>Productos que ingresa</th>
                    <th>Última entrega</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {proveedoresFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">
                        No se encontraron proveedores con esa búsqueda.
                      </td>
                    </tr>
                  ) : (
                    proveedoresFiltrados.map((prov) => (
                      <tr key={prov.id}>
                        <td className="fw-semibold">{prov.id}</td>
                        <td>
                          <div className="fw-bold">{prov.empresa}</div>
                          <small className="text-muted">
                            {prov.contacto} • {prov.telefono}
                          </small>
                        </td>
                        <td>
                          <span className="badge bg-dark">{prov.categoria}</span>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {prov.productosQueIngresa.map((prod, idx) => (
                              <span
                                key={idx}
                                className="badge bg-light text-dark border"
                              >
                                {prod}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>{prov.ultimaEntrega}</td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-dark btn-sm"
                              onClick={() => abrirModalIngreso(prov)}
                            >
                              <i className="bi bi-box-arrow-in-down me-1"></i>
                              Registrar entrada
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => eliminarProveedor(prov.id)}
                              aria-label="Eliminar proveedor"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Historial de ingresos recientes */}
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h2 className="h5 fw-bold mb-0">Historial de mercancía ingresada</h2>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => abrirModalIngreso()}
                disabled={proveedores.length === 0}
              >
                <i className="bi bi-plus-lg me-1"></i>
                Registrar ingreso de material
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Proveedor</th>
                    <th>Producto ingresado</th>
                    <th>Factura</th>
                    <th className="text-center">Cantidad</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {ingresos.map((ing) => (
                    <tr key={ing.id}>
                      <td className="fw-semibold">{ing.id}</td>
                      <td>{ing.fecha}</td>
                      <td>{ing.proveedor}</td>
                      <td>
                        {ing.producto}
                        {ing.productoNuevo && (
                          <span className="badge bg-info-subtle text-info-emphasis ms-1">
                            Nuevo producto{ing.codigoProducto ? ` • ${ing.codigoProducto}` : ''}
                          </span>
                        )}
                      </td>
                      <td>{ing.factura || '—'}</td>
                      <td className="text-center">{ing.cantidad} uds.</td>
                      <td>
                        {/* Estado de solo lectura para el empleado */}
                        <span className={`badge ${badgeEstadoIngreso(ing.estado)}`}>
                          {ing.estado || 'Pendiente por autorizar'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal nuevo proveedor */}
      {mostrarModalProveedor && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMostrarModalProveedor(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">Registrar nuevo proveedor</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarModalProveedor(false)}
                ></button>
              </div>

              <form onSubmit={manejarCrearProveedor}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre de la empresa</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Distribuidora Canina Bogotá"
                      value={empresa}
                      onChange={(e) => setEmpresa(e.target.value)}
                      required
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Persona de contacto</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: María Torres"
                        value={contacto}
                        onChange={(e) => setContacto(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">Teléfono</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Ej: 312 555 0199"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Categoría principal</label>
                    <select
                      className="form-select"
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value)}
                    >
                      <option value="Comida">Comida</option>
                      <option value="Accesorios">Accesorios</option>
                      <option value="Juguetes">Juguetes</option>
                      <option value="Salud">Salud</option>
                    </select>
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">
                      Productos que ingresa (separados por coma)
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: Alimento premium, Correas, Platos"
                      value={productosTexto}
                      onChange={(e) => setProductosTexto(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarModalProveedor(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    Guardar proveedor
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal registrar ingreso de material (con selector de proveedor y producto) */}
      {mostrarModalIngreso && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMostrarModalIngreso(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <div>
                  <small className="text-white-50 d-block">Ingreso de mercancía</small>
                  <h5 className="modal-title fw-bold">Registrar ingreso de material</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarModalIngreso(false)}
                ></button>
              </div>

              <form onSubmit={manejarRegistrarIngreso}>
                <div className="modal-body p-4">
                  {/* Código consecutivo del ingreso (solo lectura) */}
                  <div className="alert alert-dark py-2 small mb-3">
                    <i className="bi bi-upc-scan me-1"></i>
                    Código de ingreso: <strong>{siguienteCodigo(ingresos, 'ING')}</strong>
                  </div>

                  {/* Selector de proveedor + su código dinámico */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Proveedor</label>
                    <select
                      className="form-select"
                      value={proveedorSelId}
                      onChange={(e) => {
                        setProveedorSelId(e.target.value);
                        setProductoEntrante('');
                        // Precarga la categoría del nuevo proveedor elegido
                        const prov = proveedores.find((p) => p.id === e.target.value);
                        setFiltroCatIngreso(prov?.categoria || 'Todas');
                      }}
                      required
                    >
                      {proveedores.map((prov) => (
                        <option key={prov.id} value={prov.id}>
                          {prov.empresa}
                        </option>
                      ))}
                    </select>
                    {/* Código del proveedor seleccionado (cambia automáticamente) */}
                    <small className="text-muted">
                      Código proveedor: <strong>{proveedorSelId || '—'}</strong>
                    </small>
                  </div>

                  {/* Pestañas: reabastecer existente / crear nuevo producto */}
                  <ul className="nav nav-tabs mb-3">
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${pestanaIngreso === 'existente' ? 'active' : ''}`}
                        onClick={() => setPestanaIngreso('existente')}
                      >
                        Reabastecer existente
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link ${pestanaIngreso === 'nuevo' ? 'active' : ''}`}
                        onClick={() => setPestanaIngreso('nuevo')}
                      >
                        Nuevo producto (crear referencia)
                      </button>
                    </li>
                  </ul>

                  {pestanaIngreso === 'existente' ? (
                    /* ===== Pestaña A: reabastecer un producto que ya existe ===== */
                    <>
                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <label className="form-label fw-semibold small">Tipo de mascota</label>
                          <select
                            className="form-select"
                            value={filtroMascota}
                            onChange={(e) => {
                              setFiltroMascota(e.target.value);
                              setProductoEntrante('');
                            }}
                          >
                            <option value="Todas">Todas</option>
                            {MASCOTAS_DISPONIBLES.map((m) => (
                              <option key={m.clave} value={m.clave}>
                                {m.nombre}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-6">
                          <label className="form-label fw-semibold small">Categoría</label>
                          <select
                            className="form-select"
                            value={filtroCatIngreso}
                            onChange={(e) => {
                              setFiltroCatIngreso(e.target.value);
                              setProductoEntrante('');
                            }}
                          >
                            <option value="Todas">Todas</option>
                            <option value="Comida">Comida</option>
                            <option value="Accesorios">Accesorios</option>
                            <option value="Juguetes">Juguetes</option>
                            <option value="Salud">Salud</option>
                          </select>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">Producto que ingresa</label>
                        <select
                          className="form-select"
                          value={productoEntrante}
                          onChange={(e) => setProductoEntrante(e.target.value)}
                          required
                        >
                          <option value="">Selecciona un producto</option>
                          {catalogoProductos
                            .filter((p) => {
                              const coincideMascota =
                                filtroMascota === 'Todas' ||
                                (p.mascotas && p.mascotas.includes(filtroMascota));
                              const coincideCat =
                                filtroCatIngreso === 'Todas' ||
                                p.categoria === filtroCatIngreso;
                              return coincideMascota && coincideCat;
                            })
                            .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
                            .map((p) => (
                              <option key={p.id} value={p.nombre}>
                                {p.id} • {p.nombre}
                              </option>
                            ))}
                        </select>
                      </div>
                    </>
                  ) : (
                    /* ===== Pestaña B: crear una referencia de producto nueva ===== */
                    <>
                      {/* Código de producto asignado automáticamente */}
                      <div className="alert alert-info py-2 small mb-3">
                        <i className="bi bi-upc me-1"></i>
                        Código nuevo producto: <strong>{siguienteCodigoProducto()}</strong>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">Nombre del producto</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Ej: Arena aglomerante premium"
                          value={nombreProductoNuevo}
                          onChange={(e) => setNombreProductoNuevo(e.target.value)}
                          required
                        />
                      </div>

                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <label className="form-label fw-semibold small">Tipo de mascota</label>
                          <select
                            className="form-select"
                            value={mascotaProductoNuevo}
                            onChange={(e) => setMascotaProductoNuevo(e.target.value)}
                          >
                            {MASCOTAS_DISPONIBLES.map((m) => (
                              <option key={m.clave} value={m.clave}>
                                {m.nombre}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-6">
                          <label className="form-label fw-semibold small">Categoría</label>
                          <select
                            className="form-select"
                            value={filtroCatIngreso}
                            onChange={(e) => setFiltroCatIngreso(e.target.value)}
                          >
                            <option value="Comida">Comida</option>
                            <option value="Accesorios">Accesorios</option>
                            <option value="Juguetes">Juguetes</option>
                            <option value="Salud">Salud</option>
                          </select>
                        </div>
                      </div>

                      <div className="row g-2 mb-3">
                        <div className="col-12">
                          <label className="form-label fw-semibold small">Precio de venta ($)</label>
                          <input
                            type="number"
                            min="0"
                            className="form-control"
                            placeholder="15000"
                            value={precioProductoNuevo}
                            onChange={(e) => setPrecioProductoNuevo(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold small">Descripción breve</label>
                        <textarea
                          className="form-control"
                          rows="2"
                          placeholder="Breve descripción del producto..."
                          value={descripcionProductoNuevo}
                          onChange={(e) => setDescripcionProductoNuevo(e.target.value)}
                        ></textarea>
                      </div>
                    </>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Cantidad recibida</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      placeholder="Ej: 15"
                      value={cantidadEntrante}
                      onChange={(e) => setCantidadEntrante(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">
                      N° de factura / remisión (opcional)
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: FAC-00123"
                      value={facturaEntrante}
                      onChange={(e) => setFacturaEntrante(e.target.value)}
                    />
                  </div>

                  {/* Aviso según el rol: el admin aprueba al instante; el empleado deja pendiente */}
                  {esAdmin ? (
                    <div className="alert alert-success py-2 small mb-0">
                      <i className="bi bi-check-circle me-1"></i>
                      Como administrador, el ingreso se <strong>aprueba al instante</strong> y
                      el stock se suma de inmediato al inventario.
                    </div>
                  ) : (
                    <div className="alert alert-warning py-2 small mb-0">
                      <i className="bi bi-info-circle me-1"></i>
                      La entrada quedará <strong>pendiente por autorizar</strong>. El stock se
                      sumará solo cuando el administrador la apruebe.
                    </div>
                  )}
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setMostrarModalIngreso(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    Registrar ingreso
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

export default ProveedoresEmpleadoPage;