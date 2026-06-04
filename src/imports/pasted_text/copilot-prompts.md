# 🤖 PROMPTS PARA COPILOT/CLAUDE/IA GENERATIVA

## 📌 CÓMO USAR ESTE DOCUMENTO

Este documento contiene **prompts listos para usar** con:
- **GitHub Copilot** (en VS Code)
- **Claude/ChatGPT** (vía web)
- **Herramientas IA de diseño** (Figma + AI, Adobe Express, etc.)

### Instrucciones:
1. Copia el prompt completo de abajo
2. Pégalo en tu herramienta IA (Copilot Chat, Claude, etc.)
3. Especifica el formato de salida deseado
4. Obtén el diseño o el código

---

## 🎨 PROMPT GENERAL PARA TODAS LAS PANTALLAS

```
Eres un diseñador UX/UI experto en sistemas de punto de venta.
Trabajas para El Quinto Antojo, un restaurante de comidas rápidas.

Genera un diseño visual completo para [NOMBRE PANTALLA] siguiendo estos requisitos:

ESTILOS GENERALES:
- Tema: Dark Mode (fondo muy oscuro)
- Fondo principal: #131313 (negro)
- Colores: Rojo/Naranja/Dorado (colores cálidos)
- Tipografía: Be Vietnam Pro (contenido), JetBrains Mono (números)
- Estilo: Moderno, limpio, corporate

REQUISITOS DE DISEÑO:
1. Proporciona una descripción textual detallada del layout
2. Incluye ASCII art o diagrama en bloques si es posible
3. Especifica cada componente: botones, inputs, tablas, etc.
4. Indica colores exactos (hex) para cada elemento
5. Proporciona medidas relativas (ancho, alto, padding)
6. Describe hover states y estados interactivos
7. Incluye ejemplos de datos de prueba
8. Sigue Material Design principles
9. Responsive en desktop (1024px+), tablet (768px+), mobile (375px+)

EXPORTAR COMO:
- Descripción JSON con estructura de componentes
- Código React/Vue si se requiere
- CSS/Tailwind si se especifica
- Stitch-compatible format

[PANTALLA ESPECÍFICA]
```

---

## 🖼️ PROMPT 1: LOGIN SCREEN

**COPIA Y PEGA ESTO EN TU IA:**

```
Eres un diseñador UX/UI de apps de punto de venta.

DISEÑA LA PANTALLA DE LOGIN para El Quinto Antojo

REQUISITOS:
- Nombre empresa: "El Quinto Antojo"
- Subtítulo: "Sistema de Punto de Venta"
- Usuario: admin
- Contraseña: 1234
- Tema: Dark mode

ESPECIFICACIÓN VISUAL:

COLORES:
- Fondo primario: #131313 (negro)
- Gradiente: de #131313 a #2a0a0a (rojo oscuro)
- Primario (botones): #ffb3b1 (rojo pastel)
- Primario hover: #ff8f8d (rojo más oscuro)
- Texto: #e5e2e1 (blanco grisáceo)
- Error: #ff5a5f (rojo brillante)

LAYOUT:
┌──────────────────────────────────────┐
│    Gradiente oscuro (1280x720)       │
│                                      │
│       ┌──────────────────────┐      │
│       │   🍔 El Quinto        │      │
│       │      Antojo           │      │
│       │                       │      │
│       │ Sistema de Punto      │      │
│       │ de Venta              │      │
│       │                       │      │
│       │ [👤 Usuario]          │      │
│       │ [🔒 Contraseña]       │      │
│       │                       │      │
│       │ [INICIAR SESIÓN]      │      │
│       │                       │      │
│       │ © 2026 El Quinto      │      │
│       └──────────────────────┘      │
│                                      │
└──────────────────────────────────────┘

COMPONENTES:

1. CONTENEDOR PRINCIPAL:
   - Centrado horizontalmente
   - Ancho máximo: 400px
   - Fondo: rgba(20, 20, 20, 0.95) con backdrop blur
   - Padding: 40px
   - Border-radius: 16px
   - Sombra: drop-shadow con color primario

2. LOGO/TÍTULO:
   - Fuente: Anton, 48px, bold
   - Color: #ffb3b1
   - Alineación: center
   - Margin-bottom: 8px
   - Puede incluir emoji 🍔

3. SUBTÍTULO:
   - Fuente: Be Vietnam Pro, 14px
   - Color: #e4bebc
   - Alineación: center
   - Margin-bottom: 32px

4. INPUT USUARIO:
   - Placeholder: "Usuario"
   - Ícono izquierda: Material Symbols "person"
   - Altura: 44px
   - Padding: 12px 16px
   - Fondo: #20201f
   - Border: 1px #353535
   - Border-radius: 8px
   - Margin-bottom: 16px
   - Focus: border color #ffb3b1
   - Fuente: Be Vietnam Pro, 14px

5. INPUT CONTRASEÑA:
   - Placeholder: "Contraseña"
   - Ícono izquierda: Material Symbols "lock"
   - Tipo: password
   - Altura: 44px
   - Padding: 12px 16px
   - Fondo: #20201f
   - Border: 1px #353535
   - Border-radius: 8px
   - Margin-bottom: 24px
   - Focus: border color #ffb3b1
   - Mostrar/Ocultar password toggle (ícono derecha)

6. BOTÓN INICIAR SESIÓN:
   - Texto: "INICIAR SESIÓN"
   - Fuente: Be Vietnam Pro, 14px, bold
   - Fondo: #ffb3b1
   - Texto: #680011
   - Altura: 48px
   - Ancho: 100% (full-width)
   - Border-radius: 8px
   - Margin-bottom: 16px
   - Hover: background #ff8f8d
   - Active: background #ff6b68
   - Cursor: pointer

7. MENSAJE ERROR (oculto por defecto):
   - Texto: mensaje de error
   - Color: #ff5a5f
   - Fuente: Be Vietnam Pro, 12px
   - Margin-bottom: 16px
   - Ícono: Material Symbols "error"
   - Visible: condicional si login falla

8. FOOTER:
   - Texto: "© 2026 El Quinto Antojo"
   - Fuente: Be Vietnam Pro, 12px
   - Color: #e4bebc
   - Alineación: center
   - Margin-top: 24px

COMPORTAMIENTOS:
- Click en Iniciar: valida campos requeridos
- Si vacío: muestra error "Campo requerido"
- Si credenciales incorrectas: muestra error rojo, limpia password
- Si correcto: transición suave a dashboard, guarda sesión

RESPONSIVE:
- Desktop (1024px+): 400px ancho
- Tablet (768px+): 350px ancho
- Mobile (375px+): 90% viewport, min-width 320px

EXPORTAR COMO:
- Descripción JSON con estructura de componentes
- Para Stitch: formato component-based
- Para Figma: con Auto Layout
- Código React: funcional con validaciones

DATOS DE EJEMPLO:
Usuario: admin
Contraseña: 1234
Error posible: "Usuario o contraseña incorrectos"
```

**SALIDA ESPERADA:**

El IA debería proporcionar:
1. Descripción textual detallada
2. Especificación JSON con componentes
3. Código React o descripción Figma
4. Assets necesarios (iconos, fuentes)

---

## 🖼️ PROMPT 2: DASHBOARD

**COPIA Y PEGA ESTO:**

```
DISEÑA EL DASHBOARD principal de El Quinto Antojo

CONTEXTO:
- Usuario conectado: admin
- Hora: 15:32
- Objetivo: Ver estadísticas del día y navegar a otras pantallas

ESTRUCTURA GENERAL:
┌─ SIDEBAR (240px) ─┬─ CONTENIDO PRINCIPAL ─────────────┐
│                   │                                    │
│ LOGO & MENU       │ DASHBOARD ESTADÍSTICAS             │
│                   │ - 4 tarjetas con métricas          │
│ • Dashboard ✓     │ - Gráfico de ventas (7 días)       │
│ • Venta           │ - Top 5 productos                  │
│ • Menú            │ - Acciones rápidas                 │
│ • Inventario      │                                    │
│ • Gastos          │                                    │
│ • Historial       │                                    │
│ • Cerrar Sesión   │                                    │
│                   │                                    │
│ admin             │                                    │
│ Hoy 15:32         │                                    │
│                   │                                    │
└───────────────────┴────────────────────────────────────┘

COLORES:
- Fondo: #131313
- Sidebar: #131313, border-right: 1px #353535
- Superficie: #20201f
- Primario: #ffb3b1
- Texto: #e5e2e1

SIDEBAR COMPONENTES:
1. Logo: "El Quinto Antojo" (Anton, 32px, primario, centrado)
2. Menu items (altura 44px cada uno):
   - Material Symbols icon (18px)
   - Texto (Be Vietnam Pro, 14px)
   - Item activo: border-left 4px #ffb3b1, bg #20201f
3. Separador (1px #353535, margin 8px 0)
4. Sección usuario (bottom, padding 16px):
   - Avatar: 40px circular con iniciales "AD"
   - Nombre: "admin" (14px, bold)
   - Última sesión: "Hoy 15:32" (12px, gris)

CONTENIDO PRINCIPAL:

TARJETAS ESTADÍSTICAS (Grid 4 columnas):
┌──────┬──────┬──────┬──────┐
│Vent.│Gastos│Ganad.│Marg. │
│$450K│$80K  │$370K │82.2% │
│+15% │      │      │      │
└──────┴──────┴──────┴──────┘

Cada tarjeta:
- Fondo: #20201f, padding: 16px, border-radius: 12px
- Ícono: 32px, primario (#ffb3b1), top-right
- Label: "Ventas Hoy" (Be Vietnam Pro 14px, gris)
- Valor: "$450,000" (JetBrains Mono 28px, bold, primario)
- Cambio: "+15% vs ayer" (12px, verde si positivo)

GRÁFICO VENTAS (Líneas, últimos 7 días):
- Ancho: 100%, altura: 250px
- Eje X: Lun, Mar, Mié, Jue, Vie, Sab, Dom
- Eje Y: Montos ($0, $500K, $1M, $1.5M)
- Línea: #ffb3b1, grosor 2px
- Grid: punteado, #353535
- Puntos: círculos pequeños al pasar el ratón
- Tooltip: muestra valor exacto

TOP PRODUCTOS (Tabla pequeña, 5 filas):
┌───┬──────────────┬──────┬────────┐
│ # │ Nombre       │ Qty  │ Monto  │
├───┼──────────────┼──────┼────────┤
│ 1 │ Burrito Pepp.│  25  │ $450K  │
│ 2 │ Cono Hi Five │  18  │ $216K  │
│ 3 │ Picada       │  12  │ $240K  │
│ 4 │ Cono Hi Five │  10  │ $120K  │
│ 5 │ Coca Cola L  │   8  │ $ 44K  │
└───┴──────────────┴──────┴────────┘

Encabezado: bg #2a2a2a, padding 12px
Filas: altura 40px, fuente 12px
Hover: bg #2a2a2a

ACCIONES RÁPIDAS (Botones):
- [Venta Rápida] [Nuevo Gasto] [Inventario] [Historial]
- Botones primarios, 44px alto

ESPECIFICACIONES TÉCNICAS:
- Ancho pantalla: 1280px+ (desktop)
- Sidebar: 240px fixed
- Contenido: calc(100% - 240px)
- Padding contenido: 24px
- Grid tarjetas: auto-fit, minmax(240px, 1fr)
- Gráfico: responsive, max-width 100%

RESPONSIVE:
- Desktop (1024px+): layout completo
- Tablet (768px+): sidebar colapsado
- Mobile: no soportado

EXPORTAR COMO:
- JSON con estructura de componentes
- Para Stitch: componentes reutilizables
- Código React: con Chart.js o similar
```

---

## 🛒 PROMPT 3: PUNTO DE VENTA

**COPIA Y PEGA ESTO:**

```
DISEÑA LA PANTALLA DE PUNTO DE VENTA de El Quinto Antojo

ESTRUCTURA 3 COLUMNAS:
┌─ SIDEBAR ─┬─ PRODUCTOS ───────────┬─ CARRITO ──────┐
│           │ [Búsqueda]            │               │
│ Dashboard │ [Categorías]          │ CARRITO        │
│ Venta ✓   │                       │                │
│ ...       │ ┌─────────────────┐   │ 1. Burrito     │
│           │ │ [TARJETA PROD]  │   │    x2 = $36K   │
│           │ │ $18,000         │   │                │
│           │ │ [-] 0 [+]       │   │ 2. Coca 1.5L   │
│           │ └─────────────────┘   │    x1 = $8K    │
│           │                       │                │
│           │ [Más productos...]    │ SUBTOTAL:      │
│           │                       │ $44,000        │
│           │                       │ IVA: $8,360    │
│           │                       │ TOTAL: $52,360│
│           │                       │                │
│           │                       │ Pago: $52,360 │
│           │                       │                │
│           │                       │ [Efectivo]     │
│           │                       │ [Tarjeta]      │
│           │                       │                │
│           │                       │ [COBRAR]       │
│           │                       │ [CANCELAR]     │
│           │                       │                │
└───────────┴───────────────────────┴────────────────┘

BÚSQUEDA:
- Input: placeholder "Buscar plato...", ícono search
- Ancho: 100%, altura: 44px
- Actualiza grid en tiempo real

CATEGORÍAS (TABS):
- [Todos] [Burritos] [Platos] [Bebidas] [Asados] [Brochetas]
- Tab activo: bg #ffb3b1, text #680011
- Altura: 36px cada uno

GRID PRODUCTOS (Centro):
- Columnas: 3 responsive (2 en tablet, 1 en mobile)
- Gap: 16px
- Ancho tarjeta: 240px
- Alto tarjeta: 280px

TARJETA PRODUCTO:
┌─────────────────────────┐
│    [IMAGEN 180px]       │
├─────────────────────────┤
│ Burrito Peppa           │  (Be Vietnam Pro 14px bold)
│ Tortilla, cerdo, queso… │  (12px gris, 2 líneas)
├─────────────────────────┤
│       $18,000           │  (JetBrains Mono 16px primario)
│   [-] 0 [+]             │  (Spinner cantidad)
└─────────────────────────┘

Fondo tarjeta: #20201f
Border-radius: 12px
Hover: box-shadow con primario
Click [+]: agrega 1 al carrito

CARRITO (Sidebar derecho, 280px):
- Bg: #20201f, border-left: 1px #353535
- Padding: 16px
- Posición: fixed right o flex

Encabezado: "CARRITO DE COMPRA" (bold)

Cada item del carrito:
├─ Nombre: 14px bold
├─ Cantidad: "x2" (JetBrains Mono)
├─ Precio: primario (JetBrains Mono)
└─ [X] Botón eliminar (rojo hover)

Separador: 1px #353535

Resumen:
├─ SUBTOTAL: $44,000 (JetBrains Mono)
├─ IVA 19%: $8,360 (JetBrains Mono)
├─ TOTAL: $52,360 (JetBrains Mono 20px bold primario)

Campo Pago:
- Input: "$52,360" (editable si se cambia monto)
- Altura: 44px

Botones Pago:
- [Efectivo] [Tarjeta] [Ambos] (tabs/buttons, altura 40px)

Campo Cambio:
- Readonly: "$0" (JetBrains Mono, calcula auto)

Botones Acción:
- [COBRAR]: 44px, bg #4caf50, full-width, margin-top 8px
- [CANCELAR]: 44px, bg #666, full-width

COMPORTAMIENTOS:
- Búsqueda: filtra en tiempo real
- Click [+] en tarjeta: agrega al carrito
- Spinner en carrito: permite cambiar cantidad
- Carrito vacío: muestra "Carrito vacío"
- Total actualiza automáticamente
- Cambio calcula automático
- Click [COBRAR]: guarda venta, limpia carrito

RESPONSIVE:
- Desktop: 3 columnas layout
- Tablet: 2 columnas, carrito más pequeño
- Mobile: 1 columna, carrito en modal

COLORES:
- Fondo: #131313
- Productos: #20201f
- Primario: #ffb3b1
- Éxito (Cobrar): #4caf50
- Error: #ff5a5f
```

---

## 📋 PROMPT 4: GESTIÓN DE MENÚ

**COPIA Y PEGA ESTO:**

```
DISEÑA LA PANTALLA DE GESTIÓN DE MENÚ de El Quinto Antojo

COMPONENTES PRINCIPALES:

1. BARRA SUPERIOR:
   - Input búsqueda: "Buscar plato..." (200px ancho)
   - Dropdown categoría: "Todas" ▼
   - Botón primario: "+ Agregar Plato" (44px alto)

2. TABLA PRODUCTOS:
   Columnas: ID | Nombre | Categoría | Precio | Stock | Estado | Acciones

   Datos de ejemplo:
   ┌────┬──────────────┬──────────┬────────┬───────┬────────────┬──────────────┐
   │ ID │ Nombre       │ Cat.     │ Precio │Stock  │ Estado     │ Acciones     │
   ├────┼──────────────┼──────────┼────────┼───────┼────────────┼──────────────┤
   │ 1  │ Burrito      │ Burrito  │$18,000 │  45   │ Disponible │ E D Delete   │
   │    │ Peppa        │          │        │       │   ✓        │ 🖊 ⊘ ✕       │
   ├────┼──────────────┼──────────┼────────┼───────┼────────────┼──────────────┤
   │ 2  │ Cono Hi Five │ Cono     │$12,000 │  60   │ Disponible │ E D Delete   │
   └────┴──────────────┴──────────┴────────┴───────┴────────────┴──────────────┘

TABLA ESPECIFICACIONES:
- Ancho: 100%
- Altura fila: 48px
- Encabezado: bg #2a2a2a, padding 12px
- Filas alternadas: transparent, #20201f
- Hover: bg #2a2a2a
- Fuente: Be Vietnam Pro 14px

COLUMNAS:
├─ ID: 60px, center, JetBrains Mono bold
├─ Nombre: 180px
├─ Categoría: 120px
├─ Precio: 100px, right, JetBrains Mono
├─ Stock: 80px, center
├─ Estado: 100px, center, BADGE
└─ Acciones: 150px, center, buttons

ESTADO BADGE:
- Disponible: bg #4caf50, text white, "✓"
- Agotado: bg #999, text white, "○"
- Inactivo: bg #ff5a5f, text white, "✕"

PAGINACIÓN:
- "Página 1 de 5"
- [< Anterior] [Siguiente >]
- Centered, margin-top 24px

MODAL EDITAR PLATO:
┌────────────────────────────────────┐
│ EDITAR PLATO                       │
├────────────────────────────────────┤
│ Nombre*: [Burrito Peppa_______]    │
│ Categoría*: [Burritos      ▼]     │
│               • Cono                │
│               • Burrito             │
│               • Plato               │
│ Precio*: $[18,000_________________]│
│ Descripción:                       │
│ [Tortilla, cerdo, queso costeño,..│
│                                    │
│ [GUARDAR] [CANCELAR]              │
└────────────────────────────────────┘

MODAL ESPECIFICACIONES:
- Width: 480px
- Centrado
- Overlay: rgba(19, 19, 19, 0.8)
- Padding: 24px

CAMPOS:
- Nombre*: text input, required, max 50 chars
- Categoría*: dropdown select, required
- Precio*: number input, required, min 1000
- Descripción: textarea, max 200 chars

BOTONES MODAL:
- [GUARDAR]: bg #ffb3b1, 44px, full-width
- [CANCELAR]: bg #666, 44px, full-width

COMPORTAMIENTOS:
- Click [+ Agregar]: abre modal vacío
- Click [Editar]: abre modal con datos
- Click [Desactivar]: marca como inactivo (muestra icon lock)
- Click [Delete]: confirma eliminación
- Búsqueda: filtra nombre
- Categoría: filtra por tipo

VALIDACIONES:
- Nombre: requerido, min 3 chars
- Precio: requerido, número > 0
- Categoría: requerida
- Si error: muestra en rojo debajo del campo

COLORES:
- Todos como Dashboard
```

---

## 🍷 PROMPT 5: INVENTARIO BEBIDAS

**SIMILAR A GESTIÓN DE MENÚ con estas diferencias:**

```
TABLA BEBIDAS (NO PLATOS):

Columnas: Bebida | Tamaño | Stock | Stock Mín | Precio | Estado | Acciones

Ejemplo:
┌────────┬────────┬───────┬──────┬────────┬───────────┬──────────────┐
│ Bebida │ Tamaño │ Stock │ Mín  │ Precio │ Estado    │ Acciones     │
├────────┼────────┼───────┼──────┼────────┼───────────┼──────────────┤
│ Coca   │ 1.5L   │  45   │  20  │ $8,000 │ En Stock  │ E Ajustar ⊘  │
│ Cola   │ L      │  60   │  20  │ $5,500 │ Disponib. │ E Ajustar ⊘  │
│        │ Pers.  │  80   │  40  │ $4,000 │ Disponib. │ E Ajustar ⊘  │
├────────┼────────┼───────┼──────┼────────┼───────────┼──────────────┤
│ Postobon│ L     │  15   │  20  │ $5,000 │ Stock Bajo│ E Ajustar ⊘  │
└────────┴────────┴───────┴──────┴────────┴───────────┴──────────────┘

ESTADO BADGE:
- En Stock (>mín): verde ✓
- Stock Bajo (≤mín): amarillo ⚠
- Agotado (0): rojo ✕

FILA STOCK BAJO:
- Resaltar con bg rgba(255, 186, 39, 0.2)

FILTROS (CHIPS ARRIBA):
- [En Stock] [Stock Bajo] [Agotado]

MODAL AJUSTAR STOCK:
┌───────────────────────────────────┐
│ AJUSTAR STOCK                    │
├───────────────────────────────────┤
│ Coca Cola 1.5L                   │
│ Stock Actual: 45                 │
│ Nuevo Stock: [_____________]     │
│ Motivo*: [Dropdown ▼]            │
│          • Restock                │
│          • Venta                  │
│          • Dañado                 │
│                                  │
│ [GUARDAR] [CANCELAR]            │
└───────────────────────────────────┘

CAMPOS MODAL:
- Stock Actual: readonly, JetBrains Mono
- Nuevo Stock: required, number, min 0
- Motivo: required, dropdown
```

---

## 💰 PROMPT 6: GASTOS

```
DISEÑA LA PANTALLA DE GASTOS de El Quinto Antojo

ESTRUCTURA:

1. BARRA SUPERIOR:
   - [Hoy] [Semana] [Mes] [Custom ▼]
   - [+ Registrar Gasto] (botón primario)

2. ESTADÍSTICAS (4 tarjetas):
   ┌────────┬────────┬────────┬───────────┐
   │ HOY    │ SEMANA │ MES    │ PROM/DÍA  │
   │ $80K   │ $450K  │ $2.1M  │ $70,000   │
   └────────┴────────┴────────┴───────────┘

3. GRÁFICO BARRAS (últimos 7 días):
   - Eje Y: montos ($0, $100K, $200K...)
   - Eje X: días (Lun, Mar, Mié...)
   - Barras: color #ffba27 (terciario)
   - Grid: punteado

4. TABLA GASTOS:
   ┌────────┬──────────────────┬────────┬─────────┬──────────┐
   │ Fecha  │ Descripción      │ Monto  │ Tipo    │ Acciones │
   ├────────┼──────────────────┼────────┼─────────┼──────────┤
   │ HOY    │ Compra pollo 5kg │$45,000 │ 🍔 Com. │ ✎ ✕     │
   │ 15:32  │                  │        │ (rojo)  │          │
   ├────────┼──────────────────┼────────┼─────────┼──────────┤
   │ HOY    │ Servicios elect. │$25,000 │ ⚡ Serv.│ ✎ ✕     │
   │ 14:15  │                  │        │(naranja)│          │
   └────────┴──────────────────┴────────┴─────────┴──────────┘

TIPO BADGE:
- Comida: #ffb3b1 (primario)
- Servicios: #ffb59d (secundario)
- Empleados: #ffba27 (terciario)
- Otros: #999

MODAL REGISTRAR GASTO:
┌─────────────────────────────────┐
│ REGISTRAR GASTO                │
├─────────────────────────────────┤
│ Descripción*: [______________]  │
│ Monto*: $[______________]       │
│ Tipo*: [Dropdown ▼]             │
│        • Comida                  │
│        • Servicios               │
│        • Empleados               │
│        • Otros                   │
│ Fecha: [HOY]                    │
│                                 │
│ [GUARDAR] [CANCELAR]           │
└─────────────────────────────────┘

CAMPOS:
- Descripción: required, max 100
- Monto: required, number, min 0
- Tipo: required, dropdown
- Fecha: date picker, default hoy
```

---

## 📊 PROMPT 7: HISTORIAL VENTAS

```
DISEÑA LA PANTALLA DE HISTORIAL DE VENTAS de El Quinto Antojo

ESTRUCTURA:

1. BARRA SUPERIOR:
   - [Hoy] [Semana] [Mes] [Custom ▼]
   - [🔍 Buscar] [📊 Exportar] [🖨️ Imprimir]

2. RESUMEN (3 tarjetas):
   ┌──────────────┬──────────────┬──────────────┐
   │ TOTAL VENTAS │ TRANSACCIONES│ TICKET PROM. │
   │   $2.4M      │      87      │    $27.5K    │
   └──────────────┴──────────────┴──────────────┘

3. TABLA HISTORIAL (20 filas/página):
   ┌───┬──────────┬──────┬──────────┬────────┬──────┬───────┐
   │ # │ Fecha    │ Hora │ Productos│ Total  │ Pago │ Acc.  │
   ├───┼──────────┼──────┼──────────┼────────┼──────┼───────┤
   │ 1 │ HOY      │15:32 │ 2 items  │$21,420 │ 💵   │ 👁️ 🖨️│
   ├───┼──────────┼──────┼──────────┼────────┼──────┼───────┤
   │ 2 │ HOY      │15:20 │ 1 item   │$20,000 │ 🏧   │ 👁️ 🖨️│
   └───┴──────────┴──────┴──────────┴────────┴──────┴───────┘

4. PAGINACIÓN:
   "Página 1 de 5"
   [< Anterior] [Siguiente >]

MODAL VER DETALLE:
┌──────────────────────────────────┐
│ VENTA #1 - HOY 15:32            │
├──────────────────────────────────┤
│ 1. Burrito Peppa x1      $18.000 │
│ 2. Coca Cola 1.5L x1      $8.000 │
│                                  │
│ SUBTOTAL:              $26.000   │
│ IVA 19%:               $4.940    │
│ ────────────────────────────     │
│ TOTAL:                 $30.940   │
│                                  │
│ PAGO: EFECTIVO                   │
│ CAMBIO: $0                       │
│                                  │
│ [CERRAR] [IMPRIMIR] [DUPLICAR]   │
└──────────────────────────────────┘

COLUMNNAS TABLA:
├─ #: 60px, center
├─ Fecha: 100px, JetBrains Mono
├─ Hora: 80px, JetBrains Mono
├─ # Productos: 100px, center
├─ Total: 120px, right, JetBrains Mono, primario
├─ Pago: 80px, center
└─ Acciones: 80px

PAGO BADGE/ICON:
- Efectivo: 💵 naranja
- Tarjeta: 🏧 azul
- Ambos: 💵🏧 morado
```

---

## ✅ CHECKLIST FINAL

Cuando obtengas el resultado del IA, verifica:

- ✅ Colores coinciden exactamente (hex)
- ✅ Componentes están bien especificados
- ✅ Responsive en 3 breakpoints
- ✅ Hover states definidos
- ✅ Accesibilidad incluida
- ✅ Iconografía Material Symbols
- ✅ Tipografía correcta
- ✅ Espaciado consistent (4px base)
- ✅ Datos de ejemplo son realistas
- ✅ Validaciones claras
- ✅ Exportable a código/Figma/Stitch

---

## 🎯 SIGUIENTES PASOS

1. **Elige un prompt** (Login, Dashboard, etc.)
2. **Copia el contenido completo**
3. **Abre tu IA** (Copilot en VS Code o Claude web)
4. **Pega el prompt**
5. **Especifica formato de salida:**
   - "Exporta como JSON"
   - "Genera código React"
   - "Formato Stitch-compatible"
   - "Para Figma con Auto Layout"
6. **Itera y ajusta** según sea necesario

---

**¡Listo! Elige un prompt y comienza a diseñar.**
