// Utilidad para generar el PDF de "Informe Diario de Cierre y Cuadre de Caja" de KeyluPets.
// Usa jsPDF para el documento y jspdf-autotable para las tablas.
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Formatea un número como pesos colombianos ($18.500)
function pesos(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(valor || 0));
}

// Indica si un método de pago es efectivo / en tienda
function esEfectivo(metodo) {
  const m = (metodo || '').toLowerCase();
  return m.includes('efectivo') || m.includes('tienda') || m.includes('contraentrega');
}

/**
 * Genera y descarga el informe diario de cierre y cuadre de caja (solo datos de hoy).
 * @param {Object} datos
 *   fecha: 'YYYY-MM-DD'
 *   ventas: pedidos pagados de hoy
 *   totales: { efectivo, digital, ingresos, unidades }
 *   salidasPorCategoria: [{ categoria, nombre, id, cantidad, valor }]
 */
export function generarReporteDiario({
  fecha,
  ventas,
  totales,
  salidasPorCategoria,
  ingresosAutorizados = [],
}) {
  const doc = new jsPDF();
  const anchoPagina = doc.internal.pageSize.getWidth();
  const ahora = new Date().toLocaleString('es-CO');

  // ===== Encabezado =====
  doc.setFillColor(17, 17, 17);
  doc.rect(0, 0, anchoPagina, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('KeyluPets — Informe Diario de Cierre y Cuadre de Caja', 14, 13);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha: ${fecha}`, 14, 20);
  doc.text(`Emitido: ${ahora}  |  Usuario: Empleado`, 14, 25);

  doc.setTextColor(0, 0, 0);
  let y = 38;

  // ===== Sección 1: Cuadre de caja (ingresos del día) =====
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Cuadre de caja (ingresos del día)', 14, y);

  // Egresos automáticos del día: hoy no hay módulo que los registre, por eso $0
  const egresosHoy = 0;
  const totalNeto = totales.ingresos - egresosHoy;

  autoTable(doc, {
    startY: y + 3,
    head: [['Concepto', 'Valor']],
    body: [
      ['Dinero físico a entregar en caja (efectivo / tienda)', pesos(totales.efectivo)],
      ['Recaudo en pasarela en línea (PSE / Tarjetas / Transferencias)', pesos(totales.digital)],
      ['Egresos / Pagos a proveedores de hoy', pesos(egresosHoy)],
      [
        { content: 'Total neto del día', styles: { fontStyle: 'bold' } },
        { content: pesos(totalNeto), styles: { fontStyle: 'bold' } },
      ],
      // Ganancia bruta estimada (si se envía desde reportes del admin)
      ...(totales.ganancia != null
        ? [
            [
              { content: 'Ganancia bruta estimada', styles: { fontStyle: 'bold' } },
              { content: pesos(totales.ganancia), styles: { fontStyle: 'bold' } },
            ],
          ]
        : []),
    ],
    theme: 'grid',
    headStyles: { fillColor: [17, 17, 17] },
    styles: { fontSize: 9 },
    columnStyles: { 1: { halign: 'right' } },
  });
  y = doc.lastAutoTable.finalY + 10;

  // ===== Sección 2: Detalle de transacciones de hoy =====
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Detalle de transacciones de hoy', 14, y);

  const filasVentas = ventas.map((p) => [
    p.id,
    p.fecha,
    p.cliente,
    // Canal: Web si es compra en línea (trae items); Tienda si es pedido manual
    esEfectivo(p.medioPago) ? 'Tienda' : 'Web',
    p.medioPago || 'Pago en tienda',
    p.referenciaPago || '—',
    pesos(p.total),
  ]);

  autoTable(doc, {
    startY: y + 3,
    head: [['Código', 'Hora', 'Cliente', 'Canal', 'Método', 'ID Transacción', 'Monto']],
    body:
      filasVentas.length > 0
        ? filasVentas
        : [
            [
              {
                content: 'No hubo transacciones pagadas hoy.',
                colSpan: 7,
                styles: { halign: 'center' },
              },
            ],
          ],
    theme: 'striped',
    headStyles: { fillColor: [17, 17, 17] },
    styles: { fontSize: 8 },
    columnStyles: { 6: { halign: 'right' } },
  });
  y = doc.lastAutoTable.finalY + 10;

  // ===== Sección 3: Salidas de mercancía / productos vendidos hoy =====
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Salidas de mercancía / productos vendidos hoy', 14, y);

  const filasSalidas =
    salidasPorCategoria.length > 0
      ? salidasPorCategoria.map((s) => [
          s.categoria,
          s.nombre,
          String(s.cantidad),
          pesos(s.valor),
        ])
      : [
          [
            {
              content: 'No hubo salidas de mercancía hoy.',
              colSpan: 4,
              styles: { halign: 'center' },
            },
          ],
        ];

  autoTable(doc, {
    startY: y + 3,
    head: [['Categoría', 'Producto', 'Unidades', 'Valor total']],
    body: filasSalidas,
    theme: 'striped',
    headStyles: { fillColor: [17, 17, 17] },
    styles: { fontSize: 8 },
    columnStyles: { 3: { halign: 'right' } },
  });
  y = doc.lastAutoTable.finalY + 10;

  // ===== Sección 4: Ingresos de proveedores autorizados (si se enviaron) =====
  if (ingresosAutorizados.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Ingresos de proveedores autorizados', 14, y);

    autoTable(doc, {
      startY: y + 3,
      head: [['ID', 'Fecha', 'Proveedor', 'Producto', 'Unidades']],
      body: ingresosAutorizados.map((i) => [
        i.id,
        i.fecha,
        i.proveedor,
        i.producto,
        `+${i.cantidad}`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [17, 17, 17] },
      styles: { fontSize: 8 },
      columnStyles: { 4: { halign: 'center' } },
    });
  }

  // ===== Pie de página: firmas + numeración =====
  const totalPaginas = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPaginas; i++) {
    doc.setPage(i);
    const altoPagina = doc.internal.pageSize.getHeight();

    if (i === totalPaginas) {
      const yFirma = altoPagina - 30;
      doc.setDrawColor(120, 120, 120);
      doc.line(20, yFirma, 90, yFirma);
      doc.line(120, yFirma, 190, yFirma);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Entrega caja (Empleado)', 28, yFirma + 5);
      doc.text('Recibe conforme (Jefe / Administración)', 122, yFirma + 5);
    }

    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `Página ${i} de ${totalPaginas}`,
      anchoPagina - 14,
      altoPagina - 10,
      { align: 'right' }
    );
  }

  doc.save(`KeyluPets_Cierre_${fecha}.pdf`);
}
