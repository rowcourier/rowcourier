// Configuración del acceso. La usan server.mjs e invite.mjs.
import { createPool } from 'mysql2/promise';
import { createAuth } from 'rowcourier-auth';
import { sendEmail } from './email.mjs';

const { MYSQL_URL, AUTH_SECRET, BASE_URL } = process.env;
if (!MYSQL_URL || !AUTH_SECRET || !BASE_URL) {
  console.error(
    'Faltan datos en .env. Los pasos están en el README, en «Primeros pasos».',
  );
  process.exit(1);
}

export const pool = createPool(MYSQL_URL);

export const auth = createAuth({
  database: pool,
  baseUrl: BASE_URL,
  secret: AUTH_SECRET,
  brand: {
    name: 'Mi Empresa',
    color: '#0f5c7a',
    tagline: 'Tus pedidos y clientes, en un solo sitio.',
    homeUrl: '/panel',
  },
  sendEmail,
  onError: (error) => console.error(error.code, error.message, error.cause),
});

// Avisa al arrancar si falta una tabla, y no cuando entre la primera persona
await auth.check().catch((error) => {
  console.error(`${error.code}: ${error.message}`);
  process.exit(1);
});
