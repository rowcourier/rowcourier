# API de Rowcourier Community

| Función | Se importa de | Para qué sirve |
|---|---|---|
| [`readExcel`](#leer-un-archivo) | `rowcourier` | Leer una hoja sin convertirla |
| [`parseExcel`](#leer-y-validar) | `rowcourier` | Leer, validar y convertir |
| [`previewImport`](#vista-previa-de-una-importación) | `rowcourier/mysql` | Ver qué se importaría, sin escribir |
| [`importToMysql`](#importar-a-mysql) | `rowcourier/mysql` | Insertar en MySQL, todo o nada |
| [`writeExcel`, `writeExcelTo`](#exportar-datos) | `rowcourier` | Crear un Excel |
| [`defineColumns`](#definir-columnas) | `rowcourier` | Definir las columnas |
| [`RowcourierError`](#errores) | `rowcourier` | Reconocer los errores |

## Leer un archivo

`readExcel` devuelve los datos de una hoja sin validarlos ni convertirlos.

```ts
import { readExcel } from 'rowcourier';

const { sheet, headers, rows, uncachedFormulas } = await readExcel('productos.xlsx');

for (const { row, values } of rows) {
  console.log(row, values['Código'], values['Precio']);
}
```

El origen puede ser una ruta, un `Buffer` o un stream binario. Si la ruta viene de un usuario, comprueba antes que pueda acceder a ella.

### Opciones

| Opción | Función | Por defecto |
|---|---|---|
| `sheet` | Nombre exacto de la hoja | La primera visible |
| `headerRow` | Fila de los títulos. Lo que haya encima se ignora | `1` |
| `limits` | [Límites de seguridad](#límites-de-seguridad) | Los de la tabla |

### Resultado

| Propiedad | Contenido |
|---|---|
| `sheet` | Nombre de la hoja leída |
| `headers` | Títulos, sin espacios exteriores |
| `rows` | Filas con datos. `row` es el número que se ve en Excel y `values`, los valores por título |
| `uncachedFormulas` | Celdas, como `C5`, cuya fórmula no tiene un resultado guardado |

### Qué valor produce cada celda

| Celda | Valor |
|---|---|
| Vacía | `null` |
| Texto, número o verdadero/falso | `string`, `number` o `boolean` |
| Fecha | Texto, como `'2026-12-28'` o `'2026-12-28 15:30:00'` |
| Hora o duración | Texto, como `'08:15:00'` o `'36:00:00'` |
| Fórmula | Su último resultado guardado |
| Error de Excel | Texto, como `'#N/A'` |
| Combinada | El valor queda en la primera celda; las demás son `null` |

Rowcourier no calcula fórmulas. Algunos programas las guardan sin resultado, o con un `0` provisional que Excel debe recalcular al abrir el archivo: esas celdas valen `null` y aparecen en `uncachedFormulas`. Se corrige abriendo y guardando el archivo en Excel.

### Títulos

- Sin títulos en `headerRow`, o con datos en una columna sin título, lanza `MISSING_HEADER`. Así ningún dato se pierde sin aviso. Los espacios sueltos no cuentan como datos.
- Dos títulos iguales, sin contar mayúsculas ni espacios exteriores, lanzan `DUPLICATE_HEADER`.

## Leer y validar

`parseExcel` lee una hoja, la valida y convierte cada fila según tus [columnas](#definir-columnas).

```ts
import { defineColumns, parseExcel } from 'rowcourier';

const columns = defineColumns({
  codigo: { header: 'Código', type: 'string', required: true, unique: true },
  precio: { header: 'Precio', type: 'decimal', scale: 2, min: 0 },
});

const result = await parseExcel('productos.xlsx', { columns });
if (!result.ok) {
  for (const { row, header, message } of result.errors) {
    console.log(`Fila ${row}, ${header}: ${message}`);
  }
}
```

Admite los mismos orígenes y [opciones](#opciones) que `readExcel`, además de:

| Opción | Función | Por defecto |
|---|---|---|
| `columns` | Columnas que se leen. Obligatoria | |
| `maxErrors` | Errores que se detallan como máximo | `1000` |

| Resultado | Contenido |
|---|---|
| `ok` | `true` si no hubo ningún error |
| `sheet` | Nombre de la hoja leída |
| `rows` | Filas válidas, ya convertidas. Las que tienen algún error no aparecen |
| `totalRows` | Filas con datos, válidas o no |
| `ignoredHeaders` | Títulos del archivo que no están en `columns` |
| `errorCount` | Total de errores, aunque no se detallen todos |
| `errors` | [Problemas en los datos](#problemas-en-los-datos), con todos los de cada fila |

Si falta un título definido en `columns`, lanza `MISSING_HEADER`. El orden de las columnas no importa.

### Qué se acepta

Ante un valor ambiguo se informa un error, en lugar de adivinar.

| Tipo | Valores |
|---|---|
| Todos | Se quitan los espacios exteriores. Una celda vacía es `null` |
| `string` | Textos y números. Un número con más cifras de las que se conservan con exactitud es un error |
| `integer` | Enteros exactos, también como texto. Para identificadores muy largos, usa `string` |
| `number`, `decimal` | Números o textos como `"1234.50"`. No se aceptan `"1.234,50"`, `"$5"` ni `"1.234"`, que podría ser 1234 o 1,234 |
| `boolean` | Los de Excel, `1` y `0`, `sí` y `no`, `true` y `false`, `verdadero` y `falso` |
| `date` | Fechas de Excel, `YYYY-MM-DD` o el formato de la columna, desde el año 1000. Con hora es un error |
| `datetime` | Lo mismo, con hora. Una fecha de Excel sin hora es medianoche |

- Los ceros iniciales que Excel ya eliminó, como en `00012`, no se pueden recuperar: la columna debe tener formato de texto en Excel.
- Los `decimal` con más decimales que `scale` son un error: nunca se redondean.
- Los números de Excel se leen con 15 cifras, su precisión. Así, `59.699999999999996`, el resultado de `19,9 × 3`, es `59.7`.
- Los errores de Excel, como `#N/A`, y las fórmulas sin resultado guardado se informan como `INVALID_TYPE`.
- `unique` distingue mayúsculas y tildes, aunque la tabla de MySQL no lo haga. La primera aparición no se marca.

## Vista previa de una importación

`previewImport` valida el archivo como `parseExcel` y lo compara con una tabla de MySQL. Solo hace lecturas: no cambia la tabla.

```ts
import { createPool } from 'mysql2/promise';
import { previewImport } from 'rowcourier/mysql';

const pool = createPool({ host, user, password, database });

const preview = await previewImport('productos.xlsx', {
  connection: pool,
  table: 'productos',
  columns,
});
```

Funciona con MySQL y MariaDB. `mysql2` no se instala con Rowcourier: añádelo a tu proyecto. Las demás funciones no lo necesitan.

Admite las [opciones de `parseExcel`](#leer-y-validar), además de:

| Opción | Función |
|---|---|
| `connection` | Pool o conexión de `mysql2/promise`. La creas y la cierras tú |
| `table` | Tabla de la base de datos seleccionada en la conexión, sin el nombre de la base |

El resultado es el de `parseExcel`. Los valores de las columnas `unique` que ya están en la tabla se añaden a `errors` como `DUPLICATE_IN_TABLE`.

### Cuándo se detiene

| Situación | Código |
|---|---|
| Más de 1.000 registros, válidos o no | `ROW_LIMIT_EXCEEDED` |
| La tabla no existe | `TABLE_NOT_FOUND` |
| Un campo de `columns` no existe en la tabla | `COLUMN_NOT_FOUND` |
| La tabla no admite transacciones o es una vista | `UNSAFE_TABLE_ENGINE` |
| MySQL no está en modo estricto | `STRICT_MODE_REQUIRED` |
| Falta en `columns` una columna que la tabla exige, o se incluye una calculada | `INVALID_OPTIONS` |

Una columna exigida por la tabla puede faltar en `columns` si la completa un trigger `BEFORE INSERT`. Para que Rowcourier lo vea, el usuario de MySQL necesita el permiso `TRIGGER`.

### Qué no garantiza

- Otro proceso puede insertar un valor repetido después de la vista previa.
- Solo se buscan duplicados en las columnas `unique`, no en otras claves de la tabla.
- MySQL compara con las reglas de cada columna. `abc` y `ABC` pueden coincidir con un valor de la tabla, aunque `unique` los distinga dentro del archivo.
- No se comparan la longitud, el rango ni las claves foráneas con los de la tabla. Defínelos con `maxLength`, `min` y `max`, y usa `required` en las columnas `NOT NULL`. Si no, se descubren al importar.

### Valores que MySQL cambiaría

MySQL modifica algunos valores sin avisar, incluso en modo estricto. Rowcourier los informa como error, tanto en la vista previa como al importar:

- Más decimales de los que guarda la columna, como `1.555` en `DECIMAL(8,2)` o `1.5` en `INT`.
- Una fecha con hora en una columna `DATE`, o cualquier fecha en una `TIME`.
- Un número que no es una de las opciones de una columna `ENUM` o `SET`.
- `0` en una columna `AUTO_INCREMENT` y un año sin cuatro cifras en una `YEAR`.

En las columnas `FLOAT` y `DOUBLE`, MySQL guarda valores aproximados. Para importes, usa `DECIMAL`.

## Importar a MySQL

`importToMysql` inserta las filas en una transacción: todas o ninguna. Hace antes las mismas comprobaciones que `previewImport`.

```ts
import { importToMysql } from 'rowcourier/mysql';

const result = await importToMysql('productos.xlsx', {
  connection: pool,
  table: 'productos',
  columns,
});
if (result.ok) console.log(`Filas insertadas: ${result.inserted}`);
else console.log(result.errors);
```

Admite las mismas opciones que [`previewImport`](#vista-previa-de-una-importación), y `transaction`. El resultado es el mismo, con `inserted`: si `ok` es `false`, vale `0` y la tabla no ha cambiado.

Si MySQL rechaza algún dato al insertar, se revierte todo y se informa la fila, con un error por fila como máximo. Si el rechazo no corresponde a una de tus columnas, como el de un trigger o una regla `CHECK` de la tabla, lanza `MYSQL_ERROR` con el número de fila.

### Usar tu propia transacción

Si la conexión ya tiene una transacción abierta, lanza `TRANSACTION_OPEN`, porque empezar otra confirmaría la tuya. Para incluir la importación en ella, usa `transaction: 'external'`:

```ts
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();
  const result = await importToMysql(archivo, {
    connection,
    table: 'productos',
    columns,
    transaction: 'external',
  });
  if (result.ok) await connection.commit();
  else await connection.rollback();
} catch (error) {
  await connection.rollback();
  throw error;
} finally {
  connection.release();
}
```

Confirmar o revertir te corresponde a ti. Si hay errores en los datos, Rowcourier deshace solo sus inserciones. Si lanza un error, revierte la transacción completa.

### Qué debes tener en cuenta

- **`COMMIT_UNKNOWN`:** la conexión se cortó al confirmar. Comprueba la tabla antes de repetir la importación.
- **Importaciones simultáneas:** MySQL puede cancelar una para resolver un bloqueo. Lanza `MYSQL_ERROR`, no inserta nada y se puede repetir.
- **Repetir un archivo:** sin una clave única en la tabla, importarlo dos veces duplica los datos.
- **Triggers:** se ejecutan al insertar. Lo que escriban en tablas sin transacciones, como MyISAM, no se puede revertir.
- **`AUTO_INCREMENT`:** una importación revertida puede dejar huecos en la numeración.

## Exportar datos

`writeExcel` devuelve un `Buffer`. `writeExcelTo` escribe por partes en un archivo o un stream, sin cargarlo todo en memoria.

```ts
import { defineColumns, writeExcel, writeExcelTo } from 'rowcourier';

const columns = defineColumns({
  codigo: { header: 'Código', type: 'string', width: 15 },
  precio: { header: 'Precio', type: 'decimal', scale: 2, numberFormat: '#,##0.00' },
  alta: { header: 'Alta', type: 'date', format: 'DD/MM/YYYY' },
});
const productos = [{ codigo: '00012', precio: '19.90', alta: '2026-12-28' }];

const buffer = await writeExcel(productos, { columns, sheet: 'Productos' });
await writeExcelTo('productos.xlsx', productos, { columns });
```

- **Registros:** un arreglo, un generador o un stream de objetos. Los campos que no están en `columns` se ignoran.
- **Hoja:** `sheet` admite hasta 31 caracteres. Por defecto, `Hoja1`. Los títulos van en negrita y quedan fijos.
- **Ruta de destino:** el archivo aparece al completarse y reemplaza al anterior. Si algo falla, el anterior se conserva.
- **Stream de destino:** se cierra al terminar y se destruye si hay un error. En una descarga web, usa `writeExcel` si necesitas responder con un mensaje de error.

### Valores admitidos

| Tipo | Valores |
|---|---|
| `string` | Texto de hasta 32.767 caracteres |
| `integer` | Número entero o `bigint` |
| `number` | Número |
| `decimal` | Número o texto, como `'19.90'` |
| `boolean` | `true`, `false`, `1` o `0` |
| `date` | Texto, como `'2026-12-28'`, desde 1900 |
| `datetime` | Texto, como `'2026-12-28 15:30:00'`, desde 1900 |

- `null`, `undefined` y el texto vacío dejan la celda vacía. `null` y `undefined` son un error si la columna es `required`.
- Un texto que empieza por `=` se guarda como texto, nunca como fórmula.
- Los `integer` y los `decimal` en texto con más de 15 cifras se guardan como texto, porque Excel perdería las últimas.
- `mysql2` devuelve las fechas como `Date`. Para exportarlas, conecta con `dateStrings: true`. El ejemplo `export-query.mjs` exporta una consulta completa.
- Un valor incorrecto lanza `INVALID_DATA`, con el número de registro y el campo. `maxLength`, `min`, `max`, `unique` y la cantidad de decimales no se comprueban al exportar.

## Definir columnas

La clave es el campo del objeto y de MySQL. `header` es el título en Excel.

```ts
import { defineColumns, type RowOf } from 'rowcourier';

const columns = defineColumns({
  codigo: { header: 'Código', type: 'string', required: true, maxLength: 20, unique: true },
  precio: { header: 'Precio', type: 'decimal', scale: 2, min: 0 },
  alta: { header: 'Fecha de alta', type: 'date', format: 'DD/MM/YYYY' },
});

type Producto = RowOf<typeof columns>;
// { codigo: string; precio: string | null; alta: string | null }
```

En JavaScript se usa igual, sin la línea `type`. `defineColumns` comprueba las definiciones y lanza `INVALID_OPTIONS` si hay un error, por ejemplo una opción mal escrita.

### Tipos

| Tipo | Resultado | Opciones propias |
|---|---|---|
| `string` | `string` | `maxLength` |
| `integer`, `number` | `number` | `min`, `max`, `numberFormat` |
| `decimal` | `string`, como `'19.90'` | `min`, `max`, `scale`, `numberFormat` |
| `boolean` | `boolean` | |
| `date` | `string`, como `'2026-12-28'` | `format` |
| `datetime` | `string`, como `'2026-12-28 15:30:00'` | `format` |

Los decimales y las fechas son texto para no añadir errores de redondeo ni cambios de día por zona horaria.

### Qué tipo usar según la tabla

`SHOW COLUMNS FROM productos;` muestra las columnas de tu tabla. También puedes [generarlas con un comando](#generar-las-columnas-con-un-comando).

| En MySQL | En `defineColumns` |
|---|---|
| `VARCHAR(100)`, `CHAR(100)` | `type: 'string', maxLength: 100` |
| `TEXT`, `ENUM` | `type: 'string'` |
| `INT`, `SMALLINT` y otros enteros | `type: 'integer'` |
| `DECIMAL(10, 2)` | `type: 'decimal', scale: 2` |
| `FLOAT`, `DOUBLE` | `type: 'number'` |
| `TINYINT(1)` | `type: 'boolean'`, si guarda sí o no |
| `DATE` | `type: 'date'` |
| `DATETIME`, `TIMESTAMP` | `type: 'datetime'` |

- Agrega `required: true` si la columna es `NOT NULL`, y `unique: true` si tiene una clave única propia.
- Deja fuera las que completa MySQL, como un `id` autoincremental.
- Al exportar una consulta, los resultados de `SUM` y `AVG` sobre enteros o decimales son `decimal`, y los de `COUNT`, `integer`.

### Generar las columnas con un comando

Un comando escribe por ti las columnas de una tabla o de una consulta. Necesita `mysql2` y la conexión en la variable de entorno `MYSQL_URL`:

```sh
npx --no rowcourier columns productos
```

Crea `columns-productos.mjs` en la carpeta actual. Para elegir otro archivo, agrégalo al final: `npx --no rowcourier columns productos src/columnas.ts`. Admite `.mjs`, `.js`, `.mts` y `.ts`, y siempre usa `import`.

- **De la tabla, solo lee la estructura:** ni los registros, ni modifica la tabla. También sirve con una vista.
- **No reemplaza archivos.** El que crea es tuyo: cámbialo como quieras.
- **`--no` evita que `npx` descargue nada** si el paquete no está instalado en el proyecto.

Revisa el resultado antes de usarlo:

| En el archivo | Qué significa |
|---|---|
| `header` | El comentario de la columna en MySQL, si es breve. Si no, su nombre: `fecha_alta` pasa a ser `Fecha alta`, sin las tildes que falten |
| `boolean` | La columna es `TINYINT(1)`. Si guarda otros números, cámbialo por `integer` |
| `required: true` | La columna es `NOT NULL`. Quítalo para exportar si guarda textos vacíos, porque se rechazarían como celdas vacías |
| Línea que empieza por `//` | Una columna que completa o calcula MySQL, o de un tipo que no se admite, como `BLOB`, `JSON` o `BIT` |

Dos tipos necesitan atención al exportar:

- **`DATETIME(3)` y otras fechas con fracciones de segundo:** conviértelas en la consulta, con `CAST(columna AS DATETIME) AS columna`.
- **`BIGINT` con más de 15 cifras:** usa `type: 'decimal'` y agrega `supportBigNumbers: true` a la conexión. Con `integer`, los valores que no son exactos se rechazan.

#### Columnas de una consulta

Guarda la consulta en un archivo, por ejemplo `ventas.sql`, y ejecuta:

```sh
npx --no rowcourier columns --query ventas.sql
```

Crea `columns-ventas.mjs`, con las columnas del `SELECT` en su orden. Sirve para exportar, así que no incluye `required`, `unique` ni `maxLength`.

- **No ejecuta la consulta.** MySQL solo la prepara e indica sus tipos: no tarda más con tablas grandes, y una instrucción que modifique datos no tiene efecto.
- **Un archivo, una consulta.** Puede contener comentarios y parámetros `?`.
- **Pon un alias a los cálculos,** como `SUM(precio) AS total`: es el nombre del campo y el título. No puede haber dos columnas con el mismo nombre.
- Una comparación, como `precio > 10 AS caro`, se genera como `integer`. Cámbiala por `boolean` si quieres verdadero o falso.
- Al ejecutar la consulta en tu programa, abre la conexión con `dateStrings: true`.

### Opciones comunes

| Opción | Función |
|---|---|
| `header` | Título en Excel. Obligatorio. No distingue mayúsculas ni espacios exteriores, pero sí tildes |
| `required` | Una celda vacía es un error. Sin esta opción, produce `null` |
| `unique` | Un valor repetido dentro del archivo es un error |
| `width` | Ancho al exportar, en caracteres. Por defecto, según el título y el tipo |

### Formatos de número

`numberFormat` se aplica al exportar y usa la notación inglesa de Excel, sea cual sea el idioma del programa: `#,##0.00`, `0.0%`, `"$" #,##0.00` o `0.00;[Red]-0.00`. Los textos van entre comillas y el máximo son 100 caracteres.

Excel rechaza un archivo con un formato incorrecto, así que `defineColumns` lo comprueba antes.

### Formatos de fecha

Al leer, `format` se aplica solo a las fechas guardadas como texto. Al exportar, define cómo se muestran.

- `date`: `YYYY-MM-DD` (por defecto), `DD/MM/YYYY`, `MM/DD/YYYY` y `DD-MM-YYYY`.
- `datetime`: los mismos, seguidos de `HH:mm:ss` o `HH:mm`. Por defecto, `YYYY-MM-DD HH:mm:ss`.

## Errores

### Problemas en los datos

Se devuelven en `errors`, para que quien subió el archivo pueda corregirlos.

```ts
{
  row: 15, // Fila real en Excel
  field: 'precio',
  header: 'Precio',
  code: 'INVALID_TYPE',
  message: 'Se esperaba un número decimal',
  value: 'abc',
}
```

| Código | Significado |
|---|---|
| `REQUIRED` | Falta un valor obligatorio |
| `INVALID_TYPE` | El valor no es del tipo esperado |
| `INVALID_DATE` | La fecha no existe o no cumple el formato |
| `TOO_LONG` | El texto supera `maxLength` |
| `OUT_OF_RANGE` | El número no cumple `min`, `max` o `scale` |
| `DUPLICATE_IN_FILE` | El valor se repite en el archivo |
| `DUPLICATE_IN_TABLE` | El valor ya existe en la tabla, o MySQL lo considera igual a otro del archivo |
| `INVALID_REFERENCE` | El valor no existe en la tabla relacionada por una clave foránea |

`value` puede contener datos personales. Evita guardarlo en registros sin necesidad.

### Fallos que impiden continuar

Lanzan `RowcourierError`, con un `code` estable. Los errores del sistema, como `ENOENT` cuando el archivo no existe, llegan sin cambios.

```ts
import { RowcourierError } from 'rowcourier';

try {
  // ...
} catch (error) {
  if (error instanceof RowcourierError && error.code === 'FILE_TOO_LARGE') {
    // ...
  }
}
```

| Código | Significado |
|---|---|
| `INVALID_OPTIONS` | Las opciones o columnas no son válidas |
| `INVALID_DATA` | Un registro no se puede exportar |
| `INVALID_FILE` | El archivo no es un `.xlsx` válido |
| `FILE_TOO_LARGE` | Supera un límite de seguridad |
| `SHEET_NOT_FOUND` | La hoja no existe |
| `MISSING_HEADER` | Falta un título |
| `DUPLICATE_HEADER` | Un título aparece más de una vez |
| `ROW_LIMIT_EXCEEDED` | Supera los 1.000 registros por importación de Community |
| `TABLE_NOT_FOUND` | La tabla no existe |
| `COLUMN_NOT_FOUND` | Un campo no existe en la tabla |
| `UNSAFE_TABLE_ENGINE` | La tabla no admite transacciones |
| `STRICT_MODE_REQUIRED` | MySQL no está en modo estricto y podría alterar datos |
| `TRANSACTION_OPEN` | La conexión ya tiene una transacción abierta |
| `MYSQL_ERROR` | Otro error de MySQL. El original está en `cause` |
| `COMMIT_UNKNOWN` | La conexión se cortó al confirmar: no se sabe si los datos quedaron guardados |

## Límites de seguridad

Protegen al servidor de archivos excesivos o maliciosos. No son límites comerciales. Si se supera alguno, se lanza `FILE_TOO_LARGE`.

```ts
await readExcel(archivo, { limits: { maxFileSize: 5 * 1024 * 1024, maxRows: 10_000 } });
```

| Opción | Valor por defecto |
|---|---|
| `maxFileSize` | 20 MB |
| `maxUncompressedSize` | 200 MB |
| `maxRows` | 100.000 |
| `maxColumns` | 500 |
| `maxCells` | 5.000.000, contando las filas por la cantidad de títulos |

Con los valores por defecto, reserva unos 500 MB de memoria por cada archivo que se lea a la vez. En un servidor pequeño, redúcelos.

Como referencia, estas son mediciones de `readExcel` en un equipo de escritorio, una por archivo:

| Archivo | Tiempo | Memoria del proceso |
|---|---|---|
| 1.000 filas × 10 columnas | 0,14 s | 55 MB |
| 50.000 × 10 | 2,7 s | 201 MB |
| 100.000 × 10 | 5,1 s | 251 MB |
| 30.000 × 50, con textos largos | 8,3 s | 410 MB |

Un archivo malicioso puede ocupar el procesador unos 20 segundos antes de terminar. Si recibes archivos de desconocidos, limita también cuántos se procesan a la vez y cuántos envía cada usuario.

Además, se rechazan con `INVALID_FILE` los archivos con una estructura que Excel nunca genera, como un XML muy anidado o textos gigantes.
