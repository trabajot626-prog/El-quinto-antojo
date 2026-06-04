import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '1234';

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Pool de conexiones a MySQL con reintentos
let pool = null;

async function initializePool() {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '0123456*',
      database: process.env.DB_NAME || 'el_quinto_antojo',
      port: process.env.DB_PORT || 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelayMs: 0,
    });
    
    // Probar conexión
    const connection = await pool.getConnection();
    connection.release();
    await ensureSchema();
    console.log('✅ Conectado a BD exitosamente');
    return true;
  } catch (error) {
    console.error('❌ Error al conectar BD:', error.message);
    return false;
  }
}

async function ensureSchema() {
  const connection = await pool.getConnection();

  try {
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
  } finally {
    connection.release();
  }
}

function parsePositiveNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseNonNegativeInteger(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
}

function normalizePaymentMethod(method) {
  const normalized = String(method || '').toLowerCase();
  return ['efectivo', 'tarjeta', 'ambos'].includes(normalized) ? normalized : 'efectivo';
}

function parseExpenseDate(fecha) {
  if (!fecha) return new Date();
  if (typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return new Date(`${fecha}T12:00:00`);
  }
  return new Date(fecha);
}

// ==================== ENDPOINTS ====================

// POST - Login básico
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }

  if (username !== ADMIN_USER || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }

  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  const token = Buffer.from(`${username}:${expiresAt}`).toString('base64');

  res.json({
    success: true,
    user: { username },
    token,
    expiresAt,
  });
});

// GET - Obtener todos los productos
app.get('/api/productos', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM productos ORDER BY categoria ASC, nombre ASC'
    );
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// POST - Crear producto
app.post('/api/productos', async (req, res) => {
  try {
    const {
      nombre,
      categoria,
      precio,
      descripcion = '',
      stock = 0,
      minimo_stock = 5,
      imagen = null,
      activo = true,
    } = req.body;

    const precioValido = parsePositiveNumber(precio);
    const stockValido = parseNonNegativeInteger(stock);
    const minimoValido = parseNonNegativeInteger(minimo_stock);

    if (!nombre || !categoria || precioValido === null || stockValido === null || minimoValido === null) {
      return res.status(400).json({ error: 'Nombre, categoría, precio, stock y mínimo son requeridos' });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.query(
      `INSERT INTO productos (nombre, categoria, precio, descripcion, stock, minimo_stock, imagen, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre, categoria, precioValido, descripcion, stockValido, minimoValido, imagen, Boolean(activo)]
    );

    const [rows] = await connection.query('SELECT * FROM productos WHERE id = ?', [result.insertId]);
    connection.release();
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

// GET - Obtener un producto por ID
app.get('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM productos WHERE id = ?',
      [id]
    );
    connection.release();
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ error: 'Error al obtener producto' });
  }
});

// GET - Obtener productos por categoría
app.get('/api/productos/categoria/:categoria', async (req, res) => {
  try {
    const { categoria } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT * FROM productos WHERE categoria = ? ORDER BY nombre ASC',
      [categoria]
    );
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener productos por categoría:', error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// PUT - Editar producto
app.put('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM productos WHERE id = ?', [id]);

    if (rows.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const current = rows[0];
    const nombre = req.body.nombre ?? current.nombre;
    const categoria = req.body.categoria ?? current.categoria;
    const descripcion = req.body.descripcion ?? current.descripcion;
    const imagen = req.body.imagen ?? current.imagen;
    const activo = req.body.activo ?? current.activo;
    const precio = req.body.precio === undefined ? Number(current.precio) : parsePositiveNumber(req.body.precio);
    const stock = req.body.stock === undefined ? Number(current.stock) : parseNonNegativeInteger(req.body.stock);
    const minimoStock =
      req.body.minimo_stock === undefined ? Number(current.minimo_stock) : parseNonNegativeInteger(req.body.minimo_stock);

    if (!nombre || !categoria || precio === null || stock === null || minimoStock === null) {
      connection.release();
      return res.status(400).json({ error: 'Datos de producto inválidos' });
    }

    await connection.query(
      `UPDATE productos
       SET nombre = ?, categoria = ?, precio = ?, descripcion = ?, stock = ?, minimo_stock = ?, imagen = ?, activo = ?
       WHERE id = ?`,
      [nombre, categoria, precio, descripcion, stock, minimoStock, imagen, Boolean(activo), id]
    );

    const [updated] = await connection.query('SELECT * FROM productos WHERE id = ?', [id]);
    connection.release();
    res.json(updated[0]);
  } catch (error) {
    console.error('Error al editar producto:', error);
    res.status(500).json({ error: 'Error al editar producto' });
  }
});

// DELETE - Desactivar producto sin romper historial de ventas
app.delete('/api/productos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    const [result] = await connection.query('UPDATE productos SET activo = FALSE WHERE id = ?', [id]);
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});

// PUT - Establecer stock absoluto de un producto
app.put('/api/productos/:id/stock/absolute', async (req, res) => {
  try {
    const { id } = req.params;
    const stock = parseNonNegativeInteger(req.body.stock);

    if (stock === null) {
      return res.status(400).json({ error: 'Stock inválido' });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.query('UPDATE productos SET stock = ? WHERE id = ?', [stock, id]);
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ id, nuevoStock: stock });
  } catch (error) {
    console.error('Error al establecer stock:', error);
    res.status(500).json({ error: 'Error al establecer stock' });
  }
});

// PUT - Actualizar stock de un producto
app.put('/api/productos/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const cantidad = parseNonNegativeInteger(req.body.cantidad);

    if (cantidad === null || cantidad === 0) {
      return res.status(400).json({ error: 'Cantidad inválida' });
    }

    const connection = await pool.getConnection();
    
    // Verificar que hay suficiente stock
    const [producto] = await connection.query(
      'SELECT stock FROM productos WHERE id = ?',
      [id]
    );

    if (producto.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const stockActual = producto[0].stock;
    const nuevoStock = stockActual - cantidad;

    if (nuevoStock < 0) {
      connection.release();
      return res.status(400).json({ error: 'Stock insuficiente' });
    }

    // Actualizar stock
    await connection.query(
      'UPDATE productos SET stock = ? WHERE id = ?',
      [nuevoStock, id]
    );

    connection.release();
    res.json({ id, nuevoStock });
  } catch (error) {
    console.error('Error al actualizar stock:', error);
    res.status(500).json({ error: 'Error al actualizar stock' });
  }
});

// POST - Realizar venta (descontar stock de múltiples productos)
app.post('/api/ventas', async (req, res) => {
  try {
    const { items, total, metodo_pago } = req.body;
    const totalCliente = Number(total);

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Carrito vacío' });
    }

    if (!Number.isFinite(totalCliente) || totalCliente <= 0) {
      return res.status(400).json({ error: 'Total inválido' });
    }

    const connection = await pool.getConnection();

    try {
      await connection.query('START TRANSACTION');

      const detalles = [];
      let totalProductos = 0;

      for (const item of items) {
        const cantidad = parseNonNegativeInteger(item.quantity);

        if (cantidad === null || cantidad === 0) {
          await connection.query('ROLLBACK');
          return res.status(400).json({ error: `Cantidad inválida para producto ${item.id}` });
        }

        const [producto] = await connection.query(
          'SELECT id, nombre, stock, precio, activo FROM productos WHERE id = ? FOR UPDATE',
          [item.id]
        );

        if (producto.length === 0 || !Boolean(producto[0].activo)) {
          await connection.query('ROLLBACK');
          return res.status(404).json({ error: `Producto ${item.id} no encontrado o inactivo` });
        }

        const stockActual = Number(producto[0].stock);
        if (stockActual < cantidad) {
          await connection.query('ROLLBACK');
          return res.status(400).json({ error: `Stock insuficiente para ${producto[0].nombre}` });
        }

        const precioUnitario = Number(producto[0].precio);
        const subtotal = precioUnitario * cantidad;
        totalProductos += subtotal;

        detalles.push({
          productoId: producto[0].id,
          cantidad,
          precioUnitario,
          subtotal,
        });

        await connection.query(
          'UPDATE productos SET stock = stock - ? WHERE id = ?',
          [cantidad, producto[0].id]
        );
      }

      if (totalCliente < totalProductos) {
        await connection.query('ROLLBACK');
        return res.status(400).json({ error: 'El total enviado es menor al valor de los productos' });
      }

      const ahora = new Date();
      const metodoPago = normalizePaymentMethod(metodo_pago);
      const [result] = await connection.query(
        'INSERT INTO ventas (total, metodo_pago, fecha) VALUES (?, ?, ?)',
        [totalCliente, metodoPago, ahora]
      );
      const ventaId = result.insertId;

      for (const item of detalles) {
        await connection.query(
          'INSERT INTO venta_detalles (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)',
          [ventaId, item.productoId, item.cantidad, item.precioUnitario, item.subtotal]
        );
      }

      await connection.query('COMMIT');
      res.json({ success: true, message: 'Venta completada', total: totalCliente, ventaId });
    } catch (error) {
      await connection.query('ROLLBACK');
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error al procesar venta:', error);
    res.status(500).json({ error: 'Error al procesar venta' });
  }
});

// GET - Historial de ventas con detalles
app.get('/api/ventas', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [ventas] = await connection.query(
      'SELECT * FROM ventas ORDER BY fecha DESC LIMIT 100'
    );

    // Obtener detalles para cada venta
    const ventasConDetalles = await Promise.all(
      ventas.map(async (venta) => {
        const [detalles] = await connection.query(
          `SELECT vd.cantidad, vd.precio_unitario, p.nombre 
           FROM venta_detalles vd 
           JOIN productos p ON vd.producto_id = p.id 
           WHERE vd.venta_id = ?`,
          [venta.id]
        );
        return {
          ...venta,
          detalles: detalles || []
        };
      })
    );

    connection.release();
    res.json(ventasConDetalles);
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
});

// GET - Dashboard con métricas del negocio
app.get('/api/dashboard', async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [ventasHoy] = await connection.query(
      `SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS transacciones
       FROM ventas
       WHERE DATE(fecha) = CURDATE()`
    );

    const [gastosHoy] = await connection.query(
      `SELECT COALESCE(SUM(monto), 0) AS total
       FROM gastos
       WHERE DATE(fecha) = CURDATE()`
    );

    const [ventasSemana] = await connection.query(
      `SELECT DATE_FORMAT(fecha, '%Y-%m-%d') AS day, COALESCE(SUM(total), 0) AS amount
       FROM ventas
       WHERE DATE(fecha) >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DATE_FORMAT(fecha, '%Y-%m-%d')
       ORDER BY day ASC`
    );

    const [topProductos] = await connection.query(
      `SELECT p.id, p.nombre AS name, SUM(vd.cantidad) AS qty, SUM(vd.subtotal) AS amount
       FROM venta_detalles vd
       JOIN productos p ON p.id = vd.producto_id
       GROUP BY p.id, p.nombre
       ORDER BY qty DESC, amount DESC
       LIMIT 5`
    );

    connection.release();

    const ventasPorDia = new Map(ventasSemana.map((row) => [row.day, Number(row.amount)]));
    const salesData = [];
    const labelFormatter = new Intl.DateTimeFormat('es-CO', { weekday: 'short' });

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);
      const key = date.toISOString().slice(0, 10);
      salesData.push({
        id: i,
        day: labelFormatter.format(date).replace('.', '').toUpperCase(),
        amount: ventasPorDia.get(key) || 0,
      });
    }

    const totalVentasHoy = Number(ventasHoy[0].total);
    const totalGastosHoy = Number(gastosHoy[0].total);
    const ganancia = totalVentasHoy - totalGastosHoy;
    const margen = totalVentasHoy > 0 ? Math.round((ganancia / totalVentasHoy) * 100) : 0;

    res.json({
      stats: {
        ventasHoy: totalVentasHoy,
        gastosHoy: totalGastosHoy,
        ganancia,
        margen,
        transaccionesHoy: Number(ventasHoy[0].transacciones),
      },
      salesData,
      topProducts: topProductos.map((product) => ({
        id: product.id,
        name: product.name,
        qty: Number(product.qty),
        amount: Number(product.amount),
      })),
    });
  } catch (error) {
    console.error('Error al obtener dashboard:', error);
    res.status(500).json({ error: 'Error al obtener dashboard' });
  }
});

// GET - Obtener gastos
app.get('/api/gastos', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM gastos ORDER BY fecha DESC LIMIT 500');
    connection.release();
    res.json(rows);
  } catch (error) {
    console.error('Error al obtener gastos:', error);
    res.status(500).json({ error: 'Error al obtener gastos' });
  }
});

// POST - Crear gasto
app.post('/api/gastos', async (req, res) => {
  try {
    const { descripcion, monto, tipo = 'otros', fecha } = req.body;
    const montoValido = parsePositiveNumber(monto);

    if (!descripcion || montoValido === null) {
      return res.status(400).json({ error: 'Descripción y monto son requeridos' });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'INSERT INTO gastos (descripcion, monto, tipo, fecha) VALUES (?, ?, ?, ?)',
      [descripcion, montoValido, tipo, parseExpenseDate(fecha)]
    );
    const [rows] = await connection.query('SELECT * FROM gastos WHERE id = ?', [result.insertId]);
    connection.release();
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear gasto:', error);
    res.status(500).json({ error: 'Error al crear gasto' });
  }
});

// PUT - Editar gasto
app.put('/api/gastos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion, monto, tipo, fecha } = req.body;
    const montoValido = parsePositiveNumber(monto);

    if (!descripcion || montoValido === null || !tipo) {
      return res.status(400).json({ error: 'Datos de gasto inválidos' });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'UPDATE gastos SET descripcion = ?, monto = ?, tipo = ?, fecha = ? WHERE id = ?',
      [descripcion, montoValido, tipo, parseExpenseDate(fecha), id]
    );

    if (result.affectedRows === 0) {
      connection.release();
      return res.status(404).json({ error: 'Gasto no encontrado' });
    }

    const [rows] = await connection.query('SELECT * FROM gastos WHERE id = ?', [id]);
    connection.release();
    res.json(rows[0]);
  } catch (error) {
    console.error('Error al editar gasto:', error);
    res.status(500).json({ error: 'Error al editar gasto' });
  }
});

// DELETE - Eliminar gasto
app.delete('/api/gastos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();
    const [result] = await connection.query('DELETE FROM gastos WHERE id = ?', [id]);
    connection.release();

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Gasto no encontrado' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error al eliminar gasto:', error);
    res.status(500).json({ error: 'Error al eliminar gasto' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend funcionando' });
});

// Iniciar servidor
async function start() {
  const connected = await initializePool();
  
  if (!connected) {
    console.error('⚠️  No se pudo conectar a la BD. Reiniciando en 5 segundos...');
    setTimeout(start, 5000);
    return;
  }

  app.listen(PORT, () => {
    console.log(`\n╔═══════════════════════════════════════╗`);
    console.log(`║  ✅ Servidor corriendo correctamente  ║`);
    console.log(`║  http://localhost:${PORT}`.padEnd(39) + '║');
    console.log(`║  BD: ${process.env.DB_NAME}`.padEnd(39) + '║');
    console.log(`╚═══════════════════════════════════════╝\n`);
  });
}

start().catch(error => {
  console.error('Error fatal:', error);
  process.exit(1);
});
