// ============================================================
// CatalogoAdminPage.jsx — Catálogo editable del administrador
// ------------------------------------------------------------
// Pantalla donde el admin administra los productos de la tienda:
// crear, editar (precio, costo, oferta, stock, imagen, categorías,
// especies, visible/destacado) y eliminar.
//
// localStorage (productos): obtenerProductos/guardarProductos. Es la
// MISMA fuente que ve el cliente en la tienda y el empleado en su
// catálogo, así que todo cambio aquí se refleja en los tres roles.
//
// Estados (useState): lista de productos, texto de búsqueda y el
// producto que se está editando en el modal. Las acciones sensibles
// piden el PIN del admin mediante ModalPin.
// siguienteCodigoProducto() asigna el código al crear uno nuevo.
// ============================================================
import { useState } from 'react';
import SidebarAdmin from '../../components/common/SidebarAdmin';
import ModalPin from '../../components/common/ModalPin';
import {
  obtenerProductos,
  guardarProductos,
  siguienteCodigoProducto,
  formatearPrecio,
  MASCOTAS_DISPONIBLES,
  onErrorImagen,
} from '../../data/productosData';
import '../compartido-usuario-empleado-admin/empleado.css';
import '../pantalla-usuario/usuario.css';

// Nombre visible de una mascota a partir de su clave
function nombreMascota(clave) {
  const m = MASCOTAS_DISPONIBLES.find((x) => x.clave === clave);
  return m ? m.nombre : clave;
}

function CatalogoAdminPage() {
  const [productos, setProductos] = useState(() => obtenerProductos());
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [filtroMascota, setFiltroMascota] = useState('Todas');

  // Modal de crear/editar producto
  const [mostrarModal, setMostrarModal] = useState(false);
  const [editando, setEditando] = useState(null);

  // Acción crítica pendiente de confirmar con PIN: { descripcion, ejecutar }
  const [accionCritica, setAccionCritica] = useState(null);
  const pedirConfirmacion = (descripcion, ejecutar) =>
    setAccionCritica({ descripcion, ejecutar });

  // Campos del formulario
  const [nombre, setNombre] = useState('');
  const [mascotasSel, setMascotasSel] = useState([]); // multi-especie
  const [categoria, setCategoria] = useState('Comida');
  const [costoProveedor, setCostoProveedor] = useState('');
  const [precio, setPrecio] = useState('');
  const [precioOferta, setPrecioOferta] = useState('');
  const [stock, setStock] = useState('');
  const [stockMinimo, setStockMinimo] = useState('');
  const [visible, setVisible] = useState(true);
  const [destacado, setDestacado] = useState(false);
  const [imagen, setImagen] = useState('');
  const [descripcionCorta, setDescripcionCorta] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [especificaciones, setEspecificaciones] = useState('');

  const actualizar = (lista) => {
    setProductos(lista);
    guardarProductos(lista);
  };

  const abrirNuevo = () => {
    setEditando(null);
    setNombre('');
    setMascotasSel(['perro']);
    setCategoria('Comida');
    setCostoProveedor('');
    setPrecio('');
    setPrecioOferta('');
    setStock('');
    setStockMinimo('3');
    setVisible(true);
    setDestacado(false);
    setImagen('');
    setDescripcionCorta('');
    setDescripcion('');
    setEspecificaciones('');
    setMostrarModal(true);
  };

  const abrirEditar = (prod) => {
    setEditando(prod);
    setNombre(prod.nombre);
    setMascotasSel(prod.mascotas || []);
    setCategoria(prod.categoria);
    setCostoProveedor(prod.costoProveedor != null ? String(prod.costoProveedor) : '');
    setPrecio(String(prod.precio));
    setPrecioOferta(prod.precioOferta ? String(prod.precioOferta) : '');
    setStock(String(prod.stock));
    setStockMinimo(prod.stockMinimo != null ? String(prod.stockMinimo) : '3');
    setVisible(prod.visible !== false); // por defecto visible
    setDestacado(Boolean(prod.destacado));
    setImagen(prod.imagen || '');
    setDescripcionCorta(prod.descripcion || '');
    setDescripcion(prod.descripcionDetalle || '');
    setEspecificaciones(
      (prod.especificaciones || [])
        .map((e) => `${e.etiqueta}: ${e.valor}`)
        .join('\n')
    );
    setMostrarModal(true);
  };

  // Marca o desmarca una especie en la selección múltiple
  const alternarMascota = (clave) => {
    setMascotasSel((prev) =>
      prev.includes(clave) ? prev.filter((m) => m !== clave) : [...prev, clave]
    );
  };

  // Lee un archivo de imagen y lo guarda como DataURL (base64) en el estado.
  // Límite de 1.5 MB: una imagen muy pesada en Base64 llenaría localStorage
  // y lanzaría QuotaExceededError al guardar el catálogo.
  const subirImagen = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const LIMITE_BYTES = 1.5 * 1024 * 1024;
    if (archivo.size > LIMITE_BYTES) {
      window.alert('La imagen supera 1.5 MB. Usa una más liviana o pega una URL.');
      e.target.value = '';
      return;
    }
    const lector = new FileReader();
    lector.onload = () => setImagen(lector.result);
    lector.readAsDataURL(archivo);
  };

  const parsearEspecificaciones = (texto) =>
    texto
      .split('\n')
      .map((linea) => linea.trim())
      .filter(Boolean)
      .map((linea) => {
        const [etiqueta, ...resto] = linea.split(':');
        return { etiqueta: etiqueta.trim(), valor: resto.join(':').trim() };
      });

  const guardarProducto = (e) => {
    e.preventDefault();
    if (!nombre.trim() || precio === '') return;

    const aplicar = () => {
    const datos = {
      nombre: nombre.trim(),
      categoria,
      mascotas: mascotasSel.length > 0 ? mascotasSel : ['perro'],
      // Conversión numérica blindada: nunca negativos ni NaN
      costoProveedor: Math.max(0, Number(costoProveedor) || 0),
      precio: Math.max(0, Number(precio) || 0),
      precioOferta: Math.max(0, Number(precioOferta) || 0),
      stock: Math.max(0, Number(stock) || 0),
      stockMinimo: Math.max(0, Number(stockMinimo) || 3),
      visible,
      destacado,
      imagen: imagen.trim() || '/img/productos/alimento-perro.jpg',
      descripcion: descripcionCorta.trim() || 'Producto del catálogo KeyluPets.',
      descripcionDetalle: descripcion.trim(),
      especificaciones: parsearEspecificaciones(especificaciones),
      estado: 'aprobado',
    };

    if (editando) {
      actualizar(
        productos.map((p) => (p.id === editando.id ? { ...p, ...datos } : p))
      );
    } else {
      const nuevo = { id: siguienteCodigoProducto(), ...datos };
      actualizar([nuevo, ...productos]);
    }
    setMostrarModal(false);
    };

    // Editar un producto existente (precio/stock) requiere confirmación de admin
    if (editando) {
      pedirConfirmacion(
        `Guardar cambios de "${nombre}" (precio, stock y datos).`,
        aplicar
      );
    } else {
      // Crear un producto nuevo no se considera destructivo: se aplica directo
      aplicar();
    }
  };

  // Eliminar un producto requiere confirmación de administrador por PIN
  const eliminarProducto = (prod) => {
    pedirConfirmacion(
      `Eliminar "${prod.nombre}" (${prod.id}) del catálogo.`,
      () => actualizar(productos.filter((p) => p.id !== prod.id))
    );
  };

  // Elimina desde el modal (el producto en edición), también con PIN
  const eliminarDesdeModal = () => {
    if (!editando) return;
    pedirConfirmacion(
      `Eliminar "${editando.nombre}" (${editando.id}) del catálogo.`,
      () => {
        actualizar(productos.filter((p) => p.id !== editando.id));
        setMostrarModal(false);
      }
    );
  };

  const filtrados = productos.filter((p) => {
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      p.nombre.toLowerCase().includes(texto) ||
      p.id.toLowerCase().includes(texto);
    const coincideCategoria =
      filtroCategoria === 'Todas' || p.categoria === filtroCategoria;
    const coincideMascota =
      filtroMascota === 'Todas' ||
      (p.mascotas && p.mascotas.includes(filtroMascota));
    return coincideTexto && coincideCategoria && coincideMascota;
  });

  return (
    <>
      <SidebarAdmin activa="catalogo" />

      <div className="panel-layout">
        <main className="contenido-panel">
          <div className="encabezado-contenido mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <p className="eyebrow">Administración</p>
              <h1>Catálogo de productos</h1>
              <p className="descripcion mb-0">
                Gestiona el catálogo central que ve el cliente y el empleado.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-dark px-4 py-2 rounded-3"
              onClick={abrirNuevo}
            >
              <i className="bi bi-plus-circle me-2"></i>
              Nuevo producto en catálogo
            </button>
          </div>

          {/* Buscador + filtros */}
          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-dark text-white border-dark">
                  <i className="bi bi-search"></i>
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
            <div className="col-6 col-md-3">
              <select
                className="form-select border-dark"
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
            <div className="col-6 col-md-4">
              <select
                className="form-select border-dark"
                value={filtroMascota}
                onChange={(e) => setFiltroMascota(e.target.value)}
              >
                <option value="Todas">Todas las mascotas</option>
                {MASCOTAS_DISPONIBLES.map((m) => (
                  <option key={m.clave} value={m.clave}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Grilla de tarjetas */}
          {filtrados.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
              <i className="bi bi-search fs-1 text-muted d-block mb-2"></i>
              <h2 className="h5 fw-bold">No hay productos con esos filtros</h2>
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {filtrados.map((prod) => (
                <div className="col" key={prod.id}>
                  <article className="card h-100 border-0 shadow-sm rounded-4 producto-card">
                    <div className="producto-img-top" style={{ cursor: 'default' }}>
                      <img
                        src={encodeURI(prod.imagen)}
                        alt={prod.nombre}
                        onError={onErrorImagen}
                      />
                      {/* Insignias de estado del producto */}
                      <div className="position-absolute top-0 start-0 m-2 d-flex flex-column gap-1">
                        {prod.destacado && (
                          <span className="badge bg-warning text-dark">
                            <i className="bi bi-star-fill me-1"></i>Destacado
                          </span>
                        )}
                        {prod.visible === false && (
                          <span className="badge bg-secondary">Oculto</span>
                        )}
                      </div>
                    </div>

                    <div className="card-body d-flex flex-column justify-content-between p-4">
                      <div>
                        <div className="d-flex flex-wrap gap-1 mb-2">
                          <span className="badge-categoria">{prod.categoria}</span>
                          {(prod.mascotas || []).map((m) => (
                            <span key={m} className="badge bg-light text-dark border">
                              {nombreMascota(m)}
                            </span>
                          ))}
                        </div>
                        <small className="text-muted d-block mb-1">{prod.id}</small>
                        <h2 className="h5 fw-bold mb-2">{prod.nombre}</h2>
                        <p className="text-muted small mb-3">{prod.descripcion}</p>
                      </div>

                      <div className="pt-3 border-top">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <span className="fw-bold fs-4">
                            {prod.precioOferta > 0 ? (
                              <>
                                <span className="text-decoration-line-through text-muted fs-6 me-2">
                                  {formatearPrecio(prod.precio)}
                                </span>
                                {formatearPrecio(prod.precioOferta)}
                              </>
                            ) : (
                              formatearPrecio(prod.precio)
                            )}
                          </span>
                          <span
                            className={`badge ${prod.stock <= (prod.stockMinimo || 3) ? 'bg-danger' : 'bg-success'}`}
                          >
                            Stock: {prod.stock}
                          </span>
                        </div>

                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-sm flex-grow-1"
                            onClick={() => abrirEditar(prod)}
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm flex-grow-1"
                            onClick={() => eliminarProducto(prod)}
                          >
                            <i className="bi bi-trash me-1"></i>
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Modal crear/editar producto */}
      {mostrarModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
          onClick={() => setMostrarModal(false)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 shadow rounded-4">
              <div className="modal-header bg-dark text-white rounded-top-4">
                <h5 className="modal-title fw-bold">
                  {editando
                    ? `Editar producto (${editando.id})`
                    : 'Nuevo producto en catálogo'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={() => setMostrarModal(false)}
                ></button>
              </div>

              <form onSubmit={guardarProducto}>
                <div className="modal-body p-4" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                  {!editando && (
                    <div className="alert alert-dark py-2 small mb-3">
                      <i className="bi bi-upc me-1"></i>
                      Código asignado: <strong>{siguienteCodigoProducto()}</strong>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nombre del producto</label>
                    <input
                      type="text"
                      className="form-control"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>

                  {/* Tipo de mascota: multi-especie con píldoras */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Tipo de mascota</label>
                    <div className="d-flex flex-wrap gap-2">
                      {MASCOTAS_DISPONIBLES.map((m) => (
                        <button
                          key={m.clave}
                          type="button"
                          className={`btn btn-sm rounded-pill ${
                            mascotasSel.includes(m.clave)
                              ? 'btn-dark'
                              : 'btn-outline-dark'
                          }`}
                          onClick={() => alternarMascota(m.clave)}
                        >
                          {m.nombre}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Categoría</label>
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

                  {/* Controles financieros */}
                  <div className="row g-3 mb-3">
                    <div className="col-6 col-md-4">
                      <label className="form-label fw-semibold small">Costo proveedor ($)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={costoProveedor}
                        onChange={(e) => setCostoProveedor(e.target.value)}
                      />
                    </div>
                    <div className="col-6 col-md-4">
                      <label className="form-label fw-semibold small">Precio de venta ($)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={precio}
                        onChange={(e) => setPrecio(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-6 col-md-4">
                      <label className="form-label fw-semibold small">
                        Precio oferta ($ opc.)
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={precioOferta}
                        onChange={(e) => setPrecioOferta(e.target.value)}
                      />
                    </div>
                    <div className="col-6 col-md-6">
                      <label className="form-label fw-semibold small">Stock actual</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                      />
                    </div>
                    <div className="col-6 col-md-6">
                      <label className="form-label fw-semibold small">
                        Alerta de stock mínimo
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={stockMinimo}
                        onChange={(e) => setStockMinimo(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Toggles de visibilidad y merchandising */}
                  <div className="d-flex flex-wrap gap-4 mb-3">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="swVisible"
                        checked={visible}
                        onChange={(e) => setVisible(e.target.checked)}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="swVisible">
                        Visible en el catálogo público
                      </label>
                    </div>
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="swDestacado"
                        checked={destacado}
                        onChange={(e) => setDestacado(e.target.checked)}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="swDestacado">
                        Marcar como destacado
                      </label>
                    </div>
                  </div>

                  {/* Imagen: preview + URL + subir archivo */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Imagen del producto</label>
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={imagen ? encodeURI(imagen) : '/img/productos/alimento-perro.jpg'}
                        alt="Vista previa"
                        onError={onErrorImagen}
                        style={{
                          width: '72px',
                          height: '72px',
                          objectFit: 'cover',
                          borderRadius: '0.5rem',
                          border: '1px solid #e4e6eb',
                        }}
                      />
                      <div className="flex-grow-1">
                        <input
                          type="text"
                          className="form-control mb-2"
                          placeholder="Pega una URL de imagen o /img/productos/..."
                          value={imagen.startsWith('data:') ? '' : imagen}
                          onChange={(e) => setImagen(e.target.value)}
                        />
                        <label className="btn btn-outline-dark btn-sm">
                          <i className="bi bi-upload me-1"></i>
                          Subir imagen
                          <input
                            type="file"
                            accept="image/*"
                            className="d-none"
                            onChange={subirImagen}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Descripción corta (tarjeta)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={descripcionCorta}
                      onChange={(e) => setDescripcionCorta(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Descripción detallada</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={descripcion}
                      onChange={(e) => setDescripcion(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="mb-2">
                    <label className="form-label fw-semibold">
                      Especificaciones (una por línea: etiqueta: valor)
                    </label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder={'Material: Nylon resistente\nIdeal para: Perros adultos'}
                      value={especificaciones}
                      onChange={(e) => setEspecificaciones(e.target.value)}
                    ></textarea>
                  </div>
                </div>

                {/* Pie: eliminar a la izquierda, cancelar/guardar a la derecha */}
                <div className="modal-footer border-0 pt-0 px-4 pb-4 d-flex justify-content-between">
                  <div>
                    {editando && (
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={eliminarDesdeModal}
                      >
                        <i className="bi bi-trash me-1"></i>
                        Eliminar producto
                      </button>
                    )}
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setMostrarModal(false)}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-dark">
                      {editando ? 'Guardar cambios' : 'Crear producto'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación por PIN para acciones críticas */}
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
    </>
  );
}

export default CatalogoAdminPage;
