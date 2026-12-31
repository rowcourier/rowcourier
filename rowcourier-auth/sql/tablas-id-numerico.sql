-- Tablas de Rowcourier Auth para una tabla de usuarios propia con id numérico.
-- Se usan con la opción users: { table: 'usuarios', id: 'number' }.
--
-- Antes de ejecutarlas:
--   1. Cambia "usuarios" por el nombre de tu tabla.
--   2. Pon en user_id el mismo tipo que tiene su columna id. Por ejemplo,
--      INT, INT UNSIGNED o BIGINT UNSIGNED.
--   3. El correo de tu tabla debe tener un índice UNIQUE.
--   4. Añade a tu tabla las columnas que le falten:
--      email_verified TINYINT(1) NOT NULL DEFAULT 0
--      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
--      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)

CREATE TABLE auth_accounts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  provider_id VARCHAR(50) NOT NULL,
  account_id VARCHAR(100) NOT NULL,
  password VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  UNIQUE KEY auth_accounts_user (user_id, provider_id),
  CONSTRAINT auth_accounts_user_fk FOREIGN KEY (user_id)
    REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE auth_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  token VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  ip_address VARCHAR(45) NULL,
  user_agent VARCHAR(500) NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  UNIQUE KEY auth_sessions_token (token),
  KEY auth_sessions_expires (expires_at),
  CONSTRAINT auth_sessions_user_fk FOREIGN KEY (user_id)
    REFERENCES usuarios (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE auth_verifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  identifier VARCHAR(190) COLLATE utf8mb4_bin NOT NULL,
  value VARCHAR(255) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  KEY auth_verifications_identifier (identifier),
  KEY auth_verifications_value (value),
  KEY auth_verifications_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Intentos fallidos, para los límites. No contiene correos ni direcciones.
CREATE TABLE auth_attempts (
  id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  attempts INT UNSIGNED NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  KEY auth_attempts_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
