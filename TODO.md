# Estado de Correcciones

## Completado
- [x] Venta: el frontend ahora conserva precios en el payload y muestra errores reales del backend.
- [x] Venta: el backend valida carrito, cantidades, total y método de pago dentro de una transacción.
- [x] Inventario: ajuste de stock usa un endpoint absoluto separado del descuento por venta.
- [x] Puertos: backend unificado en `5001` y frontend en `5174` para los scripts principales.
- [x] Menú: productos se crean, editan, activan/desactivan y guardan en MySQL.
- [x] Gastos: se guardan, editan y eliminan en MySQL.
- [x] Panel: métricas, gráfica y top productos vienen del backend.
- [x] Login: validación básica en backend y rutas internas protegidas con sesión local.
- [x] Build: `npm.cmd run build` compila correctamente.

## Pendiente opcional
- [ ] Probar una venta real contra MySQL con stock conocido.
- [ ] Cambiar el login básico por autenticación con contraseñas hasheadas si el sistema se expone fuera del equipo local.
