# Backend - El Quinto Antojo

Backend profesional con Express.js y MySQL para gestionar productos, ventas e inventario.

## 🚀 Instalación Rápida

### Paso 1: Instalar dependencias
```bash
cd backend
npm install
```

### Paso 2: Configurar MySQL

**Opción A: Si ya tienes MySQL instalado**
1. Abre MySQL Workbench o línea de comandos
2. Ejecuta el archivo `database.sql` completo
3. Edita `.env` con tus credenciales:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tucontraseña
DB_NAME=el_quinto_antojo
DB_PORT=3306
```

**Opción B: Si NO tienes MySQL**
1. Descarga: https://dev.mysql.com/downloads/mysql/
2. Instala (usa contraseña vacía para facilitar, o anótala)
3. Luego ejecuta `database.sql`

### Paso 3: Ejecutar servidor
```bash
npm run dev
```

Deberías ver:
```
✅ Servidor corriendo en http://localhost:5001
📊 BD: el_quinto_antojo
```

---

## 📡 API Endpoints

### Productos
- **GET** `/api/productos` - Obtener todos
- **GET** `/api/productos/:id` - Obtener uno por ID
- **GET** `/api/productos/categoria/:categoria` - Por categoría
- **PUT** `/api/productos/:id/stock` - Actualizar stock

### Ventas
- **POST** `/api/ventas` - Registrar venta
- **GET** `/api/ventas` - Historial de ventas

### Health
- **GET** `/api/health` - Verificar servidor

---

## 📊 Variables de entorno (.env)
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=el_quinto_antojo
DB_PORT=3306
PORT=5001
NODE_ENV=development
```

---

## 🛠️ Troubleshooting

**Error: "Access denied for user 'root'@'localhost'"**
- Verifica usuario y contraseña en `.env`

**Error: "Unknown database 'el_quinto_antojo'"**
- Ejecuta `database.sql` en MySQL Workbench

**Puerto 5001 en uso**
- Cambia `PORT` en `.env`

---

## 📝 Próximos pasos
1. El frontend se conectará a `http://localhost:5001`
2. Ya no usará datos locales, todo viene de la BD
3. Stock se actualiza automáticamente en BD con cada venta
