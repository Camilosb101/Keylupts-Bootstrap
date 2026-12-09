import { useState } from 'react';
import SidebarEmpleado from '../../components/common/SidebarEmpleado';
import '../compartido-usuario-empleado-admin/empleado.css';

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
  },
  {
    id: 'ING-03',
    fecha: '2026-12-01',
    proveedor: 'BioVet Salud Animal',
    producto: 'Vitamina para mascota',
    cantidad: 12,
    factura: 'FAC-1201',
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
    if (guardado) return JSON.parse(guardado);
  } catch (error) {
    console.error('Error cargando datos:', error);
  }
  localStorage.setItem(clave, JSON.stringify(valorBase));
  return valorBase;
}

function ProveedoresEmpleadoPage() {
  const [proveedores, setProveedores] = useState(() =>
    cargarLocal(STORAGE_PROV, PROVEEDORES_INICIALES)
  );
  const [ingresos, setIngresos] = useState(() =>
    cargarLocal(STORAGE_ING, INGRESOS_INICIALES)
  );
  const [busqueda, setBusqueda] = useState('');
  const [mostrarModalProveedor, setMostrarModalProveedor] = useState(false);
  const [proveedorIngreso, setProveedorIngreso] = useState(null);

  // Formulario nuevo proveedor
  const [empresa, setEmpresa] = useState('');
  const [contacto, setContacto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [categoria, setCategoria] = useState('Comida');
  const [productosTexto, setProductosTexto] = useState('');

  // Formulario registrar entrada de mercancía
  const [productoEntrante, setProductoEntrante] = useState('');
  const [cantidadEntrante, setCantidadEntrante] = useState('');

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
      id: `PROV-${String(proveedores.length + 1).padStart(2, '0')}`,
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

  const manejarRegistrarIngreso = (e) => {
    e.preventDefault();
    if (!proveedorIngreso || !productoEntrante.trim() || !cantidadEntrante) return;

    const hoy = new Date().toISOString().split('T')[0];
    const nombreProd = productoEntrante.trim();

    const nuevoIngreso = {
      id: `ING-${String(ingresos.length + 1).padStart(2, '0')}`,
      fecha: hoy,
      proveedor: proveedorIngreso.empresa,
      producto: nombreProd,
      cantidad: Number(cantidadEntrante),
    };

    guardarIngresos([nuevoIngreso, ...ingresos]);

    // Actualizar última entrega y añadir el producto si no estaba en su lista
    const actualizados = proveedores.map((prov) => {
      if (prov.id !== proveedorIngreso.id) return prov;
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
    setProductoEntrante('');
    setCantidadEntrante('');
    setProveedorIngreso(null);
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
      <SidebarEmpleado activa="proveedores" />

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

            <button
              type="button"
              className="btn btn-dark px-4 py-2 rounded-3"
              onClick={() => setMostrarModalProveedor(true)}
            >
              <i className="bi bi-truck me-2" aria-hidden={true}></i>
              Nuevo proveedor
            </button>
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
                              onClick={() => {
                                setProveedorIngreso(prov);
                                setProductoEntrante(prov.productosQueIngresa[0] || '');
                              }}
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
            <h2 className="h5 fw-bold mb-3">Historial de mercancía ingresada</h2>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Proveedor</th>
                    <th>Producto ingresado</th>
                    <th className="text-end">Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {ingresos.map((ing) => (
                    <tr key={ing.id}>
                      <td className="fw-semibold">{ing.id}</td>
                      <td>{ing.fecha}</td>
                      <td>{ing.proveedor}</td>
                      <td>{ing.producto}</td>
                      <td className="text-end">
                        <span className="badge bg-success">+{ing.cantidad} uds.</span>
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

      {/* Modal registrar entrada de mercancía */}
      {proveedorIngreso && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setProveedorIngreso(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <div>
                  <small className="text-white-50 d-block">Ingreso de mercancía</small>
                  <h5 className="modal-title fw-bold">{proveedorIngreso.empresa}</h5>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setProveedorIngreso(null)}
                ></button>
              </div>

              <form onSubmit={manejarRegistrarIngreso}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Producto que ingresa</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Nombre del producto"
                      value={productoEntrante}
                      onChange={(e) => setProductoEntrante(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">Cantidad de unidades</label>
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
                </div>

                <div className="modal-footer border-0 pt-0 px-4 pb-4">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setProveedorIngreso(null)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark">
                    Registrar entrada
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