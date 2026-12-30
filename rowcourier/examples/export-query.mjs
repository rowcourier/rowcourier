// Ejecuta una consulta y guarda el resultado en consulta.xlsx.
// Necesita mysql2 y la variable de entorno MYSQL_URL. Los pasos están en el
// README, en «Importar a MySQL».
// Uso: node export-query.mjs [precio mínimo]
import { defineColumns, writeExcelTo } from 'rowcourier';
import { createPool } from 'mysql2/promise';

// Escribe aquí tu consulta. Los valores que cambian van como ?, no dentro del
// texto: así nadie puede alterar la consulta
const sql = `
  SELECT codigo, nombre, precio, ROUND(precio * 1.10, 2) AS precio_nuevo, alta
  FROM productos
  WHERE precio >= ?
  ORDER BY codigo`;
const values = [Number(process.argv[2] ?? 0)];

// Una columna por cada dato del SELECT que quieras en el Excel, con el mismo
// nombre o alias, y en el orden en que deben aparecer
const columns = defineColumns({
  codigo: { header: 'Código', type: 'string' },
  nombre: { header: 'Nombre', type: 'string', width: 30 },
  precio: { header: 'Precio', type: 'decimal', numberFormat: '#,##0.00' },
  precio_nuevo: {
    header: 'Precio con aumento',
    type: 'decimal',
    numberFormat: '#,##0.00',
  },
  alta: { header: 'Fecha de alta', type: 'date', format: 'DD/MM/YYYY' },
});

const url = process.env.MYSQL_URL;
if (!url) {
  console.error(
    'Falta indicar la conexión en MYSQL_URL. Los pasos están en el README, en «Importar a MySQL».',
  );
  process.exit(1);
}
// Con dateStrings, las fechas llegan como texto y no cambian de día
const pool = createPool({ uri: url, dateStrings: true });

try {
  const [rows] = await pool.query(sql, values);
  await writeExcelTo('consulta.xlsx', rows, { columns, sheet: 'Consulta' });
  console.log(`Se creó consulta.xlsx con ${rows.length} registros`);
} catch (error) {
  // De MySQL, como ER_NO_SUCH_TABLE, o del Excel, como INVALID_DATA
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
