// Aplicación con acceso y una página privada.
// Los pasos están en el README, en «Primeros pasos».
// Uso: node --env-file=.env server.mjs
import express from 'express';
import { authRoutes, requireUser } from 'rowcourier-auth/express';
import { auth } from './auth.mjs';

const app = express();
// Detrás de un proxy, como nginx, indica cuántos hay:
// app.set('trust proxy', 1);

app.use(authRoutes(auth));

app.get('/', (req, res) => {
  res.send('<h1>Página pública</h1><p><a href="/panel">Ir al panel</a></p>');
});

// El nombre lo escribe cada persona: sin esto, podría añadir código a la página
const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

app.get('/panel', requireUser(auth), (req, res) => {
  res.send(
    `<h1>Hola, ${escapeHtml(req.user.name)}</h1><p><a href="/cuenta">Tu cuenta</a></p>`,
  );
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Escuchando en http://localhost:${port}`));
