# Historial de cambios

Las versiones siguen el [versionado semántico](https://semver.org/lang/es/).

## 1.0.0 (30 de diciembre de 2026)

Primera versión final. Las funciones no cambian desde la 1.0.0-rc.1.

- Incluye su licencia, en `LICENSE.md`.

## 1.0.0-rc.1 (sin publicar)

Versión candidata a la 1.0. Las funciones no cambian desde la 0.1.0-beta.6.

- README: qué añade la edición Professional.

## 0.1.0-beta.6 (sin publicar)

- Comando `npx --no rowcourier columns <tabla>`: crea un archivo con las columnas de una tabla de MySQL.
- Con `--query <consulta.sql>`, crea las de una consulta, sin ejecutarla.

## 0.1.0-beta.5 (sin publicar)

- **Nuevo nombre:** ExcelPro pasa a llamarse Rowcourier. El paquete es `rowcourier`, y la clase de los errores, `RowcourierError`. Las funciones y las opciones no cambian.
- Compatible con MySQL 8.4: un texto con caracteres que la columna no puede guardar indica su fila y su columna, como en los demás servidores.
- Ejemplo `export-query.mjs`: exportar a Excel el resultado de una consulta de MySQL.
- Referencia: qué tipo de columna usar según la tabla.
- El ejemplo de Express indica cómo instalarlo si falta.
- Node.js atiende otras tareas durante las lecturas e importaciones largas, sin pausas apreciables.

## 0.1.0-beta.4 (sin publicar)

- README: cómo adaptar las columnas de los ejemplos a tu propia tabla.

## 0.1.0-beta.3 (sin publicar)

- README: cómo crear la base de datos de prueba, activar el modo estricto y usar títulos distintos de los nombres de la tabla.
- El ejemplo de importación activa el modo estricto en sus conexiones.

## 0.1.0-beta.2 (sin publicar)

- Compatible con MariaDB, probado con las versiones 10.4 y 11.8. Sus rechazos indican la columna, como los de MySQL.
- README: qué se ejecuta y qué es solo explicación, ejemplo completo con `require` y pasos para importar a MySQL.
- Ejemplos: ayuda si falta `MYSQL_URL` o el servidor no responde, y cómo enviar un archivo al de Express.

## 0.1.0-beta.1 (sin publicar)

Primera versión de ExcelPro Community:

- `readExcel`: lee una hoja sin convertir sus datos.
- `defineColumns` y `parseExcel`: validan y convierten los datos según sus columnas.
- `writeExcel` y `writeExcelTo`: exportan registros a un `Buffer`, un archivo o un stream.
- `previewImport`: compara un archivo con una tabla de MySQL, sin escribir en ella.
- `importToMysql`: inserta hasta 1.000 registros en una transacción, todos o ninguno.
