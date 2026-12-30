# Rowcourier Community

Lee, valida, exporta e importa a MySQL archivos `.xlsx` desde Node.js.

> Es gratuita, también para uso comercial, según su [licencia](LICENSE.md).

- **Validación por columnas:** cada error indica la fila de Excel, la columna y el motivo.
- **Sin sorpresas:** ante un dato ambiguo informa un error, en lugar de adivinar. Los decimales y las fechas no se alteran.
- **Importación a MySQL de todo o nada:** si una fila falla, no se inserta ninguna.
- **Protección ante archivos excesivos o maliciosos,** con límites ajustables.
- **Tipos de TypeScript incluidos,** aunque no hace falta usar TypeScript.

## Requisitos

- Node.js 22 o superior. Funciona con `import` y con `require`.
- Para importar a MySQL: el paquete `mysql2` y una tabla InnoDB. Se prueba con MySQL 5.7 y 8.4, y con MariaDB 10.4 y 11.8.

No necesita Excel, ni depende de Express u otro framework.

## Instalación

En la carpeta de tu proyecto. Si es nueva, ejecuta antes `npm init -y`.

```sh
npm install rowcourier
```

## Primeros pasos

Guarda este código como `inicio.mjs`. Crea un Excel y lo vuelve a leer, ya validado:

```js
import { defineColumns, parseExcel, writeExcelTo } from 'rowcourier';

const columns = defineColumns({
  codigo: { header: 'Código', type: 'string', required: true, unique: true },
  nombre: { header: 'Nombre', type: 'string', required: true, maxLength: 100 },
  precio: { header: 'Precio', type: 'decimal', scale: 2, min: 0 },
});

await writeExcelTo(
  'inicio.xlsx',
  [
    { codigo: '00012', nombre: 'Teclado', precio: '19.90' },
    { codigo: '00013', nombre: 'Monitor', precio: '149.00' },
  ],
  { columns },
);

const result = await parseExcel('inicio.xlsx', { columns });
if (result.ok) {
  console.log(result.rows);
} else {
  for (const { row, header, message } of result.errors) {
    console.log(`Fila ${row}, ${header}: ${message}`);
  }
}
```

Ejecútalo:

```sh
node inicio.mjs
```

Debe mostrar los dos productos. Con eso, la instalación funciona.

<details>
<summary>Solo si tu proyecto usa <code>require</code> en lugar de <code>import</code></summary>

Los archivos `.mjs` no admiten `require`. Guarda este otro código como `inicio.cjs` y ejecuta `node inicio.cjs`:

```js
const { defineColumns, parseExcel, writeExcelTo } = require('rowcourier');

const columns = defineColumns({
  codigo: { header: 'Código', type: 'string', required: true, unique: true },
  nombre: { header: 'Nombre', type: 'string', required: true, maxLength: 100 },
  precio: { header: 'Precio', type: 'decimal', scale: 2, min: 0 },
});

async function main() {
  await writeExcelTo(
    'inicio.xlsx',
    [
      { codigo: '00012', nombre: 'Teclado', precio: '19.90' },
      { codigo: '00013', nombre: 'Monitor', precio: '149.00' },
    ],
    { columns },
  );

  const result = await parseExcel('inicio.xlsx', { columns });
  if (result.ok) {
    console.log(result.rows);
  } else {
    for (const { row, header, message } of result.errors) {
      console.log(`Fila ${row}, ${header}: ${message}`);
    }
  }
}

main().catch(console.error);
```

Los demás ejemplos usan `import`.

</details>

## Ejemplos

Son programas completos. Cópialos a la carpeta de tu proyecto:

| Terminal | Comando |
|---|---|
| PowerShell, Linux o macOS | `cp node_modules/rowcourier/examples/* .` |
| Símbolo del sistema (cmd) | `copy node_modules\rowcourier\examples\* .` |

Todos usan las columnas de [columns.mjs](examples/columns.mjs): `Código`, `Nombre`, `Precio` y `Fecha de alta`. Para usar las tuyas, [adáptalas](#adaptar-las-columnas-a-tu-tabla).

| Comando | Qué hace | Necesita |
|---|---|---|
| `node export.mjs` | [Crea](examples/export.mjs) `productos.xlsx`, con formatos. Reemplaza el que hubiera | |
| `node validate.mjs productos.xlsx` | [Valida](examples/validate.mjs) un archivo y muestra los errores | |
| `node import-mysql.mjs productos.xlsx` | [Importa](examples/import-mysql.mjs) un archivo a MySQL | [Estos pasos](#importar-a-mysql) |
| `node export-query.mjs` | [Exporta](examples/export-query.mjs) a `consulta.xlsx` el resultado de una consulta | [Estos pasos](#importar-a-mysql) |
| `node express-server.mjs` | [Recibe](examples/express-server.mjs) archivos por web y los valida. El comando para enviarle uno está dentro | `npm install express` |

### Generar las columnas desde tu tabla

Si tu tabla ya existe, un comando escribe sus columnas. Necesita los pasos 1 y 3 de [Importar a MySQL](#importar-a-mysql), con el nombre de tu base de datos:

```sh
npx --no rowcourier columns productos
```

Cambia `productos` por tu tabla. El comando crea `columns-productos.mjs`: revisa los títulos y los tipos, y úsalo en lugar de `columns.mjs`. No modifica la tabla ni reemplaza archivos. Los detalles están en la [referencia](docs/api.md#generar-las-columnas-con-un-comando).

### Adaptar las columnas a tu tabla

Puedes definir las columnas que necesites. Por ejemplo, si tu tabla tiene además `cantidad` y `notas`:

**1. Agrégalas en `columns.mjs`,** después de `alta`:

```js
  cantidad: { header: 'Cantidad', type: 'integer', min: 0 },
  notas: { header: 'Notas', type: 'string', maxLength: 500 },
```

A la izquierda va el nombre de la columna en la tabla, y en `header`, el título en el Excel. [Pueden ser distintos](#títulos-distintos-de-los-nombres-de-la-tabla). Para elegir cada tipo, mira [qué usar según la tabla](docs/api.md#qué-tipo-usar-según-la-tabla).

**2. Para exportar,** incluye esos datos en cada producto de `export.mjs`:

```js
  { codigo: '00012', nombre: 'Teclado', precio: '19.90', alta: '2026-01-15', cantidad: 10, notas: 'Oferta' },
```

**3. Para importar,** las columnas deben existir también en la tabla. Rowcourier nunca la modifica. Si usas la de los ejemplos, agrégalas tú:

```sql
ALTER TABLE productos ADD cantidad INT NULL, ADD notas VARCHAR(500) NULL;
```

- Si usas otra tabla, cambia también su nombre en `import-mysql.mjs`, en `table`.
- Todos los títulos de `columns.mjs` deben estar en el Excel, aunque sus celdas estén vacías.
- Puedes omitir una columna de la tabla si admite `NULL` o tiene un valor por defecto, como un `id` autoincremental.

## Exportar una consulta de MySQL

Con el resultado de un `SELECT` puedes crear un Excel, sin límite comercial de registros. El ejemplo completo es [export-query.mjs](examples/export-query.mjs). Usa la tabla y la conexión de [Importar a MySQL](#importar-a-mysql).

Cada campo de `columns` debe llamarse como un dato del `SELECT` o como su alias:

```js
import { createPool } from 'mysql2/promise';
import { defineColumns, writeExcelTo } from 'rowcourier';

// Con dateStrings, las fechas no cambian de día
const pool = createPool({ uri: process.env.MYSQL_URL, dateStrings: true });
const [rows] = await pool.query(
  'SELECT nombre, precio * 2 AS doble FROM productos WHERE precio >= ?',
  [10],
);
await writeExcelTo('consulta.xlsx', rows, {
  columns: defineColumns({
    nombre: { header: 'Nombre', type: 'string' },
    doble: { header: 'Doble del precio', type: 'decimal' },
  }),
});
await pool.end();
```

- **Para no escribir las columnas,** guarda la consulta en un archivo y ejecuta `npx --no rowcourier columns --query ventas.sql`. Crea `columns-ventas.mjs` [sin ejecutar la consulta](docs/api.md#columnas-de-una-consulta).
- No hace falta que las columnas coincidan con las de una tabla: la consulta puede unir varias o calcular datos.
- Los datos del `SELECT` que no estén en `columns` no aparecen en el Excel.
- Pasa los valores con `?`, como en el ejemplo, y no dentro del texto de la consulta.

## Importar a MySQL

Funciona con MySQL y MariaDB. Estos pasos ejecutan el ejemplo completo, después de [copiar los ejemplos](#ejemplos).

**1. Instala `mysql2`:**

```sh
npm install mysql2
```

**2. Crea la base de datos y la tabla.** Rowcourier no las crea ni las modifica. Abre tu programa habitual, como MySQL Workbench, HeidiSQL o phpMyAdmin, y ejecuta:

```sql
CREATE DATABASE rowcourier_prueba CHARACTER SET utf8mb4;
USE rowcourier_prueba;
```

Después, en la misma ventana, ejecuta el contenido de [productos.sql](examples/productos.sql), que crea la tabla `productos`.

**3. Indica la conexión** en la variable `MYSQL_URL`, en la terminal donde ejecutas los ejemplos. Cambia `usuario`, `clave`, el servidor y el puerto por los tuyos. Se pierde al cerrar la ventana.

| Terminal | Comando |
|---|---|
| PowerShell | `$env:MYSQL_URL = 'mysql://usuario:clave@localhost:3306/rowcourier_prueba'` |
| Símbolo del sistema (cmd) | `set "MYSQL_URL=mysql://usuario:clave@localhost:3306/rowcourier_prueba"` |
| Linux o macOS | `export MYSQL_URL='mysql://usuario:clave@localhost:3306/rowcourier_prueba'` |

Si no hay contraseña, escribe `mysql://usuario@localhost:3306/rowcourier_prueba`. Si contiene símbolos, codifícalos: `@` es `%40`, `#` es `%23`, `/` es `%2F` y `%` es `%25`.

**4. Crea un archivo e impórtalo** en esa misma ventana:

```sh
node export.mjs
node import-mysql.mjs productos.xlsx
```

Debe mostrar `Filas insertadas: 3`. Si lo repites, rechaza las tres filas, porque los códigos ya existen.

### En tu código

Este fragmento explica las dos funciones. No es un programa completo: `pool` es tu conexión y `columns`, tus columnas.

```js
import { importToMysql, previewImport } from 'rowcourier/mysql';

const options = { connection: pool, table: 'productos', columns };

const preview = await previewImport('productos.xlsx', options); // No escribe nada
if (preview.ok) {
  const result = await importToMysql('productos.xlsx', options); // Todo o nada
  console.log(`Filas insertadas: ${result.inserted}`);
}
```

La conexión la abres y la cierras tú, y debe tener activo el [modo estricto](#modo-estricto).

### Títulos distintos de los nombres de la tabla

No hace falta que coincidan. En cada columna, la clave es el nombre en la tabla y `header`, el título en el Excel:

```js
const columns = defineColumns({
  cod_prod: { header: 'Código del producto', type: 'string', required: true },
  vlr_unit: { header: 'Precio unitario', type: 'decimal', scale: 2 },
});
```

Así, los datos de "Código del producto" se guardan en `cod_prod`.

### Modo estricto

Sin él, MySQL recorta o cambia datos sin avisar, por lo que Rowcourier se detiene con `STRICT_MODE_REQUIRED`. Actívalo justo después de crear el pool:

```js
const pool = createPool(process.env.MYSQL_URL);
pool.pool.on('connection', (connection) => {
  connection.query(
    "SET SESSION sql_mode = CONCAT(@@sql_mode, ',STRICT_TRANS_TABLES')",
  );
});
```

Solo afecta a las conexiones de ese pool: ni al servidor ni a otras aplicaciones. El ejemplo `import-mysql.mjs` ya lo hace.

También se puede activar para todo el servidor, en su archivo de configuración. Consúltalo antes con quien lo administra, porque puede hacer fallar otras aplicaciones. Para saber si ya está activo, ejecuta `SELECT @@GLOBAL.sql_mode;` y busca `STRICT_TRANS_TABLES` o `STRICT_ALL_TABLES`.

## Qué incluye Community

| Función | Alcance |
|---|---|
| Leer y validar | Una hoja por lectura, sin límite comercial de filas |
| Exportar | Una hoja, con títulos, anchos y formatos de número y fecha |
| Importar a MySQL | Solo inserta registros nuevos, hasta 1.000 por importación |

Si un archivo supera los 1.000 registros, la importación se rechaza completa: nunca se insertan solo los primeros.

**Rowcourier Professional** es la edición de pago: no tiene ese límite, actualiza los registros que ya existen y permite ver el progreso y cancelar.

No admite archivos `.xls`, `.csv` ni protegidos con contraseña, y no calcula fórmulas: usa el último resultado que guardó Excel.

## Problemas frecuentes

**Los códigos pierden los ceros iniciales (`00012` llega como `12`).** Excel los eliminó al escribirlos como número. Da formato de texto a la columna en Excel antes de escribirlos.

**Un precio con muchos decimales da error.** Rowcourier no redondea. Usa la función `REDONDEAR` en Excel o amplía `scale`.

**Un total de Google Sheets llega con menos decimales.** Al descargar como `.xlsx`, Google recorta el resultado de algunas fórmulas a las cifras que muestra. Comprueba esos totales; puede ayudar dar antes a la columna un formato con los decimales que necesitas.

**`"1.234"` da error.** Está guardado como texto y podría ser 1234 o 1,234. Conviértelo en número en Excel.

**"La fórmula no tiene un resultado guardado".** Lo generó un programa que no calcula las fórmulas. Ábrelo y guárdalo en Excel. Si usas LibreOffice, recalcula antes de guardar con Ctrl+Mayús+F9; si no, puede conservar ceros falsos.

**`MYSQL_ERROR` al conectar.** El código entre paréntesis indica la causa:

| Código | Causa |
|---|---|
| `ECONNREFUSED` | MySQL no está en marcha, o el servidor o el puerto no son esos |
| `ER_ACCESS_DENIED_ERROR` | El usuario o la contraseña no son correctos |
| `ER_BAD_DB_ERROR` | La base de datos no existe |

**`STRICT_MODE_REQUIRED`.** Activa el [modo estricto](#modo-estricto) en tu pool. Hacerlo en Workbench u otro programa solo afecta a ese programa.

**`UNSAFE_TABLE_ENGINE`.** La tabla no es InnoDB y no se podría revertir una importación a medias.

**`FILE_TOO_LARGE`.** El archivo supera un [límite de seguridad](docs/api.md#límites-de-seguridad). Auméntalo solo si confías en su origen.

## Más información

- [Referencia de la API](docs/api.md): funciones, opciones y errores.
- [Historial de cambios](CHANGELOG.md).
- [Licencia](LICENSE.md).
