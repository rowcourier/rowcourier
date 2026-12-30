// Crea un informe con el resultado de una consulta en ventas.pdf.
// Necesita mysql2 y la variable de entorno MYSQL_URL. Los pasos están en el
// README, en «Informe desde MySQL».
// Uso: node report-mysql.mjs [fecha inicial] [fecha final]
import { renderPdfTo } from 'rowcourier-pdf';
import { createPool } from 'mysql2/promise';
import { brand } from './brand.mjs';

const [from = '2026-01-01', to = '2026-12-31'] = process.argv.slice(2);

// Los valores que cambian van como ?, no dentro del texto: así nadie puede
// alterar la consulta
const sql = `
  SELECT factura, fecha, cliente, valor
  FROM ventas
  WHERE fecha BETWEEN ? AND ?
  ORDER BY fecha, factura`;

const url = process.env.MYSQL_URL;
if (!url) {
  console.error(
    'Falta indicar la conexión en MYSQL_URL. Los pasos están en el README, en «Informe desde MySQL».',
  );
  process.exit(1);
}
// Con dateStrings, las fechas llegan como texto y no cambian de día
const pool = createPool({ uri: url, dateStrings: true });

try {
  const [rows] = await pool.query(sql, [from, to]);
  const result = await renderPdfTo(
    'ventas.pdf',
    {
      type: 'report',
      title: 'Ventas',
      subtitle: `Del ${from} al ${to}`,
      currency: 'COP',
      // Una columna por cada dato del SELECT, con el mismo nombre o alias
      columns: {
        factura: { header: 'Factura', type: 'string' },
        fecha: { header: 'Fecha', type: 'date' },
        cliente: { header: 'Cliente', type: 'string' },
        valor: {
          header: 'Valor',
          type: 'decimal',
          display: 'currency',
          total: true,
        },
      },
      rows,
    },
    { brand },
  );
  if (result.ok) {
    console.log(`Se creó ventas.pdf con ${rows.length} ventas`);
  } else {
    for (const { location, message } of result.errors) {
      console.error(`${location}: ${message}`);
    }
    process.exitCode = 1;
  }
} catch (error) {
  // De MySQL, como ER_NO_SUCH_TABLE, o del PDF, como WRITE_FAILED
  console.error(`${error.code}: ${error.message}`);
  if (error.code === 'ECONNREFUSED') {
    console.error(
      'Ningún servidor MySQL responde en la dirección de MYSQL_URL. Comprueba que esté en marcha, y el puerto.',
    );
  }
  process.exitCode = 1;
} finally {
  await pool.end();
}
