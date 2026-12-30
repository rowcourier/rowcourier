// Crea una cotización y la muestra en el navegador.
// Necesita Express: npm install express
// Uso: node express-server.mjs
// Después, abre http://localhost:3000/cotizaciones/COT-0001
import { renderPdf, RowcourierPdfError } from 'rowcourier-pdf';
import { brand } from './brand.mjs';

// En tu programa basta con: import express from 'express';
const { default: express } = await import('express').catch((error) => {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  console.error('Falta Express. Instálalo con: npm install express');
  process.exit(1);
});

// En tu programa, los datos vienen de tu base de datos
const quotations = new Map([
  [
    'COT-0001',
    {
      type: 'quotation',
      number: 'COT-0001',
      date: '2026-12-30',
      currency: 'COP',
      customer: { name: 'Comercial La Peña Ltda.' },
      tax: { label: 'IVA', rate: 19 },
      items: [{ description: 'Teclado', quantity: 2, price: '189900.00' }],
    },
  ],
]);

const app = express();

// En una aplicación real, comprueba antes que el usuario tenga permiso
app.get('/cotizaciones/:number', async (request, response) => {
  const quotation = quotations.get(request.params.number);
  if (!quotation) {
    response.status(404).json({ message: 'La cotización no existe' });
    return;
  }
  try {
    const result = await renderPdf(quotation, { brand });
    if (!result.ok) {
      // Los datos guardados tienen errores: se indica dónde está cada uno
      response.status(422).json({ errors: result.errors });
      return;
    }
    response
      .status(200)
      .set({
        'Content-Type': 'application/pdf',
        // Con attachment en lugar de inline, se descarga
        'Content-Disposition': `inline; filename="${quotation.number}.pdf"`,
      })
      .send(Buffer.from(result.pdf));
  } catch (error) {
    const isTooLarge =
      error instanceof RowcourierPdfError &&
      error.code === 'DOCUMENT_TOO_LARGE';
    if (!isTooLarge) console.error(error);
    response
      .status(isTooLarge ? 413 : 500)
      .json({ message: 'No se pudo crear el PDF' });
  }
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Escuchando en http://localhost:${port}`));
