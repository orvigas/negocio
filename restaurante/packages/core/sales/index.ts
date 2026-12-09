// Ventas (REQ-F-056, E2 T1): unidades de venta del menú, enlaces con el inventario y su historial, registro de
// ventas con pagos y descuento por receta en el Kardex, consulta, anulación y pendientes.
// Lo único que se importa desde fuera del módulo (REQ-F-037, restaurante/docs/arquitectura.md §4).
export * from './errors.ts';
export * from './memory-sales-store.ts';
export * from './sale-link-repository.ts';
export * from './sale-plan.ts';
export * from './sale-repository.ts';
export * from './sale-schema.ts';
export * from './sale-units.ts';
export * from './sales-store.ts';
