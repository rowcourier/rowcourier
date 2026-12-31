# Rowcourier Auth Community

Añade registro, acceso y recuperación de contraseña a tu aplicación de Express, con los usuarios en tu MySQL.

> Es gratuita, también para uso comercial, según su [licencia](LICENSE.md).
>
> **Aviso:** nadie independiente ha revisado su seguridad. Lee [qué se ha comprobado y qué no](#seguridad-qué-se-ha-comprobado) antes de usarla con datos reales.

- **Páginas terminadas:** entrar, crear una cuenta, confirmar el correo, recuperar la contraseña y administrar la cuenta.
- **Tu marca:** color, logo, frase y textos. Se adaptan al móvil y al modo oscuro.
- **Segura desde el principio:** contraseñas protegidas, límite de intentos y sesiones que se pueden cerrar.
- **Tus datos son tuyos:** los usuarios se guardan en tu base de datos, no en un servicio externo.
- **No crea ni modifica tablas:** recibes el SQL, lo revisas y lo ejecutas tú.
- **Tipos de TypeScript incluidos,** aunque no hace falta usar TypeScript.

## Requisitos

- Node.js 22.12 o superior. Funciona con `import` y con `require`.
- MySQL 5.7 o superior, o MariaDB 11.8, con `mysql2` 3.25.0 o superior. Las anteriores tienen un [fallo de seguridad](https://github.com/advisories/GHSA-f763-mv98-7rv9).
- Una forma de enviar correos. Para probar no hace falta: se muestran en la consola.
- Express 5 es lo más cómodo, pero [no es obligatorio](docs/api.md#sin-express).

## Instalación

En la carpeta de tu proyecto. Si es nueva, ejecuta antes `npm init -y`.

```sh
npm install rowcourier-auth express mysql2
```

## Primeros pasos

1. **Crea las tablas.** En una base de datos vacía, ejecuta [tablas.sql](sql/tablas.sql). Está en `node_modules/rowcourier-auth/sql`.
2. **Copia los ejemplos.** Pasa a tu proyecto el contenido de `node_modules/rowcourier-auth/examples`.
3. **Escribe tus datos.** Copia `ejemplo.env` con el nombre `.env` y completa la conexión y `AUTH_SECRET`. El archivo explica cómo crear ese texto secreto. No subas `.env` a tu repositorio.
4. **Arranca la aplicación:**

   ```sh
   node --env-file=.env server.mjs
   ```

5. **Abre `http://localhost:3000/panel`.** Como no has entrado, verás la página de acceso. Crea una cuenta con un correo inventado y abre el enlace que aparece en la consola.

## En tu aplicación

Esto es todo lo que se necesita:

```js
import express from 'express';
import { createPool } from 'mysql2/promise';
import { createAuth } from 'rowcourier-auth';
import { authRoutes, requireUser } from 'rowcourier-auth/express';

const auth = createAuth({
  database: createPool(process.env.MYSQL_URL),
  baseUrl: process.env.BASE_URL,
  secret: process.env.AUTH_SECRET,
  brand: { name: 'Mi Empresa', color: '#0f5c7a', homeUrl: '/panel' },
  sendEmail: async ({ to, subject, text, html }) => {
    // Aquí va tu forma de enviar correos
    console.log(to, subject, text, html.length);
  },
});

const app = express();
app.use(authRoutes(auth));

app.get('/panel', requireUser(auth), (req, res) => {
  res.type('text').send(`Hola, ${req.user.name}`);
});

app.listen(3000);
```

<details>
<summary>Solo si tu proyecto usa <code>require</code> en lugar de <code>import</code></summary>

```js
const express = require('express');
const { createPool } = require('mysql2/promise');
const { createAuth } = require('rowcourier-auth');
const { authRoutes, requireUser } = require('rowcourier-auth/express');

const auth = createAuth({
  database: createPool(process.env.MYSQL_URL),
  baseUrl: process.env.BASE_URL,
  secret: process.env.AUTH_SECRET,
  brand: { name: 'Mi Empresa', homeUrl: '/panel' },
  sendEmail: async ({ to, subject, text }) => {
    console.log(to, subject, text);
  },
});

const app = express();
app.use(authRoutes(auth));

app.get('/panel', requireUser(auth), (req, res) => {
  res.type('text').send(`Hola, ${req.user.name}`);
});

app.listen(3000);
```

</details>

- `authRoutes` añade las páginas, todas dentro de `/cuenta`. Ponlo antes que tus rutas.
- `requireUser` deja pasar solo a quien ha entrado, y guarda sus datos en `req.user`. A las demás personas las lleva a la página de acceso y, al entrar, vuelven a donde iban.
- Para enlazar las páginas usa `/cuenta/entrar`, `/cuenta/registro` y `/cuenta`. Para salir, un formulario con `method="post"` y `action="/cuenta/salir"`.

## Ejemplos

| Ejemplo | Qué hace |
|---|---|
| [server.mjs](examples/server.mjs) | Aplicación con una página pública y otra privada |
| [auth.mjs](examples/auth.mjs) | La configuración, separada para usarla en varios archivos |
| [email.mjs](examples/email.mjs) | Envía los correos con Nodemailer, o los muestra en la consola |
| [invite.mjs](examples/invite.mjs) | Crea la cuenta de otra persona |

Los datos se leen de `.env`, con el modelo [ejemplo.env](examples/ejemplo.env).

### Enviar correos de verdad

1. Instala Nodemailer: `npm install nodemailer`
2. Quita el `#` de las líneas `SMTP_` de `.env` y complétalas con los datos de tu proveedor.

Muchos proveedores, como Gmail, exigen una clave de aplicación en lugar de tu contraseña normal.

## Lo más habitual

| Necesitas | Cómo |
|---|---|
| Que solo entren las personas que tú elijas | [`registration: 'closed'`](docs/api.md#opciones) e [`inviteUser`](docs/api.md#auth) |
| Páginas solo para administradores | [`allow`](docs/api.md#requireuser) |
| Usar la tabla de usuarios que ya tienes | [`users`](docs/api.md#tabla-de-usuarios-propia) |
| Cambiar el aspecto | [`brand`](docs/api.md#marca) |
| Cambiar los textos o traducirlos | [`texts`](docs/textos.md) |
| Cambiar los límites de intentos | [`limits`](docs/api.md#límites-de-intentos) |

## Antes de publicar tu aplicación

- `baseUrl` debe empezar por `https`.
- Guarda `AUTH_SECRET` fuera del código. Si cambia, se cierran todas las sesiones y dejan de valer los enlaces enviados.
- **Detrás de un proxy,** como nginx, o en un alojamiento que lo use, configura `trust proxy` en Express. Si no, todos los visitantes comparten el mismo límite de intentos. Indica cuántos proxies hay, como `app.set('trust proxy', 1)`. Con `true`, cualquiera puede inventar su dirección y evitar el límite.
- **Instala las versiones nuevas** de Rowcourier Auth. Usa una versión exacta de Better Auth, así que las correcciones de seguridad solo te llegan al actualizarlo.
- Si usas subdominios que administran otras personas, no los pongas bajo el mismo dominio que el acceso: podrían cambiar las cookies de tus visitantes.
- Prueba los correos con tu proveedor, y mira si llegan a la bandeja de entrada.

## Problemas frecuentes

| Qué ves | Qué hacer |
|---|---|
| `En la base de datos falta` | Ejecuta el archivo SQL en la misma base de datos que indica la conexión |
| `No se pudo consultar la base de datos` | Comprueba la conexión. El código entre paréntesis es el de MySQL |
| `El formulario se envió desde otra web` | Abre la aplicación con la misma dirección que `baseUrl`. `localhost` y `127.0.0.1` son distintas |
| `baseUrl debe empezar por https` | Solo `localhost` admite `http` |
| No llega el correo | Mira la consola: ahí aparece el fallo de `sendEmail` |
| `Demasiados intentos` durante las pruebas | Espera, o vacía la tabla `auth_attempts` en tu base de datos de pruebas |

## Seguridad: qué se ha comprobado

**La única revisión es propia,** hecha durante el desarrollo. No sustituye a la de una persona experta que no haya participado. Si tu aplicación guarda datos delicados, encarga una antes de publicarla.

| Comprobado, con pruebas automáticas | Sin comprobar |
|---|---|
| Inyección SQL y HTML en los formularios | El código interno de Better Auth, salvo las partes que se usan |
| Adivinar contraseñas desde muchas direcciones | Un servidor real con `https` y un proxy delante |
| Enlaces falsos, caducados o usados dos veces | Navegadores que no se basen en Chromium, como Firefox o Safari |
| Formularios enviados desde otra web | Proveedores de correo distintos de Gmail |
| Saber si un correo tiene cuenta por la respuesta o por lo que tarda | Un ataque a gran escala contra muchas cuentas a la vez |

Funciona en Node.js 22 y 24, con MySQL 5.7, MySQL 8.4 y MariaDB 11.8.

## Avisar de un fallo de seguridad

No lo publiques en internet. Escribe al correo que aparece al final de la [licencia](LICENSE.md), con los pasos para repetirlo. No envíes contraseñas ni datos de personas reales.

## Qué no hace

- No incluye acceso con Google u otras cuentas, ni verificación en dos pasos.
- No incluye un panel para administrar usuarios.
- No está pensada para aplicaciones móviles: usa cookies del navegador.
- No comprueba si una contraseña apareció en una filtración de datos.

La referencia completa está en [docs/api.md](docs/api.md). Las bibliotecas que utiliza, en [THIRD-PARTY.md](THIRD-PARTY.md).
