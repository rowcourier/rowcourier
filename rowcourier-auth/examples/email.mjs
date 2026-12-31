// Envía los correos con Nodemailer. Sin SMTP_HOST, los muestra en la consola,
// para probar sin una cuenta de correo.
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } =
  process.env;

const createTransport = async () => {
  // En tu programa basta con: import nodemailer from 'nodemailer';
  const { default: nodemailer } = await import('nodemailer').catch((error) => {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    console.error('Falta Nodemailer. Instálalo con: npm install nodemailer');
    process.exit(1);
  });
  const port = Number(SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    // El 465 cifra desde el principio. Los demás empiezan sin cifrar, y aquí
    // se les obliga a cifrar antes de enviar la clave
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
};
const transport = SMTP_HOST ? await createTransport() : undefined;

export async function sendEmail({ to, subject, text, html }) {
  if (transport) {
    await transport.sendMail({ from: SMTP_FROM, to, subject, text, html });
  } else {
    console.log(`\n--- Correo para ${to}: ${subject}\n${text}---\n`);
  }
}
