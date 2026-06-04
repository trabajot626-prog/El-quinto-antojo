import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
});

async function resetProduction() {
  try {
    const connection = await pool.getConnection();

    console.log('🔍 Verificando datos actuales...\n');
    
    const [productos] = await connection.execute(
      'SELECT id, nombre, categoria, stock, minimo_stock FROM productos ORDER BY categoria, nombre'
    );

    console.log('📊 PRODUCTOS ACTUALES:');
    console.log('='.repeat(80));
    productos.forEach(p => {
      console.log(`${p.id.toString().padStart(2)} | ${p.nombre.padEnd(30)} | ${p.categoria.padEnd(15)} | Stock: ${p.stock.toString().padStart(3)} | Mín: ${p.minimo_stock}`);
    });
    console.log('='.repeat(80));
    console.log(`Total de productos: ${productos.length}\n`);

    // Resetear stocks a valores apropiados para producción
    console.log('✏️  Actualizando stocks a valores de producción...\n');

    const updates = {
      'Bebidas': 80,        // Mayor stock para bebidas
      'Cono': 40,           // Stock medio
      'Burritos': 50,       // Stock medio-alto
      'Perro Caliente': 35, // Stock medio
      'Picada': 30,         // Stock bajo-medio
      'Brochetas': 25,      // Stock bajo
      'Patacon': 40,        // Stock medio
      'Asados': 20,         // Stock bajo
    };

    for (const [categoria, stock] of Object.entries(updates)) {
      await connection.execute(
        'UPDATE productos SET stock = ? WHERE categoria = ?',
        [stock, categoria]
      );
      console.log(`✅ ${categoria.padEnd(15)} → Stock: ${stock}`);
    }

    // Limpiar ventas anteriores de prueba
    console.log('\n🗑️  Limpiando historial de ventas de prueba...\n');
    
    const [ventas] = await connection.execute('SELECT COUNT(*) as count FROM ventas');
    if (ventas[0].count > 0) {
      await connection.execute('DELETE FROM venta_detalles WHERE venta_id IN (SELECT id FROM ventas)');
      await connection.execute('DELETE FROM ventas');
      console.log(`✅ Eliminadas ${ventas[0].count} ventas de prueba`);
    }

    // Limpiar gastos anteriores de prueba
    console.log('\n🗑️  Limpiando historial de gastos de prueba...\n');
    const [gastos] = await connection.execute('SELECT COUNT(*) as count FROM gastos');
    if (gastos[0].count > 0) {
      await connection.execute('DELETE FROM gastos');
      console.log(`✅ Eliminados ${gastos[0].count} gastos de prueba`);
    }

    console.log('\n✨ VERIFICANDO CAMBIOS:\n');
    const [productosNuevos] = await connection.execute(
      'SELECT id, nombre, categoria, stock FROM productos ORDER BY categoria, nombre'
    );

    productosNuevos.forEach(p => {
      console.log(`${p.id.toString().padStart(2)} | ${p.nombre.padEnd(30)} | ${p.categoria.padEnd(15)} | Stock: ${p.stock.toString().padStart(3)}`);
    });

    console.log('\n✅ Base de datos resetada y lista para producción');
    console.log('🚀 El sistema está listo para usarse en el negocio\n');

    connection.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

resetProduction();
