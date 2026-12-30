// Valida un archivo y muestra sus errores.
// Uso: node validate.mjs productos.xlsx
import { RowcourierError, parseExcel } from 'rowcourier';
import { columns } from './columns.mjs';

const file = process.argv[2] ?? 'productos.xlsx';

try {
  const result = await parseExcel(file, { columns });
  console.log(`Filas válidas: ${result.rows.length} de ${result.totalRows}`);
  for (const { row, header, message } of result.errors) {
    console.log(`Fila ${row}, ${header}: ${message}`);
  }
  if (!result.ok) process.exitCode = 1;
} catch (error) {
  // El archivo no se puede leer, o le falta una columna
  if (!(error instanceof RowcourierError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
