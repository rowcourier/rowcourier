# Textos

Con `texts` cambias los que quieras. Los demás conservan su valor:

```ts
texts: {
  signInTitle: 'Entrar en {brand}',
  recoverEmailSubject: 'Cambia tu contraseña',
}
```

- `{brand}` es el nombre de tu marca y sirve en todos los textos.
- Otros valores, como `{email}`, solo sirven donde ya aparecen.
- Cada texto admite hasta 1.000 caracteres, sin saltos de línea ni HTML.
- Para traducir las páginas, cambia también `language`, que usan las fechas y los lectores de pantalla.

## Idioma

| Nombre | Texto |
|---|---|
| `language` | es |

## Campos

| Nombre | Texto |
|---|---|
| `name` | Nombre |
| `email` | Correo |
| `password` | Contraseña |
| `currentPassword` | Contraseña actual |
| `newPassword` | Contraseña nueva |
| `passwordHint` | Usa entre {min} y {max} caracteres. Una frase es fácil de recordar. |

## Acceso

| Nombre | Texto |
|---|---|
| `signInTitle` | Entrar |
| `signInButton` | Entrar |
| `forgotPassword` | Olvidé mi contraseña |
| `goToSignUp` | Crear una cuenta |
| `goToSignIn` | Ir a la página de acceso |

## Registro

| Nombre | Texto |
|---|---|
| `signUpTitle` | Crear una cuenta |
| `signUpButton` | Crear la cuenta |
| `haveAccount` | Ya tengo una cuenta |
| `checkEmailTitle` | Revisa tu correo |
| `checkEmailText` | Te enviamos un enlace para confirmar que es tuyo. Si no llega, mira en la carpeta de correo no deseado. |

## Confirmación

| Nombre | Texto |
|---|---|
| `confirmTitle` | Confirmar el correo |
| `confirmText` | Escribe la contraseña que elegiste para {email}. Al terminar, entrarás en tu cuenta. |
| `confirmButton` | Confirmar y entrar |

## Recuperación

| Nombre | Texto |
|---|---|
| `recoverTitle` | Recuperar la contraseña |
| `recoverText` | Te enviaremos un enlace para elegir otra. |
| `recoverButton` | Enviar el enlace |
| `recoverSentText` | Si hay una cuenta con ese correo, te enviamos un enlace que vale 1 hora. Si no llega, mira en la carpeta de correo no deseado. |
| `newPasswordTitle` | Elegir la contraseña |
| `newPasswordText` | Escribe la contraseña nueva para {email}. |
| `newPasswordButton` | Guardar la contraseña |
| `passwordSavedTitle` | Contraseña guardada |
| `passwordSavedText` | Ya puedes entrar con ella. Si había otras sesiones abiertas, se cerraron. |

## Cuenta

| Nombre | Texto |
|---|---|
| `accountTitle` | Tu cuenta |
| `saveNameButton` | Guardar el nombre |
| `changePasswordButton` | Cambiar la contraseña |
| `sessionsTitle` | Sesiones abiertas |
| `sessionOpened` | Abierta {time} |
| `justNow` | hace un momento |
| `thisSession` | Esta sesión |
| `closeSessionButton` | Cerrar |
| `closeOthersButton` | Cerrar todas las demás |
| `deviceName` | {browser} en {system} |
| `unknownDevice` | Dispositivo desconocido |
| `nameChanged` | El nombre se cambió. |
| `passwordChanged` | La contraseña se cambió y las demás sesiones se cerraron. |
| `sessionClosed` | La sesión se cerró. |
| `backToApp` | Volver a {brand} |

## Salida

| Nombre | Texto |
|---|---|
| `signOutTitle` | Salir |
| `signOutText` | ¿Quieres cerrar la sesión? |
| `signOutButton` | Salir |

## Errores

| Nombre | Texto |
|---|---|
| `nameError` | Escribe tu nombre, con un máximo de 100 caracteres |
| `emailError` | Escribe un correo válido, como nombre@ejemplo.com |
| `weakPassword` | Esa contraseña es fácil de adivinar. Prueba con una frase de varias palabras que no incluya tu nombre |
| `samePassword` | La contraseña nueva es igual a la actual |
| `signInError` | El correo o la contraseña no son correctos |
| `passwordError` | La contraseña no es correcta |
| `currentPasswordError` | La contraseña actual no es correcta |
| `signUpError` | No se pudo crear la cuenta. Revisa los datos |
| `tooManyAttempts` | Demasiados intentos. Vuelve a probar en {time} |
| `badLinkTitle` | El enlace no es válido |
| `badConfirmLinkText` | Puede que haya caducado. Entra con tu correo y tu contraseña, y te enviaremos otro. |
| `badPasswordLinkText` | Puede que haya caducado o que ya se haya usado. Pide otro. |
| `askForLink` | Pedir otro enlace |
| `failedTitle` | No se pudo completar |
| `otherSiteText` | El formulario se envió desde otra web. Vuelve a intentarlo desde aquí. |
| `badFormText` | El formulario no es válido. |
| `busyTitle` | Inténtalo de nuevo |
| `busyText` | Hay muchas personas entrando. Espera unos segundos. |

## Correos

| Nombre | Texto |
|---|---|
| `emailLinkHelp` | Si el botón no funciona, copia esta dirección: |
| `confirmEmailSubject` | Confirma tu correo |
| `confirmEmailText` | Se creó una cuenta de {brand} con este correo. |
| `confirmEmailButton` | Confirmar el correo |
| `confirmEmailNote` | El enlace vale 24 horas. Si no creaste la cuenta, ignora este mensaje. |
| `existingEmailSubject` | Ya tienes una cuenta |
| `existingEmailText` | Alguien intentó crear una cuenta de {brand} con este correo, pero ya tienes una. |
| `existingEmailButton` | Entrar |
| `existingEmailNote` | Si olvidaste la contraseña, puedes recuperarla desde esa página. Si no fuiste tú, ignora este mensaje: tu cuenta no ha cambiado. |
| `recoverEmailSubject` | Recupera tu contraseña |
| `recoverEmailText` | Pediste cambiar la contraseña de tu cuenta de {brand}. |
| `recoverEmailButton` | Elegir otra contraseña |
| `recoverEmailNote` | El enlace vale 1 hora y sirve una sola vez. Si no lo pediste, ignora este mensaje: tu contraseña sigue siendo la misma. |
| `inviteEmailSubject` | Tu cuenta está lista |
| `inviteEmailText` | Te crearon una cuenta de {brand}. Elige tu contraseña para empezar. |
| `inviteEmailButton` | Elegir la contraseña |
| `inviteEmailNote` | El enlace vale 7 días y sirve una sola vez. Si no esperabas este mensaje, ignóralo. |
| `changedEmailSubject` | Tu contraseña cambió |
| `changedEmailText` | La contraseña de tu cuenta de {brand} acaba de cambiar. Si fuiste tú, no tienes que hacer nada. |
| `changedEmailButton` | No fui yo: recuperar la cuenta |
| `changedEmailNote` | Al recuperarla, se cierran todas las sesiones abiertas. |
