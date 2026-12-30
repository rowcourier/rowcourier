# Bibliotecas de terceros

Rowcourier PDF usa estas bibliotecas. npm las instala por separado, sin cambios, y cada una conserva su licencia.

| Biblioteca | Uso | Licencia |
|---|---|---|
| [pdfmake](https://github.com/bpampuch/pdfmake) | Crear el PDF | MIT |
| [fontkit](https://github.com/foliojs/fontkit) | Leer las fuentes y medir los textos | MIT |

Ambas instalan a su vez otras bibliotecas, cuyas licencias están en sus carpetas de `node_modules`.

La fuente Roboto se instala con pdfmake y queda incorporada en cada PDF que se crea con ella. Su licencia, la [SIL Open Font License 1.1](https://openfontlicense.org), permite usarla en documentos comerciales.
