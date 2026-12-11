# REQ-F-056 — Ventas T1: punto de venta mínimo con descuento de insumos por receta

## Estado

DONE (2026-12-10). E2 (Ventas) T1 entregada en `main` con tres PR: #225 (dominio y persistencia, merge `de76d5b`), #226 (API, rol Cajero y pantallas de gestión, merge `ad80d12`) y #227 (punto de venta y cierre, sin migración, merge `a645ec9`). El CI y el despliegue de `main` terminaron en `success`. El usuario confirmó el merge y la revisión manual del punto de venta: «Mergeado y testeado». Siguiente paso de E2: T2 (caja y corte Zeta), que se refina con el business-analyst.

### Seguimientos tras el cierre (fuera de alcance, sin ticket)

- **`submit-guard.js` al volver con «atrás».** Observación del QA, ronda 2 del PR 3. `submit-guard.js` (REQ-F-039) no reactiva el botón de envío («Revisar y cobrar» y cualquier otro del admin) cuando el navegador restaura la página desde su caché de navegación: queda deshabilitado (`aria-busy`) hasta recargar. No duplica nada y es anterior a este ticket. Propuesta: un ajuste aparte que restablezca el estado en el evento `pageshow` cuando `event.persisted` sea verdadero.
- **Mutantes MU-24 y MU-25 sin prueba permanente** (ver «QA Report — PR 3»). MU-24: ninguna prueba cubre volver a productos después de confirmar y repetir el cobro con una clave nueva (un hueco pequeño de CA-10). MU-25: el resumen no exige la clave; falla a salvo porque el cobro responde 400 en `readCheckout`. No se añadió prueba porque el usuario no lo decidió; si se decide, va en la prueba más barata del flujo del punto de venta (`.claude/rules/testing.md`).

Anterior: QA_APPROVED (PR 3 de 3, el último de REQ-F-056: punto de venta y cierre). Commit y Pull Request en borrador hacia `main` desde `feature/REQ-F-056-ventas-pos`.

Anterior: QA_APPROVED (PR 3: punto de venta y cierre; QA ronda 2). DEF-005, DEF-006 y DEF-007 están corregidos y verificados en Chrome sin interfaz. Las siete pruebas permanentes matan sus mutantes. build:css, typecheck, lint y `npm test` terminan en 0. Ver «Ronda 2 de QA del PR 3» en «QA Report — PR 3». Rama `feature/REQ-F-056-ventas-pos`, sin commit ni PR.

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 3: corrección de DEF-005, DEF-006 y DEF-007 del QA ronda 1). Aprobada por el usuario: «Aprobar y volver a QA (Recomendado)».

Anterior: NEEDS_USER_DECISION (PR 3: punto de venta y cierre; QA ronda 1). Ver «QA Report — PR 3». DEF-005 (CA-10: atrás, reenviar y confirmar duplica la venta), DEF-006 (MINOR, foco de las cantidades) y DEF-007 (TRIVIAL) esperan la decisión del usuario. CA-11, CA-17, CA-20, CA-21, CA-18 y CA-19 en PASS. Rama `feature/REQ-F-056-ventas-pos`, sin commit ni PR.

Anterior: NEEDS_QA_PLAN_APPROVAL (PR 3). Plan aprobado: "Aprobar plan"; A-1 a A-7 autorizadas y A-8 no.

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 3: punto de venta y cierre). Rama `feature/REQ-F-056-ventas-pos` desde `main` (`ad80d12`, con los PR 1 #225 y PR 2 #226 mergeados). Ver «Implementation Result — PR 3». Sin commit ni PR.

Anterior: QA_APPROVED (PR 2: API, rol Cajero y pantallas de gestión), rondas 1 y 2; DEF-004 corregido. La revisión en navegador (375/768/1440, teclado, foco, contraste) queda como revisión manual del usuario. Rama `feature/REQ-F-056-ventas-api-gestion`; PR en borrador hacia `main`.

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 2, corrección tras la ronda 1 del QA): DEF-004 corregido y pruebas añadidas por decisión del usuario; ver «Corrección tras el QA del PR 2, ronda 1» en «Implementation Result — PR 2». Rama `feature/REQ-F-056-ventas-api-gestion`. Sin commit ni PR.

Anterior (QA ronda 1): QA_APPROVED (PR 2: API, rol Cajero y pantallas de gestión; QA ronda 2). DEF-004 corregido y RQ-1/RQ-2 cerrados con pruebas funcionales. Queda como revisión manual del usuario la parte de navegador: V-1, teclado y foco, contraste y consola (dos Chrome conectados). Ver «QA Report — PR 2» y «Ronda 2 de QA del PR 2». Plan aprobado ("Aprobar plan"; A-1 a A-8 autorizadas). Implementación del PR 2 aprobada por el usuario: "Aprobar e ir a QA". Rama `feature/REQ-F-056-ventas-api-gestion` desde `main` (`de76d5b`, con el PR 1 #225 mergeado). Sin commit ni PR.

Anterior: QA_APPROVED (PR 1: dominio y persistencia), ronda 2: DEF-001, DEF-002 y DEF-003 corregidos (ver «QA Report»). Rama `feature/REQ-F-056-ventas-pos-descuento-receta`. Implementación del PR 1 aprobada por el usuario: "Aprobar e ir a QA". QA Action Plan aprobado: "Aprobar plan"; autorizaciones A-1 a A-6 concedidas.

Respuesta del usuario a T1 (2026-12-09): PT-1 = "A: producto + etiqueta (Recomendado)"; plan técnico = "Aprobar plan e implementar". Alcance de esta fase: solo el PR 1.

## Aprobación

Aprobado por el usuario (versión 1, fecha 2026-12-09): "Aprobar v1 tal cual". Con esa aprobación quedan confirmadas P-5, P-6, DA-1 a DA-8 y la revisión de PV-10.

## Épica

E2 — Ventas (primer ticket). La épica se divide así (P-6 y DA-8):

| Ticket | Contenido |
| --- | --- |
| **T1 (este, REQ-F-056)** | Rol Cajero; enlace producto del menú ↔ artículo; registro de venta con el precio del menú congelado; pagos Efectivo, Tarjeta y Transferencia, también mixtos; descuento por receta con costo de lo vendido; lista y detalle; anulación total por error; columna «Venta» del reporte de consumo. |
| T2 ([REQ-F-057](REQ-F-057-ventas-caja-corte-ciego.md)) | Caja: apertura con fondo de caja diario configurable, entradas y retiros de efectivo, corte Zeta con cuadre por forma de pago; decisión sobre propinas. |
| Mesas — [REQ-F-058](../in-progress/REQ-F-058-ventas-mesas-cuentas-comensal.md) (`APPROVED`) | Mesas configurables, cuentas abiertas y cuenta dividida por comensal (D-T2-8 de REQ-F-057). |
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

## Implementation Result — PR 2

Alcance: **solo el PR 2** (instrucción del usuario: "sí, borra la rama y sigue con el PR 2"). Sin la pantalla del punto de venta (PR 3, requiere el diseño de Stitch aprobado). Sin commit ni PR.

### Rama

`feature/REQ-F-056-ventas-api-gestion`, desde `main` (`de76d5b`).

### Cambios realizados

- **Contratos** (`packages/contracts/sales.ts`, nuevo; `admin.ts`, `admin-client.ts`, `index.ts`): rutas `salesPaths`, códigos de error, esquemas con y sin costos (`costsVisible`), `SALES_ROLES` y `SALES_MANAGER_ROLES`, y los métodos del cliente (opciones, vista previa, alta con `Idempotency-Key`, lista, detalle, anulación, pendientes, enlaces, artículos enlazables, guardar y quitar enlace, historial).
- **API** (`api/src/admin/sales-routes.ts`, nuevo; `access.ts`, `router.ts`, `index.ts`, `server.ts`): `/api/v1/admin/ventas` con `access.sales` (401 → 403 permiso → 403 CSRF), cuerpos cerrados (64 KiB), el Cajero solo hoy (403 en otra fecha, captura diferida o detalle de otro día), errores de dominio a 404/409/422/503 y logs sin importes, motivos ni nombres.
- **Core**: `SaleLinkRepository.linkableItems()` (Compuestos, Intermedios y Reventas activos, con sus padres). Corrección TRIVIAL pendiente del QA del PR 1: un importe de texto de más de 10 dígitos recibe el mensaje del límite.
- **inventory-manager**:
  - Rol «Cajero» en el formulario de usuarios (alta y edición) y en la ayuda de roles.
  - El Cajero entra directo a `/ventas`.
  - Menú «Ventas» para administradores, gerentes y cajeros. Subnavegación Ventas/Pendientes/Enlaces solo para administradores y gerentes.
  - Pantallas nuevas (`controllers/sales.ts`, `views/sales.ts`, `pages/sales-list.html`):
    - lista del día con filtros (la fecha solo para quien gestiona);
    - detalle, con costos y documento del Kardex solo con `costsVisible`;
    - anulación con motivo: 303 al detalle; un doble envío o un 409 lleva al detalle «Anulada»;
    - Pendientes, con unidades sin enlace;
    - Enlaces por negocio: alta y cambio con versión (409 repinta el vigente), quitar (409/404 repinta la lista con aviso) e historial.
  - Todo sin JavaScript, con tablas con `caption` y `th`, y estados con texto.
  - Las claves de unidad viajan en la query (`negocio` y `unidad`), validadas con la forma de `sale-units.ts`.
- **Pruebas**:
  - `api/tests/integration/admin-sales-api.test.ts` (nuevo, CA-18 y CA-19): matriz por rol, 401 y CSRF en cada escritura, el Cajero sin costos y solo hoy, reenvío y clave reutilizada, 409 de precio, anulación y enlaces con versión e historial.
  - `landing-pages/tests/integration/admin-sales-e2e.test.ts` (nuevo, punta a punta con los procesos reales y MySQL), en el orden del flujo:
    - el alta del Cajero desde «Usuarios»;
    - el enlace desde «Ventas → Enlaces»;
    - una venta que baja la existencia;
    - el Cajero entra a «Ventas», con solo ese menú, sin costos, y recibe 403 en anular, enlaces e inventario;
    - el administrador anula y la existencia vuelve.
  - Actualizadas por el cambio de menú: `inventory-manager/tests/integration/inventory.test.ts` (el gerente ve «Inventario» y «Ventas»; el editor solo su negocio) y `bot-access.test.ts`.
- **Documentación**: `restaurante/docs/arquitectura.md` (API, permisos y pantallas de Ventas) y `restaurante/README.md` (API, rol Cajero y sección Ventas del admin). `.claude/CLAUDE.md` §8 y `despliegue.md` §6 quedan para el PR 3, como se acordó.

Desviaciones del Technical Action Plan:

- La prueba de API está en `api/tests/integration/admin-sales-api.test.ts`, no en `tests/unit/sales-routes.test.ts`.
- La de punta a punta está en un archivo propio, para que ningún archivo pase de 20 s.
- No hay `sale-links.ts` aparte: los enlaces van en `controllers/sales.ts` y `views/sales.ts`.
- La visibilidad del menú por rol se cubre con las pruebas existentes de inventory-manager y la de punta a punta, sin un doble nuevo de la API.

### Criterios de aceptación

| Criterio | Estado |
| --- | --- |
| CA-5 | Cumplido: historial del enlace con quién, cuándo, antes y después, en la API y en el admin. |
| CA-16 | Cumplido: anulación con motivo desde el admin; la existencia vuelve (punta a punta). |
| CA-17 | Parcial: la API rechaza la captura diferida del Cajero (403). El formulario del Gerente llega con el POS (PR 3). |
| CA-18 | Cumplido. El Cajero recibe 403 y no ve el control en anular, enlaces, pendientes, otro día, inventario, productos y usuarios. Editor y Cocina reciben 403 en ventas y no ven «Ventas». |
| CA-19 | Cumplido: todas las escrituras exigen sesión y CSRF. |
| CA-21 | Cumplido: la suite completa pasa. |
| CA-10, CA-11 y CA-20 | Pendientes del PR 3 (POS). |

### Validaciones ejecutadas

- `npm run typecheck`: 0.
  - Se corrigió el tipado de `admin-sales-api.test.ts`: `Promise.all` sobre `map` daba `Session | undefined`.
- `npm run lint`: 0, sin avisos (check-private-data: 983 archivos, sin datos privados).
- `npm run build:css`: correcto.
- `npm test`: 0.
  - landing-pages: 61 archivos y 1331 pruebas.
  - api: 68 archivos y 929 pruebas.
  - inventory-manager: 22 archivos y 337 pruebas.
- Duración por archivo:
  - `admin-sales-e2e.test.ts`: unos 6 s;
  - `admin-sales-api.test.ts`: unos 1 s.
- Sonda temporal (borrada) contra los procesos reales:
  - 422 de fecha inválida en su campo;
  - Pendientes y unidades sin enlace;
  - historial;
  - negocio y venta inexistentes: 404;
  - conflicto 409 al guardar un enlace;
  - 422 por campo;
  - quitar un enlace ya quitado (409 con aviso);
  - reanular, que lleva al detalle.
  - Corregido por la sonda:
    - quitar un enlace ya quitado daba 404 genérico; ahora repinta la lista con un aviso;
    - el 409 al guardar mostraba lo escrito aunque decía «se muestra el vigente»; ahora muestra el vigente.

**Medición R-4** (script temporal no versionado, borrado):

- Entorno:
  - API real (proceso) contra el MySQL local;
  - 18 unidades de Molotes enlazadas a un Compuesto con receta de 6 insumos (orden = 3);
  - 900 ventas de historia en 30 días;
  - cada venta medida tiene 3 líneas.
- 1 cajero, 100 ventas seguidas: p50 45 ms, p95 58 ms, máximo 64 ms. Las 100 respondieron 201. Objetivo: p95 < 300 ms.
- 5 cajeros simultáneos, 40 ventas cada uno: p50 151 ms, p95 160 ms, máximo 175 ms, unas 33 ventas/s. Las 200 respondieron 201 y no hubo ningún 503. Objetivo: p95 < 1 s.
- Folios: 1210, consecutivos y sin huecos.
- Tiempos de lectura por la API: `GET /ventas` (hoy) entre 13 y 31 ms; `GET /ventas/pendientes` (30 días) unos 14 ms.
- `EXPLAIN` de las consultas:
  - la lista y su conteo usan `sale_business_date_id_idx`, la lista con `Backward index scan`;
  - **pendientes** recorre `sale_line` completa (`type ALL`, filesort, 2 730 filas), porque el `OR` entre `no_discount_reason` y `cost_incomplete` no usa índice. Hoy cuesta unos 14 ms. Con unas 100 000 líneas al año seguirá siendo una consulta de gestión, pero conviene vigilarla. Mejora posible, sin aplicar: unir dos consultas indexadas, o un índice por `cost_incomplete`. Se deja como riesgo.

### Archivos afectados

- **Nuevos**:
  - `restaurante/packages/contracts/sales.ts`;
  - `restaurante/api/src/admin/sales-routes.ts`;
  - `restaurante/api/tests/integration/admin-sales-api.test.ts`;
  - `restaurante/inventory-manager/src/controllers/sales.ts`;
  - `restaurante/inventory-manager/src/views/sales.ts`;
  - `restaurante/inventory-manager/src/views/pages/sales-list.html`;
  - `restaurante/landing-pages/tests/integration/admin-sales-e2e.test.ts`.
- **Modificados**:
  - **contracts**: `restaurante/packages/contracts/{admin,admin-client,index}.ts`;
  - **core**: `restaurante/packages/core/sales/{sale-link-repository,sale-repository}.ts`;
  - **api**:
    - `restaurante/api/src/admin/{access,index,router}.ts`;
    - `restaurante/api/src/server.ts`;
    - `restaurante/api/tests/support/admin.ts`;
  - **inventory-manager**:
    - `restaurante/inventory-manager/src/{app,routes}.ts`;
    - `restaurante/inventory-manager/src/controllers/admin.ts`;
    - `restaurante/inventory-manager/src/views/{index,users}.ts`;
    - `restaurante/inventory-manager/tests/integration/{inventory,bot-access}.test.ts`;
  - **documentación**: `restaurante/docs/arquitectura.md` y `restaurante/README.md`;
  - este ticket.

### Riesgos o pendientes

- PR 3:
  - la pantalla del POS, con el diseño de Stitch aprobado (CA-10, CA-11 y CA-20);
  - el formulario de captura diferida del Gerente;
  - `.claude/CLAUDE.md` §8 y `despliegue.md` §6;
  - la lista de revisión manual.
- Consulta de pendientes sin índice (ver R-4).
- Un enlace a una unidad que salió del menú no aparece en la lista de enlaces; sí aparece en su historial.
- Limpieza comprobada:
  - 0 bases `restaurante_test*`;
  - ningún proceso de Vitest ni de servidores;
  - un solo worktree;
  - la sonda y el script de R-4 se borraron.

### Corrección tras el QA del PR 2, ronda 1 (2026-12-09)

Decisiones del usuario: DEF-004 = "Corregir en este PR (Recomendado)"; pruebas = "Sí, añadirlas (Recomendado)". Sin commit.

**DEF-004.** `restaurante/inventory-manager/src/session.ts` (líneas 60-61) añade `/ventas` a `RETURN_PATTERNS`. Tras entrar al admin, o cuando la sesión caduca, se vuelve a la pantalla de Ventas con su query. El patrón es el mismo de `/inventario`:
- solo segmentos de minúsculas, dígitos y guiones;
- una query solo con caracteres ya codificados;
- el tope de 3 000 caracteres.

Así no se abre una redirección a otro sitio: `/ventas//evil.example` y `/ventas?next=//evil.example` vuelven a `/`.

**Pruebas permanentes** (todas en archivos existentes):

- `inventory-manager/tests/unit/config-session.test.ts` (líneas 85-92). Siete casos de `sanitizeNext`:
  - aceptados: `/ventas`, `/ventas/12/anular`, la lista con filtros y la edición de un enlace con `p1%3Apieza`;
  - rechazados: `//evil`, `next=//` y `/ventasx`.
- `api/tests/integration/admin-sales-api.test.ts`:
  - La matriz por rol añade cinco columnas: vista previa, historial, `PUT` y `DELETE` de enlace, y alta. Están en las líneas 31 y 45-57.
    - Administrador y gerente: 200, 200, 422, 422 y 201.
    - Cajero: 200, 403, 403, 403 y 201.
    - Editor y Cocina: 403 en todas.
  - Sin CSRF, una escritura que no le toca al rol da 403 `FORBIDDEN_ROLE`, no `CSRF_INVALID`. Se prueba con el editor dando de alta una venta y con el Cajero en un `PUT` de enlace (líneas 77-85).
  - La vista previa del Cajero responde `costsVisible: false`, sin `outflows`, `costTotal`, `costValue`, `unitCost` ni `missing` (líneas 103-106).
- `landing-pages/tests/integration/admin-sales-e2e.test.ts` comprueba que el HTML del Cajero no lleva el campo `fecha` en la lista (línea 127) ni el enlace «Anular» en el detalle (líneas 128-130).

**Mutación breve.** Se revirtió cada cambio y se comprobó con `cmp` que los archivos quedaron como antes. Cada prueba nueva falló con su mutación:

| Mutación | Resultado |
| --- | --- |
| M1: sin el patrón `/ventas` | 4 fallan en `config-session` |
| M2: CSRF antes que el permiso en `access.sales` | 1 falla |
| M3: la vista previa completa para el Cajero | 1 falla |
| M4: el historial con `read_today` | 1 falla, la matriz |
| M5: el campo de fecha siempre visible | falla la de punta a punta |
| M6: «Anular» para todos | falla la de punta a punta |

**Validaciones.**

- `npm run typecheck`: 0.
- `npm run lint`: 0.
- `npm test`: 0.
  - landing-pages: 61 archivos y 1331 pruebas.
  - api: 68 archivos y 929 pruebas.
  - inventory-manager: 22 archivos y 344 pruebas.
- La prueba de punta a punta tarda unos 6 s.

**Limpieza.** Comprobada:
- 0 bases `restaurante_test*`;
- ningún proceso;
- un solo worktree;
- las copias de la mutación, borradas.

## Implementation Result — PR 3

Alcance: **solo el PR 3** (pantalla del punto de venta y cierre), con el diseño de Stitch aprobado por el usuario (proyecto «Culinary Operations Workstation», pantallas «Nueva venta - Paso 1: Productos» y «Nueva venta - Paso 2: Resumen y cobro») y sus cinco ajustes. No se guardó nada en `_stich_source_/` (no autorizado). Sin commit ni PR.

### Rama

`feature/REQ-F-056-ventas-pos`, desde `main` (`ad80d12`).

### Cambios realizados

- **Punto de venta en `inventory-manager`** (`src/controllers/sale-pos.ts` y `src/views/sales-pos.ts`, nuevos; plantillas `pages/sale-{new,checkout,retry}.html` y `partials/sale-*.html`). Tres pasos que funcionan sin JavaScript, para administradores, gerentes y cajeros:
  - `GET /ventas/nueva[?negocio=]` (paso 1): indicador «Paso 1 de 3 · Productos» en su propia fila (ajuste 1); negocio con radios grandes, con el propuesto del día marcado por la API (DT-11) y el texto «Propuesto para hoy» (ajuste 3: radio nativo además del rojo); productos del negocio con precio agrupados por producto, una fila por unidad de venta (pieza, orden, unidad o variante del menú) con precio y cantidad de 44 px; marca ámbar con texto «No disponible en la web» (se vende igual; CA-11); lista en dos columnas desde 768 px (ajuste 5); pie fijo con piezas, total y «Revisar y cobrar».
  - `POST /ventas/nueva/resumen`: vista previa en la API (precios y total del servidor). Una cantidad inválida, ninguna línea o un error de la API por línea vuelven al paso 1 (422) con el error junto a su campo y una alerta con foco que enlaza a cada uno.
  - Paso 2 (cobro): «Paso 2 de 3 · Resumen y cobro», resumen con cifras tabulares y total; pagos en Efectivo, Tarjeta y Transferencia, un método por fila (Efectivo lleva el total de inicio); saldo «faltan/sobran»; «Efectivo recibido» y «Cambio», calculados en el servidor con «Calcular cambio» (no se guardan, P-5); para administradores y gerentes, la captura diferida con fecha y hora y nota (CA-17); «Confirmar venta» y «Volver a productos» (conserva las cantidades).
  - `POST /ventas/nueva/cobro` con `confirm`: 303 al detalle con «Venta registrada, folio N.», el cambio si se calculó y el enlace «Nueva venta» (ajuste 4: el paso 3 es el detalle).
- **Estados de error** (todos con `role="alert"`, foco al cargar, icono y texto; no solo color):
  - diferencia de pagos (422 de la API con «faltan/sobran»);
  - error en una línea (paso 1, junto al campo);
  - precio cambiado (409 `SALE_PRICE_CHANGED`: el cobro vuelve con el total vigente y un aviso; también si cambió entre dos repintados);
  - venta ya registrada (409 `IDEMPOTENCY_KEY_REUSED`: el folio, «Empezar una venta nueva» y «Ver las ventas de hoy»);
  - API no disponible (503: página «Reintentar» con todo lo escrito oculto; si la venta ya se había registrado, la clave evita duplicarla).
- **Idempotencia (CA-10):** la clave del envío (`randomUUID`) se genera al mostrar el cobro y viaja oculta junto con las líneas y el total visto. Un doble toque, una recarga o el botón atrás reenvían la misma clave y la API devuelve la venta ya registrada (303 al mismo detalle).
- **Formularios cerrados:** el paso 1 solo acepta `q.<unidad>` y `qv.<variante>.<unidad>` con la forma de una clave de unidad; el paso 2, sus campos y `l.N.{u,q,v}`. Un campo desconocido o un valor oculto manipulado es 400. El Cajero que envía `fecha` o `nota` recibe el 403 de la API.
- **Variantes del artículo enlazado (DA-3):** en lugar de un selector con una sola cantidad, cada variante activa es una fila con su propia cantidad («Coca-Cola Vidrio · Sidral»). Así una venta mezcla variantes (2 Coca y 1 Sidral) sin un paso extra (R-3) y nunca queda una línea sin variante elegida. El estado elegido es el número escrito, no un color. **Decisión a confirmar por el usuario** (se aparta del selector del diseño).
- **Banners de error:** parcial propio `sale-alert.html` con icono (⚠, `aria-hidden`) y texto, como pide el diseño; los avisos de éxito usan el `notice` del admin.
- **JS solo como mejora** (`public/js/modules/sale-pos.js`, registrado en `main.js`): muestra los botones menos y más (ocultos sin JS), suma piezas y total en vivo, dice cuánto falta o sobra y calcula el cambio, y oculta «Calcular cambio».
- **Navegación:** sin barra inferior (ajuste 2); se usa el menú del admin con «Ventas». El inicio del Cajero pasa a `/ventas/nueva` (lo que decía el plan; el PR 2 lo dejó en `/ventas` porque no había punto de venta). La lista de ventas muestra «Nueva venta» a los tres roles.
- **CA-17 (b):** el PR 2 solo tenía el rechazo de la API al Cajero; el formulario del Gerente se añadió en el paso 2 (no había nada que duplicar).
- **Documentación:**
  - `restaurante/docs/arquitectura.md`: punto de venta e inicio del Cajero;
  - `restaurante/README.md`: sección «Punto de venta»;
  - `restaurante/docs/despliegue.md` §6: «Volver a una versión anterior a REQ-F-056 con usuarios Cajero o ventas». Cubre `/usuarios` en 503 con un Cajero, que la `api` anterior permitiría revertir un documento `venta` (no hacerlo), que su `inventory:verify` rechaza la base con la migración `ventas`, y la degradación previa de los cajeros;
  - `.claude/CLAUDE.md` §8: rol Cajero, gerente con ventas, API de ventas, sección «Ventas» y `core/sales`.

### Criterios de aceptación

| Criterio | Estado |
| --- | --- |
| CA-10 | Cumplido. Reenviar el mismo «Confirmar venta» lleva al mismo detalle y hay una sola venta; con otro contenido y la misma clave, 409 con el folio (prueba de punta a punta). |
| CA-11 | Cumplido. Solo los productos del negocio elegido (sin ids de Birria en Molotes); el producto «no disponible» aparece con su marca y su campo de cantidad. Los productos sin precio no llegan desde la API (`saleUnitsOf`, PR 1). |
| CA-17 | Cumplido. El Gerente o el Administrador registra con fecha pasada y nota, y queda con esa fecha del negocio. Sin nota, 422 junto al campo. El Cajero no ve los campos (y la API le da 403). |
| CA-20 | Cumplido en el servidor y en el HTML: venta completa sin JavaScript (prueba de punta a punta, con formularios reales), controles nativos navegables con teclado, foco visible del admin, alertas con texto y foco. Capturas a 360 px y 820 px sin desbordes. Falta la comprobación humana con teclado en un navegador (revisión manual). |
| CA-21 | Cumplido: no cambian landings, menú público ni bot; la suite completa pasa. |
| CA-1 a CA-9, CA-12 a CA-16, CA-18, CA-19 | Cubiertos en los PR 1 y 2; sin cambios. |

### Validaciones ejecutadas

- `npm run build:css`: correcto.
- `npm run typecheck`: 0.
- `npm run lint`: 0, sin avisos (check-private-data: 990 archivos).
- `npm test`: 0.
  - landing-pages: 61 archivos y 1331 pruebas;
  - api: 68 archivos y 930 pruebas;
  - inventory-manager: 22 archivos y 346 pruebas.
- `admin-sales-e2e.test.ts` (2 casos, procesos reales y MySQL): unos 7.7 s el archivo.
- **Pruebas permanentes**, funcionales y en archivos existentes:
  - `landing-pages/tests/integration/admin-sales-e2e.test.ts`. El caso del Cajero registra ahora la venta por el punto de venta, en lugar de usar el repositorio, y cubre: inicio en `/ventas/nueva`, CA-11, la alerta «faltan», el 303 con folio y cambio, el reenvío sin duplicar (CA-10) y la existencia que baja. Caso nuevo del Gerente: precio cambiado (409 y total vigente), captura diferida sin nota (422 en el campo) y con nota (fecha del negocio de ayer), y la clave reutilizada (409 con el folio).
  - `inventory-manager/tests/unit/enhancements.test.ts`: dos casos de `sale-pos.js` (menos y más con tope 0-99 y total en vivo; saldo, cambio y botón oculto).
- **Sonda temporal (borrada)** con la API real, MySQL y la semilla de desarrollo (inventario, Kardex y enlaces):
  - paso 1 de los dos negocios: Birria con 2 filas por variante y 8 sin variante;
  - cantidad 100, venta vacía, diferencia de pagos, «Calcular cambio» y «Volver a productos»;
  - confirmación (303 `?ok=created&cambio=73500`), clave reutilizada y la captura diferida con fecha fuera de la ventana y sin nota;
  - API detenida: 503 con «Reintentar».
  - Capturas con Chrome sin interfaz, en un iframe de 360 px y de 820 px: sin desbordes, dos columnas en tableta, alerta con foco visible. Se corrigió la alineación del control de cantidad cuando la etiqueta ocupa dos líneas.

**Medición R-4** (misma sonda, no versionada):

- Entorno: semilla de desarrollo, 2 000 ventas de historia y ventas de 3 líneas de Molotes enlazadas a un Compuesto con receta (pieza ×1, orden ×2, otra pieza ×3).

| Medición | p50 | p95 | Máximo | Respuestas |
| --- | --- | --- | --- | --- |
| API directa (`POST /api/v1/admin/ventas`), 1 cajero, 100 ventas | 20 ms | 27 ms | 37 ms | 201 en todas |
| API directa, 5 cajeros a la vez, 40 ventas cada uno | 37 ms | 45 ms | 59 ms | 201 en las 200, sin 503; unas 131 ventas/s |
| Punto de venta completo (`POST /ventas/nueva/cobro`: sesión y alta), 1 cajero, 100 ventas | 25 ms | 32 ms | 33 ms | 303 en todas |
| Punto de venta, 5 cajeros a la vez | 38 ms | 45 ms | 67 ms | 303 en las 200 |

- Objetivo cumplido: p95 < 300 ms con 1 cajero y < 1 s con 5.
- 2 601 ventas con folios contiguos del 1 al 2 601.
- `GET /ventas` (hoy, por el admin): 13 ms.

### Archivos afectados

- **Nuevos**:
  - `restaurante/inventory-manager/src/controllers/sale-pos.ts`;
  - `restaurante/inventory-manager/src/views/sales-pos.ts`;
  - `restaurante/inventory-manager/src/views/pages/sale-{new,checkout,retry}.html`;
  - `restaurante/inventory-manager/src/views/partials/sale-{alert,alert-item,business-option,late,product,product-list,step-segment,steps,summary-line,tag,unit}.html`;
  - `restaurante/inventory-manager/public/js/modules/sale-pos.js`.
- **Modificados**:
  - `restaurante/inventory-manager/src/{app,routes}.ts`;
  - `restaurante/inventory-manager/src/controllers/{admin,sales}.ts`;
  - `restaurante/inventory-manager/src/views/{index,sales}.ts`;
  - `restaurante/inventory-manager/public/js/main.js`;
  - `restaurante/inventory-manager/tests/unit/enhancements.test.ts`;
  - `restaurante/landing-pages/tests/integration/admin-sales-e2e.test.ts`;
  - `restaurante/docs/{arquitectura,despliegue}.md` y `restaurante/README.md`;
  - `.claude/CLAUDE.md`;
  - este ticket.

### Riesgos o pendientes

- **Decisión del usuario:** las variantes del artículo enlazado se muestran como una fila con cantidad por variante, no como un selector (ver «Cambios realizados»).
- **Fuera del alcance:** el detalle de la venta muestra la línea con el producto y la unidad, sin el nombre de la variante del inventario (pantalla del PR 2; la variante se guarda en `variantItemId`).
- **No consultado:** el HTML de Stitch. La herramienta `download_file` del servidor de Stitch no estaba disponible en la sesión del agente, así que la implementación sigue la descripción del diseño y los cinco ajustes del prompt.
- **No ejecutado en local:** el procedimiento de vuelta atrás de `despliegue.md` §6 (necesita las imágenes de producción anteriores a REQ-F-056). Lo que dice está comprobado en el código:
  - `inventory-verify.ts` llama a `verifyDatabase` sin `allowNewerSchema`;
  - antes de REQ-F-056, `reverseDocument` solo rechazaba `reversion` y `conteo`;
  - un rol desconocido da 503, igual que con Cocina.
- **Limpieza comprobada:** 0 bases `restaurante_test*`, ningún proceso de Vitest ni de servidores, un solo worktree. Se borraron la sonda y sus HTML y capturas del scratchpad.

### Lista de revisión manual (usuario)

1. Con un Cajero, en un móvil o a 360 px: entrar al admin lleva a «Nueva venta»; el indicador «Paso 1 de 3» no se corta; no hay barra inferior.
2. Solo con teclado (Tab, flechas en los radios, Enter): elegir el negocio, escribir cantidades, «Revisar y cobrar», escribir los pagos, «Confirmar venta». El foco se ve en cada control y, tras un error, cae en la alerta.
3. Con JavaScript: los botones menos y más (44 px), el total del pie y el cambio en vivo. Sin JavaScript (desactivado en el navegador): «Calcular cambio» y la venta completa.
4. Pagos que no suman, cantidad 100, venta vacía y una variante de bebida (Birria) mezclando dos variantes en la misma venta. Confirmar que la fila por variante es aceptable (decisión pendiente).
5. Doble toque en «Confirmar venta» y botón atrás tras confirmar: una sola venta en la lista.
6. Como Gerente: captura diferida con fecha de ayer y nota; sin nota, el error junto al campo; el Cajero no ve esos campos.
7. Tableta (768-1024 px): la lista de productos en dos columnas.
8. Contraste de la marca «No disponible en la web» (ámbar sobre superficie) y de las alertas, y la consola del navegador sin errores.

### Corrección de los defectos del QA del PR 3, ronda 1 (2026-12-09)

Decisiones del usuario: DEF-005 «Corregir ahora (Recomendado)»; DEF-006 y DEF-007 «Corregir ambos (Recomendado)»; pruebas permanentes «Las siete (Recomendado)». Sin commit ni PR.

**Cambios:**

- **DEF-005 (CA-10, MAJOR):** la clave del envío ya no nace en `POST /ventas/nueva/resumen`. La genera `GET /ventas/nueva` (`randomUUID`, 122 bits aleatorios: no adivinable) y viaja oculta (`clave`) en el formulario del paso 1, en sus repintados con error, en «Volver a productos», en «Reintentar» y en el cobro. El resumen la exige (`/^[A-Za-z0-9_-]{16,64}$/`; ausente o inválida, 400). Así, atrás tras confirmar y reenviar el formulario del paso 1 vuelve al cobro con la misma clave: confirmar devuelve la venta ya registrada (303 al mismo detalle) o, si cambió el contenido (otros pagos o cantidades), el 409 existente «Esta venta ya se registró (folio N)» con «Empezar una venta nueva». La API guarda la clave por usuario (`${actorId}:venta:${requestId}`), así que no es compartible entre usuarios. Cambiar de negocio (formulario GET) o «Nueva venta» abre una venta nueva con otra clave. Archivos: `inventory-manager/src/controllers/sale-pos.ts`, `src/views/sales-pos.ts`, `src/views/pages/sale-new.html`; `README.md` y `docs/arquitectura.md` actualizados.
- **DEF-006 (MINOR):** los campos de cantidad (`partials/sale-unit.html`) llevan el mismo contorno de foco que `field-input.html`: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maiz` (sin colores nuevos).
- **DEF-007 (TRIVIAL):** sin JavaScript, el radio no puede recargar la lista con HTML nativo sin cambiar el flujo (haría falta mezclar los dos formularios o pintar las dos listas), así que solo se ajustó la ayuda para que sea verdadera: «Para cambiar de negocio, márcalo y pulsa «Ver productos de este negocio»: se muestran sus productos y la venta empieza de nuevo.».

**Pruebas permanentes (las siete), en `landing-pages/tests/integration/admin-sales-e2e.test.ts`** (archivo existente, dentro de sus dos casos, sin arrancar otra pila; el archivo tarda 7.4 s): (1) cobro con un campo desconocido, con una línea incompleta (`l.0.q` ausente) y con una línea saltada (`l.2.*` sin `l.1.*`) → 400, sin venta; (2) POST al cobro desde otro origen con el `_csrf` válido → 403, sin venta; (3) confirmar el cobro repintado tras un 422 y tras «Calcular cambio» → el mismo detalle, una venta; (4) recibido menor que el efectivo → 422 con el error en `#f-recibido-error`; (5) precio cambiado al repintar con «Calcular cambio» → 409 con el aviso; (6) cantidad 100 en el paso 1 → 422 con el error junto a su campo; (7) DEF-005: tras confirmar, reenviar el formulario del paso 1 y confirmar → el mismo detalle, `sale.count() = 1`. No había pruebas equivalentes (la mutación del QA las dejó vivas: MU-2, MU-3, MU-16, MU-6, MU-10, MU-8 y MU-5).

**Cada prueba falla sin el cambio que protege** (mutación sobre una copia de `sale-pos.ts`, restaurada y comprobada con `cmp`):

| Mutación | Resultado | Fallo |
| --- | --- | --- |
| M1a: cobro abierto a cualquier campo | muerto | `expected 303 to be 400` |
| M1b: sin la comprobación de líneas saltadas | muerto (tras añadir el caso de la línea saltada; con solo la línea incompleta quedaba vivo, porque la cubre la validación por línea) | `expected 303 to be 400` |
| M2: sin `assertSameOrigin` | muerto | `expected 303 to be 403` |
| M3: clave nueva en cada repintado | muerto | `expected '/ventas/2…' to be '/ventas/1…'` |
| M4: recibido menor que el efectivo aceptado | muerto | `expected 200 to be 422` |
| M5: sin el aviso de precio cambiado al repintar | muerto | `expected 200 to be 409` |
| M6: tope de la cantidad del paso 1 a 999 | muerto | el error llega de la API («de 1 a 99»), no del campo («de 0 a 99») |
| M7: clave generada en el resumen (el código anterior, DEF-005) | muerto | `expected '/ventas/2…' to be '/ventas/1…'` |

**Validaciones (desde `restaurante/`):** `npm run build:css` → 0; `npm run typecheck` → 0; `npm run lint` → 0 (sin errores ni avisos); `npm test` → 0 (landing-pages 61 archivos / 1331 pruebas, api 68 / 930, inventory-manager 22 / 346).

**Limpieza:** 0 bases `restaurante_test*` en el MySQL de pruebas (comprobado en `information_schema.schemata`); ningún proceso de Vitest ni servidor; `git worktree list` solo con el árbol principal; borrados el script de mutación, la copia de `sale-pos.ts` y el log en el scratchpad. Las evidencias del QA (`qa/rq1-results.json` y capturas) no se tocaron: son del QA.

**Criterios:** CA-10 corregido (doble toque, recarga, reenvío tras atrás, repintados y clave reutilizada → una sola venta); CA-20 con el foco de las cantidades corregido. Pendiente para el QA: repetir RQ-1 y el foco en el navegador.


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

## QA Action Plan — PR 2

PR 2 (API de ventas, rol Cajero y pantallas de gestión), ronda 1. Fuentes: este ticket (requisitos, CA-1 a CA-21, Technical Action Plan, «Implementation Result — PR 2» y el QA del PR 1, que no se repite), `.claude/CLAUDE.md`, `.claude/rules/`, `git diff` y `git status` del árbol sin commit (rama `feature/REQ-F-056-ventas-api-gestion`, base `main` `de76d5b`) y lecturas dirigidas de `sales-routes.ts`, `access.ts`, `controllers/sales.ts`, `views/index.ts`, `views/users.ts`, `contracts/admin.ts` y de las dos pruebas nuevas. CodeGraph indexa `main`, que no incluye el código nuevo del PR 2: ese código se leyó con Read por rangos; CodeGraph se usó para `authorization.ts`, `inventory-shared.ts` y `prisma-sales-store.ts`. NotebookLM no se consultó: el agente no tiene herramientas MCP de `notebooklm`, y el requisito y el plan aprobados viven en este ticket. `_stich_source_/` no define pantallas del admin (DT-16): la referencia visual son los patrones existentes del admin.

### Objetivo

Comprobar con evidencia que la API `/api/v1/admin/ventas` y las pantallas de gestión de `inventory-manager` cumplen CA-18 y CA-19 en cada ruta y para cada rol, que el Cajero nunca recibe costos (ni en JSON ni en HTML), que la idempotencia del alta responde 201 y 200 `replayed`, que las pantallas funcionan sin JavaScript y son accesibles y responsivas, que los logs no llevan datos privados y que no hay regresión en las landings, el bot ni el resto del admin (CA-21).

### Requisito bajo prueba

RF-1 (enlaces e historial en el admin), RF-7 (lista y detalle), RF-8 (anulación desde el admin), RF-9 (permisos y alta del Cajero), RF-11 (sin JS, teclado, foco y errores en las pantallas de gestión) y RF-6/DA-6 en la parte de la API (idempotencia y captura diferida). Fuera de alcance: la pantalla del POS y el formulario de captura diferida del Gerente (PR 3); CA-10, CA-11 y CA-20 completos se validan en el PR 3. Las reglas de dominio de CA-1 a CA-17 ya se validaron en el PR 1.

### Criterios de aceptación

| CA | Pruebas que lo cubren |
| --- | --- |
| CA-18 | P-1, P-2, P-3, H-1, H-2, H-3, F-6; MU-2 a MU-9, MU-13 a MU-17 y MU-19 |
| CA-19 | C-1, C-2, C-3; MU-1, MU-10 y MU-11 |
| CA-5 (admin) | F-5 |
| CA-16 (admin) | F-3, DB-1 |
| CA-17 (API) | F-8; MU-12 |
| CA-10 (API) | F-8, DB-2; MU-18 |
| CA-20 (gestión) | A11Y-1 a A11Y-4, V-1, V-2 (sin JS y teclado en las pantallas de gestión; el POS, en el PR 3) |
| CA-21 | R-1 a R-6 |

### Riesgos identificados

- **RQ-1. Matriz permanente incompleta.** `admin-sales-api.test.ts` no recorre `POST /vista-previa`, `GET /enlaces/:clave/historial`, `PUT` y `DELETE` de enlaces con el Cajero, ni `POST /ventas` con Editor y Cocina, y no comprueba el orden 401 → 403 permiso → 403 CSRF (solo que sin CSRF no se escribe).
- **RQ-2. Pantallas de gestión solo con la prueba de punta a punta.** Los caminos 422, 409, 404 y 503 de `controllers/sales.ts` no tienen prueba con el doble de la API.
- **RQ-3. Cajero a medianoche.** Una venta de las 23:59 deja de ser visible para el Cajero a las 00:00 (403 en el detalle). Es lo pedido (P-3), pero se verifica el mensaje y que la lista cambie de día en `BUSINESS_TIMEZONE`, también con el servidor en otra zona.
- **RQ-4. Existencia filtrada.** El Cajero recibe 404 para un id inexistente y 403 para una venta de otro día: revela que el id existe. Se mide el impacto.
- **RQ-5. Qué ve el Cajero.** El detalle le muestra marcas «Sin descuento», motivo de anulación y nota de captura diferida. RF-7 dice que el detalle muestra «marcas» a todos y que solo el costo es exclusivo: se verifica que no aparezca ningún costo, CPP, documento del Kardex ni enlace al inventario.
- **RQ-6. Orden en los formularios.** `cancel`, `saveLink` y `removeLink` leen el formulario antes de la sesión: un POST sin sesión con un campo de más da 400 y no lleva al acceso. Se compara con los controladores del inventario de `main` (paridad, no defecto por sí mismo).
- **RQ-7. Clave de idempotencia ausente o inválida.** `idempotencyKey` devuelve `''` si falta (el alta responde 422) y 400 si tiene un formato inválido. Se verifica el código, el campo del error y que no se escriba nada.
- **RQ-8. Pendientes sin índice.** La consulta recorre `sale_line` completa (`OR` entre `no_discount_reason` y `cost_incomplete`). La medición de R-4 se hizo con 900 ventas y una receta, por debajo del tamaño del Technical Action Plan (≥ 300 artículos, 60 recetas, 20 000 ventas).
- **RQ-9. Lista con `include` completo.** `listSales` carga líneas y pagos de 50 ventas para contar las líneas; se mide con el volumen realista.
- **RQ-10. Enlaces de unidades que salieron del menú.** No aparecen en la lista (anotado por senior-fullstack); quitar uno ya quitado o de una unidad eliminada repinta la lista con 409.
- **RQ-11. Privacidad en logs.** `admin_forbidden`, `sale_key_reused` (folio), `sale_cancel_rejected`, `sale_link_*` y el registro de peticiones de ambos procesos: que no lleven importes, motivos, notas, nombres, usuarios ni contraseñas.
- **RQ-12. Edición de un Cajero.** El PR 1 anotó que el formulario de edición no ofrecía «Cajero»; se verifica alta, edición en ambos sentidos y que los negocios se descarten.
- **RQ-13. `linkableItems` con tope de 1 000 por tipo.** Se trunca en silencio por encima; solo se anota (fuera de los volúmenes reales).

### Pruebas funcionales

Contra la API real (proceso) y `inventory-manager` (proceso), o con `startAdmin` en memoria donde baste, con datos ficticios:

- **F-1. Lista.** Por defecto, hoy. Filtros de fecha (solo Administrador y Gerente), negocio y estado; «Quitar filtros»; paginación con más de 50 ventas (enlaces de página que conservan los filtros). Para el Cajero: sin campo de fecha, con `fecha=` de hoy → 200, y con otro día → 403 «Solo puedes consultar las ventas de hoy».
- **F-2. Detalle.** Líneas, pagos (también mixtos), estado, autor, marcas y nota de captura diferida. Con `costs`: costo por línea y total, «Costo incompleto» y el enlace al documento del Kardex (que abre y muestra `V-<folio>`). Sin `costs`: nada de eso, tampoco en el HTML oculto.
- **F-3. Anulación desde el admin.** Formulario con motivo. Vacío, solo espacios o de 401 caracteres → 422 con el error junto al campo, en el resumen y sin perder el texto escrito. Con 400 caracteres acentuados → 303 al detalle con «Venta anulada». La existencia vuelve. Un doble envío y una venta ya anulada llevan al detalle «Anulada». `GET /ventas/:id/anular` de una anulada → 303 al detalle. Una venta sin documento (todas «Sin descuento») solo cambia de estado.
- **F-4. Pendientes.** Rango por defecto (hoy), rango con datos, `desde > hasta` y fechas inválidas → 422 accesible. Las anuladas no aparecen. Unidades sin enlace con «Enlazar» hacia su formulario.
- **F-5. Enlaces (CA-5).** Lista por negocio con «sin enlace» y su conteo. Alta, cambio y baja. Cantidad 0, negativa, con 4 decimales, en texto o por encima de `MAX_QUANTITY` → 422 junto al campo. Artículo no enlazable (Insumo, inactivo, padre de Insumo) → 422. Padre de Reventa con variantes de distinta unidad → aviso. 409 al guardar con versión vieja → repinta el vigente. 409/404 al quitar → lista con aviso. Historial con quién, cuándo, antes y después. Unidad de una variante renombrada (PT-1 A) → «sin enlace» y su historial. Unidad que salió del menú (RQ-10).
- **F-6. Rol Cajero en Usuarios (RQ-12).** Alta con «Cajero»; edición de Cajero a Editor con negocios y de vuelta a Cajero (los negocios se descartan); la lista muestra «Cajero»; la ayuda del rol lo describe. El Cajero inicia sesión y `/` lo lleva a `/ventas`.
- **F-7. Opciones y vista previa (API).** El Cajero recibe la vista previa sin `outflows` ni costos (`costsVisible: false`); el Gerente, con `outflows`, costos y `missing`. Opciones con negocio propuesto y variantes del padre (solo id y nombre).
- **F-8. Alta e idempotencia (API).** Primera vez 201 con `Location`; reenvío igual 200 `replayed: true` con la misma venta; misma clave con otro cuerpo 409 `IDEMPOTENCY_KEY_REUSED`; la misma clave de otro usuario → venta distinta; sin clave → 422; clave con formato inválido → 400. Captura diferida: el Gerente con fecha y nota → 201 con esa fecha de negocio; sin nota → 422; el Cajero con `soldAt` o `lateNote` → 403 (CA-17 en la API).

### Pruebas negativas y casos límite

- **N-1.** Ids: `/ventas/abc`, `/0`, `/01` y `/99999999999` → 404, en la API y en el admin; anulación de una venta inexistente → 404.
- **N-2.** Claves de unidad en la query del admin: vacía, `x`, de 65 caracteres, `p0:pieza` o de otro negocio → 404. Negocio desconocido → 404. En la API, `PUT /enlaces/<65 caracteres>` → 404.
- **N-3.** Cuerpos de la API: campo desconocido en la raíz, en `lines.N` y en `payments.N` → 422 sin escribir nada; JSON inválido → 400; más de 64 KiB → 413; método no permitido → 405 con `Allow`.
- **N-4.** Formularios del admin: campo desconocido, `action` distinto, `version` no numérica → 400; más de 4 KiB → 413.
- **N-5.** Filtros: `fecha=2026-02-30`, `estado=otro`, `negocio=otro`, `pagina=0` y `pagina=abc` → 422 accesible en la lista o 404, sin un 500.
- **N-6.** Medianoche (RQ-3): con el reloj simulado de `startAdmin`, venta a las 23:59:59 y consulta a las 00:00:01 en `America/Mexico_City`; con `TZ=UTC` y `TZ=Asia/Tokyo` en el proceso.
- **N-7.** Sesión caducada o cerrada durante un formulario (anular, guardar o quitar enlace) → al acceso con la ruta de vuelta; nada escrito.
- **N-8.** API caída o lenta (`inventory-manager` sin API) → página 503 con texto, sin datos de la venta ni trazas.
- **N-9.** El Cajero con `negocio` u `estado` en la query: filtra sin error.
- **N-10.** RQ-4: el Cajero y una venta inexistente frente a una de otro día.

### Pruebas de integración

- **DB-1.** Punta a punta contra MySQL real (A-3 y A-4): enlace desde el admin → venta por la API → la existencia baja → anulación desde el admin → la existencia vuelve, y `npm run inventory:verify` sin incidencias después.
- **DB-2.** Cinco `POST /ventas` simultáneos con la misma clave contra la API real y MySQL → 1 venta (201) y el resto 200 `replayed`, sin hueco de folio ni 500.
- Sin WhatsApp: el PR 2 no toca el bot (R-2).

### Pruebas de regresión

- **R-1.** `npm run build:css`, `npm run typecheck`, `npm run lint` (sin `lint:fix`) y `npm test` en 0, con conteos por app y la duración de `admin-sales-api.test.ts` y `admin-sales-e2e.test.ts` (ninguna > 20 s).
- **R-2.** CA-21: `git diff main` sin cambios en `landing-pages/src`, `landing-pages/public`, `api/src/bot` ni `packages/core/catalog` (ya comprobado en Q1: vacío); las pruebas de landings y bot pasan.
- **R-3.** Menú por rol en páginas representativas (productos, página, usuarios, bot, cotizador, inventario, reportes, ventas): Administrador ve todo más «Ventas»; Gerente «Inventario» y «Ventas»; Cajero solo «Ventas» y sin subnavegación; Editor solo sus negocios; Cocina solo «Inventario». `aria-current` correcto.
- **R-4.** El Cajero recibe 403 en el admin en productos, página, usuarios, bot, cotizador, inventario (artículos, existencias, Kardex, reportes, conteos) y Mi cuenta funciona.
- **R-5.** HTML de las pantallas no tocadas (usuarios, inventario, reportes, Kardex) igual que en `main` salvo el enlace «Ventas» del menú y la opción y ayuda de «Cajero» (A-8).
- **R-6.** Cabeceras del admin: `X-Robots-Tag: noindex, nofollow` y meta `robots` también en `/ventas*`.

### Pruebas de permisos y CSRF

- **P-1. Matriz de la API.** Las 12 rutas de `/api/v1/admin/ventas` × 5 roles + sin sesión, con estado y código de error esperados según DT y TAP (Cajero: `opciones`, `vista-previa`, alta, lista de hoy y detalle de hoy; Administrador y Gerente: todo; Editor y Cocina: 403 `FORBIDDEN_ROLE` en todo).
- **P-2. Matriz del admin.** Las 10 rutas de `/ventas*` × 5 roles + sin sesión: 200/303/403, con el enlace o botón presente o ausente (Anular, Pendientes, Enlaces, filtro de fecha, columna Costo, enlace al Kardex).
- **P-3. Costos del Cajero.** En cada respuesta JSON del Cajero (opciones, vista previa, alta, reenvío, lista, detalle de una venta vigente, anulada y con «Costo incompleto»), ninguna clave `cost*`, `documentId`, `cancelDocumentId`, `itemId`, `linkQuantity`, `recipeVersionId`, `outflows` ni `missing`, recorriendo el JSON completo. En el HTML del Cajero, ningún texto «Costo», «CPP», «Kardex» ni importe de costo.
- **H-1. Menú «Ventas».** Visible para Administrador, Gerente y Cajero; ausente para Editor y Cocina; subnavegación Ventas/Pendientes/Enlaces solo para Administrador y Gerente.
- **H-2. Controles por rol.** El Cajero no ve «Anular», filtro de fecha, «Pendientes», «Enlaces», columna «Costo» ni el enlace al documento del Kardex; ninguna pantalla ofrece un control que acabe en 403.
- **H-3. Cajero en otro día.** `/ventas?fecha=<ayer>` y `/ventas/<id de ayer>` → 403 con texto, sin datos de la venta.
- **C-1. Orden 401 → 403 → CSRF en la API**, en cada escritura (`POST /ventas`, `vista-previa`, anulación, `PUT` y `DELETE` de enlaces): sin sesión y sin CSRF → 401; Editor, Cocina o Cajero sin permiso y sin CSRF → 403 `FORBIDDEN_ROLE`; con permiso y sin CSRF o con un token de otra sesión → 403 `CSRF_INVALID`; en ningún caso se escribe (lista, existencias y historial iguales).
- **C-2. CSRF en los formularios del admin** (anular, guardar enlace, quitar enlace): sin `_csrf`, con un `_csrf` de otra sesión, con `Origin` de otro sitio y con `Sec-Fetch-Site: cross-site` → rechazado y nada escrito.
- **C-3. Los formularios llevan `_csrf`** y usan `method="post"`; ninguna escritura por GET.

### Pruebas de accesibilidad

En el HTML servido (jsdom en una sonda) y en el navegador (A-5), para lista, detalle (Gerente y Cajero), anulación (con y sin error), pendientes, enlaces, formulario de enlace (con error y con 409), historial y el formulario de usuarios con «Cajero»:

- **A11Y-1.** Un solo `h1`, jerarquía sin saltos, landmarks (`header`, `nav`, `main`), enlace de salto si el admin lo tiene, `title` por pantalla.
- **A11Y-2.** Tablas con `caption` y `th` con `scope`; región desplazable con nombre y foco si la tabla desborda.
- **A11Y-3.** Formularios: cada control con `label`; errores con resumen `role="alert"` y enlaces a los campos, `aria-invalid` y `aria-describedby`; el estado (Vigente, Anulada, Sin descuento, Costo incompleto) con texto, no solo color.
- **A11Y-4.** Teclado: recorrido con Tab de cada pantalla, foco visible en enlaces, botones y campos, orden lógico, anular y guardar un enlace solo con teclado.
- **A11Y-5.** axe-core (A-6) en cada pantalla: sin infracciones `serious` o `critical`; las `moderate` se informan.
- Contraste: el sistema visual del admin no cambia; se revisa solo lo nuevo (marcas de estado) con axe o con los tokens de Tailwind.

### Pruebas responsive

- **V-1.** A 375×812, 768×1024 y 1440×900 (A-5), cada pantalla de A11Y: sin desbordamiento horizontal de la página (`scrollWidth` ≤ `innerWidth`), tablas que se desplazan dentro de su contenedor, filtros y acciones sin cortes y áreas táctiles de al menos 44 px (`min-h-11`).
- **V-2.** Sin JavaScript (desactivado en la pestaña o con `fetch` del HTML): todas las pantallas y formularios funcionan; solo se cargan `submit-guard.js` u otros módulos ya existentes.

### Pruebas UX/UI

Sin diseño de Stitch para estas pantallas (DT-16): se comparan con las pantallas de Inventario y Kardex (cabecera, filtros, tablas, avisos, botones y textos), sin juzgar si algo es «más bonito». Se revisan los textos de los avisos (409, 403, 503, éxito) y que no haya controles inútiles (botones que llevan a un 403).

### Pruebas de privacidad en logs

- **L-1.** Con los dos procesos reales (A-4) se captura stdout y stderr durante DB-1, F-3, F-5, F-8, C-1 y C-2, y se buscan: el texto del motivo y de la nota, nombres visibles (`Caro Cajera`, el del administrador), nombres de usuario, contraseñas, importes de pago y totales (en centavos y en pesos) y tokens de sesión o CSRF. Esperado: ninguno. Se lista qué campos lleva cada evento nuevo (`sale_created`, `sale_replayed`, `sale_cancelled`, `sale_key_reused`, `sale_link_saved`, `sale_link_removed`, `sale_cancel_rejected`, `sale_link_conflict`, `admin_forbidden`).

### Pruebas de performance

- **PF-1. Revisión de la medición R-4 reportada.** Cumple el objetivo (p95 58 ms con 1 cajero y 160 ms con 5, sin 503, folios sin hueco), pero con 900 ventas, 18 unidades y una receta de 6 insumos, por debajo del tamaño del Technical Action Plan. Se acepta como evidencia preliminar.
- **PF-2. Repetición a escala (A-7).** Base `restaurante_test*` con ≥ 300 artículos, 60 recetas, 20 000 ventas (≈ 60 000 líneas, un 5 % pendientes) y su Kardex: `POST /ventas` por la API real con 1 cajero (100 ventas) y 5 simultáneos (40 cada uno) sobre los mismos insumos (p50, p95, máximo, 503 e interbloqueos); `GET /ventas` del día con 50 ventas; `GET /ventas/pendientes` con 30 y 365 días, y `EXPLAIN` de pendientes (RQ-8) y de la lista (RQ-9). Objetivo: p95 < 300 ms y < 1 s; las lecturas se informan. Fuera del objetivo, es un hallazgo, no un bloqueo.
- **PF-3.** Peso del HTML de `/ventas` (50 filas) y número de peticiones por pantalla en el navegador; consola sin errores.

### Pruebas SEO

No aplican: el admin no se indexa (R-6) y las landings no cambian (R-2).

### Pruebas automatizadas

**Existentes:** las de R-1, incluidas `admin-sales-api.test.ts`, `admin-sales-e2e.test.ts`, `inventory.test.ts`, `bot-access.test.ts`, `users.test.ts` y `access.test.ts`.

**Sondas temporales** (A-1; no se commitean y se borran al terminar):

- `api/tests/integration/qa-req-f-056-pr2-api.test.ts` (con `startAdmin`): P-1, P-3 (API), C-1, F-7, F-8, N-1 a N-3, N-6 y N-10.
- `inventory-manager/tests/integration/qa-req-f-056-pr2-admin.test.ts` (con el doble de la API existente): P-2, H-1 a H-3 (menú, controles y HTML del Cajero), C-2, C-3, N-2, N-4, N-5, N-7, N-8, F-6, R-3, R-4, A11Y-1 a A11Y-3 y los caminos 409, 422 y 503 de RQ-2.
- `landing-pages/tests/integration/qa-req-f-056-pr2-mysql.test.ts` (procesos reales y MySQL): DB-1, DB-2, F-1 a F-5, L-1 y PF-2.

**Mutaciones** (A-2, en una copia desechable del árbol; cada mutante solo, se ejecutan las pruebas permanentes de ventas, del admin y de acceso, y se revierte). Un mutante vivo es un hueco de cobertura que se informa; si protege un comportamiento sin prueba, se propone como prueba permanente funcional:

- MU-1 `access.sales` comprueba el CSRF antes que el permiso; MU-2 el Cajero con `read_all`; MU-3 el Cajero con `costs`; MU-4 sin el 403 de otra fecha en la lista; MU-5 sin el 403 de otro día en el detalle; MU-6 `sendSale` siempre con costos; MU-7 vista previa con costos para todos; MU-8 anulación con `sell`; MU-9 pendientes, enlaces, artículos e historial con `read_today`; MU-10 `setLink` sin CSRF (`write: false`); MU-11 `removeLink` sin CSRF; MU-12 `canManage: true` siempre en el alta; MU-13 subnavegación de Ventas para el Cajero; MU-14 «Ventas» en el menú del Editor; MU-15 «Anular» visible para el Cajero; MU-16 el inicio del Cajero sin redirección a `/ventas`; MU-17 sin la opción «Cajero» en Usuarios; MU-18 reenvío con 201 en lugar de 200; MU-19 filtro de fecha visible para el Cajero; MU-20 `cancelPage`/`cancel` con `salesSession` en lugar de `managerSession`.

### Evidencia requerida

Salida de cada comando (código de salida, conteos y duraciones); tabla de P-1 y P-2 (ruta × rol: estado esperado y real); resultado de las sondas por caso; tabla de mutantes (muerto o vivo, y qué prueba lo mata); líneas de log relevantes de L-1 (sin datos privados); números y `EXPLAIN` de PF-2; capturas y texto de página de V-1 y A11Y-4 (con A-5), y la salida de axe (con A-6). Al final, la comprobación de limpieza: bases `restaurante_test*`, procesos, puertos, worktrees, copias, sondas y pestañas.

### Autorizaciones solicitadas (no se heredan del PR 1)

- **A-1.** Sondas temporales fuera de `landing-pages/tests/`: en `api/tests/integration/` e `inventory-manager/tests/integration/` (y en `landing-pages/tests/integration/`), con prefijo `qa-req-f-056-pr2-`, borradas al terminar.
- **A-2.** Mutaciones MU-1 a MU-20 en una copia desechable del árbol en el scratchpad, borrada al terminar.
- **A-3.** Bases desechables `restaurante_test_qa_pr2*` en el MySQL de pruebas (además de las de `makeDatabase()`), borradas al terminar.
- **A-4.** Levantar `api` e `inventory-manager` de la rama en 127.0.0.1 con puertos libres, contra una base de A-3 sembrada, y capturar sus logs (L-1).
- **A-5.** Navegador (Claude in Chrome): una pestaña nueva hacia 127.0.0.1 para V-1, V-2 y A11Y-4, cerrada al terminar. Si hay dos Chrome conectados, el usuario indica cuál.
- **A-6.** axe-core: descargar el paquete con `npm pack axe-core` al scratchpad (no se añade al proyecto) e inyectarlo en la pestaña de A-5.
- **A-7.** Repetición de R-4 a escala (PF-2) con una base de A-3 de unas 20 000 ventas.
- **A-8.** Un `git worktree` temporal de `main` (con `npm ci`) para comparar el HTML de las pantallas no tocadas (R-5), retirado al terminar.

### Criterios de aprobación

- CA-18 y CA-19 en PASS en cada ruta y rol, con el orden 401 → 403 → CSRF; CA-5, CA-16, CA-17 (API) y CA-10 (API) en PASS en lo que entrega el PR 2; CA-21 en PASS. CA-11, CA-20 (POS) y el formulario de CA-17 se registran como «PR 3».
- Ningún costo en las respuestas ni en el HTML del Cajero (P-3).
- `npm test`, `typecheck`, `lint` y `build:css` en 0.
- Logs sin importes, motivos, notas ni nombres (L-1).
- Ningún defecto BLOCKER ni CRITICAL; los MAJOR, con decisión del usuario. Mutantes vivos y PF-2 fuera de objetivo se informan como hallazgos.
- Sin A-5, V-1 y A11Y-4 quedan como revisión manual; ningún CA del PR 2 depende solo de ellas (CA-20 completo es del PR 3).
- Limpieza verificada.

## QA Report — PR 2

### Ronda

1 (PR 2, 2026-12-09). Árbol sin commit sobre `main` `de76d5b`, rama `feature/REQ-F-056-ventas-api-gestion`. Plan aprobado por el usuario ("Aprobar plan") con A-1 a A-8 autorizadas. A-5 y A-6 se autorizaron con la condición de cerrar antes uno de los dos Chrome.

### Pruebas ejecutadas

Desde `restaurante/`, salvo que se indique otra cosa.

- `npm run build:css`: 0. `npm run typecheck`: 0. `npm run lint`: 0, sin avisos; `check-private-data` revisó 983 archivos.
- `npm test`: 0. landing-pages: 61 archivos y 1 331 pruebas. api: 68 y 929. inventory-manager: 22 y 337.
  - Duración de los archivos nuevos: `admin-sales-api.test.ts`, 1.0 s; `admin-sales-e2e.test.ts`, 5.4 s.
- Sondas temporales (A-1), ya borradas:
  - `api/tests/integration/qa-req-f-056-pr2-api.test.ts`, con `startAdmin`:
    - P-1, C-1, P-3 (API), F-7, F-8 y N-1 a N-3;
    - N-6, ejecutada con `TZ` sin definir, `TZ=UTC` y `TZ=Asia/Tokyo`.
  - `landing-pages/tests/integration/qa-req-f-056-pr2-mysql.test.ts`, con la API e `inventory-manager` reales (A-4) contra MySQL (A-3):
    - P-2, H-1 a H-3, C-2, C-3, F-1 a F-6;
    - N-2, N-4, N-5, N-7 y N-8;
    - R-3, R-4 y R-6, DB-1, DB-2, L-1 y A11Y-1 a A11Y-3 (comprobaciones estáticas sobre el HTML servido).
  - `…-pr2-diff.test.ts` (R-5): los procesos de la rama y los de un worktree de `main` (A-8) sobre la misma base.
  - `…-pr2-perf.test.ts`: PF-2 (A-7).
  - `…-pr2-axe.test.ts`: A11Y-5, con axe-core 4.14.1 obtenido con `npm pack` en el scratchpad (A-6). Se ejecutó en jsdom porque el navegador no estuvo disponible; la regla `color-contrast` queda desactivada en jsdom.
- Mutación (A-2): 20 mutantes en una copia desechable del árbol, ya borrada.
  - En cada mutante se ejecutaron:
    - api: `admin-sales-api`;
    - inventory-manager: `inventory`, `bot-access`, `access` y `users`;
    - landing-pages: `admin-sales-e2e`.
  - Antes de mutar, esas pruebas pasaron en la copia.
  - Al terminar, `diff -rq` del `src` de las apps y de `core` y `contracts` no mostró diferencias con el árbol real.
- Navegador (A-5): **no se pudo usar**. `tabs_context_mcp` sigue viendo dos Chrome conectados («Browser 1» y «Browser 2») y el agente no puede elegir uno.

### Criterios de aceptación

| CA | Resultado | Evidencia |
| --- | --- | --- |
| CA-18 | PASS | **API (P-1, 13 rutas × 6 actores):** sin sesión, 401 en todo. Administrador y Gerente, 200/201 (anulación sin motivo y cantidad 0 dan 422; quitar un enlace inexistente, 404). Cajero: 200 en opciones, vista previa, lista de hoy y detalle de hoy, y 201 en el alta; 403 `FORBIDDEN_ROLE` en otro día, anulación, pendientes, enlaces, artículos, `PUT`/`DELETE` e historial. Editor y Cocina: 403 `FORBIDDEN_ROLE` en las 13. **Admin (P-2):** el Cajero ve el menú `["Ventas"]` sin subnavegación ni «Anular», filtro de fecha, columna «Costo» ni Kardex. Recibe 403 con texto en otro día, en el detalle de ayer y en anular, pendientes, enlaces, edición e historial, y en los 3 POST. Editor y Cocina: 403 en las 9 pantallas y los 3 POST, y no ven «Ventas». Sin sesión, 303 al acceso. **R-4:** el Cajero recibe 403 en usuarios, bot, productos, página, cotizador, artículos, existencias, reportes, documentos y conteos; Mi cuenta da 200. **N-6:** venta a las 23:59:59; a las 00:00:01 (en las tres TZ) el detalle da 403 «Solo puedes consultar las ventas de hoy», la lista pasa al 27 con 0 ventas y el Gerente sigue viéndola. |
| CA-19 | PASS | **C-1, en las 5 escrituras:** sin sesión y sin CSRF, 401. Editor o Cocina sin CSRF, 403 `FORBIDDEN_ROLE`. Cajero sin CSRF: en alta y vista previa (tiene `sell`), 403 `CSRF_INVALID`; en anulación, `PUT` y `DELETE`, 403 `FORBIDDEN_ROLE`. Gerente sin CSRF o con el token de otra sesión, 403 `CSRF_INVALID`. Después, la venta sigue vigente y no hay enlaces ni historial. **C-2:** sin `_csrf`, con el `_csrf` del Gerente, con `Origin` ajeno y con `Sec-Fetch-Site: cross-site`, 403; enlaces sin CSRF, 403; la venta sigue «vigente» y el enlace queda en 1.000. **C-3:** los formularios son `method="post"` y llevan `_csrf`. |
| CA-5 (admin) | PASS | F-5. El historial muestra quién, cuándo y el antes y después («Enlace creado — Refresco QA × 1»). Un 409 al guardar repinta el vigente con aviso `role="alert"`; un 409 al quitar repinta la lista con aviso. Cantidades 0, −1, 1.0001, `abc` y 99999999999, y un Insumo como artículo: 422 junto al campo, con `aria-invalid` y `aria-describedby`, sin perder lo escrito. |
| CA-16 (admin) | PASS | F-3. Motivo vacío, solo espacios o de 401 caracteres: 422 con resumen `role="alert"`, y se conservan los 401 caracteres. Con 400 caracteres acentuados: 303 y «Venta anulada». Un doble envío y el GET del formulario de una anulada: 303 al detalle. Existencia: 10 − 2 (venta) − 1 (captura diferida) − 1 (DB-2) = 6, y tras anular vuelve a 8; `inventory:verify`: `inventory_verify_ok`. Enlace al documento del Kardex: 200 con `V-1`. Una venta sin documento se anula sin `documentId`. |
| CA-17 (API) | PASS | F-8. El Gerente con fecha y nota: 201 con `businessDate` 2026-10-20. Sin nota: 422 en `lateNote`. El Cajero con `soldAt` o solo `lateNote`: 403 «No puedes registrar una venta con otra fecha.». El formulario es del PR 3. |
| CA-10 (API) | PASS | **F-8:** el alta da 201 con `Location`; el reenvío, 200 con `replayed: true` y el mismo id; otro cuerpo, 409 `IDEMPOTENCY_KEY_REUSED` «…(folio 1)…»; otro actor con la misma clave, venta nueva (201); sin clave, 422 en `requestId`; clave inválida o corta, 400 `INVALID_IDEMPOTENCY_KEY`. **DB-2:** 5 envíos simultáneos dan [201, 200, 200, 200, 200] con el mismo id, una sola venta y folios 1 a 4 sin huecos. |
| CA-20 (gestión) | PASS parcial | **Sin JS:** todo el QA usó `fetch` y formularios sin JavaScript, y todo funcionó. **A11Y estático:** cada pantalla tiene un `h1`, sin saltos de nivel, `header`, `nav`, `main` y enlace de salto; tablas con `caption` y `th` con `scope`; ningún control sin etiqueta. **axe:** 0 infracciones en 14 pantallas (Administrador, Cajero y estados de error). **Pendiente del navegador:** teclado, foco visible, contraste y responsive. El POS es del PR 3. |
| CA-21 | PASS | `git diff main` sin cambios en `landing-pages/src`, `landing-pages/public`, `api/src/bot` ni `packages/core/catalog`; la suite completa pasa. **R-5:** HTML de 19 pantallas × 4 roles, rama frente a `main`. Las únicas diferencias son el enlace «Ventas» del menú (Administrador y Gerente), la opción y la ayuda de «Cajero» en Usuarios y el `requestId` aleatorio de Categorías. Mismos códigos de estado en todo; Cocina y Editor ven lo mismo que en `main`. |
| CA-11 y CA-20 (POS) | PR 3 | Fuera del PR 2. |

### Defectos encontrados

#### DEF-004

- **Severidad:** MINOR.
- **Criterio afectado:** RF-11 y UX del admin (volver a la pantalla tras el acceso; REQ-F-039, RF-3). Ningún CA del PR 2 falla por esto.
- **Descripción:** `RETURN_PATTERNS` de `inventory-manager/src/session.ts` no incluye `/ventas*`, así que `sanitizeNext` descarta la vuelta a cualquier pantalla de Ventas.
- **Pasos para reproducir:**
  1. Sin sesión, abrir `/ventas/pendientes`.
  2. O bien: con sesión de Gerente, cerrarla y enviar el formulario de anulación.
- **Resultado esperado:** `/acceso?next=%2Fventas%2Fpendientes`, como en Inventario.
- **Resultado actual:**
  - en el paso 1, `303 /acceso`, sin `next`; en Inventario, `/acceso?next=%2Finventario%2Farticulos`;
  - en el paso 2, `303 /acceso?expirada=1`, sin `next`.
- **Evidencia:** sonda N-7 y `anon-paridad`.
- **Impacto:**
  - Tras el acceso, o cuando caduca la sesión (2 h sin actividad), el Gerente y el Administrador van al inicio y no a la pantalla de ventas en la que estaban.
  - El Cajero no lo nota: su inicio es `/ventas`.
- **Recomendación:** que la vuelta tras el acceso admita las pantallas GET de Ventas, con el mismo cuidado contra redirecciones abiertas que Inventario.

#### Observaciones (TRIVIAL, sin defecto)

- **OBS-1 (RQ-4).** El Cajero recibe 404 para un id inexistente y 403 para una venta de otro día, así que puede saber si existe una venta con ese id. No ve sus datos, y los folios ya son consecutivos: impacto despreciable.
- **OBS-2.** Un 403 de CSRF que devuelve la API se muestra en Ventas con el título «Sin permiso»; en Inventario, el mismo caso se titula «Petición no válida». Visto en el código (`apiFailure` de `controllers/sales.ts`), solo cambia el título.
- **OBS-3.** Los errores de los filtros (fecha inválida, rango invertido) se marcan en el campo con `aria-invalid` y el texto «Error:», sin resumen `role="alert"`. Es el mismo patrón que los filtros de Reportes de `main`: no es una regresión.
- **OBS-4 (RQ-6).** Un POST sin sesión con un campo de más da 400 antes de llevar al acceso. Es el mismo orden de `readClosedForm` que el resto del admin.

### Riesgos RQ-1 a RQ-13

| RQ | Resultado |
| --- | --- |
| RQ-1 | **Confirmado, hueco de cobertura (no es defecto).** Sobreviven MU-1 (CSRF antes que el permiso) y MU-7 (vista previa con costos para el Cajero). Propuesta de pruebas funcionales en `admin-sales-api.test.ts`: (a) Editor o Cajero sin CSRF en una escritura sin permiso → `FORBIDDEN_ROLE`; (b) la vista previa del Cajero sin `outflows` ni claves de costo; (c) completar la matriz con vista previa, historial, `PUT`/`DELETE` del Cajero y el alta de Editor y Cocina. |
| RQ-2 | **Confirmado, hueco de cobertura.** Sobreviven MU-15 («Anular» visible para el Cajero) y MU-19 (filtro de fecha visible para el Cajero): la prueba de punta a punta comprueba el 403 del GET, no que el control no aparezca. Propuesta: dos aserciones en `admin-sales-e2e.test.ts`, sobre el HTML que ya se descarga. Los caminos 409, 422 y 404 del admin funcionaron en la sonda (F-3, F-5 y N-2) y, si el usuario lo pide, se pueden cubrir con el doble de la API. |
| RQ-3 | Conforme (N-6, en tres TZ). |
| RQ-4 | OBS-1 (TRIVIAL). |
| RQ-5 | Conforme. El Cajero ve marcas, motivo y nota (RF-7). En su HTML no aparecen «Costo», «CPP», «Kardex» ni enlaces a `/inventario`, y su JSON no lleva ninguna clave de costo, documento ni enlace en 8 respuestas (P-3). |
| RQ-6 | OBS-4 (paridad). |
| RQ-7 | Conforme: 422 en `requestId` y 400 `INVALID_IDEMPOTENCY_KEY`, sin escribir nada. |
| RQ-8 | Conforme a escala (PF-2): pendientes en 30 y 365 días, p95 de 45 a 47 ms con 60 000 líneas. `EXPLAIN`: `sale_line_sale_id_line_key` en orden inverso con `eq_ref` a `sale`, unas 1 000 filas por el `LIMIT`. Sin acción. |
| RQ-9 | Conforme: lista del día con unas 360 ventas, p95 de 19 ms (`sale_business_date_id_idx`). |
| RQ-10 | Conforme: quitar con una versión vieja da 409 y repinta la lista con aviso. |
| RQ-11 | Conforme (L-1, 813 líneas de log de los dos procesos). No aparecen el motivo, la nota, nombres visibles, nombres de usuario, contraseñas, tokens CSRF ni cookies. La clave `reason` solo sale como motivo técnico (`token`, `origin`, `fetch_site`, `network`). Campos de cada evento: `sale_created` y `sale_replayed`, `saleId`, `folio`, `business`, `lines` y `durationMs`; `sale_cancelled`, `saleId`, `folio` y `business`; `sale_link_saved`, `business`, `productId` y `version`; `sale_link_removed`, `path`; `sale_cancel_rejected`, `saleId` y `code`; `sale_link_conflict`, `code`; `admin_forbidden`, `path` y `userId`. |
| RQ-12 | Conforme (F-6). «Cajero» se ofrece en alta y edición, con su ayuda. Si el alta se envía con un negocio marcado, se descarta (0 negocios). La edición Cajero → Editor deja 1 negocio, y de vuelta a Cajero, 0. La lista muestra «Cajero» y el Cajero entra a `/ventas`. |
| RQ-13 | Solo anotado: el tope no se alcanza con 300 artículos. |

### Cobertura (mutación)

- **Detectados (16):**
  - MU-2 a MU-6, MU-8 a MU-12, MU-18: `admin-sales-api`;
  - MU-3, MU-6, MU-13, MU-16, MU-17 y MU-20: `admin-sales-e2e`;
  - MU-14: `inventory`, `bot-access` y `users`.
- **Vivos (4):** MU-1, MU-7, MU-15 y MU-19. Ver RQ-1 y RQ-2. Mis sondas sí los detectan (C-1, P-3 y P-2); ninguna prueba permanente lo hace. No añadí ninguna prueba: la decisión es del usuario.

### Regresión

- R-1 y R-2: PASS.
- R-3, menú por rol:
  - Administrador: Molotes, Birria El Muñeco, Inventario, Ventas, Usuarios y Bot.
  - Gerente: Inventario y Ventas.
  - Cajero: Ventas.
  - Editor: Molotes.
  - Cocina: Inventario.
  - Inicios: Gerente `/inventario/articulos`, Cajero `/ventas`, Editor `/molotes/productos` y Cocina `/inventario/existencias`.
- R-4 y R-5: PASS (ver CA-18 y CA-21).
- R-6: `X-Robots-Tag` y meta `robots` con `noindex, nofollow` en `/ventas`.
- N-8: con la API caída, `/ventas` da 503 «Servicio no disponible…», sin trazas.
- N-1 y N-2, en el admin: los 11 casos de ids y claves malformados dan 404.
- N-4: campo de más, `action` distinta o versión no numérica dan 400; un cuerpo de más de 4 KiB, 413.
- N-5: fecha, estado, negocio o página inválidos dan 422.

### Responsive

**Pendiente** (V-1): sin navegador por los dos Chrome conectados. El HTML usa las mismas clases que Inventario: rejilla de filtros `sm:grid-cols-2 lg:grid-cols-4`, botones `min-h-11` y tablas en `report-table`.

### Accesibilidad

- Comprobaciones estáticas y axe: PASS (ver CA-20).
- Errores de formularios: resumen `role="alert"` que nombra el campo, `aria-invalid`, `aria-describedby` y el texto «Error:» para lectores de pantalla.
- Estados con texto: «Anulada», «Sin descuento» y «Costo incompleto».
- **Pendiente del navegador:** teclado, foco visible y contraste.

### UX/UI

- Mismos parciales y clases que Inventario y Kardex (cabecera, filtros, tablas, avisos y botones).
- Ningún control lleva a un 403 para el rol que lo ve (P-2).
- Los textos de 409, 403, 503 y éxito son claros.
- Sin diseño de Stitch aplicable (DT-16).

### Performance

- **PF-1:** la medición reportada se acepta como evidencia preliminar.
- **PF-2 (A-7):**
  - Datos: 300 artículos, 60 recetas de 5 insumos (10 insumos muy compartidos), 27 enlaces y 20 000 ventas con 60 000 líneas (1 000 pendientes) en 365 días.
  - `POST /ventas` con 3 líneas:
    - 1 cajero, 100 ventas: p50 74 ms, p95 93 ms y máximo 129 ms; todas 201.
    - 5 simultáneos, 200 ventas: p50 320 ms, p95 409 ms y máximo 431 ms; unas 18 ventas/s; todas 201, sin 503 ni interbloqueos; folios del 20 001 al 20 305 consecutivos.
    - Dentro del objetivo (p95 < 300 ms y < 1 s).
  - Lecturas (p95):
    - lista: 19 ms hoy y 24 ms hace 10 días;
    - pendientes: 47 ms con 30 días, 45 ms con 365 días y 46 ms en la página 5;
    - enlaces: 17 ms;
    - artículos enlazables: 19 ms.
- **PF-3:** la lista con 50 filas pesa unos 13.7 KB de HTML y solo carga `/js/main.js`. Consola y peticiones en el navegador: pendientes.

### SEO

No aplica (R-6: `noindex`).

### Pendientes de revisión manual

- V-1 (375×812, 768×1024 y 1440×900), A11Y-4 (teclado y foco visible) y el contraste de las marcas nuevas, en lista, detalle, anulación, pendientes, enlaces, formulario de enlace e historial, y PF-3 en el navegador.
- Requieren un solo Chrome conectado. Ningún CA del PR 2 depende solo de ellos: CA-20 completo es del PR 3.

### Limpieza

- Sondas borradas (`qa-req-f-056-pr2-{api,mysql,diff,perf,axe}.test.ts`); `git status` no muestra ningún archivo `qa-*`.
- Borrados la copia de mutación, el script de mutación, el paquete de axe-core y su directorio.
- Worktree de `main` retirado: `git worktree list` solo muestra el principal.
- Bases: `information_schema` con el usuario de pruebas da 0 bases `restaurante_test*`; las de `makeDatabase()` las borró su propio `cleanup`.
- Procesos: ningún Vitest, `server.ts` ni `inventory-verify`, y ningún `node` escuchando.
- Pestañas: no se abrió ninguna. No se tocó la base de desarrollo `restaurante`.
- Los logs de evidencia del scratchpad se borran al terminar este informe.

### Resultado final

NEEDS_USER_DECISION. Todo lo que se pudo ejecutar sin navegador pasa: CA-18, CA-19, CA-5, CA-16, CA-17 (API), CA-10 (API) y CA-21 en PASS, sin defectos BLOCKER, CRITICAL ni MAJOR, y un MINOR (DEF-004). La decisión pendiente es la validación en navegador que el usuario autorizó y que quedó bloqueada por los dos Chrome conectados.

### Ronda 2 de QA del PR 2: delta (2026-12-09, senior-qa)

**Qué cambió.** `git diff --stat` muestra lo mismo que en la ronda 1, más:

- `inventory-manager/src/session.ts` (+2): `/ventas` añadido a `RETURN_PATTERNS`;
- `inventory-manager/tests/unit/config-session.test.ts` (+8).

Los archivos sin seguimiento `admin-sales-api.test.ts` y `admin-sales-e2e.test.ts` también cambiaron. `sales-routes.ts`, `views/sales.ts` y `access.ts` tienen una fecha de modificación nueva, pero conservan su número de líneas, y las líneas que protegen los mutantes (permisos, costos, «Anular», filtro de fecha y 201/200) están intactas. En `access.ts`, `git diff` es el mismo que en la ronda 1.

**Ejecutado**

- `npm run typecheck`, `npm run lint` y `npm run build:css`: 0.
- `npm test`: 0. landing-pages, 61 archivos y 1 331 pruebas; api, 68 y 929; inventory-manager, 22 y 344.
- Duración: `admin-sales-api.test.ts`, 0.9 s; `admin-sales-e2e.test.ts`, 5.0 s.
- DEF-004 se reprodujo con el mismo escenario de la ronda 1, con los procesos reales y MySQL (sonda temporal `qa-req-f-056-pr2-r2.test.ts`, ya borrada).
- Los 4 mutantes vivos y uno nuevo se ejecutaron en una copia desechable del árbol, ya borrada; la copia era idéntica al árbol real al terminar.

**Resultados**

- **DEF-004: corregido.**
  - Sin sesión, las pantallas de Ventas llevan al acceso con su ruta de vuelta:
    - `/ventas/pendientes` → `/acceso?next=%2Fventas%2Fpendientes`;
    - `/ventas?fecha=…&negocio=molotes` y `/ventas/5`, con su `next`;
    - el formulario de enlace con `unidad=p1%3Apieza`, con su `next`.
  - Tras iniciar sesión con `next=/ventas/pendientes`, 303 a `/ventas/pendientes`.
  - Un POST con la sesión cerrada → `/acceso?next=%2Fventas%2F1%2Fanular&expirada=1`.
  - **Sin redirección abierta:**
    - `next=//evil.example/ventas` y `next=/ventas?x=//evil.example` → 303 a `/`;
    - `/ventas//evil.example` no coincide con ninguna ruta;
    - la expresión no admite `/` en la query ni `//` en la ruta.
  - Observación TRIVIAL: si la query lleva `:` sin codificar (`unidad=p1:pieza`, que nunca generan los enlaces del admin), no hay vuelta y se va al inicio, sin riesgo. Pasa lo mismo en Inventario.
- **Pruebas nuevas: funcionales, sin duplicar.** Amplían casos que ya existían en lugar de crear archivos:
  - `sanitizeNext` de Ventas, también con otro origen;
  - en la matriz de la API, vista previa, historial, `PUT`, `DELETE` y el alta para los 5 roles;
  - el orden permiso → CSRF (Editor en el alta y Cajero en `PUT` → `FORBIDDEN_ROLE`);
  - la vista previa del Cajero sin `outflows` ni costos;
  - en la prueba de punta a punta, el Cajero sin campo de fecha ni enlace «Anular».
- **Mutantes de la ronda 1, ahora detectados:**
  - MU-1, por `admin-sales-api` (orden de `access.sales`);
  - MU-7, por `admin-sales-api` (vista previa del Cajero);
  - MU-15 y MU-19, por `admin-sales-e2e`;
  - MU-21 (DEF-004 sin corregir), por 4 casos de `config-session`.
- **RQ-1 y RQ-2: cerrados.**
- **Navegador:** `tabs_context_mcp` sigue viendo dos Chrome conectados («Browser 1» y «Browser 2»). Como indicó el coordinador, no insistí. V-1, teclado, foco visible, contraste, consola y axe en el navegador quedan como **revisión manual del usuario**. Ningún CA del PR 2 depende solo de ellos: la accesibilidad estática y axe en jsdom ya pasaron en la ronda 1, y CA-20 completo es del PR 3.

**No repetido, porque el delta no lo toca:** PF-2 (rendimiento), R-5 (comparación con `main`), L-1 (logs), la matriz HTML P-2 y axe en jsdom. El delta solo cambia el patrón de vuelta tras el acceso y las pruebas; el resto del código de producción del PR 2 no cambió.

**Limpieza comprobada**

- No queda ninguna base `restaurante_test*` (0 en `information_schema`), ningún Vitest ni servidor, y ningún `node` escuchando.
- `git worktree list` solo muestra el principal y `git status` no muestra archivos `qa-*`.
- La copia de mutación y los scripts se borraron. No se abrió ninguna pestaña.

**Resultado final de la ronda 2:** QA_APPROVED. Queda como revisión manual del usuario la parte de navegador (V-1, teclado y foco, contraste y consola).

## QA Action Plan — PR 3

PR 3 (punto de venta y cierre), ronda 1. Fuentes: este ticket (RF-11, CA-10, CA-11, CA-17, CA-20, CA-21, «Implementation Result — PR 3» y su lista de revisión manual; los QA de los PR 1 y 2 no se repiten), `.claude/CLAUDE.md`, `.claude/rules/`, `git status` y `git diff` del árbol sin commit (rama `feature/REQ-F-056-ventas-pos`, base `main` `ad80d12`) y CodeGraph sobre `controllers/sale-pos.ts`, `views/sales-pos.ts`, `public/js/modules/sale-pos.js` y los cambios de `sales.ts`, `admin.ts` y `routes.ts`; las plantillas `sale-*.html`, con lectura directa. `prompt.md` (sin seguimiento) no forma parte del cambio. NotebookLM no se consultó: el requisito, el diseño aprobado y las decisiones viven en este ticket y son de hoy. Decisiones del usuario que se toman como requisito: la fila por variante del artículo enlazado (en lugar del selector) y los cinco ajustes del diseño de Stitch (indicador «Paso N de 3» en fila propia, sin barra inferior, selección con marca además del color, paso 3 como aviso en el detalle y tableta en dos columnas).

### Objetivo

Comprobar con evidencia que el punto de venta en tres pasos registra ventas correctas sin JavaScript y con JavaScript, para Cajero, Gerente y Administrador, que resiste el doble envío, la recarga y el botón atrás (CA-10), que solo ofrece lo vendible del negocio elegido (CA-11), que la captura diferida es solo de administradores y gerentes (CA-17), que es usable solo con teclado y a 360 px con errores anunciados que no dependen del color (CA-20), y que nada fuera de `inventory-manager` cambia (CA-21).

### Requisito bajo prueba

RF-11 (interfaz) y, en lo que la pantalla añade, RF-2 (pasos y líneas), RF-3 (pagos y cambio sin guardarse, P-5), RF-6 (doble envío), RF-9 (permisos del punto de venta), DA-1 (negocio propuesto y cambiable), DA-3 (variante obligatoria, resuelta con una fila por variante), DA-5 (no disponible con marca) y DA-6 (captura diferida). La lógica de dominio y de la API ya validada en los PR 1 y 2 no se repite; se usa como oráculo.

### Criterios de aceptación

| Criterio | Pruebas |
| --- | --- |
| CA-10 | F-6, F-7, N-8, N-9, RQ-1, V-3; MU-6, MU-7, MU-15 |
| CA-11 | F-1, F-2, N-4; MU-1 |
| CA-17 | F-8, N-10, N-11, P-3; MU-13, MU-14 |
| CA-20 | F-1 a F-5 sin JS (S-1), A11Y-1 a A11Y-6, V-1, V-2; MU-21 |
| CA-21 | R-1 a R-5 |
| CA-18 y CA-19 (en las rutas nuevas) | P-1, P-2, C-1 a C-3; MU-12, MU-16 |
| Formularios cerrados y privacidad (`.claude/rules/formularios.md`, RF-7, RF-9) | N-1 a N-7, PR-1, L-1; MU-1 a MU-5 |

### Riesgos identificados

- **RQ-1 (CA-10, botón atrás).** Las páginas dinámicas llevan `Cache-Control: no-store` y el paso 2 es la respuesta a un `POST /ventas/nueva/resumen`. Tras confirmar, el botón atrás puede ofrecer «reenviar el formulario»: el reenvío vuelve a ejecutar `review`, que genera una clave nueva (`randomUUID`), y un segundo «Confirmar venta» registraría otra venta. Se reproduce en sonda y en Chrome (V-3). Si ocurre, se informa con la evidencia; si no es evidente que CA-10 lo cubre (el cajero confirma dos veces de forma explícita), se clasifica como `REQUIREMENT_AMBIGUITY` y se pregunta.
- **RQ-2 (DA-1, sin JS).** El selector de negocio es un formulario GET aparte: si el cajero marca otro negocio y no pulsa «Ver productos de este negocio», el formulario de productos sigue enviando el negocio oculto anterior. Se comprueba qué se registra y si la pantalla lo deja claro (F-1).
- **RQ-3.** El controlador del punto de venta no tiene pruebas unitarias; solo lo cubren los dos casos de `admin-sales-e2e.test.ts`. Las mutaciones miden ese hueco.
- **RQ-4.** Los campos `q.<unidad>` aceptan claves `v:.+` arbitrarias que vuelven a pintarse (valores y errores): riesgo de inyección en el HTML o de ids inválidos (N-5).
- **RQ-5.** El parámetro `cambio` del detalle viene de la URL: solo se pinta si es un entero; se comprueba que no se puede inyectar texto (N-12).
- **RQ-6.** 360 px: la ventana de Chrome de escritorio puede no bajar de unos 500 px; para 360 px se usa un iframe de 360 px en la pestaña o Chrome sin interfaz (A-6).

### Pruebas funcionales

Con `api` e `inventory-manager` reales contra una base sembrada (A-3 y A-4), salvo que se diga otra cosa:

- **F-1. Paso 1.** `GET /ventas/nueva` para cada rol de ventas: «Paso 1 de 3 · Productos», negocio propuesto del día (DT-11: martes a viernes Molotes, sábado y domingo Birria, lunes el último usado; con fecha simulada en la API) marcado con radio y «Propuesto para hoy»; `?negocio=birria` cambia la lista; `?negocio=otro` → 404. RQ-2.
- **F-2. Lista de productos (CA-11).** Solo los del negocio elegido (ningún id del otro negocio en el HTML); el producto sin precio no aparece; el «no disponible» aparece con la marca «No disponible en la web» y su campo; Molotes con pieza y orden como filas distintas (DA-4); una fila por variante activa del padre enlazado, ninguna para variantes inactivas.
- **F-3. Paso 2.** Resumen con precios y total del servidor; Efectivo con el total de inicio; pagos mixtos (Efectivo 100 + Tarjeta 160 sobre 260); «faltan/sobran» de la API con la diferencia; «Calcular cambio» (efectivo recibido mayor, igual y menor que el pago en efectivo; recibido sin pago en efectivo); «Volver a productos» conserva las cantidades.
- **F-4. Confirmación.** 303 al detalle con «Venta registrada, folio N.», el cambio si se calculó y «Nueva venta»; la venta en la lista de hoy y en el Kardex con su documento; la existencia baja; ni lo recibido ni el cambio se guardan (P-5: no están en la respuesta de la API ni en la base).
- **F-5. Mezcla de variantes (decisión del usuario).** 2 de una variante y 1 de otra en la misma venta → dos líneas con su `variantItemId`, y salidas de cada variante.
- **F-6. Doble toque (CA-10).** Dos `POST /ventas/nueva/cobro` iguales y simultáneos (sin JS) → una venta y un documento, ambos 303 al mismo detalle. Con JS, el `data-submit-guard` deshabilita el botón tras el primer envío (V-2).
- **F-7. Recarga (CA-10).** Reenviar el `POST` de confirmación después del 303, recargar el detalle y recargar un cobro con error (422) y luego confirmar → una sola venta.
- **F-8. Captura diferida (CA-17).** Gerente y Administrador: fecha de ayer y nota → la venta con la fecha del negocio de ayer; sin nota → 422 junto al campo; fecha futura o fuera de la ventana de 31 días → error junto al campo; nota de 401 caracteres → error.
- **F-9. Estados de error.** Precio cambiado entre el paso 1 y el 2 (409 con el total vigente y el aviso; también si cambia entre dos «Calcular cambio»); producto eliminado o despublicado entre pasos (vuelve al paso 1 con el error en la línea); API detenida en cada paso (503 «Reintentar» con lo escrito, y el reintento con la API de vuelta registra una sola venta).
- **F-10. Inicio del Cajero.** `/` redirige a `/ventas/nueva`; administrador y gerente conservan su inicio; «Nueva venta» en la lista de ventas para los tres roles.

### Pruebas negativas y casos límite

- **N-1.** Paso 1 con un campo desconocido, `q.` con clave que no es de unidad, `qv.0.x` o una clave de 65 caracteres → 400 sin escribir.
- **N-2.** Paso 2 con un campo desconocido, `l.N` incompleto (falta `u`, `q` o `v`), líneas saltadas (`l.0` y `l.2`), 61 líneas, `negocio` inválido, `clave` corta o con caracteres no permitidos, `total` no numérico → 400.
- **N-3.** Cantidades: vacío y 0 se ignoran; 1 y 99 pasan; 100, −1, 1.5, `1e1` y texto → 422 junto al campo, con la alerta que enlaza al campo; venta vacía → 422 «Agrega al menos un producto».
- **N-4.** Paso 2 con una unidad de otro negocio, una variante que no es del padre o una línea sin variante de un padre (manipuladas) → error de la API en la línea, de vuelta al paso 1, sin venta.
- **N-5.** Inyección: claves `v:` con `<`, `"` y `&` en el nombre del campo y en el valor; el HTML de vuelta se escapa y los ids siguen siendo válidos.
- **N-6.** `total` oculto rebajado → 409 con el total vigente, sin venta al precio manipulado.
- **N-7.** Cuerpos por encima de 32 KB (paso 1) y 16 KB (paso 2) → 413 sin escribir.
- **N-8.** Clave reutilizada con otro contenido → 409 «Venta ya registrada» con el folio, «Empezar una venta nueva» y «Ver las ventas de hoy».
- **N-9.** Botón atrás desde el detalle al cobro y «Confirmar venta» otra vez → mismo detalle, una venta. RQ-1 (reenvío del paso 1 al 2 tras confirmar).
- **N-10.** Cajero que envía `fecha`, `nota` o ambos → 403 sin venta.
- **N-11.** Pagos: importes con 3 decimales, negativos, `$1,000.00`, más de 7 cifras, solo espacios → error junto al campo; todos vacíos → error de la API.
- **N-12.** `GET /ventas/:id?ok=created&cambio=<texto>` → sin «Cambio»; `cambio=999` → cosmético, se informa.
- **N-13.** Sesión caducada en el paso 2 → acceso y vuelta a `/ventas/nueva`; API sin respuesta al validar la sesión → «Reintentar» con lo escrito.
- **N-14.** Medianoche en `BUSINESS_TIMEZONE` entre el paso 1 y la confirmación: la fecha del negocio es la del momento de confirmar (con reloj simulado en la API, si el soporte de la sonda lo permite).

### Permisos, CSRF y privacidad

- **P-1.** Editor y Cocina/Producción: `GET /ventas/nueva`, `POST /ventas/nueva/resumen` y `POST /ventas/nueva/cobro` → 403 y sin «Ventas» en el menú; sin sesión → acceso (GET) o 401/acceso (POST) sin escribir.
- **P-2.** Cajero, Gerente y Administrador: el flujo completo (F-1 a F-4).
- **P-3.** El Cajero no ve los campos de captura diferida (CA-17) en el HTML.
- **C-1.** `POST` sin `_csrf`, con un token de otra sesión o con un `Origin` ajeno → rechazo sin escribir, en ambos `POST`.
- **C-2.** Orden de comprobaciones: formulario cerrado (400) y origen antes que la sesión; se documenta el orden real.
- **C-3.** La clave de idempotencia de un usuario usada por otro → venta distinta (DT-3), sin fuga del folio ajeno.
- **PR-1.** El HTML de los pasos 1 y 2 y de los errores para el Cajero no lleva costos, CPP, costo de lo vendido ni datos de inventario (texto, atributos `data-*` ni campos ocultos).
- **L-1.** Logs de `api` e `inventory-manager` durante F-3 a F-9: ningún importe, nota, cantidad, nombre visible, contraseña ni token de sesión o CSRF; se listan los eventos nuevos (`sale_price_changed`, `sale_key_reused`, `api_unavailable`) y sus campos.

### Pruebas responsive

Viewports 360×800 (CA-20), 375×812, 768×1024 y 1440×900 (A-5 y A-6), en los pasos 1 y 2, el detalle con el aviso y las páginas de error:

- **V-1.** Sin desbordamiento horizontal (`scrollWidth` ≤ `innerWidth`); «Paso N de 3» sin cortes en su fila; sin barra inferior; pie fijo con piezas, total y «Revisar y cobrar» alcanzable y sin tapar el último producto; controles de 44 px (radios, cantidades, menos y más); dos columnas desde 768 px y una en 360/375; tabla del resumen sin cortes.
- **V-2.** Con JS: menos y más (tope 0 a 99), total del pie en vivo, saldo y cambio en vivo, «Calcular cambio» oculto, bloqueo del doble envío. Sin JS (S-1 en jsdom y A-6 en Chrome sin interfaz con JS desactivado): botones menos y más ocultos, «Calcular cambio» visible y la venta completa.
- **V-3.** Botón atrás real tras confirmar (RQ-1) y recarga del detalle, en Chrome.

### Pruebas de accesibilidad

En el HTML servido (jsdom en sonda) y en el navegador:

- **A11Y-1.** Un solo `h1` por pantalla y jerarquía sin saltos; landmarks del admin; `fieldset` y `legend` en negocio, pagos, cambio y captura diferida; tabla con `caption` y `th` con `scope`.
- **A11Y-2.** Cada cantidad con etiqueta que incluye producto y unidad; botones menos y más con nombre accesible propio y `type="button"`; `output` del cambio y saldo con `aria-live`.
- **A11Y-3.** Errores: alerta con `role="alert"`, icono y texto, foco al cargar; cada campo con `aria-invalid` y `aria-describedby` al mensaje; los enlaces de la alerta llevan a su campo; la marca «No disponible» y la selección del negocio no dependen solo del color.
- **A11Y-4.** Solo teclado en Chrome (lista de revisión 2): Tab, flechas en los radios, Enter en una cantidad (envía «Revisar y cobrar») y en un pago (envía el primer botón del formulario: «Calcular cambio»), «Confirmar venta»; foco visible en cada control; orden de foco lógico.
- **A11Y-5.** axe-core (A-7) en los pasos 1 y 2, con y sin errores, y en el detalle con el aviso: sin infracciones `serious` ni `critical`; las `moderate` se informan.
- **A11Y-6.** Contraste de la marca ámbar, los textos `text-masa` sobre superficie y las alertas (axe y tokens del `@theme`).

### Pruebas UX/UI

Contra el diseño aprobado en Stitch (proyecto 7363205880969846098, pasos 1 y 2) y sus cinco ajustes, con la fila por variante como decisión del usuario. `_stich_source_/` no tiene esta pantalla. Si el servidor de Stitch está disponible en la sesión, solo se consultan las capturas de esas dos pantallas (lectura, sin enviar datos); si no, se compara con la descripción del ticket y lo que no se pueda comprobar queda en la revisión manual del usuario. Se revisan: elementos y textos, pie fijo, radios grandes, cifras tabulares, tokens del admin (colores, tipografía y espaciado) y que no aparezcan componentes inventados.

### Pruebas de performance

- **PF-1.** Revisión de la medición R-4 del agente (metodología, entorno, conteos y que las 200 respuestas concurrentes fueran 201/303). Repetición en una base de A-3 con 2 000 ventas de historia: `POST /ventas/nueva/cobro` con 1 cajero (100 ventas) y 5 a la vez (40 cada uno), p50, p95 y máximo, folios contiguos y sin 503. Objetivo del plan: p95 < 300 ms con 1 y < 1 s con 5. Un incumplimiento es hallazgo, no bloqueo (`rendimiento.md`).
- **PF-2.** Peso de `sale-pos.js` y del CSS compilado (gzip) frente al presupuesto del admin (JS < 300 kB, CSS < 50 kB); peticiones de la página; consola sin errores (A-5).

### Pruebas de regresión

- **R-1.** `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` completos desde `restaurante/`, con sus conteos.
- **R-2.** CA-21: `git diff main` y `git status` sin cambios en `landing-pages/src`, `landing-pages/public`, `api/`, `packages/` (menú público, bot y catálogo incluidos). En Q1 ya se vio vacío; se repite en Q2. Las pruebas de landings, del menú público y del bot pasan dentro de R-1.
- **R-3.** Pantallas de ventas del PR 2 (lista, detalle, anulación, pendientes, enlaces): solo cambian «Nueva venta» en la lista y el aviso `ok=created` del detalle; `ok=cancelled` sigue igual.
- **R-4.** Inicio de administrador, editor, gerente y cocina sin cambios; el del Cajero pasa a `/ventas/nueva` (lo pedía el plan).
- **R-5.** `main.js`: `initSubmitGuard` e `initReorder` siguen funcionando con `initSalePos` cargado (pruebas de `enhancements.test.ts`) y `sale-pos.js` no actúa fuera de sus formularios.
- Documentación: `README.md`, `arquitectura.md`, `despliegue.md` §6 y `.claude/CLAUDE.md` §8 coinciden con lo implementado (rutas, roles y procedimiento). El procedimiento de vuelta atrás de §6 se revisa contra el código; no se ejecuta (necesita imágenes de producción).

### Pruebas automatizadas

Existentes: `landing-pages/tests/integration/admin-sales-e2e.test.ts` (2 casos con procesos reales y MySQL) y `inventory-manager/tests/unit/enhancements.test.ts` (2 casos de `sale-pos.js`); toda la suite en R-1.

**Sondas temporales** (A-1; no se commitean y se borran al terminar): F-1 a F-10, N-1 a N-14, P-1 a P-3, C-1 a C-3, PR-1, L-1 y S-1 (el flujo completo con formularios reales y sin JS, siguiendo solo los `action`, `name` y botones del HTML servido, en jsdom). Si una sonda encuentra un defecto o un comportamiento sin prueba permanente, se propone como prueba funcional en el archivo existente más barato; no se añade sin la aprobación del usuario.

**Mutaciones** (A-2, en una copia desechable del árbol; cada mutante solo; se ejecutan `admin-sales-e2e.test.ts`, la suite de `inventory-manager` y, si aplica, las sondas; se revierte). Un mutante vivo es un hueco que se informa:

- MU-1 `stepOneAllowed` acepta cualquier campo; MU-2 `checkoutAllowed` acepta cualquier campo; MU-3 sin la comprobación de `l.N` completas; MU-4 `readCheckout` acepta cantidad 0 o 100; MU-5 `readStepOne` acepta 100;
- MU-6 la clave se genera en cada repintado del cobro; MU-7 la confirmación usa una clave nueva en lugar de la oculta; MU-8 sin el aviso de precio cambiado (total vigente distinto del visto); MU-9 cambio calculado sobre el total y no sobre el efectivo; MU-10 sin el error de recibido menor que el efectivo;
- MU-11 los errores de pago al mensaje general; MU-12 sin la comprobación de `SALES_ROLES` en el punto de venta; MU-13 la captura diferida visible para el Cajero; MU-14 `soldAt` y `lateNote` no se envían; MU-15 sin la rama `IDEMPOTENCY_KEY_REUSED`; MU-16 sin `assertSameOrigin` en `readForm`;
- MU-17 el inicio del Cajero vuelve a `/ventas`; MU-18 el aviso del detalle pinta `cambio` sin validarlo; MU-19 `sale-pos.js` sin el tope 0-99; MU-20 saldo con el signo invertido; MU-21 los errores de línea de la API al mensaje general (sin ir junto al campo); MU-22 `parsePesos` del servidor acepta 3 decimales.

### Pruebas en navegador

Claude in Chrome (A-5), en el único Chrome conectado: `tabs_context_mcp`, una pestaña nueva hacia `127.0.0.1`, cerrada al terminar. Flujo de la lista de revisión manual 1 a 8 con Cajero y Gerente; V-1 a V-3, A11Y-4 a A11Y-6 y consola. No se pulsa nada que abra diálogos del navegador. Si la extensión no responde tras 2 o 3 intentos, la parte visual queda como revisión manual del usuario.

### Evidencia requerida

Salida de cada comando (código de salida, conteos y duraciones); resultado de las sondas por caso; tabla de permisos (ruta × rol: esperado y real); tabla de mutantes (muerto o vivo y qué prueba lo mata); líneas de log de L-1 sin datos privados; números de PF-1 y PF-2; capturas y texto de página de V-1 a V-3 y A11Y-4; salida de axe; resultado de RQ-1 y RQ-2; y la comprobación de limpieza.

### Autorizaciones que se piden (cada una por separado)

- **A-1. Sondas temporales** con prefijo `qa-req-f-056-pr3-`, en `landing-pages/tests/integration/` (dentro del alcance del QA) y también en `inventory-manager/tests/` (fuera de él: se pide permiso expreso), borradas al terminar.
- **A-2. Mutaciones** MU-1 a MU-22 en una copia desechable del árbol en el scratchpad (con sus `node_modules`), borrada al terminar.
- **A-3. Bases desechables** `restaurante_test_qa_pr3*` en el MySQL de pruebas (además de las de `makeDatabase()`), con la semilla de desarrollo y 2 000 ventas de historia para PF-1, borradas al terminar.
- **A-4. Servidores locales**: `api` e `inventory-manager` de la rama solo en `127.0.0.1` con puertos libres, contra una base de A-3, capturando sus logs (L-1) y deteniéndolos al terminar.
- **A-5. Chrome** (Claude in Chrome, el único conectado): una pestaña nueva hacia `127.0.0.1`, cerrada al terminar.
- **A-6. Chrome sin interfaz** local con perfil temporal, para 360 px exactos y para la venta sin JavaScript (JS desactivado), cerrado al terminar y su perfil borrado.
- **A-7. axe-core**: descargar el paquete con `npm pack axe-core` en una carpeta propia del scratchpad (no se añade al proyecto) e inyectarlo en la pestaña de A-5 y en A-6; borrado al terminar.
- **A-8. Worktree de `main` con `npm ci`** (opcional; recomendación: **no hace falta**). En Q1, `git diff main` no muestra ningún cambio en `landing-pages/src`, `landing-pages/public`, `api/` ni `packages/`: el código de landings, menú público y bot es idéntico al de `main`, y sus pruebas corren en R-1. Solo se usaría si el usuario quiere comparar el HTML servido de las landings; se retiraría al terminar.

### Criterios de aprobación

- CA-10, CA-11, CA-17, CA-20 y CA-21 en PASS con evidencia, y CA-18 y CA-19 en PASS en las rutas nuevas.
- Sin defectos `BLOCKER` ni `CRITICAL`; los `MAJOR`, solo con decisión del usuario.
- `build:css`, `typecheck`, `lint` y `npm test` en 0.
- Sin datos privados en logs ni costos en el HTML del Cajero.
- Si A-5 y A-6 no se autorizan o fallan, la parte visual queda como revisión manual del usuario; como CA-20 depende en parte del navegador (teclado y 360 px), en ese caso el resultado sería `NEEDS_USER_DECISION`, salvo que la evidencia de jsdom y Chrome sin interfaz baste para lo que se puede automatizar.
- Limpieza comprobada: sin bases `restaurante_test*` sobrantes, sin procesos ni puertos, un solo worktree, sin archivos `qa-*` y sin pestañas abiertas.

## QA Report — PR 3

### Ronda

1 (2026-12-09). Plan aprobado por el usuario: "Aprobar plan". Autorizaciones: A-1 a A-4 ("Autorizar las cuatro (Recomendado)"), A-5 a A-7 ("Autorizar las tres (Recomendado)") y A-8 no ("No hacerlo (Recomendado)"). Rama `feature/REQ-F-056-ventas-pos`, árbol sin commit, base `main` `ad80d12`. No se modificó código de producción.

### Pruebas ejecutadas

- **R-1, regresión completa (desde `restaurante/`).**
  - `npm run build:css`: 0.
  - `npm run typecheck`: 0.
  - `npm run lint`: 0 (check-private-data, 990 archivos; ESLint `--max-warnings 0`).
  - `npm test`: 0, con 61 archivos y 1331 pruebas, 68 y 930, y 22 y 346, en los tres workspaces.
- **Sonda funcional** `landing-pages/tests/integration/qa-req-f-056-pr3-pos.test.ts` (A-1, borrada).
  - Procesos reales `api` e `inventory-manager` en `127.0.0.1` contra MySQL, sembrados con la semilla de desarrollo: inventario, Kardex y enlaces.
  - Usuarios Cajero ×2, Gerente, Editor y Cocina.
  - 8 casos, unos 10 s.
- **Sonda de caída y rendimiento** `qa-req-f-056-pr3-outage-perf.test.ts` (A-1, A-3 y A-4, borrada).
  - La API se corta con el proxy TCP de `tests/support/tcp-proxy.ts`, sin reiniciarla.
  - R-4 con 2 000 ventas de historia.
- **Navegador.**
  - Claude in Chrome (A-5) no se pudo usar: la extensión informó de **dos** Chrome conectados («Browser 1» y «Browser 2») y exige que el usuario elija uno. El subagente no puede preguntar, así que no eligió ninguno.
  - Toda la parte visual, de teclado, sin JS, de axe y del botón atrás real se hizo con **Chrome sin interfaz** (A-6): perfil temporal y protocolo DevTools desde un script del scratchpad.
  - La pila para el navegador se mantuvo con una sonda de espera (`qa-req-f-056-pr3-hold.test.ts`, borrada).
- **axe-core 4.14.1** (A-7), con `npm pack` en el scratchpad, inyectado en Chrome sin interfaz (borrado).
- **Mutaciones MU-1 a MU-22** (A-2), en una copia APFS del árbol en el scratchpad (borrada).
  - Por mutante: `admin-sales-e2e.test.ts`, la suite completa de `inventory-manager` y la sonda funcional, comparada con una ejecución base.
- **No repetido ni ejecutado.**
  - A-8 (worktree de `main`), por decisión del usuario.
  - N-14 (medianoche entre los pasos): la `api` no acepta reloj simulado por entorno. Lo cubre CA-9 en core (PR 1); el punto de venta no calcula fechas.
  - El procedimiento de `despliegue.md` §6 no se ejecutó (necesita imágenes de producción); se revisó contra el código (ver «Regresión»).

### Criterios de aceptación

| Criterio | Resultado | Evidencia |
| --- | --- | --- |
| CA-10 | **BLOCKED (decisión del usuario)** | Pasa el doble toque simultáneo (2 POST → 303 al mismo detalle, 1 venta). Pasan la recarga del POST confirmado (mismo detalle, 0 ventas nuevas), la recarga de un cobro con error (422 ×2, la clave se conserva, 1 venta) y la clave reutilizada (409 «Esta venta ya se registró (folio N)…» con «Empezar una venta nueva» y «Ver las ventas de hoy»). **Atrás desde el detalle más «Reenviar formulario» más «Confirmar venta» crea una segunda venta** (DEF-005). |
| CA-11 | PASS | Molotes: 17 campos, ninguno de Birria. El producto sin precio no aparece. El «no disponible» aparece con «No disponible en la web» y se vende. Pieza y orden en filas separadas. Birria: 8 unidades simples y una fila por variante activa del padre enlazado («Coca-Cola Vidrio · Refresco Coca-Cola 600 ml» y «· Refresco Mundet 600 ml»). |
| CA-17 | PASS | Gerente y Administrador ven la fecha (`datetime-local`) y la nota (`maxlength` 400). Con fecha de ayer y nota → 303, `business_date` = ayer y la nota guardada. Sin nota → 422 en `#f-nota-error`. Fecha futura, de 40 días atrás o solo nota → 422 en `#f-fecha-error`. Nota de 401 → 422. El Cajero no ve los campos; si los envía (fecha, nota o ambas) → 403 «No puedes registrar una venta con otra fecha.», sin venta. |
| CA-20 | PASS, con DEF-006 (MINOR) | Venta completa **sin JS** a 360 px solo con teclado en Chrome sin interfaz: acceso, cantidad, Enter → paso 2, «Efectivo recibido» + Enter → «Calcular cambio» ($365.00), «Confirmar venta» → «Venta registrada, folio 2. Cambio: $365.00.». También con JS y teclado a 360 px. Sin desbordamiento horizontal a 360, 375, 768 y 1440 (`scrollWidth` = ancho). Errores con `role="alert"`, icono, texto y foco al cargar (el elemento activo es la alerta), `aria-invalid` y `aria-describedby`, y un enlace al campo. axe: 0 infracciones en 6 pantallas. El foco de los campos de cantidad es débil: DEF-006. |
| CA-21 | PASS | `git diff main` y `git status` sin cambios en `landing-pages/src`, `landing-pages/public`, `api/` ni `packages/`; las pruebas de landings, menú público y bot pasan en R-1. |
| CA-18 y CA-19 (rutas nuevas) | PASS | Editor y Cocina: GET, resumen y cobro → 403 «No tienes permiso para registrar ventas.», sin «Ventas» en su menú. Sin sesión → acceso (303 con `next`). Sin `_csrf`, con el `_csrf` de otro cajero o con `Origin` ajeno → 403 en resumen y en cobro, 0 ventas. La misma clave usada por otro cajero → otra venta (C-3). |

### Defectos encontrados

#### DEF-005 (REQUIREMENT_AMBIGUITY sobre CA-10; si se confirma, MAJOR)

- **Criterio de aceptación afectado:** CA-10 («el botón atrás después de confirmar… una sola venta»), RF-6.
- **Descripción:**
  - El paso 2 es la respuesta a `POST /ventas/nueva/resumen`, y la clave de la venta (`randomUUID`) se genera en ese POST.
  - Tras confirmar, el botón atrás del navegador lleva a ese POST. Chrome muestra «Confirm Form Resubmission» (las páginas llevan `no-store`).
  - Si el cajero reenvía el formulario, el servidor genera **otra** clave. Al pulsar «Confirmar venta» se registra una segunda venta igual, con su documento y sus salidas de inventario.
- **Pasos para reproducir (Chrome sin interfaz, 375 px):**
  1. Cajero → «Nueva venta» → cantidad 1 → «Revisar y cobrar» → «Confirmar venta» (`/ventas/3?ok=created`).
  2. Atrás → página «Confirm Form Resubmission».
  3. Recargar (reenviar) → «Paso 2 de 3», con una clave distinta.
  4. «Confirmar venta» → `/ventas/4?ok=created`.
  5. La lista muestra los folios 3 y 4, los dos de $45.00.

  Mismo resultado con la sonda HTTP: reenviar el POST del paso 1 tras confirmar y confirmar → 2 ventas.
- **Resultado esperado según CA-10:** una sola venta.
- **Resultado actual:** dos ventas. Hacen falta dos acciones explícitas después de «atrás»: reenviar el formulario y volver a confirmar.
- **Evidencia:** `/private/tmp/claude-501/s/272227893274/scratchpad/qa/rq1-results.json`, `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/rq1-simple-back.png` y `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/rq1-simple-resubmitted.png`.
- **Impacto:** venta e inventario duplicados. Se corrige anulando la venta (solo Administrador o Gerente).
- **Recomendación:** que el reenvío del paso 1 tras confirmar no pueda producir una venta nueva sin que el cajero lo sepa. Por ejemplo, una clave que no cambie para el mismo envío del paso 1, o un aviso de «esta venta ya se registró». Lo decide `senior-fullstack`.
- La README («el botón atrás no duplican la venta») debe quedar coherente con la decisión.

#### DEF-006 (MINOR)

- **Criterio de aceptación afectado:** CA-20 y RF-11 («foco visible»).
- **Descripción:**
  - Los campos de cantidad (`sale-unit.html`) usan `focus:border-adobo focus:ring-0` sin el contorno `focus-visible:outline-maiz` que llevan los campos del admin (`field-input.html`) y los botones menos y más.
  - Con el teclado, el foco solo cambia el borde de `#ab8985` a `#c2410c`, un tono más oscuro (contraste entre ambos ≈ 1.9:1). El contorno calculado es transparente.
- **Pasos para reproducir:** a 375 px, Tab desde el botón «−» al campo «Pieza».
- **Resultado esperado:** foco tan visible como en el resto de campos del admin.
- **Resultado actual:** borde naranja oscuro fino. Es visible, pero menos destacado que sin foco.
- **Evidencia:** `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/focus-qty-tab.png` frente a `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/focus-qty-none.png`. Sondeo del foco: `outline: solid 2px rgba(0,0,0,0)` en el campo y `solid 2px rgb(234,179,8)` en los botones.
- **Impacto:** a un cajero que usa el teclado le cuesta ver en qué cantidad está. Existe alternativa (el cursor de texto).
- **Recomendación:** dar a los campos de cantidad el mismo indicador de foco que los demás campos del admin.

#### DEF-007 (TRIVIAL)

- **Criterio de aceptación afectado:** ninguno; es de UX (DA-1).
- **Descripción:**
  - El selector de negocio es un formulario GET aparte. Marcar otro radio (con clic o con flechas) no cambia la lista: hay que pulsar «Ver productos de este negocio».
  - El radio marcado («Birria») puede no coincidir con la lista mostrada («Productos de Molotes»), y la venta se registra con el negocio de la lista (campo oculto).
  - La ayuda dice «Si cambias de negocio, se muestran sus productos…».
- **Evidencia:** en Chrome sin interfaz, la flecha abajo en los radios dejó marcado `birria` con `?negocio=molotes` en la URL y la lista de Molotes (RQ-2).
- **Impacto:** bajo. El encabezado «Productos de …» y el resumen «Resumen · Molotes» dicen el negocio real.
- **Recomendación:** que la ayuda diga que hay que pulsar el botón o, con JS, que la lista cambie al elegir. Sin JS, el botón ya existe.

Observación sin defecto: en las tres pantallas, la consola muestra el bloqueo por CSP de `fonts.googleapis.com` en la conexión de precarga. Ya existía (`layout.html` y `app.ts` no cambian en ese punto respecto a `main`) y no es de este PR.

### Riesgos verificados (RQ-1 a RQ-6)

- **RQ-1:** reproducido (DEF-005).
- **RQ-2:** confirmado como DEF-007 (TRIVIAL).
- **RQ-3:** las pruebas permanentes matan 9 de 22 mutantes (ver «Cobertura»).
- **RQ-4:** sin inyección.
  - Una clave `q.p1:v:<img src=x onerror=alert(1)>"&` → 422 con el error de la API y sin `<img` en el HTML.
  - Una cantidad `"><script>…` → 422, escapada.
  - Ningún `id` con espacios.
- **RQ-5:** `?cambio=<b>hola` no se pinta. `?cambio=999` pinta «Cambio: $9.99.» (cosmético; solo ve el detalle quien ya tiene acceso).
- **RQ-6:** 360 px exactos en Chrome sin interfaz (`Emulation.setDeviceMetricsOverride`).

### Funcional y negativas (resumen de las sondas)

- **F-1.**
  - El Cajero entra en `/ventas/nueva`.
  - Hoy es miércoles: Molotes marcado con «Propuesto para hoy».
  - «Paso 1 de 3 · Productos» en una línea a 360 px.
  - `?negocio=otro` → 404.
- **F-3.**
  - Total del servidor ($170.00 con 2 + 1 variantes y una unidad).
  - Efectivo lleva el total de inicio.
  - Mixto que no suma → 422 «Los pagos suman $150.00 y el total es $170.00: faltan $20.00».
  - Cambio: mayor ($12.34), igual ($0.00), recibido menor que el efectivo → 422 junto al campo, y sin efectivo → 422.
  - La clave se conserva entre repintados.
  - «Volver a productos» conserva las 3 cantidades.
- **F-4 y F-5.**
  - 303 a `/ventas/1?ok=created&cambio=91500` con «Venta registrada, folio 1. Cambio: $915.00. Nueva venta».
  - Pagos guardados: efectivo 8500 y tarjeta 8500.
  - `sale` no tiene columnas de recibido ni de cambio (P-5).
  - Dos líneas de la misma unidad con `variantItemId` 18 y 19, y movimientos −2 y −1 de cada variante.
- **F-9.**
  - El precio cambia entre dos «Calcular cambio» → 409 con el aviso y el total vigente ($50.00); confirmar después → 303.
  - Producto eliminado entre pasos → 422 de vuelta al paso 1 con el error; la otra cantidad se conserva.
  - API cortada (proxy) en el resumen → 503 «Reintentar» con lo escrito; el reintento → paso 2.
  - API cortada en el cobro → 503 con la misma clave; reintento ×2 → 303 al mismo detalle, **1 venta**.
  - Con la API reiniciada (sesiones en memoria) el reintento lleva al acceso (`expirada=1`): es lo esperado.
- **F-10.**
  - Inicio del Cajero `/ventas/nueva`; Gerente `/inventario/articulos`; Administrador «Elige un negocio» (200), sin cambios.
  - «Nueva venta» en la lista para los tres roles.
- **N-1.** Campo desconocido, `q.hola`, `qv.0.…`, clave de 65, sin `action` o negocio inválido → 400.
- **N-2.** Paso 2 con campo desconocido, `l.N` incompleta o saltada, 61 líneas, negocio, clave corta o con `<>`, total en texto, cantidad 0 o 100, o acción desconocida → 400, «El formulario tiene campos desconocidos.» o «valores imposibles».
- **N-3.** Cantidades: 1, 99 y « 7 » → 200; vacío y 0 → «Agrega al menos un producto»; 100, −1, 1.5, 1e1 y abc → 422 junto al campo, con enlace `#sale-q-1`.
- **N-4.** Unidad de Birria en Molotes, variante ajena o padre sin variante → 422 de vuelta al paso 1 con el mensaje de la API.
- **N-6.** Total oculto rebajado → 409 con el total vigente, sin venta.
- **N-7.** 33 KB en el paso 1 y 17 KB en el paso 2 → 413.
- **N-11.** 1.234, −5, $1,000.00 y 12345678 → 422 en el campo. Espacios o 0 → «Registra al menos un pago». «$150,50» se acepta como 150.50.
- **N-13.** Sin sesión en el cobro → acceso con `next=/ventas/nueva`.
- Todas las negativas: 0 ventas nuevas.

### Cobertura (mutación)

Pruebas permanentes: `admin-sales-e2e.test.ts` y la suite de `inventory-manager`.

- **Muertos por las pruebas permanentes (9/22):**
  - MU-7 (clave nueva al confirmar);
  - MU-9 (cambio mal calculado);
  - MU-13 (captura diferida visible al Cajero);
  - MU-14 (fecha y nota no enviadas);
  - MU-15 (sin la rama de clave reutilizada);
  - MU-17 (inicio del Cajero);
  - MU-18 (`cambio` sin validar);
  - MU-19 (tope de 0 a 99 en JS);
  - MU-20 (signo del saldo).
- **Vivos para las pruebas permanentes, detectados por la sonda (11):**
  - MU-1 (paso 1 abierto: 400 → 422);
  - MU-2 (paso 2 abierto: un campo desconocido **registra la venta**);
  - MU-3 (líneas incompletas o saltadas aceptadas: **venta registrada**);
  - MU-4 (cantidad 0 o 100 en lo oculto: 400 → 422 de la API);
  - MU-5 (cantidad 100 en el paso 1);
  - MU-6 (clave nueva en cada repintado, CA-10: tras un 422 o «Calcular cambio» el reintento ya no se reconoce como la misma venta);
  - MU-8 (sin el aviso de precio cambiado en el repintado);
  - MU-10 (recibido menor que el efectivo aceptado);
  - MU-12 (sin el filtro de rol en el punto de venta; la API sigue dando 403, solo cambia el texto);
  - MU-16 (sin `assertSameOrigin`: un POST de otro origen con `_csrf` válido **registra la venta**);
  - MU-22 (3 decimales en el importe).
- **Vivos sin efecto visible en la sonda (2):**
  - MU-11 (errores de pago de la API al mensaje general: el formulario impide que la API reciba importes inválidos, así que es casi equivalente);
  - MU-21 (errores de línea al mensaje general: el texto se ve igual en la alerta, pero sin ir junto al campo; la sonda no lo midió).

### Regresión

- R-1 en 0.
- CA-21 sin cambios fuera de `inventory-manager`, pruebas y documentación.
- Pantallas del PR 2: el detalle sigue pintando `ok=cancelled` (prueba permanente en verde); la lista añade «Nueva venta».
- `main.js`: `initSubmitGuard` e `initReorder` siguen en verde en `enhancements.test.ts`.
- Documentación revisada:
  - `README.md` y `arquitectura.md` coinciden con las rutas y roles. La frase sobre el botón atrás depende de DEF-005.
  - `despliegue.md` §6 coincide con el código y con el procedimiento existente para Cocina:
    - `session_version` existe;
    - antes de REQ-F-056, `reverseDocument` solo rechazaba `reversion` y `conteo`.
  - `.claude/CLAUDE.md` §8 coincide.

### Responsive

| Ancho | Paso 1 | Paso 2 | Detalle |
| --- | --- | --- | --- |
| 360 | Sin desbordamiento; una columna (328 px); indicador en una línea; pie `sticky`; sin barra inferior | Sin desbordamiento | Sin desbordamiento de la página; la tabla se desplaza en su contenedor (patrón del PR 2) |
| 375 | Igual | Igual (Gerente con captura diferida) | — |
| 768 | Dos columnas (344 + 344 px) | — | — |
| 1440 | Dos columnas (472 + 472 px) | — | — |

- Botones menos y más de 44×44 px.
- Los campos de importe miden 42 px de alto (2 px menos que 44): no se clasifica, porque es el `field-input` común del admin.

### Accesibilidad

- **Estructura:**
  - un `h1` por pantalla;
  - `fieldset` y `legend` en Negocio, Pagos, Cambio y Captura diferida;
  - tabla con `caption` y `th` con `scope`;
  - cada cantidad con `label` («Producto, Unidad»);
  - botones menos y más con `type="button"` y nombre «Uno más de …»;
  - `aria-live="polite"` en el pie y en el saldo.
- **Orden de Tab a 360 px:** saltar al contenido → cabecera → «Volver a ventas» → radios → «Ver productos» → menos/cantidad/más por unidad. Foco visible en todo salvo DEF-006.
- **Enter:** en una cantidad envía «Revisar y cobrar»; en un pago envía «Calcular cambio» (primer botón del formulario), así que no confirma la venta por accidente.
- **axe 4.14.1:** 0 infracciones en paso 1 (Birria y Molotes), paso 1 con error, paso 2 con error, paso 2 del Gerente y detalle con el aviso.
- **La marca «No disponible en la web»:** texto `rgb(234,179,8)` sobre `rgb(38,26,23)`; axe sin infracciones de contraste.

### UX/UI

- El servidor de Stitch no estaba disponible en esta sesión: se comparó con la descripción del diseño y sus cinco ajustes. Los cinco se cumplen:
  1. «Paso N de 3» en fila propia.
  2. Sin barra inferior.
  3. Radio nativo y «Propuesto para hoy» además del color.
  4. El paso 3 es un aviso en el detalle.
  5. Dos columnas desde 768 px.
- La fila por variante (decisión del usuario) se muestra como «Coca-Cola Vidrio · Refresco Mundet 600 ml».
- Tokens del admin sin colores nuevos.

### Performance

- **PF-1 (R-4)**, `POST /ventas/nueva/cobro` del punto de venta completo, con 2 000 ventas de historia y 3 líneas de Molotes con receta (Compuesto «Molote»: masa y queso).

  | Medición | p50 | p95 | Máximo | Respuestas |
  | --- | --- | --- | --- | --- |
  | 1 cajero, 100 ventas | 39 ms | 46 ms | 48 ms | 303 en todas |
  | 5 cajeros a la vez, 40 cada uno | 74 ms | 91 ms | 151 ms | 303 en las 200 |

  - 5 cajeros a la vez: unas 37 ventas/s, contando también sus resúmenes.
  - Folios contiguos del 1 al 2 301.
  - `GET /ventas`: 19 ms.
  - Objetivo cumplido (p95 < 300 ms y < 1 s). Los números del agente (25/32 ms y 38/45 ms) son del mismo orden. Esta repetición mide en una máquina con la suite de mutación en paralelo.
- **PF-2:**
  - `sale-pos.js`: 4.5 kB, 1.8 kB con gzip; todo el JS del admin, 4.4 kB con gzip.
  - `main.css`: 30.8 kB, 6.6 kB con gzip.
  - Dentro del presupuesto del admin.
  - Consola: solo los 422 esperados y el aviso de CSP de las fuentes (anterior a este PR).

### SEO

No aplica (admin interno).

### Privacidad y logs (PR-1 y L-1)

- El HTML de los pasos 1 y 2 y de los errores para el Cajero no contiene «costo», CPP ni existencias.
- Logs de `api` e `inventory-manager` de todas las sondas: ninguna contraseña, nombre visible, nota, importe, token CSRF ni sesión.
- Eventos nuevos y sus campos:
  - `sale_key_reused {path}`;
  - `sale_price_changed {path}`;
  - `api_unavailable {path, reason}`;
  - `admin_forbidden {path, userId}`;
  - `admin_csrf_rejected {path, reason}`.

### Pruebas funcionales permanentes que se recomiendan

Ninguna se añadió. La decisión es del usuario (`.claude/rules/testing.md`). Por orden de valor, en `admin-sales-e2e.test.ts` o con el doble de la API de `inventory-manager`:

1. Formulario cerrado del cobro: un campo desconocido o una línea incompleta → 400 sin venta (MU-2 y MU-3).
2. Un POST de otro origen al cobro → 403 sin venta (MU-16).
3. La clave se conserva tras un 422 o «Calcular cambio» y el reintento no duplica (MU-6, CA-10).
4. Recibido menor que el efectivo → 422 junto al campo (MU-10).
5. Precio cambiado al repintar → 409 con el aviso (MU-8).
6. Cantidad 100 en el paso 1 → 422 junto al campo (MU-5).
7. La que proteja la corrección de DEF-005, si se corrige.

### Pendientes de revisión manual

- Claude in Chrome no se usó porque hay dos Chrome conectados. Lo cubrió Chrome sin interfaz.
- Queda para el usuario, en un navegador real con pantalla táctil: la sensación táctil de los controles (lista de revisión 1, 3 y 7) y el contraste percibido de la marca ámbar (8).

### Limpieza

- Sondas `qa-req-f-056-pr3-*` borradas: `git status` no muestra archivos `qa-`.
- Copia de mutación, scripts CDP, axe-core y perfiles de Chrome borrados.
- Bases `restaurante_test*` en MySQL: 0.
- Ningún proceso de Vitest, servidores ni Chrome sin interfaz, y ningún puerto en escucha de `node` o Chrome.
- `git worktree list`: solo el principal.
- No se abrió ninguna pestaña de Claude in Chrome.
- Se conservan como evidencia para la decisión de DEF-005 y DEF-006 (bórralas después) los archivos `/private/tmp/claude-501/s/272227893274/scratchpad/qa/rq1-results.json`, `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/rq1-simple-back.png`, `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/rq1-simple-resubmitted.png`, `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/focus-qty-tab.png` y `/private/tmp/claude-501/s/272227893274/scratchpad/qa/shots/focus-qty-none.png`.
- La carpeta `/private/tmp/claude-501/s/272227893274/scratchpad/stitch-pos` no es de este QA y no se tocó.

### Resultado final

NEEDS_USER_DECISION

1. **DEF-005 (CA-10):** atrás tras confirmar, reenviar el formulario y volver a confirmar registra una segunda venta. ¿Lo cubre CA-10 y hay que corregirlo antes del merge (MAJOR → `QA_REJECTED`)? ¿O se acepta, porque exige dos acciones explícitas del cajero, y se ajusta la frase de la README?
2. **DEF-006 (MINOR, foco de los campos de cantidad):** ¿se corrige en este PR o se acepta?
3. **DEF-007 (TRIVIAL, el radio de negocio no cambia la lista sin el botón):** ¿se corrige, se ajusta solo el texto de ayuda o se acepta?
4. ¿Qué pruebas permanentes de la lista anterior se añaden (ninguna, algunas o todas)?

Decisiones del usuario sobre la ronda 1:
- DEF-005: «Corregir ahora (Recomendado)».
- DEF-006 y DEF-007: «Corregir ambos (Recomendado)».
- Pruebas permanentes: «Las siete (Recomendado)».

Corrección aprobada: «Aprobar y volver a QA (Recomendado)».

### Ronda 2 de QA del PR 3: delta (2026-12-09, senior-qa)

**Alcance:** solo el delta de «Corrección de los defectos del QA del PR 3, ronda 1»:
- en `sale-pos.ts`, la clave del envío nace en `GET /ventas/nueva` y el resumen la exige;
- `sales-pos.ts` y `sale-new.html` (la clave oculta y la ayuda);
- `sale-unit.html` (el foco);
- las siete pruebas de `admin-sales-e2e.test.ts`;
- `README.md` y `arquitectura.md`.

**Autorizaciones:** siguen vigentes A-1 a A-7; A-8 sigue sin autorizar. No se usó Claude in Chrome (dos navegadores conectados en la ronda 1); todo se hizo con Chrome sin interfaz. No se modificó código de producción.

**Pruebas ejecutadas**

- **Regresión completa (desde `restaurante/`):**
  - `npm run build:css` 0;
  - `npm run typecheck` 0;
  - `npm run lint` 0 (check-private-data, 990 archivos, sin avisos);
  - `npm test` 0, con 61/1331, 68/930 y 22/346 en los tres workspaces.
- **Chrome sin interfaz**, con perfil temporal, contra una pila real (`api` e `inventory-manager` en `127.0.0.1` y MySQL sembrado). La pila se mantuvo con una sonda de espera temporal, `qa-req-f-056-pr3-hold.test.ts`, ya borrada.
- **Comprobaciones HTTP** con un script del scratchpad contra la misma pila.
- **axe-core 4.14.1**, descargado con `npm pack` en el scratchpad y ya borrado.
- **Mutaciones** sobre una copia APFS desechable del árbol, ya borrada. Con cada mutante se ejecutó `admin-sales-e2e.test.ts`. Sin mutar, el archivo pasa (código 0, unos 7 s).

**(1) CA-10 en el navegador**

| Escenario | Resultado |
| --- | --- |
| RQ-1: paso 1 → resumen → «Confirmar venta» → atrás («Confirm Form Resubmission») → recargar (reenviar el POST del paso 1) → «Confirmar venta» | **PASS.** La clave es la misma en el paso 1, el resumen y el reenvío (`3ae3df8a…`), y lleva al **mismo detalle** (`/ventas/1?ok=created`). Queda 1 venta. |
| El mismo reenvío con otro contenido (el efectivo pasado a tarjeta) | **PASS.** «Venta ya registrada»: «Esta venta ya se registró (folio 1): empieza una venta nueva.», con «Empezar una venta nueva» y «Ver las ventas de hoy». Sin venta nueva. |
| Atrás dos veces hasta el paso 1 tras confirmar, **sin JS** | **PASS.** Chrome restaura el paso 1 con la misma clave y la cantidad 2. «Revisar y cobrar» y «Confirmar venta» llevan al mismo detalle (`/ventas/6`). 0 ventas nuevas. |
| Lo mismo **con JS** | **PASS** (sin duplicar). Chrome restaura la página desde su caché de navegación con «Revisar y cobrar» deshabilitado (`aria-busy`), y Enter no envía nada. 0 ventas nuevas. Es el comportamiento de `submit-guard.js` (REQ-F-039), anterior a este PR y común a todo el admin; no es una regresión (ver la observación). |
| Doble clic en «Confirmar venta» con JS, y recarga del detalle | **PASS.** 1 venta y el mismo detalle. |
| 422 del paso 1 (cantidad 100) | **PASS.** Conserva la clave, la alerta recibe el foco y no hay venta. |
| Doble toque simultáneo, recarga de un 422 del cobro y clave reutilizada (409) por HTTP | **PASS** con las pruebas permanentes (asserts de `admin-sales-e2e`) y la regresión. |

**(5) La clave es por usuario**

- Dos GET dan claves distintas.
- El resumen sin `clave`, con una clave corta o con caracteres no permitidos → 400.
- Otro cajero que usa la clave del primero con el mismo contenido registra **otra** venta (`/ventas/7` y `/ventas/8`), y su reenvío vuelve a la suya (`/ventas/8`). Las claves guardadas son `2:venta:…` y `3:venta:…`.
- «Volver a productos» conserva la clave.
- Con la API detenida, «Reintentar» lleva la misma clave en el resumen y en el cobro (503).
- La clave no aparece en los logs de `api` ni de `inventory-manager`. Tampoco aparecen contraseñas, nombres visibles, importes ni tokens.

**(2) DEF-006 y regresión visual**

- **Foco:** con Tab, el campo de cantidad tiene `:focus-visible` y un contorno `solid 2px rgb(234,179,8)` con separación de 2 px, el mismo que los demás campos del admin. En la captura se ve el contorno ámbar (antes, un borde oscuro). **Corregido.**
- **360, 768 y 1440 px**, pasos 1 (Birria) y 2: sin desbordamiento (`scrollWidth` = ancho). La lista tiene 1, 2 y 2 columnas (328 px; 344 + 344; 472 + 472). «Paso N de 3» ocupa una línea. Botones menos y más de 44×44.
- **axe:** 0 infracciones en el paso 1, el paso 1 con error, el paso 2, el paso 2 con error y el detalle con el aviso.
- **Consola:** sin errores nuevos. Solo el aviso de CSP de las fuentes de la ronda 1 (anterior al PR) y los 409 y 422 esperados.

**(3) DEF-007**

- La ayuda dice: «Para cambiar de negocio, márcalo y pulsa «Ver productos de este negocio»: se muestran sus productos y la venta empieza de nuevo.».
- Sin JS y con teclado:
  - marcar «Birria» con la barra espaciadora deja la lista de Molotes;
  - al pulsar el botón, la lista pasa a «Productos de Birria El Muñeco» sin cantidades y con una clave nueva.
- La ayuda es verdadera. **Corregido.**

**(4) Las siete pruebas permanentes**

- Son funcionales: cobro, idempotencia, CSRF y origen, y validación. Están dentro de los dos casos existentes de `landing-pages/tests/integration/admin-sales-e2e.test.ts`, sin otra pila.
- No duplican otras pruebas: en la ronda 1 esos mutantes quedaron vivos.
- Todas matan su mutante:

| Mutante | Resultado | Fallo |
| --- | --- | --- |
| MU-2 cobro abierto a cualquier campo | muerto | `expected 303 to be 400` |
| MU-3 sin la comprobación de líneas completas | muerto | `expected 303 to be 400` |
| MU-5 cantidad del paso 1 hasta 999 | muerto | el error llega de la API, no del campo («de 0 a 99») |
| MU-6 clave nueva en cada repintado | muerto | `'/ventas/2…' to be '/ventas/1…'` |
| MU-8 sin el aviso de precio cambiado al repintar | muerto | `expected 200 to be 409` |
| MU-10 recibido menor que el efectivo aceptado | muerto | `expected 200 to be 422` |
| MU-16 sin `assertSameOrigin` | muerto | `expected 303 to be 403` |
| MU-23 la clave nace otra vez en el resumen (el código de DEF-005) | muerto | `'/ventas/2…' to be '/ventas/1…'` |
| MU-24 «Volver a productos» con una clave nueva (informativo) | vivo | ninguna prueba vuelve a productos después de confirmar |
| MU-25 el resumen no exige la clave (informativo) | vivo | falla a salvo: sin clave, el cobro responde 400 en `readCheckout` |

- MU-24 y MU-25 no forman parte de las siete. MU-24 es un hueco pequeño de CA-10 (atrás tras «Volver a productos» y confirmar); no se propone prueba sin decisión del usuario.

**(6) CA-21**

`git diff main` y `git status` siguen vacíos en `landing-pages/src`, `landing-pages/public`, `api/` y `packages/`.

**Documentación**

`README.md` y `arquitectura.md` describen la clave que nace en el paso 1 y que el botón atrás, también al reenviar, no duplica la venta. Coincide con lo observado.

**Criterios de aceptación (ronda 2)**

| Criterio | Resultado |
| --- | --- |
| CA-10 | PASS (DEF-005 corregido) |
| CA-20 | PASS (DEF-006 corregido) |
| CA-11, CA-17, CA-18, CA-19 | PASS (ronda 1; el delta no los toca y la regresión pasa) |
| CA-21 | PASS |

**Defectos**

- DEF-005, DEF-006 y DEF-007: corregidos y verificados.
- Sin defectos nuevos.

**Observación (fuera del alcance, no bloquea)**

`submit-guard.js` no reactiva el botón cuando el navegador restaura una página desde su caché de navegación (atrás). Tras volver al paso 1, «Revisar y cobrar» queda deshabilitado hasta recargar. Afecta a todos los formularios del admin desde REQ-F-039 y no duplica nada. Se podría abrir un ajuste aparte (por ejemplo, restablecer el estado en `pageshow`).

**No repetido en esta ronda, y por qué**

- Las pruebas de la ronda 1 de lo que el delta no toca: CA-11, CA-17, permisos, formularios del paso 1, N-1 a N-13 y R-4. Están cubiertas por la regresión completa y por las nuevas pruebas permanentes.
- Las mutaciones MU-1, MU-4, MU-7, MU-9, MU-11 a MU-15 y MU-17 a MU-22: el delta no cambia ese código.

**Limpieza comprobada**

- Sondas `qa-*`: 0 en `git status`.
- Bases `restaurante_test*`: 0 en `information_schema`.
- Sin procesos de Vitest, servidores ni Chrome sin interfaz. El único proceso «Google» en escucha es Google Drive, que no es de esta ronda.
- `git worktree list`: solo el principal.
- Borrados la copia de mutación, los scripts, axe-core, los perfiles de Chrome y las capturas y evidencias de las rondas 1 y 2.
- `/private/tmp/claude-501/s/272227893274/scratchpad/stitch-pos` no es del QA y no se tocó.

**Resultado final de la ronda 2:** QA_APPROVED.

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

### Implementación T2, PR 2 (2026-12-09, senior-fullstack)

Rama `feature/REQ-F-056-ventas-api-gestion` desde `main` (`de76d5b`). Implementados la API de ventas, el rol Cajero en el admin y las pantallas de gestión (lista, detalle, anulación, pendientes y enlaces), con sus pruebas, la medición R-4 y la documentación. Añadida la sección «Implementation Result — PR 2». Estado: `NEEDS_IMPLEMENTATION_APPROVAL`. Sin commit ni PR.

### QA Q1, PR 2 (2026-12-09, senior-qa)

Implementación del PR 2 aprobada por el usuario ("Aprobar e ir a QA"). Añadida la sección «QA Action Plan — PR 2» (API de ventas, rol Cajero y pantallas de gestión). No se ejecutaron pruebas, sondas ni mutaciones. Estado: `NEEDS_QA_PLAN_APPROVAL`, con las autorizaciones A-1 a A-8 pendientes del usuario.

### QA Q2, PR 2, ronda 1 (2026-12-09, senior-qa)

QA Action Plan aprobado por el usuario ("Aprobar plan"; A-1 a A-8 autorizadas). Ejecutada la validación y añadida la sección «QA Report — PR 2»: CA-18, CA-19, CA-5, CA-16, CA-17 (API), CA-10 (API) y CA-21 en PASS; DEF-004 (MINOR); 4 mutantes vivos (huecos de cobertura RQ-1 y RQ-2). El navegador no se pudo usar porque seguía habiendo dos Chrome conectados. Estado: `NEEDS_USER_DECISION`. Sondas, bases, worktree, copia de mutación y axe-core eliminados.

### Corrección tras el QA del PR 2, ronda 1 (2026-12-09, senior-fullstack)

DEF-004 corregido (vuelta a `/ventas` tras el acceso) y añadidas las pruebas que pidió el QA, todas en archivos existentes y verificadas por mutación. Typecheck, lint y `npm test` en 0. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`. Sin commit.

### QA Q2, PR 2, ronda 2 (2026-12-09, senior-qa)

Revalidación del delta: corrección de DEF-004 y pruebas de RQ-1 y RQ-2. Typecheck, lint, build:css y `npm test` en 0 (inventory-manager, 344 pruebas). DEF-004 corregido sin abrir redirecciones a otros sitios. Los 4 mutantes vivos y el de DEF-004 quedan detectados. El navegador sigue bloqueado por los dos Chrome: esa parte queda como revisión manual. Resultado: `QA_APPROVED`. Limpieza comprobada.

### T4, PR 2: commit y Pull Request en borrador (2026-12-09, senior-fullstack)

Commit del PR 2 en `feature/REQ-F-056-ventas-api-gestion` y Pull Request en borrador hacia `main`; el CI y el paso a «listo» los gestiona la sesión principal. Estado: `QA_APPROVED`.

### Implementación T2, PR 3 (2026-12-09, senior-fullstack)

Rama `feature/REQ-F-056-ventas-pos` desde `main` (`ad80d12`). Implementados el punto de venta en tres pasos sin JavaScript, según el diseño de Stitch aprobado y sus cinco ajustes: errores, idempotencia, captura diferida del Gerente y JS de mejora. También la medición de R-4 (dentro del objetivo), la documentación y la lista de revisión manual. Añadida la sección «Implementation Result — PR 3». Estado: `NEEDS_IMPLEMENTATION_APPROVAL`. Sin commit ni PR.

### QA Q1, PR 3 (2026-12-09, senior-qa)

Implementación del PR 3 y fila por variante aprobadas por el usuario. Añadida la sección «QA Action Plan — PR 3» (punto de venta en tres pasos, CA-10, CA-11, CA-17, CA-20 y CA-21, permisos, CSRF, formularios cerrados, privacidad, mutaciones MU-1 a MU-22, R-4, accesibilidad y navegador), con los riesgos RQ-1 a RQ-6. No se ejecutaron pruebas, sondas ni mutaciones. Estado: `NEEDS_QA_PLAN_APPROVAL`, con las autorizaciones A-1 a A-8 pendientes del usuario.

### QA Q2, PR 3, ronda 1 (2026-12-09, senior-qa)

QA Action Plan aprobado ("Aprobar plan"; A-1 a A-7 autorizadas y A-8 no). Ejecutada la validación y añadida la sección «QA Report — PR 3». build:css, typecheck, lint y `npm test` en 0. CA-11, CA-17, CA-20 (con DEF-006 MINOR), CA-21, CA-18 y CA-19 en PASS. CA-10 queda bloqueado por DEF-005: atrás, reenviar el formulario y confirmar duplica la venta. Claude in Chrome no se usó (dos Chrome conectados) y se usó Chrome sin interfaz. Mutación: 9/22 muertos por las pruebas permanentes. Limpieza comprobada. Estado: `NEEDS_USER_DECISION`.

### Corrección DEF-005 a DEF-007, PR 3 (2026-12-09, senior-fullstack)

Decisiones del usuario: DEF-005 «Corregir ahora (Recomendado)»; DEF-006 y DEF-007 «Corregir ambos (Recomendado)»; pruebas «Las siete (Recomendado)». La clave del envío nace en el paso 1 y viaja oculta hasta el cobro (atrás y reenviar ya no duplica); foco visible en las cantidades; ayuda del negocio corregida (sin JS no es viable cambiar la lista con HTML nativo). Siete pruebas funcionales en `admin-sales-e2e.test.ts`, cada una muerta por su mutación. build:css, typecheck, lint y `npm test` en 0. Limpieza comprobada. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.

### QA Q2, PR 3, ronda 2 (2026-12-09, senior-qa)

Revalidación del delta (corrección de DEF-005, DEF-006 y DEF-007, y las siete pruebas permanentes). Cuatro resultados:

- CA-10 en Chrome sin interfaz: atrás, reenviar y confirmar lleva al mismo detalle y deja una sola venta; con otro contenido, 409.
- El foco de las cantidades es igual al del admin, y la ayuda del negocio es verdadera.
- La clave es por usuario.
- Los 7 mutantes y el de DEF-005 mueren con las pruebas permanentes. Las órdenes de regresión terminan en 0 y CA-21 sigue igual.

Limpieza comprobada. Estado: `QA_APPROVED`.

### T4, PR 3 (el último de REQ-F-056): commit y Pull Request en borrador (2026-12-09, senior-fullstack)

`npm run typecheck` y `npm run lint` en 0 antes del commit. Commit del PR 3 en `feature/REQ-F-056-ventas-pos` y Pull Request en borrador hacia `main` (cierre de REQ-F-056). Registrado como seguimiento fuera de alcance el ajuste de `submit-guard.js` en `pageshow`. El CI, el paso a «listo» y el registro de `READY_FOR_MERGE` con el CI en verde quedan para la sesión principal. Estado: `QA_APPROVED`.

### T5: cierre (2026-12-10, senior-fullstack)

El usuario confirmó el merge del PR 3 y su revisión manual del punto de venta: «Mergeado y testeado». REQ-F-056 se entregó en tres PR hacia `main`:

- PR 1 #225 (dominio y persistencia), merge `de76d5b`, 2026-12-09.
- PR 2 #226 (API, rol Cajero y pantallas de gestión), merge `ad80d12`, 2026-12-09.
- PR 3 #227 (punto de venta y cierre; sin migración), merge `a645ec9`, 2026-12-10.

El CI y el despliegue de `main` tras el merge del PR 3 terminaron en `success`. El ticket pasa de `in-progress/` a `done/` con estado `DONE`. Se actualiza la fila de E2 en [REQ-F-049](REQ-F-049-epica-inventario-catalogo-articulos.md): T1 hecha y T2 (caja y corte Zeta) como siguiente. Los seguimientos fuera de alcance quedan en «Seguimientos tras el cierre», sin ticket nuevo.
