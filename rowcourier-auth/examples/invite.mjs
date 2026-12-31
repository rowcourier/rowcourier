// Crea una cuenta y envía un correo para que la persona elija su contraseña.
// Uso: node --env-file=.env invite.mjs "Ana Peña" ana@ejemplo.com
import { auth, pool } from './auth.mjs';

const [name, email] = process.argv.slice(2);

try {
  const user = await auth.inviteUser({ name, email });
  console.log(`Invitación enviada. El id de la cuenta es ${user.id}`);
} catch (error) {
  // USER_EXISTS si ya tiene cuenta, o EMAIL_FAILED si el correo no se envió
  console.error(`${error.code}: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
