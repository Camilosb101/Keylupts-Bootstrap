// ============================================================
// CarritoPanel.jsx — Carrito de compra y pasarela de pago simulada
// ------------------------------------------------------------
// Panel lateral que usa el cliente (UsuarioCatalogoPage) para revisar
// su carrito, cambiar cantidades y pagar.
//
// Props que recibe del padre:
//   - carrito: lista de productos agregados.
//   - onCambiarCantidad / onEliminar: para editar el carrito.
//   - onRegistrarPedido: avisa al padre que confirme la compra
//     (el padre descuenta stock y guarda el pedido en localStorage).
//
// Estados (useState): controlan las fases del pago (formulario de
// datos, pasarela simulada, procesando y comprobante) y los campos
// de la tarjeta. La pasarela es SIMULADA: genera un TXN de ejemplo,
// no cobra de verdad. Los pagos digitales se confirman automáticamente.
// ============================================================
import { useState } from 'react';
import { formatearPrecio, onErrorImagen } from '../../data/productosData';

function CarritoPanel({
  abierto,
  onCerrar,
  carrito,
  onCambiarCantidad,
  onEliminar,
  onRegistrarPedido,
}) {
  const [mostrarPago, setMostrarPago] = useState(false);
  const [medioPago, setMedioPago] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [titular, setTitular] = useState('');
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [vencimiento, setVencimiento] = useState('');
  const [cvv, setCvv] = useState('');
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null);

  // Control de la pasarela simulada:
  // 'form' = formulario de datos | 'pasarela' = modal de simulación | 'procesando' = cargando
  const [fasePago, setFasePago] = useState('form');
  const [pagoRechazado, setPagoRechazado] = useState(false);



  if (!abierto && !mostrarPago) return null;

  const total = carrito.reduce((acum, item) => acum + item.precio * item.cantidad, 0);

  const abrirPago = () => {
    setPedidoConfirmado(null);
    setFasePago('form');
    setPagoRechazado(false);
    setMostrarPago(true);
  };

  const cerrarTodo = () => {
    setMostrarPago(false);
    setPedidoConfirmado(null);
    setFasePago('form');
    setPagoRechazado(false);
    onCerrar();
  };

  // Al enviar el formulario: si es pago digital, abre la pasarela simulada
  const manejarPago = (e) => {
    e.preventDefault();
    setPagoRechazado(false);
    setFasePago('pasarela');
  };

  // Crea el pedido ya PAGADO y lo registra (se usa tras simular pago exitoso)
  const finalizarPedido = () => {
    const ahora = new Date().toLocaleString('es-CO');
    // Referencia única de transacción: TXN- + 6 dígitos aleatorios
    const referencia = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;

    const nuevoPedido = {
      id: `PED-${Date.now().toString().slice(-4)}`,
      fecha: ahora,
      medioPago,
      correo,
      telefono,
      direccion,
      total,
      // Pago aprobado por la pasarela simulada
      estado: 'Realizado',
      estadoPago: 'Pagado',
      referenciaPago: referencia,
      fechaPago: ahora,
      items: carrito.map((item) => ({
        id: item.id,
        nombre: item.nombre,
        cantidad: item.cantidad,
        precio: item.precio,
      })),
    };

    onRegistrarPedido(nuevoPedido);
    setPedidoConfirmado(nuevoPedido);
    setFasePago('form');

    // Limpiar formulario
    setMedioPago('');
    setCorreo('');
    setTelefono('');
    setDireccion('');
    setTitular('');
    setNumeroTarjeta('');
    setVencimiento('');
    setCvv('');
  };

  // Botón "Simular pago exitoso": muestra carga y luego confirma el pedido.
  // Guarda anti doble-clic: si ya salimos de la pasarela, ignora el clic
  // repetido para no registrar el pedido dos veces (race condition).
  const simularPagoExitoso = () => {
    if (fasePago !== 'pasarela') return;
    setFasePago('procesando');
    setTimeout(() => {
      finalizarPedido();
    }, 1500);
  };

  // Botón "Simular pago rechazado": muestra el error y deja volver al carrito sin perder nada
  const simularPagoRechazado = () => {
    setPagoRechazado(true);
    setFasePago('pasarela');
  };

  return (
    <>
      <div className="usuario-backdrop" onClick={cerrarTodo}></div>

      {/* Panel lateral del carrito */}
      {abierto && !mostrarPago && (
        <aside className="carrito-drawer" aria-label="Carrito de compras">
          <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
            <div>
              <p className="eyebrow mb-0">Mi selección</p>
              <h2 className="h5 fw-bold mb-0">Carrito de compras</h2>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar carrito"
              onClick={onCerrar}
            ></button>
          </div>

          <div className="flex-grow-1 overflow-auto p-4">
            {carrito.length === 0 ? (
              <div className="text-center text-muted py-5">
                <i className="bi bi-cart-x fs-1 d-block mb-2"></i>
                <p className="mb-0">Tu carrito está vacío.</p>
                <small>Agrega productos desde el catálogo para continuar.</small>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {carrito.map((item) => (
                  <div
                    key={item.id}
                    className="d-flex align-items-center gap-3 p-3 border rounded-3 bg-light"
                  >
                    <img
                      src={encodeURI(item.imagen)}
                      alt={item.nombre}
                      className="carrito-item-thumb"
                      onError={onErrorImagen}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-bold small text-truncate">{item.nombre}</div>
                      <small className="text-muted d-block">
                        {formatearPrecio(item.precio)} c/u
                      </small>

                      <div className="d-flex align-items-center gap-2 mt-2">
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm py-0 px-2"
                          onClick={() => onCambiarCantidad(item.id, -1)}
                        >
                          -
                        </button>
                        <span className="fw-semibold small">{item.cantidad}</span>
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm py-0 px-2"
                          onClick={() => onCambiarCantidad(item.id, 1)}
                          disabled={item.cantidad >= item.stock}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-end">
                      <div className="fw-bold small">
                        {formatearPrecio(item.precio * item.cantidad)}
                      </div>
                      <button
                        type="button"
                        className="btn btn-link text-danger btn-sm p-0 mt-2 text-decoration-none"
                        onClick={() => onEliminar(item.id)}
                      >
                        <i className="bi bi-trash"></i> Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 border-top bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-muted">Total a pagar</span>
              <strong className="fs-5">{formatearPrecio(total)}</strong>
            </div>
            <button
              type="button"
              className="btn btn-dark w-100 py-2 fw-bold"
              disabled={carrito.length === 0}
              onClick={abrirPago}
            >
              Continuar al pago
            </button>
          </div>
        </aside>
      )}

      {/* Modal de pasarela de pago simulada */}
      {mostrarPago && (
        <div className="usuario-modal-wrap" role="dialog" aria-modal="true">
          <div className="usuario-modal-card p-4">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <p className="eyebrow mb-0">Pasarela de pago</p>
                <h2 className="h5 fw-bold mb-0">
                  {pedidoConfirmado ? 'Compra confirmada' : 'Completa tu pedido'}
                </h2>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Cerrar pasarela"
                onClick={cerrarTodo}
              ></button>
            </div>

            {pedidoConfirmado ? (
              /* ---------- Confirmación exitosa con comprobante de pago ---------- */
              <div className="text-center py-3">
                <i className="bi bi-check-circle-fill text-success fs-1 d-block mb-2"></i>
                <h3 className="h5 fw-bold">¡Pago aprobado!</h3>
                <p className="text-muted small mb-3">
                  Tu pedido <strong>{pedidoConfirmado.id}</strong> quedó registrado en{' '}
                  <strong>Mis pedidos</strong>.
                </p>

                {/* Comprobante de pago */}
                <div className="text-start small bg-light rounded-3 border p-3 mb-3">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Referencia</span>
                    <strong>{pedidoConfirmado.referenciaPago}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Método</span>
                    <strong>{pedidoConfirmado.medioPago}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Fecha</span>
                    <strong>{pedidoConfirmado.fechaPago}</strong>
                  </div>
                  <div className="d-flex justify-content-between pt-1 border-top">
                    <span className="text-muted">Total pagado</span>
                    <strong>{formatearPrecio(pedidoConfirmado.total)}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-dark w-100"
                  onClick={cerrarTodo}
                >
                  Volver al catálogo
                </button>
              </div>
            ) : fasePago === 'procesando' ? (
              /* ---------- Estado de carga mientras "verifica" con el banco ---------- */
              <div className="text-center py-4">
                <div className="spinner-border text-dark mb-3" role="status">
                  <span className="visually-hidden">Procesando...</span>
                </div>
                <p className="fw-semibold mb-0">Verificando transacción con el banco...</p>
                <small className="text-muted">No cierres esta ventana.</small>
              </div>
            ) : fasePago === 'pasarela' ? (
              /* ---------- Pasarela de pagos simulada (sandbox) ---------- */
              <div>
                <div className="text-center mb-3">
                  <span className="badge bg-dark mb-2">
                    <i className="bi bi-shield-lock me-1"></i>
                    Pasarela de Pagos Segura · Modo Simulación
                  </span>
                </div>

                {/* Si el pago fue rechazado, mostrar alerta roja */}
                {pagoRechazado && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    <i className="bi bi-x-circle me-1"></i>
                    El pago fue <strong>rechazado por el banco</strong>. Puedes intentar
                    de nuevo; tus productos siguen en el carrito.
                  </div>
                )}

                {/* Resumen de la transacción */}
                <div className="bg-light rounded-3 border p-3 mb-3 small">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Método</span>
                    <strong>{medioPago}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Correo</span>
                    <strong>{correo}</strong>
                  </div>
                  <div className="d-flex justify-content-between pt-1 border-top">
                    <span className="text-muted">Total a pagar</span>
                    <strong className="fs-6">{formatearPrecio(total)}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-success w-100 fw-bold mb-2"
                  onClick={simularPagoExitoso}
                >
                  <i className="bi bi-check-circle me-1"></i>
                  Simular pago exitoso
                </button>
                <button
                  type="button"
                  className="btn btn-link text-danger w-100 btn-sm text-decoration-none"
                  onClick={simularPagoRechazado}
                >
                  Simular pago rechazado
                </button>
                <button
                  type="button"
                  className="btn btn-outline-dark w-100 btn-sm mt-2"
                  onClick={() => setFasePago('form')}
                >
                  Volver a los datos
                </button>
              </div>
            ) : (
              <form onSubmit={manejarPago} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label fw-semibold small">Medio de pago</label>
                  <select
                    className="form-select border-dark"
                    value={medioPago}
                    onChange={(e) => setMedioPago(e.target.value)}
                    required
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="Tarjeta débito o crédito">Tarjeta débito o crédito</option>
                    <option value="Transferencia bancaria (PSE)">
                      Transferencia bancaria (PSE)
                    </option>
                    <option value="Billetera digital (Nequi / Daviplata)">
                      Billetera digital (Nequi / Daviplata)
                    </option>
                  </select>
                </div>

                {medioPago === 'Tarjeta débito o crédito' && (
                  <div className="p-3 bg-light border rounded-3 d-flex flex-column gap-2">
                    <div>
                      <label className="form-label small fw-semibold mb-1">
                        Nombre del titular
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Como aparece en la tarjeta"
                        value={titular}
                        onChange={(e) => setTitular(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label small fw-semibold mb-1">
                        Número de tarjeta
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="0000 0000 0000 0000"
                        value={numeroTarjeta}
                        onChange={(e) => setNumeroTarjeta(e.target.value)}
                        required
                      />
                    </div>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">
                          Vencimiento
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="MM/AA"
                          value={vencimiento}
                          onChange={(e) => setVencimiento(e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">CVV</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="123"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="form-label fw-semibold small">
                    Dirección de entrega
                  </label>
                  <input
                    type="text"
                    className="form-control border-dark"
                    placeholder="Ej: Calle 123 # 45 - 67"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label fw-semibold small">
                    Correo de confirmación
                  </label>
                  <input
                    type="email"
                    className="form-control border-dark"
                    placeholder="correo@ejemplo.com"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label fw-semibold small">
                    Teléfono de contacto
                  </label>
                  <input
                    type="tel"
                    className="form-control border-dark"
                    placeholder="Ej: 310 555 1234"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    required
                  />
                </div>

                <div className="d-flex justify-content-between align-items-center p-3 bg-light rounded-3 border">
                  <span className="small text-muted">Total a pagar</span>
                  <strong className="fs-5">{formatearPrecio(total)}</strong>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-dark w-50"
                    onClick={() => setMostrarPago(false)}
                  >
                    Volver al carrito
                  </button>
                  <button type="submit" className="btn btn-dark w-50 fw-bold">
                    Ir a pagar
                  </button>
                </div>

                <p className="text-center text-muted small mb-0">
                  <i className="bi bi-shield-check me-1"></i>
                  Pago simulado (modo pruebas) para el prototipo KeyluPets.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default CarritoPanel;