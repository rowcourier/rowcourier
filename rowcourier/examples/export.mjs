// Crea productos.xlsx en la carpeta actual.
// Uso: node export.mjs
import { writeExcelTo } from 'rowcourier';
import { columns } from './columns.mjs';

const products = [
  { codigo: '00012', nombre: 'Teclado', precio: '19.90', alta: '2026-01-15' },
  { codigo: '00013', nombre: 'Monitor', precio: '1149.00', alta: '2026-02-03' },
  { codigo: '00014', nombre: 'Ratón', precio: '9.50', alta: null },
];

await writeExcelTo('productos.xlsx', products, { columns, sheet: 'Productos' });
console.log(`Se creó productos.xlsx con ${products.length} productos`);
