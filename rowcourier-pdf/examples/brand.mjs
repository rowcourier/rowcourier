// Datos de la empresa, que comparten todos los ejemplos. Cámbialos por los tuyos.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const brand = {
  name: 'Suministros del Norte S.A.S.',
  details: ['NIT 900.000.000-0', 'Barranquilla, Colombia'],
  // PNG o JPEG. Para usar el tuyo, reemplaza logo.png
  logo: await readFile(path.join(import.meta.dirname, 'logo.png')),
  color: '#0f5c7a',
};
