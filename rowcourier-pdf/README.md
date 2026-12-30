# Rowcourier PDF Community

Crea cotizaciones, informes, actas y certificados en PDF desde Node.js, a partir de tus datos.

> Es gratuita, también para uso comercial, según su [licencia](LICENSE.md).

- **Escribes datos, no coordenadas:** el diseño, los saltos de página y los totales ya están resueltos.
- **Tu marca:** logotipo, color y fuente propia. Sin marcas de agua obligatorias.
- **Importes exactos:** calcula descuentos e impuestos sin los errores de los decimales de JavaScript.
- **O sale completo, o no sale:** si falta un dato, indica cuál y dónde está.
- **No detiene tu servidor:** los documentos grandes se crean en un hilo aparte.
- **Tipos de TypeScript incluidos,** aunque no hace falta usar TypeScript.

## Requisitos

Node.js 22 o superior. Funciona con `import` y con `require`. No necesita un navegador, ni depende de Express u otro framework.

## Instalación

En la carpeta de tu proyecto. Si es nueva, ejecuta antes `npm init -y`.

```sh
npm install rowcourier-pdf
```

## Primeros pasos

Guarda este código como `inicio.mjs`:

```js
import { renderPdfTo } from 'rowcourier-pdf';

const result = await renderPdfTo(
  'cotizacion.pdf',
  {
    type: 'quotation',
    number: 'COT-0001',
    date: '2026-12-30',
    currency: 'COP',
    customer: { name: 'Comercial La Peña Ltda.' },
    tax: { label: 'IVA', rate: 19 },
    items: [
      { description: 'Teclado', quantity: 2, price: '19900.00' },
      { description: 'Monitor', quantity: 1, price: '849000.00' },
    ],
  },
  { brand: { name: 'Suministros del Norte S.A.S.', color: '#0f5c7a' } },
);

if (result.ok) {
  console.log(`Páginas: ${result.pageCount}`);
} else {
  for (const { location, message } of result.errors) {
    console.log(`${location}: ${message}`);
  }
}
```

Ejecútalo y abre `cotizacion.pdf`:

```sh
node inicio.mjs
```

Prueba a borrar un precio: en lugar del PDF, verás `Productos, línea 1, precio: falta el valor`.

<details>
<summary>Solo si tu proyecto usa <code>require</code> en lugar de <code>import</code></summary>

Los archivos `.mjs` no admiten `require`. Guarda este otro código como `inicio.cjs` y ejecuta `node inicio.cjs`:

```js
const { renderPdfTo } = require('rowcourier-pdf');

async function main() {
  const result = await renderPdfTo('cotizacion.pdf', {
    type: 'quotation',
    number: 'COT-0001',
    date: '2026-12-30',
    currency: 'COP',
    customer: { name: 'Comercial La Peña Ltda.' },
    items: [{ description: 'Teclado', quantity: 2, price: '19900.00' }],
  });
  console.log(result.ok ? `Páginas: ${result.pageCount}` : result.errors);
}

main();
```

</details>

## Elegir el documento

| Necesitas | Usa |
|---|---|
| Una cotización, con impuestos y totales calculados | `type: 'quotation'` |
| Una tabla de datos, corta o de cientos de páginas | `type: 'report'` |
| Un acta, un certificado, una carta u otro documento | `type: 'custom'`, con bloques |

Todos los datos y opciones están en la [referencia](docs/api.md).

## Ejemplos

Están en `node_modules/rowcourier-pdf/examples`. Copia el contenido de esa carpeta en la de tu proyecto y ejecuta uno:

```sh
node quotation.mjs
```

| Ejemplo | Qué crea |
|---|---|
| [quotation.mjs](examples/quotation.mjs) | Cotización con logotipo, descuentos, firma y código QR |
| [report.mjs](examples/report.mjs) | Informe de varias páginas con totales |
| [report-mysql.mjs](examples/report-mysql.mjs) | Informe con el resultado de una consulta |
| [certificate.mjs](examples/certificate.mjs) | Un certificado horizontal por persona |
| [handover.mjs](examples/handover.mjs) | Acta de entrega con tabla y dos firmas |
| [express-server.mjs](examples/express-server.mjs) | Cotización que se abre en el navegador |

Todos usan [brand.mjs](examples/brand.mjs), con los datos de la empresa, y [logo.png](examples/logo.png).

## Informe desde MySQL

1. Instala el conector: `npm install mysql2`
2. En una base de datos vacía, ejecuta [ventas.sql](examples/ventas.sql). Crea una tabla `ventas` con datos inventados.
3. Indica la conexión y ejecuta el ejemplo. En PowerShell:

   ```powershell
   $env:MYSQL_URL = 'mysql://usuario:clave@localhost:3306/base'
   node report-mysql.mjs
   ```

   En Linux o macOS:

   ```sh
   MYSQL_URL='mysql://usuario:clave@localhost:3306/base' node report-mysql.mjs
   ```

Para usar tu propia consulta, cambia el `SELECT` y pon una columna por cada dato.

## Problemas frecuentes

| Qué ves | Qué hacer |
|---|---|
| `se esperaba una fecha que exista, como texto AAAA-MM-DD` | Las fechas van como texto. Con `mysql2`, usa `dateStrings: true` |
| `los importes no caben completos en la página` | Usa `page: { orientation: 'landscape' }` o quita columnas |
| `WRITE_FAILED` al guardar | Cierra el PDF si lo tienes abierto, y comprueba que exista la carpeta |
| El total difiere en centavos del de otro sistema | Prueba `taxRounding: 'line'` |
| `No se encontró el código del hilo aparte` | Usa `worker: false` si empaquetas tu aplicación en un solo archivo |

## Qué no hace

- **No es facturación electrónica.** Un PDF con aspecto de factura no es una factura validada por la DIAN.
- No convierte HTML, ni abre o modifica PDF existentes.
- No añade firmas digitales: las firmas son una línea o una imagen.
- No incluye gráficos ni imágenes SVG.
- No calcula retenciones, ni precios con el impuesto incluido.

Las bibliotecas que utiliza y sus licencias están en [THIRD-PARTY.md](THIRD-PARTY.md).
