# Historial de cambios

Las versiones siguen el [versionado semántico](https://semver.org/lang/es/).

## 1.0.0 (30 de diciembre de 2026)

Primera versión final. Las funciones no cambian desde la 0.1.0-beta.3.

- El README explica qué se ha comprobado de su seguridad y qué no.

## 0.1.0-beta.3 (sin publicar)

- Diseño nuevo: un panel con tu marca junto al formulario. En el móvil, el panel queda arriba.
- `brand.tagline` añade una frase a ese panel.
- Añade la licencia definitiva y cómo avisar de un fallo de seguridad.

## 0.1.0-beta.2 (sin publicar)

Correcciones de una revisión de seguridad.

- Registrarse tarda lo mismo aunque haya una cuenta invitada o sin confirmar con ese correo.
- Pide `mysql2` 3.25.0 o superior.
- El límite por dirección funciona con los proxies que añaden el puerto.
- La página siguiente a confirmar el correo ya no recibe el enlace.
- `inviteUser` cambia el nombre de quien se registró antes con ese correo.
- La página para confirmar el correo enlaza con la de recuperar la contraseña.

## 0.1.0-beta.1 (sin publicar)

Primera versión de evaluación.

- Páginas de registro, acceso, recuperación de contraseña y cuenta.
- `requireUser` protege las rutas de Express.
- Límite de intentos guardado en MySQL.
- Color, logo y textos propios.
