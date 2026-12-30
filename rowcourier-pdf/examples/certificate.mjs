// Crea un certificado para cada asistente de un curso.
// Uso: node certificate.mjs
import { renderPdfTo } from 'rowcourier-pdf';
import { brand } from './brand.mjs';

const attendees = [
  { code: 'CERT-0001', name: 'Luis Ejemplo' },
  { code: 'CERT-0002', name: 'María Peña' },
];

for (const { code, name } of attendees) {
  const certificate = {
    type: 'custom',
    title: 'Certificado de asistencia',
    subtitle: code,
    blocks: [
      { type: 'text', text: 'Se certifica que' },
      { type: 'text', text: name, style: 'heading' },
      {
        type: 'text',
        text: 'asistió al curso «Seguridad en alturas», de 40 horas, realizado en Barranquilla del 7 al 11 de diciembre de 2026.',
      },
      {
        type: 'text',
        text: 'Expedido el 30 de diciembre de 2026.',
        style: 'muted',
      },
      // Con la opción image se añade la firma escaneada, como PNG o JPEG
      {
        type: 'signatures',
        people: [{ name: 'Ana Ejemplo', role: 'Directora' }],
      },
      {
        type: 'qr',
        content: `https://example.com/verificar/${code}`,
        label: 'Verificar',
      },
    ],
  };
  // El nombre del archivo sale del código, no de un dato que escriba otra persona
  const result = await renderPdfTo(`${code}.pdf`, certificate, {
    brand,
    page: { orientation: 'landscape' },
  });
  if (result.ok) {
    console.log(`Se creó ${code}.pdf`);
  } else {
    for (const { location, message } of result.errors) {
      console.error(`${code}. ${location}: ${message}`);
    }
    process.exitCode = 1;
  }
}
