// Crea una cotización completa en cotizacion.pdf.
// Uso: node quotation.mjs
import { renderPdfTo } from 'rowcourier-pdf';
import { brand } from './brand.mjs';

const quotation = {
  type: 'quotation',
  number: 'COT-2026-0148',
  date: '2026-12-30',
  validUntil: '2027-01-29',
  currency: 'COP',
  customer: {
    name: 'Comercial La Peña Ltda.',
    details: ['NIT 800.111.222-3', 'Carrera 45 # 12-30, Bogotá D. C.'],
  },
  // Otros datos, con los nombres que necesites
  info: { Pago: '30 días', Entrega: '5 días hábiles' },
  // El impuesto de los productos que no indican otro
  tax: { label: 'IVA', rate: 19 },
  // Descuento general, antes de los impuestos
  discount: { percent: 5 },
  items: [
    {
      code: '00001',
      description: 'Teclado mecánico en español',
      quantity: 4,
      // Los decimales, mejor como texto: así no pierden precisión
      price: '189900.00',
    },
    {
      code: '00002',
      description: 'Monitor de 27 pulgadas',
      detail: 'Incluye cable HDMI y garantía de 24 meses.',
      quantity: 4,
      price: '849000.00',
      discount: { percent: 10 },
    },
    // Un producto sin impuesto
    {
      code: '00003',
      description: 'Manual técnico impreso',
      quantity: 2,
      price: '45000.00',
      tax: null,
    },
  ],
  // Si tu sistema ya calculó el total, añade expectedTotal: '4500000.00'.
  // Cuando no coincide, recibes un error en lugar de un PDF equivocado
  terms: [
    'Precios en pesos colombianos.',
    'La entrega se cuenta desde la orden de compra.',
  ],
  signatures: [{ name: 'Ana Ejemplo', role: 'Directora comercial' }],
  qr: { content: 'https://example.com/COT-2026-0148', label: 'Ver en línea' },
};

const result = await renderPdfTo('cotizacion.pdf', quotation, { brand });
if (result.ok) {
  console.log(`Se creó cotizacion.pdf. Páginas: ${result.pageCount}`);
} else {
  // Por ejemplo: Productos, línea 2, precio: falta el valor
  for (const { location, message } of result.errors) {
    console.error(`${location}: ${message}`);
  }
  process.exitCode = 1;
}
