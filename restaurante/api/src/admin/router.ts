import Router from '@koa/router';

import { ADMIN_API_PREFIX } from '@restaurante/contracts';

import type { AccountRoutes } from './account-routes.ts';
import type { BotRoutes } from './bot-routes.ts';
import type { CashRoutes } from './cash-routes.ts';
import type { InventoryCountRoutes } from './inventory-count-routes.ts';
import type { InventoryKardexRoutes } from './inventory-kardex-routes.ts';
import type { InventoryReportRoutes } from './inventory-report-routes.ts';
import type { InventoryRecipeRoutes } from './inventory-recipe-routes.ts';
import type { InventoryRoutes } from './inventory-routes.ts';
import type { InventorySupplierRoutes } from './inventory-supplier-routes.ts';
import type { PageRoutes } from './page-routes.ts';
import type { ProductRoutes } from './product-routes.ts';
import type { QuoteRoutes } from './quote-routes.ts';
import type { SalesRoutes } from './sales-routes.ts';
import type { SessionRoutes } from './session-routes.ts';
import type { UserRoutes } from './user-routes.ts';

/**
 * Rutas de `/api/v1/admin` (REQ-F-039; usuarios y cuenta propia, REQ-F-040; control del bot, REQ-F-043; datos de página, REQ-F-044; cotizador, REQ-F-046; inventario, REQ-F-049; recetas, REQ-F-050; ventas, REQ-F-056). Una ruta conocida con otro método responde 405 con `Allow`
 * (`allowedMethods`; el cuerpo lo pone el manejador central); una ruta desconocida, 404.
 */
export function createAdminRouter({
  session,
  products,
  pages,
  users,
  account,
  bot,
  quotes,
  inventory,
  recipes,
  suppliers,
  kardex,
  counts,
  reports,
  sales,
  cash,
}: {
  session: SessionRoutes;
  products: ProductRoutes;
  pages: PageRoutes;
  users: UserRoutes;
  account: AccountRoutes;
  bot: BotRoutes;
  quotes: QuoteRoutes;
  inventory: InventoryRoutes;
  recipes: InventoryRecipeRoutes;
  suppliers: InventorySupplierRoutes;
  kardex: InventoryKardexRoutes;
  counts: InventoryCountRoutes;
  reports: InventoryReportRoutes;
  sales: SalesRoutes;
  cash: CashRoutes;
}): Router {
  const router = new Router({ prefix: ADMIN_API_PREFIX });

  router.post('/sesion', session.login);
  router.get('/sesion', session.current);
  router.delete('/sesion', session.logout);

  // Usuarios antes que productos: `/usuarios/productos` es un id de usuario mal formado (403 para un
  // editor, 404 para un administrador), no el negocio "usuarios".
  router.get('/usuarios', users.list);
  router.post('/usuarios', users.create);
  router.get('/usuarios/:id', users.get);
  router.put('/usuarios/:id', users.update);
  router.post('/usuarios/:id/desactivar', users.deactivate);
  router.post('/usuarios/:id/reactivar', users.reactivate);
  router.put('/usuarios/:id/contrasena', users.resetPassword);

  router.post('/cuenta/contrasena', account.changePassword);

  router.get('/bot', bot.state);
  router.put('/bot/interruptor', bot.setPaused);
  router.post('/bot/bloqueos', bot.block);
  router.post('/bot/bloqueos/:id/quitar', bot.unblock);
  router.post('/bot/topes/:token/bloquear', bot.blockReached);

  // Inventario (REQ-F-049) antes de las rutas `/:business/...`.
  router.get('/inventario/articulos', inventory.listItems);
  router.post('/inventario/articulos', inventory.createItem);
  router.get('/inventario/articulos/:id', inventory.getItem);
  router.get('/inventario/articulos/:id/conversion', inventory.convert);
  router.put('/inventario/articulos/:id', inventory.updateItem);
  router.post('/inventario/articulos/:id/desactivar', inventory.deactivateItem);
  router.post('/inventario/articulos/:id/reactivar', inventory.reactivateItem);
  // Recetas (REQ-F-050): rutas fijas de /recetas antes de /recetas/versiones/:id.
  router.get('/inventario/articulos/:id/recetas', recipes.get);
  router.post('/inventario/articulos/:id/recetas', recipes.save);
  router.post('/inventario/articulos/:id/recetas/cerrar', recipes.close);
  router.get('/inventario/articulos/:id/usado-en', recipes.usedIn);
  router.get('/inventario/articulos/:id/kardex', kardex.itemKardex);
  router.get('/inventario/recetas', recipes.list);
  router.get('/inventario/recetas/ingredientes', recipes.ingredients);
  router.get('/inventario/recetas/versiones/:id', recipes.version);
  // REQ-F-051: proveedores, documentos del Kardex y existencias. Ninguna ruta edita ni borra documentos.
  router.get('/inventario/proveedores', suppliers.list);
  router.post('/inventario/proveedores', suppliers.create);
  router.get('/inventario/proveedores/:id', suppliers.get);
  router.put('/inventario/proveedores/:id', suppliers.update);
  router.post('/inventario/proveedores/:id/desactivar', suppliers.deactivate);
  router.post('/inventario/proveedores/:id/reactivar', suppliers.reactivate);
  router.get('/inventario/kardex/opciones', kardex.options);
  router.get('/inventario/existencias', kardex.stock);
  // REQ-F-052: lista Por reordenar y resumen del aviso de la cabecera (también Cocina, sin costos).
  router.get('/inventario/reorden', kardex.reorder);
  router.get('/inventario/reorden/resumen', kardex.reorderSummary);
  router.get('/inventario/documentos', kardex.listDocuments);
  router.post('/inventario/documentos/saldo-inicial', kardex.initialBalance);
  router.post('/inventario/documentos/compras', kardex.purchase);
  router.post('/inventario/documentos/ajustes', kardex.adjustment);
  // REQ-F-052: lote (vista previa y registro), merma y consumo interno; antes que /documentos/:id.
  router.post('/inventario/documentos/produccion/vista-previa', kardex.productionPreview);
  router.post('/inventario/documentos/produccion', kardex.production);
  router.post('/inventario/documentos/mermas', kardex.waste);
  router.post('/inventario/documentos/consumo-interno', kardex.internalUse);
  router.get('/inventario/documentos/:id', kardex.getDocument);
  router.post('/inventario/documentos/:id/devoluciones', kardex.supplierReturn);
  router.get('/inventario/documentos/:id/reversion', kardex.reversalPreview);
  router.post('/inventario/documentos/:id/reversion', kardex.reverse);
  // REQ-F-052: conteos físicos (solo administradores y gerentes).
  router.get('/inventario/conteos', counts.list);
  router.post('/inventario/conteos', counts.open);
  router.get('/inventario/conteos/:id', counts.get);
  router.get('/inventario/conteos/:id/captura', counts.sheet);
  router.post('/inventario/conteos/:id/captura', counts.capture);
  router.post('/inventario/conteos/:id/aplicar', counts.apply);
  router.post('/inventario/conteos/:id/cancelar', counts.cancel);
  // REQ-F-053: reportes del inventario (solo lectura; administradores y gerentes).
  router.get('/inventario/reportes/opciones', reports.options);
  router.get('/inventario/reportes/kardex', reports.kardex);
  router.get('/inventario/reportes/valorizacion', reports.valuation);
  router.get('/inventario/reportes/compras', reports.purchases);
  router.get('/inventario/reportes/precios/:id', reports.prices);
  router.get('/inventario/reportes/mermas', reports.waste);
  router.get('/inventario/reportes/consumo', reports.consumption);
  router.get('/inventario/reportes/escandallos', reports.costSheets);
  router.get('/inventario/reportes/escandallos/:id', reports.costSheet);
  router.get('/inventario/categorias', inventory.listCategories);
  router.post('/inventario/categorias', inventory.createCategory);
  router.put('/inventario/categorias/:id', inventory.renameCategory);
  router.post('/inventario/categorias/:id/desactivar', inventory.deactivateCategory);
  router.post('/inventario/categorias/:id/reactivar', inventory.reactivateCategory);

  // REQ-F-056: ventas (Administrador y Gerente; el Cajero vende y consulta el día). Rutas fijas antes de /:id.
  router.get('/ventas', sales.list);
  router.post('/ventas', sales.create);
  router.get('/ventas/opciones', sales.options);
  router.post('/ventas/vista-previa', sales.preview);
  router.get('/ventas/pendientes', sales.pending);
  router.get('/ventas/enlaces', sales.links);
  router.get('/ventas/enlaces/articulos', sales.linkItems);
  router.put('/ventas/enlaces/:clave', sales.setLink);
  router.delete('/ventas/enlaces/:clave', sales.removeLink);
  router.get('/ventas/enlaces/:clave/historial', sales.linkHistory);
  router.get('/ventas/:id', sales.get);
  router.post('/ventas/:id/anulacion', sales.cancel);

  // Caja (REQ-F-057, DT-T2-20): antes de las rutas `/:business/...`.
  router.get('/caja', cash.state);
  router.post('/caja/aperturas', cash.open);
  router.get('/caja/movimientos', cash.movements);
  router.post('/caja/movimientos', cash.addMovement);
  router.get('/caja/corte-x', cash.cutX);
  router.get('/caja/cortes', cash.cuts);
  router.post('/caja/cortes', cash.close);
  router.get('/caja/cortes/:id', cash.cut);
  router.get('/caja/fuera-de-corte', cash.outOfCut);
  router.get('/caja/formas-de-pago', cash.methods);
  router.post('/caja/formas-de-pago', cash.createMethod);
  router.patch('/caja/formas-de-pago/:code', cash.updateMethod);
  router.get('/caja/formas-de-pago/:code/historial', cash.methodHistory);
  router.get('/caja/fondo', cash.float);
  router.put('/caja/fondo', cash.setFloat);

  router.get('/:business/cotizador', quotes.defaults);
  router.post('/:business/cotizador/calculos', quotes.calculate);

  router.get('/:business/pagina', pages.get);
  router.put('/:business/pagina', pages.save);
  router.post('/:business/pagina/restaurar', pages.restore);

  router.get('/:business/productos', products.list);
  router.post('/:business/productos', products.create);
  // Rutas fijas antes de /:id.
  router.get('/:business/productos/campos', products.fields);
  router.put('/:business/productos/orden', products.reorder);
  router.get('/:business/productos/:id', products.get);
  router.put('/:business/productos/:id', products.update);
  router.delete('/:business/productos/:id', products.remove);
  router.post('/:business/productos/:id/recuperar', products.restore);
  router.post('/:business/productos/:id/mover', products.move);

  return router;
}

