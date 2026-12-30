-- Tabla de los ejemplos. Rowcourier no crea ni modifica tablas: créala tú.
CREATE TABLE productos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10, 2) NOT NULL,
  alta DATE NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
