// Recibe un Excel desde una web, lo valida y responde con el resultado.
// Necesita Express: npm install express
// Uso: node express-server.mjs
//
// Solo recibe archivos: no tiene una página que abrir en el navegador. Para
// enviarle productos.xlsx, ejecuta en otra ventana, en una sola línea:
//   curl.exe -H "Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" --data-binary "@productos.xlsx" http://localhost:3000/productos/validar
// En Linux o macOS, escribe curl en lugar de curl.exe.
//
// Desde una web se envía el archivo como cuerpo de la petición:
//   const [file] = document.querySelector('input[type=file]').files;
//   await fetch('/productos/validar', {
//     method: 'POST',
//     headers: { 'Content-Type': file.type },
//     body: file,
//   });
import { RowcourierError, parseExcel } from 'rowcourier';
import { columns } from './columns.mjs';

// En tu programa basta con: import express from 'express';
const { default: express } = await import('express').catch((error) => {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  console.error('Falta Express. Instálalo con: npm install express');
  process.exit(1);
});

const XLSX_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const app = express();

// En una aplicación real, comprueba antes que el usuario tenga permiso
app.post(
  '/productos/validar',
  express.raw({ type: XLSX_TYPE, limit: MAX_FILE_SIZE }),
  async (request, response) => {
    if (!Buffer.isBuffer(request.body)) {
      response.status(415).json({ message: 'Envía un archivo .xlsx' });
      return;
    }
    try {
      const result = await parseExcel(request.body, {
        columns,
        maxErrors: 100,
        limits: { maxFileSize: MAX_FILE_SIZE, maxRows: 10_000 },
      });
      response.status(result.ok ? 200 : 422).json({
        validRows: result.rows.length,
        totalRows: result.totalRows,
        errorCount: result.errorCount,
        errors: result.errors,
      });
    } catch (error) {
      if (!(error instanceof RowcourierError)) {
        console.error(error);
        response.status(500).json({ message: 'No se pudo leer el archivo' });
        return;
      }
      // El mensaje está pensado para quien subió el archivo
      response.status(400).json({ code: error.code, message: error.message });
    }
  },
  // Errores al recibir el archivo. Sin esto, Express puede mostrar rutas
  // internas del servidor. Necesita los cuatro parámetros
  (error, request, response, next) => {
    if (response.headersSent) {
      next(error);
      return;
    }
    if (error.type === 'entity.too.large') {
      response.status(413).json({ message: 'El archivo supera los 5 MB' });
      return;
    }
    console.error(error);
    response.status(400).json({ message: 'No se pudo recibir el archivo' });
  },
);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Escuchando en http://localhost:${port}`));
