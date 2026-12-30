// Comprueba un archivo y lo importa a la tabla de productos.sql.
// Necesita mysql2 y la variable de entorno MYSQL_URL. Los pasos están en el
// README, en «Importar a MySQL».
// Uso: node import-mysql.mjs productos.xlsx
import { RowcourierError } from 'rowcourier';
import { importToMysql, previewImport } from 'rowcourier/mysql';
import { createPool } from 'mysql2/promise';
import { columns } from './columns.mjs';

const file = process.argv[2] ?? 'productos.xlsx';
const url = process.env.MYSQL_URL;
if (!url) {
  console.error(`Falta indicar la conexión en MYSQL_URL. En esta misma ventana, escribe:
PowerShell:     $env:MYSQL_URL = 'mysql://usuario:clave@localhost:3306/rowcourier_prueba'
cmd:            set "MYSQL_URL=mysql://usuario:clave@localhost:3306/rowcourier_prueba"
Linux o macOS:  export MYSQL_URL='mysql://usuario:clave@localhost:3306/rowcourier_prueba'`);
  process.exit(1);
}

const pool = createPool(url);
// Sin el modo estricto, MySQL podría cambiar datos sin avisar. Esto lo activa
// solo en las conexiones de este programa, no en el servidor
pool.pool.on('connection', (connection) => {
  connection.query(
    "SET SESSION sql_mode = CONCAT(@@sql_mode, ',STRICT_TRANS_TABLES')",
  );
});
const options = { connection: pool, table: 'productos', columns };

try {
  // Solo lee: aquí una aplicación pediría confirmación al usuario
  const preview = await previewImport(file, options);
  console.log(`Filas válidas: ${preview.rows.length} de ${preview.totalRows}`);

  // importToMysql repite las comprobaciones: los datos pudieron cambiar
  const result = preview.ok ? await importToMysql(file, options) : preview;
  if (result.ok) {
    console.log(`Filas insertadas: ${result.inserted}`);
  } else {
    console.log('No se insertó nada:');
    for (const { row, header, message } of result.errors) {
      console.log(`Fila ${row}, ${header}: ${message}`);
    }
    process.exitCode = 1;
  }
} catch (error) {
  if (!(error instanceof RowcourierError)) throw error;
  console.error(`${error.code}: ${error.message}`);
  if (error.cause?.code === 'ECONNREFUSED') {
    console.error(
      'Ningún servidor MySQL responde en la dirección de MYSQL_URL. Comprueba que esté en marcha, y el puerto.',
    );
  }
  process.exitCode = 1;
} finally {
  await pool.end();
}
