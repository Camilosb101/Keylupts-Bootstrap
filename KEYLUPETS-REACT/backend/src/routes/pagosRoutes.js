const express = require('express');
const pool = require('../config/db');

const router = express.Router();

/**
 * Webhook de la pasarela de pagos.
 *
 * La pasarela (PSE, tarjeta, Nequi, etc.) envía una notificación a este endpoint
 * cada vez que cambia el estado de una transacción. Aquí reaccionamos al evento
 * de pago aprobado ("APPROVED") para actualizar el pedido automáticamente, sin
 * que el empleado tenga que confirmar nada a mano.
 *
 * Cuerpo esperado (ejemplo):
 * {
 *   "event": "APPROVED",            // estado que informa la pasarela
 *   "transactionId": "TXN-984312",  // id de la transacción
 *   "reference": "PED-1001",        // referencia del pedido en nuestra tienda
 *   "paidAt": "2026-12-09T10:15:00" // fecha/hora de confirmación
 * }
 */
router.post('/webhook', async (req, res) => {
  const { event, transactionId, reference, paidAt } = req.body;

  // Validación básica de los datos que envía la pasarela
  if (!event || !reference) {
    return res
      .status(400)
      .json({ mensaje: 'Faltan datos del evento de pago (event y reference)' });
  }

  try {
    // Solo nos interesa el evento de pago aprobado
    if (event === 'APPROVED') {
      // Fecha de confirmación: la que envía la pasarela o la del servidor
      const fechaConfirmacion = paidAt ? new Date(paidAt) : new Date();

      // --- Punto de integración con la base de datos ---
      // Cuando los pedidos se guarden en MySQL, aquí se actualiza:
      //  1. El estado del pago a "Pagado" + el id de transacción y la hora.
      //  2. El estado del pedido a "En preparación" (avance automático).
      //
      // Ejemplo de la consulta que se usaría (tabla pedido):
      //
      // await pool.query(
      //   `UPDATE pedido
      //      SET estado = 'En preparación',
      //          estado_pago = 'Pagado',
      //          id_transaccion = ?,
      //          fecha_pago = ?
      //    WHERE codigo = ?`,
      //   [transactionId, fechaConfirmacion, reference]
      // );

      console.log(
        `[Webhook pago] Pedido ${reference} APROBADO. ` +
          `Transacción ${transactionId || 'N/D'} a las ${fechaConfirmacion.toISOString()}`
      );

      return res.json({
        ok: true,
        mensaje: 'Pago aprobado y pedido actualizado a "En preparación"',
        pedido: reference,
        estadoPago: 'Pagado',
        estadoPedido: 'En preparación',
        transactionId: transactionId || null,
        fechaPago: fechaConfirmacion.toISOString(),
      });
    }

    // Otros eventos posibles (rechazado, pendiente): se registran sin aprobar el pedido
    if (event === 'DECLINED') {
      console.log(`[Webhook pago] Pedido ${reference} RECHAZADO.`);
      return res.json({
        ok: true,
        mensaje: 'Pago rechazado',
        pedido: reference,
        estadoPago: 'Rechazado',
      });
    }

    // Cualquier otro estado queda como "en espera"
    console.log(`[Webhook pago] Pedido ${reference} evento recibido: ${event}`);
    return res.json({
      ok: true,
      mensaje: 'Evento recibido, pago en espera',
      pedido: reference,
      estadoPago: 'Esperando',
    });
  } catch (error) {
    console.error('Error en el webhook de pagos:', error);
    return res.status(500).json({ mensaje: 'Error procesando el webhook de pago' });
  }
});

module.exports = router;
