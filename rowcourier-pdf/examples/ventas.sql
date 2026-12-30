-- Datos inventados para report-mysql.mjs. Ejecútalo en una base de datos vacía.
CREATE TABLE ventas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  factura VARCHAR(20) NOT NULL UNIQUE,
  fecha DATE NOT NULL,
  cliente VARCHAR(100) NOT NULL,
  valor DECIMAL(12, 2) NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

INSERT INTO ventas (factura, fecha, cliente, valor) VALUES
  ('FV-000001', '2026-01-15', 'Comercial La Peña', 1250000.50),
  ('FV-000002', '2026-01-16', 'Ferretería El Faro', 980000.00),
  ('FV-000003', '2026-02-02', 'Papelería Central', 415300.25);
