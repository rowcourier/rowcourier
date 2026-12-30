// Crea un informe con una tabla y sus totales en informe.pdf.
// Uso: node report.mjs [cantidad de filas]
import { renderPdfTo } from 'rowcourier-pdf';
import { brand } from './brand.mjs';

const customers = [
  'Comercial La Peña',
  'Ferretería El Faro',
  'Papelería Central',
];

// En tu programa, las filas vienen de tu base de datos o de otro sistema
const count = Number(process.argv[2] ?? 60);
const rows = Array.from({ length: count }, (_, index) => ({
  factura: `FV-${String(index + 1).padStart(6, '0')}`,
  fecha: `2026-01-${String((index % 31) + 1).padStart(2, '0')}`,
  cliente: customers[index % customers.length],
  unidades: (index % 9) + 1,
  margen: '12.5',
  pagada: index % 3 > 0,
  valor: `${125000 + index * 8731}.50`,
}));

const report = {
  type: 'report',
  title: 'Ventas de enero',
  subtitle: 'Del 1 al 31 de enero de 2026',
  currency: 'COP',
  // Los nombres (factura, fecha…) son los campos de cada fila
  columns: {
    factura: { header: 'Factura', type: 'string' },
    fecha: { header: 'Fecha', type: 'date' },
    cliente: { header: 'Cliente', type: 'string' },
    unidades: { header: 'Unidades', type: 'integer', total: true },
    margen: { header: 'Margen', type: 'decimal', display: 'percent' },
    pagada: { header: 'Pagada', type: 'boolean', align: 'center' },
    valor: {
      header: 'Valor',
      type: 'decimal',
      display: 'currency',
      total: true,
    },
  },
  rows,
  after: [
    {
      type: 'text',
      text: 'Las facturas sin pagar vencen a los 30 días.',
      style: 'muted',
    },
  ],
};

const result = await renderPdfTo('informe.pdf', report, { brand });
if (result.ok) {
  console.log(`Se creó informe.pdf. Páginas: ${result.pageCount}`);
} else {
  // Por ejemplo: Fila 7, Fecha: se esperaba una fecha que exista
  for (const { location, message } of result.errors) {
    console.error(`${location}: ${message}`);
  }
  process.exitCode = 1;
}
