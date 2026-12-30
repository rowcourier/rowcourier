// Crea un acta de entrega con tabla, totales y dos firmas en acta.pdf.
// Uso: node handover.mjs
import { renderPdfTo } from 'rowcourier-pdf';
import { brand } from './brand.mjs';

const handover = {
  type: 'custom',
  title: 'Acta de entrega',
  subtitle: 'N.º AE-0031',
  currency: 'COP',
  blocks: [
    {
      type: 'parties',
      parties: [
        { title: 'Entrega', name: brand.name, details: ['Ana Ejemplo'] },
        {
          title: 'Recibe',
          name: 'Comercial La Peña Ltda.',
          details: ['Luis Ejemplo'],
        },
      ],
    },
    { type: 'text', text: 'Equipos entregados', style: 'heading' },
    {
      type: 'table',
      columns: {
        equipo: { header: 'Equipo', type: 'string' },
        serie: { header: 'Serie', type: 'string' },
        valor: {
          header: 'Valor',
          type: 'decimal',
          display: 'currency',
          total: true,
        },
      },
      rows: [
        {
          equipo: 'Portátil de 14 pulgadas',
          serie: 'A-00981',
          valor: '3250000.00',
        },
        {
          equipo: 'Monitor de 27 pulgadas',
          serie: 'B-11204',
          valor: '890000.00',
        },
      ],
    },
    // En un documento propio, los totales los calculas tú
    {
      type: 'totals',
      lines: [
        { label: 'Depósito', value: '500000.00' },
        { label: 'Saldo', value: '3640000.00', strong: true },
      ],
    },
    { type: 'text', text: 'Condiciones', style: 'heading' },
    {
      type: 'list',
      items: [
        'La garantía es de un año.',
        'Los daños por uso indebido no están cubiertos.',
      ],
    },
    {
      type: 'signatures',
      people: [
        { name: 'Ana Ejemplo', role: 'Entrega' },
        { name: 'Luis Ejemplo', role: 'Recibe' },
      ],
    },
  ],
};

const result = await renderPdfTo('acta.pdf', handover, { brand });
if (result.ok) {
  console.log(`Se creó acta.pdf. Páginas: ${result.pageCount}`);
} else {
  for (const { location, message } of result.errors) {
    console.error(`${location}: ${message}`);
  }
  process.exitCode = 1;
}
