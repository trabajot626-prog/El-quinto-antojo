import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const dbName = process.env.DB_NAME || 'el_quinto_antojo';

function escapeIdentifier(identifier) {
  return `\`${String(identifier).replace(/`/g, '``')}\``;
}

async function ensureIndex(connection, tableName, indexName, createSql) {
  const [rows] = await connection.query(
    `SELECT 1
     FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND INDEX_NAME = ?
     LIMIT 1`,
    [tableName, indexName]
  );

  if (rows.length === 0) {
    await connection.query(createSql);
  }
}

async function seedProductsIfEmpty(connection) {
  const [[{ count }]] = await connection.query('SELECT COUNT(*) AS count FROM productos');

  if (Number(count) > 0) {
    console.log(`[OK] Productos existentes: ${count}. No se duplicaron datos.`);
    return;
  }

  const sql = await fs.readFile(path.join(__dirname, 'database.sql'), 'utf8');
  const start = sql.indexOf('INSERT INTO productos');

  if (start === -1) {
    throw new Error('No se encontro el bloque INSERT INTO productos en database.sql');
  }

  const endMarker = sql.indexOf('-- Crear', start);
  const insertSql = sql
    .slice(start, endMarker === -1 ? undefined : endMarker)
    .trim()
    .replace(/;?\s*$/, ';');

  await connection.query(insertSql);
  console.log('[OK] Productos iniciales cargados.');
}

async function main() {
  const baseConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: Number(process.env.DB_PORT || 3306),
    multipleStatements: false,
  };

  let connection = await mysql.createConnection(baseConfig);
  await connection.query(`CREATE DATABASE IF NOT EXISTS ${escapeIdentifier(dbName)}`);
  await connection.end();

  connection = await mysql.createConnection({
    ...baseConfig,
    database: dbName,
  });

  await connection.query(`
    CREATE TABLE IF NOT EXISTS productos (
      id INT PRIMARY KEY AUTO_INCREMENT,
      nombre VARCHAR(100) NOT NULL,
      categoria VARCHAR(50) NOT NULL,
      precio DECIMAL(10, 2) NOT NULL,
      descripcion TEXT,
      stock INT DEFAULT 50,
      minimo_stock INT DEFAULT 5,
      imagen LONGTEXT,
      activo BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS ventas (
      id INT PRIMARY KEY AUTO_INCREMENT,
      total DECIMAL(10, 2) NOT NULL,
      metodo_pago VARCHAR(20),
      fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS venta_detalles (
      id INT PRIMARY KEY AUTO_INCREMENT,
      venta_id INT NOT NULL,
      producto_id INT NOT NULL,
      cantidad INT NOT NULL,
      precio_unitario DECIMAL(10, 2) NOT NULL,
      subtotal DECIMAL(10, 2) NOT NULL,
      FOREIGN KEY (venta_id) REFERENCES ventas(id),
      FOREIGN KEY (producto_id) REFERENCES productos(id)
    )
  `);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS gastos (
      id INT PRIMARY KEY AUTO_INCREMENT,
      descripcion VARCHAR(150) NOT NULL,
      monto DECIMAL(10, 2) NOT NULL,
      tipo VARCHAR(50) NOT NULL DEFAULT 'otros',
      fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await connection.query('ALTER TABLE productos MODIFY imagen LONGTEXT');
  await ensureIndex(connection, 'productos', 'idx_categoria', 'CREATE INDEX idx_categoria ON productos(categoria)');
  await ensureIndex(connection, 'productos', 'idx_activo', 'CREATE INDEX idx_activo ON productos(activo)');
  await seedProductsIfEmpty(connection);

  await connection.end();
  console.log(`[OK] Base de datos lista: ${dbName}`);
}

main().catch((error) => {
  console.error('[ERROR] No se pudo preparar la base de datos.');
  console.error(error.message);
  process.exit(1);
});
