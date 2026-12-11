// Ventas (REQ-F-056, E2 T1): unidades de venta del menú, enlaces con el inventario y su historial, registro de
// ventas con pagos y descuento por receta en el Kardex, consulta, anulación y pendientes. Caja (REQ-F-057, E2 T2):
// catálogo de formas de pago, fondo sugerido, sesión, movimientos, propina y cortes X y Z con su anexo. Mesas
// (REQ-F-058, E2 Mesas): catálogo de mesas, cuentas abiertas con precio congelado y cobro por comensal.
// Lo único que se importa desde fuera del módulo (REQ-F-037, restaurante/docs/arquitectura.md §4).
export * from './cash-math.ts';
export * from './cash-repository.ts';
export * from './cash-schema.ts';
export * from './errors.ts';
export * from './memory-sales-store.ts';
export * from './payment-method-repository.ts';
export * from './sale-link-repository.ts';
export * from './sale-plan.ts';
export * from './sale-repository.ts';
export * from './sale-schema.ts';
export * from './sale-units.ts';
export { pesosText } from './sale-writer.ts';
export * from './sales-store.ts';
export * from './tab-repository.ts';
export * from './tab-schema.ts';
export * from './table-repository.ts';
