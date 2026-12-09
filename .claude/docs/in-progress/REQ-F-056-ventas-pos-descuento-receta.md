# REQ-F-056 — Ventas T1: punto de venta mínimo con descuento de insumos por receta

## Estado

QA_APPROVED (PR 1: dominio y persistencia), ronda 2: DEF-001, DEF-002 y DEF-003 corregidos (ver «QA Report»). Rama `feature/REQ-F-056-ventas-pos-descuento-receta`. Implementación del PR 1 aprobada por el usuario: "Aprobar e ir a QA". QA Action Plan aprobado: "Aprobar plan"; autorizaciones A-1 a A-6 concedidas.

Respuesta del usuario a T1 (2026-12-09): PT-1 = "A: producto + etiqueta (Recomendado)"; plan técnico = "Aprobar plan e implementar". Alcance de esta fase: solo el PR 1.

## Aprobación

Aprobado por el usuario (versión 1, fecha 2026-12-09): "Aprobar v1 tal cual". Con esa aprobación quedan confirmadas P-5, P-6, DA-1 a DA-8 y la revisión de PV-10.

## Épica

E2 — Ventas (primer ticket). La épica se divide así (P-6 y DA-8):

| Ticket | Contenido |
| --- | --- |
| **T1 (este, REQ-F-056)** | Rol Cajero; enlace producto del menú ↔ artículo; registro de venta con el precio del menú congelado; pagos Efectivo, Tarjeta y Transferencia, también mixtos; descuento por receta con costo de lo vendido; lista y detalle; anulación total por error; columna «Venta» del reporte de consumo. |
| T2 | Caja: apertura con fondo de caja diario configurable, entradas y retiros de efectivo, corte Zeta con cuadre por forma de pago; decisión sobre propinas. |
| T3 | Modificadores (fijos, removibles y extras, con efecto en precio y receta), cortesías, cancelación parcial o por línea con reintegro frente a merma. |
| T4 | Reportes de ventas: mix de ventas, por horario y día, cancelaciones y cortesías, consolidado con desglose por negocio (D-3), precios con historial. |
| T5 | Pedidos del bot: persistirlos (con decisión de privacidad) y convertirlos en venta. |
| T6 (diferido) | Apps de reparto como canal y forma de pago, y sus comisiones. Se abre solo cuando el negocio las use. |

Cada ticket toma el siguiente número libre al crearse. Los PR de E2 van directo a `main`, sin rama intermedia (DA-2).

## Decisiones

| # | Decisión | Origen |
| --- | --- | --- |
| P-1 | Un Intermedio que está en la receta de un platillo **se descuenta de su propia existencia**. Su receta no se explota hasta los insumos (misma regla que los lotes de T4). | Usuario: «Del Intermedio (Recomendado)» |
| P-2 | En caja **solo se venden productos del menú**. Pozole, tostadas, tacos dorados y cualquier producto nuevo se dan de alta en el menú antes de venderse. | Usuario: «Solo los del menú (Recomendado)» |
| P-3 | Cajero: registra ventas y consulta las del día de todos los cajeros, sin costos ni anulaciones. Gerente y Administrador: todo lo de ventas, incluidos enlaces y anulaciones. Editor y Cocina/Producción: sin acceso. | Usuario: «Cajero, Gerente y Admin (Recomendado)» |
| P-4 | La anulación total por error de captura entra en T1. | Usuario: «Sí, en T1 (Recomendado)» |
| P-5 | Se admite el pago mixto. Se guarda solo el neto cobrado por forma de pago; lo recibido y el cambio no se guardan. Las formas de pago son Efectivo, Tarjeta y Transferencia. | Confirmada por el usuario en la validación de la v1 |
| P-6 | Orden de E2: T1 → T2 → T3 → T4 → T5, con T6 diferido (tabla de la sección Épica). | Confirmada por el usuario en la validación de la v1 |
| DA-1 | Cada venta es de un solo negocio y solo ofrece los productos de ese negocio. El negocio se propone según el calendario (martes a viernes Molotes; sábado y domingo Birria; lunes, el último usado) y se puede cambiar. El lunes se puede vender. | Confirmada por el usuario |
| DA-2 | Sin rama intermedia: los PR de E2 van directo a `main`. | Confirmada por el usuario |
| DA-3 | Un enlace puede apuntar a un artículo padre. En ese caso, al vender es obligatorio elegir la variante. | Confirmada por el usuario |
| DA-4 | En Molotes, la pieza y la «orden de N» son dos unidades de venta, cada una con su precio y su enlace. | Confirmada por el usuario |
| DA-5 | Un producto «no disponible» en la web se ofrece igual en caja, con una marca. Un producto sin precio no se ofrece. | Confirmada por el usuario |
| DA-6 | Captura diferida: el Administrador y el Gerente pueden registrar una venta con fecha y hora pasadas, con una nota obligatoria. El Cajero siempre registra con la hora actual. | Confirmada por el usuario |
| DA-7 | Se usa la receta vigente al confirmar la venta. Si la receta cambia mientras se captura, no se interrumpe al cajero. | Confirmada por el usuario |
| DA-8 | Orden de E2 (igual que P-6). | Confirmada por el usuario |
| PV-10 (revisada) | **Se confirma.** Los artículos de inventario no llevan precio de venta. El único precio es el del menú (`Product` o `ProductVariant`), y cada venta guarda el precio vigente al registrarla. El «precio de venta» del Anexo A queda cubierto por el enlace entre producto y artículo. | Confirmada por el usuario |

## Objetivo

Registrar cada venta de Molotes o Birria en el momento de cobrar, con su forma de pago, y que los insumos se descuenten del inventario compartido según la receta del producto vendido. Así hay existencias reales, costo de lo vendido y la base para el corte de caja (T2) y los reportes de ventas (T4).

## Contexto verificado en el repositorio

- `venta` y `devolucion_venta` ya existen en `MOVEMENT_TYPES` y están reservados: nadie los escribe todavía (`restaurante/packages/core/inventory/kardex-schema.ts`).
- El reporte de consumo tiene la columna de venta vacía hasta E2 (`sale: null`, RN-T5-9 de REQ-F-053).
- Los lotes de producción ya aplican la regla de descuento por receta (`planProduction`, `restaurante/packages/core/inventory/production.ts`):
  - una salida por artículo, con un solo redondeo;
  - valoración al CPP y marca «Costo incompleto»;
  - el Intermedio se descuenta de su propia existencia;
  - el no inventariable no genera movimiento;
  - se permite el saldo negativo.
- Tipos de artículo: `insumo`, `intermedio`, `compuesto` y `reventa`. Un Compuesto no lleva existencias. Un padre agrupa variantes solo de Reventa o Compuesto.
- El menú es por negocio:
  - `Product` tiene `priceCents` (opcional), `orderPriceCents` y `orderQuantity` (Molotes vende por pieza y por orden);
  - `ProductVariant` tiene precio propio.
  - Las variantes del menú son más gruesas que las del inventario. Por ejemplo, «Coca-Cola Vidrio» o «Aguas Frescas» abarcan varios sabores.
- Los roles actuales son `admin`, `editor`, `gerente` y `cocina`; no existe Cajero (PV-1).
- Los pedidos del bot no se persisten.
- Lo que dijo el usuario para E2 (REQ-F-050): «se necesita un punto de venta para restaurante», «se necesita un rol de cajero», «no usamos apps de reparto hasta ahora» y «el fondo de caja es configurable y diario se tiene que definir».

## Alcance

- Rol Cajero.
- Enlace producto del menú ↔ artículo.
- Registro de ventas.
- Pagos, también mixtos.
- Descuento por receta con el costo de lo vendido.
- Lista y detalle de ventas, y lista de pendientes.
- Anulación total por error.
- Captura diferida.
- Columna «Venta» del reporte de consumo.

## Fuera de alcance

- Caja, fondo de caja y corte Zeta (T2).
- Modificadores, cortesías, cancelación parcial o con merma, y descuentos (T3).
- Reportes de ventas (T4).
- Pedidos del bot (T5).
- Apps de reparto y comisiones (T6).
- Impresión de tickets, facturación e impuestos.
- Datos del cliente.
- Modo sin conexión.
- Precios por canal.
- Propinas (se deciden en T2).
- Productos que se vendan solo en caja (P-2).
- Cambios en las landings, el menú público y el bot.

## Requisitos

**RF-1. Enlace producto del menú ↔ artículo**

- Lo gestionan el Administrador y el Gerente, en el admin.
- Unidades de venta:
  - un producto sin variantes;
  - cada variante de un producto con variantes;
  - en Molotes, la pieza y la orden (DA-4).
- Cada unidad de venta tiene como máximo un enlace.
- El enlace apunta a un artículo Compuesto, Intermedio o Reventa, o a un padre (DA-3).
- El enlace lleva la cantidad por unidad vendida, en la unidad base del artículo. Ejemplo: «orden de 3» → 3 pza de «Molote de queso».
- La pantalla lista las unidades de venta sin enlace.
- Un cambio de enlace solo afecta a las ventas posteriores. Queda en el historial: quién, cuándo, y el valor anterior y el nuevo.

**RF-2. Registrar una venta**

- Pasos:
  1. Elegir el negocio (DA-1).
  2. Agregar líneas: unidad de venta, cantidad entera de 1 a 99 y, si corresponde, la variante (DA-3).
  3. Ver el total.
  4. Registrar los pagos.
  5. Confirmar.
- La venta guarda:
  - folio único y creciente;
  - negocio;
  - fecha y hora de registro, y fecha del negocio en `BUSINESS_TIMEZONE`;
  - autor;
  - por línea: nombre del producto, precio en el momento de la venta, cantidad e importe;
  - la nota de captura diferida cuando corresponde (DA-6).

**RF-3. Pagos**

- Formas de pago: Efectivo, Tarjeta y Transferencia.
- Uno o varios pagos por venta, cuya suma es exactamente el total.
- En efectivo, la pantalla puede calcular el cambio, pero solo se guarda el neto cobrado (P-5).

**RF-4. Descuento por receta**

- Al confirmar, en la misma operación, se crea un documento del Kardex de tipo `venta` enlazado a la venta.
- Las salidas siguen la misma regla que los lotes de producción:
  - Compuesto: se explota su receta vigente, con la cantidad vendida × la cantidad del enlace ÷ el rendimiento.
  - Intermedio (como ingrediente o enlazado directamente) y Reventa: salen de su propia existencia (P-1).
  - No inventariable: no genera movimiento y aporta su costo de referencia.
- Una salida por artículo y por venta, con la suma de todas las líneas y un solo redondeo a 3 decimales (mitad hacia arriba).
- Las salidas se valoran al CPP del momento.
- Se guarda el costo de lo vendido por línea y en total, con la marca «Costo incompleto» si falta algún costo.
- Se usa la receta vigente al confirmar (DA-7).

**RF-5. Nunca se bloquea una venta por el inventario**

- Se permite la existencia negativa, con el aviso de crítico o por reordenar (PV-2).
- Si el producto no tiene enlace, si el Compuesto no tiene receta vigente o si el artículo enlazado está inactivo, la venta se registra igual.
- En esos casos la línea queda marcada «Sin descuento» o «Costo incompleto» y entra en una lista de pendientes para el Administrador y el Gerente.

**RF-6. Doble envío y concurrencia**

- Un doble toque o un reenvío produce una sola venta y un solo documento.
- Las ventas simultáneas se registran todas, sin perder movimientos.

**RF-7. Lista y detalle**

- La lista muestra por defecto las ventas del día, con filtros de fecha, negocio y estado (Vigente o Anulada).
- El Cajero solo ve el día actual (P-3).
- El detalle muestra líneas, pagos, estado, autor y marcas.
- El costo de lo vendido solo lo ven el Administrador y el Gerente.

**RF-8. Anulación total por error de captura (P-4)**

- Solo la hacen el Administrador y el Gerente, con motivo obligatorio.
- Revierte el documento del Kardex completo con la reversión existente.
- La venta queda «Anulada», conserva su folio y su detalle, y no se borra.
- No se puede anular dos veces.

**RF-9. Permisos (P-3)**

- El Cajero registra ventas y consulta las del día. No ve costos, inventario, enlaces, menú ni usuarios, y no puede anular.
- El Gerente y el Administrador tienen todo lo de ventas, enlaces y anulación.
- El Editor y Cocina/Producción no tienen acceso.
- El Cajero se da de alta en la pantalla de usuarios existente.

**RF-10. Reportes existentes**

- El Kardex muestra los documentos `venta` y sus reversiones.
- La columna «Venta» del reporte de consumo se llena y entra en el total.
- Existencias y valorización reflejan las salidas por venta.

**RF-11. Interfaz**

- La pantalla de venta es para móvil y tableta primero, con controles táctiles amplios.
- Se puede usar solo con teclado, con foco visible y errores accesibles que no dependen solo del color.
- Funciona sin JavaScript.
- Sigue el sistema visual del admin.
- El diseño se hace con Stitch y el usuario lo aprueba antes de implementarlo (PV-8, `.claude/rules/stitch-diseno.md`).

## Historias de usuario

- **HU-1.** Como cajero, quiero registrar lo que pide el cliente y cómo paga, para cobrar rápido y dejar constancia.
- **HU-2.** Como gerente, quiero que cada venta descuente los insumos de su receta, para tener existencias reales sin capturar consumos a mano.
- **HU-3.** Como administrador, quiero enlazar cada producto del menú con su artículo y su cantidad, para que el descuento sea correcto.
- **HU-4.** Como administrador o gerente, quiero anular una venta capturada por error, para que ni el dinero ni el inventario queden falseados.

## Reglas de negocio

- **RN-1.** El precio de la línea es el del menú al registrar la venta y no cambia después (PV-10).
- **RN-2.** La suma de los pagos es igual al total, al centavo.
- **RN-3.** Una venta es de un solo negocio (DA-1).
- **RN-4.** Ninguna venta se bloquea por existencias, enlace o receta (RF-5, PV-2).
- **RN-5.** Un Intermedio se descuenta de su propia existencia (P-1).
- **RN-6.** Un cambio de enlace o de receta no afecta a las ventas anteriores.
- **RN-7.** La fecha del negocio se calcula en `BUSINESS_TIMEZONE`.
- **RN-8.** Las cantidades llevan 3 decimales, los costos 4 y los importes van en centavos. Nunca se usa coma flotante (PV-13).
- **RN-9.** Una venta anulada se conserva, no se anula dos veces y su reversión devuelve exactamente lo que salió.

## Criterios de aceptación

Los datos de los ejemplos son ficticios.

- **CA-1.** Dado el Compuesto «Molote de queso» (rendimiento 1 pza; masa 90 g y queso 40 g brutos), con la orden de 3 enlazada con cantidad 3. Cuando se venden 2 órdenes. Entonces el documento `venta` descuenta 540.000 g de masa y 240.000 g de queso al CPP del momento, y el importe es 2 × el precio de la orden.
- **CA-2.** Dada la pieza enlazada con cantidad 1. Cuando se vende 1 pieza. Entonces se cobra el precio de pieza y salen 90 g de masa y 40 g de queso.
- **CA-3.** Dados dos productos de la misma venta que usan masa. Entonces hay un solo movimiento de masa, con un solo redondeo.
- **CA-4.** Dada «Coca-Cola Vidrio» enlazada a un padre de Reventa. Cuando se confirma sin variante, se rechaza con error en la línea. Cuando se elige «Sidral», sale 1 pza de esa variante.
- **CA-5.** Dado un cambio de enlace o de receta. Entonces las ventas anteriores conservan su documento y su costo, y el historial del enlace muestra quién, cuándo y el valor anterior y el nuevo.
- **CA-6.** Dado un Compuesto que lleva 80 g del Intermedio «Carne de birria» (existencia 1 000 g). Cuando se vende 1 unidad. Entonces salen 80 g de «Carne de birria» y ningún insumo de su receta.
- **CA-7.** Dado un cambio de precio en el menú después de una venta. Entonces la venta conserva su precio.
- **CA-8.** Dado un total de $260.00:
  - pagos que suman $250.00 o $270.00 se rechazan con un mensaje accesible que indica la diferencia;
  - Efectivo $100.00 + Tarjeta $160.00 se registran como dos pagos netos.
- **CA-9.** Cada venta tiene un folio único y mayor que el anterior. Una venta a las 23:59:59 y otra a las 00:00:01 (`BUSINESS_TIMEZONE`) tienen fechas de negocio distintas.
- **CA-10.** Ante un doble toque, una recarga o el botón atrás después de confirmar, hay una sola venta y un solo documento.
- **CA-11.** En la pantalla de venta:
  - solo se ofrecen los productos del negocio elegido;
  - un producto sin precio no aparece;
  - uno «no disponible» en la web aparece con su marca y se puede vender.
- **CA-12.** Con una existencia de 100 g y una venta que consume 240 g, la venta se registra, la existencia queda en −140 g y el artículo aparece en críticos o por reordenar.
- **CA-13.** Si el producto no tiene enlace, o el Compuesto no tiene receta vigente, la venta se registra sin movimientos para esa línea, con la marca «Sin descuento», y aparece en pendientes.
- **CA-14.** Si un ingrediente no tiene CPP ni costo de referencia, la venta se registra con la marca «Costo incompleto».
- **CA-15.** En un periodo con ventas, la columna «Venta» del reporte de consumo es igual a los movimientos `venta` menos sus reversiones, y cuadra con el Kardex.
- **CA-16.** Cuando el Administrador o el Gerente anulan una venta con motivo, se crea la reversión, las existencias vuelven a su valor anterior y la venta queda «Anulada» con su folio. Sin motivo, se rechaza. Una segunda anulación también se rechaza.
- **CA-17.** El Gerente registra una venta con fecha pasada y nota, y queda con esa fecha de negocio. Sin nota, se rechaza. El Cajero no puede elegir la fecha.
- **CA-18.** Permisos:
  - el Cajero recibe 403 y no ve el control al intentar anular, ver costos o enlaces, consultar otro día, o entrar a inventario, menú o usuarios;
  - el Editor y Cocina/Producción reciben 403 en ventas y no ven el menú «Ventas».
- **CA-19.** Todas las escrituras exigen sesión y CSRF.
- **CA-20.** Una venta se completa solo con teclado, en 360 px y sin JavaScript. Los errores se anuncian y no dependen solo del color.
- **CA-21.** Las landings, el menú público y el bot no cambian, y las pruebas existentes pasan.

## Casos límite

- Cambio de día a medianoche.
- Doble envío, recarga y botón atrás.
- Producto eliminado del menú: deja de ofrecerse, y las ventas pasadas conservan su nombre y su precio.
- Artículo enlazado inactivo y receta cerrada.
- Tope de 99 por línea y cantidad máxima del Kardex.
- Dos cajeros venden a la vez el mismo artículo con poca existencia.
- Venta en lunes (día de descanso).
- Sin red no se puede vender. Se mitiga con la captura diferida (DA-6).

## Dependencias

- REQ-F-051: Kardex y reversión.
- REQ-F-050: recetas.
- REQ-F-052 y REQ-F-053: existencias, reorden y reportes.
- REQ-F-040: usuarios y productos del admin.
- Diseño del punto de venta en Stitch, aprobado por el usuario.
- Los enlaces reales los captura el usuario en pantalla. La semilla de desarrollo es ficticia (PV-5).

## Riesgos

- **R-1.** Un enlace mal capturado falsea las existencias. Mitigación: vista previa del descuento y lista de pendientes.
- **R-2.** Los Intermedios que no se registran por lotes quedarán en negativo (consecuencia de P-1).
- **R-3.** Elegir la variante en cada venta añade un paso al cajero.
- **R-4.** Rendimiento en hora pico: senior-fullstack mide cuánto tarda confirmar una venta.
- **R-5.** Sin modificadores, los cambios como «sin cebolla» o «extra queso» no se reflejan en el inventario hasta T3.
- **R-6.** Hasta T2 no hay corte de caja: se cuadra por día.
- **R-7.** Sin conexión no se vende: hace falta un respaldo en papel.

## Action Plan

### Objetivo
Vender y que el inventario se descuente solo.

### Alcance
RF-1 a RF-11.

### Fuera de alcance
Lo indicado en la sección «Fuera de alcance».

### Cambios requeridos
1. Rol Cajero y permisos de ventas.
2. Enlaces de las unidades de venta, con su historial, en la API y en el admin.
3. Venta con líneas, pagos, folio, estado, anulación y captura diferida.
4. Descuento por receta en el documento `venta`, reutilizando la regla de los lotes.
5. Lista, detalle y pendientes de ventas.
6. Columna «Venta» del reporte de consumo.
7. Contratos de la API.
8. Semilla ficticia.
9. Documentación: `restaurante/docs/arquitectura.md`, `README.md` y `.claude/CLAUDE.md` §8 (roles y API).

### Reglas de negocio
RN-1 a RN-9.

### UX/UI
RF-11, con el diseño en Stitch aprobado antes de implementar.

### Integraciones
Kardex, recetas y reportes existentes. No se tocan las landings ni el bot.

### Casos límite
Los de la sección «Casos límite».

### Criterios de aceptación
CA-1 a CA-21.

### Dependencias
Las de la sección «Dependencias».

### Riesgos
R-1 a R-7.

### Orden recomendado
1. Diseño en Stitch, en paralelo con el paso 2.
2. Dominio y persistencia.
3. API y permisos.
4. Pantallas.
5. Reportes y documentación.

### Resultado esperado
Cada venta queda registrada con sus pagos y su costo, las existencias bajan solas, y el Kardex y el reporte de consumo lo reflejan.

## Trazabilidad

| Requisito | Origen | Historia | Criterios |
| --- | --- | --- | --- |
| RF-1 | Anexo A, PV-10, DA-3, DA-4 | HU-3 | CA-1 a CA-5 |
| RF-2 | «Se necesita un punto de venta», DA-1, DA-5 | HU-1 | CA-7, CA-9 y CA-11 |
| RF-3 | P-5 | HU-1 | CA-8 |
| RF-4 y RF-5 | Anexo A, P-1, PV-2 | HU-2 | CA-1 a CA-3, CA-6 y CA-12 a CA-14 |
| RF-6 | Concurrencia y doble envío | HU-1 | CA-10 |
| RF-7, RF-8 y DA-6 | P-3, P-4 | HU-4 | CA-16 y CA-17 |
| RF-9 | PV-1, P-3 | HU-1 | CA-18 y CA-19 |
| RF-10 | RN-T5-9 de REQ-F-053 | HU-2 | CA-15 |
| RF-11 | PV-8 | HU-1 | CA-20 y CA-21 |

## Revisión técnica

Revisión de senior-fullstack (T1, 2026-12-09). Fuentes: el ticket, `.claude/CLAUDE.md`, `.claude/rules/`, CodeGraph sobre `packages/core/{inventory,catalog,identity}`, `packages/db`, `api/src/admin` e `inventory-manager/src`, y lecturas dirigidas del esquema de Prisma y de las migraciones. NotebookLM no estaba disponible en la sesión del agente (sin herramientas MCP de `notebooklm`): no se consultó. `_stich_source_/` no tiene ningún diseño del admin ni de un punto de venta.

### Hechos verificados que condicionan el diseño

- **H-1. Las variantes del menú no tienen identidad estable.** `prisma-product-store.ts` (`replace`, líneas 131-138) borra y vuelve a crear `product_variant` en cada edición del producto, y el tipo de dominio `ProductVariant` no lleva id. La etiqueta tampoco es única dentro del producto (`variantsValue` de `product-schema.ts` no lo valida). Un enlace de RF-1 no puede apuntar al id de `product_variant`. Solo afecta a Birria (detalle `variants`, hasta 6 variantes; p. ej. «Bebidas Frías del Comal → Coca-Cola Vidrio»). Ver PT-1.
- **H-2. La regla de descuento existe, pero para un solo Intermedio.** `planProduction` (`production.ts`) explota una receta por tandas y valora al CPP; no admite varias recetas con distintos rendimientos ni la división «÷ rendimiento» de RF-4. Se reutiliza su parte común (valoración de cada salida, «Costo incompleto», no inventariable, saldo negativo) extrayéndola a una función pura compartida; el lote conserva su comportamiento.
- **H-3. La escritura del Kardex es privada.** `writeIn`/`compute` viven dentro del cierre de `createKardexRepository`. La venta y su documento deben escribirse en la misma transacción (RF-4), así que esa parte se expone como función de escritura interna del módulo (sin cambiar el orden de bloqueo DT-13 ni la idempotencia DT-14).
- **H-4. La reversión genérica revertiría una venta desde el Kardex.** `reverseDocument` solo rechaza `reversion` y `conteo`; un documento `venta` revertido desde «Inventario → Kardex» dejaría la venta «Vigente» con el inventario devuelto. Se bloquea: un documento `venta` solo se revierte anulando la venta (RF-8).
- **H-5. El reporte de consumo ya reserva la columna.** `sale: null` en core, `z.null()` en el contrato y «Sin datos (llega con Ventas)» en la vista. `signedSums` ya resta las reversiones bajo el tipo del documento revertido (RN-T5-4), así que CA-15 sale con un `signedSums(..., 'venta')` más.
- **H-6. Roles.** `Role` es `Record` exhaustivo en `authorization.ts` (`PERMISSIONS_BY_ROLE`, `allowedBusinesses`): añadir `cajero` obliga a decidir su permiso en cada sitio (el compilador lo exige). El ENUM `user.role` se amplía al final, como `*_rol_cocina`.

### PT-1 (bloqueante). Cómo identificar una variante del menú en el enlace y en la venta

- **Problema:** H-1. Si el enlace se guarda por posición, reordenar las variantes en el admin cambiaría en silencio qué artículo descuenta cada una (falsea existencias, R-1).
- **Requisito afectado:** RF-1 (unidad de venta = cada variante; un enlace por unidad), RF-2, CA-4 y CA-5.
- **Opciones:**
  - **A (recomendada). Identificar la variante por su etiqueta normalizada** (NFC, recortada, minúsculas), junto con el id del producto. No toca el menú ni su pantalla. Reordenar o cambiar el precio no afecta. Renombrar una variante la deja **sin enlace**: aparece en «Unidades sin enlace» y sus ventas, en pendientes con «Sin descuento» hasta enlazarla de nuevo (falla de forma visible, nunca descuenta el artículo equivocado). Dos variantes con la misma etiqueta en un producto compartirían enlace (hoy no ocurre en los datos).
  - **B. Dar a cada variante una clave estable oculta** (columna nueva en `product_variant`, conservada por `replace`, y un campo oculto por fila en el formulario de productos). Sobrevive al renombrado, pero toca el catálogo, su store, el contrato y la pantalla de productos, y si se reutiliza una fila para otra bebida el enlace se queda en silencio con el artículo anterior.
- **Decisión requerida:** A o B. El plan de abajo aplica A.

### Decisiones técnicas tomadas (se aprueban con el plan)

- **DT-1. Folio global, sin huecos.** Un contador de una fila (`sale_folio`) bloqueado con `SELECT … FOR UPDATE` **como último candado** de la transacción (después de las existencias). Así nunca hay un hueco por una venta que falla, el folio sigue el orden de confirmación y el candado global se sostiene solo durante las inserciones finales (sin interbloqueos: quien lo tiene ya no espera a nadie). No es por negocio: el ticket pide un folio único y creciente, y el corte por negocio de T2 lo filtra por la columna `business`.
- **DT-2. Venta y documento en una transacción del Kardex** (`kardexTransaction`: READ COMMITTED, reintento ante interbloqueo, espera agotada = 503 `InventoryBusyError`). Orden de candados: clave de idempotencia → existencias en orden ascendente de id (DT-13) → contador de folio. La anulación: venta → documento → existencias.
- **DT-3. Idempotencia (RF-6, CA-10).** Clave `<actorId>:venta:<requestId>` única en `sale` y la misma en su documento, con la huella del cuerpo canónico. Reenvío igual = 200 con la misma venta (`replayed`); misma clave con otro contenido = 409 «Esta venta ya se registró (folio N): empieza una venta nueva». Carrera entre dos envíos iguales: `IdempotencyRaceError` → se devuelve la existente (mismo patrón que `write`). La clave la genera `inventory-manager` al mostrar el resumen de cobro (campo oculto) y viaja en la cabecera de idempotencia existente.
- **DT-4. Un documento `venta` solo si hay al menos una salida.** Una venta cuyas líneas quedan todas «Sin descuento» o solo con no inventariables no crea documento (`sale.document_id` nulo); su anulación solo cambia el estado.
- **DT-5. Cálculo del descuento (RF-4, RN-8).** Por línea: unidades × cantidad del enlace (unidad base). Reventa o Intermedio: esa cantidad sale de su existencia. Compuesto: por ingrediente, bruta × cantidad ÷ rendimiento. Se acumula por artículo **como fracción exacta** (`bigint` numerador/denominador) y se redondea una sola vez a 3 decimales, mitad hacia arriba (CA-3). Cada salida se valora al CPP bloqueado; sin CPP, «Costo incompleto». El no inventariable no mueve el Kardex y aporta su costo de referencia. Costo por línea: su propia parte valorada (escala 4); costo de la venta = suma de sus líneas. Puede diferir del total del documento del Kardex en fracciones de 0.0001 por el redondeo por artículo; se documenta en el código y en el detalle no se muestran ambos.
- **DT-6. Marcas por línea.** `sin_enlace`, `sin_receta` (Compuesto sin versión vigente), `articulo_inactivo` (enlazado o variante elegida inactivos) ⇒ «Sin descuento»; ingrediente sin costo ⇒ «Costo incompleto». La venta lleva ambas marcas agregadas para filtrar pendientes.
- **DT-7. Precio congelado y cambio de precio durante la captura (RN-1, CA-7).** El precio se lee dentro de la transacción. La confirmación lleva el total que vio el cajero; si no coincide, 409 `SALE_PRICE_CHANGED` y se vuelve al resumen con los precios vigentes (los pagos ya no sumarían el total, RN-2). Un cambio de receta no interrumpe (DA-7).
- **DT-8. Unidades de venta (RF-1, DA-4, DA-5).** Clave de unidad: `p<id>:pieza`, `p<id>:orden`, `p<id>:unidad` o `p<id>:v:<etiqueta normalizada>` (PT-1 A). Molotes platillo: pieza (`priceCents`) y orden (`orderPriceCents` con `orderQuantity`); bebida de Molotes y platillo de Birria sin variantes: unidad (`priceCents`); Birria con variantes: cada variante (su precio). Sin precio, no se ofrece. Producto eliminado: no se ofrece y se rechaza al confirmar (422 en la línea). «No disponible» (producto o variante): se ofrece con marca.
- **DT-9. Enlace a un padre (DA-3).** La venta ofrece las variantes **activas** del padre (solo su nombre, sin costos; también al Cajero). Sin variante: 422 en la línea (CA-4). La cantidad del enlace se interpreta en la unidad base de la variante elegida; la pantalla de enlaces avisa si las variantes del padre tienen unidades base distintas.
- **DT-10. Captura diferida (DA-6, CA-17).** Solo `manage` de ventas (Administrador y Gerente). Fecha y hora pasadas dentro de la misma ventana del Kardex (`OCCURRED_ON_WINDOW_DAYS`, 31 días), nunca futuras; nota obligatoria (≤ 400). La fecha del negocio sale de esa hora en `BUSINESS_TIMEZONE`; el documento la lleva como fecha del hecho; el movimiento conserva la hora real de registro y el CPP de ese momento (RF-4). El Cajero que manda una fecha recibe 403.
- **DT-11. Negocio propuesto (DA-1).** Martes a viernes Molotes, sábado y domingo Birria, lunes el negocio de la última venta del mismo usuario (Birria si no tiene). Se decide en el servidor con `BUSINESS_TIMEZONE`.
- **DT-12. Pagos (RF-3, P-5).** De 1 a 3 pagos, como máximo uno por forma, cada uno > 0 en centavos; la suma = total al centavo o 422 con la diferencia en texto (CA-8). El cambio lo calcula la pantalla (en el servidor sin JS, en el navegador con JS) y no se envía a la API.
- **DT-13. Límites.** Hasta 30 líneas por venta, cantidad 1 a 99 por línea; una salida que supere `MAX_QUANTITY` es 422 en la línea (caso límite «cantidad máxima del Kardex»).
- **DT-14. Pendientes (RF-5).** Dos listas de solo lectura para Administrador y Gerente: unidades de venta sin enlace (estado actual) y líneas de ventas vigentes con «Sin descuento» o «Costo incompleto» por rango de fechas (por defecto, hoy). En T1 no hay acción «resolver»: se corrige con un enlace nuevo y, si hace falta, un ajuste del Kardex.
- **DT-15. Documentos `venta` en el Kardex.** Se ven en el Kardex y sus reportes (RF-10) con la referencia `V-<folio>` y un enlace a la venta; el botón «Revertir» no aparece y la API responde 409 `SALE_DOCUMENT_NOT_REVERSIBLE` (H-4). Cocina no los ve (no están en `KITCHEN_DOCUMENT_TYPES`).
- **DT-16. Solo la pantalla de venta pasa por Stitch** (RF-11). Lista, detalle, pendientes, anulación y enlaces reutilizan los patrones del admin (tablas, filtros, formularios y avisos de Inventario y Kardex), como el resto de pantallas del admin.

## Technical Action Plan

### Objetivo técnico

Un módulo de ventas en `core` con su persistencia en MySQL, que registra cada venta y su documento `venta` del Kardex en una sola transacción idempotente, expuesto en `/api/v1/admin/ventas` con permisos del rol Cajero, y las pantallas de «Ventas» en `inventory-manager` que funcionan sin JavaScript.

### Archivos o componentes afectados

- **db:** `packages/db/prisma/schema.prisma`, migración nueva `*_ventas`, `packages/db/src/prisma-sales-store.ts` (nuevo), `prisma-inventory-store.ts`/`prisma-kardex.ts` (compartir la transacción del Kardex), `verify.ts` si enumera tablas.
- **core:** `packages/core/sales/` (nuevo: `sale-schema.ts`, `sale-units.ts`, `sale-plan.ts`, `sale-repository.ts`, `sale-link-repository.ts`, `sales-store.ts`, `memory-sales-store.ts`, `index.ts`); `packages/core/inventory/` (`production.ts` → parte común en `outflow-plan.ts`, `kardex-repository.ts`/`kardex-schema.ts` para `venta`, `report-repository.ts`, `index.ts`); `packages/core/identity/` (`user-schema.ts`, `authorization.ts`).
- **contracts:** `admin.ts` (rol, `SALES_ROLES`), `sales.ts` (nuevo), `admin-client.ts`, `inventory-reports.ts`, `index.ts`.
- **api:** `src/admin/sales-routes.ts` y `src/admin/sale-link-routes.ts` (nuevos), `src/admin/access.ts` (`sales`), `src/admin/router.ts`, `src/admin/inventory-kardex-routes.ts` (409 de H-4), `src/admin/inventory-report-routes.ts`, arranque (inyección del repositorio), `scripts/support/inventory-dev-seed.ts`.
- **inventory-manager:** `src/controllers/sales.ts`, `src/controllers/sale-links.ts`, `src/views/sales.ts`, `src/views/sale-links.ts`, plantillas en `src/views/pages` y `partials`, `src/views/index.ts` (menú «Ventas», `HeaderSection`, inicio del Cajero), `src/controllers/admin.ts` (`home`), `src/routes.ts`, `src/views/inventory-reports.ts` (columna Venta), `src/views/inventory-kardex.ts` (sin «Revertir» en `venta`), `src/views/users.ts` si lista roles a mano, `public/js/modules/` (mejora progresiva del POS), `src/styles`.
- **Docs:** `restaurante/docs/arquitectura.md`, `restaurante/README.md`, `restaurante/docs/despliegue.md` (§6 vuelta atrás con usuarios Cajero), `.claude/CLAUDE.md` §8, `.claude/docs/done/REQ-F-049-…md` (ver «Cambio propuesto en REQ-F-049»).

### Cambios requeridos

#### 1. Modelo de datos y migración (`*_ventas`, revisada a mano)

Aditiva. Colación `utf8mb4_es_0900_as_cs` fijada a mano en cada `CREATE TABLE`.

- `user.role`: `ENUM('admin','editor','gerente','cocina','cajero')` (valor al final, sin reconstruir la tabla).
- `sale`: `id`, `folio` INT único, `business` ENUM, `status` VARCHAR(16) (`vigente`/`anulada`, lista cerrada en core), `sold_at` (instante declarado), `recorded_at`, `business_date` DATE, `total_cents` INT, `cost_total` DECIMAL(19,4), `cost_incomplete` y `no_discount` BOOLEAN, `late_note` VARCHAR(400) NULL, `document_id` INT NULL único (FK `inventory_document`), `idempotency_key` VARCHAR(120) único, `request_hash` CHAR(64), `actor_id` (FK `user`), `actor_name` VARCHAR(60), `cancelled_at`, `cancel_reason` VARCHAR(400), `cancelled_by_id`, `cancelled_by_name`, `cancel_document_id` INT NULL único (FK). Índices `(business_date, id)`, `(business, business_date)`, `(actor_id, id)`.
- `sale_line`: `id`, `sale_id` (FK), `line` (único con `sale_id`), `product_id` (FK `product`, Restrict: los productos solo se eliminan lógicamente), `unit_key` VARCHAR(64), `product_name` VARCHAR(80), `unit_label` VARCHAR(48) NULL, `unit_price_cents`, `quantity` INT, `amount_cents`, `item_id` NULL y `link_quantity` DECIMAL(13,3) NULL (enlace aplicado), `variant_item_id` NULL, `recipe_version_id` NULL, `cost_value` DECIMAL(19,4) NULL, `cost_incomplete` BOOLEAN, `no_discount_reason` VARCHAR(24) NULL. Índice `(no_discount_reason, sale_id)` para pendientes.
- `sale_payment`: `sale_id`, `position`, `method` VARCHAR(16) (`efectivo`, `tarjeta`, `transferencia`), `amount_cents`; PK `(sale_id, position)`.
- `sale_link`: `unit_key` PK, `business`, `product_id` (FK), `item_id` (FK `inventory_item`), `quantity` DECIMAL(13,3), `version`, `updated_at`, `updated_by_id`, `updated_by_name`.
- `sale_link_change`: `id`, `unit_key`, `product_id`, `business`, `at`, `actor_id`, `actor_name`, `action` (`crear`/`cambiar`/`quitar`), `item_id_before`, `quantity_before`, `item_id_after`, `quantity_after`, `unit_label` (instantánea). Índice `(unit_key, id)`.
- `sale_folio`: `id` TINYINT PK (= 1), `last` INT; la migración inserta la fila.
- `sale`, `sale_line`, `sale_payment` y `sale_link_change` son solo altas salvo la anulación (`status` y columnas `cancel_*`): una regla de ESLint como `KARDEX_IMMUTABLE` impide `delete`/`deleteMany` sobre ellas y `update` sobre líneas, pagos e historial.

#### 2. Reutilización de `planProduction` y de la reversión

- `outflow-plan.ts` (nuevo, puro): recibe el consumo por artículo como fracción exacta, los artículos y las existencias; redondea una vez y devuelve las salidas valoradas (`unitCost`, `value`, `balanceAfter`, `negative`, `missing`). `planProduction` pasa a usarla con el consumo `bruta × tandas`; sus pruebas actuales protegen que el lote no cambie.
- `sale-plan.ts` (core/sales, puro): unidades de venta + enlaces + artículos + versiones vigentes → consumo por artículo (DT-5), marcas por línea (DT-6) y costo por línea; llama a `outflow-plan`. La vista previa y la confirmación usan la misma función.
- Kardex: `venta` entra en los tipos escritos; la escritura interna del documento (pasos de `writeIn`) se exporta dentro del módulo inventory para que `sale-repository` la ejecute en su transacción con el hook `after` (folio, cabecera, líneas y pagos de la venta). La anulación usa `reversalLines` con el mismo camino de la reversión (tipo `reversion`, costo original, `applyEntry`), con el motivo como nota; `reverseDocument` público rechaza `venta` (H-4).

#### 3. Contratos, rutas, permisos

- **Permisos** (`authorization.ts`): `SALES_PERMISSIONS = ['sell', 'read_today', 'read_all', 'costs', 'manage']`. Administrador y Gerente: todos. Cajero: `sell` y `read_today`. Editor y Cocina: ninguno. Inventario del Cajero: ninguno; `allowedBusinesses(cajero) = []` (no edita el menú). `ROLES`/`ROLE_LABELS` con «Cajero»; `USER_ROLES` en contracts (la prueba existente de coincidencia lo vigila).
- **Acceso** (`access.ts`): `sales(ctx, { write, permission })` con el orden sesión 401 → permiso 403 → CSRF 403, y errores JSON de `api/src/errors.ts`.
- **Rutas** bajo `/api/v1/admin/ventas` (contratos zod en `packages/contracts/sales.ts`, cliente en `admin-client.ts`):
  - `GET /opciones?negocio=` (`sell`): negocio propuesto (DT-11), unidades de venta con precio, marca «no disponible» y, si el enlace es a un padre, sus variantes activas (solo id y nombre).
  - `POST /vista-previa` (`sell`, CSRF): líneas con precio e importes, total y errores por línea; no escribe. Con `costs`, también el descuento previsto (R-1).
  - `POST /` (`sell`, CSRF, clave de idempotencia): crea la venta; `soldAt`/`lateNote` solo con `manage`. 201 o 200 (`replayed`); 409 por precio cambiado o clave reutilizada; 422 por campo y por línea.
  - `GET /?fecha=&negocio=&estado=&pagina=` (`read_today`: solo hoy, otra fecha 403; `read_all`: cualquiera). `GET /:id` (Cajero: solo de hoy, 403 si no). Sin `costs`, la respuesta no lleva costos (esquema distinto, como `kitchenDocumentDto`).
  - `POST /:id/anulacion` (`manage`, CSRF, idempotencia): motivo obligatorio; segunda anulación 409.
  - `GET /pendientes?desde=&hasta=` (`manage`).
  - `GET /enlaces?negocio=`, `PUT /enlaces/:unitKey` (artículo, cantidad, versión; 409 por versión), `DELETE /enlaces/:unitKey`, `GET /enlaces/:unitKey/historial` (`manage`).
- **inventory-manager** (sin JS; formularios POST con redirección 303, mismo kit de controladores que Inventario):
  - Menú «Ventas» para Administrador, Gerente y Cajero (`SALES_ROLES` en contracts, solo para la interfaz); el Cajero no ve «Inventario», productos ni usuarios. Inicio del Cajero: `/ventas/nueva`.
  - `/ventas/nueva`: negocio (selector con el propuesto), unidades con cantidad y, si toca, variante → «Revisar y cobrar» (POST que pide la vista previa y muestra el resumen) → pagos y efectivo recibido (cambio calculado en el servidor) → «Confirmar» (POST con la clave oculta) → 303 al detalle con aviso «Venta registrada, folio N». Errores con `role="alert"`, foco y texto (no solo color). JS solo mejora (total y cambio en vivo).
  - `/ventas` (lista y filtros; el Cajero sin filtro de fecha), `/ventas/:id` (detalle; costos solo con `costs`; «Anular» solo con `manage`), `/ventas/:id/anular` (formulario de motivo), `/ventas/pendientes`, `/ventas/enlaces` (unidades por negocio, sin enlace primero, editar y quitar, historial con quién, cuándo, antes y después).

#### 4. Columna «Venta» del reporte de consumo

`report-repository.ts`: `signedSums(reader, { ...base, documentType: 'venta' }, ['negative'])`, `sale: asOutflow(...)`, el total suma la venta y `totals.sale` nuevo. Contrato: `sale: amountSchema` y `totals.sale`. Vista: la celda deja «Sin datos (llega con Ventas)». La API y el admin se despliegan juntos (mismo `compose`); el contrato cambia en el mismo PR que lo consume.

### Validaciones

En el borde de la API (cuerpo cerrado, campos desconocidos 422) y en core (fuente de verdad): negocio conocido, unidad del negocio y con precio, cantidad entera 1-99, variante del padre activa, pagos (DT-12), total esperado (DT-7), fecha y nota de la captura diferida (DT-10), motivo de anulación (1-400), cantidad del enlace (> 0, 3 decimales, ≤ `MAX_QUANTITY`), artículo enlazable (Compuesto, Intermedio, Reventa o padre de Reventa/Compuesto, activo al enlazar).

### Manejo de errores

Errores de dominio en `core/sales/errors.ts` mapeados en `api/src/errors.ts`: 422 por campo/línea, 409 (`SALE_PRICE_CHANGED`, `IDEMPOTENCY_KEY_REUSED`, `SALE_ALREADY_CANCELLED`, `SALE_LINK_VERSION_CONFLICT`, `SALE_DOCUMENT_NOT_REVERSIBLE`), 404, 403, 503 (`InventoryBusyError`, `DatabaseUnavailableError`). Logs: `sale_created`/`sale_replayed`/`sale_cancelled` con id, folio, negocio, número de líneas y duración; nunca importes de pago por cliente, notas ni motivos.

### Testing

Pruebas permanentes mínimas y funcionales (`.claude/rules/testing.md`), cada comportamiento una vez y en la prueba más barata:

- **Unitarias de core con el store en memoria** (`api/tests/unit/sales.test.ts`, partido por `describe` si pasa de 20 s): CA-1, CA-2, CA-3 (un solo movimiento y un redondeo), CA-4, CA-6, CA-7, CA-8, CA-9 (folio y medianoche con `vi.setSystemTime`), CA-10 (reenvío igual y distinto), CA-12, CA-13, CA-14, CA-16, CA-17 y CA-5 (historial y ventas anteriores intactas).
- **Reportes:** CA-15 en el archivo existente `api/tests/unit/inventory-reports.test.ts` (modificar la aserción de `sale: null`).
- **Kardex:** el 409 de un `venta` revertido desde el Kardex, en `api/tests/unit/inventory-kardex.test.ts`.
- **API y permisos** (CA-18 y CA-19): matriz por rol y CSRF de las rutas de ventas con `startAdmin`, en un archivo nuevo `api/tests/unit/sales-routes.test.ts`; Cajero 403 en inventario, productos y usuarios en las pruebas de acceso existentes si ya recorren roles.
- **MySQL real** (RF-6): dos ventas simultáneas del mismo artículo (ningún movimiento perdido, `seq` contiguo, folios consecutivos) y la carrera de idempotencia, junto a `landing-pages/tests/integration/prisma-inventory-kardex.test.ts` o en un archivo hermano `prisma-sales.test.ts`.
- **inventory-manager** (CA-20 sin JS y menú de CA-18): el flujo de tres pasos con el doble de la API y la visibilidad del menú por rol, en sus pruebas de vistas/controladores existentes o un archivo `sales.test.ts`.
- **Punta a punta** (una cadena por flujo principal): enlace → venta → existencia baja → anulación → existencia vuelve, en `landing-pages/tests/integration/admin-inventory-e2e.test.ts`.
- CA-21: la suite completa sin cambios en landings ni bot.
- Se ejecutan y descartan (evidencia en el ticket): la medición de R-4, las comprobaciones a 360 px y solo con teclado, y cualquier sonda.

### Seguridad

Sesión, permiso y CSRF en cada ruta (`access.sales`); el Cajero nunca recibe costos (esquema de respuesta sin campos de costo, no solo ocultos en la vista); cuerpos cerrados con límite de tamaño; la clave de idempotencia lleva el id del actor; el precio y el total los calcula el servidor (lo que manda el navegador es solo la unidad y la cantidad); nada de datos de cliente (fuera de alcance).

### Performance (R-4)

Medición (script temporal, no se versiona) contra el MySQL local con datos ficticios de tamaño realista (≥ 300 artículos, 60 recetas, 20 000 ventas y su Kardex): duración de `POST /api/v1/admin/ventas` con 1 y con 5 cajeros simultáneos sobre los mismos insumos (p50/p95, interbloqueos y esperas), y `EXPLAIN` de la lista del día y de pendientes. Objetivo: p95 < 300 ms con 1 cajero y < 1 s con 5, sin 503. La transacción hace un número fijo de consultas por venta (lecturas por lote: `itemsByIds`, versiones vigentes de varios artículos en una consulta nueva del reader, `stockRows`); si la medición no cumple, se informa como hallazgo antes de QA. El candado del folio va al final (DT-1) para no serializar la venta completa.

### Riesgos técnicos

- **RT-1.** Refactor de `production.ts` y de la escritura del Kardex: mitigado por las pruebas existentes de lotes, reversión y `inventory:verify`, que no se tocan.
- **RT-2.** Vuelta atrás con usuarios Cajero o ventas ya registradas: la imagen anterior no conoce el rol ni lee las tablas `sale*` (aditivas). Se documenta en `despliegue.md` §6 como con Cocina.
- **RT-3.** Contención con un conteo grande aplicándose en hora pico: una espera > 10 s es 503 y el cajero reintenta con la misma clave (sin duplicar).
- **RT-4.** PT-1 A: renombrar una variante la desenlaza (visible en pendientes).
- **RT-5.** El diseño de Stitch puede pedir más de un paso o comportamientos que no funcionen sin JS: prevalece CA-20.

### Orden de implementación y Pull Requests

Todos a `main`, abiertos como borrador y marcados como listos solo tras terminar el CI del último push (`.claude/rules/git.md`).

1. **Diseño en Stitch (al empezar T2, en paralelo con el PR 1).** Se genera el POS y se presenta al usuario antes de escribir su interfaz. El usuario aprueba: el flujo y número de pasos (negocio → productos → resumen y pagos → confirmación), el selector de negocio, la cuadrícula o lista de productos con cantidad y la elección de variante, la marca «no disponible», el resumen con pagos mixtos y el cambio, los estados de error (diferencia de pagos, error en una línea, precio cambiado, venta ya registrada, sin conexión con la API), el aviso de éxito con folio, las vistas a 360 px y en tableta, y si se guarda en `_stich_source_/` (requiere su autorización expresa). Sin esa aprobación no empieza el PR 3.
2. **PR 1. Dominio y persistencia.** Migración `*_ventas` (rol y tablas), `core/sales`, `outflow-plan`, `venta` en el Kardex y H-4, columna «Venta» (core, contrato y vista), store Prisma y en memoria, semilla ficticia de enlaces y ventas, pruebas de core, Kardex, reportes y MySQL. Incluye el cambio de REQ-F-049. Cubre CA-1 a CA-17 en core.
3. **PR 2. API y pantallas de gestión.** Contratos, rutas, permisos del Cajero (CA-18, CA-19), menú «Ventas», inicio del Cajero, lista, detalle, anulación, pendientes y enlaces con historial en `inventory-manager`, y la prueba de punta a punta.
4. **PR 3. Punto de venta y cierre.** La pantalla de venta según el diseño aprobado (CA-11, CA-20), la medición de R-4, la documentación (`arquitectura.md`, `README.md`, `despliegue.md` §6 y `.claude/CLAUDE.md` §8 con roles y API) y la lista de revisión manual.

Cada PR pasa su propio ciclo de implementación, aprobación y QA, como T1 a T5 de E1.

### Cambio propuesto en REQ-F-049 (`done/`, en el PR 1)

- Línea de estado (sección inicial): «Lo siguiente es E2 (Ventas), que se refina con el business-analyst» → «E2 (Ventas) en curso: T1 es REQ-F-056 (aprobado el 2026-12-09); la división de E2 en T1 a T6 vive en REQ-F-056».
- Fila **PV-10**: añadir «**Resuelta en REQ-F-056 (2026-12-09): se confirma.** Los artículos no llevan precio de venta; el único precio es el del menú y cada venta guarda el vigente. El "precio de venta" del Anexo A lo cubre el enlace producto ↔ artículo».
- Fila **E2** de la hoja de ruta: añadir «Refinada en REQ-F-056: T1 punto de venta mínimo y descuento por receta (REQ-F-056); T2 caja y corte Zeta; T3 modificadores, cortesías y cancelación parcial; T4 reportes de ventas; T5 pedidos del bot; T6 apps de reparto (diferido). Sin rama intermedia (DA-2)».
- Tabla de trazabilidad: «Precio de venta del producto» → «REQ-F-056 (PV-10 confirmada)»; «Descuento de insumos al vender» → «REQ-F-056»; corte Zeta → «E2 T2»; mix, horario, cancelaciones y cortesías, reportes → «E2 T4 / T3»; comisiones de delivery → «E2 T6 (diferido)».

### Criterios de finalización

- CA-1 a CA-21 comprobados en el PR que los cubre, con evidencia en «Implementation Result».
- `npm run build:css`, `npm run typecheck`, `npm test` y `npm run lint` en 0 en cada PR; CI `calidad`, `docker` y `auditoria` en verde.
- La migración aplicada desde cero y sobre una base con datos de E1 (`npm run db:migrate`), y `npm run inventory:verify` sin errores después de vender y anular.
- R-4 medido y dentro del objetivo, o informado como hallazgo.
- Documentación actualizada y sin remanentes de pruebas (bases `restaurante_test*`, procesos, scripts).

## Implementation Result

Alcance de esta entrega: **solo el PR 1** (dominio y persistencia). Sin commit ni PR. El diseño del POS en Stitch, las rutas `/api/v1/admin/ventas`, `access.ts` y la UI de `inventory-manager` (menú «Ventas», alta de Cajero en el formulario de usuarios) quedan para los PR 2 y 3.

### Rama

`feature/REQ-F-056-ventas-pos-descuento-receta`, creada desde `main` (`dc59ea7`).

### Cambios realizados

- **Migración `20261209173749_ventas`** (generada con `--create-only` y revisada a mano): `cajero` en `user.role`; tablas `sale`, `sale_line`, `sale_payment`, `sale_link`, `sale_link_change` y `sale_folio` (con su fila `(1, 0)`), todas en `utf8mb4_es_0900_as_cs`. Aplicada en local sobre la base existente (`npm run db:migrate`) y desde cero en cada base de pruebas.
- **`packages/core/sales/`** (nuevo): `sale-schema.ts` (estados, métodos de pago, motivos «Sin descuento», límites DT-12 y DT-13), `sale-units.ts` (unidades de venta y claves PT-1 A: `p<id>:pieza|orden|unidad|v:<etiqueta normalizada>`), `sale-plan.ts` (consumo por artículo como fracción exacta y un redondeo, DT-5; marcas por línea; variante obligatoria con enlace a padre), `sale-repository.ts` (opciones con negocio propuesto, vista previa, registro con idempotencia, total esperado, pagos, folio, captura diferida, anulación, lista y pendientes), `sale-link-repository.ts` (enlaces con versión e historial antes/después), `sales-store.ts`, `memory-sales-store.ts` y `errors.ts`.
- **Inventario**:
  - `outflow-plan.ts` (nuevo, puro), compartido con `planProduction` (el lote no cambia: sus pruebas pasan);
  - tipo de documento `venta`;
  - `writeSaleDocumentIn` y `reverseSaleDocumentIn` (la venta escribe y anula su documento dentro de su transacción);
  - `reverseDocument` y `previewReversal` rechazan un documento `venta` (`SaleDocumentNotReversibleError`, 409 `SALE_DOCUMENT_NOT_REVERSIBLE` en la API del Kardex).
- **Reporte de consumo**: la columna «Venta» se calcula (movimientos `venta` menos sus reversiones) y entra en el total, en core, el contrato, la ruta y la vista de `inventory-manager`.
- **Persistencia Prisma**: `prisma-sales-store.ts` (nuevo). Comparte el cliente de transacción del inventario (`inventoryReaderOn` y `inventoryTxOn` exportados). El folio usa `INSERT … ON DUPLICATE KEY UPDATE` como último candado, y una carrera de idempotencia (P2002) se resuelve releyendo.
- **Identidad**: rol `cajero` («Cajero») en `ROLES`, `USER_ROLES` y la vista de usuarios. `SALES_PERMISSIONS` y `hasSalesPermission`: administrador y gerente tienen todos; el Cajero, `sell` y `read_today`; editor y Cocina, ninguno. El Cajero no tiene permisos de inventario ni negocios asignables.
- **Lint**: regla junto a `KARDEX_IMMUTABLE` que impide borrar ventas y modificar líneas, pagos e historial de enlaces.
- **Semilla de desarrollo** (`npm run inventory:seed-dev`): carga enlaces ficticios del menú. Si hay un administrador o gerente activo, carga también 6 ventas ficticias: una con pago mixto, pendientes «Sin descuento» y una anulada. Es idempotente.
- **Documentación**:
  - `restaurante/docs/arquitectura.md`: módulo `sales` y sección «Ventas»;
  - `restaurante/README.md`: semilla;
  - `.claude/docs/done/REQ-F-049-…md`: estado, PV-10, fila E2 y trazabilidad, según «Cambio propuesto en REQ-F-049».

  `.claude/CLAUDE.md` §8 y `docs/despliegue.md` §6 se actualizan en el PR 3, cuando el Cajero y la pantalla existan para el usuario.

### Criterios de aceptación

En el PR 1, CA-1 a CA-17 se cubren en core (`api/tests/unit/sales.test.ts`, stores en memoria), y la concurrencia en MySQL (`landing-pages/tests/integration/prisma-sales.test.ts`).

- CA-1, CA-2, CA-3, CA-6 y CA-12 se cumplen:
  - órdenes y pieza generan una salida por artículo, al CPP y con un solo redondeo;
  - el Intermedio sale de su propia existencia;
  - el negativo se registra y el artículo aparece en «Crítico».
- CA-4 se cumple: sin variante se rechaza en la línea; con la variante, sale 1 pza de esa variante.
- CA-5 y CA-7 se cumplen:
  - un enlace, una receta o un precio nuevos no alteran la venta anterior;
  - el historial guarda el antes y el después;
  - la venta siguiente usa los valores nuevos.
- CA-8 se cumple:
  - si los pagos no suman el total, el mensaje indica la diferencia («faltan» o «sobran»);
  - el pago mixto se registra;
  - un total distinto del vigente da 409 (DT-7).
- CA-9 y CA-10 se cumplen:
  - folio creciente;
  - las 23:59:59 y las 00:00:01 caen en fechas de negocio distintas;
  - el reenvío no duplica la venta y una clave reutilizada con otro contenido se rechaza;
  - en MySQL, el doble envío simultáneo deja 1 venta y 1 documento, y 12 ventas simultáneas dejan los folios 1 a 12 sin huecos con `verify` limpio.
- CA-11 se cumple en core:
  - solo se ofrecen unidades con precio del negocio, sin eliminados, y «no disponible» aparece con marca;
  - la pantalla llega en el PR 3.
- CA-13 y CA-14 se cumplen:
  - sin enlace o sin receta vigente, la línea queda «Sin descuento», sin documento, y aparece en pendientes;
  - sin CPP, la venta queda con «Costo incompleto».
- CA-15 se cumple:
  - la columna «Venta» es lo vendido menos lo anulado y entra en el total;
  - la vista de `inventory-manager` muestra la columna y su total.
- CA-16 se cumple:
  - la anulación exige motivo, devuelve las existencias y conserva el folio, y no se repite;
  - el Kardex rechaza revertir una venta.
- CA-17 se cumple en core:
  - la captura diferida exige el permiso `manage` y una nota, y rechaza fechas futuras;
  - la venta queda con la fecha del negocio declarada.
- **Pendientes del PR 2 o 3:**
  - CA-18 y CA-19 (403 y CSRF en las rutas): en este PR solo están la matriz de permisos y el rol;
  - CA-20 (teclado, 360 px, sin JS);
  - CA-21: hoy, las landings, el menú público y el bot no cambian, y la suite existente pasa.

### Validaciones ejecutadas

Todas desde `restaurante/`:

- `npm run build:css`: 0.
- `npm run typecheck`: 0.
- `npm run lint`: 0, sin avisos; `check-private-data` revisó 968 archivos sin datos privados.
- `npm test`: 0. Por suite:
  - 60 archivos y 1 324 pruebas;
  - 67 archivos y 927 pruebas;
  - 22 archivos y 337 pruebas.
- Duraciones:
  - `prisma-sales.test.ts`: 5.1 s (la prueba de 12 ventas simultáneas, 3.0 s);
  - `sales.test.ts`: 0.2 s.
- `npm run db:migrate` (local, base existente): «No pending migrations to apply» tras aplicar `ventas`.
- `npm run inventory:seed-dev` en la base local:
  - primera corrida: 22 artículos, 7 documentos, 19 enlaces y 6 ventas;
  - segunda corrida: no carga nada (idempotente).
- `npm run inventory:verify` tras sembrar, vender y anular: `inventory_verify_ok artículos=20 movimientos=12 documentos=8`.
- Comprobación descartada (no permanente): la semilla de enlaces y ventas sobre los stores en memoria con el menú semilla. Resultado: 19 enlaces, 6 ventas (1 con descuento, 4 pendientes y 1 anulada) y `verify` sin incidencias.

### Archivos afectados

- **Nuevos:**
  - `restaurante/packages/core/sales/*`
  - `restaurante/packages/core/inventory/outflow-plan.ts`
  - `restaurante/packages/db/src/prisma-sales-store.ts`
  - `restaurante/packages/db/prisma/migrations/20261209173749_ventas/migration.sql`
  - `restaurante/api/tests/unit/sales.test.ts`
  - `restaurante/landing-pages/tests/integration/prisma-sales.test.ts`
- **Modificados:**
  - `packages/core/{identity/authorization.ts, identity/user-schema.ts, inventory/{errors,index,kardex-repository,kardex-schema,production,report-repository}.ts, package.json}`
  - `packages/db/{prisma/schema.prisma, src/{prisma-inventory-store,prisma-kardex,prisma-product-store,user-repository}.ts, package.json}`
  - `packages/contracts/{admin,inventory-kardex,inventory-reports}.ts`
  - `api/src/admin/{inventory-kardex-routes,inventory-report-routes}.ts`
  - `api/scripts/{inventory-seed-dev.ts, support/inventory-dev-seed.ts}`
  - `api/tests/unit/inventory-reports.test.ts`
  - `inventory-manager/src/views/{inventory-reports,users}.ts`
  - `inventory-manager/tests/{integration/inventory-reports.test.ts, support/api-double-reports.ts}`
  - `eslint.config.ts`
  - `docs/arquitectura.md`
  - `README.md`
  - `.claude/docs/done/REQ-F-049-epica-inventario-catalogo-articulos.md`

### Riesgos o pendientes

- **Pruebas permanentes:**
  - nuevas: `sales.test.ts`, con 13 casos de dominio, y `prisma-sales.test.ts`, con 2 casos de MySQL;
  - ajustadas: las del reporte de consumo, cuyo comportamiento cambió;
  - sin prueba nueva: el mapeo a 409 de la ruta del Kardex (lo cubre la prueba de core).
- **Rendimiento:** R-4 (hora pico) no se midió en este PR; se mide con la ruta real en el PR 2.
- **Rol `cajero`:** ya existe en la base y en el dominio, pero todavía no se puede asignar desde el formulario de usuarios (PR 2). Hasta entonces, un Cajero creado a mano no tiene permisos útiles.
- **Vuelta atrás:** la migración es aditiva. Una vuelta atrás con usuarios Cajero exige antes cambiarles el rol; se documenta en `despliegue.md` §6 en el PR 3.
- **Archivo ajeno:** `prompt.md`, en la raíz del repositorio, está sin seguimiento y no pertenece al ticket; no se tocó.
- **Limpieza:** no quedan bases `restaurante_test*` (solo `restaurante` y `restaurante_shadow`), procesos de Vitest ni servidores, ni worktrees extra (`git worktree list`: solo el principal). Las pruebas temporales de la semilla se borraron. El contenedor `restaurante-mysql-dev-1` (MySQL local de `npm run db:up`) sigue en marcha a propósito, y la base local de desarrollo `restaurante` quedó con los datos ficticios de la semilla.

## QA Action Plan

PR 1 (dominio y persistencia), ronda 1. Fuentes: este ticket, `.claude/CLAUDE.md`, `.claude/rules/`, `git status`/`git diff` del árbol sin commit (base `main` `dc59ea7`) y lecturas dirigidas del código nuevo. CodeGraph solo indexa `main`: el código nuevo (`core/sales`, `outflow-plan.ts`, `prisma-sales-store.ts`, la migración y las pruebas nuevas) se revisó con Read/Grep por rangos. NotebookLM no se consultó: el requisito y el plan técnico aprobados son de hoy y viven en este ticket.

### Objetivo

Comprobar con evidencia que el PR 1 cumple CA-1 a CA-17 en dominio y persistencia, que la migración es aditiva y reversible por la vía documentada, que el folio, la idempotencia y la concurrencia se sostienen contra MySQL 8.4 real, y que no hay regresión (CA-21).

### Requisito bajo prueba

RF-1 a RF-10 en lo que entrega el PR 1 (core, store Prisma y en memoria, migración, Kardex, reporte de consumo, rol Cajero en core, semilla y lint). Fuera de esta ronda: CA-18 a CA-20, rutas `/api/v1/admin/ventas`, pantallas de ventas y medición formal de R-4 (PR 2 y 3).

### Criterios de aceptación

| CA | Pruebas que lo cubren |
| --- | --- |
| CA-1, CA-2 | F-1, F-2, L-4; mutaciones MU-3 y MU-4 |
| CA-3 | F-3, L-1, L-2; MU-1 y MU-2 |
| CA-4 | F-4, N-9; MU-17 |
| CA-5 | F-5 |
| CA-6 | F-6; MU-4 |
| CA-7 | F-7 |
| CA-8 | F-8, N-4 a N-6; MU-5 |
| CA-9 | F-9, L-6, L-7, DB-2, DB-3; MU-7 |
| CA-10 | F-10, N-10, DB-4, DB-5; MU-11 |
| CA-11 (en core) | F-11, N-11 |
| CA-12 | F-12 |
| CA-13 | F-13; MU-18 |
| CA-14 | F-14, L-3 |
| CA-15 | F-15, R-6; MU-10 |
| CA-16 | F-16, N-12, DB-6; MU-9, MU-15 |
| CA-17 (en core) | F-17, L-8, L-9, N-7, N-8; MU-8, MU-14 |
| CA-21 | R-1 a R-5 |

### Riesgos identificados

- **RQ-1. Ingrediente cuyo consumo redondea a 0.000.** `planSale` no crea salida (`quantity <= 0n`) y no registra su costo unitario, así que la línea quedaría «Costo incompleto» aunque el artículo tenga CPP. Se verifica (L-3) y, si se confirma, se clasifica según el impacto.
- **RQ-2. Consumo mayor que `MAX_QUANTITY`.** El error sale en `lines` y no en `lines.N` (DT-13 dice «422 en la línea»). Se verifica (L-5).
- **RQ-3. Total mayor que `SALE_MAX_TOTAL_CENTS`.** Hoy puede responder «precio cambiado» (409) en lugar de una validación. Se verifica (L-10).
- **RQ-4. Rol `cajero` ya asignable por la API de usuarios** (`USER_ROLES` en contracts) antes de que existan sus pantallas. Un Cajero no debe acceder a nada fuera de ventas (R-7), y su inicio en `inventory-manager` no debe fallar (hoy, «Elige un negocio» vacío).
- **RQ-5. Refactor de `planProduction` y de la escritura del Kardex** (`outflow-plan`, `writeSaleDocumentIn`, `reverseSaleDocumentIn`): regresión en lotes, reversiones y `inventory:verify`.
- **RQ-6. Carreras:** doble envío de una venta **sin documento** (DT-4; solo la protege la unicidad de `sale.idempotency_key`), doble anulación simultánea, venta concurrente con un lote o un conteo del mismo insumo, y huecos de folio tras una venta que falla.
- **RQ-7. Fecha del negocio** con el servidor en una zona distinta (UTC, Asia/Tokyo) y ventana de captura diferida (31 días, nunca futura).
- **RQ-8. Migración** sobre una base con datos de E1: nada se pierde ni se reconstruye; la vuelta atrás (imagen de `main` con `DATABASE_ALLOW_NEWER_SCHEMA`) sigue leyendo usuarios e inventario mientras no haya usuarios Cajero.
- **RQ-9. Semilla repetible** y sin efectos sobre bases ajenas.
- **RQ-10. Lint de inmutabilidad:** que bloquee lo prometido y no bloquee la anulación (`sale.update`).

### Pruebas funcionales

Sondas temporales con los stores en memoria (y las mismas contra Prisma cuando el riesgo es de persistencia), con datos ficticios:

- **F-1/F-2.** Molote de queso (rendimiento 1 pza; masa 90 g, queso 40 g): 2 órdenes de 3 → 540.000 g y 240.000 g al CPP, importe 2 × precio de orden; 1 pieza → 90 g y 40 g, precio de pieza.
- **F-3.** Dos productos con masa en una venta → un solo movimiento de masa con la suma redondeada una vez.
- **F-4.** Enlace a padre de Reventa: sin variante → error en `lines.N.variant`; con «Sidral» → 1 pza de esa variante; variante de otro padre o inactiva → error en la línea.
- **F-5.** Cambio de enlace y de receta después de una venta: documento y costo anteriores intactos; historial con quién, cuándo, antes y después (crear, cambiar y quitar).
- **F-6.** Compuesto con 80 g del Intermedio «Carne de birria» (existencia 1 000 g) → sale 80 g del Intermedio y nada de su receta; también un Intermedio enlazado directamente.
- **F-7.** Cambio de precio del menú después de la venta → la venta conserva `unit_price_cents` y `amount_cents`.
- **F-8.** Total $260.00: pagos $250.00 y $270.00 → 422 con «faltan $10.00» / «sobran $10.00»; Efectivo $100.00 + Tarjeta $160.00 → dos pagos netos guardados.
- **F-9.** Folios crecientes; ventas a las 23:59:59 y 00:00:01 en `America/Mexico_City` con fechas de negocio distintas.
- **F-10.** Reenvío con la misma clave y cuerpo → misma venta, `replayed`; misma clave con otro cuerpo → `SaleKeyReusedError` con folio; misma `requestId` de otro actor → venta distinta.
- **F-11.** Opciones: solo unidades con precio del negocio; producto eliminado fuera; «no disponible» (producto o variante) con marca y vendible; negocio propuesto martes a viernes Molotes, sábado y domingo Birria, lunes el último del usuario o Birria.
- **F-12.** Existencia 100 g, consumo 240 g → −140 g y el artículo en críticos o por reordenar.
- **F-13.** Sin enlace, Compuesto sin receta vigente y artículo enlazado inactivo → «Sin descuento» con su motivo, sin movimientos, venta sin documento si ninguna línea descuenta (DT-4), y visibles en pendientes.
- **F-14.** Ingrediente sin CPP ni costo de referencia → «Costo incompleto» en línea, venta y documento.
- **F-15.** Columna «Venta» del consumo = movimientos `venta` − reversiones, en el total y en `totals.sale`, y cuadra con el Kardex del mismo rango.
- **F-16.** Anulación con motivo → reversión, existencias exactas al valor anterior (con decimales), venta «Anulada» con folio y detalle; sin motivo → error; segunda anulación → `SaleAlreadyCancelledError`; anulación de una venta sin documento → solo cambia el estado.
- **F-17.** Gerente con fecha pasada y nota → fecha de negocio declarada, documento con esa fecha y CPP del momento; sin nota → error; Cajero con fecha o nota → `SaleForbiddenError`.

### Pruebas negativas y casos límite

- **N-1.** Líneas: 0 y 31 rechazadas; 30 aceptadas.
- **N-2.** Cantidad: 0, −1, 1.5, `"3"`, 100, `null` rechazadas; 1 y 99 aceptadas.
- **N-3.** `unitKey` vacío, de más de 64 caracteres o del otro negocio → error en la línea.
- **N-4.** Pagos: 0 y 4 rechazados; 3 (uno por forma) aceptados; forma repetida, forma desconocida, importe 0, negativo, fraccionario (100.5) o en texto → error por campo.
- **N-5.** `expectedTotalCents` ausente o distinto del vigente → error o 409 `SALE_PRICE_CHANGED` con el total vigente.
- **N-6.** Dinero: la suma se compara en centavos enteros, sin coma flotante (p. ej., 3 pagos de 33.33/33.33/33.34 sobre $100.00).
- **N-7.** Captura diferida: fecha con formato inválido, hora 24:00, minuto 60, un minuto en el futuro → error; nota vacía, solo espacios o de 401 caracteres → error.
- **N-8.** Cajero que manda solo `lateNote` o solo `soldAt` → prohibido.
- **N-9.** `variantItemId` en una unidad sin padre → error en la línea.
- **N-10.** `requestId` ausente o con formato inválido → error de validación sin escribir nada.
- **N-11.** Producto eliminado del menú entre la vista previa y la confirmación → error en la línea; las ventas pasadas conservan nombre y precio.
- **N-12.** Motivo de anulación vacío, solo espacios o de 401 caracteres → error; venta inexistente → no encontrada.
- **L-1.** Mitad hacia arriba: un consumo exacto de 0.0005 → 0.001; 0.0004999… → 0.000; 1/3 × 3 por líneas separadas → 1.000 (fracción exacta, no 0.999).
- **L-2.** Un solo redondeo por artículo: dos líneas de 0.0005 cada una → 0.001 en total, no 0.002.
- **L-3.** RQ-1: ingrediente con CPP cuyo consumo redondea a 0.000.
- **L-4.** Rendimiento distinto de 1 (p. ej., 4 pza): bruta × cantidad ÷ rendimiento.
- **L-5.** RQ-2: consumo que supera `MAX_QUANTITY` → 422; clave del error.
- **L-6.** Medianoche: ventas a las 23:59:59 y 00:00:00 locales, con `TZ=UTC` y con `TZ=Asia/Tokyo` en el proceso de pruebas.
- **L-7.** Lunes (descanso): se puede vender; negocio propuesto el último del usuario.
- **L-8.** Ventana: exactamente 31 días atrás a las 00:00 → aceptada; 32 días → rechazada; hoy en el minuto actual → aceptada.
- **L-9.** Captura diferida cuya fecha cae en otro día de negocio que la hora real → `business_date` y `occurredOn` del documento con la fecha declarada; `recorded_at` con la real.
- **L-10.** RQ-3: total por encima de `SALE_MAX_TOTAL_CENTS` (30 líneas × 99 con precio alto).
- **L-11.** Variantes del menú: la etiqueta con espacios extra, mayúsculas o en NFD resuelve la misma clave (PT-1 A); renombrarla deja la unidad sin enlace («Sin descuento»).

### Pruebas automatizadas

**Existentes** (desde `restaurante/`): `npm run build:css`, `npm run typecheck`, `npm run lint` (sin `lint:fix`) y `npm test` completos; las nuevas `api/tests/unit/sales.test.ts` y `landing-pages/tests/integration/prisma-sales.test.ts`, y las de lotes, Kardex, reportes y usuarios ya existentes. Se anota la duración por archivo (ninguno > 20 s).

**Sondas temporales** (no se commitean; se borran al terminar). Ver la autorización A-1 sobre su ubicación. Archivos `qa-req-f-056-*.test.ts` con F-*, N-*, L-* y lo siguiente contra MySQL real (bases `restaurante_test*` de `makeScratchDatabase()`):

- **DB-1.** Ida y vuelta de decimales: `link_quantity` DECIMAL(13,3), `cost_value` y `cost_total` DECIMAL(19,4) con valores límite, sin coma flotante.
- **DB-2.** Folio sin huecos: ventas válidas intercaladas con ventas que fallan (pagos que no suman, precio cambiado, línea inválida, consumo fuera de rango) → folios 1..N contiguos.
- **DB-3.** 10 ventas simultáneas sobre los mismos insumos con poca existencia → todas registradas, `seq` contiguo por artículo, existencia exacta (negativa), folios contiguos y en orden de confirmación, sin 503.
- **DB-4.** Doble envío simultáneo de una venta **sin documento** (todas las líneas «Sin descuento») → 1 venta, sin hueco de folio.
- **DB-5.** Doble envío simultáneo con documento → 1 venta y 1 documento (repetición de la prueba permanente con más envíos: 5).
- **DB-6.** Dos anulaciones simultáneas → una reversión y un 409; existencias exactas.
- **DB-7.** Venta concurrente con un lote de producción y con un ajuste del mismo insumo → ningún movimiento perdido; `npm run inventory:verify` (o su función) sin incidencias.
- **DB-8.** Kardex: `reverseDocument` y `previewReversal` de un documento `venta` → `SaleDocumentNotReversibleError`; por la API del Kardex (`startAdmin`) → 409 `SALE_DOCUMENT_NOT_REVERSIBLE`.

**Mutaciones** (en una copia desechable del árbol; autorización A-2). Cada mutante se aplica solo, se ejecuta `sales.test.ts`, `prisma-sales.test.ts` y las pruebas de lotes, Kardex y reportes, y se revierte. Un mutante vivo es un hueco de cobertura que se informa (y, si protege un comportamiento sin prueba, se propone como prueba permanente funcional, `.claude/rules/testing.md`), no un defecto de producto:

- MU-1 redondeo por línea antes de sumar; MU-2 truncar en lugar de mitad hacia arriba; MU-3 sin «÷ rendimiento»; MU-4 explotar el Intermedio; MU-5 aceptar pagos que sobran (`!==` → `<`); MU-6 límites 30 → 31 líneas, 99 → 100, 3 → 4 pagos y forma repetida permitida; MU-7 fecha de negocio en UTC; MU-8 ventana `>` → `>=` y 31 → 32; MU-9 `reverseDocument` deja revertir `venta`; MU-10 la venta no suma al total del consumo; MU-11 `replayOf` sin comparar la huella; MU-12 folio con `MAX(folio)+1` sin candado; MU-13 Cajero con `costs` o `manage`; MU-14 fecha futura permitida; MU-15 anulación sin motivo; MU-16 `planProduction` con un redondeo distinto (protege RQ-5); MU-17 variante de otro padre aceptada; MU-18 artículo enlazado inactivo que descuenta igual.

### Pruebas de integración

- **I-1. Migración desde cero:** `prisma migrate deploy` en una base `restaurante_test*` vacía; colación `utf8mb4_es_0900_as_cs` de las seis tablas (`information_schema`); fila `(1, 0)` en `sale_folio`; sin deriva entre `schema.prisma` y las migraciones (`prisma migrate diff --from-migrations … --to-schema-datamodel …` con una base sombra `restaurante_test*`).
- **I-2. Migración sobre datos de E1:** base `restaurante_test*` con las migraciones de `main` y la semilla de inventario de `main` (usuarios de los cuatro roles, artículos, recetas, documentos y existencias); se aplica `ventas` y se comparan conteos y sumas de comprobación de `user`, `product*`, `inventory_*` antes y después; `user.role` conserva cada valor.
- **I-3. Vuelta atrás:** la imagen de `main` (API y `inventory:verify`) con `DATABASE_ALLOW_NEWER_SCHEMA` sobre la base migrada y con ventas registradas: arranca, lista usuarios, lee el inventario y el Kardex (con documentos `venta` y reversiones) y `verify` sin incidencias; con un usuario Cajero, se registra qué falla (lo que `despliegue.md` §6 deberá documentar en el PR 3).
- **I-4. Semilla:** `npm run inventory:seed-dev` dos veces contra una base `restaurante_test*` (nunca la base de desarrollo `restaurante`): primera carga enlaces y 6 ventas (pago mixto, pendientes y una anulada), segunda no carga nada; sin administrador o gerente activo, solo enlaces; `inventory:verify` limpio después.

### Pruebas de regresión

- **R-1.** `npm test` completo (las tres apps) y `npm run typecheck`, `npm run lint`, `npm run build:css` en 0.
- **R-2.** CA-21: `git diff main` sin cambios en `landing-pages/src`, `landing-pages/public`, el bot (`api/src/bot`), el menú público y `packages/core/catalog`; las pruebas de las landings y del bot pasan.
- **R-3.** Lotes de producción (RQ-5): pruebas existentes de `planProduction`, lotes, reversión y `verify` sin cambios y en verde; MU-16.
- **R-4.** Kardex: los demás tipos se siguen revirtiendo igual (compra, ajuste, merma, producción); conteo y reversión siguen rechazados.
- **R-5.** Usuarios: alta, edición y lista con los cuatro roles previos sin cambios; el formulario de `inventory-manager` no ofrece todavía «Cajero» (PR 2); la etiqueta «Cajero» se muestra si existe uno.
- **R-6.** Reporte de consumo: con datos sin ventas, los valores de las columnas previas y del total no cambian respecto de `main`; la vista muestra la columna «Venta» y su total (prueba de `inventory-manager` existente modificada).
- **R-7.** RQ-4: un Cajero (creado por la API de usuarios en la sonda) recibe 403 en productos, datos de página, usuarios, bot, cotizador e inventario (incluidos reportes y Kardex), y su inicio en `inventory-manager` responde sin error.
- **R-8.** Lint de inmutabilidad (RQ-10): un archivo temporal con `tx.saleLine.update`, `tx.salePayment.deleteMany`, `tx.saleLinkChange.update` y `tx.sale.delete` → `npm run lint` falla con los mensajes de REQ-F-056; `tx.sale.update` y `tx.saleLink.update` → no fallan. Se borra el archivo y el lint vuelve a 0.

### Pruebas responsive, de accesibilidad y UX/UI

El PR 1 solo cambia una vista: la columna «Venta» del reporte de consumo en `inventory-manager`.

- **V-1.** HTML renderizado (prueba existente y sonda con el doble de la API): encabezado de columna con `scope`, celda con su valor y unidad, total en el pie, y la columna ya no dice «Sin datos (llega con Ventas)».
- **V-2.** Navegador (autorización A-5): `inventory-manager` y `api` en puertos libres contra una base `restaurante_test*` sembrada, a 375×812, 768×1024 y 1440×900: sin desbordamiento horizontal de la página (la tabla se desplaza dentro de su contenedor, como las demás), foco visible al tabular y consola sin errores. Sin A-5, queda como revisión manual del usuario; ningún CA del PR 1 depende solo de ella.

### Pruebas de performance

- **P-1.** Informativa (R-4 formal es del PR 2; autorización A-6): `create` del repositorio contra MySQL con datos ficticios medianos (≈ 300 artículos, 60 recetas, 2 000 ventas): p50/p95 con 1 y con 5 ventas simultáneas sobre los mismos insumos, número de consultas por venta y `EXPLAIN` de la lista del día y de pendientes (que usen `sale_business_date_id_idx` y `sale_line_no_discount_reason_sale_id_idx`). Un resultado fuera del objetivo se informa como hallazgo, no bloquea.

### Pruebas SEO

No aplican: el PR 1 no toca las landings (R-2).

### Evidencia requerida

Salida de cada comando (código de salida, conteos de pruebas y duraciones), resultados de las sondas por caso, tabla de mutantes (muerto o vivo y por qué prueba), conteos y sumas de I-2, salida de I-3 e I-4, `EXPLAIN` de P-1 y, si hay A-5, capturas y texto de la página. Al final, la comprobación de limpieza (bases, procesos, puertos, worktrees, copias y archivos temporales).

### Criterios de aprobación

- CA-1 a CA-17 (en core) y CA-21 en PASS con evidencia; CA-18 a CA-20 se registran como «fuera del PR 1».
- `npm test`, `typecheck`, `lint` y `build:css` en 0.
- Migración aditiva comprobada (I-1, I-2) y vuelta atrás conforme a lo documentado (I-3), o la diferencia informada.
- DB-2 a DB-7 sin movimientos perdidos, sin huecos de folio y sin duplicados.
- Ningún defecto BLOCKER ni CRITICAL; los MAJOR, con decisión del usuario. Los mutantes vivos se informan como hallazgos de cobertura.
- Limpieza verificada.

## QA Report

### Ronda

1 (PR 1, 2026-12-09). Árbol sin commit sobre `main` `dc59ea7`, rama `feature/REQ-F-056-ventas-pos-descuento-receta`.

### Pruebas ejecutadas

Desde `restaurante/`, salvo que se indique otra cosa.

- `npm run build:css`: 0. `npm run typecheck`: 0. `npm run lint`: 0, sin avisos; `check-private-data` revisó 968 archivos.
- `npm test`: 0. Por app: landing-pages 60 archivos y 1 324 pruebas; api 67 y 927; inventory-manager 22 y 337. Duración de los archivos nuevos: `prisma-sales.test.ts`, 4.3 s; `sales.test.ts`, 0.24 s.
- Sondas temporales, ya borradas:
  - `api/tests/unit/qa-req-f-056-core.test.ts`: 11 casos con los stores en memoria, ejecutados con `TZ` sin definir, `TZ=UTC` y `TZ=Asia/Tokyo`, con el mismo resultado.
  - `api/tests/unit/qa-req-f-056-api.test.ts`: 2 casos con `startAdmin`.
  - `landing-pages/tests/integration/qa-req-f-056-mysql.test.ts`: DB-1 a DB-7 y DB-9, contra MySQL 8.4.
  - `landing-pages/tests/integration/qa-req-f-056-perf.test.ts`: P-1.
- Mutación: 23 mutantes en una copia desechable del árbol, ya borrada. Detalle en «Cobertura».
- Migraciones y semilla:
  - Bases `restaurante_test_qa_e1`, `restaurante_test_qa_fresh` y `restaurante_test_qa_shadow`, ya borradas.
  - Worktree de `main` con `npm ci` y `prisma generate`, ya retirado.
- `inventory-manager` y `api` de la rama, en 127.0.0.1:3921 y 3911, contra la base sembrada: HTML del reporte de consumo leído con `fetch` tras iniciar sesión.

### Criterios de aceptación

| CA | Resultado | Evidencia |
| --- | --- | --- |
| CA-1, CA-2 | PASS | Prueba permanente (630 g de masa y 280 g de queso al CPP). L-4: rendimiento 4 pza, 3 unidades → −67.500 g. DB-1: enlace de 1.333 con receta de 90.5 g → −120.637 g (120.6365, mitad hacia arriba). Valor 4.0172 a 0.0333. |
| CA-3 | PASS | L-1: 0.0005 g → −0.001 g. L-2: dos líneas de 0.0005 → un solo movimiento de −0.001 g. Tres líneas de 1/3 g → −1.000 g (fracción exacta). |
| CA-4 | PASS | Sin variante: `lines.0.variant` «Elige la variante.». Variante de otro padre o el propio padre: «Elige una variante de la lista.». Variante en una unidad simple: «Esta unidad no lleva variante.». Con «Sidral», sale 1 pza. |
| CA-5 | PASS | Prueba permanente. Al renombrar una variante, la unidad queda `sin_enlace` y la clave anterior se rechaza en la línea. |
| CA-6 | PASS | Prueba permanente (sale 80 g de «Carne de birria» y nada de su receta). |
| CA-7 | PASS | Prueba permanente. N-11: producto eliminado y renombrado; la venta pasada conserva «Taco de birria» y 3500. |
| CA-8 | PASS | «faltan $10.00» y «sobran $10.00». 3 pagos de 3333 + 3333 + 3834 en centavos enteros → OK. 0 o 4 pagos, forma repetida, forma desconocida, importe 0, negativo o fraccionario → error por campo. Total distinto del vigente → `SalePriceChangedError`. |
| CA-9 | PASS | 23:59:59 y 00:00:00 caen en días distintos en las tres TZ del proceso. DB-2: folios 1 y 2 sin hueco con 3 ventas fallidas en medio. DB-3: 10 ventas simultáneas con folios 1..10 en orden de id. DB-9: 8 simultáneas sin documento, folios 1..8. |
| CA-10 | PASS | Misma `requestId` de otro actor → venta distinta. Clave reutilizada → «Esta venta ya se registró (folio 1)…». `requestId` vacío, corto, de 65 caracteres, con espacios o nulo → error sin escribir. DB-4: 5 envíos simultáneos sin documento → 1 venta. DB-5: 5 con documento → 1 venta y 1 documento. |
| CA-11 (core) | PASS | Prueba permanente. Otro negocio o producto eliminado → error en la línea. |
| CA-12 | PASS | Prueba permanente (queso −180 g, «Crítico»). DB-3: masa −5 031.830 y queso −2 382.660, exactos. |
| CA-13 | PASS | `sin_enlace`, `sin_receta` y `articulo_inactivo` sin movimientos. La venta sin documento se anula solo cambiando el estado. Pendientes excluye las anuladas. |
| CA-14 | PASS | Prueba permanente y semilla: «Sin costo» en el reporte. Ver DEF-001, la marca de más. |
| CA-15 | PASS | Venta el día 9 y anulación el 10: 9 → +90 g; 10 → −90 g; 9-10 → 0. En el HTML, columna «Venta» con `scope="col"`, valores por insumo y total. Los valores (0.16 kg, 0.02 kg, 0.04 L) cuadran con la suma de movimientos `venta` del Kardex en SQL. |
| CA-16 | PASS | Motivo vacío, solo espacios o de 401 caracteres → error. Venta inexistente → `SaleNotFoundError`. DB-6: 4 anulaciones simultáneas → 1 ok, 3 `SaleAlreadyCancelledError`, 1 reversión, existencias exactas. Kardex: `previewReversal` y `reverseDocument` → `SaleDocumentNotReversibleError`; API → 409 `SALE_DOCUMENT_NOT_REVERSIBLE` en GET y POST. |
| CA-17 (core) | PASS | 31 días atrás a las 00:00 → OK; 32 → error; el minuto actual → OK; +1 min → «no pueden ser futuras». Formato, 24:00, :60 y 30/02 → error. Nota en blanco o de 401 caracteres → error; de 400 → OK. Cajero con solo nota o solo fecha → `SaleForbiddenError`. L-9: `business_date` y `occurredOn` del documento 2026-11-08; `recorded_at`, la hora real. |
| CA-18 a CA-20 | Fuera del PR 1 | Matriz de core: R-7. |
| CA-21 | PASS | `git diff main` sin cambios en `landing-pages/src`, `landing-pages/public`, `api/src/bot` ni `packages/core/catalog`; la suite completa pasa. |

### Defectos encontrados

#### DEF-001

- **Severidad:** MINOR.
- **Criterio afectado:** CA-14 y RF-4: «Costo incompleto» solo si falta un costo.
- **Descripción:** si el consumo de un ingrediente en una venta se redondea a 0.000, `planSale` no crea la salida ni registra su costo unitario. La línea y la venta quedan «Costo incompleto» aunque el artículo tenga CPP, y la línea aparece en pendientes.
- **Pasos:**
  1. Compuesto con rendimiento 3 y 0.001 g de queso (el queso tiene CPP 0.2000).
  2. Vender 1 unidad.
- **Esperado:** sin marca «Costo incompleto», porque el ingrediente tiene costo.
- **Actual:** `{"moves":[],"doc":null,"costIncomplete":true,"line":true,"cost":"0.0000"}` (sonda L-3; código en `sale-plan.ts`, líneas 191 y 209-210).
- **Impacto:** marcas y pendientes falsos. Es más probable con artículos en kg y condimentos de menos de 0.5 g por unidad vendida. El inventario no cambia: un consumo de 0.000 no sale por RN-8.
- **Recomendación:** que un consumo redondeado a cero no cuente como «sin costo».

#### DEF-002

- **Severidad:** TRIVIAL.
- **Criterio afectado:** DT-13: «422 en la línea».
- **Descripción:** un consumo que supera `MAX_QUANTITY` devuelve el error en `lines` y no en `lines.N`.
- **Evidencia:** sonda L-5 → `{"lines":"El consumo de «Bulto» supera el máximo…"}`.
- **Impacto:** la pantalla del PR 3 no podrá señalar la línea.
- **Recomendación:** asociar el error a la línea, o aceptar el comportamiento en la revisión del PR 3.

#### DEF-003

- **Severidad:** TRIVIAL.
- **Descripción:** un total mayor que `SALE_MAX_TOTAL_CENTS` (1 000 000 de pesos) no tiene un mensaje propio.
  - Con el total esperado en el tope: 409 `SalePriceChangedError`.
  - Con el total real: «Falta el total» y «importe mayor que 0».
  - La vista previa lo acepta.
- **Evidencia:** sonda L-10.
- **Impacto:** no es alcanzable con precios reales.
- **Recomendación:** un mensaje de límite propio cuando se haga el POS.

### Riesgos verificados (RQ-1 a RQ-4)

- **RQ-1:** confirmado. Es DEF-001 (MINOR).
- **RQ-2:** confirmado. Es DEF-002 (TRIVIAL).
- **RQ-3:** confirmado. Es DEF-003 (TRIVIAL).
- **RQ-4:** observación, no defecto del PR 1.
  - El administrador ya puede crear un Cajero por la API (`POST /usuarios` → 201, con los negocios descartados), y ese Cajero inicia sesión (200).
  - Recibe 403 en productos y página (`FORBIDDEN_BUSINESS`), y en usuarios, bot, cotizador, artículos, existencias, documentos, reversión, proveedores y reportes (`FORBIDDEN_ROLE`).
  - El formulario de `inventory-manager` no ofrece «Cajero» todavía, y su inicio sería «Elige un negocio» vacío.
  - Para el PR 2: el formulario de edición no tiene la opción «Cajero» para un usuario que ya lo sea.

### Regresión

- R-1 y R-2: PASS (ver arriba).
- R-3, lotes: pruebas de producción sin cambios y en verde. MU-16, que altera `planProduction`, lo detectan 6 pruebas.
- R-4, Kardex: el resto de reversiones sin cambios (suite en verde).
- R-5, usuarios: el formulario sigue con editor, gerente, cocina y admin.
- R-6, reporte de consumo: solo cambian la columna «Venta» y su total.
- R-7, permisos en core:
  - Cajero: `sell` y `read_today`, sin inventario ni negocios.
  - Editor y Cocina: sin ventas.
  - Administrador y Gerente: los 5 permisos de ventas.
- R-8, lint de inmutabilidad:
  - Bloquea `saleLine.update`, `salePayment.deleteMany`, `saleLinkChange.update`, `sale.delete`, `sale.deleteMany`, `sale.upsert` y `saleLine.upsert` (7 errores con los mensajes de REQ-F-056).
  - No bloquea `sale.update`, `sale.updateMany`, `saleLink.update` ni `saleLink.delete`.
  - La regla está activa en `packages/db`, `api/src`, `api/scripts` e `inventory-manager/src`. El archivo de la sonda se borró.
- **Migración:**
  - I-1, desde cero: las 6 tablas con `utf8mb4_es_0900_as_cs` y ninguna columna con otra colación. `sale_folio` contiene `(1, 0)`. `prisma migrate diff --exit-code`: «No difference detected», código 0.
  - I-2, sobre E1: base con las migraciones y la semilla de `main` y usuarios de los 4 roles (31 tablas). Tras `ventas`, `CHECKSUM TABLE … EXTENDED` es idéntico en las 31 tablas, incluida `user`. El ENUM pasa a `…,'cocina','cajero'` y los roles se conservan.
  - I-3, vuelta atrás con la API de `main`:
    - Sin `DATABASE_ALLOW_NEWER_SCHEMA` no arranca (`DATABASE_NEWER_THAN_CODE`, esperado).
    - Con `true` arranca y lee usuarios, artículos, existencias, documentos (incluido `venta` con referencia `V-5`), reportes y productos.
    - Con un usuario Cajero, `/usuarios` responde 503: es RT-2, conocido.
    - La imagen anterior sí deja previsualizar la reversión de un documento `venta` desde el Kardex: H-4 no existe en `main`.
    - El `inventory:verify` de `main` no admite el esquema nuevo.
    - Estos tres puntos deben ir en `despliegue.md` §6 en el PR 3.
  - I-4, semilla de la rama:
    - Sobre E1: 19 enlaces y 6 ventas (1 anulada); la segunda corrida no carga nada. `inventory_verify_ok artículos=20 movimientos=12 documentos=8`.
    - En una base nueva sin productos ni usuarios: inventario y Kardex cargados, sin enlaces ni ventas, con su mensaje.

### Cobertura (mutación)

- **Detectados por las pruebas permanentes:**
  - MU-3, ÷ rendimiento: solo `prisma-sales`.
  - MU-5, MU-7, MU-9, MU-10, MU-11, MU-14, MU-15, MU-16, MU-19.
- **Vivos (cada comportamiento lo comprueban mis sondas, pero ninguna prueba permanente lo protege):**
  - MU-1, redondeo por línea, y MU-2, truncar: CA-3 no lo distingue, porque todos los valores de la prueba son exactos.
  - MU-4: Intermedio enlazado directamente.
  - MU-6a a MU-6d: límites de 30 líneas, 99 unidades, 3 pagos y forma de pago repetida.
  - MU-8a y MU-8b: ventana de 31 días.
  - MU-12: folio con `MAX+1` sin candado. Lo detecta DB-9 (6 `IdempotencyRaceError` y folios [1, 2]), pero las pruebas permanentes no, porque los candados de existencia serializan sus ventas.
  - MU-13: matriz del Cajero (prevista en el PR 2).
  - MU-17: variante de otro padre.
  - MU-18: artículo enlazado inactivo.
- **Recomendación** (`.claude/rules/testing.md`, comportamiento de la app sin prueba): añadir a `sales.test.ts` un caso con un consumo fraccionario de mitad hacia arriba en dos líneas (MU-1 y MU-2), y a `prisma-sales.test.ts` las ventas simultáneas sin documento (DB-9, MU-12). Lo demás, a criterio del usuario. No se añadió nada: las sondas se borraron.

### Responsive

V-2 queda pendiente de revisión manual: hay dos navegadores Chrome conectados y el agente no puede pedir al usuario que elija uno. El HTML del reporte envuelve la tabla en `div.report-table … overflow-x-auto` con `role="region"`, `aria-labelledby` y `tabindex="0"`, como las demás tablas. Ningún CA del PR 1 depende de esta revisión.

### Accesibilidad

- Columna «Venta» con `th scope="col"`, filas con `th scope="row"` y `caption` presente.
- «Sin costo» se indica con texto, no solo con color.
- La celda de cabecera «Insumo clave» no lleva `scope`, igual que en `main`: no es una regresión.

### UX/UI

Sin cambios de UI salvo la columna y el texto explicativo del reporte. No hay diseño de Stitch aplicable al PR 1.

### Performance

P-1, informativa: 2 130 ventas y 29 776 movimientos, 60 recetas de 5 ingredientes y 300 artículos.

- Con 1 cajero: p50 71 ms, p95 87 ms.
- Con 5 simultáneos sobre los mismos insumos: p50 175 ms, p95 294 ms, máximo 319 ms, sin errores ni 503.
- Lista del día: 10 ms. Pendientes: 7 ms.
- `EXPLAIN`:
  - La lista usa `sale_business_date_id_idx` (range).
  - Pendientes usa `sale_business_date_id_idx` sobre `sale` y `sale_line_sale_id_line_key` sobre las líneas, con un filesort temporal sobre unas 90 filas. `sale_line_no_discount_reason_sale_id_idx` no se usa con estos datos.

Está dentro del objetivo de R-4. La medición formal sigue en el PR 2.

### SEO

No aplica.

### Pendientes de revisión manual

- V-2: el reporte de consumo a 375, 768 y 1440 px en el navegador.

### Limpieza

- Bases borradas: `restaurante_test_qa_e1`, `restaurante_test_qa_fresh` y `restaurante_test_qa_shadow`. La consulta a `information_schema.SCHEMATA` con el usuario de pruebas no devuelve ninguna `restaurante*`. Las bases de `makeDatabase()` las borró su propio `cleanup`.
- Procesos parados (API de `main`, API de la rama e `inventory-manager`); los puertos 3911, 3912, 3913 y 3921 están libres. No queda Vitest ni Prisma en marcha.
- Worktree de `main` retirado (`git worktree list`: solo el principal) y copia de mutación borrada. La copia era idéntica al árbol real al terminar (`diff -rq`).
- Sondas borradas: los 4 archivos `qa-req-f-056-*` y `qa-lint-probe.ts`.
- No se abrió ninguna pestaña.
- No se tocaron la base de desarrollo `restaurante` ni el contenedor, salvo crear y borrar bases `restaurante_test_qa*`.

### Resultado final

QA_APPROVED

### Corrección tras el QA del PR 1 (2026-12-09)

Decisión del usuario: corregir DEF-001 ahora, y DEF-002 y DEF-003 junto con él; añadir las dos pruebas recomendadas. Sin commit.

- **DEF-001** (`packages/core/sales/sale-plan.ts`, l. 192-197): un consumo que se redondea a 0.000 cuenta con costo 0. No marca «Costo incompleto» ni entra en pendientes.
- **DEF-002** (`sale-plan.ts`, l. 186-192): un consumo mayor que `MAX_QUANTITY` se señala en `lines.N`, en cada línea que consume el artículo.
- **DEF-003** (`sale-plan.ts`, l. 204, y `sale-repository.ts`, `readCents`, l. 149-157, usado en pagos y en el total esperado): un total o un importe por encima de `SALE_MAX_TOTAL_CENTS` da un error de validación con mensaje propio («supera el máximo por venta ($1000000.00): divide la venta»). Antes daba un 409 de precio o «Falta el total».
- **Pruebas permanentes:**
  - `api/tests/unit/sales.test.ts`, nuevo `describe` «redondeo y límites»:
    - DT-5: el redondeo fraccionario en dos líneas (0.0004 + 0.0004 → 0.001) y el caso de DEF-001;
    - DT-13: DEF-002 y DEF-003, en la vista previa y en el registro.
  - `landing-pages/tests/integration/prisma-sales.test.ts`: 8 ventas simultáneas sin documento, con folios 1 a 8 sin huecos (MU-12).
- **Sondas descartadas:** los dos casos nuevos de `sales.test.ts` fallan con cada una de estas mutaciones, aplicadas y revertidas:
  - quitar el costo 0 (DEF-001);
  - error en `lines` (DEF-002);
  - truncar en lugar de redondear (MU-2).

  MU-1, el redondeo por línea, queda cubierto por construcción: 0.0004 se redondea a 0 en cada línea, frente a 0.001 en el total.
- **Validaciones:**
  - `npm run typecheck`: 0;
  - `npm run lint`: 0;
  - `npm test`: 0, con 1 326, 928 y 337 pruebas;
  - duración de `prisma-sales.test.ts`: 5.2 s.
- **Limpieza:** sin bases `restaurante_test*`, sin procesos de Vitest y solo el worktree principal.

### Ronda 2 de QA: delta de la corrección (2026-12-09, senior-qa)

Solo se revisa el delta. Sin autorizaciones nuevas, así que no hubo sondas, mutaciones ni bases propias: revisé el código cambiado y ejecuté la suite del proyecto.

**Ejecutado**

- `npm run typecheck`: 0. `npm run lint`: 0.
- `npm test`: 0, con 1 326, 928 y 337 pruebas.
- `sales.test.ts`: 12 casos en verde. `prisma-sales.test.ts`: 3 en verde, 4.6 s.

**Resultados**

- **DEF-001: corregido.** Un consumo de 0.000 cuenta con costo 0. La prueba nueva lo comprueba con 1 pieza: sin documento, sin marca y sin pendientes.
  - No oculta un costo que falta de verdad: la rama con consumo > 0 no cambió (sin CPP, `planOutflow` devuelve null), y la prueba CA-4 sigue marcando la Coca-Cola sin CPP en la venta y en la línea.
  - Con varias líneas que suman más de 0, el artículo usa su costo real, o null si no lo tiene.
- **DEF-002: corregido.** El error va en `lines.N` (la prueba exige `['lines.1']`).
- **DEF-003: corregido.**
  - `readCents` solo cambia el mensaje cuando el importe supera el tope. Un importe válido sigue igual, y el texto no válido conserva su mensaje.
  - El tope del total sale en `total`, también en la vista previa. En la confirmación se comprueba antes que el precio cambiado, así que ya no responde 409.
  - Con importes por encima del tope, los mensajes salen en `payments.0.amount` y en `expectedTotalCents`.
- **CA-3 y CA-8: PASS.** La suma exacta de dos líneas con un redondeo (0.0008 → 0.001) queda protegida por una prueba permanente.
- **Pruebas nuevas:** funcionales y sin duplicar otras. Cubren los defectos corregidos, la regla de CA-3 y el folio con ventas simultáneas sin candado de existencias.

**No repetido, porque el delta no lo toca:** migración, semilla, vuelta atrás, rendimiento, reporte de consumo y lint de inmutabilidad (solo cambiaron dos archivos de `core/sales` y las pruebas).

**Observación (TRIVIAL, sin defecto):** un importe en texto de más de 10 dígitos recibe el mensaje genérico, no el de tope.

**Limpieza comprobada:** no queda Vitest ni ningún servidor; `git worktree list` solo muestra el principal; no queda ninguna base `restaurante_test*`. Borré el log temporal.

**Resultado de la ronda 2:** QA_APPROVED.

## Historial de cambios

### Versión 1 (2026-12-09)

Descripción inicial, aprobada por el usuario ("Aprobar v1 tal cual").

- P-1 a P-4 son respuestas del usuario.
- P-5, P-6, DA-1 a DA-8 y la revisión de PV-10 se presentaron con la recomendación aplicada y el usuario las confirmó en la validación.

### Revisión técnica T1 (2026-12-09, senior-fullstack)

Añadidas las secciones «Revisión técnica» (H-1 a H-6, PT-1 y DT-1 a DT-16) y «Technical Action Plan» (con la opción A de PT-1 aplicada). Estado: `NEEDS_TECHNICAL_CLARIFICATION` por PT-1. No se modificó código ni el contenido aprobado del analista.

### Implementación T2, PR 1 (2026-12-09, senior-fullstack)

Ticket movido a `in-progress/` (`IN_PROGRESS`) y rama `feature/REQ-F-056-ventas-pos-descuento-receta` desde `main`. Implementado el PR 1 (dominio y persistencia) y el cambio de REQ-F-049; añadida la sección «Implementation Result». Estado: `NEEDS_IMPLEMENTATION_APPROVAL`. Sin commit ni PR.

### QA Q1, PR 1 (2026-12-09, senior-qa)

Añadida la sección «QA Action Plan» del PR 1 (dominio y persistencia). No se ejecutaron pruebas ni sondas. Estado: `NEEDS_QA_PLAN_APPROVAL`, con las autorizaciones A-1 a A-6 pendientes del usuario.

### QA Q2, PR 1, ronda 1 (2026-12-09, senior-qa)

QA Action Plan aprobado por el usuario ("Aprobar plan"; A-1 a A-6 autorizadas). Ejecutada la validación y añadida la sección «QA Report». Resultado: `QA_APPROVED`, con DEF-001 (MINOR), DEF-002 y DEF-003 (TRIVIAL) y hallazgos de cobertura por mutación para que decida el usuario. Sondas, bases, worktree y copia de mutación eliminados.

### Corrección DEF-001 a DEF-003 (2026-12-09, senior-fullstack)

Corregidos los tres defectos del QA del PR 1 y añadidas las dos pruebas recomendadas (ver «Corrección tras el QA del PR 1»). Sin commit.

### QA Q2, PR 1, ronda 2 (2026-12-09, senior-qa)

Regresión del delta (corrección de DEF-001, DEF-002 y DEF-003, y tres pruebas permanentes nuevas). Typecheck, lint y `npm test` en 0. Defectos corregidos sin regresión. Resultado: `QA_APPROVED`.
