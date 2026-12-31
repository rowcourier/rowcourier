# Referencia de Rowcourier Auth Community

- [Opciones](#opciones)
- [Marca](#marca)
- [Correos](#correos)
- [Límites de intentos](#límites-de-intentos)
- [Tabla de usuarios propia](#tabla-de-usuarios-propia)
- [Express](#express)
- [Auth](#auth)
- [Sin Express](#sin-express)
- [Páginas](#páginas)
- [Errores](#errores)
- [Seguridad](#seguridad)
- [Tipos de TypeScript](#tipos-de-typescript)

En las tablas, **las opciones obligatorias están en negrita.** Un nombre mal escrito se lanza como error al arrancar.

## Opciones

`createAuth(options)` comprueba las opciones y devuelve un objeto [`auth`](#auth). Créalo una sola vez, al arrancar.

| Opción | Contenido |
|---|---|
| **`database`** | El resultado de `createPool` de `mysql2` o de `mysql2/promise` |
| **`baseUrl`** | Dirección pública de la aplicación, como `https://app.miempresa.com`. Sin ruta. Solo `localhost` admite `http` |
| **`secret`** | Texto secreto de 32 caracteres o más. No lo escribas en el código |
| **`brand`** | Nombre y aspecto. Se explica en [Marca](#marca) |
| **`sendEmail`** | Función que envía un correo. Se explica en [Correos](#correos) |
| `onError` | Función que recibe los fallos que ocurren después de responder. Por defecto, se escriben en la consola |
| `basePath` | Inicio de las direcciones. Por defecto, `/cuenta` |
| `registration` | `'closed'` quita la página de registro. Por defecto, `'open'` |
| `passwordMinLength` | Mínimo de caracteres, entre 8 y 128. Por defecto, 15 |
| `limits` | [Límites de intentos](#límites-de-intentos) |
| `users` | [Tabla de usuarios propia](#tabla-de-usuarios-propia) |
| `texts` | [Textos](textos.md) de las páginas y los correos |

El mínimo de 15 caracteres es lo que recomienda OWASP cuando no hay verificación en dos pasos. Al bajarlo, las contraseñas son más fáciles de adivinar.

## Marca

| Opción de `brand` | Contenido |
|---|---|
| **`name`** | Nombre de tu empresa o aplicación |
| `color` | Un color como `#0f5c7a`. Los enlaces y el texto de los botones se ajustan para leerse bien |
| `logo` | Ruta de una imagen de tu aplicación, como `/logo.png`. No puede estar en otra web |
| `tagline` | Una frase para el panel de la marca, de hasta 120 caracteres. No se ve en el móvil ni en "Tu cuenta" |
| `homeUrl` | Ruta a la que se va después de entrar. Por defecto, `/` |

El logo se muestra sobre un recuadro blanco, para que se vea con cualquier color. Las formas del panel se mueven despacio, salvo si la persona tiene desactivadas las animaciones en su equipo.

En los correos, un logo SVG se sustituye por el nombre, porque muchos programas de correo no muestran ese formato.

## Correos

`sendEmail` recibe un objeto con `to`, `subject`, `text` y `html`, ya preparados. Envíalo con el proveedor que quieras y devuelve la promesa del envío.

| Cuándo | Contenido |
|---|---|
| Al registrarse | Enlace para confirmar el correo. Vale 24 horas |
| Al registrarse con un correo que ya tiene cuenta | Aviso a su titular |
| Al pedir la recuperación | Enlace para cambiar la contraseña. Vale 1 hora |
| Al cambiar la contraseña | Aviso de que cambió |
| Al invitar a una persona | Enlace para elegir la contraseña. Vale 7 días |

La página responde sin esperar al envío, porque la demora revelaría si la cuenta existe. Si `sendEmail` falla, `onError` recibe `EMAIL_FAILED`, con el fallo original en `cause`.

## Límites de intentos

Se guardan en la base de datos, así que valen aunque reinicies la aplicación o uses varios procesos.

| Opción de `limits` | Qué cuenta | Por defecto |
|---|---|---|
| `account` | Contraseñas equivocadas en una cuenta | 10 en 15 minutos |
| `address` | Contraseñas equivocadas desde una dirección IP | 30 en 15 minutos |
| `emails` | Correos de cada tipo a una persona | 3 en 60 minutos |
| `signUps` | Registros desde una dirección IP | 10 en 60 minutos |

Cada uno lleva `max` y `minutes`, hasta 1440:

```ts
limits: { account: { max: 5, minutes: 30 } }
```

Alguien puede bloquear a otra persona fallando a propósito. Por eso el bloqueo es corto y recuperar la contraseña lo levanta.

## Tabla de usuarios propia

```ts
users: {
  table: 'usuarios',
  id: 'number',
  columns: { name: 'nombre', email: 'correo' },
  extra: ['rol'],
}
```

| Opción de `users` | Contenido |
|---|---|
| `table` | Nombre de tu tabla. Por defecto, `auth_users` |
| `id` | `'number'` si usa `AUTO_INCREMENT`. Por defecto, `'string'` |
| `columns` | Nombres distintos a los de la tabla siguiente |
| `extra` | Otras columnas que quieres leer en `req.user`. **Ningún formulario puede cambiarlas** |

| Dato en `columns` | Columna por defecto |
|---|---|
| `name` | `name` |
| `email` | `email` |
| `emailVerified` | `email_verified` |
| `createdAt` | `created_at` |
| `updatedAt` | `updated_at` |

Pasos:

1. **Haz una copia de seguridad** y prueba antes con una copia de la base de datos.
2. Abre [tablas-id-numerico.sql](../sql/tablas-id-numerico.sql). Explica qué adaptar y qué columnas añadir a tu tabla.
3. Las contraseñas antiguas no se aprovechan. Cada persona crea una nueva con «Olvidé mi contraseña», y con eso confirma también su correo.

Las demás columnas de tu tabla necesitan un valor por defecto o admitir `NULL`, o no se podrán crear cuentas.

## Express

```js
import { authRoutes, requireUser } from 'rowcourier-auth/express';
```

### `authRoutes`

`authRoutes(auth)` añade las páginas con `app.use(authRoutes(auth))`. Funciona también si antes usas `express.urlencoded`.

### `requireUser`

`requireUser(auth, options?)` deja pasar solo a quien ha entrado, y guarda sus datos en `req.user`. Si no ha entrado:

- Una página lleva a la de acceso, para volver después.
- Las demás peticiones, como las de `fetch`, reciben un 401.

`allow` permite pasar solo a algunas personas. Si no devuelve `true`, la respuesta es 403:

```ts
const admin = requireUser(auth, { allow: (user) => user.rol === 'admin' });

app.get('/usuarios', admin, listUsers);
```

## Auth

El objeto que devuelve `createAuth`.

| Función | Qué hace |
|---|---|
| `check()` | Comprueba las tablas. Lanza `SCHEMA_MISMATCH` y dice qué falta. Úsala al arrancar |
| `inviteUser({ name, email })` | Crea una cuenta y envía un correo para elegir la contraseña. Devuelve la persona. Si aún no la eligió, repetirla envía otro |
| `getUser(headers)` | La persona que ha entrado, o `undefined` |
| `getSession(headers)` | Como `getUser`, y además alarga la sesión. Devuelve `user` y `cookies`, que hay que enviar en la respuesta |
| `signInUrl(returnTo?)` | Dirección de la página de acceso, para volver después a esa ruta |
| `matches(pathname)` | Si la ruta es de una de las páginas |
| `handle(request, client?)` | Responde a las páginas. Devuelve `undefined` si la dirección no es suya |

La persona tiene `id`, `name`, `email` y las columnas de `extra`.

## Sin Express

`authRoutes` y `requireUser` solo usan los objetos de `node:http`, así que también funcionan sin Express:

```js
import { createServer } from 'node:http';
import { createPool } from 'mysql2/promise';
import { createAuth } from 'rowcourier-auth';
import { authRoutes, requireUser } from 'rowcourier-auth/express';

const auth = createAuth({
  database: createPool(process.env.MYSQL_URL),
  baseUrl: process.env.BASE_URL,
  secret: process.env.AUTH_SECRET,
  brand: { name: 'Mi Empresa' },
  sendEmail: async ({ to, subject, text }) => console.log(to, subject, text),
});
const pages = authRoutes(auth);
const guard = requireUser(auth);

createServer((request, response) => {
  // Sin ip no hay límite por dirección. Detrás de un proxy, usa la del visitante
  request.ip = request.socket.remoteAddress;
  const fail = () => {
    response.statusCode = 500;
    response.end('Error interno');
  };
  pages(request, response, (error) => {
    if (error) return fail();
    guard(request, response, (guardError) => {
      if (guardError) return fail();
      response.end(`Hola, ${request.user.name}`);
    });
  });
}).listen(3000);
```

Si tu framework trabaja con `Request` y `Response` estándar, usa `auth.handle(request, { ip })` y `auth.getSession(request.headers)`.

## Páginas

| Dirección | Qué hace |
|---|---|
| `/cuenta/entrar` | Entrar |
| `/cuenta/registro` | Crear una cuenta |
| `/cuenta/confirmar` | Confirmar el correo. Pide la contraseña |
| `/cuenta/recuperar` | Pedir un enlace para cambiar la contraseña |
| `/cuenta/nueva-clave` | Escribir la contraseña nueva |
| `/cuenta` | Cambiar el nombre y la contraseña, y ver y cerrar las sesiones |
| `/cuenta/salir` | Cerrar la sesión |

Además usan `/cuenta/nombre`, `/cuenta/clave`, `/cuenta/cerrar-sesion` y `/cuenta/estilo.css`. No crees rutas propias con esos nombres.

Confirmar el correo pide la contraseña a propósito. Sin eso, alguien podría registrar el correo de otra persona, esperar a que lo confirme y entrar con su propia clave.

## Errores

Lo que hace mal una persona se muestra en la página. Los fallos del programa se lanzan como `RowcourierAuthError`, con un `code`:

| `code` | Motivo |
|---|---|
| `INVALID_OPTIONS` | Falta una opción o no es válida |
| `SCHEMA_MISMATCH` | Falta una tabla o una columna |
| `DATABASE_ERROR` | No se pudo consultar la base de datos |
| `EMAIL_FAILED` | `sendEmail` falló. Llega a `onError`, o lo lanza `inviteUser` |
| `USER_EXISTS` | `inviteUser`: esa persona ya usa su cuenta |
| `INTERNAL_ERROR` | Fallo inesperado |

Los mensajes no incluyen contraseñas, enlaces ni correos. El `cause` de `EMAIL_FAILED` viene de tu proveedor y puede incluir el correo.

## Seguridad

- **Contraseñas:** se guardan protegidas con `scrypt`, nunca como texto. Se rechazan las fáciles de adivinar.
- **Sesiones:** duran 7 días y se renuevan con el uso. Cambiar la contraseña cierra las demás.
- **Cookies:** `HttpOnly`, `SameSite=Lax` y, con `https`, `Secure`.
- **Enlaces de los correos:** abrirlos no cambia nada, porque algunos programas de correo los abren para revisarlos.
- **Formularios:** se rechazan los que se envían desde otra web. **En tus propias rutas,** no cambies datos con `GET`: `SameSite=Lax` protege los demás métodos.
- **Memoria:** proteger una contraseña usa 32 MB. Se calculan dos a la vez y otras 50 personas esperan. A las demás se les pide intentarlo en unos segundos.

## Tipos de TypeScript

Necesitan `@types/node`. Para que Express conozca `req.user`, añade esto a un archivo de tu proyecto:

```ts
import type { AuthUser } from 'rowcourier-auth';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
```

| Tipo | Contenido |
|---|---|
| `Auth` | Lo que devuelve `createAuth` |
| `AuthOptions` | Las opciones |
| `AuthUser` | La persona. Las columnas de `extra` son `unknown` |
| `EmailMessage` | Lo que recibe `sendEmail` |
| `UsersOptions`, `UserColumn` | La tabla de usuarios |
| `LimitsOptions`, `Limit` | Los límites |
| `Texts`, `TextKey` | Los textos |
| `RowcourierAuthErrorCode` | Los códigos de error |
| `ExpressHandler`, `ExpressRequest` | De `rowcourier-auth/express` |
