import { useEffect, useState } from 'react';
import { formatearPrecio } from '../../data/productosData';

export default function CarritoPanel({
  abierto,
  onCerrar,
  carrito,
  perfil,
  onCambiarCantidad,
  onEliminar,
  onConfirmarPedido,
  onIrAPerfil,
}) {
  const [paso, setPaso] = useState('carrito');
  const [metodoPago, setMetodoPago] = useState('Transferencia Nequi');
  const [direccion, setDireccion] = useState(perfil?.direccion || '');
  const [telefono, setTelefono] = useState(perfil?.telefono || '');
  const [referenciaNequi, setReferenciaNequi] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (abierto) {
      setDireccion(perfil?.direccion || '');
      setTelefono(perfil?.telefono || '');
      setError('');
    } else {
      setPaso('carrito');
      setReferenciaNequi('');
      setError('');
    }
  }, [abierto, perfil]);

  if (!abierto) return null;

  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const esPagoEnTienda = metodoPago === 'Pago en tienda';

  const handleConfirmar = (e) => {
    e.preventDefault();
    setError('');

    const telLimpio = telefono.replace(/\D/g, '');
    if (telLimpio.length !== 10) {
      setError('Ingresa un número de celular válido de 10 dígitos.');
      return;
    }

    if (!esPagoEnTienda && direccion.trim().length < 6) {
      setError('Ingresa una dirección de entrega completa (mínimo 6 caracteres).');
      return;
    }

    onConfirmarPedido({
      metodoPago,
      direccion: esPagoEnTienda
        ? 'Recogida en tienda KeyluPets'
        : direccion.trim(),
      telefono: telLimpio,
      correo: perfil?.correo || 'usuario@keylupets.com',
      referenciaNequi: esPagoEnTienda ? '' : referenciaNequi.trim(),
      items: carrito.map((item) => ({
        id: item.id,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: item.cantidad,
        imagen: item.imagen,
      })),
      total,
    });

    setPaso('carrito');
    setReferenciaNequi('');
    onCerrar();
  };

  return (
    <>
      <div className="kp-u-backdrop" onClick={onCerrar} aria-hidden="true" />

      <aside
        className="kp-u-drawer kp-u-drawer-cart"
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
      >
        {/* Encabezado */}
        <div className="kp-u-drawer-header">
          <div>
            <p className="kp-u-eyebrow">
              {paso === 'carrito' ? 'Mi selección' : 'Finalizar compra'}
            </p>
            <h2>
              {paso === 'carrito'
                ? `Carrito (${totalItems})`
                : 'Completa tu pedido'}
            </h2>
          </div>

          <button
            type="button"
            className="kp-u-close-circle"
            onClick={onCerrar}
            aria-label="Cerrar carrito"
          >
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        {/* Paso 1: Lista de productos con foto */}
        {paso === 'carrito' && (
          <>
            <div className="kp-u-drawer-body">
              {carrito.length === 0 ? (
                <div className="kp-u-empty-state">
                  <i className="bi bi-cart-x" aria-hidden="true"></i>
                  <h3>Tu carrito está vacío</h3>
                  <p>Agrega productos del catálogo para verlos aquí con su foto.</p>
                </div>
              ) : (
                carrito.map((item) => (
                  <div key={item.id} className="kp-u-cart-item">
                    <div className="kp-u-cart-thumb">
                      <img src={item.imagen} alt={item.nombre} />
                    </div>

                    <div className="kp-u-cart-info">
                      <h4>{item.nombre}</h4>
                      <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
                        {formatearPrecio(item.precio)} c/u · Stock: {item.stock}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          marginTop: '0.35rem',
                        }}
                      >
                        <div className="kp-u-qty-controls">
                          <button
                            type="button"
                            onClick={() => onCambiarCantidad(item.id, -1)}
                            aria-label={`Restar unidad de ${item.nombre}`}
                          >
                            −
                          </button>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                            {item.cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => onCambiarCantidad(item.id, 1)}
                            disabled={item.cantidad >= item.stock}
                            aria-label={`Sumar unidad de ${item.nombre}`}
                          >
                            +
                          </button>
                        </div>

                        <strong style={{ color: '#ff6b00', fontSize: '0.96rem' }}>
                          {formatearPrecio(item.precio * item.cantidad)}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="kp-u-icon-trash"
                      onClick={() => onEliminar(item.id)}
                      aria-label={`Eliminar ${item.nombre}`}
                      title="Quitar del carrito"
                    >
                      <i className="bi bi-trash3" aria-hidden="true"></i>
                    </button>
                  </div>
                ))
              )}
            </div>

            {carrito.length > 0 && (
              <div className="kp-u-drawer-footer">
                <div className="kp-u-cart-summary">
                  <span style={{ fontWeight: 600, color: '#475569' }}>
                    Total ({totalItems} {totalItems === 1 ? 'unidad' : 'unidades'})
                  </span>
                  <strong style={{ fontSize: '1.35rem', color: '#1e293b' }}>
                    {formatearPrecio(total)}
                  </strong>
                </div>

                <button
                  type="button"
                  className="kp-u-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setPaso('pago')}
                >
                  Continuar al pago
                  <i className="bi bi-arrow-right" aria-hidden="true"></i>
                </button>
              </div>
            )}
          </>
        )}

        {/* Paso 2: Formulario de pago (Solo Nequi o Tienda, sin campo de correo) */}
        {paso === 'pago' && (
          <form
            onSubmit={handleConfirmar}
            style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
          >
            <div className="kp-u-drawer-body">
              {error && <div className="kp-u-error-msg">{error}</div>}

              {/* Confirmación automática usando el correo de la cuenta */}
              <div className="kp-u-info-banner">
                <i
                  className="bi bi-envelope-check"
                  style={{ color: '#ff6b00', marginRight: '6px' }}
                  aria-hidden="true"
                ></i>
                Confirmación automática a tu cuenta:{' '}
                <strong>{perfil?.correo || 'usuario@keylupets.com'}</strong>.{' '}
                <button
                  type="button"
                  onClick={() => {
                    onCerrar();
                    onIrAPerfil();
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#ff6b00',
                    fontWeight: 700,
                    padding: 0,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Editar en Mi perfil
                </button>
              </div>

              <div className="kp-u-field">
                <label htmlFor="kp-medio-pago">Medio de pago</label>
                <select
                  id="kp-medio-pago"
                  value={metodoPago}
                  onChange={(e) => {
                    setMetodoPago(e.target.value);
                    setError('');
                  }}
                >
                  <option value="Transferencia Nequi">Transferencia Nequi</option>
                  <option value="Pago en tienda">Pago en tienda (recoger en local)</option>
                </select>
              </div>

              {!esPagoEnTienda ? (
                <>
                  <div className="kp-u-payment-box kp-u-nequi-box">
                    <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
                      <i className="bi bi-phone" aria-hidden="true"></i> Datos para transferir por Nequi
                    </strong>
                    Número Nequi: <strong>310 555 0192</strong> (KeyluPets Tienda)
                    <br />
                    Envía el valor exacto de <strong>{formatearPrecio(total)}</strong> y conserva tu comprobante.
                  </div>

                  <div className="kp-u-field">
                    <label htmlFor="kp-direccion">Dirección de entrega</label>
                    <input
                      id="kp-direccion"
                      type="text"
                      placeholder="Ej: Calle 145 # 91-20, Apto 302"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      required
                    />
                  </div>

                  <div className="kp-u-field">
                    <label htmlFor="kp-ref-nequi">
                      Referencia de transferencia Nequi (opcional)
                    </label>
                    <input
                      id="kp-ref-nequi"
                      type="text"
                      placeholder="Ej: M12345678"
                      value={referenciaNequi}
                      onChange={(e) => setReferenciaNequi(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <div className="kp-u-payment-box kp-u-store-box">
                  <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
                    <i className="bi bi-shop" aria-hidden="true"></i> Recogida y pago en tienda
                  </strong>
                  No necesitas ingresar dirección de domicilio. Tu pedido quedará reservado
                  para pagar en efectivo o Nequi al momento de recogerlo en nuestra tienda.
                </div>
              )}

              <div className="kp-u-field">
                <label htmlFor="kp-telefono">Celular de contacto (10 dígitos)</label>
                <input
                  id="kp-telefono"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Ej: 3001234567"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  required
                />
              </div>

              {/* Resumen visual mini de los productos */}
              <div
                style={{
                  borderTop: '1px solid #f1e7df',
                  paddingTop: '0.85rem',
                  marginTop: '0.5rem',
                }}
              >
                <p
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#64748b',
                    margin: '0 0 0.6rem',
                  }}
                >
                  Resumen de productos ({totalItems})
                </p>
                {carrito.map((item) => (
                  <div
                    key={`resumen-${item.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      marginBottom: '0.5rem',
                      fontSize: '0.86rem',
                    }}
                  >
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      style={{
                        width: '36px',
                        height: '36px',
                        objectFit: 'contain',
                        background: '#faf7f4',
                        borderRadius: '8px',
                        padding: '2px',
                        border: '1px solid #f1e7df',
                      }}
                    />
                    <span style={{ flex: 1, color: '#334155' }}>
                      {item.cantidad}x {item.nombre}
                    </span>
                    <strong>{formatearPrecio(item.precio * item.cantidad)}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="kp-u-drawer-footer">
              <div className="kp-u-cart-summary">
                <span style={{ fontWeight: 600, color: '#475569' }}>Total a pagar</span>
                <strong style={{ fontSize: '1.35rem', color: '#ff6b00' }}>
                  {formatearPrecio(total)}
                </strong>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem' }}>
                <button
                  type="button"
                  className="kp-u-btn-secondary"
                  onClick={() => setPaso('carrito')}
                >
                  Volver
                </button>
                <button
                  type="submit"
                  className="kp-u-btn-primary"
                  style={{ flex: 1 }}
                >
                  {esPagoEnTienda ? 'Reservar en tienda' : 'Confirmar pago Nequi'}
                </button>
              </div>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}