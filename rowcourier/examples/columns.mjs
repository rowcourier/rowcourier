// Columnas que comparten todos los ejemplos.
import { defineColumns } from 'rowcourier';

export const columns = defineColumns({
  codigo: {
    header: 'Código',
    type: 'string',
    required: true,
    maxLength: 20,
    unique: true,
  },
  nombre: { header: 'Nombre', type: 'string', required: true, maxLength: 100 },
  precio: {
    header: 'Precio',
    type: 'decimal',
    required: true,
    scale: 2,
    min: 0,
    numberFormat: '#,##0.00',
  },
  alta: { header: 'Fecha de alta', type: 'date', format: 'DD/MM/YYYY' },
});
