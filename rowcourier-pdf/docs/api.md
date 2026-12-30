# Referencia de Rowcourier PDF Community

- [Funciones](#funciones)
- [Cotización](#cotización)
- [Informe](#informe)
- [Documento propio](#documento-propio)
- [Bloques](#bloques)
- [Columnas](#columnas)
- [Opciones](#opciones)
- [Errores](#errores)
- [Valores](#valores)
- [Límites, memoria y tamaño](#límites-memoria-y-tamaño)
- [Hilo aparte](#hilo-aparte)
- [Tipos de TypeScript](#tipos-de-typescript)

En las tablas, **los datos obligatorios están en negrita.** Un nombre mal escrito, como `itmes`, se lanza como error, con la lista de los nombres válidos.

## Funciones

### `renderPdf`

`renderPdf(document, options?)` crea el PDF en memoria. Devuelve una promesa con:

| Campo | Contenido |
|---|---|
| `ok` | `true` si se creó el PDF |
| `pdf` | El archivo, como `Uint8Array`. Solo si `ok` es `true` |
| `pageCount` | Cantidad de páginas. Solo si `ok` es `true` |
| `errorCount` | Cantidad de datos incorrectos |
| `errors` | Detalle de los datos incorrectos. Se incluyen hasta 1.000 |

```js
import { renderPdf } from 'rowcourier-pdf';

const result = await renderPdf({
  type: 'custom',
  title: 'Constancia',
  blocks: [{ type: 'text', text: 'Hola' }],
});
if (result.ok) console.log(`${result.pdf.length} bytes`);
```

### `renderPdfTo`

`renderPdfTo(destination, document, options?)` crea el PDF y lo guarda o lo envía. Devuelve lo mismo, sin `pdf`.

`destination` puede ser:

- **La ruta de un archivo.** Aparece solo cuando está completo. **Si ya existía, se reemplaza.** La carpeta debe existir.
- **Un _stream_ de escritura** de Node.js, como la respuesta de un servidor. Se cierra al terminar. Con datos incorrectos no se escribe nada y queda abierto, así que todavía puedes responder con los errores.

No uses como ruta un texto que escriba otra persona: podría elegir dónde se guarda el archivo.

### `RowcourierPdfError`

La clase de los errores que se lanzan. Su `code` indica el [motivo](#errores).

## Cotización

`type: 'quotation'`. Calcula las líneas, los descuentos, los impuestos y el total.

| Dato | Contenido |
|---|---|
| **`number`** | Número del documento, hasta 60 caracteres |
| **`date`** | Fecha |
| **`currency`** | Código de la moneda, como `COP` o `USD` |
| **`customer`** | Cliente: **`name`** y `details`, una lista de líneas |
| **`items`** | Productos: uno o más |
| `title` | Título. Por defecto, "Cotización" |
| `validUntil` | Fecha de validez |
| `info` | Otros datos, como `{ Pago: '30 días' }` |
| `tax` | Impuesto de los productos que no indican otro: **`label`** y **`rate`**, un porcentaje de 0 a 100 |
| `discount` | Descuento sobre el subtotal: **`percent`**, de 0 a 100 |
| `taxRounding` | Redondeo del impuesto: `rate`, una vez por tarifa, o `line`, en cada línea. Por defecto, `rate` |
| `expectedTotal` | Total de tu sistema. Si no coincide con el calculado, es un error |
| `terms` | Condiciones: una lista de textos |
| `signatures` | Firmas, como en el bloque `signatures` |
| `qr` | Código QR: **`content`** y `label` |
| `after` | [Bloques](#bloques) que se añaden al final |

Cada producto de `items`:

| Dato | Contenido |
|---|---|
| **`description`** | Descripción |
| **`quantity`** | Cantidad, cero o más |
| **`price`** | Precio de cada unidad, sin impuesto, cero o más |
| `code` | Código |
| `detail` | Texto secundario, bajo la descripción |
| `unit` | Unidad, como `kg` |
| `discount` | Descuento del producto: **`percent`** |
| `tax` | Reemplaza el del documento. Con `null`, el producto no lleva impuesto |

Las columnas de código, unidad y descuento aparecen solo si algún producto las usa.

### Cómo se calcula

1. **Línea:** cantidad × precio, menos su descuento, redondeada a los decimales de la moneda.
2. **Subtotal:** la suma de las líneas.
3. **Descuento general:** se reparte entre las tarifas de impuesto.
4. **Impuesto:** una vez por tarifa. Cada tarifa se muestra por separado, con su base si no todos los productos llevan el mismo impuesto.
5. **Total:** subtotal, menos descuento, más impuestos.

El redondeo sube desde la mitad: 0,125 pasa a 0,13.

**Otro sistema puede dar centavos distintos** si redondea el impuesto en cada línea. Tres líneas de 3,33 al 19 % dan 1,90 por tarifa y 1,89 por línea. Para igualarlo, usa `taxRounding: 'line'`. Para detectarlo, indica `expectedTotal`.

No calcula retenciones, ni varios impuestos por producto, ni precios con el impuesto incluido.

## Informe

`type: 'report'`. Una tabla que puede ocupar muchas páginas. Repite el encabezado en cada una.

| Dato | Contenido |
|---|---|
| **`title`** | Título |
| **`columns`** | [Columnas](#columnas) |
| **`rows`** | Filas: objetos en un arreglo, un generador o un _stream_ |
| `subtitle` | Texto bajo el título |
| `currency` | Código de la moneda. Obligatorio si alguna columna muestra importes |
| `after` | [Bloques](#bloques) que se añaden al final |

Sin filas, el informe dice "No hay datos". No es un error.

## Documento propio

`type: 'custom'`. Combina bloques para crear actas, certificados, cartas y otros documentos.

| Dato | Contenido |
|---|---|
| **`title`** | Título |
| **`blocks`** | Bloques: uno o más |
| `subtitle` | Texto bajo el título |
| `currency` | Código de la moneda. Obligatorio si hay importes |

## Bloques

Cada bloque es un objeto con su `type`:

| `type` | Datos |
|---|---|
| `text` | Un párrafo: **`text`** y `style`, que puede ser `normal`, `heading` (título) o `muted` (secundario) |
| `list` | Lista con viñetas: **`items`**, una lista de textos |
| `parties` | Una o dos partes, en columnas: **`parties`**, cada una con **`name`**, `title` y `details` |
| `table` | Tabla: **`columns`** y **`rows`**, como en el informe |
| `totals` | Importes: **`lines`**, cada uno con **`label`**, **`value`** y `strong`, que lo destaca. Los calculas tú |
| `signatures` | Firmas: **`people`**, cada una con **`name`**, `role` e `image` |
| `image` | Imagen PNG o JPEG: **`image`** |
| `qr` | Código QR: **`content`**, hasta 1.000 bytes, y `label` |
| `pageBreak` | Salto de página |

## Columnas

`columns` es un objeto. Cada nombre es el campo de la fila, y su valor describe la columna:

| Opción | Para qué |
|---|---|
| **`header`** | Título de la columna |
| **`type`** | `string`, `integer`, `number`, `decimal`, `boolean`, `date` o `datetime` |
| `display` | Muestra el número como importe (`currency`) o porcentaje (`percent`). `12.5` se ve como 12,5 % |
| `total` | Con `true`, suma la columna al final. No sirve para porcentajes |
| `align` | `left`, `center` o `right`. Por defecto, los números van a la derecha |
| `width` | Ancho en proporción a las demás columnas |
| `scale` | Cantidad máxima de decimales, que además se muestran siempre |
| `required` | Con `true`, un valor vacío es un error |
| `min`, `max` | Valores mínimo y máximo de un número |
| `maxLength` | Cantidad máxima de caracteres |

**Si usas Rowcourier para Excel,** puedes aprovechar las mismas columnas: `{ ...columns.precio, total: true }`. Las opciones que solo sirven para Excel, `unique`, `numberFormat` y `format`, se aceptan y no tienen efecto.

### Tablas con muchas columnas

1. La letra se reduce solo lo necesario, hasta 7 puntos.
2. Si no basta, se parten los textos, pero nunca los números, los importes ni las fechas.
3. Si aun así no caben, recibes el error `TABLE_TOO_WIDE`. Usa la hoja horizontal o quita columnas.

`width` se respeta, salvo si partiría un importe.

## Opciones

El último argumento de las dos funciones. Todas son opcionales:

| Opción | Para qué |
|---|---|
| `brand` | Tu empresa: **`name`**, `details`, `logo` (imagen PNG o JPEG) y `color`, como `#0f5c7a` |
| `page` | Papel: `size`, `orientation` y `margin` |
| `watermark` | Texto en diagonal sobre cada página, como `Borrador`. Hasta 40 caracteres |
| `locale` | Formato de números y fechas. Por defecto, `es-CO` |
| `decimals` | Decimales de los importes, de 0 a 6. Por defecto, los de la moneda |
| `labels` | Cambia los textos fijos |
| `fonts` | Fuente propia: **`normal`** y `bold`, con el contenido de archivos TTF u OTF. Por defecto, Roboto |
| `limits` | [Límites](#límites-memoria-y-tamaño) |
| `worker` | [Hilo aparte](#hilo-aparte): `true`, siempre; `false`, nunca |

**Papel.** `size` puede ser `letter` (por defecto), `a4`, `legal` (216 × 356 mm), `oficio` (216 × 330 mm) o `{ width, height }` en milímetros. `orientation` puede ser `portrait` (vertical) o `landscape` (horizontal). `margin` es el margen de los cuatro lados, en milímetros: 17 por defecto y 10 como mínimo.

**Imágenes.** Se entrega su contenido, por ejemplo con `await readFile('logo.png')`. No se aceptan rutas ni direcciones web: así ningún dato puede hacer que se abra un archivo del servidor. SVG no se admite.

**Textos fijos.** `labels` admite `quotation`, `customer`, `date`, `validUntil`, `code`, `description`, `unit`, `quantity`, `price`, `discount`, `lineTotal`, `subtotal`, `discountedSubtotal`, `taxBase`, `taxOf`, `total`, `terms`, `page`, `noData`, `yes` y `no`. `page` debe incluir `{page}` y `{pages}`:

```js
import { renderPdf } from 'rowcourier-pdf';

const { ok } = await renderPdf(
  {
    type: 'quotation',
    number: 'Q-0001',
    date: '2026-12-30',
    currency: 'USD',
    customer: { name: 'Example Inc.' },
    items: [{ description: 'Keyboard', quantity: 2, price: '49.90' }],
  },
  {
    locale: 'en-US',
    labels: {
      quotation: 'Quotation',
      customer: 'Customer',
      date: 'Date',
      description: 'Description',
      quantity: 'Qty.',
      price: 'Unit price',
      page: 'Page {page} of {pages}',
    },
  },
);
console.log(ok);
```

## Errores

Hay dos clases, porque se resuelven de forma distinta.

### Datos incorrectos

No se lanzan: `ok` es `false` y `errors` los contiene todos. **O el PDF sale completo, o no sale.**

```js
import { renderPdf } from 'rowcourier-pdf';

const { errors } = await renderPdf({
  type: 'quotation',
  number: 'COT-0001',
  date: '2026-12-30',
  currency: 'COP',
  customer: { name: 'Comercial La Peña' },
  items: [{ description: 'Teclado', quantity: 1, price: '' }],
});
console.log(errors);
// [{ path: 'items[0].price', location: 'Productos, línea 1, precio',
//    code: 'REQUIRED', message: 'falta el valor' }]
```

`location` y `message` son para mostrar a una persona; `path` y `code`, para tu programa. **El error no incluye el valor original,** para que un dato personal no acabe en tus registros.

| Código | Cuándo |
|---|---|
| `REQUIRED` | Falta un dato obligatorio |
| `INVALID_TYPE` | El dato no es del tipo esperado |
| `INVALID_DATE` | La fecha no existe o no tiene el formato esperado |
| `OUT_OF_RANGE` | El número es menor o mayor de lo permitido, o tiene demasiados decimales |
| `TOO_LONG` | El texto es demasiado largo |
| `UNSUPPORTED_CHARACTER` | La fuente no tiene ese carácter, como un emoji |
| `INVALID_IMAGE` | No es PNG o JPEG, está dañada o es demasiado grande |
| `TOTAL_MISMATCH` | `expectedTotal` no coincide con el total calculado |
| `TABLE_TOO_WIDE` | Los importes de una tabla no caben completos |

### Errores que se lanzan

Son de la clase `RowcourierPdfError`:

| Código | Cuándo |
|---|---|
| `INVALID_OPTIONS` | Error de programación: una opción, un tipo o un nombre que no existe |
| `DOCUMENT_TOO_LARGE` | Se supera `maxRows` o `maxPages` |
| `WRITE_FAILED` | No se pudo guardar o enviar. El motivo está en `cause` |
| `RENDER_FAILED` | Fallo al crear el PDF, por ejemplo por falta de memoria |

```js
import { renderPdf, RowcourierPdfError } from 'rowcourier-pdf';

try {
  await renderPdf({ type: 'cotizacion' });
} catch (error) {
  if (!(error instanceof RowcourierPdfError)) throw error;
  console.log(error.code); // INVALID_OPTIONS
}
```

Si tus filas vienen de un _stream_ y este falla, recibes su error original.

## Valores

- **Números:** mejor como texto con punto, `'19900.50'`, que es como los entrega `mysql2`. También se admiten `number` y `bigint`. Un resultado como `0.1 + 0.2` tiene 17 decimales y es un error, en lugar de redondearse sin avisar.
- **Decimales:** hasta 6. Los precios los muestran todos; el total de la línea se redondea.
- **Fechas:** texto `AAAA-MM-DD`, y `AAAA-MM-DD HH:mm:ss` en las columnas `datetime`. No se admite `Date`, porque puede cambiar de día según la zona horaria. Con `mysql2`, usa `dateStrings: true`.
- **Sí o no:** `true` y `false`, o `1` y `0`, como los entrega MySQL.
- **Moneda:** el peso colombiano se muestra con 2 decimales. Para quitarlos, `decimals: 0`; así, los importes también se calculan sin centavos.

## Límites, memoria y tamaño

Los límites protegen tu servidor; no son comerciales. Se cambian con `limits`:

| Límite | Qué limita | Por defecto |
|---|---|---|
| `maxRows` | Filas, productos y bloques de todo el documento | 10.000 |
| `maxPages` | Páginas | 1.000 |
| `maxTextLength` | Caracteres de cada texto | 10.000 |
| `maxImageSize` | Bytes de cada imagen | 5 MB |
| `maxImagePixels` | Ancho por alto de cada imagen | 25 millones |

**Memoria.** Es la medida en un equipo con 4 núcleos, para informes de 8 columnas. Incluye todo el programa:

| Informe | Tiempo | Memoria |
|---|---|---|
| 2.000 filas | 4 s | 0,3 GB |
| 10.000 filas | 13 s | 0,6 GB |
| Dos de 10.000 filas a la vez | 24 s | 1,1 GB |

En un servidor con poca memoria, baja `maxRows`.

**Tamaño.** Con sus dependencias, ocupa unos 23 MB en `node_modules`.

## Hilo aparte

Crear un PDF grande ocupa el procesador varios segundos. Para que tu servidor siga respondiendo, los documentos de 200 filas o más se crean en un hilo aparte (_worker thread_), sin que tengas que hacer nada.

- Trabajan dos hilos a la vez como máximo. Los demás documentos esperan su turno.
- Un documento pequeño tarda más con un hilo que sin él.
- **Si empaquetas tu aplicación en un solo archivo,** el hilo puede no encontrar su código, y recibes `RENDER_FAILED`. Usa `worker: false` o excluye `rowcourier-pdf` del empaquetado.

## Tipos de TypeScript

Están incluidos. Los principales son `PdfDocument`, con sus tres clases `Quotation`, `Report` y `CustomDocument`, y también `Block`, `TableColumns`, `RenderOptions`, `RenderResult`, `DataError` y `DataErrorCode`.
