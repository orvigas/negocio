# REQ-F-057 — Ventas T2: caja, corte X y corte Z ciego, propinas y vales

## Estado

DONE (2026-12-10). Los tres PR están mergeados en `main` y desplegados:
- **PR 1** (dominio y persistencia): #229, merge `df16199`.
- **PR 2** (API y gestión de la caja): #230, merge `356622f`.
- **PR 3** (pantallas de la caja, caja obligatoria, cobro con propina y vales, documentación): #231, merge `1b609dc`. El despliegue terminó en `success`.

Las ramas de los tres PR están borradas. Seguimientos abiertos en «Seguimientos abiertos». Lo siguiente en E2 es Mesas ([REQ-F-058](../in-progress/REQ-F-058-ventas-mesas-cuentas-comensal.md), `APPROVED`).

## Seguimientos abiertos

- **Tras desplegar, no se vende hasta abrir la caja.** Un Cajero, un Gerente o un Administrador abre la caja en «Caja» (conteo del fondo) antes del primer cobro del turno. Solo la captura con otra fecha de quien gestiona queda exenta y va a «Fuera de corte». Detalle en `restaurante/docs/despliegue.md`, sección «Caja y corte ciego (REQ-F-057) y su vuelta atrás».
- **Revisión visual manual del usuario.** El usuario la asumió («Revisión manual mía (Recomendado)») y no se hizo en un navegador durante el QA. No consta que la haya confirmado, así que queda a su cargo. La lista de qué mirar está en «QA Report — PR 3» → «Ronda 2» → «Pendientes de revisión manual del usuario» y en la descripción del PR #231: pantallas a 360, 768 y 1440 px, teclado, foco, contraste, impresión del Z y JS opcional, comparadas con las capturas de Stitch.
- **Mutantes M3 y M7 sin prueba, por decisión del usuario:**
  - M3 es el texto «Abre la caja para cobrar.»; el e2e ya comprueba el enlace;
  - M7 es un movimiento en carrera con el Z, candidato a una prueba con MySQL si el usuario lo pide.
- **`cashRequired` se conserva como opción, por decisión del usuario.** Es una desviación de DT-T2-18: apagada por defecto en el dominio y encendida en la `api`.

Anterior: READY_FOR_MERGE (PR 3, 2026-12-10). Pull Request del PR 3: https://github.com/orvigas/negocio/pull/231 (commit `ff9a163`, hacia `main`). Se abrió como borrador y se marca listo tras este commit. Se puede mergear cuando su CI completo (calidad, docker, auditoria y pruebas) esté en `pass`, y después de la revisión manual del usuario (descripción del PR). No incluye `prompt.md`, `.github/hooks/` ni `restaurante/inventory-manager/PRODUCT.md`. `cashRequired` se conserva, por decisión del usuario. M3 y M7 quedan sin prueba, por decisión del usuario.

Anterior: QA_APPROVED (PR 3, ronda 2, 2026-12-10). DEF-006 está corregido y verificado, sin defectos abiertos. La regresión completa está en verde. La revisión visual (Stitch UI-1 a UI-8, 360/768/1440 px, teclado, foco, contraste e impresión del Z) queda como revisión manual del usuario, por su decisión («Revisión manual mía (Recomendado)»). La lista está en «QA Report — PR 3» → «Ronda 2». El commit no debe incluir `prompt.md`, `.github/hooks/` ni `restaurante/inventory-manager/PRODUCT.md`.

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 3, correcciones del QA, 2026-12-10). DEF-006 corregido: un importe inválido ya no se lee como $0. En «Corte Z» y en «Entradas y retiros» devuelve 422 junto a su campo, conserva lo escrito, no guarda nada y no consume la clave. Prueba funcional añadida al e2e, que mata al mutante. Ver «Implementation Result» → «PR 3» → «Correcciones del QA del PR 3».

Anterior: QA_REJECTED (PR 3, ronda 1, 2026-12-10). DEF-006 (CRITICAL): en «Corte Z», un importe contado inválido (p. ej. `1,000.00`) se guarda como $0 y el Z inmutable queda con un faltante falso. Los demás criterios aplicables pasan por HTTP. La revisión visual está pendiente: hay dos Chrome conectados. Ver «QA Report — PR 3».

Anterior: NEEDS_QA_PLAN_APPROVAL (PR 3, 2026-12-10). El usuario aprobó la implementación del PR 3 («Aprobar e ir a QA (Recomendado)») y la desviación de DT-T2-18: `cashRequired` se conserva («Conservarla (Recomendado)»). El QA Action Plan del PR 3 está escrito y pide 8 autorizaciones por separado (A-1 a A-8). Ver «QA Action Plan — PR 3».

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 3, 2026-12-10). El PR 2 está mergeado en `main` (#230, `356622f`). El PR 3 está implementado en `feature/REQ-F-057-ventas-caja-pantallas`, sin commit. Incluye: la operación de la caja en el admin (abrir, entradas y retiros, Z ciego y su resultado); la caja obligatoria para vender (PT-2); el cobro con propina y vales (cierra DEF-004); la medición R-T2-2; la documentación; y la lista de revisión manual. Hay una desviación: `cashRequired` se conserva como opción. Ver «Implementation Result» → «PR 3».

Anterior: QA_APPROVED (PR 2, 2026-12-10). Pull Request del PR 2: https://github.com/orvigas/negocio/pull/230 (commit `2264ee1`, hacia `main`). Pasa a `READY_FOR_MERGE` cuando su CI (calidad, docker, auditoria y pruebas) esté en `pass`; ese estado se registra en el cierre. No trae migración nueva ni activa la obligación de caja abierta (PR 3). Todos los criterios del PR 2 están en PASS, con evidencia de las rondas 1 y 2. DEF-005 está corregido y no hay defectos abiertos. La regresión completa está en verde. La revisión visual en el navegador (desbordamiento a 360, 768 y 1440 px, teclado y foco, y contraste) queda como revisión manual del usuario antes del merge. Decisión del usuario: «Revisión manual mía (Recomendado)». La lista de qué mirar está en «QA Report — PR 2» → «Ronda 2». El commit no debe incluir `prompt.md`, `.github/hooks/` ni `restaurante/inventory-manager/PRODUCT.md`.

Anterior: NEEDS_USER_DECISION (QA del PR 2, ronda 2, 2026-12-10). Se revalidó el delta: DEF-005 está corregido (axe, 0 violaciones), MU-6 y MU-8 mueren, y la regresión completa está en verde. Los criterios de aceptación siguen en PASS y no hay defectos abiertos. La validación visual en Chrome sigue bloqueada: `tabs_context_mcp` sigue viendo dos navegadores conectados («Browser 1» y «Browser 2»). Ver «QA Report — PR 2» → «Ronda 2». Correcciones aprobadas por el usuario: «Aprobar y volver a QA (Recomendado)».

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 2, correcciones del QA, 2026-12-10). Decisiones del usuario: DEF-005 «Corregir ahora (Recomendado)»; pruebas «MU-6 y MU-8 (Recomendado)»; navegador «Cierro un Chrome y QA la hace (Recomendado)». DEF-005 corregido y pruebas de MU-6 y MU-8 añadidas en archivos existentes, cada una verificada contra su mutante. MU-12 queda sin prueba. Ver «Implementation Result» → «PR 2» → «Correcciones del QA del PR 2».

Anterior: NEEDS_USER_DECISION (QA del PR 2, ronda 1, 2026-12-10). Toda la validación automatizada y por HTTP pasó: CA-T2-5, CA-T2-8 (API), CA-T2-9, CA-T2-12, CA-T2-15, PT-7 y PT-8 en PASS, sin fugas hacia el Cajero y sin defectos BLOCKER, CRITICAL ni MAJOR. La parte visual en navegador (responsive a 360, 768 y 1440 px, foco con teclado y contraste) quedó bloqueada: siguen conectados dos Chrome. Un defecto TRIVIAL (DEF-005) y tres mutantes vivos esperan decisión. Ver «QA Report — PR 2». Plan aprobado: «Aprobar plan»; A-1 a A-3 «Autorizar las tres (Recomendado)»; A-4 y A-5 «Autorizar ambas (Recomendado)»; A-6 a A-8 «Autorizar las tres (Recomendado)».

Anterior: NEEDS_QA_PLAN_APPROVAL (PR 2, 2026-12-10). El usuario aprobó la implementación del PR 2 («Aprobar e ir a QA») y aceptó el 404 del detalle de corte para un id inexistente. QA Action Plan del PR 2 escrito; pide 8 autorizaciones por separado (A-1 a A-8). Ver «QA Action Plan — PR 2».

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 2, 2026-12-10). PR 1 mergeado en `main` (#229, `df16199`). El usuario aprobó el plan («Aprobar plan e implementar») y el diseño de las pantallas de caja con los 6 ajustes («Aprobar con los 6 ajustes (Recomendado)», para el PR 3; nada se guardó en `_stich_source_/`). PR 2 implementado en `feature/REQ-F-057-ventas-caja-api`, sin commit: permisos, rutas y contratos de la caja con la privacidad del corte ciego, nombres de las formas de pago en las respuestas, gestión en el admin y campos de pago del punto de venta desde el catálogo. `cashRequired` sigue en `false` (PT-2). Ver «Implementation Result» → «PR 2».

Anterior: QA_APPROVED (PR 1, ronda 2 del QA, 2026-12-10). Pull Request del PR 1: https://github.com/orvigas/negocio/pull/229 (commit `c75b2b8`, hacia `main`). Pasa a `READY_FOR_MERGE` cuando su CI (calidad, docker, auditoria y pruebas) esté en `pass`; ese estado se registra en el cierre. DEF-001, DEF-002, DEF-003 y O-2 se revalidaron con evidencia; ver «QA Report — PR 1» → «Ronda 2». Las correcciones las aprobó el usuario: «Aprobar y volver a QA (Recomendado)». Pendientes para el PR 3, por decisión del usuario: DEF-004 (sugerencia de propina, PC-5) y la nota de vuelta atrás de `despliegue.md` (O-6). El commit no debe incluir `prompt.md` ni `.github/hooks/`.

Anterior: NEEDS_IMPLEMENTATION_APPROVAL (PR 1, correcciones del QA, ronda 1). Se corrigieron DEF-001, DEF-002, DEF-003 y O-2, y se añadieron las pruebas mínimas de los mutantes vivos. DEF-004 y la nota de vuelta atrás de `despliegue.md` quedan para el PR 3. Decisiones del usuario: DEF-001 «Corregir ahora (Recomendado)»; O-2 «Cada venta una sola vez (Recomendado)»; «DEF-002 y DEF-003 ahora, DEF-004 en PR 3 (Recomendado)»; «Pruebas mínimas ahora; la nota en el PR 3 (Recomendado)». Ver «Implementation Result» → «Correcciones del QA del PR 1».

Anterior: NEEDS_USER_DECISION (QA del PR 1, ronda 1). Un defecto MAJOR (DEF-001: un doble envío simultáneo del Z con la misma clave devuelve «ya cortado» en lugar del mismo Z) y tres MINOR o TRIVIAL esperan la decisión del usuario; ver «QA Report — PR 1». QA Action Plan aprobado por el usuario: «Aprobar plan». Autorizaciones concedidas: A-1 a A-3 («Autorizar las tres (Recomendado)»), A-4 («Autorizar (Recomendado)»), A-5 y A-6 («Autorizar ambas (Recomendado)»).

Anterior: NEEDS_QA_PLAN_APPROVAL. Implementación del PR 1 aprobada por el usuario el 2026-12-10: «Aprobar e ir a QA».

Anterior: NEEDS_IMPLEMENTATION_APPROVAL. Technical Action Plan aprobado por el usuario el 2026-12-10: «Aprobar plan e implementar» (acepta PT-1 a PT-8 con sus recomendaciones).

## Aprobación

Aprobado por el usuario (versión 1, fecha 2026-12-10): «Aprobar v1 tal cual». La aprobación incluye las decisiones D-T2-1 a D-T2-9, los pendientes PC-1 a PC-12 (confirmados al aprobar la v1), la partición en tres PR a `main`, el diseño en Stitch antes del PR 3 y el orden de E2 T2 → Mesas (REQ-F-058) → T3.

## Épica

E2 — Ventas, segundo ticket. T1 es [REQ-F-056](../done/REQ-F-056-ventas-pos-descuento-receta.md) (`DONE`). La épica queda en este orden:

| Ticket | Contenido |
| --- | --- |
| T1 — REQ-F-056 (`DONE`) | Punto de venta mínimo con descuento de insumos por receta, rol Cajero y anulación total |
| **T2 — REQ-F-057 (este)** | Caja: fondo, movimientos, propinas, vales y cortes X y Z ciego |
| Mesas — [REQ-F-058](../in-progress/REQ-F-058-ventas-mesas-cuentas-comensal.md) (`APPROVED`) | Mesas configurables, cuentas abiertas y cuenta dividida por comensal |
| T3 | Modificadores, cortesías, cancelación parcial o por línea y PIN de supervisor |
| T4 | Reportes de ventas |
| T5 | Pedidos del bot |
| T6 (diferido) | Apps de reparto y sus comisiones |

Los PR van directo a `main` (DA-2 de REQ-F-056).

## Decisiones

| # | Decisión | Origen |
| --- | --- | --- |
| D-T2-1 | Una sola caja física del local y una sola sesión abierta a la vez. Venden en ella todos los cajeros. El Z se desglosa por negocio y por cajero. | Usuario: «Una caja del local (Recomendado)» |
| D-T2-2 | No se vende con la caja cerrada. El punto de venta pide «Abre la caja». La única excepción es la captura diferida del Gerente o el Administrador (DA-6 de REQ-F-056). | Usuario: «No (Recomendado)» |
| D-T2-3 | Corte ciego: el Cajero cuenta sin ver lo esperado. Al confirmar ve la diferencia por forma de pago y ya no puede recontar. El corte X solo lo sacan el Gerente y el Administrador. En la lista del día el Cajero no ve totales por forma de pago; se acepta que vea el pago de cada venta. | Usuario: «Cajero ciego, X solo gerente (Recomendado)» |
| D-T2-4 | El Administrador o el Gerente configuran un fondo sugerido para el local. Al abrir, el fondo se cuenta por denominación. Si no coincide con el sugerido, se abre igual con una nota obligatoria. | Usuario: «Fondo sugerido configurable (Recomendado)» |
| D-T2-5 | Qué se cuenta en el corte: el efectivo, por denominación; la tarjeta, con el total del cierre de la terminal; los vales, con el total recibido. La transferencia no se cuenta. Cada forma de pago lleva su modo de conteo: denominaciones, importe o sin conteo. | Usuario: «Efectivo por denominación (Recomendado)» |
| D-T2-6 | La propina se registra al cobrar, aparte del total. Se sugiere 10, 15 o 20 %, o un monto libre, y se indica con qué forma de pago se deja. No toca el inventario ni el importe de la venta. Sale separada en el corte. El reparto al personal queda fuera, pero existe un retiro «Pago de propinas». | Usuario: «Se registran al cobrar (Recomendado)» |
| D-T2-7 | Los vales son vales de despensa de terceros: una forma de pago del catálogo que se cuenta por importe. El catálogo lo gestionan el Administrador y el Gerente: alta, renombre y desactivación, nunca borrado. Efectivo no se puede desactivar. | Usuario: «Vales de despensa de terceros (Recomendado)» |
| D-T2-8 | Mesas va en un ticket propio, REQ-F-058, entre T2 y T3. Cada comensal se cobra como una venta propia, con su folio, sus pagos y su propina. | Usuario: «Ticket propio entre T2 y T3 (Recomendado)» |
| D-T2-9 | El Z es inmutable. Lo que pasa después del corte aparece en su anexo «Ajustes posteriores al corte», con el esperado recalculado al lado. Ningún Z se reabre. | Usuario: «El Z es inmutable (Recomendado)» |
| PC-1 | Denominaciones MXN: billetes de 1000, 500, 200, 100, 50 y 20; monedas de 20, 10, 5, 2, 1 y 0.50. Además, un renglón «Otras monedas» que se captura por importe. | Confirmado al aprobar la v1 |
| PC-2 | Tope de 9 999 piezas por denominación en un conteo. | Confirmado al aprobar la v1 |
| PC-3 | Una sesión que cruza la medianoche conserva la fecha del negocio de su apertura. | Confirmado al aprobar la v1 |
| PC-4 | Sesión olvidada: si sigue abierta desde una fecha del negocio anterior, se muestra el aviso «Caja abierta desde <fecha>: haz el corte», pero se sigue vendiendo. | Confirmado al aprobar la v1 |
| PC-5 | La propina sugerida se calcula sobre el total de la venta y se redondea al centavo, mitad hacia arriba. | Confirmado al aprobar la v1 |
| PC-6 | Una propina mayor que el total de la venta se permite, con un aviso que hay que confirmar. | Confirmado al aprobar la v1 |
| PC-7 | Pagos por venta: como máximo uno por forma de pago activa, de 1 hasta el número de formas activas. Sustituye el tope fijo de 3 de DT-12 de REQ-F-056. | Confirmado al aprobar la v1 |
| PC-8 | Captura diferida: si su hora cae en la sesión abierta, entra en esa sesión; si cae en un Z cerrado, va al anexo de ese Z; si no cae en ninguna sesión, queda como «Fuera de corte» y aparece en una lista para el Gerente y el Administrador. | Confirmado al aprobar la v1 |
| PC-9 | Una venta que llega mientras se confirma el Z se rechaza con el mensaje «La caja se cerró: abre la caja y vuelve a cobrar». La venta no se pierde: el reintento con la misma clave crea una sola venta, ya en la sesión nueva. | Confirmado al aprobar la v1 |
| PC-10 | Tipos de movimiento de efectivo: Entrada, Retiro y Pago de propinas, todos con motivo libre obligatorio. | Confirmado al aprobar la v1 |
| PC-11 | Una venta anulada mientras su sesión sigue abierta deja de contar en el esperado. El Z muestra cuántas ventas anuladas hubo y por qué importe. | Confirmado al aprobar la v1 |
| PC-12 | Una forma de pago desactivada con la sesión abierta deja de ofrecerse en el punto de venta, pero aparece en el Z si ya tenía cobros. | Confirmado al aprobar la v1 |

Siguen vigentes las decisiones de T1 (REQ-F-056):

- PR directos a `main` (DA-2).
- Folio global sin huecos (DT-1).
- Idempotencia (DT-3).
- Precios congelados (RN-1).
- El Cajero no ve costos (P-3).
- MySQL con Prisma.
- Admin SSR que funciona sin JavaScript (RF-11).

## Objetivo

Que el dinero de cada jornada cuadre. Para eso:

- se abre la caja del local con un fondo contado;
- se registran las entradas y los retiros de efectivo;
- se cobra con propina y con vales;
- el Gerente y el Administrador pueden sacar cortes X parciales;
- se cierra con un corte Z ciego, contando el efectivo por denominación, y el sistema revela el sobrante o faltante por forma de pago.

## Contexto verificado en el repositorio

- **H-1.** Las formas de pago son hoy una lista cerrada en el código: `PAYMENT_METHODS = ['efectivo','tarjeta','transferencia']` en `restaurante/packages/core/sales/sale-schema.ts`. En la base, `sale_payment.method` es `VARCHAR(16)`, no un ENUM.
- **H-2.** `SALE_MAX_PAYMENTS = PAYMENT_METHODS.length`, es decir, 3, y lo usa DT-12 de REQ-F-056. PC-7 lo redefine.
- **H-3.** La venta nace ya cobrada: `create` escribe la venta, sus pagos y el documento del Kardex en una sola transacción, con el folio como último candado (DT-1 y DT-2). No existen sesión de caja, propina, cuenta abierta ni mesa.
- **H-4.** El Cajero ve las ventas del día con su detalle, y el detalle incluye los pagos (RF-7 de REQ-F-056). De ahí viene R-T2-1.
- **H-5.** Lo que dijo el usuario en REQ-F-050: «el fondo de caja es configurable y diario se tiene que definir».

## Alcance

- Catálogo de formas de pago, con migración de los pagos de T1.
- Fondo sugerido.
- Sesión de caja: apertura con conteo.
- Entradas, retiros y pagos de propinas.
- Cada venta queda asociada a su sesión.
- Propina en el cobro.
- Vales.
- Corte X.
- Corte Z ciego.
- Historial de cortes y su anexo de ajustes posteriores.
- Lista «Fuera de corte».
- Permisos.
- Pantallas.

## Fuera de alcance

- Mesas, cuentas abiertas y división de la cuenta (REQ-F-058).
- PIN de supervisor, descuentos, cortesías y cancelación por línea (T3).
- Reportes de ventas (T4).
- Integración con terminales de cobro (Clip, Mercado Pago, etc.).
- CFDI.
- Cajón sin venta.
- Impresión de tickets o del corte.
- Reparto de propinas entre el personal.
- Enlazar los pagos a proveedores con compras del Kardex.
- Modo sin conexión.
- Varias cajas simultáneas.

## Requisitos

**RF-T2-1. Catálogo de formas de pago** (D-T2-5, D-T2-7, PC-12)

- Cada forma tiene:
  - un nombre único, sin distinguir mayúsculas, de hasta 40 caracteres;
  - un modo de conteo: denominaciones, importe o sin conteo;
  - un estado: activa o inactiva.
- El catálogo viene con cuatro formas:
  - Efectivo: por denominaciones. No se puede desactivar ni cambiar de modo, y es la única con ese modo.
  - Tarjeta: por importe.
  - Transferencia: sin conteo.
  - Vales: por importe.
- Las ventas de T1 conservan su forma de pago.
- Ninguna forma se borra. Una forma inactiva no se ofrece en el punto de venta, pero se sigue viendo en los historiales.
- Cada cambio queda registrado: quién, cuándo, y el valor anterior y el nuevo.

**RF-T2-2. Fondo sugerido** (D-T2-4)

- Un importe en centavos, mayor o igual que 0.
- Lo editan el Administrador y el Gerente, y cada cambio queda en el historial.

**RF-T2-3. Apertura** (D-T2-1, D-T2-4, PC-1, PC-2, PC-3)

- Solo puede haber una sesión abierta.
- El fondo se cuenta por denominación.
- Si el fondo contado difiere del sugerido, la nota es obligatoria (hasta 400 caracteres).
- La sesión guarda quién la abrió, cuándo y su fecha del negocio de apertura.
- La apertura es idempotente.

**RF-T2-4. Venta y sesión** (D-T2-2, PC-8, PC-9)

- Toda venta confirmada pertenece a exactamente una sesión. La única excepción es la captura diferida que queda «Fuera de corte».
- Con la caja cerrada, el Cajero no puede confirmar una venta.

**RF-T2-5. Movimientos de efectivo** (PC-10)

- Cada movimiento lleva tipo, importe mayor que 0, motivo, autor y hora.
- Son idempotentes y no se pueden modificar.

**RF-T2-6. Propina** (D-T2-6, PC-5, PC-6)

- Es opcional y mayor o igual que 0.
- Se asigna a una de las formas de pago de la venta.
- Se guarda aparte del total de la venta.
- La suma de los pagos debe ser igual al total más la propina, al centavo.

**RF-T2-7. Pagos** (PC-7)

- Una venta lleva como máximo un pago por forma de pago activa.

**RF-T2-8. Corte X** (D-T2-3)

- Solo lo sacan el Gerente y el Administrador.
- Es una lectura de la sesión abierta y no la cierra.
- Muestra:
  - ventas por forma de pago y por negocio;
  - propinas por forma de pago;
  - movimientos;
  - esperado por forma de pago;
  - número de ventas y de ventas anuladas.

**RF-T2-9. Corte Z ciego** (D-T2-3, D-T2-5, PC-11)

- Lo pueden hacer el Cajero, el Gerente y el Administrador.
- Se captura el conteo de cada forma de pago según su modo. Lo esperado no aparece ni en la pantalla ni en la respuesta de la API.
- Al confirmar, la sesión se cierra y se guardan, por cada forma, el contado, el esperado y la diferencia (sobrante o faltante). Quien confirma ve la diferencia.
- Esperado en efectivo = fondo + ventas en efectivo + propinas en efectivo + entradas − retiros − pagos de propinas.
- Esperado en las demás formas = ventas + propinas en esa forma.
- Las ventas anuladas no cuentan en el esperado.
- El Z es idempotente, no se recuenta y no se reabre.

**RF-T2-10. Historial de cortes** (D-T2-1, D-T2-9, PC-8)

- Solo lo ven el Gerente y el Administrador.
- Lista de los Z con su detalle:
  - denominaciones contadas;
  - movimientos;
  - desglose por negocio y por cajero;
  - anexo de ajustes posteriores, con el esperado recalculado.
- El Z no muestra costos.
- También está la lista «Fuera de corte».

**RF-T2-11. Privacidad del corte ciego** (D-T2-3)

- La lista de ventas del día del Cajero no muestra totales por forma de pago.

**RF-T2-12. Permisos**

- Cajero: abrir la caja, registrar movimientos, hacer el Z ciego y ver la diferencia de su Z.
- Gerente y Administrador: todo lo anterior, más el corte X, el historial, la lista «Fuera de corte», el catálogo y el fondo sugerido.
- Editor y Cocina/Producción: sin acceso.

**RF-T2-13. Interfaz**

- Móvil primero.
- Se puede usar solo con teclado y sin JavaScript.
- Los errores son accesibles y no dependen solo del color.
- Se diseñan con Stitch, y el usuario las aprueba antes de implementarlas (`.claude/rules/stitch-diseno.md`):
  - apertura;
  - Z ciego;
  - resultado del Z;
  - cobro con propina y vales.
- El resto de pantallas reutiliza los patrones del admin.

## Historias de usuario

- **HU-T2-1.** Como cajero, quiero abrir la caja contando el fondo, para empezar la jornada con un saldo conocido.
- **HU-T2-2.** Como cajero, quiero hacer el corte contando sin ver lo esperado, para que el cuadre sea honesto.
- **HU-T2-3.** Como gerente, quiero ver un corte X y el historial de los Z con sus diferencias, para detectar faltantes.
- **HU-T2-4.** Como cajero, quiero registrar la propina y los cobros con vales, para que el corte refleje todo lo recibido.

## Reglas de negocio

- **RN-T2-1.** Una sola sesión abierta a la vez.
- **RN-T2-2.** Una venta pertenece a una sola sesión, salvo la que queda «Fuera de corte».
- **RN-T2-3.** La propina no es venta: no entra en el total, en el costo, en el inventario ni en el mix.
- **RN-T2-4.** El Z es inmutable. Lo posterior va a su anexo.
- **RN-T2-5.** Las formas de pago no se borran y Efectivo no se desactiva.
- **RN-T2-6.** Los importes van en centavos enteros y las fechas en `BUSINESS_TIMEZONE`.
- **RN-T2-7.** El Cajero nunca recibe lo esperado antes de confirmar su Z.

## Criterios de aceptación

Los datos de los ejemplos son ficticios.

- **CA-T2-1.** Con una sesión abierta, un segundo intento de apertura se rechaza, también si es simultáneo. Queda una sola sesión.
- **CA-T2-2.** Con un fondo sugerido de $1 000, contar $950 sin nota se rechaza. Con nota, la caja se abre y el detalle muestra una diferencia de −$50.
- **CA-T2-3.** Con la caja cerrada, el Cajero no puede confirmar una venta y ve «Abre la caja» con un enlace a la apertura. La API responde 409.
- **CA-T2-4.** En una venta de $260, la propina sugerida del 10 % es $26.00. Pagar Efectivo $200 y Tarjeta $86, con la propina en Tarjeta, registra un total de venta de $260 y una propina de $26. Si los pagos no suman $286, se rechaza indicando la diferencia.
- **CA-T2-5.** Una forma de pago dada de alta aparece en el punto de venta. Al desactivarla deja de aparecer, y los cortes que ya la tenían la siguen mostrando. Intentar desactivar Efectivo se rechaza.
- **CA-T2-6.** Un movimiento sin motivo o con importe ≤ 0 se rechaza. Reenviarlo con la misma clave produce un solo movimiento.
- **CA-T2-7.** Con fondo de $1 000, ventas en efectivo por $3 000, propinas en efectivo por $100, una entrada de $200 y un retiro de $500, el esperado es $3 800. Si se cuentan $3 750, el Z muestra un faltante de $50.
- **CA-T2-8.** Durante el Z ciego, ni la pantalla ni la respuesta de la API para el Cajero incluyen lo esperado. Tras confirmar, ve la diferencia. Un segundo envío con la misma clave devuelve el mismo Z, y un recuento se rechaza.
- **CA-T2-9.** El Cajero recibe 403 y no ve las opciones del corte X, el historial, «Fuera de corte», el catálogo y el fondo. El Editor y Cocina/Producción reciben 403 en todo lo de caja.
- **CA-T2-10.** Una venta concurrente con la confirmación del Z queda en esa sesión o se rechaza (PC-9). Nunca queda en dos sesiones ni en ninguna, y el folio sigue sin huecos.
- **CA-T2-11.** Al anular una venta en efectivo de un Z cerrado, las cifras guardadas del Z no cambian. El anexo muestra la anulación y el esperado recalculado.
- **CA-T2-12.** El desglose del Z por negocio y por cajero suma el total del Z.
- **CA-T2-13.** Una sesión abierta a las 22:00 y cerrada a la 01:30 conserva la fecha del negocio de su apertura (PC-3).
- **CA-T2-14.** Una captura diferida se asigna según PC-8: a la sesión abierta, al anexo de un Z cerrado o a «Fuera de corte».
- **CA-T2-15.** La lista del día del Cajero no muestra totales por forma de pago.
- **CA-T2-16.** Las ventas de T1 conservan su forma de pago tras la migración, y las pruebas existentes pasan.
- **CA-T2-17.** La apertura, un movimiento, un cobro con propina y vales, y el Z se completan solo con teclado, a 360 px y sin JavaScript. Todas las escrituras exigen sesión y CSRF.

## Casos límite

- Sesión olvidada abierta varios días (PC-4).
- Una venta y el Z al mismo tiempo; dos aperturas al mismo tiempo.
- Doble envío, recarga y botón atrás en la apertura, los movimientos y el Z.
- Anulación o captura diferida después de un Z.
- Ventas en lunes.
- Propina mayor que el total (PC-6).
- Topes del conteo (PC-2).
- Forma de pago desactivada con la sesión abierta (PC-12).
- La API no responde.
- Cambio de día a medianoche con la sesión abierta.

## Dependencias

- REQ-F-056: ventas, pagos, idempotencia y anulación.
- REQ-F-040: pantalla de usuarios y roles del admin.
- Diseño en Stitch aprobado por el usuario.

## Riesgos

- **R-T2-1.** El corte ciego no es hermético, porque el Cajero ve el pago de cada venta (H-4). Se aceptó en D-T2-3.
- **R-T2-2.** El candado de la sesión se suma al del folio en hora pico. Hay que medirlo, igual que R-4 de REQ-F-056.
- **R-T2-3.** La migración de los pagos de T1 al catálogo tiene que hacerse sin perder la forma de pago de las ventas ya registradas.
- **R-T2-4.** Hasta T3 no hay PIN: los retiros solo exigen un motivo.

## Action Plan

### Objetivo

Cuadrar el efectivo y las demás formas de pago por sesión de caja.

### Alcance

El de la sección «Alcance».

### Fuera de alcance

El de la sección «Fuera de alcance».

### Cambios requeridos

- Catálogo de formas de pago y su migración.
- Fondo sugerido.
- Sesión, conteos y movimientos.
- Propina en la venta.
- Asociación de la venta a la sesión.
- Cortes X y Z, anexo y «Fuera de corte».
- Permisos.
- Pantallas.
- Documentación: `restaurante/docs/arquitectura.md`, `restaurante/README.md` y `.claude/CLAUDE.md` §8.
- Seguimiento de la épica (ver «Cambio pendiente en REQ-F-049 y REQ-F-056»).

### Reglas de negocio

RN-T2-1 a RN-T2-7.

### UX/UI

RF-T2-13. Se diseña con Stitch antes del PR 3.

### Integraciones

Ninguna externa.

### Casos límite

Los de la sección «Casos límite».

### Criterios de aceptación

CA-T2-1 a CA-T2-17.

### Dependencias

Las de la sección «Dependencias».

### Riesgos

R-T2-1 a R-T2-4.

### Orden recomendado

Todos los PR van a `main` y se abren como borrador hasta que termine el CI (`.claude/rules/git.md`).

1. **Diseño en Stitch**, en paralelo con el PR 1: apertura, Z ciego y su resultado, y el cobro con propina y vales. El usuario lo aprueba antes del PR 3.
2. **PR 1. Dominio y persistencia.**
   - Catálogo y migración de T1.
   - Fondo.
   - Sesión, conteos y movimientos.
   - Propina.
   - Asociación de la venta a la sesión.
   - Cálculo del X y del Z, inmutabilidad y anexo.
   - Pruebas de core y de concurrencia en MySQL.
   - Cubre CA-T2-1, 7, 10, 11, 13, 14 y 16 en core.
3. **PR 2. API, permisos y gestión.**
   - Rutas y contratos.
   - Catálogo y fondo en el admin.
   - Historial y detalle del Z.
   - Corte X.
   - «Fuera de corte».
   - Cubre CA-T2-5, 9, 12 y 15.
4. **PR 3. Pantallas de caja y punto de venta.**
   - Apertura, movimientos y Z ciego.
   - Cobro con propina y vales.
   - «Abre la caja».
   - Medición de R-T2-2.
   - Documentación y lista de revisión manual.
   - Cubre CA-T2-2, 3, 4, 6, 8 y 17.

Orden de E2: T2 (REQ-F-057) → Mesas (REQ-F-058) → T3 (con el PIN de supervisor) → T4 → T5, y T6 diferido.

### Resultado esperado

Cada jornada cierra con un Z ciego inmutable, con sus diferencias por forma de pago y la propina registrada aparte.

## Cambio pendiente en REQ-F-049 y REQ-F-056 (`done/`)

El business-analyst solo escribe en `backlog/`, así que no modificó estos tickets. Igual que hizo REQ-F-056 con REQ-F-049, senior-fullstack aplica este cambio mínimo en el PR 1, sin tocar sus estados:

- **REQ-F-049**, fila E2 de la hoja de ruta y orden: T1 = REQ-F-056 (`DONE`); T2 = REQ-F-057 (`APPROVED`, caja y corte Z ciego); Mesas = REQ-F-058 (por refinar); después T3, T4 y T5, y T6 diferido. En la trazabilidad, «Corte de caja Zeta» pasa a REQ-F-057.
- **REQ-F-056**, tabla de la sección «Épica»: añadir REQ-F-057 a la fila T2 y una fila «Mesas — REQ-F-058 (por refinar)» entre T2 y T3.

## Nota: REQ-F-058 (Mesas), que se refina después de T2

**Refinado y aprobado en [REQ-F-058](../in-progress/REQ-F-058-ventas-mesas-cuentas-comensal.md) (`APPROVED`):** el inventario se descuenta al cobrar, hay cambio y unión de mesas, un tablero con los estados en texto, y las líneas quitadas esperan a T3 para la merma y el PIN de supervisor. Lo de abajo queda como contexto histórico.

Confirmado por el usuario:

- el número de mesas es configurable;
- la mesa es opcional: una orden puede ser de mostrador, para llevar o de mesa;
- se usan mesas todos los días;
- la cuenta se divide por comensal: cada comensal se cobra como una venta propia, con su folio, sus pagos y su propina, dentro de la sesión de caja abierta.

Queda por decidir en su refinamiento:

- si el inventario se descuenta al comandar o al cobrar;
- el cambio de mesa y la unión de mesas;
- si hay mapa o lista de mesas, y sus estados;
- cómo encaja con la cancelación de líneas comandadas de T3.

## Trazabilidad

| Objetivo | Requisito | Historia | Criterios | Diseño/UI | Action Plan |
| --- | --- | --- | --- | --- | --- |
| Apertura | RF-T2-2, RF-T2-3 | HU-T2-1 | CA-T2-1, 2, 13 | Stitch | PR 1 y PR 3 |
| Movimientos | RF-T2-5 | HU-T2-1 | CA-T2-6 | Admin | PR 1 y PR 3 |
| Cobro | RF-T2-1, 4, 6, 7 | HU-T2-4 | CA-T2-3, 4, 5, 10, 14, 16 | Stitch | PR 1, PR 2 y PR 3 |
| Cortes | RF-T2-8, 9, 10, 11 | HU-T2-2, HU-T2-3 | CA-T2-7, 8, 11, 12, 15 | Stitch y admin | PR 1, PR 2 y PR 3 |
| Permisos e interfaz | RF-T2-12, RF-T2-13 | Todas | CA-T2-9, 17 | Stitch y admin | PR 2 y PR 3 |

## Revisión técnica

Revisión de senior-fullstack (2026-12-10) contra el código de `main` (`bd63ba3`), explorado con CodeGraph: `packages/core/sales`, `packages/db` (esquema, migración `20261209173749_ventas`, `prisma-sales-store.ts`, `prisma-inventory-store.ts`), `packages/contracts/sales.ts` y `admin-client.ts`, `api/src/admin/{sales-routes,access,idempotency,responses}.ts`, `packages/core/identity/authorization.ts` e `inventory-manager` (`controllers/sale-pos.ts`, `views/sales-pos.ts`, `views/sales.ts`). NotebookLM no está disponible como herramienta en esta fase: no se consultó. `_stich_source_/` no tiene ninguna pantalla del admin: las cuatro pantallas de RF-T2-13 se diseñan con Stitch, como dice el ticket.

El requisito es viable sin dependencias nuevas y sin cambiar la arquitectura. Los hallazgos que cambian el plan son estos:

- **RT-1. Defecto latente al abrir el catálogo (bloqueante para el PR 1).** `toSale` en `packages/db/src/prisma-sales-store.ts` lee la forma de pago con `oneOf(PAYMENT_METHODS, payment.method, 'efectivo')`: un pago en una forma nueva (p. ej. «Vales») se leería como **Efectivo** y falsearía el esperado del Z. Además, `paymentSchema` de `packages/contracts/sales.ts` es `z.enum(SALE_PAYMENT_METHODS)` y `responses.ts` valida cada respuesta con `safeParse`: una venta con «Vales» respondería 500 (`admin_response_invalid`). El PR 1 cambia las dos cosas a la vez que el catálogo (DT-T2-2).
- **RT-2. Cada merge a `main` despliega a producción** (`publish` y `deploy` de `.github/workflows/ci.yml`). Si el PR 1 exige la caja abierta (D-T2-2), producción deja de vender hasta el PR 3, que trae la pantalla de apertura. Hace falta encenderlo en el PR 3 (DT-T2-18, PT-2).
- **RT-3. Contradicción en la partición:** CA-T2-5 («aparece en el punto de venta») está asignado al PR 2, pero el punto de venta tiene las formas de pago fijas en el código (`SALE_PAYMENT_METHODS` en `controllers/sale-pos.ts` y `views/sales-pos.ts`), y el ticket deja las pantallas para el PR 3. Recomendación en PT-8.
- **RT-4. CA-T2-11 exige una instantánea del Z.** Si el Z se recalculara desde las ventas, anular después una venta (que pasa a `anulada`) cambiaría las cifras del Z. Hay que guardar el Z (por forma, por negocio y cajero, y los contadores), y el anexo como registros explícitos (DT-T2-11).
- **RT-5. «Fuera de corte» y las ventas de T1.** Las ventas existentes y las que se registren antes de encender la caja no tienen sesión. Si «Fuera de corte» fuera «venta sin sesión», la lista se llenaría con todo el histórico. Hace falta distinguirlas (DT-T2-7, PT-1).
- **RT-6. Apertura: ¿ciega o no?** El ticket no dice si el Cajero ve el fondo sugerido al contar. Si no lo ve, solo descubre que la nota es obligatoria cuando se le rechaza la apertura, y ese rechazo ya revela la diferencia (PT-3).
- **RT-7. Propina mayor que el pago de su forma.** RF-T2-6 exige que los pagos sumen total + propina, pero no impide, por ejemplo, una propina de $26 en Tarjeta con un pago en Tarjeta de $10. Eso deja «ventas en Tarjeta» negativas en el X y el Z (PT-4).
- **RT-8. Los retiros no se pueden validar contra el esperado** sin revelárselo al Cajero (RN-T2-7). Un retiro puede dejar el esperado en efectivo negativo. Se acepta, y el Z lo muestra como faltante o sobrante.
- **RT-9. Desbordamiento.** Con el tope de PC-2, el conteo máximo (9 999 piezas de cada denominación) suma unos $19.08 millones (1 908 309 150 centavos), cerca del máximo de `INT` (2 147 483 647). Las sumas guardadas del conteo, del esperado y del Z van en `BIGINT`. Las piezas, en `SMALLINT`.
- **RT-10. Fecha del negocio de la venta y de la sesión.** T1 calcula `sale.business_date` desde `sold_at` (RN-7). Con PC-3, una venta a la 01:00 pertenece a la sesión del día anterior, pero aparece en la lista de ventas del día nuevo. Se mantiene así (la lista es por venta y el corte es por sesión) y se documenta. T4 (reportes) lo tendrá en cuenta.
- **RT-11. PC-9 sin JavaScript.** Si la venta se rechaza porque la caja se cerró, la página tiene que conservar la venta (campos ocultos y la misma `clave`) para que el reintento cree una sola venta. Abrir la caja en la misma pestaña la perdería: la página de rechazo ofrece «Volver a cobrar» y el enlace «Abre la caja» en otra pestaña (DT-T2-9).
- **RT-12. CA-T2-15 ya se cumple en T1:** la lista del día del Cajero muestra el pago de cada venta, pero ningún total por forma. El plan no la cambia; una prueba la protege (CA-T2-15 y R-T2-1).
- **RT-13. Límite del minuto en la captura diferida.** La captura diferida llega con minutos (`AAAA-MM-DDTHH:MM`) y la sesión, con segundos. La regla de PC-8 usa instantes exactos e intervalos semiabiertos (DT-T2-10).

## Technical Action Plan

### Objetivo técnico

Añadir a ventas (`packages/core/sales`) la caja del local:

- catálogo de formas de pago;
- fondo sugerido;
- sesión única con conteo por denominación;
- movimientos;
- propina;
- asignación de cada venta a su sesión;
- cortes X y Z ciego, con el Z inmutable y su anexo.

Todo con una migración aditiva de MySQL y sin tocar el folio sin huecos (DT-1 de REQ-F-056) ni su papel de último candado. Se expone en la API bajo `/api/v1/admin/caja` y en `inventory-manager` (sección «Caja» y cobro del punto de venta), en tres PR a `main`.

### Decisiones técnicas

- **DT-T2-1. Catálogo con clave natural; los pagos de T1 no se migran.**
  - Tabla `payment_method`, con `code VARCHAR(16)` como clave primaria.
  - La migración siembra `efectivo`, `tarjeta`, `transferencia` y `vales` con los nombres visibles y los modos de RF-T2-1.
  - Después añade la llave foránea `sale_payment.method → payment_method.code`.
  - Las filas de T1 ya tienen esos códigos: no se reescribe ningún dato, y R-T2-3 queda resuelto por construcción. La llave foránea, además, impide un código desconocido.
  - El `code` de una forma nueva se genera una vez a partir del nombre (minúsculas ASCII, dígitos y `-`; hasta 16; con sufijo numérico si choca) y nunca cambia. El renombre solo cambia `name`.
  - Unicidad sin distinguir mayúsculas con `name_key` (NFC y minúsculas, `VARCHAR(48)`, único entre todas las formas, porque ninguna se borra). Es el mismo patrón que `usernameKey`. La colación de la base distingue mayúsculas, así que no basta con un índice sobre `name`.
- **DT-T2-2. Formas de pago dinámicas en el código.**
  - `PAYMENT_METHODS`, `PaymentMethod` (que pasa a ser un `string` con el patrón del código) e `isPaymentMethod` dejan de ser una lista cerrada en core. `EFECTIVO = 'efectivo'` queda como la única constante.
  - `toSale` lee el código tal cual: se quita el `oneOf(..., 'efectivo')` (RT-1).
  - En `contracts`, `paymentSchema.method` pasa a ser `z.string().regex(PAYMENT_CODE)`. Se retiran `SALE_PAYMENT_METHODS` y `SALE_PAYMENT_LABELS`: los nombres viajan en las respuestas.
  - Se ajusta la prueba de `api/` que vigila esa copia.
- **DT-T2-3. Nuevo DT-12 (PC-7).**
  - Desaparece `SALE_MAX_PAYMENTS = 3`.
  - En el borde, de 1 a `PAYMENT_METHOD_MAX_ACTIVE` pagos: 12 (PT-5), un tope estructural que acota el cuerpo.
  - Dentro de la transacción de la venta (con el catálogo leído en ella), cada pago tiene que ser de una forma **activa** y distinta de las demás, con un importe > 0. Así, el número de pagos nunca pasa del de formas activas.
  - Un código desconocido o inactivo da 422 en `payments.N.method`.
  - El reenvío idempotente de una venta ya guardada no se vuelve a validar.
- **DT-T2-4. Fondo sugerido.**
  - Tabla `cash_setting`, de una sola fila (`id` = 1), con `suggested_float_cents INT`, `version`, `updated_at` y el autor.
  - El historial va en `cash_setting_change` (antes, después, quién y cuándo).
  - Se guarda con la versión: si otro lo cambió mientras tanto, responde 409 `CASH_SETTING_VERSION_CONFLICT`.
  - Valor inicial: PT-6.
- **DT-T2-5. Una sola sesión abierta (RN-T2-1, CA-T2-1).**
  - `cash_session.open_slot TINYINT NULL UNIQUE` vale 1 mientras la sesión está abierta y `NULL` al cerrarla. Es el patrón de `inventory_count.open_slot` (REQ-F-052).
  - Dos aperturas simultáneas: una inserta y la otra choca con el índice único. Ante el choque se vuelve a leer fuera de la transacción:
    - si la clave idempotente ya existe con el mismo cuerpo, se devuelve esa apertura (reenvío);
    - si no, 409 `CASH_SESSION_OPEN`, con quién abrió y cuándo.
  - Idempotencia: `open_idempotency_key = '<actorId>:apertura:<requestId>'` (único) y `open_request_hash` (SHA-256 del cuerpo ya validado), como DT-3 de T1. Con la misma clave y otro cuerpo: 422 `IDEMPOTENCY_KEY_REUSED`.
- **DT-T2-6. Conteos por denominación (PC-1, PC-2).**
  - Tabla `cash_count_line`, con la clave `(session_id, stage, position)`:
    - `stage`: `apertura` o `corte`;
    - `kind`: `billete`, `moneda` u `otras`;
    - `denomination_cents` (`NULL` en «Otras monedas»);
    - `pieces SMALLINT` (0 a 9 999);
    - `amount_cents BIGINT`.
  - Se guarda el valor de cada denominación: si la lista cambia, los conteos viejos se siguen leyendo igual.
  - «Otras monedas» va por importe, con un tope de $9 999.99 por conteo.
  - Las denominaciones de PC-1 viven en `packages/core/sales/cash-schema.ts` y la API las devuelve; `inventory-manager` no las copia.
- **DT-T2-7. Asignación de la venta (RN-T2-2, PC-8, RT-5).**
  - Columnas nuevas de `sale`:
    - `cash_session_id INT NULL`, con su llave foránea;
    - `cash_assignment VARCHAR(16) NULL`: `sesion`, `anexo` o `fuera_de_corte`.
  - `NULL` en ambas significa «anterior a la caja»: las ventas de T1 y las de antes de encender la caja (PT-1). Esas no aparecen en «Fuera de corte».
  - Core impone la coherencia:
    - con `sesion` o `anexo`, la venta tiene sesión;
    - con `fuera_de_corte`, no la tiene.
  - Índices nuevos: `(cash_session_id, cash_assignment, status)` para el X y el Z, y `(cash_assignment, business_date)` para la lista «Fuera de corte».
- **DT-T2-8. Orden de los candados (R-T2-2, PC-9, CA-T2-10).** Todo en READ COMMITTED, como el Kardex:
  - **Venta:**
    1. clave idempotente;
    2. id de la sesión abierta (lectura sin candado por `open_slot`);
    3. `SELECT … FROM cash_session WHERE id = ? FOR SHARE`, para comprobar que sigue `abierta`;
    4. el plan con sus candados de existencias, como hoy;
    5. el **folio, que sigue siendo el último** (DT-1, sin cambios).
  - **Z:** `SELECT … FROM cash_session WHERE id = ? FOR UPDATE` como primera sentencia. No toma el folio ni las existencias.
  - **Movimiento:** la sesión `FOR SHARE`.
  - **Anulación:**
    1. lee la venta sin candado;
    2. si tiene sesión, la bloquea `FOR SHARE`;
    3. bloquea la venta `FOR UPDATE`, como hoy;
    4. hace la reversión en el Kardex.
  - No hay ciclos: la sesión siempre va antes que la venta, las existencias y el folio, y nadie sube un candado compartido a exclusivo.
  - Las ventas no se esperan entre sí por la sesión, porque el candado es compartido. Solo esperan cuando llega un Z: el Z espera a que terminen las ventas en curso, y las que llegan después esperan al Z (InnoDB pone en cola una petición compartida detrás de una exclusiva en espera, así que el Z no se queda esperando para siempre).
  - Una espera agotada (1205) da 503, como hoy.
- **DT-T2-9. PC-9.**
  - Si al obtener el candado la sesión ya está `cerrada` (un Z se confirmó mientras tanto): 409 `CASH_CLOSED_DURING_SALE` («La caja se cerró: abre la caja y vuelve a cobrar»), sin escribir nada.
  - Como no se escribió nada, el reintento con la misma clave crea una sola venta, ya en la sesión nueva.
  - Sin sesión abierta: 409 `CASH_SESSION_CLOSED` (CA-T2-3).
  - En `inventory-manager`, los dos 409 muestran la página de reintento (el patrón de `saleRetry`) con la venta en campos ocultos y su `clave`, el botón «Volver a cobrar» y el enlace «Abre la caja», que se abre en otra pestaña con `target="_blank" rel="noopener"` y lo anuncia en su texto (RT-11).
- **DT-T2-10. Captura diferida (PC-8, CA-T2-14).** `sold_at` es un instante exacto y los periodos de las sesiones son semiabiertos, `[opened_at, closed_at)`:
  1. si cae en la sesión abierta (`sold_at ≥ opened_at`), va a `sesion`, con el candado `FOR SHARE`. Si esa sesión se cerró mientras tanto, la venta pasa al anexo de ese Z (la captura diferida no se rechaza por PC-9);
  2. si cae en el periodo de un Z cerrado, va a `anexo` de esa sesión y deja su registro en el anexo;
  3. si no cae en ninguna, va a `fuera_de_corte`.

  La captura diferida sigue sin exigir la caja abierta (D-T2-2).
- **DT-T2-11. El Z es una instantánea inmutable (RN-T2-4, D-T2-9, RT-4).**
  - `cash_cut` (una fila por sesión; `session_id` es su clave primaria):
    - quién y cuándo;
    - clave idempotente y huella;
    - fondo;
    - entradas, retiros y pagos de propinas;
    - número de ventas;
    - número e importe de las anuladas (PC-11).
  - `cash_cut_line`, una por forma de pago:
    - el código;
    - el nombre y el modo de conteo de ese momento;
    - ventas, propinas y esperado;
    - el contado y la diferencia (`NULL` en «sin conteo»).
  - `cash_cut_breakdown`: el desglose por negocio, cajero y forma de pago, con las ventas, las propinas y el número de ventas (CA-T2-12).
  - `cash_cut_adjustment` es el anexo: una fila por hecho posterior al Z (`anulacion` o `captura_diferida`), con la sesión, la venta, quién y cuándo. Es único por `(sale_id, kind)`. La escriben, en su misma transacción, la anulación de una venta `sesion` o `anexo` de una sesión cerrada, y la captura diferida que va al anexo.
  - Esperado recalculado = esperado guardado + la suma de los cambios del anexo. Los cambios salen de los pagos y de la propina de cada venta, que no cambian nunca.
  - Ninguna ruta modifica `cash_cut*` y no existe reapertura.
- **DT-T2-12. Una sola fuente del cálculo.**
  - El store devuelve filas: las ventas de la sesión con sus pagos, su propina, su negocio, su autor y su estado; los movimientos; el fondo; y el catálogo.
  - Core (`cash-math.ts`) calcula el X, el Z, el esperado recalculado y el desglose.
  - Así el store en memoria y el de Prisma no pueden dar resultados distintos, y el X y el Z coinciden por construcción.
  - Fórmulas de RF-T2-9:
    - ventas en una forma = sus pagos − la propina asignada a ella;
    - efectivo esperado = fondo + pagos en efectivo (que incluyen las propinas en efectivo) + entradas − retiros − pagos de propinas;
    - en las demás formas, esperado = sus pagos.
    - Las ventas anuladas no cuentan, pero sí se cuentan cuántas son y su importe.
- **DT-T2-13. Z idempotente y sin recuento (CA-T2-8).**
  - El cuerpo lleva el `sessionId` que se está cortando y los conteos.
  - La clave es `'<actorId>:corte:<requestId>'`:
    - con la misma clave y el mismo cuerpo, se devuelve el mismo Z (200, `replayed: true`);
    - con la misma clave y otro cuerpo, 422.
  - Otro Z de la misma sesión, con otra clave: 409 `CASH_ALREADY_CUT` (no se puede recontar). Si `sessionId` no es la sesión abierta: 409 `CASH_SESSION_MISMATCH`.
  - Formas que se cuentan:
    - las activas con modo `denominaciones` o `importe`;
    - las inactivas de esos modos que ya tienen cobros en la sesión (PC-12).
  - Las formas «sin conteo» no se capturan.
  - Falta un conteo obligatorio: 422 en el campo de esa forma.
- **DT-T2-14. Movimientos (PC-10, CA-T2-6).**
  - Tabla `cash_movement`: `type` (`entrada`, `retiro` o `pago_propinas`), `amount_cents` (de 1 a `SALE_MAX_TOTAL_CENTS`), `reason` (de 1 a 400 caracteres), quién, cuándo, y `idempotency_key` (`'<actorId>:movimiento:<requestId>'`, único) con `request_hash`.
  - Sin sesión abierta: 409 `CASH_SESSION_CLOSED`.
  - Nunca se validan contra el esperado (RT-8).
  - No hay ruta para editarlos ni para borrarlos.
- **DT-T2-15. Propina (RF-T2-6, PC-5, PC-6, RN-T2-3).**
  - Columnas `sale.tip_cents INT NOT NULL DEFAULT 0` y `sale.tip_method VARCHAR(16) NULL`, con llave foránea al catálogo; `tip_method` es `NULL` si no hay propina.
  - Validación:
    - `tip_method` tiene que ser la forma de uno de los pagos de la venta;
    - la propina no puede pasar del pago en su forma (PT-4);
    - la suma de los pagos tiene que ser el total más la propina, al centavo. Si no, 422 con el texto de la diferencia, como CA-8 de T1.
  - Una propina mayor que el total exige `tipConfirmed: true`; sin él, 422 `TIP_CONFIRMATION_REQUIRED` (PC-6).
  - Las sugerencias del 10, 15 y 20 % las calcula el servidor con enteros: `floor((total × p + 50) / 100)`. Sin JavaScript se ofrecen como opciones con el importe ya escrito, más un monto libre.
  - La propina entra en la huella de idempotencia.
  - No toca el Kardex, el costo, `total_cents` ni la vista previa.
- **DT-T2-16. Permisos (RF-T2-12, CA-T2-9).** `CASH_PERMISSIONS = ['operate', 'manage']` en `packages/core/identity/authorization.ts`:
  - `operate`: estado de la caja, apertura, movimientos (registrar y ver los de la sesión abierta), Z ciego y el resultado del propio Z (PT-7);
  - `manage`: corte X, historial y detalle de los Z, «Fuera de corte», catálogo y fondo sugerido;
  - Administrador y Gerente tienen los dos; el Cajero, solo `operate`; el Editor y Cocina/Producción, ninguno.
  - `api/src/admin/access.ts` añade `access.cash`, con el orden de siempre (sesión 401 → permiso 403 → CSRF 403).
  - En `contracts/admin.ts` se añaden `CASH_ROLES` y `CASH_MANAGER_ROLES`. Solo sirven para la interfaz: la autoridad es la API.
- **DT-T2-17. Privacidad del corte ciego (RN-T2-7, CA-T2-8, CA-T2-15).**
  - Esquemas de respuesta separados: `cashStateOperatorSchema` frente a `cashStateManagerSchema`, y `cashCutResultSchema` frente a `cashCutDetailSchema`.
  - `responses.ts` responde con `parsed.data`, que descarta los campos que no están en el esquema: es una segunda barrera.
  - Con `operate`, el estado de la caja no lleva el fondo contado, ni el esperado, ni totales de ventas o de movimientos.
  - El resultado del Z para quien lo confirma lleva, por forma, el contado y la diferencia (sobrante o faltante). No lleva el desglose, los movimientos ni el fondo.
  - En el HTML, la vista del Cajero no recibe esos datos. `Cache-Control: no-store` ya se aplica en la API y en `inventory-manager`.
- **DT-T2-18. Encendido gradual (RT-2, PT-2).**
  - `createSaleRepository` recibe `cashRequired: boolean`.
  - En el PR 1 y el PR 2, la `api` lo pasa en `false`:
    - sin sesión abierta, la venta se guarda como en T1 (`cash_assignment = NULL`);
    - con una sesión abierta, entra en ella.
  - El PR 3 lo pasa a `true` junto con las pantallas, y quita la opción.
  - La captura diferida sigue DT-T2-10 desde el PR 1.
- **DT-T2-19. Fecha del negocio de la sesión (PC-3, PC-4, CA-T2-13).**
  - `cash_session.business_date` es `businessDate(opened_at)` en `BUSINESS_TIMEZONE` y no cambia al cruzar la medianoche.
  - Si esa fecha es anterior a la de hoy, el estado de la caja lleva `staleSince`, para mostrar el aviso «Caja abierta desde <fecha>: haz el corte». Se sigue vendiendo.
- **DT-T2-20. Rutas de la API**, bajo `/api/v1/admin/caja`. Todas responden JSON con el formato de `api/src/errors.ts`, y las escrituras exigen CSRF y `Idempotency-Key` donde se indica.

  | Método y ruta | Permiso | Qué hace |
  | --- | --- | --- |
  | `GET /caja` | operate | Estado: sesión abierta o ninguna, `staleSince`, denominaciones, formas que se cuentan y su modo, fondo sugerido (PT-3). Con `manage`, además, el fondo contado y la diferencia de la apertura. |
  | `POST /caja/aperturas` (clave) | operate | 201, 200 si es un reenvío, 409 `CASH_SESSION_OPEN` o 422 (nota obligatoria si hay diferencia, CA-T2-2). |
  | `GET /caja/movimientos` | operate | Movimientos de la sesión abierta, sin totales (PT-7). |
  | `POST /caja/movimientos` (clave) | operate | 201, 200 si es un reenvío, o 409 sin sesión. |
  | `GET /caja/corte-x` | manage | Lectura de la sesión abierta (RF-T2-8). |
  | `POST /caja/cortes` (clave) | operate | Z ciego. Responde con el resultado: contado y diferencia. |
  | `GET /caja/cortes` | manage | Historial paginado (50). |
  | `GET /caja/cortes/:id` | manage, u operate solo para el propio Z (PT-7) | Detalle completo para `manage`, con denominaciones, movimientos, desglose y anexo con el esperado recalculado. Para `operate`, el resultado. |
  | `GET /caja/fuera-de-corte` | manage | Ventas `fuera_de_corte`, paginadas. |
  | `GET` y `POST /caja/formas-de-pago`; `PATCH /caja/formas-de-pago/:code`; `GET /caja/formas-de-pago/:code/historial` | manage | Catálogo: alta, renombre, modo, activar y desactivar. 409 al intentar desactivar Efectivo o cambiarle el modo, y 409 si la versión cambió. |
  | `GET` y `PUT /caja/fondo` | manage | Fondo sugerido con su versión y su historial. |

  Además, en ventas:
  - `GET /ventas/opciones` añade `paymentMethods` (las activas, con `code` y `name`) y `cash` (`open`, `staleSince`);
  - `SaleRequest` añade `tip?: { amountCents, method }` y `tipConfirmed?`;
  - el detalle de una venta añade `tip` y `cashAssignment`;
  - `POST /ventas` añade los 409 de DT-T2-9.
- **DT-T2-21. Contratos.**
  - `packages/contracts/cash.ts` (nuevo): rutas `cashPaths`, códigos de error `CASH_ERROR_CODES` y esquemas.
  - `packages/contracts/sales.ts`: DT-T2-2 y DT-T2-15.
  - `packages/contracts/admin-client.ts`: métodos de la caja.
  - Ningún contrato se copia a mano en `inventory-manager`.
- **DT-T2-22. Ubicación en core.**
  - Archivos nuevos en `packages/core/sales/`:
    - `cash-schema.ts` (tipos, denominaciones, modos, límites);
    - `payment-method-repository.ts`;
    - `cash-repository.ts` (fondo, apertura, movimientos, X, Z, historial, anexo y «Fuera de corte»);
    - `cash-math.ts`.
  - Comparten `SalesStore`: la venta, la anulación y el anexo tienen que ir en la misma transacción. Hay que ampliar `sales-store.ts`, `memory-sales-store.ts` y `packages/db/src/prisma-sales-store.ts`; no se crea un store nuevo.
  - Todo se exporta por `packages/core/sales/index.ts`.

### Preguntas técnicas (cada una con su recomendación; aprobar el plan tal cual las acepta)

- **PT-1.** ¿Las ventas de T1, y las que se registren antes de encender la caja en el PR 3, quedan como «anteriores a la caja» y fuera de la lista «Fuera de corte»? **Recomendación: sí** (RT-5).
- **PT-2.** ¿La obligación de vender con la caja abierta (D-T2-2) se enciende en el PR 3, junto con las pantallas de apertura, y no en el PR 1? **Recomendación: sí** (RT-2). Si no, producción no puede vender entre el PR 1 y el PR 3.
- **PT-3.** ¿La apertura **no** es ciega, es decir, el Cajero ve el fondo sugerido mientras cuenta y la pantalla le pide la nota si no coincide? **Recomendación: sí** (RT-6). El corte Z sí sigue siendo ciego.
- **PT-4.** ¿La propina no puede ser mayor que el pago en la forma a la que se asigna? (422: «La propina en Tarjeta ($26.00) supera el pago en Tarjeta ($10.00)»). **Recomendación: sí** (RT-7).
- **PT-5.** Catálogo:
  - tope de 12 formas activas;
  - el modo de conteo de las formas distintas de Efectivo se puede cambiar entre «importe» y «sin conteo» (nunca a «denominaciones»), con su historial;
  - una forma inactiva se puede reactivar;
  - el Z guarda el modo con el que se contó.

  **Recomendación: sí** a las cuatro.
- **PT-6.** Fondo sugerido inicial: **$0** en la semilla. Hasta que el Administrador o el Gerente lo configure, abrir con un fondo distinto de $0 pide la nota. **Recomendación: $0.**
- **PT-7.** El Cajero:
  - ve el resultado (contado y diferencia) solo del Z que él confirmó, y solo durante la fecha del negocio del cierre; después, solo lo ven el Gerente y el Administrador;
  - ve la lista de movimientos de la sesión abierta (tipo, importe, motivo, autor y hora), sin totales.

  **Recomendación: sí.**
- **PT-8.** ¿CA-T2-5 pasa al PR 2? En ese PR, los campos de pago del punto de venta se generan con las formas activas del catálogo, con el mismo diseño de hoy y sin propina. El cobro con propina y vales según el diseño de Stitch sigue en el PR 3. **Recomendación: sí** (RT-3).

### Archivos o componentes afectados

- **Migración nueva** `packages/db/prisma/migrations/<ts>_ventas_caja/migration.sql` y `packages/db/prisma/schema.prisma`:
  - modelos `PaymentMethod`, `PaymentMethodChange`, `CashSetting`, `CashSettingChange`, `CashSession`, `CashCountLine`, `CashMovement`, `CashCut`, `CashCutLine`, `CashCutBreakdown` y `CashCutAdjustment`;
  - columnas nuevas de `Sale`;
  - llaves foráneas de `SalePayment` y de `Sale`;
  - semilla de las cuatro formas y de la fila de `cash_setting`.
- **Core:** `packages/core/sales/` (DT-T2-22); `sale-schema.ts`, `sale-repository.ts`, `sales-store.ts`, `memory-sales-store.ts`, `errors.ts` e `index.ts`; `packages/core/identity/authorization.ts`.
- **DB:** `packages/db/src/prisma-sales-store.ts`.
- **Contratos:** `packages/contracts/{cash.ts (nuevo), sales.ts, admin.ts, admin-client.ts, index.ts}`.
- **API:**
  - `api/src/admin/cash-routes.ts` (nuevo);
  - `sales-routes.ts`, `access.ts`, `router.ts` e `index.ts`;
  - `api/src/server.ts` (cableado y `cashRequired`).
- **inventory-manager:**
  - `src/controllers/cash.ts` y `src/views/cash.ts` (nuevos);
  - páginas nuevas en `src/views/pages/`;
  - `controllers/sale-pos.ts`, `views/sales-pos.ts` y `views/sales.ts` (el detalle muestra la propina);
  - el menú «Caja» para `CASH_ROLES`, con sus opciones de gestión solo para `CASH_MANAGER_ROLES`;
  - `src/app.ts`.
- **Pruebas:** archivos existentes de ventas (ajustes por DT-T2-2 y DT-T2-3) y archivos nuevos (ver «Testing»).
- **Documentación:** `restaurante/docs/arquitectura.md`, `restaurante/README.md` (API, roles y caja), `restaurante/docs/despliegue.md` (migración aditiva y orden) y `.claude/CLAUDE.md` §8 (rol Cajero y API de la caja).
- **Seguimiento:** `.claude/docs/done/REQ-F-049-*.md` y `.claude/docs/done/REQ-F-056-*.md`, con la edición mínima de «Cambio pendiente», dentro del PR 1 y sin tocar sus estados.

### Backend

- **Migración aditiva**, una sola y en el PR 1:
  - `CREATE TABLE` con `DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_es_0900_as_cs`, revisado a mano (lo vigila `migrations-collation.test.ts`);
  - `ALTER TABLE sale ADD COLUMN …` con valores por defecto, así que la imagen anterior sigue escribiendo;
  - `INSERT` de la semilla antes de `ALTER TABLE sale_payment ADD CONSTRAINT … FOREIGN KEY (method) REFERENCES payment_method(code)`. La llave foránea valida las filas de T1, que solo pueden tener los tres códigos sembrados.
  - Nada se renombra ni se borra. La imagen de T1 que siga en marcha durante la migración no lee las tablas nuevas y escribe pagos válidos.
- **Orden dentro de la transacción de la venta:** DT-T2-8, con `cashRequired` (DT-T2-18). El catálogo se lee dentro de la transacción (DT-T2-3).
- **Anulación:** DT-T2-8, más el anexo de DT-T2-11 si la sesión está cerrada. Si la sesión sigue abierta, no se escribe nada en la caja (PC-11).
- **X:** lectura consistente (`store.read`), con el cálculo de DT-T2-12.
- **Z:** con el candado de DT-T2-8, en una sola transacción:
  1. calcula;
  2. guarda `cash_cut*` y las líneas del conteo;
  3. cierra la sesión (`status = 'cerrada'`, `open_slot = NULL`, quién y cuándo).
- **Logs** (`.claude/rules/logging.md`): solo ids, folios, códigos y duraciones, por ejemplo `cash_session_opened`, `cash_movement_created`, `cash_cut_closed` (con `sessionId` y `durationMs`) y `sale_rejected_cash_closed`. Nunca importes contados, esperados, diferencias ni motivos.

### Frontend

- **Pantallas de Stitch** (RF-13): apertura, Z ciego, resultado del Z y cobro con propina y vales.
  - Se diseñan en paralelo con el PR 1. senior-fullstack las genera con Stitch al empezar el PR 1, con datos ficticios, tras comprobar que `_stich_source_/` no tiene un equivalente.
  - Se presentan al usuario y, con su autorización, se guardan en `_stich_source_/`.
  - El PR 3 no empieza sin esa aprobación.
  - La calidad se cuida con la skill `frontend-design-direction`.
- **El resto** (movimientos, X, historial, detalle del Z, «Fuera de corte», catálogo y fondo) reutiliza los parciales del admin (`field-input`, `field-select`, `field-error`, el resumen de errores, la paginación y las tablas de `views/sales.ts`).
- **Todo funciona sin JavaScript:**
  - formularios con PRG (`303` a la página de estado o de resultado), así el botón atrás y la recarga no reenvían nada;
  - una `clave` oculta por formulario, para la idempotencia.
- El conteo de denominaciones es una tabla de campos `inputmode="numeric"` con su `label`. El total se calcula en el servidor; la página puede mostrar «Revisar total» antes de confirmar el Z.
- **Mínimo 360 px**, teclado, foco visible, y errores con texto e `aria-describedby`, no solo color.

### Validaciones

En el borde de la API (cuerpo cerrado: campos desconocidos, 422) y en core, que es la fuente de verdad:

- piezas: enteros de 0 a 9 999;
- «Otras monedas»: de 0 a 999 999 centavos;
- nota de la apertura: hasta 400 caracteres, obligatoria si hay diferencia;
- movimientos: DT-T2-14;
- propina: DT-T2-15;
- pagos: DT-T2-3;
- formas de pago: nombre de 1 a 40, `name_key` único;
- fondo sugerido: de 0 a `SALE_MAX_TOTAL_CENTS`, con su versión;
- `requestId`: el patrón de T1, `^[A-Za-z0-9_-]{16,64}$`.

### Manejo de errores

`CashError` y sus subclases en `core/sales/errors.ts`, traducidas en `cash-routes.ts` y `sales-routes.ts` al formato de `api/src/errors.ts`:

| Código | Error |
| --- | --- |
| 409 | `CASH_SESSION_OPEN`, `CASH_SESSION_CLOSED`, `CASH_CLOSED_DURING_SALE`, `CASH_ALREADY_CUT`, `CASH_SESSION_MISMATCH`, `PAYMENT_METHOD_PROTECTED`, `*_VERSION_CONFLICT` |
| 422 | Campos, `TIP_CONFIRMATION_REQUIRED`, `IDEMPOTENCY_KEY_REUSED` |
| 404 | `CASH_CUT_NOT_FOUND`, `PAYMENT_METHOD_NOT_FOUND` |
| 503 | `INVENTORY_BUSY` (espera de candado) y `DatabaseUnavailableError` |

No se registra el `message` de Prisma. Si la API no responde, `inventory-manager` muestra la página de reintento con lo que se había escrito.

### Testing

Pruebas permanentes, solo funcionales, en el archivo existente más barato cuando lo hay (`.claude/rules/testing.md`):

- **Core** (memoria), en archivos nuevos de `api/tests/unit/` o `packages`, según el patrón de `api/tests/unit/sales.test.ts`:
  - fórmula del esperado (CA-T2-7);
  - nota obligatoria (CA-T2-2);
  - propina y pagos (CA-T2-4, PT-4, PC-6);
  - catálogo y Efectivo protegido (CA-T2-5, núcleo);
  - movimientos (CA-T2-6);
  - PC-8 (CA-T2-14);
  - PC-11 y anexo (CA-T2-11);
  - desglose que suma el total (CA-T2-12);
  - sesión que cruza la medianoche (CA-T2-13);
  - Z sin recuento (CA-T2-8, núcleo).
- **MySQL real** (`landing-pages/tests/integration/`, junto a `prisma-sales.test.ts`, con `makeDatabase()` y menos de 20 s por archivo):
  - aperturas simultáneas (CA-T2-1);
  - venta concurrente con el Z: cada venta queda en la sesión o se rechaza, nunca en dos ni en ninguna, y el folio sigue sin huecos (CA-T2-10);
  - lectura de una forma nueva sin caer en Efectivo (RT-1);
  - una venta de T1 conserva su forma tras la migración (CA-T2-16): una sola comprobación de lectura, no de la migración en sí.
- **API** (`api/tests/integration/admin-cash-api.test.ts`, nuevo, con `startAdmin`):
  - matriz de permisos (CA-T2-9);
  - el Cajero no recibe el esperado ni antes ni después del Z (CA-T2-8);
  - CSRF en todas las escrituras;
  - reenvío y conflicto de clave;
  - 409 de la caja cerrada (CA-T2-3);
  - la lista del día del Cajero sin totales por forma (CA-T2-15).
- **inventory-manager** (`tests/support/browser.ts`, sin JavaScript): apertura, movimiento, cobro con propina y vales, y Z (CA-T2-17, en su parte HTTP); la página «Abre la caja» con la venta conservada.
- **Se ajustan** las pruebas de T1 afectadas por DT-T2-2 y DT-T2-3: el tope de 3 pagos y la lista cerrada. Modificar una prueba existente no cuenta como prueba nueva.
- **Se ejecutan y se descartan** (la evidencia va en el ticket):
  - la medición de R-T2-2;
  - la prueba de la migración sobre una copia con datos de T1;
  - la revisión a 360 px y solo con teclado;
  - cualquier sonda.
- **Limpieza al terminar:** bases `restaurante_test*`, procesos, puertos y worktrees, comprobada.

### Seguridad

- Toda escritura exige sesión, permiso y CSRF (`access.cash`).
- Cuerpos cerrados y límites de tamaño, como `SALES_BODY_LIMIT`.
- Idempotencia persistente en la base para la apertura, los movimientos, el Z y la venta: no depende del almacén en memoria de 10 minutos.
- Corte ciego: DT-T2-17.
- Logs sin importes ni motivos.
- Sin dependencias nuevas.
- Hasta T3 no hay PIN: R-T2-4 sigue vigente y los retiros solo exigen motivo.

### Performance (R-T2-2)

- El candado compartido de la sesión no serializa las ventas entre sí. El folio sigue siendo el único punto de serialización, como en T1.
- En el PR 3 se repite la medición R-4 de REQ-F-056 con la caja abierta, y se añaden un Z, movimientos y lecturas del X en mitad de la carga. Escenario: 1 cajero × 100 ventas, y 5 cajeros × 40 ventas. Objetivos de T1: p95 < 300 ms con un cajero y < 1 s con cinco, sin ningún 503.
- Se mide también cuánto espera el Z, y se revisa con `EXPLAIN` el índice `(cash_session_id, cash_assignment, status)` en el cálculo del X y del Z.

### Riesgos técnicos

- R-T2-1 y R-T2-4: aceptados por el usuario.
- R-T2-2: mitigado por DT-T2-8 y medido en el PR 3.
- R-T2-3: resuelto por DT-T2-1, porque no se migran datos.
- RT-8: un retiro puede dejar el esperado en negativo.
- RT-10: fecha de la venta frente a fecha de la sesión.
- Encendido de D-T2-2 (DT-T2-18): entre el PR 1 y el PR 3 se vende sin caja, como hoy.
- Tamaño del cambio: tres PR, cada uno con su QA.

### Orden de implementación

Todos los PR van a `main` y se abren como borrador hasta el último push (`.claude/rules/git.md`). Cada PR tiene su propio ciclo T2 a T4 de este ticket.

0. **Diseño en Stitch**, en paralelo con el PR 1: las cuatro pantallas de RF-T2-13. El usuario las aprueba antes del PR 3.
1. **PR 1. Dominio y persistencia.**
   - Migración y esquema.
   - Core completo:
     - catálogo, fondo, sesión, conteos y movimientos;
     - propina;
     - asignación de la venta y captura diferida;
     - X, Z, anexo y «Fuera de corte».
   - `prisma-sales-store` y `memory-sales-store`.
   - DT-T2-2 en `contracts`, `toSale` y la respuesta de ventas (RT-1).
   - Cableado de la `api` con `cashRequired: false`. Sin rutas de caja.
   - Pruebas de core y MySQL: CA-T2-1, 7, 10, 11, 12 (núcleo), 13, 14 y 16.
   - Edición de REQ-F-049 y REQ-F-056.
2. **PR 2. API, permisos y gestión.**
   - `cash-routes.ts`, `access.cash`, `contracts/cash.ts` y `admin-client`.
   - Pantallas de gestión con los patrones del admin: catálogo, fondo, historial y detalle del Z, X y «Fuera de corte».
   - Campos de pago del punto de venta generados con el catálogo (PT-8).
   - Pruebas: CA-T2-5, 9, 12 y 15.
3. **PR 3. Caja y cobro** (con el diseño aprobado).
   - Pantallas de apertura, movimientos, Z ciego y su resultado.
   - Cobro con propina y vales.
   - «Abre la caja» y PC-9 en el punto de venta.
   - `cashRequired: true`.
   - Medición de R-T2-2.
   - Documentación: `arquitectura.md`, `README.md`, `despliegue.md` y `.claude/CLAUDE.md` §8.
   - Lista de revisión manual.
   - Pruebas: CA-T2-2, 3, 4, 6, 8 y 17.

### Criterios de finalización

- CA-T2-1 a CA-T2-17 cumplidos y anotados por PR en el `Implementation Result`.
- `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` terminan en 0 en cada PR.
- La migración se aplica sobre una base con ventas de T1 sin perder ninguna forma de pago.
- R-T2-2 está medido.
- Las pantallas de Stitch están aprobadas por el usuario antes del PR 3.
- La documentación está actualizada.
- El CI de cada PR está en verde (`calidad`, `docker` y `auditoria` en `pass`).

## Implementation Result

### PR 1. Dominio y persistencia

#### Rama

`feature/REQ-F-057-ventas-caja-corte-ciego`, creada desde `main` (`bd63ba3`). Sin commit.

#### Cambios realizados

- **Migración aditiva** `20261210115002_ventas_caja`, revisada a mano:
  - colación `utf8mb4_es_0900_as_cs` en las 11 tablas nuevas;
  - semilla de las 4 formas de pago y de `cash_setting` ($0), **antes** de la llave foránea `sale_payment.method → payment_method.code`;
  - columnas nuevas de `sale` (`tip_cents`, `tip_method`, `cash_session_id`, `cash_assignment`) con valor por defecto;
  - índices de DT-T2-7;
  - sumas en `BIGINT` (RT-9).

  No se reescribe ningún dato (DT-T2-1).
- **Esquema Prisma:** modelos `PaymentMethod`, `PaymentMethodChange`, `CashSetting`, `CashSettingChange`, `CashSession` (`open_slot` único), `CashCountLine`, `CashMovement`, `CashCut`, `CashCutLine`, `CashCutBreakdown` y `CashCutAdjustment`, más las relaciones de `Sale` y `SalePayment`.
- **Core** (`packages/core/sales/`):
  - `cash-schema.ts`: tipos, denominaciones de PC-1, topes de PC-2, catálogo inicial y límites.
  - `cash-math.ts`: una sola fuente para el X, el Z y el anexo (DT-T2-12), con el esperado recalculado.
  - `payment-method-repository.ts`:
    - alta con código inmutable;
    - renombre, modo y activación con versión e historial;
    - Efectivo protegido;
    - tope de 12 formas activas (PT-5).
  - `cash-repository.ts`:
    - fondo sugerido con versión e historial;
    - estado de la caja, con aviso PC-4 y las formas que se cuentan;
    - apertura con conteo, nota obligatoria si difiere (PT-3) y reenvío seguro;
    - movimientos con reenvío seguro;
    - X;
    - Z con candado exclusivo, copia fija, sin recuento y con reenvío seguro;
    - historial, detalle con anexo y «Fuera de corte».
  - `sale-repository.ts`:
    - nuevo DT-12: los pagos se validan contra las formas activas (DT-T2-3);
    - propina con las reglas de RF-T2-6, PT-4 y PC-6;
    - candado compartido de la sesión antes que el plan y el folio (DT-T2-8);
    - PC-9 y la captura diferida de PC-8;
    - opción `cashRequired`, por defecto en `false` (DT-T2-18, PT-1);
    - la anulación de una venta de un Z cerrado escribe el anexo.
  - Ampliados `sales-store.ts`, `memory-sales-store.ts`, `errors.ts` (errores `Cash*`) e `index.ts`.
- **DB:** `prisma-cash.ts` (nuevo): candados `FOR SHARE` y `FOR UPDATE`, y catálogo y fondo recreados si faltan. `prisma-sales-store.ts`:
  - **se corrige RT-1**: la forma de pago ya no cae en «efectivo»;
  - la venta guarda la propina y la sesión.
- **Contratos e interfaz mínima:**
  - `contracts/sales.ts`: `paymentSchema.method` acepta cualquier código del catálogo, y se añade `salePaymentLabel`;
  - `inventory-manager/src/views/sales.ts` usa `salePaymentLabel`;
  - la lista fija del punto de venta se queda hasta el PR 2 (PT-8).
- **API:** `api/src/server.ts` pasa `cashRequired: false`. No hay rutas de caja: van en el PR 2.
- **Lint:** `eslint.config.ts` impide editar o borrar movimientos, conteos, cortes, el anexo y los historiales de la caja, y borrar sesiones y formas de pago.
- **Seguimiento de la épica:** edición mínima de REQ-F-049 (fila E2, orden, resumen y trazabilidad de «Corte de caja Zeta») y de REQ-F-056 (tabla «Épica»: REQ-F-057 en T2 y la fila Mesas — REQ-F-058). Sus estados no cambian.

#### Criterios de aceptación (lo que cubre el PR 1, en core y MySQL)

| CA | Estado | Prueba |
| --- | --- | --- |
| CA-T2-1 | Cumplido | MySQL (aperturas simultáneas) y core (reenvío, clave reutilizada, segunda apertura) |
| CA-T2-2 | Núcleo cumplido | Core. La pantalla va en el PR 3 |
| CA-T2-3 | Núcleo cumplido | Core, con `cashRequired: true`. Se enciende en el PR 3 |
| CA-T2-4 | Parcial: **no se cumple** la sugerencia de propina | Core: propina, diferencia en el texto, PT-4 y PC-6. **Las propinas sugeridas del 10/15/20 % (PC-5, DT-T2-15) no existen todavía: van en el PR 3, con su prueba de redondeo (DEF-004)** |
| CA-T2-5 | Núcleo cumplido | Core: forma nueva cobrada, desactivada rechazada pero presente en el Z, Efectivo protegido. El punto de venta va en el PR 2 |
| CA-T2-6 | Núcleo cumplido | Core |
| CA-T2-7 | Cumplido | Core: esperado de $3 800 y faltante de $50 |
| CA-T2-8 | Núcleo cumplido | Core: reenvío del mismo Z y recuento rechazado. La privacidad en la API va en el PR 2 |
| CA-T2-10 | Cumplido | MySQL |
| CA-T2-11 | Cumplido | Core: el Z no cambia y el anexo tiene el esperado recalculado |
| CA-T2-12 | Cumplido | Core: el desglose suma el total |
| CA-T2-13 | Cumplido | Core |
| CA-T2-14 | Cumplido | Core: sesión, anexo, «Fuera de corte» y PT-1 |
| CA-T2-16 | Cumplido | Sonda de la migración (abajo). Todas las pruebas de T1 pasan sin cambios |

CA-T2-9, CA-T2-15 y CA-T2-17 van en el PR 2 y el PR 3.

#### Validaciones ejecutadas

Desde `restaurante/`:

- `npm run db:migrate`: la migración se aplicó al MySQL local. `npm run db:generate`: OK.
- `npm run typecheck`: código 0.
- `npm run lint`: código 0, sin avisos. `check-private-data`: 1007 archivos, sin datos privados.
- `npm test`: código 0.
  - landing-pages: 69 archivos, 933 pruebas.
  - api: 62 archivos, 1341 pruebas.
  - inventory-manager: 22 archivos, 346 pruebas.
- Pruebas nuevas:
  - `api/tests/unit/cash.test.ts`: 10 pruebas, unos 0.2 s;
  - `landing-pages/tests/integration/prisma-cash.test.ts`: 3 pruebas, unos 4.5 s (menos de 20 s).
- Sondas ejecutadas y descartadas (no quedan en el repositorio):
  - **Carrera venta contra Z:** 4 ejecuciones de CA-T2-10. En las 4, 6 ventas quedaron en la sesión y 6 se rechazaron: 4 con `CashClosedDuringSaleError` (habían leído la sesión abierta y esperaron al candado del Z) y 2 con `CashSessionClosedError`. Confirma que la carrera ocurre de verdad y que se resuelve según PC-9.
  - **Migración con datos de T1:** se aplicaron las migraciones hasta `ventas` en una base temporal, se insertaron 2 ventas de T1 con pagos en efectivo, tarjeta y transferencia, y después se aplicó `ventas_caja`. Los 4 pagos conservan su forma; las ventas quedan con `cash_assignment` NULL y propina 0; el catálogo queda con las 4 formas sembradas.

#### Archivos afectados

- **Nuevos:**
  - `restaurante/packages/core/sales/{cash-schema,cash-math,cash-repository,payment-method-repository}.ts`;
  - `restaurante/packages/db/src/prisma-cash.ts`;
  - `restaurante/packages/db/prisma/migrations/20261210115002_ventas_caja/migration.sql`;
  - `restaurante/api/tests/unit/cash.test.ts`;
  - `restaurante/landing-pages/tests/integration/prisma-cash.test.ts`.
- **Modificados:**
  - `restaurante/packages/core/sales/{errors,index,memory-sales-store,sale-repository,sale-schema,sales-store}.ts`;
  - `restaurante/packages/db/prisma/schema.prisma`;
  - `restaurante/packages/db/src/prisma-sales-store.ts`;
  - `restaurante/packages/contracts/sales.ts`;
  - `restaurante/inventory-manager/src/views/sales.ts`;
  - `restaurante/api/src/server.ts`;
  - `restaurante/eslint.config.ts`;
  - `.claude/docs/done/REQ-F-049-epica-inventario-catalogo-articulos.md` y `.claude/docs/done/REQ-F-056-ventas-pos-descuento-receta.md`;
  - este ticket, movido de `backlog/` a `in-progress/`.

#### Correcciones del QA del PR 1 (ronda 1)

- **DEF-001 (MAJOR), corregido.** En `close` (`cash-repository.ts`), tras el candado `FOR UPDATE`, si la sesión ya está cerrada se vuelve a buscar la clave de idempotencia. Si el Z la tiene, se responde como reenvío, con la comprobación de la huella; si no, sigue «ya cortado». Con READ COMMITTED esa lectura ya ve el Z confirmado por el envío que tenía el candado.
- **O-2, corregido** (decisión: cada venta una sola vez). En `computeCut` (`cash-math.ts`), cada venta suma 1 al `saleCount` del desglose solo en la fila de su primera forma de pago. Así, la suma de las filas de un cajero y un negocio es su número de ventas. Los importes por forma no cambian. Se documentó en `CashCutBreakdownRow.saleCount`.
- **DEF-002 (MINOR), corregido.** El nombre de una forma de pago rechaza los caracteres de control (C0, DEL y C1) con el mismo patrón y el mismo mensaje que los nombres del inventario.
- **DEF-003 (MINOR), corregido con lint.** En `eslint.config.ts` hay tres reglas nuevas:
  1. Prohíben `paymentMethod.update`, `updateManyAndReturn` y `upsert`.
  2. Exigen que el `data` de `paymentMethod.updateMany` sea un objeto literal.
  3. Prohíben en ese objeto `code`, `'code'`, las propagaciones (`...`) y las claves calculadas.

  Se comprobó con una sonda descartada: 6 escrituras prohibidas, rechazadas, y la escritura válida aceptada.

  **Por qué lint y no una migración nueva con `ON UPDATE RESTRICT`:**
  - Es la opción más sencilla.
  - Usa el mismo mecanismo que ya protege la inmutabilidad del Kardex, las ventas y la caja.
  - No requiere borrar y volver a crear las llaves foráneas de `sale_payment` y `sale` en producción, ni otra migración en este PR.
  - Tiene el mismo alcance que el resto de esas reglas: no cubre el SQL crudo ni un `UPDATE` manual con el usuario DML (O-5). Si se quiere esa garantía también en la base, es una migración aditiva aparte que se puede añadir más adelante.
  - La migración `ventas_caja` no se editó, porque ya está aplicada en el MySQL local.
- **DEF-004 (TRIVIAL), diferido al PR 3,** por decisión del usuario. CA-T2-4 se anota arriba como no cumplido en la sugerencia de propina.
- **Pruebas permanentes mínimas,** funcionales y en archivos existentes:
  - `api/tests/unit/cash.test.ts`, con aserciones añadidas a las pruebas existentes:
    - el pago de propinas se resta del esperado en efectivo (MU-1);
    - en la captura diferida, la venta a la hora exacta de la apertura va a la sesión (MU-6), y a la hora exacta del cierre del Z, no va a ese Z (MU-7);
    - el mismo `requestId` del Z con otro conteo da `CashKeyReusedError` (MU-15);
    - la venta con Efectivo y Tarjeta cuenta una vez en el desglose (O-2);
    - el nombre con un carácter de control se rechaza (DEF-002).

    Se añadió una prueba nueva: con la misma clave, la misma venta y otra forma de la propina, da `SaleKeyReusedError` (MU-24).
  - `landing-pages/tests/integration/prisma-cash.test.ts` tiene una prueba nueva en MySQL:
    - 3 envíos simultáneos del Z con la misma clave dan un Z nuevo y 2 reenvíos idénticos, y hay un solo `cash_cut` (DEF-001);
    - después, otra persona vuelve a abrir la caja (MU-14).
- **Verificación contra mutantes:** cada uno se aplicó de forma temporal, se ejecutó su archivo y se restauró el original.
  - Muertos: DEF-001 (se quitó la nueva búsqueda), O-2, MU-1, MU-6, MU-7, MU-14, MU-15, MU-24 y DEF-002.
  - MU-24 sobrevivió a la primera versión de su prueba, porque cambiaba también los pagos. Se reescribió para que solo cambie la propina y después murió.
- **Validaciones** desde `restaurante/`:
  - `npm run typecheck`: 0.
  - `npm run lint`: 0, sin avisos. `check-private-data`: 1007 archivos.
  - `npm test`: 0.
    - api: 62 archivos y 1342 pruebas.
    - landing-pages: 69 archivos y 934 pruebas.
    - inventory-manager: 22 archivos y 346 pruebas.
  - `prisma-cash.test.ts` tarda unos 4.6 s.
- **Limpieza:**
  - `SHOW DATABASES LIKE 'restaurante_test%'` vacío;
  - sin procesos de Vitest;
  - `git worktree list` solo muestra el árbol principal;
  - el script de mutaciones, sus copias de respaldo y los registros del scratchpad, borrados;
  - la sonda del lint, borrada.
- **Archivos tocados en esta ronda:**
  - `packages/core/sales/{cash-repository,cash-math,cash-schema,payment-method-repository}.ts`;
  - `eslint.config.ts`;
  - `api/tests/unit/cash.test.ts`;
  - `landing-pages/tests/integration/prisma-cash.test.ts`;
  - este ticket.

#### Riesgos o pendientes

- La nota de `despliegue.md` sobre la vuelta atrás tras el PR 1 (O-6) va en el PR 3, por decisión del usuario. Dice que el código anterior muestra como «Efectivo» las ventas cobradas con «Vales» y no muestra la propina.
- La documentación (`arquitectura.md`, `README.md`, `despliegue.md` y `.claude/CLAUDE.md` §8) va en el PR 3, como dice el plan.
- Lo que hace falta para el PR 2:
  - nombres visibles de las formas en las respuestas;
  - campos de pago del punto de venta generados con el catálogo (PT-8);
  - permisos (`CASH_PERMISSIONS`);
  - rutas y privacidad (DT-T2-16, DT-T2-17 y DT-T2-20).
- Entre el despliegue del PR 1 y el del PR 3, una venta con «Vales» enviada directamente a la API ya se acepta. El punto de venta no la ofrece todavía, y en la lista se muestra con su nombre.
- El MySQL local de desarrollo ya tiene aplicada `ventas_caja`. Si se vuelve a `main` antes del merge, la `api` de `main` verá una migración que no conoce.
- R-T2-2 (rendimiento en hora pico) se mide en el PR 3, con la ruta real.
- Limpieza comprobada:
  - solo queda la base de referencia de la ejecución que hizo la comprobación, que se borra sola al terminar;
  - no quedan procesos de Vitest ni del servidor;
  - `git worktree list` solo muestra el árbol principal;
  - las sondas temporales y sus registros se borraron;
  - la carpeta de la migración se restauró tras la sonda.

### PR 2. API, permisos y gestión

#### Rama

`feature/REQ-F-057-ventas-caja-api`, desde `main` en `df16199` (merge del PR #229). Sin commit ni PR en esta fase.

#### Cambios realizados

- **Permisos (DT-T2-16):** `CASH_PERMISSIONS` (`operate`, `manage`) y `hasCashPermission` en `packages/core/identity/authorization.ts`. Administrador y Gerente: ambos. Cajero: `operate`. Editor y Cocina: ninguno. `CASH_ROLES` y `CASH_MANAGER_ROLES` en `packages/contracts/admin.ts`.
- **Acceso:** `access.cash(ctx, { write, permission })` en `api/src/admin/access.ts`, con el mismo orden que el resto: sesión 401, permiso 403, CSRF 403 en escrituras.
- **Contratos (DT-T2-21):** `packages/contracts/cash.ts` (nuevo) define rutas, códigos de error, constantes y esquemas Zod:
  - estado en dos vistas, `operador` y `gestion`;
  - apertura, movimientos, corte X y Z;
  - el `resultado` del Z para quien lo confirma y el `detalle` con anexo para la gestión;
  - historial de cortes, «Fuera de corte», catálogo con historial y fondo sugerido.
  Los esquemas del Cajero no tienen campos de esperado, fondo ni ventas. Como `send` responde con `parsed.data` de un objeto no estricto, un campo de más no llegaría aunque el código lo pusiera (segunda barrera).
- **Contratos de ventas (`sales.ts`):**
  - Se quitan `SALE_PAYMENT_METHODS`, `SALE_PAYMENT_LABELS` y `salePaymentLabel`.
  - Los pagos llevan `name`. Nuevos campos `tip` (con `name`) y `cashAssignment`.
  - Las opciones del punto de venta traen `paymentMethods` (las activas, en orden) y `cash` (`open`, `staleSince`).
  - El alta acepta `tip` y `tipConfirmed`.
- **Rutas de la API (DT-T2-20):** `api/src/admin/cash-routes.ts`, registradas bajo `/api/v1/admin/caja`, antes de `/:business`:
  - `GET /caja`, `POST /caja/aperturas`;
  - `GET` y `POST /caja/movimientos`;
  - `GET /caja/corte-x`;
  - `GET` y `POST /caja/cortes`, `GET /caja/cortes/:id`;
  - `GET /caja/fuera-de-corte`;
  - `GET` y `POST /caja/formas-de-pago`, `PATCH /caja/formas-de-pago/:code`, `GET /caja/formas-de-pago/:code/historial`;
  - `GET` y `PUT /caja/fondo`.

  Cuerpos cerrados: un campo de más, también dentro del conteo, es un 422. Apertura, movimientos y Z usan `Idempotency-Key`. Errores de dominio:
  - 409 con `CASH_ERROR_CODES`;
  - 404 si la forma o el corte no existe;
  - 503 si la base está ocupada.

  Logs solo con ids, códigos, versiones y conteos.
- **Privacidad (DT-T2-17, PT-7):**
  - El Cajero recibe el estado en la vista `operador`, la apertura sin fondo y el Z con lo contado y la diferencia de las formas que se cuentan.
  - `GET /caja/cortes/:id` le da solo el `resultado` de su propio Z, y solo en la fecha del negocio del cierre. Si no, 403.
  - El corte X, el historial, «Fuera de corte», el catálogo y el fondo son solo de gestión.
- **Ventas:** `sales-routes.ts` recibe el catálogo y la caja.
  - Pagos con el nombre vigente de su forma; propina y asignación en el detalle.
  - Opciones con las formas activas y el estado de la caja.
  - `CashSessionClosedError` y `CashClosedDuringSaleError` dan 409 (con `cashRequired: false` no ocurren hasta el PR 3).
- **Cableado:** `api/src/server.ts` y `api/tests/support/admin.ts` crean `createCashRepository` y `createPaymentMethodRepository` sobre el mismo store de ventas. `cashRequired: false` no cambia (PT-2).
- **Cliente:** `admin-client.ts` suma 15 métodos de caja (`PATCH` para la forma de pago).
- **inventory-manager, gestión (Administrador y Gerente):**
  - entrada «Caja» en el menú y subnavegación;
  - pantallas `/caja/corte-x`, `/caja/cortes`, `/caja/cortes/:id` (detalle con anexo y esperado recalculado), `/caja/fuera-de-corte`, `/caja/formas-de-pago` (alta, edición con versión y 409, historial) y `/caja/fondo` (con historial);
  - archivos: `views/cash.ts`, `controllers/cash.ts`, y los parciales `cash-form.html` y `cash-links.html`;
  - mismos patrones del admin: tablas con `caption`, POST con redirección 303, sin JavaScript;
  - las diferencias se dicen con texto («Sobrante», «Faltante», «Cuadra»);
  - Efectivo solo se renombra: el formulario no manda ni el estado ni el conteo.
- **Punto de venta (PT-8):**
  - los campos `pago.<código>` salen de `options.paymentMethods`, con el mismo diseño y sin propina;
  - el controlador acepta cualquier `pago.<código>` válido, en el orden del formulario, hasta 12 (si hay más, 400);
  - la lista y el detalle muestran `payment.name` y la propina si la hay.
- **CA-T2-15:** la lista del día del Cajero sigue sin totales por forma; cada venta lleva sus pagos.

#### Criterios de aceptación (PR 2)

| CA | Estado | Evidencia |
|---|---|---|
| CA-T2-5 | Cumplido | API: una forma nueva aparece en las opciones y en la venta con su nombre; al desactivarla desaparece y venderla da 422; desactivar Efectivo da 409 `PAYMENT_METHOD_PROTECTED`. E2E: el cobro muestra `pago.monedero` con su etiqueta y deja de mostrarlo al desactivarla |
| CA-T2-8 (privacidad en la API) | Cumplido | Ninguna respuesta del Cajero (apertura, estado, Z, resultado) tiene `expectedCents`, `floatCents`, `salesCents`, `breakdown`, etc. El Gerente recibe el detalle con el esperado |
| CA-T2-9 | Cumplido (API y admin) | Matriz de 15 rutas × 5 roles. Cajero: 403 en X, historial, Fuera de corte, catálogo y fondo. Editor y Cocina: 403 en todo. E2E: el Cajero no ve «Caja» en el menú y recibe 403 en las 6 pantallas de gestión. Sus pantallas de operación son del PR 3 |
| CA-T2-12 | Cumplido | En el detalle del Z por la API, la suma del desglose por negocio, cajero y forma es igual a la de las líneas (5 unidades, 2 cajeros) |
| CA-T2-15 | Cumplido | La lista del Cajero solo tiene `anyDate`, `costsVisible`, `date`, `page`, `sales` y `today`, sin totales por forma |
| CA-T2-2, 3, 4, 6, 8 (pantallas) y 17 | PR 3 | Según la partición aprobada |

#### Validaciones ejecutadas

Todos los comandos, desde `restaurante/`:

- `npm run build:css`: 0.
- `npm run typecheck`: 0.
- `npm run lint`: 0, sin avisos.
- `npm test`: 0.
  - `api`: 63 archivos, 1348 pruebas.
  - `landing-pages`: 69 archivos, 935 pruebas.
  - `inventory-manager`: 22 archivos, 346 pruebas.
- `admin-sales-e2e.test.ts` (3 casos): unos 10 s, por debajo del límite de 20 s.

#### Archivos afectados

- Nuevos:
  - `restaurante/packages/contracts/cash.ts`
  - `restaurante/api/src/admin/cash-routes.ts`
  - `restaurante/api/tests/integration/admin-cash-api.test.ts`
  - `restaurante/inventory-manager/src/views/cash.ts`
  - `restaurante/inventory-manager/src/controllers/cash.ts`
  - `restaurante/inventory-manager/src/views/partials/cash-form.html` y `cash-links.html`
- Modificados:
  - `packages/core/identity/authorization.ts`
  - `packages/contracts/{admin,admin-client,index,sales}.ts`
  - `api/src/admin/{access,index,router,sales-routes}.ts`
  - `api/src/server.ts`
  - `api/tests/support/admin.ts`
  - `inventory-manager/src/{app,routes}.ts`
  - `inventory-manager/src/controllers/sale-pos.ts`
  - `inventory-manager/src/views/{index,sales,sales-pos}.ts`
  - `inventory-manager/tests/integration/{bot-access,inventory}.test.ts` (el menú ahora incluye «Caja»)
  - `landing-pages/tests/integration/admin-sales-e2e.test.ts` (un caso nuevo de gestión de caja)

#### Pruebas permanentes

Todas son funcionales: permisos, privacidad, catálogo, desglose y gestión de punta a punta.

- `admin-cash-api.test.ts`: archivo nuevo, porque no había ninguno de la caja en la API. Tiene 6 casos.
- `admin-sales-e2e.test.ts`: un caso más.
- Las dos pruebas del menú se actualizaron porque cambió el comportamiento.

#### Limpieza

- Sin bases `restaurante_test*` en el MySQL local.
- Sin procesos de Vitest ni servidores.
- Un solo worktree.
- Se borraron del scratchpad el log de pruebas y los restos del PR 1 (`checks.log`, `pr-body.md`). Se conserva `stitch-caja/`, el diseño aprobado para el PR 3.

#### Correcciones del QA del PR 2

- **DEF-005** (TRIVIAL, accesibilidad), en `restaurante/inventory-manager/src/views/cash.ts`. Dos regiones compartían el mismo nombre accesible. Se renombró uno de los dos textos, sin añadir ARIA:
  - En el corte X, la sección pasa a llamarse «Formas de pago». El `caption` de su tabla sigue siendo «Esperado por forma de pago».
  - En el detalle del Z, la sección sigue siendo «Ajustes posteriores al corte». El `caption` de la tabla del anexo pasa a «Ventas anuladas o registradas después del corte», y el párrafo previo se acortó para no repetirlo.
- **MU-6:** el caso de privacidad de `restaurante/api/tests/integration/admin-cash-api.test.ts` adelanta el reloj del arnés un día y vuelve a entrar, porque las sesiones caducan con el reloj. El Cajero recibe 403 en su propio Z y el Gerente, 200.
  - Mutante: quitar la condición de la fecha en `cash-routes.ts`. La prueba falla, así que el mutante muere.
- **MU-8:** el caso de gestión de caja de `restaurante/landing-pages/tests/integration/admin-sales-e2e.test.ts` manda el cobro con 13 campos `pago.*` de más. Recibe 400 y no se registra ninguna venta.
  - Mutante: quitar el tope de 12 en `sale-pos.ts`. La venta se registra con 303, así que el mutante muere.
- Ambos mutantes se revirtieron, y lo confirma `grep`. MU-12 queda sin prueba, por decisión del usuario.
- **Validaciones:** `npm run build:css` 0, `npm run typecheck` 0, `npm run lint` 0, `npm test` 0. Por proyecto:

  | Proyecto | Archivos | Pruebas |
  |---|---|---|
  | api | 63 | 1348 |
  | landing-pages | 69 | 935 |
  | inventory-manager | 22 | 346 |

  No hay pruebas nuevas: son aserciones nuevas dentro de casos existentes.
- **Limpieza:** no queda ninguna base `restaurante_test*` ni procesos. Hay un solo worktree. Las copias de seguridad de los mutantes se borraron.

#### Riesgos o pendientes

- **Sin obligación de caja:** `cashRequired` sigue en `false` hasta el PR 3 (PT-2). Hoy las ventas se registran aunque no haya caja abierta.
- **Rutas de operación sin pantallas:** las rutas para el Cajero (apertura, movimientos y Z) ya están en la API, pero sus pantallas llegan con el PR 3 (diseño de Stitch con los 6 ajustes). El Z del e2e se confirma con el dominio.
- **Documentación:** la de la API de caja (`arquitectura.md`, `README.md`, `.claude/CLAUDE.md` §8) queda para el PR 3, como dice la partición aprobada.
- **Ruta de un corte ajeno:** `GET /caja/cortes/:id` responde 404 a un id inexistente antes de comprobar si el corte es del Cajero. Para un Cajero, eso revela si el id existe, pero no su contenido. Recomendación: aceptarlo.
- **Rendimiento:** la gestión del catálogo busca una forma en la lista completa porque no hay `GET` por código. Son 12 activas como máximo, así que el costo es despreciable.

### PR 3. Pantallas de la caja, caja obligatoria y cobro con propina

#### Rama

`feature/REQ-F-057-ventas-caja-pantallas`, desde `main` en `356622f` (PR 2 mergeado). Sin commit ni PR en esta fase.

#### Cambios realizados

**Diseño.** Antes de implementar se revisaron `_stich_source_/` y los patrones del admin: BEM, Tailwind, `fieldset`, `field-*`, avisos y radios con `has-checked:`. Se siguió el diseño aprobado en Stitch (proyecto 7363205880969846098: abrir caja, Z y cobro) con sus 6 ajustes:

1. «Se deja en» es la forma de pago.
2. Las opciones de propina son radios con marca de selección y texto, no solo color.
3. El resultado del Z no tiene botón Imprimir y está todo en español.
4. El total contado sale sin JavaScript, y no hay pie fijo que tape campos.
5. No hay barra de navegación inferior.
6. No hay JavaScript obligatorio: el servidor calcula los totales con «Calcular total» o «Calcular totales y cambio».

No se guardó nada en `_stich_source_/`.

**Operación de la caja en `inventory-manager`** (`src/controllers/cash.ts` y `src/views/cash.ts`; rutas en `src/routes.ts`). Sirve a Cajero, Gerente y Administrador.

- `GET /caja`:
  - con la caja cerrada muestra «Abrir caja»: las tablas de billetes y monedas con sus piezas, «Otras monedas» en pesos, el subtotal por fila y el total contado, calculados en el servidor; el fondo sugerido a la vista; el aviso «Difiere del fondo sugerido por ±$X: escribe una nota.»; la nota; y los botones «Calcular total» y «Abrir caja»;
  - con la caja abierta muestra quién la abrió y cuándo, el aviso de caja olvidada (PC-4) y los enlaces. No muestra cifras (DT-T2-17).
- `POST /caja/apertura` (`review` u `open`):
  - un 409 `CASH_SESSION_OPEN` muestra la caja vigente con el aviso;
  - los errores de la API (`count.*`, `note`) se colocan junto a su campo.
- `GET|POST /caja/movimientos`: el alta (tipo, importe y motivo) y la lista sin totales. Usa PRG (redirige con 303 tras guardar). Con la caja cerrada redirige a `/caja?ok=cerrada`.
- `GET|POST /caja/corte-z`, el Z ciego:
  - banner «Cuenta sin ver lo esperado…»;
  - 1. Efectivo por denominación, y después cada forma que se cuenta por importe (las «sin conteo» no aparecen);
  - «Calcular total» y «Confirmar corte»;
  - al confirmar, 303 a `/caja/cortes/<id>?ok=corte`.
  - Los importes se leen de lo enviado, no del estado vigente, para que el reenvío del mismo Z dé el mismo cuerpo y la API devuelva su resultado (replay).
  - Si otro confirmó el Z mientras se contaba, se avisa con un 409 y nada se guarda.
- `GET /caja/cortes/<id>`: el resultado para el Cajero (contado y diferencia por forma, con icono y texto; sin imprimir) o el detalle para quien gestiona. La API decide la vista.
- Cada formulario lleva una `clave` oculta (la `Idempotency-Key`), así que un doble envío, la recarga o el botón atrás no duplican nada (comprobado en el e2e para la apertura y el Z).
- Formularios cerrados y del mismo origen: un campo desconocido, un código o una sesión imposibles, o más de 12 importes, dan 400.
- Logs con ids únicamente: `cash_opened`, `cash_open_replayed`, `cash_open_conflict`, `cash_movement_added`, `cash_movement_replayed`, `cash_cut_closed`, `cash_cut_replayed` y `cash_cut_conflict`.
- Navegación: «Caja» aparece en la cabecera para los tres roles y lleva a `/caja`. La subnavegación tiene «Caja», «Entradas y retiros» y «Corte Z»; administradores y gerentes ven además «Corte X», «Cortes Z», «Fuera de corte», «Formas de pago» y «Fondo sugerido».
- Parciales nuevos: `pages/cash-form.html`, `partials/cash-count-table.html`, `cash-count-row.html`, `cash-group.html`, `cash-total.html`, `cash-submit.html`, `cash-result-row.html`, `tip-option.html`, `sale-tip.html`, `sale-due.html` y `link-paragraph-new-tab.html`.

**Caja obligatoria (PT-2, D-T2-2).**

- `api/src/server.ts` pasa `cashRequired: true`. Sin la caja abierta, la venta responde 409 `CASH_SESSION_CLOSED`. Solo la captura diferida de Gerente o Administrador queda exenta, en «Fuera de corte» (DT-T2-10).
- El cobro del punto de venta muestra «Abre la caja para cobrar.» cuando `options.cash.open` es falso, después de los errores. El enlace «Abre la caja (se abre en otra pestaña)» lleva `target="_blank" rel="noopener"` y lo anuncia en su texto.
- Un 409 `CASH_SESSION_CLOSED` o `CASH_CLOSED_DURING_SALE` (PC-9) devuelve el cobro con lo escrito y la misma clave: «Confirmar venta» lo reintenta.
- **Desviación de DT-T2-18 («quita la opción»):** `cashRequired` se conserva en `createSaleRepository`, con `false` por defecto. La `api` y el arnés de sus pruebas la encienden. Las pruebas del dominio de ventas de T1 (`sales.test.ts`, el store Prisma) y la semilla de desarrollo siguen sin caja. Quitarla obligaría a reescribir esas pruebas para abrir una caja sin que eso proteja ningún comportamiento nuevo; el comportamiento en producción es el mismo. Si el usuario prefiere quitarla, es un cambio acotado.

**Cobro con propina y vales (DT-T2-15, PC-5, cierra DEF-004 y CA-T2-4).**

- Core: `TIP_SUGGESTION_PERCENTS` y `suggestedTips(total)` en `sale-schema.ts`, con la fórmula `floor((total × p + 50) / 100)`.
- La vista previa de la API (contrato `packages/contracts/sales.ts`) trae `tipSuggestions` para el Cajero y para quien gestiona.
- El cobro tiene un `fieldset` «Propina» con radios: «Sin propina», «10 % ($X)», «15 % …», «20 % …» y «Monto libre», más el campo de monto libre, «Se deja en» (las formas activas) y, si la API pide `tipConfirmed`, la casilla de confirmación.
- El bloque «Venta / Propina / Por cobrar» se calcula en el servidor. Los pagos ofrecen todas las formas activas del catálogo; su texto de ayuda dice que la suma debe ser el total más la propina. El botón pasó de «Calcular cambio» a «Calcular totales y cambio».
- Los errores `tip.amount`, `tip.method` y `tipConfirmed` se colocan junto a su campo. Un valor imposible en la propina da 400.
- `public/js/modules/sale-pos.js` (opcional) actualiza en vivo la propina, «Por cobrar» y lo que falta.

**Pruebas permanentes.** Todas son funcionales y están en archivos existentes.

- `api/tests/unit/cash.test.ts`: el redondeo de las sugeridas (DEF-004 y PC-5: $260 → $26/$39/$52; los medios centavos suben).
- `api/tests/integration/admin-cash-api.test.ts`: la caja obligatoria (CA-T2-3 y PT-2). El Cajero sin caja recibe 409 `CASH_SESSION_CLOSED` y no se registra la venta. La captura diferida del Gerente da 201 «Fuera de corte». Con la caja abierta, la venta entra en la sesión.
- `api/tests/integration/admin-sales-api.test.ts` y `api/tests/support/admin.ts`: se adaptaron a la caja obligatoria; el arnés abre la caja.
- `inventory-manager/tests/unit/enhancements.test.ts`: la propina en el balance en vivo.
- `landing-pages/tests/integration/admin-sales-e2e.test.ts`, con los procesos reales:
  - caso 1: el Cajero sin caja ve «Abre la caja» con el enlace en otra pestaña, y confirmar da 409 con la misma clave y sin venta; después abre la caja desde `/caja` y el recorrido de T1 sigue igual. La cabecera del Cajero ahora es «Ventas» y «Caja»;
  - caso 3: recorre CA-T2-17 de punta a punta, sin JavaScript:
    - apertura con «Calcular total», el aviso de diferencia, la nota obligatoria (422) y el doble envío, que deja una sola sesión;
    - cobro con la propina sugerida del 10 % en Vales: si los pagos solo cubren la venta, 422 con «faltan $X»; si la cubren, 303 con `tip_cents` y `tip_method`;
    - un retiro con motivo;
    - el corte X de quien gestiona, con la propina y el retiro;
    - el Z ciego, sin «Esperado», sin la diferencia ni los importes esperados, sin campo de Transferencia, con «Calcular total» y «Confirmar»;
    - el resultado «Cuadra», sin botones; el reenvío da el mismo Z y el Corte Z, con la caja cerrada, redirige;
    - el detalle para quien gestiona;
    - la subnavegación del Cajero y los 403 en la gestión.

#### Criterios de aceptación (lo que cubre el PR 3)

- **CA-T2-2:** PASS. La pantalla exige la nota si el conteo difiere del fondo sugerido, y el 422 aparece junto a la nota (e2e). La regla del dominio está probada desde el PR 1.
- **CA-T2-3:** PASS. «Abre la caja» con el enlace, y la API responde 409 (API y e2e).
- **CA-T2-4:** PASS. La sugerida del 10 % de $260 es $26 (unitaria). Pagos con propina y la diferencia indicada (core desde el PR 1, e2e con Vales).
- **CA-T2-6:** PASS. Motivo e importe se validan en la API (desde el PR 2) y el error aparece junto a su campo. La clave oculta evita duplicar el movimiento.
- **CA-T2-8:** PASS. El Cajero no ve lo esperado ni en la pantalla ni en la API (e2e y PR 2). Ve la diferencia tras confirmar, el reenvío devuelve el mismo Z y un recuento se rechaza.
- **CA-T2-17:** PASS sin JavaScript y con CSRF y sesión (e2e). Queda para la revisión manual y el QA en navegador: solo con teclado y a 360 px.
- **CA-T2-1, 5, 7, 9 a 16:** cubiertos por el PR 1 y el PR 2. Sus pruebas siguen en verde.

#### Medición R-T2-2 (evidencia; la sonda no se queda)

Sonda temporal sobre MySQL 8.4 local con la `api` real arrancada (siembra), y los repositorios del dominio sobre Prisma con `cashRequired: true`. Se borró al terminar.

Límites de la sonda:
- no incluye el HTTP;
- los 5 «cajeros» comparten el usuario administrador, con nombres distintos;
- usa el pool de 5 conexiones de su propio cliente.

| Escenario | Resultado | Objetivo |
| --- | --- | --- |
| 1 cajero × 100 ventas (con propina) | p50 ≈ 16 ms, p95 ≈ 20–22 ms, máx. ≈ 40 ms | p95 < 300 ms |
| 5 cajeros × 40 ventas, con 10 corte X y 10 entradas durante la carga, y el Z en carrera con las últimas ventas | p50 ≈ 33 ms, p95 ≈ 36–41 ms, máx. ≈ 69 ms, 0 rechazadas | p95 < 1 s, sin 503 |
| Espera del Z | ≈ 20 ms | — |
| Corte X | ≈ 9 ms en régimen y sin carga. La primera lectura de la ráfaga tardó ≈ 1.3 s: esperaba una conexión mientras el pool de la sonda abría sus 5 conexiones a la vez | — |
| `EXPLAIN` de las ventas del corte | `ref` sobre `sale_cash_session_id_cash_assignment_status_idx` (200 filas) | usa el índice |

Hubo tres ejecuciones con resultados parecidos.

#### Validaciones ejecutadas (desde `restaurante/`)

- `npm run build:css`: 0.
- `npm run typecheck`: 0.
- `npm run lint`: 0, sin errores ni avisos. `check-private-data` revisó 1023 archivos sin datos privados.
- `npm test`: 0.
  - landing-pages: 63 archivos y 1350 pruebas.
  - api: 69 archivos y 935 pruebas.
  - inventory-manager: 22 archivos y 347 pruebas.
  - `admin-sales-e2e.test.ts` tarda ≈ 10 s en local.
- Limpieza comprobada: no queda ninguna base `restaurante_test*` en el MySQL de pruebas, ningún proceso de Vitest ni del servidor, un solo worktree. La sonda y los registros temporales se borraron. Se conserva `stitch-caja` en el scratchpad (las capturas del diseño).

#### Documentación

- `restaurante/docs/arquitectura.md`: sección «Caja y corte ciego» (dominio, concurrencia y R-T2-2, store y migración, API y privacidad, pantallas) y el árbol de `sales/`.
- `restaurante/README.md`: la API de la caja, la propina y el 409 de caja cerrada en ventas, y las pantallas de «Caja» y el cobro con propina.
- `restaurante/docs/despliegue.md`: sección «Caja y corte ciego (REQ-F-057) y su vuelta atrás». Cubre la migración aditiva `ventas_caja`, que hay que abrir la caja antes del primer cobro tras desplegar, y la nota O-6: con `DATABASE_ALLOW_NEWER_SCHEMA=true` los «Vales» se ven como «Efectivo» y las ventas pierden su propina en pantalla, sin 500 y sin cambiar datos.
- `.claude/CLAUDE.md` §8: la API de la caja, la sección «Caja» del admin y el Cajero que opera la caja.

#### Archivos afectados

- **Modificados:**
  - `api/src/admin/sales-routes.ts`, `api/src/server.ts`;
  - `api/tests/integration/admin-cash-api.test.ts`, `api/tests/integration/admin-sales-api.test.ts`, `api/tests/support/admin.ts`, `api/tests/unit/cash.test.ts`;
  - `inventory-manager/public/js/modules/sale-pos.js`;
  - `inventory-manager/src/controllers/cash.ts`, `inventory-manager/src/controllers/sale-pos.ts`, `inventory-manager/src/routes.ts`;
  - `inventory-manager/src/views/cash.ts`, `inventory-manager/src/views/index.ts`, `inventory-manager/src/views/pages/sale-checkout.html`, `inventory-manager/src/views/sales-pos.ts`;
  - `inventory-manager/tests/unit/enhancements.test.ts`, `landing-pages/tests/integration/admin-sales-e2e.test.ts`;
  - `packages/contracts/sales.ts`, `packages/core/sales/sale-repository.ts` (solo el comentario), `packages/core/sales/sale-schema.ts`;
  - `docs/arquitectura.md`, `docs/despliegue.md`, `README.md` (todos bajo `restaurante/`);
  - `.claude/CLAUDE.md` y este ticket.
- **Nuevos:** los 11 parciales y páginas listados arriba, en `inventory-manager/src/views/`.
- **No se tocan ni se commitean:** `prompt.md`, `.github/hooks/` y `restaurante/inventory-manager/PRODUCT.md`.

#### Riesgos o pendientes

- **Al desplegar el PR 3, producción deja de vender hasta que alguien abra la caja.** Lo anota `despliegue.md`. El primer turno tras el despliegue debe abrirla en «Caja».
- **Desviación de DT-T2-18:** `cashRequired` se conserva como opción. Ver arriba. Requiere el visto bueno del usuario.
- **Faltan la validación visual y por teclado en un navegador real** (360 px, foco visible, lector de pantalla y axe). No se hizo en esta fase; corresponde al QA del PR 3 y a la revisión manual.
- **Límites de la sonda R-T2-2:** no incluye el HTTP. Sus cifras son de un equipo local, no de la VPS.
- **Sin JavaScript, la propina y el «Por cobrar» se recalculan con «Calcular totales y cambio»**. Al confirmar, la API siempre valida la suma.

#### Lista de revisión manual del usuario

1. Con la caja cerrada, entra como Cajero en «Nueva venta», llega al cobro y comprueba el aviso «Abre la caja para cobrar.». Su enlace debe abrir «Abrir caja» en otra pestaña sin perder el cobro.
2. En «Caja», cuenta un fondo distinto del sugerido, pulsa «Calcular total» y comprueba el subtotal por fila, el total y el aviso «Difiere…». Comprueba también que sin nota no abre, y que con nota sí abre.
3. Vuelve a la pestaña del cobro y pulsa «Confirmar venta»: se registra en la caja abierta.
4. En una venta nueva, elige la propina del 10 %. Comprueba que la marca de selección se ve, no solo el color, y que «Se deja en» lista las formas activas. Paga con Vales el total más la propina. Prueba también «Monto libre» y una propina mayor que el total, que pide la confirmación.
5. Revisa el cobro sin JavaScript: «Calcular totales y cambio» actualiza la propina, «Por cobrar» y el cambio.
6. En «Entradas y retiros», registra un retiro con motivo. Sin motivo o con importe 0 debe marcar el error junto al campo.
7. Como Cajero, en «Corte Z» comprueba que no aparece lo esperado ni ninguna cifra de ventas, y que «Transferencia» no se cuenta. Pulsa «Calcular total», confirma, y revisa el resultado: contado y diferencia por forma, con texto y no solo color, sin botón Imprimir y en español.
8. Recarga el resultado y reenvía el formulario del Z con el botón atrás: no se crea otro corte.
9. Como Gerente o Administrador, revisa el «Corte X» con la caja abierta (propina y retiro incluidos) y el detalle del Z en «Cortes Z».
10. Recorre la apertura, el cobro con propina y el Z solo con el teclado, a 360 px de ancho. Comprueba el foco visible y que nada queda tapado (no hay pie fijo ni barra inferior).
11. Como Gerente con la caja cerrada, haz una captura con otra fecha y nota: debe quedar en «Fuera de corte».

#### Correcciones del QA del PR 3 (ronda 1)

**DEF-006 (CRITICAL, CA-T2-7 y CA-T2-8): corregido.**

- **Causa:** `pesosOrZero`, en `inventory-manager/src/controllers/cash.ts`, hacía `parsePesos(raw) ?? 0`. Como `parsePesos` devuelve `undefined` para un texto inválido y `?? 0` lo convertía en 0, las comprobaciones `amount === undefined` del Z y de los movimientos nunca se cumplían.
- **Corrección:** la función ahora distingue tres casos: vacío da `null`; «0» da 0; un importe inválido da `undefined`.
- **Efecto con un importe inválido** (`1,000.00`, `1 000`, `abc`, `12.345`):
  - en el Z, en cualquier forma contada por importe, «Confirmar» responde 422 con «Escribe un importe en pesos…» junto al campo;
  - en «Entradas y retiros» pasa lo mismo;
  - lo escrito se conserva y no se llama a la API, así que no se guarda nada y la clave de idempotencia sigue libre.
- **Campos vacíos (decisión, según el ticket):**
  - una forma por importe vacía en el Z no se envía, y la API pide «Escribe el total contado de X» (422); el campo indica «Escribe 0 si no hubo»;
  - una denominación vacía cuenta 0 piezas;
  - «Otras monedas» vacía cuenta $0;
  - un movimiento sin importe se manda como 0 y la API lo rechaza con «mayor que $0», que en ese caso es el mensaje correcto.
- **Revisión del mismo patrón en los demás importes.** Todos rechazan un valor inválido y ninguno lo convierte en 0:
  - apertura (denominaciones y «Otras monedas», con `readCountFields`);
  - denominaciones del Z;
  - fondo sugerido;
  - pagos, efectivo recibido y propina libre del cobro.
  - El único otro `?? 0` sobre `parsePesos` está en la vista del cobro y solo sirve para mostrar el balance, porque el controlador valida.

**Prueba permanente.** Va en el caso 3 de `landing-pages/tests/integration/admin-sales-e2e.test.ts`, en un archivo existente:
- un movimiento con `1,000` da 422 con el error en `#f-importe-error`, conserva el valor y no crea ningún movimiento; después, el mismo formulario con `100` se guarda;
- el Z con `m.vales = 1,000.00` da 422 con el error en `#f-m-vales-error`, conserva el valor, no crea ningún corte y la caja sigue abierta; después, la misma clave confirma el Z correcto.
- **Mutante verificado:** con `return amount ?? 0;` la prueba falla («Escribe un importe mayor que…» en lugar de «Escribe un importe en pesos»). Restaurado el código, pasa.

No hay pruebas para M3 ni M7, por indicación del coordinador.

**Validaciones:**
- `npm run build:css`, `npm run typecheck` y `npm run lint`: 0.
- `npm test`: 0 (landing-pages 1350, api 935 e inventory-manager 347).
- Limpieza comprobada: no quedan bases `restaurante_test*` ni procesos, hay un solo worktree y la copia temporal del mutante se borró.

## QA Action Plan — PR 1

### Objetivo

Validar con evidencia que el PR 1 (dominio y persistencia de la caja) cumple la parte de los CA que le toca según el Technical Action Plan y PT-1 a PT-8, que la migración `20261210115002_ventas_caja` es aditiva y segura sobre datos de T1 (también al volver al código de `main`), que la concurrencia en MySQL real no deja sesiones dobles, ventas en dos sesiones o en ninguna, huecos de folio ni bloqueos mutuos, y que no hay regresión en T1 ni en el resto del monorepo.

Base: rama `feature/REQ-F-057-ventas-caja-corte-ciego`, árbol sin commit sobre `main` `bd63ba3`. Sin navegador: el PR 1 no tiene pantallas. NotebookLM no está disponible como herramienta en este agente: no se consultó. Código explorado con CodeGraph (`cash-math`, `cash-repository`, `payment-method-repository`, `sale-repository` (`placeSale`, `checkPayments`, `checkTotals`), `prisma-cash`, `sales-store`); el blast radius de `placeSale`, `checkTotals` y `lockCashSession` alcanza `prisma-sales.test.ts`, `admin-sales-e2e.test.ts` y las pruebas de ventas de `api/`.

### Requisito bajo prueba

PR 1 del Technical Action Plan: catálogo de formas de pago (DT-T2-1 a DT-T2-3), fondo sugerido (DT-T2-4), sesión única (DT-T2-5), conteos (DT-T2-6), asignación de la venta y captura diferida (DT-T2-7, DT-T2-10), candados (DT-T2-8), PC-9 (DT-T2-9), Z inmutable y anexo (DT-T2-11), cálculo único (DT-T2-12), Z idempotente (DT-T2-13), movimientos (DT-T2-14), propina (DT-T2-15), encendido gradual `cashRequired: false` (DT-T2-18), fecha del negocio de la sesión (DT-T2-19), RT-1 (`toSale` y `paymentSchema`) y la regla de lint de inmutabilidad. Las rutas, permisos y privacidad en la API (DT-T2-16, DT-T2-17, DT-T2-20) son del PR 2; las pantallas, del PR 3.

### Criterios de aceptación (cada uno → pruebas que lo cubren)

En el PR 1 se valida el **núcleo** (core en memoria y MySQL). Lo que depende de rutas o pantallas se registra como «PR 2» o «PR 3», no como PASS.

| CA / PT | Qué se valida en el PR 1 | Pruebas |
| --- | --- | --- |
| CA-T2-1 | Una sola sesión abierta, también con aperturas simultáneas | F-1, N-1, C-1, MU-14 |
| CA-T2-2 | Nota obligatoria si el contado ≠ sugerido; diferencia −$50 guardada | F-2, N-2, L-4, MU-10 |
| CA-T2-3 | Con `cashRequired: true`, sin sesión → `CashSessionClosedError` (409 en el PR 2); con `false`, venta «anterior a la caja» | F-3, N-3 |
| CA-T2-4 | Total $260, propina $26 en Tarjeta, pagos $286; diferencia en el texto; PT-4; PC-6; PC-5 (redondeo mitad hacia arriba) | F-4, N-4, L-5, MU-8, MU-9, MU-25 |
| CA-T2-5 | Forma nueva se cobra; desactivada se rechaza en la venta y sigue en el Z (PC-12); Efectivo protegido; PT-5 (tope 12, modos, reactivación) | F-5, N-5, L-6, C-6, MU-17, MU-18 |
| CA-T2-6 | Movimiento sin motivo o importe ≤ 0 se rechaza; misma clave → uno; sin sesión → error | F-6, N-6, C-4 |
| CA-T2-7 | Esperado $3 800 y faltante $50 con las cifras del CA | F-7, MU-1 a MU-4 |
| CA-T2-8 | Núcleo: reenvío del mismo Z, recuento rechazado, clave con otro cuerpo rechazada; el dominio no expone lo esperado por ninguna ruta del PR 1 | F-8, N-8, C-3, PR-1 a PR-3 |
| CA-T2-10 | Venta concurrente con el Z: en la sesión o rechazada (PC-9), nunca en dos ni en ninguna; folio sin huecos; reintento con la misma clave → una venta en la sesión nueva | C-2, C-7, MU-13 |
| CA-T2-11 | Anular tras el Z no cambia las cifras guardadas; el anexo muestra la anulación y el esperado recalculado | F-11, C-5, MU-5, MU-20 |
| CA-T2-12 | El desglose por negocio y cajero suma el total del Z | F-12, L-9 |
| CA-T2-13 | Sesión 22:00 → 01:30 conserva la fecha del negocio de apertura; PC-4 (`staleSince`) | F-13, L-7, MU-22, MU-23 |
| CA-T2-14 | Captura diferida: sesión abierta, anexo de un Z, «Fuera de corte» (solo con `cashRequired: true`), PT-1 | F-14, L-8, C-8, MU-6, MU-7 |
| CA-T2-16 | Las ventas de T1 conservan su forma tras la migración; las pruebas existentes pasan | M-1 a M-4, R-1 a R-3 |
| PT-1 | Ventas de T1 y anteriores a encender la caja quedan con `cash_assignment` NULL y fuera de «Fuera de corte» | M-2, F-14 |
| PT-2 | `api/src/server.ts` pasa `cashRequired: false`; sin sesión se vende como en T1 | F-3, R-2 |
| PT-3 | Apertura no ciega: el estado del dominio lleva el fondo sugerido | F-2 |
| PT-4 | Propina no mayor que el pago de su forma, con el texto del ticket | N-4 |
| PT-5 | Tope 12 activas, modo importe ↔ sin conteo (nunca denominaciones), reactivación, el Z guarda el modo | F-5, N-5, L-6 |
| PT-6 | Semilla del fondo sugerido en $0 | M-1 |
| PT-7 | Núcleo: lista de movimientos sin totales en el dominio (el filtrado por rol es del PR 2) | F-6 |
| PT-8 | El punto de venta conserva la lista fija hasta el PR 2; la lista y el detalle muestran el nombre con `salePaymentLabel` | R-4 |

CA-T2-9, CA-T2-15 y CA-T2-17 no aplican al PR 1 (PR 2 y PR 3).

### Riesgos identificados

Observaciones del análisis, que Q2 confirma o descarta con evidencia (aún no son defectos):

- **O-1. Sugerencia de propina (PC-5).** No encontré en `packages/core/sales/` la función que calcula las sugerencias del 10, 15 y 20 % (`floor((total × p + 50) / 100)`, DT-T2-15), y el Implementation Result da CA-T2-4 como «núcleo cumplido». Si en Q2 se confirma que no existe, se decide si es del PR 1 (defecto) o del PR 3 (partición no explícita; pregunta al usuario).
- **O-2. `saleCount` del desglose.** `computeCut` suma 1 por cada pago, no por venta: una venta con dos formas cuenta dos veces en el desglose y la suma de `saleCount` del desglose no coincide con `saleCount` del Z. CA-T2-12 habla de importes; se verifica y, si hay discrepancia, se clasifica (defecto o ambigüedad de qué significa «número de ventas» por forma).
- **O-3. Carrera con `cashRequired: false`.** Si la venta lee la sesión abierta y, al obtener el candado, la encuentra cerrada, se guarda sin sesión (NULL) en vez de rechazarse. En el PR 1 no hay ruta para abrir la caja, así que no afecta a producción; se documenta para el PR 3 (donde `cashRequired` pasa a `true`).
- **O-4. `ON UPDATE CASCADE` en las llaves foráneas a `payment_method.code`.** Si algún camino cambiara un `code`, se reescribirían pagos históricos y cortes. Se verifica que ningún camino del dominio ni del store actualiza `code` y que la regla de lint no lo cubre (hallazgo informativo).
- **O-5. Alcance de la regla de lint.** Solo detecta llamadas a los delegados de Prisma; un `$executeRaw` con `UPDATE` o `DELETE` sobre las tablas de la caja no lo detectaría. Se busca en el código.
- **O-6. Vuelta atrás.** El código de `main` lee la forma con `oneOf(..., 'efectivo')` y valida la respuesta con `z.enum`: una venta pagada con «Vales» (aceptada por la API del PR 1) se leería como Efectivo y su detalle respondería 500 tras un *rollback*. Se mide el impacto real.
- **O-7.** `prompt.md` (sin seguimiento, en la raíz) no pertenece al ticket y no debe entrar en el commit.
- **O-8.** La documentación (`despliegue.md`: migración aditiva y orden) queda para el PR 3, como dice el plan aprobado. Se registra, no se juzga.
- Riesgos del ticket: R-T2-2 (candados en hora pico; se mide en el PR 3, aquí solo `EXPLAIN`), R-T2-3 (migración), RT-8 (esperado negativo por retiros), RT-9 (desbordamiento), RT-10 y RT-13 (límite del minuto).

### Pruebas funcionales

Core en memoria (sondas `qa-req-f-057-pr1-*` en `api/tests/unit/`, A-2) y repetidas en MySQL cuando dependen del store de Prisma (sondas en `landing-pages/tests/integration/`, A-1):

- **F-1.** Abrir con conteo; reenvío con la misma clave y cuerpo → misma sesión, `replayed: true`; segunda apertura con otra clave → `CashSessionOpenError` con quién y cuándo.
- **F-2.** Fondo sugerido $1 000: contar $950 sin nota → error en `note` con el texto de la diferencia; con nota → abre, guarda contado, sugerido y la diferencia −$50. `state()` lleva el fondo sugerido (PT-3). Cambio del fondo con versión e historial (antes, después, quién, cuándo); mismo valor no crea historial.
- **F-3.** `cashRequired: true` sin sesión → `CashSessionClosedError`; `false` sin sesión → venta con `cashAssignment` NULL; con sesión abierta → `sesion`. Confirmar que `api/src/server.ts` pasa `false`.
- **F-4.** Venta de $260, Efectivo $200 + Tarjeta $86, propina $26 en Tarjeta: `total_cents` 26000, `tip_cents` 2600, `tip_method` tarjeta; el Kardex y el costo de la venta no cambian respecto a la misma venta sin propina (RN-T2-3); X: ventas en Tarjeta $60, propinas en Tarjeta $26. Sugerencias del 10, 15 y 20 % (si existe el cálculo, O-1).
- **F-5.** Alta de una forma (código generado, inmutable; nombre único sin distinguir mayúsculas), cobro con ella, desactivación → la venta la rechaza (422 en `payments.N.method`) pero el X y el Z de una sesión que ya la tenía la muestran (PC-12); reactivación; renombre y cambio de modo con historial; el Z guarda el nombre y el modo de ese momento.
- **F-6.** Entrada, retiro y pago de propinas con motivo; `movements()` de la sesión abierta sin totales; reenvío idempotente.
- **F-7.** Escenario literal de CA-T2-7 → esperado en efectivo 380000 y diferencia −5000; incluye además un pago de propinas para comprobar la resta (el ejemplo del CA no lo tiene).
- **F-8.** Z: cierra la sesión (`open_slot` NULL, `cerrada`, quién y cuándo), guarda líneas, desglose y conteo; reenvío con la misma clave → mismo Z; otra clave → `CashAlreadyCutError`; `sessionId` ajeno → `CashSessionMismatchError`; después se puede abrir una sesión nueva.
- **F-11.** Anular una venta en efectivo de un Z cerrado: `cash_cut*` idéntico byte a byte antes y después (consulta SQL), una fila `anulacion` en el anexo y esperado recalculado = guardado − pagos. Anular una venta de la sesión abierta no escribe anexo y sale en anuladas (PC-11).
- **F-12.** Sesión con ventas de dos negocios y dos cajeros, con pagos mixtos y propinas: la suma del desglose (ventas + propinas) por forma es igual a la línea de esa forma, y la suma total, al total del Z.
- **F-13.** Con `now` simulado: abrir a las 22:00 y cerrar a la 01:30 del día siguiente en `America/Mexico_City` → `businessDate` de la apertura; al día siguiente, `staleSince` lleva la fecha.
- **F-14.** Captura diferida con `cashRequired: true` y `false`: dentro de la sesión abierta → `sesion`; dentro de un Z cerrado → `anexo` con su registro; fuera de todas → `fuera_de_corte` (solo con `true`; con `false`, NULL). `outOfCut()` no lista las ventas NULL (PT-1).

### Pruebas negativas y casos límite

- **N-1.** Clave de apertura reutilizada con otro cuerpo → `CashKeyReusedError`; `requestId` fuera de `^[A-Za-z0-9_-]{16,64}$` → error.
- **N-2.** Nota en blanco o solo espacios con diferencia → rechazo; nota de 400 caracteres (puntos de código, con emoji y acentos) → OK; 401 → rechazo.
- **N-3.** Denominación desconocida, piezas negativas, decimales, texto, 10 000 → error en el campo; «Otras monedas» > 999 999 → error.
- **N-4.** Pagos que no suman total + propina por un centavo de más y de menos → texto con «faltan $0.01» / «sobran $0.01»; propina en una forma sin pago; propina mayor que el pago de su forma (PT-4, texto «supera el pago en Tarjeta»); propina > total sin `tipConfirmed` → error, con él → OK; propina negativa o decimal; dos pagos en la misma forma; forma desconocida; forma inactiva; 13 pagos.
- **N-5.** Desactivar Efectivo, cambiar su modo, pasar otra forma a «denominaciones» → `PaymentMethodProtectedError`/error; nombre duplicado con otras mayúsculas o en NFD; nombre de 41 caracteres; nombre vacío o con caracteres de control; versión vieja → conflicto.
- **N-6.** Movimiento con importe 0, negativo, decimal, > `SALE_MAX_TOTAL_CENTS`; motivo vacío, de espacios o de 401 caracteres; tipo desconocido; sin sesión → `CashSessionClosedError`; clave reutilizada con otro cuerpo.
- **N-8.** Z sin conteo de una forma que se cuenta (incluida una inactiva con cobros) → error en su campo; conteo de una forma «sin conteo» (se ignora o se rechaza: se documenta); Z sin sesión abierta; clave de Z con otro cuerpo.
- **L-1. BIGINT (RT-9).** Apertura con 9 999 piezas de cada denominación y $9 999.99 en otras → total 1 909 309 149 centavos guardado y leído exacto; Z con un esperado y un contado mayores que 2 147 483 647 (fondo máximo + entradas) → `cash_cut`, `cash_cut_line` y diferencias guardados y leídos sin pérdida, también negativos.
- **L-2. SMALLINT.** 9 999 piezas en `cash_count_line.pieces`.
- **L-3.** Esperado negativo por retiros (RT-8): se guarda y la diferencia es correcta.
- **L-4.** Contado igual al sugerido sin nota → OK; sugerido $0 (semilla) y contado > 0 sin nota → pide nota (PT-6).
- **L-5. Redondeo PC-5** (si existe el cálculo): 260 → 26.00; 255 al 15 % → 38.25; 5 centavos al 10 % → 1 centavo; 15 al 10 % → 2; 25 al 10 % → 3 (mitad hacia arriba, no al par).
- **L-6.** 12 formas activas → la 13.ª se rechaza, también al reactivar; código generado de un nombre con acentos, «ñ», símbolos o solo no ASCII; choque de códigos → sufijo numérico; código ≤ 16 y conforme al patrón.
- **L-7.** Lunes con sesión abierta; cambio de día a medianoche con sesión abierta.
- **L-8. Límites de intervalo (DT-T2-10, RT-13).** `sold_at` = `opened_at` → sesión; = `closed_at` → no es de esa sesión; sesión abierta a las 10:00:30 y captura de las 10:00 → no cae en ella.
- **L-9.** Desglose con O-2 (venta con dos formas): comparar `saleCount` del desglose con el del Z.
- **L-10.** Anular dos veces la misma venta de un Z cerrado → un solo registro en el anexo; anular una venta que fue al anexo por captura diferida → dos registros (`captura_diferida` y `anulacion`) y delta neto 0.

### Pruebas de integración (MySQL real, concurrencia)

Sondas en `landing-pages/tests/integration/` con `makeDatabase()`/`makeScratchDatabase()` (A-1). Cada carrera se ejecuta 5 veces; en cada una se comprueba también que no hay error 1213 (*deadlock*) ni 1205, y al final `SHOW ENGINE INNODB STATUS` sin «LATEST DETECTED DEADLOCK» nuevo.

- **C-1.** 10 aperturas simultáneas con claves distintas → una sesión; las demás `CashSessionOpenError`. 5 simultáneas con la misma clave → una sesión y reenvíos.
- **C-2.** 12 ventas en paralelo con un Z en medio: cada venta queda en la sesión cortada (y entra en el Z) o se rechaza con `CashClosedDuringSaleError`/`CashSessionClosedError` (con `cashRequired: true`); ninguna con sesión y fuera del Z; folios consecutivos sin huecos; `saleCount` del Z = ventas con esa sesión. Repetir con `cashRequired: false` para documentar O-3.
- **C-3.** Dos Z simultáneos con claves distintas → uno y `CashAlreadyCutError`; con la misma clave → un Z y un reenvío.
- **C-4.** Movimientos en paralelo con el Z: cada uno entra en el esperado del Z o se rechaza sin sesión; misma clave en paralelo → uno.
- **C-5.** Anulaciones en paralelo con el Z: cada venta anulada cuenta como anulada en el Z o aparece en el anexo, nunca en los dos ni en ninguno.
- **C-6.** Dos altas de forma en paralelo con 11 activas → solo una; dos renombres al mismo nombre → uno.
- **C-7. PC-9.** Venta rechazada por el Z, apertura de una sesión nueva y reintento con la misma clave → una sola venta, en la sesión nueva, con su folio siguiente.
- **C-8.** Captura diferida en paralelo con el Z: queda en la sesión (y en el Z) o en el anexo de ese Z, nunca rechazada.
- **C-9.** Mezcla (ventas, anulaciones, movimientos, X y un Z) durante unos segundos: sin 1213, folio sin huecos, y el Z cuadra con un recálculo independiente en SQL.

### Migración y vuelta atrás (CA-T2-16, R-T2-3, O-6)

En bases desechables `restaurante_test_qa_pr1_*` (A-3):

- **M-1.** Aplicar las migraciones de `main` hasta `ventas`; sembrar ventas de T1 (vigentes y anuladas, con efectivo, tarjeta, transferencia y pagos mixtos) y sus documentos del Kardex; aplicar `ventas_caja`. Comprobar: mismo número de ventas y pagos y misma forma por pago (comparación fila a fila antes/después); `cash_assignment` y `cash_session_id` NULL, `tip_cents` 0; 4 formas sembradas con su modo; `cash_setting` = 0 (PT-6); llaves foráneas e índices presentes; colación `utf8mb4_es_0900_as_cs` en las 11 tablas.
- **M-2.** `outOfCut()` vacío sobre esos datos (PT-1).
- **M-3.** Una venta nueva de la rama sobre esa base, sin sesión, con `cashRequired: false`, y su lectura.
- **M-4.** `prisma migrate status` y un intento de pago con un código inexistente directo en SQL → la llave foránea lo rechaza.
- **RB-1.** Con el código de `main` (worktree, A-5) sobre la base ya migrada: `prisma migrate status`/`deploy` (¿falla por una migración aplicada que no conoce?), y la suite de ventas de `main` (`prisma-sales.test.ts`, `admin-sales-e2e.test.ts`) apuntando al esquema migrado, si el soporte lo permite; si no, un script con el store de `main`: crear, listar, ver y anular una venta de T1.
- **RB-2.** Con el código de `main`, leer una venta pagada con «Vales» y otra con propina creadas por la rama: forma de pago leída y respuesta HTTP del detalle y de la lista en la `api` de `main` (A-6). Se documenta el impacto de O-6.

### Inmutabilidad y regla de lint

- **I-1.** Con un archivo temporal en `packages/db/src/` (borrado al terminar), `npx eslint` sobre `tx.cashCut.update`, `cashCutLine.deleteMany`, `cashMovement.upsert`, `cashCutAdjustment.update`, `paymentMethodChange.update`, `cashSettingChange.delete`, `cashSession.delete` y `paymentMethod.deleteMany` → error con el mensaje de la regla; `cashSession.updateMany` y `paymentMethod.update` → permitidos (los usa el dominio).
- **I-2.** Búsqueda de `$executeRaw`/`$queryRaw` con `UPDATE` o `DELETE` sobre las tablas de la caja (O-5), y de cualquier escritura de `code` en `payment_method` (O-4).
- **I-3.** Ningún método del dominio modifica `cash_cut*` ni reabre una sesión: tras F-11 y C-5, `cash_cut*` igual (huella SQL de las filas).

### Privacidad (dominio)

- **PR-1.** Ninguna ruta de la `api` del PR 1 llama a `createCashRepository` (CodeGraph de los consumidores y `api/src/admin/router.ts`).
- **PR-2.** Respuestas de ventas existentes (`/api/v1/admin/ventas`, lista y detalle, con el Cajero y el Gerente) sin campos de la caja (fondo, esperado, totales por forma); el esquema de respuesta del Cajero sigue descartando lo que no declara. Se ejecuta con las pruebas existentes de la API y una sonda de A-2 con `startAdmin`.
- **PR-3.** Qué devuelve cada método del dominio que usará el Cajero en el PR 2 (`state`, `open`, `addMovement`, `movements`, `close`): se documenta qué campos llevan lo esperado (por ejemplo, `close` devuelve las líneas con `expectedCents`), para que el PR 2 lo filtre según DT-T2-17. Es un insumo del PR 2, no un defecto del PR 1 (el dominio «no conoce los roles», DT-T2-17).
- **PR-4.** El código nuevo no registra importes, contados, esperados, diferencias ni motivos (búsqueda de llamadas al logger en los archivos nuevos y modificados).

### Pruebas de performance

- **PF-1.** Informativa (R-T2-2 se mide en el PR 3): `EXPLAIN` de la consulta de `cutSales` y de `outOfCut` sobre una base de A-3 con unas 2 000 ventas → usan `sale_cash_session_id_cash_assignment_status_idx` y `sale_cash_assignment_business_date_idx`. Duración de `prisma-cash.test.ts` en tres ejecuciones (< 20 s).

### Pruebas de regresión

- **R-1.** Desde `restaurante/`: `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` en 0, con los conteos por app.
- **R-2.** Ninguna prueba existente se modificó (`git status`/`git diff --stat` de `*/tests/`); las de T1 (ventas, Kardex, inventario, reportes) pasan.
- **R-3.** Las pruebas nuevas `api/tests/unit/cash.test.ts` y `landing-pages/tests/integration/prisma-cash.test.ts` pasan y son funcionales (`.claude/rules/testing.md`); se revisa que no dupliquen pruebas existentes.
- **R-4.** `inventory-manager/src/views/sales.ts`: lista y detalle muestran «Efectivo», «Tarjeta», «Transferencia», «Vales», y el código para una forma nueva (pruebas existentes de `inventory-manager` y una sonda con el doble de la API, A-2); el punto de venta sigue con la lista fija (PT-8).
- **R-5.** Diffs de `.claude/docs/done/REQ-F-049-*.md` y `REQ-F-056-*.md`: solo la edición mínima de «Épica» y «Cambio pendiente», estados sin cambiar.

### Pruebas automatizadas (existentes y sondas temporales)

- Existentes: toda la suite (R-1), con atención a `cash.test.ts`, `prisma-cash.test.ts`, `prisma-sales.test.ts`, `admin-sales-e2e.test.ts`, `sales.test.ts` y `migrations-collation.test.ts`.
- Sondas temporales con prefijo `qa-req-f-057-pr1-`, borradas al terminar y nunca commiteadas. Si una sonda encuentra un defecto o un caso de lógica sin cubrir, se propone como prueba permanente funcional al usuario.
- **Mutaciones** (copia desechable, A-4). Cada mutante se aplica solo, se ejecutan `cash.test.ts`, `prisma-cash.test.ts`, `sales.test.ts` y `prisma-sales.test.ts`, y se revierte. Un mutante vivo es un hueco de cobertura que se informa (no un defecto del producto):
  - MU-1 quitar `− tipPayoutsCents` del esperado en efectivo; MU-2 `+ entriesCents` → `−`; MU-3 contar las anuladas en el esperado; MU-4 `salesCents` sin restar la propina;
  - MU-5 invertir el signo del anexo; MU-6 `>=` → `>` en `soldAt ≥ openedAt`; MU-7 intervalo cerrado `<=` en `closedCashSessionAt` (memoria y Prisma);
  - MU-8 propina `>` → `>=` contra el pago de su forma; MU-9 quitar la confirmación de PC-6; MU-10 quitar la nota obligatoria; MU-11 tope de piezas 9 999 → 10 000; MU-12 tope de «Otras monedas» + 1;
  - MU-13 quitar el candado compartido de la venta (C-2 repetida 5 veces); MU-14 no poner `open_slot` en NULL al cerrar; MU-15 quitar la comprobación de huella del reenvío del Z; MU-16 quitar `CashAlreadyCutError`;
  - MU-17 quitar la protección de Efectivo; MU-18 tope de activas 12 → 13; MU-19 quitar el rechazo del pago duplicado; MU-20 no escribir el anexo al anular tras el Z;
  - MU-21 reintroducir `oneOf(..., 'efectivo')` en `toSale` (RT-1); MU-22 fecha del negocio de la sesión calculada al cerrar; MU-23 `staleSince` con `<=`; MU-24 sacar la propina de la huella de idempotencia de la venta; MU-25 redondeo de PC-5 al par o truncado (si existe, O-1).

### Evidencia requerida

Salida de cada comando (código de salida, conteos y duraciones); resultado por caso de F-*, N-*, L-*, C-* (con las 5 repeticiones), M-*, RB-*, I-* y PR-*; consultas SQL de antes y después de la migración y de la huella de `cash_cut*`; tabla de mutantes (muerto o vivo, y qué prueba lo mata); `EXPLAIN` de PF-1; y la comprobación final de limpieza (bases `restaurante_test*`, procesos, puertos, `git worktree list`, copias y sondas).

### Autorizaciones que se piden (cada una por separado; no se heredan de T1)

- **A-1.** Sondas temporales en `restaurante/landing-pages/tests/integration/` (`qa-req-f-057-pr1-*.test.ts`) contra MySQL real con `makeDatabase()`/`makeScratchDatabase()`, borradas al terminar.
- **A-2.** Sondas temporales **fuera** de `landing-pages/tests/`: en `restaurante/api/tests/unit/` y `restaurante/api/tests/integration/` (core en memoria y `startAdmin` para PR-2), y en `restaurante/inventory-manager/tests/` (R-4), con el mismo prefijo, borradas al terminar. Sin A-2, F-* y N-* se hacen en MySQL con A-1 y PR-2/R-4 se apoyan solo en las pruebas existentes.
- **A-3.** Bases desechables `restaurante_test_qa_pr1*` en el MySQL de pruebas (127.0.0.1), además de las de `makeDatabase()`, para M-*, RB-*, L-1 y PF-1, borradas al terminar tras comprobar su prefijo.
- **A-4.** Copia desechable del árbol `restaurante/` en el scratchpad (clon APFS con sus `node_modules`) para MU-1 a MU-25, borrada al terminar.
- **A-5.** `git worktree` temporal de `main` (`bd63ba3`) en el scratchpad con `npm ci` (descarga paquetes del registro de npm) y `prisma generate`, para RB-1 y RB-2; se retira con `git worktree remove` al terminar.
- **A-6.** Levantar en 127.0.0.1, en puertos libres, la `api` de `main` (worktree de A-5) y la de la rama contra una base de A-3, para RB-2 y PR-2; se detienen al terminar.

No se usa navegador ni servicios externos (aparte de la descarga de `npm ci` de A-5). No se modifica código de producción.

### Criterios de aprobación

- CA-T2-1, 7, 10, 11, 12, 13, 14 y 16 en PASS con evidencia; CA-T2-2, 3, 4, 5, 6 y 8 en PASS en su núcleo, con lo que falta registrado como «PR 2» o «PR 3».
- C-1 a C-9 sin sesiones dobles, ventas en dos sesiones o en ninguna (con `cashRequired: true`), huecos de folio ni errores 1213 en las 5 repeticiones.
- M-1 sin pérdida de formas de pago; RB-1 y RB-2 documentados (si la vuelta atrás rompe ventas de T1, es defecto; O-6 sobre ventas con «Vales» se clasifica con su impacto).
- `npm run build:css`, `typecheck`, `lint` y `npm test` en 0; ninguna prueba existente modificada; `prisma-cash.test.ts` < 20 s.
- Lint de inmutabilidad efectivo (I-1).
- Ningún defecto BLOCKER ni CRITICAL; los MAJOR, con decisión del usuario; O-1 y O-2 resueltos como PASS, defecto o pregunta. Los mutantes vivos se informan como huecos.
- Limpieza verificada.

## QA Report — PR 1

### Ronda

1 (2026-12-10). Rama `feature/REQ-F-057-ventas-caja-corte-ciego`, árbol sin commit sobre `main` `bd63ba3`. Plan aprobado («Aprobar plan»), con A-1 a A-6 autorizadas. Sin navegador. No se modificó código de producción. NotebookLM no está disponible en este agente; el código se exploró con CodeGraph.

### Pruebas ejecutadas

- **R-1, regresión completa** (desde `restaurante/`, antes de crear sondas): `npm run build:css` 0, `npm run typecheck` 0, `npm run lint` 0 (sin avisos; `check-private-data`: 1007 archivos) y `npm test` 0.
  - api: 62 archivos y 1341 pruebas.
  - landing-pages: 69 archivos y 933 pruebas.
  - inventory-manager: 22 archivos y 346 pruebas.
- **Sonda de core en memoria** (A-2, `api/tests/unit/qa-req-f-057-pr1-core.test.ts`, borrada): 23 casos (O-1, O-2, F-2, F-5, F-7, F-11, F-14, N-1 a N-8, L-1, L-3, L-6 a L-10, MU-6 y MU-24). Todos pasan salvo las observaciones que se anotan abajo.
- **Sonda MySQL** (A-1, `landing-pages/tests/integration/qa-req-f-057-pr1-mysql.test.ts`, borrada): C-1 a C-9, O-3, F-4, L-1, L-2 y PF-1, con 5 rondas por carrera.
  - Los interbloqueos se contaron envolviendo `prisma.$transaction`, porque el store los reintenta solo. `INNODB_METRICS` exige el privilegio PROCESS, que el usuario de pruebas no tiene.
- **Migración y vuelta atrás** (A-3, A-5 y A-6): base `restaurante_test_qa_pr1_mig`, worktree de `main` con `npm ci` y `prisma generate`, y las `api` de `main` (puerto 3191) y de la rama (3192).
- **Lint de inmutabilidad (I-1):** archivo temporal en `packages/db/src/`, borrado.
- **Mutaciones** (A-4): MU-1 a MU-24 sobre un clon APFS del árbol, borrado al terminar.
- **Duración de `prisma-cash.test.ts`:** 3.98 s, 3.93 s y 3.99 s (menos de 20 s).

### Criterios de aceptación

| CA / PT | Resultado | Evidencia |
| --- | --- | --- |
| CA-T2-1 | PASS | C-1, 5 rondas: 10 aperturas simultáneas con claves distintas dejan una sola sesión y 9 `CashSessionOpenError`; 5 con la misma clave dejan una apertura nueva y 4 reenvíos (`replayed: true`); 0 interbloqueos |
| CA-T2-2 (núcleo) | PASS | Prueba permanente CA-T2-2. N-2: nota en blanco rechazada, 400 puntos de código aceptados y 401 rechazados. L-4: el contado igual al sugerido abre sin nota; con el sugerido en $0 (PT-6) y un contado mayor, pide la nota |
| CA-T2-3 (núcleo) | PASS | Con `cashRequired: true` y sin sesión, `CashSessionClosedError`; la captura diferida no se rechaza y va a `fuera_de_corte`. `api/src/server.ts` pasa `cashRequired: false` (PT-2). El 409 HTTP y «Abre la caja» son del PR 2 y el PR 3 |
| CA-T2-4 (núcleo) | PASS parcial, pendiente del PR 3 | Total, propina, PT-4 y PC-6 pasan (prueba permanente y N-4, incluido ±1 centavo con el texto «faltan» o «sobran $0.01»). F-4 en MySQL: con propina, el total, el costo y el documento del Kardex son iguales que sin ella. **La sugerencia del 10/15/20 % (PC-5) no existe en el código (O-1)**: queda pendiente con el cobro del PR 3, ver DEF-004 |
| CA-T2-5 (núcleo) | PASS | Prueba permanente CA-T2-5. F-5: reactivar, renombrar y cambiar de modo con historial; el Z guarda el nombre y el modo de su momento. PC-12: una forma inactiva con cobros es obligatoria en el Z. N-5 y L-6: tope de 12 activas, también al reactivar. C-6: dos altas simultáneas con 11 activas dejan una sola; dos renombres simultáneos al mismo nombre (sin distinguir mayúsculas) dejan uno |
| CA-T2-6 (núcleo) | PASS | Prueba permanente CA-T2-6. N-6: importes 0, −1, 1.5, «10.5» y mayores que el tope rechazados; motivo de 401 caracteres rechazado; tipo desconocido rechazado; clave reutilizada → `CashKeyReusedError`. C-4: 4 envíos simultáneos con la misma clave dejan un movimiento |
| CA-T2-7 | PASS | Prueba permanente: esperado $3 800 y faltante $50. F-7: el pago de propinas se resta (126 000 = 100 000 + 30 000 − 4 000) |
| CA-T2-8 (núcleo) | **FAIL parcial** | Los reenvíos secuenciales con la misma clave, el recuento con otra clave (`CashAlreadyCutError`) y la clave con otro cuerpo (`CashKeyReusedError`) pasan. **El doble envío simultáneo con la misma clave falla en 5 de 5 rondas: DEF-001** |
| CA-T2-10 | PASS | C-2, 5 rondas, con receta y Kardex: en cada ronda 6 ventas quedan en la sesión y 6 se rechazan (4 `CashClosedDuringSaleError` y 2 `CashSessionClosedError`). Ninguna venta queda sin sesión. `saleCount` del Z = ventas de la sesión. Folios 1 a 59 sin huecos. `verifyKardex` sin incidencias. 0 interbloqueos. C-7: los 30 rechazados, reenviados con su misma clave tras reabrir, crean una sola venta cada uno, en la sesión nueva, y su segundo reenvío es `replayed`. C-9 (ventas, anulaciones, movimientos, X y Z mezclados, 5 rondas): el Z coincide con un recálculo SQL independiente; folios 1 a 70 sin huecos; 0 interbloqueos |
| CA-T2-11 | PASS | Prueba permanente. C-5, 5 rondas: cada anulación concurrente con el Z queda como anulada en el Z o en su anexo, nunca en los dos (con retraso 0: 8 en el anexo; con retrasos de 5 a 80 ms: 8 en el Z). I-3: la huella SQL de `cash_cut`, `cash_cut_line`, `cash_cut_breakdown` y del conteo no cambia tras anular. L-10: anular dos veces escribe una sola fila; anular una captura diferida que fue al anexo deja `captura_diferida` y `anulacion`, con delta neto 0 |
| CA-T2-12 | PASS (importes) | Prueba permanente y C-9: el desglose suma el total. Observación O-2 sobre el número de ventas del desglose (pregunta 2) |
| CA-T2-13 | PASS | Prueba permanente. L-7: lunes 23:59 sin aviso; a las 00:00 `staleSince` = la fecha de apertura, y sigue así días después |
| CA-T2-14 | PASS | Prueba permanente. L-8, intervalo `[opened_at, closed_at)`: 10:00 y 11:59 → anexo de A; 12:00 (= cierre) → no es de A; con la sesión B abierta a las 14:00:30, 14:00 → no es de B y 14:01 → B (RT-13). Prueba MU-6: `sold_at` = `opened_at` de la sesión abierta → `sesion`. C-8, 5 rondas: las capturas concurrentes con el Z quedan en la sesión o en su anexo (con su registro `captura_diferida`), nunca rechazadas. F-14 y PT-1: `outOfCut` no lista las ventas anteriores a la caja |
| CA-T2-16 | PASS | M-1: 5 ventas de T1 sembradas con el código de `main`; tras `ventas_caja`, sus 7 pagos son idénticos fila a fila (`diff` vacío). Tienen `cash_assignment` y `cash_session_id` NULL, propina 0 y `tip_method` NULL. M-3: la rama lee la venta 1 como `efectivo`. Ninguna prueba existente se modificó |
| PT-1, PT-3, PT-5, PT-6 y PT-7 | PASS | F-14 y M-2 (`outOfCut` = 0); `state()` lleva el sugerido; L-6 y F-5; semilla `cash_setting` = 0; `movements()` sin totales |
| PT-8 | PASS | R-4: `salePaymentLabel` → «Efectivo», «Tarjeta», «Transferencia», «Vales», y el código («cheque») para una forma nueva. El punto de venta conserva la lista fija |

### Defectos encontrados

#### DEF-001

- **Severidad:** MAJOR.
- **Criterio afectado:** CA-T2-8 (núcleo) y DT-T2-13 («con la misma clave y el mismo cuerpo, se devuelve el mismo Z»).
- **Descripción:** si dos o más envíos del Z con la misma clave y el mismo cuerpo llegan a la vez, solo uno recibe el Z. Los demás reciben `CashAlreadyCutError` (en el PR 2 será un 409 `CASH_ALREADY_CUT`) en lugar del mismo Z con `replayed: true`.
- **Por qué ocurre:** `close` busca la clave antes de pedir el candado `FOR UPDATE`. Tras la espera ve la sesión `cerrada` y responde «ya cortado» sin volver a buscar la clave. La apertura y los movimientos sí resuelven ese caso.
- **Pasos para reproducir:**
  1. Abrir la caja.
  2. Registrar una venta.
  3. Lanzar 3 `cash.close(...)` simultáneos con el mismo `requestId` y el mismo cuerpo, contra MySQL.
- **Resultado esperado:** un Z nuevo y dos reenvíos del mismo Z.
- **Resultado actual:** en las 5 rondas, un `ok:false` y dos `err:CashAlreadyCutError` (por ejemplo, `["err:CashAlreadyCutError","err:CashAlreadyCutError","ok:false"]`).
- **Evidencia:** sonda C-3. Un reenvío posterior, ya sin concurrencia, sí devuelve el Z (prueba permanente CA-T2-8).
- **Impacto:** no hay daño de datos: queda un solo Z y sus cifras son correctas. El doble clic en «Confirmar corte» es el caso típico de un formulario sin JavaScript. Quien confirma vería «la caja ya se cortó» en lugar de su diferencia, justo en el paso que exige verla (RF-T2-9). Existe una alternativa: recargar, o consultar el propio Z (PT-7, PR 2).
- **Recomendación:** que un envío con la misma clave que espera al candado y encuentra la sesión cerrada por ese mismo Z responda como un reenvío. Conviene añadir la prueba en MySQL de los envíos simultáneos con la misma clave.

#### DEF-002

- **Severidad:** MINOR.
- **Criterio afectado:** ninguno explícito (RF-T2-1 solo fija el nombre único y 40 caracteres). Va contra la convención de validar entradas externas: `readName` del inventario rechaza los caracteres de control.
- **Descripción:** el nombre de una forma de pago acepta caracteres de control (`'Con\u0000control'` → aceptado).
- **Impacto:** bajo. El nombre se escapa al mostrarse, pero se guarda tal cual y aparece en el Z.
- **Recomendación:** validar el nombre como los del inventario.

#### DEF-003

- **Severidad:** MINOR (O-4).
- **Criterio afectado:** RN-T2-4 y RN-T2-5 (historial inmutable), como endurecimiento.
- **Descripción:** las llaves foráneas hacia `payment_method.code` tienen `ON UPDATE CASCADE`, y la regla de lint no impide `paymentMethod.update({ data: { code } })`. Con el usuario de la app (solo DML), `UPDATE payment_method SET code='efe' WHERE code='efectivo'` reescribió en cascada los `sale_payment` históricos. Hoy ningún camino del código cambia `code`: I-2 lo confirma, porque `updatePaymentMethod` no escribe `code`.
- **Evidencia:** M-4 sobre la base desechable, revertido en el acto.
- **Recomendación:** impedir el cambio de código, en la base o en el lint.

#### DEF-004

- **Severidad:** TRIVIAL (O-1).
- **Criterio afectado:** CA-T2-4 (primera frase) y PC-5 (DT-T2-15).
- **Descripción:** no existe el cálculo de las propinas sugeridas: no hay ningún símbolo exportado con «tip», «propina» ni «sugg». El Implementation Result marca CA-T2-4 como «núcleo cumplido». El plan aprobado asigna las pruebas de CA-T2-4 al PR 3, así que no se trata como un incumplimiento del PR 1.
- **Recomendación:** corregir la anotación del Implementation Result («pendiente del PR 3: sugerencias de PC-5») e implementarlo con su prueba de redondeo en el PR 3 (L-5 y MU-25 quedan pendientes).

### Observaciones confirmadas o descartadas

- **O-1:** confirmada (DEF-004).
- **O-2:** confirmada. Con una venta pagada en Efectivo y Tarjeta, el Z dice `saleCount` = 1 y la suma del desglose da 2 (una fila por forma, cada una con `saleCount` = 1). Cada fila cuenta «ventas con un pago en esa forma». Los importes cuadran (CA-T2-12), pero el número de ventas por cajero no se obtiene sumando filas. No se clasifica como defecto: el requisito no define qué número mostrar (pregunta 2). No hay Z en producción hasta el PR 3, así que no hay datos que corregir.
- **O-3:** confirmada y es el comportamiento previsto en DT-T2-18. Con `cashRequired: false`, en 5 rondas ninguna venta se rechazó: 6 entraron en la sesión y las de después del Z quedaron «anteriores a la caja» (30 en total). En el PR 3 (`cashRequired: true`) se rechazan, según C-2.
- **O-4:** confirmada (DEF-003).
- **O-5:** confirmada como límite de alcance, no como defecto. El lint no detecta `$executeRaw\`UPDATE cash_cut …\``, y en el código no hay ningún SQL crudo que modifique o borre tablas de la caja (solo `SELECT … FOR SHARE/UPDATE`).
- **O-6:** confirmada con un impacto menor del previsto.
  - La `api` de `main` **no arranca** sobre la base migrada (`DATABASE_NEWER_THAN_CODE`) sin `DATABASE_ALLOW_NEWER_SCHEMA=true`, que es el procedimiento documentado de `despliegue.md`.
  - Con esa variable, `prisma migrate status/deploy` de `main` no falla («up to date» y «No pending migrations»). El código de `main` crea, lista y anula ventas de T1 sin problema (folio 8 consecutivo).
  - No hay ningún 500. La venta pagada con «Vales» aparece como «efectivo» en la lista y el detalle HTTP (gerente y cajero). La venta con propina aparece con pagos de $28.00 y total de $25.00, sin explicar la diferencia.
  - El dato en la base no cambia. Solo ocurre si alguien cobra con «Vales» o con propina llamando directamente a la API antes de un *rollback*. MINOR, informativa; conviene anotarlo en `despliegue.md` (pregunta 5).
- **O-7:** `prompt.md` sigue sin seguimiento en la raíz. No debe entrar en el commit.
- **O-8:** la documentación queda para el PR 3, según el plan aprobado.

### Regresión

- R-1 en verde (arriba). R-2: `git status` sin pruebas existentes modificadas.
- R-3: las pruebas nuevas son funcionales y no duplican otras. `prisma-cash.test.ts` tarda unos 4 s.
- R-5: en `REQ-F-049` y `REQ-F-056` solo cambian la fila E2, el orden de la épica, la trazabilidad de «Corte de caja Zeta» y la fila Mesas; los estados no cambian. Los enlaces apuntan a `../in-progress/` y habrá que actualizarlos al cerrar el ticket (trivial).
- PR-2: con la `api` de la rama, el gerente y el cajero reciben la lista y el detalle de ventas sin ningún campo de fondo, esperado, conteo ni sesión de caja.

### Privacidad (dominio)

- **PR-1:** ninguna ruta usa `createCashRepository` ni `createPaymentMethodRepository` (búsqueda en `api/src` e `inventory-manager/src`).
- **PR-3, insumo para el PR 2:** el dominio no filtra por rol, como dice DT-T2-17. Llevan cifras que el Cajero no debe ver:
  - `close()` devuelve el Z completo: `expectedCents`, `salesCents` y `tipsCents` por forma, el desglose, el fondo y los movimientos;
  - `state()` devuelve `session.floatCents`, `openCount` y `suggestedFloatCents`;
  - `cutX()` devuelve todo.

  El PR 2 debe responder al Cajero con los esquemas separados de DT-T2-17.
- **PR-4:** el código nuevo no registra nada: sin llamadas al logger en los archivos nuevos ni en el diff. El log de la `api` de la rama no contiene importes ni motivos.

### Mutaciones (A-4)

**Contra las pruebas permanentes** (`cash.test.ts`, `sales.test.ts`, `prisma-cash.test.ts` y `prisma-sales.test.ts`): 13 de 24 mutantes muertos y 11 vivos.

- **Muertos:** MU-2, MU-3, MU-4, MU-5, MU-9, MU-10, MU-11, MU-13, MU-16, MU-17, MU-20, MU-21 y MU-22.
- **Vivos (huecos de cobertura):**
  - MU-1: resta del pago de propinas;
  - MU-6: `>=` en la apertura;
  - MU-7: intervalo cerrado;
  - MU-8: propina `>=` pago;
  - MU-12: tope de «Otras monedas»;
  - MU-14: `open_slot` sin liberar al cerrar, de modo que la segunda apertura en MySQL falla;
  - MU-15: huella del reenvío del Z;
  - MU-18: tope de 12;
  - MU-19: pago duplicado;
  - MU-23: `staleSince` con `<=`;
  - MU-24: propina fuera de la huella.

**Contra las sondas de QA:** los 11 vivos mueren (F-7, MU-6, L-8, N-4, N-3, C-1/C-3, N-8, L-6, N-4, L-7 y MU-24b).

**MU-25:** no aplica (O-1).

### Responsive, accesibilidad, UX/UI y SEO

No aplican: el PR 1 no tiene pantallas. El único cambio visible es la etiqueta de la forma de pago en `views/sales.ts`, cubierta por R-4 y la suite de `inventory-manager`.

### Performance

PF-1 (`EXPLAIN`):

- `cutSales` usa `sale_cash_session_id_cash_assignment_status_idx`.
- «Fuera de corte» usa `sale_cash_assignment_business_date_idx`.

R-T2-2 se mide en el PR 3, como dice el plan.

### Pendientes de revisión manual

Ninguno en el PR 1.

### Limpieza

- Bases: `SHOW DATABASES LIKE 'restaurante_test%'` vacío; se borró `restaurante_test_qa_pr1_mig` y las de `makeDatabase()` se borraron solas.
- Worktree: retirado; `git worktree list` solo muestra el árbol principal.
- Clon de mutaciones, scripts, registros y PID: borrados.
- Sondas: las 4 borradas, y la del lint también.
- Procesos y puertos: sin procesos de Vitest ni servidores; los puertos 3191, 3192, 3193 y 3004 están libres.
- `git status`: idéntico al del inicio del QA.

### Resultado final

NEEDS_USER_DECISION

Preguntas:

1. **DEF-001 (MAJOR).** ¿Se corrige en el PR 1 antes de aprobar? Recomendación: sí; el QA quedaría `QA_REJECTED` y se revalidaría con C-3. ¿O se acepta y se difiere al PR 2?
2. **O-2.** ¿El número de ventas del desglose del Z debe ser por venta? Por ejemplo, que el número de ventas por cajero y negocio no cuente dos veces una venta con dos formas de pago. ¿O basta con «ventas con un pago en esa forma», sin que la interfaz sume esas filas?
3. **DEF-002 y DEF-003 (MINOR).** ¿Se corrigen ahora, junto con DEF-001, o se registran para el PR 2?
4. **Pruebas permanentes.** ¿Se añaden pruebas funcionales para los 11 mutantes vivos? Recomendación, como mínimo: la resta del pago de propinas (MU-1), los límites `[opened_at, closed_at)` (MU-6 y MU-7), la segunda apertura tras un Z en MySQL (MU-14) y la huella del reenvío del Z y de la venta con propina (MU-15 y MU-24).
5. **O-6.** ¿Se anota en `despliegue.md`, en este PR o en el PR 3, que una vuelta atrás tras el PR 1 muestra como «Efectivo» las ventas cobradas con «Vales» y sin la propina?

### Ronda 2 (revalidación del delta, 2026-12-10)

**Qué cambió.** Según «Correcciones del QA del PR 1 (ronda 1)»:

- `close` vuelve a buscar la clave tras obtener el candado (DEF-001);
- `computeCut` cuenta cada venta una sola vez en el desglose (O-2);
- `readName` rechaza los caracteres de control (DEF-002);
- tres reglas nuevas en `eslint.config.ts` (DEF-003);
- se añadieron aserciones y pruebas en `api/tests/unit/cash.test.ts` y `landing-pages/tests/integration/prisma-cash.test.ts`.

No se tocaron la migración, `prisma-cash.ts`, `prisma-sales-store.ts`, `sale-repository.ts` ni las rutas. `.github/hooks/` y `prompt.md` se ignoran por indicación del coordinador.

**Autorizaciones.** Solo A-1 (sonda temporal en `landing-pages/tests/integration/`) y A-4 (clon desechable para las mutaciones). Las demás (A-2, A-3, A-5 y A-6) no hicieron falta.

**Pruebas ejecutadas:**

- **Regresión completa:**
  - `npm run typecheck`: 0.
  - `npm run lint`: 0, sin avisos; `check-private-data`: 1007 archivos.
  - `npm test`: 0. api: 62 archivos y 1342 pruebas; landing-pages: 69 archivos y 934 pruebas; inventory-manager: 22 archivos y 346 pruebas.
- **DEF-001 con la sonda C-3** (MySQL, 5 rondas, `qa-req-f-057-pr1-r2.test.ts`, borrada):
  - 3 Z simultáneos con la misma clave dan, en cada ronda, un Z nuevo y 2 reenvíos. Por ronda: `[ok:false, ok:true, ok:true]`, `[ok:true, ok:false, ok:true]`, `[ok:true, ok:true, ok:false]`, `[ok:true, ok:false, ok:true]` y `[ok:true, ok:false, ok:true]`.
  - Los 3 Z son iguales en profundidad (`toEqual`) y queda un solo `cash_cut` por sesión.
  - Sin regresión en los casos vecinos: 2 Z simultáneos con claves distintas dan uno y `CashAlreadyCutError`; la misma clave con otro conteo, simultánea, da uno y `CashKeyReusedError`.
  - La prueba permanente nueva de `prisma-cash.test.ts` pasó 5 veces seguidas, en 4.17 a 4.21 s cada una.
- **O-2** (MySQL): 4 ventas.
  - Ventas: Carlos, Efectivo + Tarjeta y Tarjeta + Efectivo; Luz, Vales y Efectivo + Tarjeta con $5 de propina en Tarjeta.
  - Desglose: `[carlos, efectivo, 2500, 0, 1]`, `[carlos, tarjeta, 2500, 0, 1]`, `[luz, efectivo, 2000, 0, 1]`, `[luz, tarjeta, 500, 500, 0]` y `[luz, vales, 2500, 0, 1]`.
  - La suma de `saleCount` del desglose es 4, igual que `saleCount` del Z (cada venta cuenta una vez, en su primera forma).
  - Importes sin cambio: el desglose suma el total de las líneas, que quedan Efectivo 4500, Tarjeta 3000 + 500 de propina, Transferencia 0 y Vales 2500.
- **DEF-003 con la sonda de lint** (`packages/db/src/`, borrada). Se rechazan las 8 escrituras prohibidas:
  - `paymentMethod.update`, `upsert` y `updateManyAndReturn`;
  - `updateMany` con `code`, con `'code'`, con propagación, con clave calculada y con un `data` que no es literal.

  Se acepta `updateMany` con `{ name, active }`. El `updatePaymentMethod` real sigue pasando el lint.
- **Mutaciones** (A-4, solo contra las pruebas permanentes; las sondas no intervienen): las 9 mueren.
  - DEF-001 (sin la nueva búsqueda): la prueba de MySQL de envíos simultáneos.
  - O-2 (contar en cada fila): CA-T2-4.
  - DEF-002 (sin la validación): CA-T2-5.
  - MU-1: CA-T2-6.
  - MU-6 y MU-7: CA-T2-14.
  - MU-14: la prueba de MySQL (reabrir).
  - MU-15: CA-T2-8 y CA-T2-11.
  - MU-24: la prueba nueva de la huella con propina.

  Los 11 mutantes que vivían en la ronda 1 contra las pruebas permanentes quedan cubiertos así: MU-1, 6, 7, 14, 15 y 24 por las pruebas nuevas. MU-8, 12, 18, 19 y 23 siguen sin prueba permanente, por decisión del usuario («pruebas mínimas»); no es un defecto.

**Lo que no se repitió, y por qué:**

- C-1, C-2, C-4 a C-9, L-1, F-4, PF-1, la migración y la vuelta atrás (M-*, RB-*), PR-1 a PR-4 y la sonda de core en memoria.
  - El delta no toca la migración, los stores de Prisma, `sale-repository`, la anulación, los movimientos, la apertura ni las rutas.
  - El cambio de `computeCut` solo afecta a `saleCount` del desglose, y ya se comprobó O-2.
  - El cambio de `close` solo actúa cuando la sesión ya está cerrada: lo cubren C-3 y la suite.
- `build:css`: no cambió CSS ni vistas en esta ronda; en la ronda 1 terminó en 0.

**Criterios de aceptación:**

- CA-T2-8 (núcleo): **PASS**; DEF-001 corregido.
- CA-T2-12: **PASS**, en importes y en número de ventas (O-2).
- CA-T2-5 (núcleo): sigue en PASS, con DEF-002 corregido.
- Los demás CA del PR 1 mantienen su resultado de la ronda 1.
- CA-T2-4: PASS en el núcleo, con la sugerencia de propina pendiente del PR 3 (DEF-004, decisión del usuario).

**Defectos:**

- DEF-001: cerrado.
- DEF-002: cerrado.
- DEF-003: cerrado con lint, que tiene el mismo alcance que las demás reglas de inmutabilidad: no cubre SQL crudo ni un `UPDATE` manual (O-5). Es una decisión técnica documentada.
- DEF-004: diferido al PR 3 por el usuario.
- No hay defectos nuevos.

**Pendientes de revisión manual:** ninguno.

**Limpieza:**

- Sonda de MySQL y sonda de lint: borradas.
- Clon de mutaciones, scripts y registros del scratchpad: borrados, sin archivos `.orig` en el árbol.
- `SHOW DATABASES LIKE 'restaurante_test%'` vacío.
- `git worktree list` solo muestra el árbol principal.
- Sin procesos de Vitest ni servidores.
- `git status` igual que al empezar la ronda.

**Resultado final:** QA_APPROVED

## QA Action Plan — PR 2

### Objetivo

Validar con evidencia que el PR 2 (API de caja, permisos, privacidad del corte ciego, gestión en el admin y campos de pago del punto de venta desde el catálogo) cumple CA-T2-5, CA-T2-8 (parte API), CA-T2-9, CA-T2-12 y CA-T2-15, más PT-7 y PT-8; que ninguna respuesta, página, error ni log entrega al Cajero lo esperado, el fondo ni el desglose; que las 15 rutas aplican el orden 401 → 403 → CSRF 403 → 422 a los 5 roles; que las pantallas de gestión funcionan sin JavaScript, son accesibles y responsive, y que no hay regresión en T1, en el PR 1 ni en el resto del monorepo.

Base: rama `feature/REQ-F-057-ventas-caja-api`, árbol sin commit sobre `main` `df16199`. Fuera de alcance, por ser artefactos del usuario: `.github/hooks/`, `prompt.md` y `restaurante/inventory-manager/PRODUCT.md`. Decisión del usuario ya tomada: se acepta que `GET /caja/cortes/:id` responda 404 a un id inexistente antes de comprobar si el corte es del Cajero; no se clasifica como defecto. NotebookLM no está disponible como herramienta en este agente: no se consultó. Código explorado con CodeGraph (`createCashRoutes`, `run`, `body`, `resultDto`, `operatorSession`, `managerSession`, `access.cash`, `hasCashPermission`, `cashStateOperatorSchema`, `cashCutResultSchema`, `cashCutResponseSchema`, `createCashController`, `readPayments`, `paymentCodeOf`). Blast radius: `createCashRoutes` y `hasCashPermission` → `api/tests/support/admin.ts`; `managerSession` del admin → `inventory-manager/tests/support/browser.ts`; los pagos del punto de venta → `admin-sales-e2e.test.ts` y las pruebas del POS de `inventory-manager`.

### Requisito bajo prueba

PR 2 del Technical Action Plan: DT-T2-16 (permisos `operate` y `manage`), DT-T2-17 (dos vistas del estado y del corte, `parsed.data` como segunda barrera), DT-T2-20 (15 rutas bajo `/api/v1/admin/caja`), DT-T2-21 (contratos), PT-7 (el Cajero solo ve el resultado de su propio Z en la fecha del negocio del cierre) y PT-8 (campos de pago del POS desde el catálogo, mismo diseño, sin propina, hasta 12). `cashRequired` sigue en `false` (PT-2): la obligación de caja y las pantallas de operación del Cajero son del PR 3 y no se prueban aquí.

### Criterios de aceptación (cada uno → pruebas que lo cubren)

| CA / PT | Pruebas |
|---|---|
| CA-T2-5 (formas de pago configurables) | F-6 a F-9, N-7 a N-10, POS-1 a POS-5, UI-5 |
| CA-T2-8, parte API (corte ciego) | P-1 a P-8, F-3, F-4 |
| CA-T2-9 (permisos por rol) | M-1 a M-6, UI-1 |
| CA-T2-12 (desglose cuadra con las líneas) | F-5, UI-3 |
| CA-T2-15 (el Cajero no ve totales por forma) | P-6, R-3 |
| PT-7 (detalle de corte del Cajero) | F-4, N-5, N-6 |
| PT-8 (POS desde el catálogo, tope 12) | POS-1 a POS-5, BR-4 |
| Heredados del PR 1 (idempotencia, inmutabilidad, concurrencia) | I-1 a I-5, R-1, R-2 |

### Riesgos identificados

1. **Fuga del esperado al Cajero** por un camino secundario: mensaje de error de dominio (409, 422 con `fields`), respuesta repetida (`replayed`), detalle de corte de otro día, HTML del admin o logs.
2. **Matriz de permisos** con una ruta mal clasificada (`operate` donde debía ser `manage`) o con CSRF ausente en alguna escritura (`PATCH` y `PUT` incluidos).
3. **Cuerpos cerrados incompletos**: un campo de más dentro de `count`, `cash`, `amounts` o del cuerpo de forma de pago que se ignore en lugar de dar 422.
4. **Idempotencia en la frontera HTTP**: `Idempotency-Key` ausente, con formato inválido o reutilizada con otro cuerpo; reenvío concurrente.
5. **PT-7**: el Cajero ve el Z de otro cajero o el suyo de un día anterior; la frontera de la fecha del negocio en `BUSINESS_TIMEZONE`.
6. **Catálogo en el POS**: una forma desactivada que siga aceptándose; más de 12 campos `pago.*`; un código manipulado; el cálculo del cambio con formas nuevas.
7. **Conflicto de versión** en formas de pago y fondo: el admin debe mostrar el aviso y los datos vigentes, sin perder ni sobrescribir.
8. **Rutas `/caja` antes de `/:business`**: que no capturen ni rompan las rutas existentes de negocios.
9. **Accesibilidad y responsive** de las 6 pantallas nuevas y del POS con formas variables.
10. **Regresión** en ventas de T1 por quitar `SALE_PAYMENT_METHODS` y `salePaymentLabel` (los pagos ahora llevan `name`).

### Pruebas funcionales

- **F-1** Estado (`GET /caja`) sin sesión y con sesión abierta para cada rol con `operate`: vista `operador` para el Cajero, `gestion` para Administrador y Gerente.
- **F-2** Apertura (201 + `Location`), movimientos (alta y lista) y corte X con la sesión abierta; el X no cierra la sesión.
- **F-3** Z por el Cajero: 201 con `result` que solo lleva lo contado y la diferencia de las formas que se cuentan; la sesión queda cerrada.
- **F-4** `GET /caja/cortes/:id`: el Gerente recibe `detalle` con anexo y esperado; el Cajero que cerró, `resultado`, solo el día del negocio del cierre.
- **F-5** Desglose del detalle: la suma por negocio, cajero y forma es igual a la de las líneas, con ventas de ambos negocios, dos cajeros, pagos mixtos y propina.
- **F-6** Alta de forma de pago: aparece en `GET /ventas/opciones` en su orden y se acepta en una venta; el detalle de la venta muestra su `name`.
- **F-7** Renombrar una forma: las ventas anteriores muestran el nombre vigente; el historial (`/historial`) registra el cambio.
- **F-8** Desactivar una forma: desaparece de las opciones y venderla da 422; reactivarla la devuelve.
- **F-9** Fondo sugerido: `PUT` con versión, historial con autor; el estado muestra el nuevo sugerido.
- **F-10** «Fuera de corte» lista las ventas sin sesión (las hay porque `cashRequired` es `false`).

### Pruebas negativas y casos límite

- **N-1** 422 por campo de más en cada cuerpo, también dentro de `count`, `cash` y `amounts`; nada se escribe.
- **N-2** Importes límite: negativos, decimales, `string` no numérico, mayores que `Number.MAX_SAFE_INTEGER`, piezas por encima de 9 999; nota obligatoria cuando el dominio la exige.
- **N-3** Cuerpo por encima de `CASH_BODY_LIMIT` (16 kB): 413 o 422 sin escribir, sin 500.
- **N-4** 409 con su código: abrir con una caja abierta, Z de una sesión cerrada o con `sessionId` ajeno, versión vieja en forma de pago y fondo, desactivar Efectivo (`PAYMENT_METHOD_PROTECTED`).
- **N-5** PT-7: Cajero B pide el Z de Cajero A → 403; Cajero A pide su Z al día siguiente del negocio (fecha simulada) → 403; id inexistente → 404 (aceptado).
- **N-6** Frontera de fecha en `BUSINESS_TIMEZONE`: Z cerrado a las 23:59 del negocio, consulta a las 00:00 del día siguiente, con el servidor en otra zona.
- **N-7** Código de forma inválido en la ruta (`PATCH /caja/formas-de-pago/<inválido>`, mayúsculas, caracteres especiales, longitud) → 404 sin tocar la base.
- **N-8** Más de 12 formas activas → 409/422 sin crear la 13.ª.
- **N-9** Nombre con caracteres de control o vacío → 422 (DEF-002 del PR 1 en la frontera HTTP).
- **N-10** Efectivo: solo se renombra; intentar cambiar su modo de conteo o desactivarlo → rechazado.
- **N-11** 503 de base ocupada: respuesta sin detalles internos.

### Matriz de permisos (CA-T2-9)

- **M-1** Las 15 rutas × anónimo y los 5 roles (Administrador, Gerente, Cajero, Editor, Cocina): estado esperado según DT-T2-16 (Administrador y Gerente todo; Cajero solo estado, apertura, movimientos y Z, y su propio detalle; Editor y Cocina 403 en todo).
- **M-2** Orden: sin sesión 401 aunque falte el CSRF y el cuerpo sea inválido; con sesión y sin permiso 403 antes del CSRF; con permiso y sin CSRF 403 `CSRF_INVALID` antes de validar el cuerpo.
- **M-3** Cada escritura (`POST`, `PATCH`, `PUT`) sin CSRF o con uno de otra sesión → 403, sin escribir.
- **M-4** Usuario desactivado o con sesión expirada → 401.
- **M-5** Cambio de rol en caliente (Gerente → Cajero) con la sesión abierta: la siguiente petición usa el rol nuevo.
- **M-6** Las rutas `/caja/*` no se confunden con `/:business` (p. ej. `/api/v1/admin/caja` no responde `BUSINESS_NOT_FOUND`) y las rutas de negocios siguen igual.

### Privacidad del corte ciego (CA-T2-8, DT-T2-17)

- **P-1** Barrido de todas las respuestas que recibe el Cajero (éxito, repetidas, 409, 422, 403, 404) buscando las claves `expectedCents`, `floatCents`, `suggestedFloatCents` de la sesión, `salesCents`, `breakdown`, `openCount`, `annex`, `figures` y valores numéricos del esperado conocidos de antemano.
- **P-2** Lo mismo con los mensajes de texto de los errores (que no digan «faltan $X» ni el esperado).
- **P-3** Logs de la API y del admin capturados durante el barrido: sin importes, conteos, notas ni motivos; solo ids, códigos y conteos (DT-T2-20).
- **P-4** Segunda barrera: sonda que hace que el manejador intente poner un campo de más en la vista `operador` y comprueba que `send` lo quita (sobre la copia desechable, como mutante).
- **P-5** HTML del admin para el Cajero: no ve «Caja» en el menú ni enlaces de gestión; las 6 pantallas le dan 403 sin cifras.
- **P-6** La lista de ventas del Cajero no tiene totales por forma (CA-T2-15).
- **P-7** El estado `operador` sí muestra el fondo sugerido para contar (`suggestedFloatCents` del ajuste), pero no el fondo contado; se comprueba que esa diferencia coincide con DT-T2-17 y no se clasifica como fuga.
- **P-8** El 409 `CASH_SESSION_OPEN` dice quién abrió y cuándo, sin importes.

### Idempotencia

- **I-1** Reenvío de apertura, movimiento y Z con la misma clave y el mismo cuerpo: 200 con `replayed: true` y el mismo resultado; sin filas nuevas.
- **I-2** Reenvío concurrente (10 peticiones en paralelo) de cada una: una sola fila; todas las respuestas iguales; ninguna 409 de «ya cortado» (regresión de DEF-001 por HTTP).
- **I-3** Misma clave con otro cuerpo → 409 `IDEMPOTENCY_KEY_REUSED`.
- **I-4** Sin `Idempotency-Key` o con formato inválido → 400/422 sin escribir.
- **I-5** El reenvío del Z del Cajero sigue devolviendo solo `resultado` (sin esperado).

### Pruebas UX/UI (admin, sin JavaScript)

`_stich_source_/` no tiene pantallas de caja del admin (el diseño de Stitch aprobado es para el PR 3): se valida la conformidad con los patrones del admin existente (tablas con `caption`, formularios, avisos, subnavegación), no con un diseño nuevo.

- **UI-1** Menú: «Caja» para Administrador y Gerente; ausente para Cajero, Editor y Cocina; 403 en las 6 pantallas para estos.
- **UI-2** Corte X: cifras de la sesión abierta y movimientos; sin sesión, mensaje claro.
- **UI-3** Cortes Z: lista paginada y detalle con anexo y esperado recalculado; diferencias con texto («Sobrante», «Faltante», «Cuadra»), no solo color.
- **UI-4** Fuera de corte: lista y estado vacío.
- **UI-5** Formas de pago: alta (POST → 303), edición con versión; con una versión vieja, aviso de conflicto con los datos vigentes y sin perder la edición; historial; Efectivo sin campos de estado ni conteo.
- **UI-6** Fondo sugerido: guardado, conflicto de versión e historial.
- **UI-7** Formularios con campos de más o valores imposibles → 400; errores junto al campo; con JavaScript desactivado todo funciona.

### Punto de venta (PT-8)

- **POS-1** Los campos `pago.<código>` salen de las formas activas, en su orden, con su etiqueta; sin campo de propina.
- **POS-2** Una forma nueva se cobra y aparece con su nombre en la lista y el detalle; al desactivarla deja de mostrarse.
- **POS-3** Formulario manipulado: `pago.<código>` inexistente o inactivo → la API responde 422 y el formulario muestra el error; código con formato inválido → 400.
- **POS-4** Tope: 12 campos `pago.*` pasan; 13 → 400.
- **POS-5** Cambio: solo con efectivo; con formas mixtas, el cálculo sigue correcto.

### Pruebas responsive (navegador)

- **BR-1** Las 6 pantallas de gestión y el POS a 360×800, 768×1024 y 1440×900: sin overflow horizontal (`scrollWidth` ≤ `clientWidth`), tablas legibles (desplazamiento propio si aplica), botones alcanzables.
- **BR-2** Formas de pago con 12 activas: la lista y el formulario no se rompen.
- **BR-3** Detalle del Z con desglose largo (varios cajeros y formas).
- **BR-4** POS con 12 formas a 360 px: todos los campos alcanzables y con etiqueta.

### Pruebas de accesibilidad

- **A-1** axe-core (WCAG 2.1 A y AA) en las 6 pantallas, el detalle con conflicto de versión y el POS con 12 formas: 0 violaciones serias o críticas.
- **A-2** Un `h1`, jerarquía de encabezados, landmarks, `caption` en tablas, `label` en cada campo, errores asociados con `aria-describedby` o texto junto al campo.
- **A-3** Teclado: tabular por formularios y subnavegación con foco visible; el aviso de conflicto se anuncia (`role="alert"` o equivalente).
- **A-4** Estados no dependen solo del color (diferencias y avisos con texto).

### Pruebas de regresión

- **R-1** `npm run build:css`, `npm run typecheck`, `npm run lint` (0, sin avisos) y `npm test` completo (api, landing-pages, inventory-manager).
- **R-2** Pruebas del PR 1 (`cash.test.ts`, `prisma-cash.test.ts`, `prisma-sales.test.ts`) en verde.
- **R-3** Ventas de T1 por la API y el admin: alta, lista, detalle, anulación y pendientes con pagos que ahora llevan `name`; la lista del Cajero sigue igual.
- **R-4** Rutas de negocios, inventario, usuarios y bot sin cambios (M-6 y la suite).
- **R-5** Mutaciones sobre una copia desechable (sin tocar el árbol): por ejemplo, Cajero con `manage`, quitar el CSRF en `PATCH`, cambiar `operatorSession` por `managerSession`, quitar el filtro de PT-7 por autor o por fecha, quitar `unknownCountFields`, quitar el tope de 12 del POS, aceptar formas inactivas en las opciones. Cada mutante vivo se informa como hallazgo de cobertura.

### Pruebas de performance

- **PF-1** Tiempos de respuesta de las rutas de caja con 12 formas y unos cientos de ventas (informativo, sin umbral).
- **PF-2** Sin errores de consola ni recursos fallidos en las pantallas nuevas (no cargan JavaScript propio).

### Pruebas automatizadas (existentes y sondas temporales)

- Existentes: `admin-cash-api.test.ts` (6 casos), `admin-sales-e2e.test.ts` (caso nuevo de gestión), `bot-access.test.ts` e `inventory.test.ts` (menú), y la suite completa.
- Sondas temporales (no se commitean; se borran al terminar): matriz de permisos y privacidad por HTTP en `api/tests/`, PT-7 y la frontera de fecha con fake timers, idempotencia concurrente contra MySQL real, controladores del admin y del POS en `inventory-manager/tests/`. Nombre `qa-req-f-057-pr2-*`. Si una sonda encuentra un defecto de un comportamiento sin cobertura, se propone como prueba permanente en el QA Report, sin añadirla.

### Pruebas en navegador

Claude in Chrome sobre la API y el admin locales (A-6), en una pestaña nueva. Antes, `tabs_context_mcp` para comprobar que hay un solo Chrome conectado; si hay dos o la extensión no responde tras 2–3 intentos, la parte visual queda pendiente de revisión manual y se informa con `NEEDS_USER_DECISION` si algún criterio depende solo de ella. Navegación con JavaScript desactivado no es posible desde la extensión: la ausencia de JavaScript se comprueba por el HTML (sin `<script>` propio en las pantallas) y por sondas HTTP (POST → 303).

### Evidencia requerida

Salida de los comandos de R-1; tabla de la matriz M-1 con el estado real de las 90 combinaciones (15 rutas × 6 sujetos) y las de M-2/M-3; lista de claves y textos revisados en P-1 a P-3 con el resultado; respuestas de I-1 a I-5; capturas y medidas de `scrollWidth` por pantalla y ancho; resultado de axe-core por pantalla; tabla de mutantes MUERTO/VIVO; comprobación de limpieza.

### Criterios de aprobación

- CA-T2-5, CA-T2-8 (API), CA-T2-9, CA-T2-12, CA-T2-15, PT-7 y PT-8 en PASS con evidencia.
- Ninguna fuga del esperado, el fondo contado o el desglose hacia el Cajero (cualquier fuga es al menos CRITICAL).
- Sin defectos BLOCKER ni CRITICAL; los MAJOR, con decisión del usuario.
- `typecheck`, `lint` y `npm test` en 0.
- Sin regresión en T1 ni en el PR 1.

### Autorizaciones necesarias (cada una por separado; no se heredan las del PR 1)

- **A-1** Sondas temporales en `restaurante/landing-pages/tests/` (MySQL real, concurrencia), borradas al terminar.
- **A-2** Sondas temporales fuera de `landing-pages/tests/`: en `restaurante/api/tests/` y `restaurante/inventory-manager/tests/` (la regla del agente solo permite `landing-pages/tests/`, por eso se pide aparte), borradas al terminar.
- **A-3** Bases desechables `restaurante_test_qa_pr2*` en el MySQL de pruebas (127.0.0.1:3307), con migraciones aplicadas y borradas al terminar.
- **A-4** Copia desechable del árbol (clon APFS en el scratchpad) para las mutaciones de R-5; se borra al terminar y no toca el árbol de trabajo.
- **A-5** `git worktree` de `main` `df16199` con `npm ci` (descarga paquetes) solo si hace falta comparar el comportamiento de T1 con el de la rama; se elimina al terminar. Si R-3 se cubre con la suite, no se usa.
- **A-6** Servidores locales (API e inventory-manager) en `127.0.0.1` y puertos libres, contra una base de A-3, con usuarios de prueba de los 5 roles creados por script y logs capturados al scratchpad; se detienen al terminar.
- **A-7** Claude in Chrome: una pestaña nueva sobre los servidores de A-6, cerrada al terminar.
- **A-8** axe-core obtenido con `npm pack axe-core` (descarga del registro de npm) en un directorio propio del scratchpad, inyectado en la pestaña de A-7; se borra al terminar.

## QA Report — PR 2

### Ronda

1 (2026-12-10). Rama `feature/REQ-F-057-ventas-caja-api`, árbol sin commit sobre `df16199`; `git status` igual al empezar y al terminar.

### Pruebas ejecutadas

- **R-1** (desde `restaurante/`): `npm run build:css` 0; `npm run typecheck` 0; `npm run lint` 0, sin avisos; `npm test` 0:
  - `api`: 63 archivos, 1348 pruebas;
  - `landing-pages`: 69 archivos, 935 pruebas;
  - `inventory-manager`: 22 archivos, 346 pruebas.
- **Sonda de la API**, en memoria con `startAdmin` y 6 usuarios (incluidos dos cajeros): 7 casos, todos en verde. Cubre:
  - la matriz;
  - el barrido de privacidad con los logs;
  - PT-7 y la frontera de la fecha;
  - idempotencia concurrente;
  - catálogo, fondo y límites;
  - el tope de 12 formas.
- **Sonda MySQL real**: la API arrancada como proceso sobre una base `restaurante_test*` desechable. Lanza en paralelo 10 aperturas, 10 movimientos y 10 Z con la misma clave, más 5 ventas al mismo tiempo que el Z. Verde.
- **Servidores locales (A-6)** sobre `restaurante_test_qa_pr2`:
  - API en 127.0.0.1:3191 (webhook en 3192) e inventory-manager en 127.0.0.1:3193;
  - 5 roles creados por la API;
  - datos sembrados por la API: 3 sesiones, 2 Z, una venta en el anexo, movimientos, propina, 12 formas activas con nombres largos y una venta sin caja.
  - Sobre ellos: recorrido HTTP del admin (todas las pantallas × 5 roles y anónimo, formularios, conflictos de versión), del punto de venta y de los logs.
- **axe-core 4.14.1** (A-8, `npm pack` al scratchpad), ejecutado en jsdom: no pudo inyectarse en Chrome (ver abajo). Pantallas revisadas: las 8 de gestión, el conflicto de versión y el cobro del POS con 12 formas.
- **Mutaciones** (A-4) sobre un clon APFS desechable: 14 mutantes. En cada uno se corrieron `admin-cash-api` y `admin-sales-api` (api), `admin-sales-e2e` (landing-pages) y la suite de inventory-manager.
- **Navegador (A-7)**: `tabs_context_mcp` responde que hay dos Chrome conectados («Browser 1» y «Browser 2»). No se usó la extensión.
- **A-5** (worktree de `main`): no se usó, porque la regresión de T1 la cubre la suite (R-3).

### Criterios de aceptación

| CA / PT | Resultado | Evidencia |
|---|---|---|
| CA-T2-5 | PASS | Una forma nueva aparece en las opciones y en la venta con su nombre vigente, también después de renombrarla. Desactivada, desaparece y venderla da 422. Efectivo: desactivarlo o cambiarle el modo da 409 `PAYMENT_METHOD_PROTECTED`; renombrarlo, 200. Tope: la 13.ª alta y la reactivación por encima del tope dan 422 «Ya hay 12 formas de pago activas». Nombre con caracteres de control, vacío o de más de 40 caracteres: 422. Código inválido en la ruta (mayúsculas, espacios, 80 caracteres, `%00`, `..`): 404 |
| CA-T2-8 (API) | PASS | Barrido de 30 respuestas del Cajero: éxitos, repetidas, 409, 422, 403 y 404. Ninguna lleva `expectedCents`, `floatCents`, `salesCents`, `tipsCents`, `figures`, `breakdown`, `openCount`, `annex`, `count` ni `openNote`, ni el esperado (149413 y 4000) o el fondo contado (151234) en texto. Logs de la API y del admin: sin importes, conteos, notas ni motivos, solo ids, versiones y `saleCount`. Segunda barrera: con el mutante MU-3 (sesión de gestión en la vista `operador`) la respuesta sigue sin campos de gestión |
| CA-T2-9 | PASS | Matriz de 15 rutas × anónimo y 5 roles, con y sin CSRF y con el CSRF de otra sesión: los estados coinciden con DT-T2-16. Orden: anónimo 401 aunque falte el CSRF; Editor y Cocina 403 `FORBIDDEN_ROLE` antes del CSRF; Cajero en rutas de gestión, 403 antes del CSRF; en escrituras permitidas sin CSRF, 403 `CSRF_INVALID`. Las peticiones rechazadas no escriben nada (0 movimientos). Sesión de un usuario desactivado: 401. Cambio de rol Gerente → Cajero en caliente: X 403 y vista `operador`. En el admin, «Caja» solo aparece en el menú de Administrador y Gerente; las 8 pantallas dan 403 «Sin permiso» a Cajero, Editor y Cocina y llevan al anónimo a `/acceso`. El Cajero recibe 403 aunque mande un CSRF válido a `/caja/fondo` y `/caja/formas-de-pago` |
| CA-T2-12 | PASS | Lo prueba `admin-cash-api.test.ts`. En la base de los servidores, el detalle del Z muestra el desglose con 2 cajeros y 11 formas |
| CA-T2-15 | PASS | La lista del Cajero solo trae `anyDate`, `costsVisible`, `date`, `page`, `sales` y `today`, con los pagos de cada venta y sin totales por forma |
| PT-7 | PASS | Cerrado a las 23:59 (hora de México): su resultado se ve con 200 y vista `resultado`. A las 00:00: 403. Otra cajera: 403. El Gerente: 200. Id inexistente o `abc`: 404 (aceptado por el usuario) |
| PT-8 | PASS | En el cobro, los 12 campos `pago.<código>` salen de las formas activas, en su orden y con su etiqueta, y no hay campo de propina. 13 campos: 400. Una forma inexistente: 422, con «Esa forma de pago no existe o no está activa». Código con formato inválido: 400. Pago mixto Efectivo $10 + forma nueva $35 con $50 recibidos: 303 con `cambio=4000`, y el detalle muestra «Efectivo $10.00 + Vales de despensa Edenred y Sodexo $35.00» |

### Defectos encontrados

#### DEF-005

- Severidad: TRIVIAL
- Criterio de aceptación afectado: ninguno (accesibilidad, A-1)
- Descripción: en `/caja/corte-x` y `/caja/cortes/:id` hay dos regiones con el mismo nombre accesible. Cada una es una `section` con `aria-labelledby` hacia su `h2`, que contiene el contenedor desplazable de su tabla (`role="region"`, nombrado por el `caption`). Cuando el `h2` y el `caption` dicen lo mismo, los nombres coinciden: «Esperado por forma de pago» en el corte X y «Ajustes posteriores al corte» en el detalle del Z.
- Pasos para reproducir: abrir esas pantallas como Gerente y ejecutar axe-core (WCAG 2.1 A y AA más buenas prácticas).
- Resultado esperado: cada región con un nombre distinto.
- Resultado actual: `landmark-unique` (moderate), un nodo en cada pantalla. Las otras 6 pantallas, el conflicto y el POS: 0 violaciones.
- Evidencia: `section[aria-labelledby="cash-x-lines"]` y `section[aria-labelledby="cash-cut-annex"]`.
- Impacto: en la lista de regiones de un lector de pantalla aparecen dos con el mismo nombre. No impide usar la pantalla.
- Recomendación: que el `caption` o el `h2` de esas dos tablas no repitan el mismo texto.

#### Hallazgos de cobertura (mutantes vivos)

- **MU-6** (quitar la condición de fecha de PT-7): vivo en la suite. La sonda lo mata, pero ninguna prueba permanente comprueba que el Cajero deje de ver su Z al día siguiente del negocio. Es una regla de privacidad, así que es funcional según `testing.md`.
- **MU-8** (quitar el tope de 12 campos `pago.*` del POS): vivo. La API sigue rechazando formas inexistentes; el tope es la defensa del formulario.
- **MU-12** (quitar el filtro de rol en el controlador de caja del admin): vivo. La API sigue devolviendo 403 y el admin lo muestra («Sin permiso»), así que el efecto observable no cambia. Es defensa en profundidad.

Muertos, 11: MU-1 (Cajero con `manage`), MU-2 (gestión sin CSRF), MU-4 (Cajero con vista de gestión), MU-5 (PT-7 sin autor), MU-7 (sin campos desconocidos en el conteo), MU-9 (opciones con formas inactivas), MU-10 (Cajero recibe el detalle), MU-11 (corte X con `operate`), MU-13 (resultado con formas sin conteo), MU-14 (fondo sin acceso) y, solo con la sonda, MU-3 (equivalente: la segunda barrera quita los campos).

#### Observaciones (no son defectos)

- **O-7:** sin `Idempotency-Key` la respuesta es 422 `requestId`; con una clave mal formada, 400. Las dos rechazan sin escribir.
- **O-8:** el resultado del Z del Cajero trae lo contado y la diferencia, así que el esperado se puede deducir. Es lo que define RF-T2-9 (mostrar la diferencia después de confirmar), no una fuga.
- **O-9:** tras un conflicto de versión, el admin muestra los datos vigentes y se pierde lo que se había escrito. El aviso lo dice («Se muestran los datos vigentes…»), igual que el resto del admin.

### Regresión

R-1 en verde; las pruebas del PR 1 están en la suite. Las rutas de negocios siguen intactas: `/api/v1/admin/molotes/productos` responde 200, `/api/v1/admin/cajas` 404 y `/caja` no se confunde con `/:business`. Las ventas de T1 (alta, lista y detalle) traen `name` en los pagos.

### Responsive

**BLOCKED** (pendiente): no se midió a 360, 768 ni 1440 px porque hay dos Chrome conectados. Por HTTP, el HTML de las 8 pantallas y del POS solo carga `/js/main.js`, el script del admin, en todas.

### Accesibilidad

- En jsdom: un `h1` por pantalla, `caption` en todas las tablas, una etiqueta para cada campo y avisos de conflicto con `role="alert"`.
- Las diferencias se dicen con texto: «Faltante» y «Cuadra» en los datos sembrados (no hubo sobrante).
- axe: solo DEF-005.
- Pendientes de navegador: contraste (axe lo marca «incompleto» en jsdom), foco visible y recorrido con teclado.

### UX/UI

Por HTTP: formularios con POST y redirección 303 (`?ok=created`, `?ok=saved`, `?ok=float`); campos de más 400; valor inválido 422 con el error junto al campo; conflicto 409 con el aviso y los datos vigentes. El formulario de Efectivo solo manda `_csrf`, `version`, `name` y `action`. Faltan las capturas.

### Performance

Sin errores en los logs de la API ni del admin; los `request_error` del admin son los 400 de los formularios manipulados a propósito. No se midió en el navegador.

### SEO

No aplica: es el admin, no las landings.

### Pendientes de revisión manual

BR-1 a BR-4 (desbordamiento horizontal y capturas a 360, 768 y 1440 px de las 8 pantallas y del POS con 12 formas), A-3 (foco visible y teclado) y el contraste con axe en el navegador. Ningún CA depende solo de esto.

### Limpieza

- Servidores de A-6 detenidos (puertos 3191, 3192 y 3193 libres).
- Base `restaurante_test_qa_pr2` borrada; `SHOW DATABASES LIKE 'restaurante_test%'` vacío.
- Sondas borradas de `api/tests`, `landing-pages/tests` e `inventory-manager/tests`.
- Clon de mutaciones y axe-core borrados del scratchpad; sin archivos `.orig`.
- Sin procesos de Vitest ni servidores.
- `git worktree list`: solo el árbol principal; no se creó ninguno.
- No se abrió ninguna pestaña de Chrome.

### Resultado final

NEEDS_USER_DECISION

### Ronda 2 (revalidación del delta, 2026-12-10)

**Qué cambió:** se corrigió DEF-005 en `inventory-manager/src/views/cash.ts`: la sección del corte X ahora se llama «Formas de pago» y el `caption` del anexo, «Ventas anuladas o registradas después del corte». Hay aserciones nuevas en casos existentes:

- MU-6, en `api/tests/integration/admin-cash-api.test.ts`;
- MU-8, en `landing-pages/tests/integration/admin-sales-e2e.test.ts`.

Las decisiones del usuario están en «Correcciones del QA del PR 2».

**Pruebas ejecutadas**

- **Regresión completa:** hubo cambio de código, así que se repitió entera.
  - `npm run build:css` 0, `npm run typecheck` 0, `npm run lint` 0 (sin avisos) y `npm test` 0.
  - `api`: 63 archivos y 1348 pruebas; `landing-pages`: 69 y 935; `inventory-manager`: 22 y 346.
- **Mutantes** (A-4), sobre un clon APFS desechable:
  - **MU-6** (quitar la condición de fecha de PT-7): **MUERTO**. `admin-cash-api.test.ts:137` falla con «expected 200 to be 403».
  - **MU-8** (quitar el tope de 12 campos `pago.*`): **MUERTO**. `admin-sales-e2e.test.ts` falla con «expected 303 to be 400».
- **DEF-005**, con el mismo escenario con el que se confirmó:
  - Se usaron A-6 y A-8: API en 127.0.0.1:3191, webhook en 3192 e inventory-manager en 127.0.0.1:3193, sobre la base desechable `restaurante_test_qa_pr2`.
  - Datos sembrados por la API: 12 formas activas, un Z con venta en el anexo, un movimiento y una sesión abierta con ventas.
  - axe-core 4.14.1 (`npm pack` al scratchpad) en jsdom (WCAG 2.1 A y AA más buenas prácticas) sobre:
    - las 8 pantallas de gestión: corte X, cortes Z, detalle del Z con anexo, Fuera de corte, formas de pago, edición, historial y fondo;
    - el aviso de conflicto de versión (409);
    - el cobro del POS con 12 campos `pago.*`.
  - Resultado: **0 violaciones en todas**; `landmark-unique` ya no aparece.
  - Logs de la API y del admin: 0 errores.
- **Navegador (A-7):** `tabs_context_mcp` se llamó dos veces, al empezar y antes de la parte visual. Las dos veces respondió que siguen conectados dos Chrome: «Browser 1» (deviceId `9cbd1bfc…`) y «Browser 2» (deviceId `33d6f661…`). La extensión no se pudo usar y no se abrió ninguna pestaña.

**Lo que no se repitió y por qué**

- La matriz de permisos, el barrido de privacidad, la idempotencia concurrente y el recorrido HTTP del admin y del POS de la ronda 1 no se repitieron.
- El delta no toca ni rutas, ni contratos, ni controladores, ni dominio: solo dos textos de una vista y aserciones de pruebas. Además, la suite completa, que incluye esas comprobaciones permanentes, está en verde.

**Criterios de aceptación:** sin cambios desde la ronda 1. CA-T2-5, CA-T2-8 (API), CA-T2-9, CA-T2-12, CA-T2-15, PT-7 y PT-8 siguen en **PASS**.

**Defectos:** DEF-005 **corregido y verificado**. No hay defectos abiertos. MU-12 sigue sin prueba, por decisión del usuario.

**Pendiente:** la validación visual en Chrome sigue **BLOCKED** por entorno, porque continúan conectados dos navegadores. Abarca:

- desbordamiento horizontal a 360, 768 y 1440 px;
- foco visible y recorrido con teclado;
- contraste medido en el navegador (en jsdom, axe lo deja como «incompleto»).

Ningún criterio de aceptación depende solo de esto. Aun así, el usuario pidió hacerla y la sesión principal indicó devolver NEEDS_USER_DECISION si seguían dos Chrome.

**Limpieza**

- Servidores detenidos y puertos 3191 a 3193 libres.
- Base `restaurante_test_qa_pr2` borrada; `SHOW DATABASES LIKE 'restaurante_test%'` vacío.
- Sondas (`landing-pages/tests/qa-req-f-057-pr2-setup.ts` e `inventory-manager/tests/qa-req-f-057-pr2-axe.ts`), clon de mutaciones, axe-core y registros, borrados.
- Sin archivos `.orig`, sin procesos de Vitest ni servidores.
- `git worktree list`: solo el árbol principal. Sin pestañas abiertas.

**Resultado final:** NEEDS_USER_DECISION

**Decisión del usuario sobre la parte visual:** «Revisión manual mía (Recomendado)». El usuario revisará en el navegador, antes del merge, lo que no se pudo validar con la extensión. Ningún criterio de aceptación depende solo de esa revisión.

**Pendiente de revisión manual del usuario.** Pantallas:

- `/caja/corte-x` y `/caja/cortes`;
- `/caja/cortes/:id`, con un Z que tenga anexo;
- `/caja/fuera-de-corte`;
- `/caja/formas-de-pago`, la edición y el historial;
- `/caja/fondo`;
- el aviso de conflicto: guardar una forma de pago o el fondo con un formulario abierto antes del último cambio;
- el cobro de `/ventas/nueva` con 12 formas de pago activas.

Qué mirar:

1. **Desbordamiento:** a 360, 768 y 1440 px no debe haber desplazamiento horizontal de la página. Las tablas anchas se desplazan dentro de su propio contenedor, sin cortar texto, y los nombres de forma de hasta 40 caracteres no rompen las tablas ni los campos del cobro.
2. **Teclado y foco:** con Tab se llega a la subnavegación de Caja, a los enlaces de cada fila (editar e historial), a los campos y a los botones. El foco se ve siempre y el orden es lógico.
3. **Contraste:** diferencias («Sobrante», «Faltante», «Cuadra»), avisos (éxito y conflicto), errores junto al campo, textos secundarios y encabezados de tabla, sobre el fondo oscuro del admin. Puede medirse con axe DevTools o con Lighthouse.
4. **Aviso de conflicto:** se ve arriba del formulario, se entiende sin depender del color y muestra los datos vigentes.
5. **Cobro con 12 formas:** a 360 px todos los campos `pago.*` tienen su etiqueta visible y se alcanzan sin desbordar.

### Cierre del QA del PR 2

Con lo demostrado en las rondas 1 y 2 y la decisión del usuario sobre la parte visual:

- CA-T2-5, CA-T2-8 (API), CA-T2-9, CA-T2-12, CA-T2-15, PT-7 y PT-8: PASS con evidencia.
- DEF-005: corregido y verificado. Sin defectos abiertos.
- `npm test`, `typecheck` y `lint`: en 0.
- Sin regresión.

Remanentes, comprobados de nuevo al cerrar:

- ninguna base `restaurante_test*`;
- ningún proceso de Vitest ni servidor;
- puertos 3191 a 3193 libres;
- solo el worktree principal;
- ninguna sonda `qa-req-f-057-pr2*` en el árbol;
- sin carpetas del QA en el scratchpad;
- ninguna pestaña abierta.

**Resultado final:** QA_APPROVED

## QA Action Plan — PR 3

### Objetivo

Validar con evidencia que el PR 3 cumple CA-T2-2, 3, 4, 6, 8 (pantallas) y 17, PT-2 y DEF-004 (PC-5), y que no hay regresión en T1, el PR 1 ni el PR 2. El PR 3 trae la operación de la caja en el admin, la caja obligatoria para vender, el cobro con propina y vales, la medición R-T2-2 y la documentación. El Cajero no debe ver lo esperado en ningún HTML, error ni log. La experiencia sin JavaScript, por teclado y a 360, 768 y 1440 px debe ser utilizable y fiel al diseño aprobado en Stitch con sus 6 ajustes. El despliegue debe advertir que hay que abrir la caja antes del primer cobro.

Base: rama `feature/REQ-F-057-ventas-caja-pantallas`, árbol sin commit sobre `main` `356622f`. Fuera de alcance: `.github/hooks/`, `prompt.md` y `restaurante/inventory-manager/PRODUCT.md`.

El usuario aceptó la desviación de DT-T2-18 («Conservarla (Recomendado)»): `cashRequired` sigue como opción, la `api` la enciende y el dominio la deja apagada por defecto. Se valida que en la `api` real esté encendida y no se trata como defecto.

NotebookLM no está disponible como herramienta en este agente, así que no se consultó.

Código explorado con CodeGraph: `suggestedTips`, `TIP_SUGGESTION_PERCENTS`, `readTip` (core y POS), `renderCheckout`, `createSaleRepository` (`cashRequired`, `placeSale`) y `createCashController`. El blast radius de `suggestedTips` → `cash.test.ts`, de `readTip` → `prisma-sales.test.ts` y `admin-sales-e2e.test.ts`, y de `createSaleRepository` → `server.ts`, `inventory-seed-dev.ts`, `prisma-sales`, `prisma-cash` y el arnés de la `api`.

### Requisito bajo prueba

PR 3 del Technical Action Plan:

- pantallas de la caja: abrir con conteo por denominación y fondo sugerido, entradas y retiros, Z ciego y su resultado (RF-T2-2 a RF-T2-9 en el admin);
- caja obligatoria para vender (PT-2, D-T2-2) con la captura diferida exenta y su paso a «Fuera de corte» (DT-T2-10);
- cobro con propina sugerida de 10, 15 y 20 % y monto libre, con «Se deja en», la confirmación de una propina mayor que el total (PC-5, PC-6, DT-T2-15) y las formas del catálogo, incluidos los vales (CA-T2-4);
- menú «Caja» por rol;
- R-T2-2;
- documentación: `arquitectura.md`, `README.md`, `despliegue.md` con la vuelta atrás (O-6) y `.claude/CLAUDE.md` §8.

### Criterios de aceptación (cada uno → pruebas que lo cubren)

| CA / regla | Pruebas |
|---|---|
| CA-T2-2 (apertura con nota si difiere) | F-1 a F-4, N-1, N-2, BR, A |
| CA-T2-3 (sin caja no se cobra) | F-10 a F-12, N-8, I-4 |
| CA-T2-4 (propina y vales) | F-13 a F-19, N-9 a N-12 |
| CA-T2-6 (entradas y retiros) | F-5, F-6, N-3, N-4, I-2 |
| CA-T2-8 (Z ciego en las pantallas) | F-7 a F-9, P-1 a P-5, I-3 |
| CA-T2-17 (de punta a punta sin JS, teclado y 360 px) | F-1 a F-19, NJ-1 a NJ-3, BR-1 a BR-4, A-1 a A-5 |
| PT-2 y DT-T2-10 (caja obligatoria, captura diferida exenta) | F-10 a F-12, F-20, D-2 |
| DEF-004 / PC-5 (redondeo de las sugeridas) | F-14, N-11 |
| DT-T2-16 (menú y pantallas por rol) | M-1, M-2 |
| R-T2-2 (rendimiento) | PF-1 a PF-3 |
| Documentación y despliegue | D-1 a D-4 |
| Diseño aprobado de Stitch (6 ajustes) | UI-1 a UI-8 |

### Riesgos identificados

1. **Fuga del esperado al Cajero** en el HTML del Z, en los errores (422, 409) o en el resultado: un importe esperado o una cifra de ventas en un `value`, un atributo `data-*`, un comentario o un texto de ayuda.
2. **Caja obligatoria**: que una venta pase sin caja, que se bloquee también la captura diferida, o que el 409 pierda lo escrito o cambie la clave y genere un duplicado al reintentar.
3. **Redondeo de la propina**: diferencias de un centavo entre la vista previa, la vista con «Calcular totales y cambio», el JS opcional y la API.
4. **Propina en una forma no pagada o mayor que su pago**; confirmación de una propina mayor que el total que se pierda al recalcular.
5. **Idempotencia en el navegador**: doble clic, recarga del POST, botón atrás y reenvío en apertura, movimientos, Z y venta.
6. **Z en carrera** con otra persona que confirma el Z mientras se cuenta (409 sin guardar) o con una venta (PC-9).
7. **Responsive**: tablas de denominaciones y el cobro con 12 formas a 360 px; un pie fijo o una barra inferior que tape campos (ajustes 4 y 5).
8. **Accesibilidad**: radios de propina que solo cambien de color (ajuste 2), errores no asociados, foco perdido tras el PRG, y el enlace que abre otra pestaña sin anunciarlo.
9. **Despliegue**: producción deja de vender hasta que se abra la caja, y la vuelta atrás (O-6).
10. **Regresión de T1**: POS, anulación, pendientes, enlaces y lista del Cajero, ahora que el arnés y el e2e abren la caja.

### Pruebas funcionales

- **F-1** «Abrir caja» con la caja cerrada:
  - tablas de billetes y monedas, «Otras monedas» y fondo sugerido a la vista;
  - «Calcular total» da el subtotal por fila y el total, calculados en el servidor y sin JS.
- **F-2** Un conteo igual al sugerido abre sin nota (303).
- **F-3** Un conteo distinto muestra «Difiere del fondo sugerido por ±$X: escribe una nota.». Sin nota da 422 con el error junto al campo; con nota abre.
- **F-4** Con la caja abierta, la página muestra quién la abrió y cuándo, sin cifras. Una caja olvidada de un día anterior (PC-4, con fecha simulada o datos sembrados) muestra su aviso.
- **F-5** Entrada y retiro con motivo: PRG 303, aparecen en la lista sin totales.
- **F-6** Movimientos con la caja cerrada: redirige a `/caja?ok=cerrada`.
- **F-7** Z ciego:
  - banner «Cuenta sin ver lo esperado…»;
  - Efectivo por denominación, y las formas «por importe» en orden;
  - las «sin conteo» no aparecen;
  - «Calcular total» y «Confirmar corte» → 303 a `/caja/cortes/<id>?ok=corte`.
- **F-8** Resultado del Cajero:
  - contado y diferencia por forma, con icono y texto («Sobrante», «Faltante», «Cuadra»);
  - sin botón Imprimir y en español;
  - el Gerente ve el detalle con lo esperado.
- **F-9** «Corte Z» con la caja cerrada redirige.
- **F-10** Venta sin caja (Cajero): el cobro muestra «Abre la caja para cobrar.» después de los errores, con el enlace a otra pestaña (`target="_blank" rel="noopener"`, anunciado en el texto). «Confirmar venta» da 409 con lo escrito y la misma `clave`.
- **F-11** Se abre la caja en la otra pestaña y se vuelve a «Confirmar venta» con la misma clave: 303, una sola venta y asignada a la sesión.
- **F-12** PC-9: el Z se confirma entre la vista y la confirmación → 409 `CASH_CLOSED_DURING_SALE` con lo escrito; no se guarda nada.
- **F-13** Cobro con propina: `fieldset` «Propina» con «Sin propina», «10 % ($X)», «15 %», «20 %» y «Monto libre»; «Se deja en» con las formas activas; el bloque «Venta / Propina / Por cobrar».
- **F-14** Sugeridas: $260 → $26/$39/$52. Totales con medio centavo, por ejemplo $25.05 → 10 % = $2.505 → $2.51; 15 % de $0.10 = 1.5 c → 2 c. Deben coincidir la vista sin JS, el JS opcional y la API.
- **F-15** Monto libre, con decimales y con coma o punto según la regla del campo.
- **F-16** Propina mayor que el total: aparece la casilla de confirmación (`tipConfirmed`). Sin marcarla, 422 junto al campo; marcada, 303.
- **F-17** Pagos que cubren solo la venta y no la propina: 422 «faltan $X». Si cubren venta más propina: 303, con `tip_cents` y `tip_method` en el detalle.
- **F-18** Vales y formas nuevas del catálogo: pago mixto con cambio en efectivo; «Se deja en» en una forma no pagada da 422 `tip.method`.
- **F-19** «Calcular totales y cambio» sin JS recalcula la propina, «Por cobrar» y el cambio, y conserva la elección.
- **F-20** Captura diferida del Gerente o Administrador con la caja cerrada (otra fecha y nota): 201, en «Fuera de corte». Un Cajero no puede capturar con otra fecha.

### Pruebas negativas y casos límite

- **N-1** Apertura con piezas negativas, decimales, más de 9 999, una denominación inventada o un campo de más → 400 o 422 sin escribir.
- **N-2** 409 `CASH_SESSION_OPEN` (otra persona abrió mientras se contaba): se muestra la caja vigente con el aviso.
- **N-3** Movimiento con importe 0, negativo o por encima del tope, o sin motivo: 422 junto al campo.
- **N-4** Movimiento con un tipo manipulado: 400.
- **N-5** Z con el `sessionId` de otra sesión o con más de 12 importes: 400. Un Z que otra persona ya confirmó: 409 sin guardar.
- **N-6** Z con importes inválidos («Otras monedas» por encima del tope, negativos o texto): 422 junto al campo.
- **N-7** Formularios desde otro origen o sin CSRF: rechazados.
- **N-8** Cajero sin caja que manipula el formulario para mandar `soldAt` o `fecha`: rechazado. La venta no se registra fuera de corte.
- **N-9** Propina con importe imposible (texto, negativo, más de dos decimales): 400 o error junto al campo.
- **N-10** Propina en una forma inactiva o inexistente: 422.
- **N-11** Total 0 o muy pequeño, y total en el tope: la sugerida no desborda ni da negativo.
- **N-12** Propina con la caja cerrada: el 409 de caja cerrada tiene prioridad y conserva la propina escrita.

### Idempotencia en el navegador

- **I-1** Doble clic en «Abrir caja», «Confirmar corte» y «Confirmar venta»: una sola fila.
- **I-2** Recarga de la respuesta de un POST y el botón atrás con reenvío en apertura, movimiento, Z y venta: no se duplica nada. El reenvío del Z muestra el mismo resultado.
- **I-3** El reenvío del Z por el Cajero sigue sin lo esperado.
- **I-4** El reintento tras el 409 de caja cerrada usa la misma clave y no deja venta doble.

### Privacidad del corte ciego en las pantallas (CA-T2-8)

- **P-1** HTML de `/caja`, del Z (GET, con errores 422, 409 y la vista de «Calcular total") y del resultado del Cajero: se buscan los valores esperados conocidos de antemano, las cifras de ventas, `expected`, «Esperado» y los atributos `data-*` con importes.
- **P-2** El resultado del Cajero solo muestra contado y diferencia. Además se informa que el esperado puede deducirse de ellos (RF-T2-9, O-8 del PR 2).
- **P-3** Logs de la `api` y del admin durante todo el recorrido: solo ids y códigos, sin importes, conteos, notas ni motivos.
- **P-4** El JS opcional no pide ni recibe datos de la caja.
- **P-5** El Cajero no llega a «Corte X», «Cortes Z», «Fuera de corte», «Formas de pago» ni «Fondo sugerido» (403).

### Menú y roles

- **M-1** «Caja» en la cabecera para Cajero, Gerente y Administrador; ausente para Editor y Cocina, que reciben 403 en `/caja`, en movimientos y en el Z.
- **M-2** Subnavegación: el Cajero ve «Caja», «Entradas y retiros» y «Corte Z»; el Gerente y el Administrador ven además los 5 enlaces de gestión.

### Sin JavaScript

- **NJ-1** Apertura, movimientos, Z y cobro con propina completos por HTTP sin ejecutar JS (sondas) y en el navegador con JS desactivado para el origen local, si la extensión lo permite. Si no, se demuestra con las sondas HTTP.
- **NJ-2** No hay pie fijo ni barra inferior que tapen campos (ajustes 4 y 5).
- **NJ-3** Con JS, `sale-pos.js` actualiza en vivo la propina, «Por cobrar» y lo que falta, con los mismos importes que el servidor. Sin errores en consola.

### Pruebas UX/UI (frente a Stitch y sus 6 ajustes)

Se comparan con las capturas aprobadas de `/private/tmp/claude-501/s/272227893274/scratchpad/stitch-caja/` (`abrir.png`, `cobro.png`, `cobro-s.png`, `z.png` y `z-s.png`). `_stich_source_/` no tiene estas pantallas.

- **UI-1** «Abrir caja»: estructura, orden, tablas, total y aviso de diferencia.
- **UI-2** Z ciego: banner, grupos y botones.
- **UI-3** Cobro: bloque de propina, «Se deja en», pagos y totales.
- **UI-4** Ajuste 1: «Se deja en» es la forma de pago.
- **UI-5** Ajuste 2: los radios de propina tienen marca y texto, no solo color.
- **UI-6** Ajuste 3: el resultado del Z no tiene Imprimir y está en español.
- **UI-7** Ajustes 4 y 6: el total contado y los totales salen sin JS y sin pie fijo.
- **UI-8** Ajuste 5: no hay barra de navegación inferior. Colores, tipografía y espaciados con los tokens del admin.

### Pruebas responsive (navegador)

- **BR-1** Con 12 formas activas, a 360×800, 768×1024 y 1440×900: `/caja` cerrada y abierta, movimientos, Z, resultado, cobro con propina y el aviso de caja cerrada. Sin desbordamiento horizontal (`scrollWidth` ≤ `clientWidth`) y con capturas.
- **BR-2** Las tablas de denominaciones a 360 px: sin cortes y con los campos alcanzables.
- **BR-3** Nombres de forma de 40 caracteres en el Z y en el cobro.
- **BR-4** Áreas táctiles de radios, casillas y botones adecuadas a 360 px.

### Pruebas de accesibilidad

- **A-1** axe-core (WCAG 2.1 A y AA más buenas prácticas) en el navegador, con contraste medido, en todas las pantallas y estados: errores, 409, aviso de diferencia, caja cerrada en el cobro y confirmación de propina. Objetivo: 0 violaciones serias o críticas.
- **A-2** Un `h1`, jerarquía de encabezados, `fieldset` y `legend` en propina y conteos, `label` en cada campo, y errores asociados (`aria-describedby` o junto al campo) y anunciados (`role="alert"` en el resumen).
- **A-3** Recorrido completo solo con teclado a 360 px: apertura, cobro con propina y Z. Foco siempre visible, orden lógico, y nada tapado.
- **A-4** Estados que no dependen solo del color: diferencias del Z, propina elegida y avisos.
- **A-5** El enlace que abre otra pestaña lo anuncia en su texto.

### Pruebas de performance

- **PF-1** Se repite R-T2-2 con HTTP real: 1 y 5 cajeros contra la `api` local, con propina, corte X y el Z en carrera. Se mide p50 y p95 de la venta y la espera del Z, y se compara con la medición de la implementación (p95 < 300 ms con 1 cajero y < 1 s con 5; sin 503). Son tres repeticiones, sin reducirlas.
- **PF-2** `EXPLAIN` de las ventas del corte: usa el índice de sesión.
- **PF-3** Peso de `sale-pos.js` y CSS del admin dentro del presupuesto del admin (JS < 300 kB y CSS < 50 kB gzip, como orientación) y sin errores de consola.

### Documentación y despliegue

- **D-1** `restaurante/docs/arquitectura.md`, `restaurante/README.md` y `.claude/CLAUDE.md` §8 describen lo que existe: rutas, roles, caja obligatoria y captura diferida. No describen nada inexistente.
- **D-2** `restaurante/docs/despliegue.md`: dice que tras desplegar hay que abrir la caja antes del primer cobro, y explica la migración aditiva y la vuelta atrás O-6 (con `DATABASE_ALLOW_NEWER_SCHEMA=true`, Vales se ven como Efectivo y la propina no se ve, sin 500 ni cambios de datos).
- **D-3** Se comprueba lo que la nota describe: con la `api` real recién migrada, la primera venta sin caja da 409 y tras abrir, 201. La vuelta atrás con el código de `main` anterior a T2 (worktree de A-5) sobre la misma base, con ventas con propina y vales, se ejecuta tal como está escrita.
- **D-4** `cashRequired`: encendido en `api/src/server.ts` y apagado por defecto en el dominio, según la decisión del usuario.

### Pruebas de regresión

- **R-1** `npm run build:css`, `npm run typecheck`, `npm run lint` (0, sin avisos) y `npm test` completo.
- **R-2** T1 por la `api` y el admin con la caja abierta: POS (variantes, cambio y precio cambiado), captura diferida, anulación, pendientes, enlaces, lista y detalle del Cajero.
- **R-3** PR 1 y PR 2: privacidad de la API, matriz de permisos y catálogo (las pruebas permanentes de la suite).
- **R-4** Mutaciones sobre una copia desechable. Por ejemplo:
  - `cashRequired` a `false` en `server.ts`;
  - quitar la exención de la captura diferida;
  - cambiar la fórmula de `suggestedTips` (sin el +50, con `round`);
  - pintar el esperado en el Z del Cajero;
  - cambiar la `clave` tras el 409;
  - quitar el aviso «Abre la caja para cobrar.»;
  - aceptar la propina sin `tipConfirmed`;
  - aceptar movimientos con la caja cerrada.

  Cada mutante vivo se informa como hallazgo de cobertura.

### Pruebas automatizadas (existentes y sondas temporales)

- Existentes: `cash.test.ts`, `admin-cash-api.test.ts`, `admin-sales-api.test.ts`, `enhancements.test.ts`, `admin-sales-e2e.test.ts` (casos 1 y 3) y la suite completa.
- Sondas temporales (`qa-req-f-057-pr3-*`, no se commitean y se borran):
  - recorrido HTTP del admin por rol con barrido de privacidad del HTML y los logs;
  - propina y redondeo, comparando servidor, JS opcional en jsdom y API;
  - idempotencia;
  - PC-9;
  - R-T2-2 con HTTP;
  - axe.

  Un defecto sin cobertura se propone como prueba permanente en el QA Report, sin añadirla.

### Pruebas en navegador

Claude in Chrome sobre los servidores de A-6, en una pestaña nueva:

- capturas a los 3 anchos;
- medición de desbordamiento;
- recorrido con teclado y foco;
- axe con contraste;
- el JS opcional en vivo y la consola;
- el enlace «Abre la caja» en otra pestaña (sin seguir enlaces externos);
- comparación con las capturas de Stitch.

**Si la extensión sigue viendo dos Chrome** (en el PR 2 respondió «Browser 1» y «Browser 2» aunque se cerró uno): no se elige ninguno por cuenta propia. Primero se hace todo lo demás.

- **CA-T2-17** pide expresamente el recorrido por teclado y a 360 px. Si nada más cubre ese criterio, se devuelve `NEEDS_USER_DECISION` con tres opciones:
  - desconectar la extensión en uno de los dos navegadores o perfiles, porque cerrar una ventana no basta si el otro navegador sigue abierto;
  - indicar qué navegador usar;
  - aceptar esa parte como revisión manual del usuario, con la lista de revisión manual del ticket.
- Con el navegador bloqueado, axe se ejecuta en jsdom (sin contraste) como evidencia parcial.

### Evidencia requerida

- Salidas de R-1.
- Tabla de F, N, I, P y M con el estado real.
- Barrido de privacidad: valores buscados y resultado.
- Comparación del redondeo (servidor, JS y API) con sus casos.
- Capturas por pantalla y ancho, con `scrollWidth`.
- axe por pantalla y estado.
- Tabla de mutantes.
- PF-1 con sus tres repeticiones y el `EXPLAIN`.
- Revisión de la documentación con el procedimiento ejecutado.
- Limpieza comprobada.

### Criterios de aprobación

- CA-T2-2, 3, 4, 6, 8 y 17, PT-2 y PC-5 en PASS con evidencia; CA-T2-17 con navegador o con la decisión del usuario.
- Ninguna fuga del esperado hacia el Cajero: cualquiera es CRITICAL.
- Sin defectos BLOCKER ni CRITICAL; los MAJOR, con decisión del usuario.
- `typecheck`, `lint` y `npm test` en 0. Sin regresión en T1, el PR 1 ni el PR 2.
- Documentación coherente con lo implementado, y la nota de despliegue verificada.

### Autorizaciones necesarias (cada una por separado; no se heredan de los PR 1 y 2)

- **A-1** Sondas temporales en `restaurante/landing-pages/tests/`: MySQL real, R-T2-2 con HTTP, PC-9 y la vuelta atrás. Se borran al terminar.
- **A-2** Sondas temporales en `restaurante/api/tests/` y `restaurante/inventory-manager/tests/`: recorrido HTTP, redondeo, jsdom y axe. Se piden aparte porque la regla del agente solo permite `landing-pages/tests/`. Se borran al terminar.
- **A-3** Bases desechables `restaurante_test_qa_pr3*` en el MySQL de pruebas (127.0.0.1:3307), migradas y borradas al terminar.
- **A-4** Copia desechable del árbol (clon APFS en el scratchpad) para las mutaciones de R-4. Se borra al terminar.
- **A-5** `git worktree` de `main` anterior a T2 con `npm ci` (descarga paquetes), para ejecutar la vuelta atrás de `despliegue.md` (D-3) sobre una base de A-3. Se elimina al terminar.
- **A-6** Servidores locales (`api` e `inventory-manager`; para D-3, también la `api` del worktree) en `127.0.0.1` y puertos libres, contra bases de A-3. Usuarios de prueba de los 5 roles creados por la API y logs capturados al scratchpad. Se detienen al terminar.
- **A-7** Claude in Chrome: una pestaña nueva sobre los servidores de A-6, cerrada al terminar. Incluye desactivar JavaScript solo para el origen local, si la extensión lo permite, y volver a activarlo. Si sigue viendo dos Chrome, se aplica lo descrito en «Pruebas en navegador».
- **A-8** axe-core obtenido con `npm pack axe-core` (descarga del registro de npm) en un directorio propio del scratchpad, inyectado en la pestaña de A-7 o en jsdom, y borrado al terminar. No se añade al proyecto.

## QA Report — PR 3

### Ronda

1 (2026-12-10). Rama `feature/REQ-F-057-ventas-caja-pantallas`, sin commit, sobre `main` `356622f`. Autorizaciones aplicadas: solo A-1 a A-8 del plan del PR 3.

### Pruebas ejecutadas

| Prueba | Comando o acción | Resultado real |
| ------ | ---------------- | -------------- |
| Regresión completa | `npm run build:css`, `typecheck`, `lint`, `npm test` (desde `restaurante/`) | Todo con código 0. landing-pages: 63 archivos, 1350 pruebas. api: 69 archivos, 935 pruebas. inventory-manager: 22 archivos, 347 pruebas. |
| Recorrido del admin por HTTP, sin JavaScript (A-2, A-3, A-6) | Sondas temporales `inventory-manager/tests/qa-req-f-057-pr3-*.ts` contra la `api` (127.0.0.1:3291) y el admin (127.0.0.1:3293) reales, con la base desechable `restaurante_test_qa_pr3` y cinco roles | Ver los criterios y los defectos. |
| Privacidad del Z ciego (P-1 a P-5) | Barrido de las páginas de la Cajera: GET, «Calcular», 422, 409, resultado y reenvío. Busca las 9 cifras secretas del corte X (esperado, ventas y propinas por forma) en 5 formatos | Ninguna cifra esperada en ninguna página de la Cajera. «Esperado» solo sale en la instrucción «Cuenta sin ver lo esperado». La única coincidencia fue un importe que la propia Cajera escribió. |
| Logs | Búsqueda de notas, motivos, importes y «propina» en los logs de la `api` y del admin | Nada privado. Solo eventos con su id (`cash_opened`, `cash_open_replayed`, `cash_open_conflict`, `cash_movement_added/replayed`, `cash_cut_closed/replayed/conflict` y `sale_cash_closed`) y ningún `level:error`. |
| Redondeo de la propina | `suggestedTips` contra la regla «mitad hacia arriba», exhaustivo para totales de $0 a $2 000.00 | 600 003 casos y 0 diferencias. $260 da 26/39/52; $25.05 da 2.51/3.76/5.01. |
| JS opcional | `sale-pos.js` en jsdom sobre el cobro real de Birria ($195) | La propina y el «Por cobrar» coinciden con el servidor: 0 → $195.00; 10 % → $214.50; 15 % → $224.25; 20 % → $234.00; monto libre 12.5 → $207.50. |
| Accesibilidad (A-8) | axe-core 4.14.1 en jsdom (wcag2a/aa, 21a/aa y best-practice) sobre 18 pantallas o estados de caja y cobro | 0 violaciones y un solo `h1` en cada una. El contraste queda «incompleto» en jsdom. |
| R-T2-2 (PF-1) | Ventas por HTTP con la caja abierta, 3 repeticiones | 1 cajero (n=40): p50 de 18.7 a 20.2 ms y p95 de 22.9 a 27.9 ms. 5 cajeros (n=60): p50 de 34.3 a 36.1 ms y p95 de 47.6 a 51.2 ms. Corte X: p95 de 13.6 a 18.1 ms. Z frente a 5 ventas en vuelo: el Z da 201 (35.8 ms), las 5 ventas dan 409 y ninguna da 500. `EXPLAIN` usa `ref` sobre `sale_cash_session_id_cash_assignment_status_idx`. |
| Peso (PF-3) | gzip | `sale-pos.js` pesa 2 074 B y `main.css` del admin 6 621 B. |
| Despliegue (D-3) | Primera venta sobre la base recién migrada | 409 `CASH_SESSION_CLOSED`. Tras abrir la caja, 201. |
| Vuelta atrás (A-5, D-4) | Worktree de `main` anterior a T2 (`bd63ba3`) con `npm ci`, y su `api` (`DATABASE_ALLOW_NEWER_SCHEMA=true`) y su admin sobre la base del PR 3, siguiendo `docs/despliegue.md` tal como está escrito | Coincide con lo documentado. Las ventas con Vales se ven como Efectivo y la propina no se ve. `/caja` da 404. Una venta sin caja da 201 con `cash_assignment` NULL. Ningún error. De vuelta al PR 3, las ventas conservan Vales y su propina. |
| Mutaciones (A-4) | Copia APFS desechable con 8 mutantes | 6 muertos y 2 vivos (ver «Regresión»). |
| Navegador (A-7) | `tabs_context_mcp` al empezar y antes de la parte visual | Las dos veces había dos Chrome conectados («Browser 1» y «Browser 2»). No elegí ninguno y no se hizo la parte visual. |

### Criterios de aceptación

| CA | Resultado | Evidencia |
| -- | --------- | --------- |
| CA-T2-1 | PASS | Doble envío simultáneo de la apertura más una recarga: tres respuestas 303 y una sola sesión. Dos personas con su propio formulario: la segunda recibe 409 «Ya hay una caja abierta… Tu conteo no se guardó», sin cifras. |
| CA-T2-2 | PASS | Fondo sugerido $1 500 y contados $1 030.50: «Calcular» avisa «Difiere… por -$469.50». Sin nota da 422 con el error en el campo (`aria-invalid` y `aria-describedby`). Con nota, la caja se abre. 10 000 piezas, piezas negativas o decimales, o una denominación inventada: 422. |
| CA-T2-3 | PASS | Cobro con la caja cerrada: aviso «Abre la caja para cobrar.» y enlace `/caja` con `target=_blank` y `rel=noopener` («Abre la caja (se abre en otra pestaña)»). Al confirmar: 409, la misma `clave`, y conserva el pago y la propina. El gerente abre la caja, la Cajera reintenta y queda una sola venta. |
| CA-T2-4 | PASS | Venta de $260 por el admin: las opciones son 10 % ($26.00), 15 % ($39.00) y 20 % ($52.00). Efectivo $200 + Tarjeta $80 da 422 «faltan $6.00». Efectivo $200 + Tarjeta $86, con la propina en Tarjeta: total 26000 y propina 2600 en Tarjeta. |
| CA-T2-6 | PASS | Importe 0 y sin motivo: 422 con los dos errores. Tipo manipulado: 422. Reenvío con la misma clave: un solo movimiento. |
| CA-T2-7 | **FAIL** | DEF-006. |
| CA-T2-8 | PASS en privacidad e idempotencia; afectado por DEF-006 | El barrido no encuentra fugas. Dos confirmaciones simultáneas y un reenvío dan un solo Z. Sesión manipulada: 409. Más de 12 importes: 400. Resultado de otra Cajera: 403. |
| CA-T2-9 | PASS | En el menú, la Cajera solo ve Caja, Entradas y retiros y Corte Z. El Gerente y el Administrador ven además Corte X, Cortes Z, Fuera de corte, Formas de pago y Fondo sugerido. El Editor y Cocina reciben 403. |
| CA-T2-10 | PASS | PC-9: un Z entre el cobro y su confirmación da 409, la misma clave y nada registrado. Ninguna venta queda fuera de una sesión ni en dos. |
| CA-T2-13 | PASS | Caja olvidada de ayer: aviso «Caja abierta desde el 09/12/2026: haz el corte» y se sigue vendiendo en esa sesión. |
| CA-T2-14 | PASS | La captura diferida del Gerente va a `fuera_de_corte` y aparece en «Fuera de corte». La Cajera no tiene `fecha` ni `nota`; si las manipula, 403. |
| CA-T2-16 | PASS | Regresión completa y vuelta atrás. |
| CA-T2-17 | PASS por HTTP, sin JavaScript; BLOCKED en navegador | Teclado, foco y 360 px pendientes por los dos Chrome conectados. |

### Defectos encontrados

### DEF-006
- Severidad: CRITICAL
- Criterio de aceptación afectado: CA-T2-7 y CA-T2-8 (el Z registra lo contado). En el plan, N-5: un importe inválido en el Z da 422 y no se guarda nada.
- Descripción: en «Corte Z», un importe contado que no es un número válido en pesos (`1,000.00`, `1 000`, `abc`, `12.345`) se toma como $0 al confirmar. El Z se cierra con un faltante falso y no se puede recontar. «Calcular» sí marca el campo como erróneo, pero no impide confirmar. Causa observada: `pesosOrZero` (`restaurante/inventory-manager/src/controllers/cash.ts`, línea 92) hace `parsePesos(raw) ?? 0`, que convierte el `undefined` de un valor inválido en 0. Por eso las comprobaciones `amount === undefined` (líneas 289 y 347) nunca se cumplen. Su comentario dice «inválido, undefined».
- Pasos para reproducir: 1) abrir la caja; 2) registrar una venta con Tarjeta de $990; 3) como Cajera, escribir Tarjeta `1,000.00` en `/caja/corte-z` y pulsar «Confirmar corte Z».
- Resultado esperado: 422 «Escribe un importe en pesos…» en el campo, sin guardar nada.
- Resultado actual: 303 `/caja/cortes/1?ok=corte`. La Cajera ve «Tarjeta $0.00 ! Faltante $990.00» y el Z guardado tiene `tarjeta contado=0 dif=-99000`. Con `m.vales=abc` pasa lo mismo.
- Evidencia: sondas `qa-req-f-057-pr3-def.ts` y `qa-req-f-057-pr3-z.ts`. `parsePesos('1,000.00')` devuelve `undefined` y `pesosOrZero` devuelve 0.
- Impacto: el Z es el registro de cierre y es inmutable. Un error de captura común (la coma de miles) deja un faltante falso permanente a nombre de la Cajera. En «Entradas y retiros», la misma causa convierte `1,000` en 0: la API lo rechaza con un mensaje engañoso («importe mayor que $0») y no guarda nada.
- Recomendación: un importe inválido en el Z y en los movimientos debe dar 422 en su campo, sin llamar a la API. Conviene una prueba funcional del Z con un importe inválido.

### Regresión

- `npm test` completo en verde (2 632 pruebas). `typecheck` y `lint` en 0. Las ventas de T1 y su detalle no cambian.
- Mutantes:
  - M1 (`cashRequired: false` en `server.ts`): MUERTO.
  - M2 (redondeo +49): MUERTO.
  - M3 (cambiar «Abre la caja para cobrar.»): **VIVO**.
  - M4 (propina mayor sin confirmar): MUERTO.
  - M5 (otra clave tras el 409): MUERTO.
  - M6 (quitar la exención de la captura diferida): MUERTO.
  - M7 (movimiento sin comprobar que la sesión bloqueada sigue `abierta`, es decir, en carrera con el Z): **VIVO**.
  - M9 (el JS ignora la propina sugerida): MUERTO.
- Los dos vivos no son defectos, son huecos de prueba:
  - M3: la e2e comprueba el texto del enlace, que ya cubre CA-T2-3.
  - M7: ninguna prueba cubre un movimiento concurrente con el Z. Es candidata a una prueba de MySQL si el usuario lo decide.
- No se mutó la vista para que el resultado del Z de la Cajera muestre el esperado: el contrato de la vista «resultado» no lo trae (PR 2). Lo cubre el barrido de privacidad.

### Responsive

Sin comprobar en el navegador por los dos Chrome conectados. Quedan pendientes 360, 768 y 1440 px.

### Accesibilidad

axe da 0 violaciones en 18 estados. Los errores están junto a su campo con `aria-invalid` y `aria-describedby`. El Z indica su estado con texto («Cuadra», «Sobrante» y «Faltante»), no solo con color. El enlace que abre otra pestaña lo dice en su texto. Foco visible, tabulación y contraste quedan pendientes en el navegador.

### UX/UI

Por HTML, la estructura sigue el plan: «Abrir caja» con tablas de billetes y monedas, «Calcular total» y «Abrir caja»; la instrucción del Z ciego; el bloque Venta / Propina / Por cobrar; «Se deja en»; y el «Resultado del corte Z». La comparación visual con Stitch (UI-1 a UI-8) queda pendiente del navegador.

### Performance

R-T2-2 está en el orden de lo que midió el desarrollo. El índice se usa y los assets están dentro del presupuesto del admin.

### SEO

No aplica (admin interno).

### Pendientes de revisión manual

- La lista de «Implementation Result → PR 3».
- UI-1 a UI-8.
- Responsive.
- Teclado y foco.
- Contraste.
- Impresión del resultado.
- El JS en un navegador real.

Se retoman en la revalidación tras corregir DEF-006, si para entonces hay un solo Chrome conectado.

### Resultado final

QA_REJECTED

### Ronda 2

2026-12-10. Revalidación de la corrección de DEF-006 («Correcciones del QA del PR 3 (ronda 1)»). Decisiones del usuario:
- corrección: «Aprobar y volver a QA (Recomendado)»;
- sin prueba para M7: «No añadirla (Recomendado)»;
- parte visual: «Revisión manual mía (Recomendado)».

No se usó Chrome. Autorizaciones usadas: A-2 y A-3 (sondas temporales y la base `restaurante_test_qa_pr3`), A-4 (copia desechable para el mutante) y A-6 (servidores en 127.0.0.1:3291 y 3293).

**Qué cambió desde la ronda 1:** `pesosOrZero` en `inventory-manager/src/controllers/cash.ts` (un importe inválido da `undefined`, el vacío da `null` y «0» da 0) y el caso 3 de `landing-pages/tests/integration/admin-sales-e2e.test.ts`.

#### Pruebas ejecutadas

| Prueba | Resultado real |
| ------ | -------------- |
| `build:css`, `typecheck`, `lint` y `npm test` | Todo con código 0. landing-pages: 63 archivos, 1350 pruebas. api: 69 archivos, 935 pruebas. inventory-manager: 22 archivos, 347 pruebas. |
| Importes inválidos (`1,000.00`, `1 000`, `abc`, `12.345`) en el **Z**: Tarjeta y Vales, con «Calcular» y con «Confirmar» | 16 de 16 dan 422, con `aria-invalid=true`, el valor conservado y «Escribe un importe en pesos…» en el campo. Ningún corte creado y la caja sigue abierta. Después, la misma clave confirma el Z correcto (303), el reenvío lleva al mismo Z y hay un solo corte. |
| Z con una forma por importe vacía | 422 «Escribe el total contado de Tarjeta» en el campo, con la ayuda «Escribe 0 si no hubo», como se decidió. |
| Los mismos importes en **Entradas y retiros** | 4 de 4 dan 422 «Escribe un importe en pesos…» en el campo, con el valor conservado. Vacío da 422 «mayor que $0», según lo decidido. Ningún movimiento creado. Después, la misma clave guarda el movimiento y el reenvío no lo duplica (1 movimiento). |
| Los mismos importes en **«Otras monedas» de la apertura**, con «Calcular» y con «Abrir» | 8 de 8 dan 422 en el campo, con el valor conservado. No se abre ninguna sesión. Después, la misma clave abre la caja (303). |
| Los mismos importes en el **cobro** (`pago.efectivo`, `recibido` y `propina.libre`) | 12 de 12 dan 422 con su mensaje en el campo y el valor conservado. Ninguna venta creada. Después, la misma clave registra la venta (303 `/ventas/1`). |
| Privacidad del Z ciego | Busqué las 9 cifras secretas del corte X en 5 formatos en estas páginas de la Cajera: GET, «Calcular», 422 por importe inválido, 422 por vacío, 422 por «Otras monedas», y el resultado. No hay ninguna fuga. |
| Logs | Ningún importe escrito ni motivo, y ningún `level:error` en la `api` ni en el admin. |
| Prueba permanente contra su mutante (A-4) | En una copia APFS desechable restauré `return amount ?? 0;` y la e2e falla: espera «Escribe un importe en pesos» y recibe «Escribe un importe mayor que $0…». Mutante MUERTO. |

#### Criterios de aceptación (ronda 2)

- **CA-T2-7: PASS.** Lo contado se guarda tal como se escribe, o el formulario se rechaza.
- **CA-T2-8: PASS.** Se mantienen la privacidad y la idempotencia.
- Los demás criterios aplicables siguen en PASS. No se repitieron porque su código no cambió.
- **CA-T2-17:** el recorrido por HTTP sin JavaScript pasa. Teclado, foco y 360 px quedan para la revisión manual del usuario, por su decisión.

#### Defectos

- **DEF-006: corregido y verificado.**
- No hay defectos abiertos.
- M3 y M7 siguen vivos sin prueba, por decisión del usuario.

#### Qué no se repitió y por qué

No cambió el código que comprueban estas pruebas, así que no se repitieron:
- **Redondeo de la propina:** `sale-schema` no cambió.
- **JS opcional:** `sale-pos.js` no cambió.
- **R-T2-2 y `EXPLAIN`:** ni la API ni el dominio cambiaron.
- **Vuelta atrás con `bd63ba3`:** ni la migración ni `despliegue.md` cambiaron.
- **axe:** las vistas no cambiaron, y los errores usan el mismo parcial que ya se auditó.
- **Mutantes M1 a M9:** su código no cambió.

La regresión completa sí se repitió.

#### Pendientes de revisión manual del usuario

Con la `api` y el admin en local, una caja con ventas en varias formas de pago, y como Cajera y como Gerente:
1. **«Caja → Abrir caja»** (Cajera):
   - a 360, 768 y 1440 px, sin desplazamiento horizontal (las tablas de billetes y monedas);
   - tabulación en orden y foco visible en las piezas, «Otras monedas», la nota y los botones;
   - el aviso de diferencia con el fondo y el error junto a la nota.
   - Comparar con Stitch `abrir.png` (UI-1 y UI-2).
2. **«Entradas y retiros»**: el formulario y la lista a 360 px, y el error con `1,000` junto al importe.
3. **Cobro** (`/ventas/nueva` → cobro):
   - la propina 10/15/20 % y el monto libre, «Se deja en» y el bloque Venta / Propina / Por cobrar;
   - la casilla de confirmación de una propina mayor que el total.
   - Con JavaScript, que la propina y el «Por cobrar» se actualicen al elegir.
   - Con la caja cerrada, que el aviso «Abre la caja para cobrar.» y su enlace abran otra pestaña.
   - Comparar con `cobro.png` y `cobro-s.png` (UI-3 a UI-5).
4. **«Corte Z»** (Cajera):
   - que no se vea ninguna cifra esperada;
   - el banner «Cuenta sin ver lo esperado»;
   - a 360 px;
   - el teclado;
   - el error con `1,000.00` en Tarjeta o Vales.
   - Comparar con `z.png` y `z-s.png` (UI-6 y UI-7).
5. **Resultado del Z**:
   - «Cuadra», «Sobrante» y «Faltante» se distinguen sin depender del color;
   - contraste;
   - la impresión del navegador (vista previa legible, sin menú) (UI-8).
6. **Gerente**: corte X, «Cortes Z» y su detalle, «Fuera de corte», «Formas de pago» y «Fondo sugerido», a 360 y 1440 px, con foco y contraste.
7. **Menú por rol**: la Cajera solo ve Caja, Entradas y retiros y Corte Z.

Las capturas de Stitch están en `/private/tmp/claude-501/s/272227893274/scratchpad/stitch-caja/`, si siguen ahí. Si no, en el proyecto de Stitch del ticket.

#### Resultado final (ronda 2)

QA_APPROVED

## Historial de cambios

### Cierre (2026-12-10)

senior-fullstack (T5): el PR #231 (PR 3) se mergeó en `main` (`1b609dc`) y su despliegue terminó en `success`. Antes ya estaban mergeados el PR #229 (PR 1, `df16199`) y el PR #230 (PR 2, `356622f`). El ticket pasa de `in-progress/` a `done/` con estado DONE y deja anotados los seguimientos abiertos. Se actualizó la épica REQ-F-049 (E2/T2 en DONE; lo siguiente es Mesas, REQ-F-058) y el enlace de REQ-F-056.

### Commit y Pull Request del PR 3 (2026-12-10)

senior-fullstack (T4): commit `ff9a163` y PR #231 hacia `main` (https://github.com/orvigas/negocio/pull/231). Se abrió como borrador; su CI de borrador terminó con «cambios» y GitGuardian en `pass` y las validaciones omitidas. Se marca listo en un comando aparte tras registrar el PR. La descripción lleva la lista de revisión manual del usuario. Estado: READY_FOR_MERGE.

### QA Report del PR 3, ronda 2 (2026-12-10)

senior-qa: DEF-006 corregido y verificado. 40 importes inválidos dan 422 en el Z, los movimientos, la apertura y el cobro, sin guardar nada y sin consumir la clave. La prueba permanente mata a su mutante. La privacidad del Z ciego y la idempotencia siguen bien. La regresión completa está en verde. La parte visual es revisión manual del usuario. Estado: QA_APPROVED.

### Correcciones del QA del PR 3 (2026-12-10)

senior-fullstack (T3): DEF-006 corregido en `pesosOrZero` (un importe inválido da 422 junto a su campo en el Z y en los movimientos, sin guardar nada ni consumir la clave). Prueba funcional en el caso 3 del e2e, verificada contra el mutante. Todas las validaciones en verde. Estado: NEEDS_IMPLEMENTATION_APPROVAL.

### QA Report del PR 3, ronda 1 (2026-12-10)

senior-qa: ejecución del QA Action Plan del PR 3. DEF-006 (CRITICAL): un importe contado inválido en el Z se guarda como $0. Los demás criterios pasan por HTTP, y la revisión visual quedó bloqueada por los dos Chrome conectados. Estado: QA_REJECTED.

### QA Action Plan del PR 3 (2026-12-10)

senior-qa: QA Action Plan del PR 3 (pantallas de la caja, caja obligatoria, cobro con propina y vales, R-T2-2, documentación y despliegue), con las autorizaciones A-1 a A-8 por separado. Estado: NEEDS_QA_PLAN_APPROVAL.

### Implementación del PR 3 (2026-12-10)

senior-fullstack (T2): rama `feature/REQ-F-057-ventas-caja-pantallas` desde `main` (`356622f`), sin commit. Incluye: las pantallas de la caja (abrir, entradas y retiros, Z ciego y resultado); la caja obligatoria para vender (`cashRequired: true` en la `api`, con «Abre la caja» en el cobro); el cobro con propina (radios 10, 15 y 20 % o monto libre, y «Se deja en») y las formas del catálogo (cierra DEF-004); la medición R-T2-2; y la documentación (con la nota O-6 en `despliegue.md`). Desviación de DT-T2-18: se conserva la opción `cashRequired`. build:css, typecheck, lint y npm test en verde. Estado: NEEDS_IMPLEMENTATION_APPROVAL.

### Commit y Pull Request del PR 2 (2026-12-10)

senior-fullstack (T4): commit `2264ee1` y PR #230 hacia `main` (https://github.com/orvigas/negocio/pull/230), abierto como borrador y marcado listo tras su CI de borrador. No incluye `prompt.md`, `.github/hooks/` ni `restaurante/inventory-manager/PRODUCT.md`.

### Cierre del QA del PR 2 (2026-12-10)

senior-qa: QA_APPROVED para el PR 2, por decisión del usuario sobre la parte visual: «Revisión manual mía (Recomendado)». La revisión visual en el navegador queda como revisión manual del usuario antes del merge, con la lista de qué mirar en «QA Report — PR 2» → «Ronda 2».

### QA del PR 2, ronda 2 (2026-12-10)

senior-qa: DEF-005 verificado con axe (0 violaciones; `landmark-unique` ya no aparece), MU-6 y MU-8 muertos, y regresión completa en verde. La validación visual sigue bloqueada porque `tabs_context_mcp` sigue viendo dos Chrome conectados. Estado: NEEDS_USER_DECISION.

### Correcciones del QA del PR 2 (2026-12-10)

senior-fullstack (T3, PR 2): DEF-005 corregido (nombres de región únicos en el corte X y en el detalle del Z). Pruebas de MU-6 y MU-8 añadidas en archivos existentes y verificadas contra sus mutantes. Sin commit. Estado: NEEDS_IMPLEMENTATION_APPROVAL.

### QA del PR 2, ronda 1 (2026-12-10)

senior-qa: ejecución del plan aprobado. Todos los criterios en PASS con evidencia y sin fugas hacia el Cajero. DEF-005 (TRIVIAL), tres mutantes vivos y la validación visual bloqueada porque siguen conectados dos Chrome. Estado: NEEDS_USER_DECISION.

### QA Action Plan del PR 2 (2026-12-10)

senior-qa: QA Action Plan del PR 2 (API de caja, permisos, privacidad, gestión en el admin y POS desde el catálogo), con autorizaciones A-1 a A-8 por separado. Estado: NEEDS_QA_PLAN_APPROVAL.

### Implementación del PR 2 (2026-12-10)

senior-fullstack (T2, PR 2): permisos, rutas y contratos de la caja con la privacidad del corte ciego, nombres de las formas de pago en las ventas, gestión en el admin (corte X, cortes Z, Fuera de corte, formas de pago y fondo) y campos de pago del punto de venta desde el catálogo. Rama `feature/REQ-F-057-ventas-caja-api`, sin commit. Estado: NEEDS_IMPLEMENTATION_APPROVAL.

### Commit y Pull Request del PR 1 (2026-12-10)

senior-fullstack (T4): commit `c75b2b8` y PR #229 hacia `main` (https://github.com/orvigas/negocio/pull/229), abierto como borrador y marcado listo tras su CI de borrador. No incluye `prompt.md` ni `.github/hooks/`.

### QA del PR 1, ronda 2 (2026-12-10)

senior-qa (Q2, revalidación): correcciones aprobadas por el usuario («Aprobar y volver a QA (Recomendado)»). Se revalidó solo el delta: regresión completa, C-3 en 5 rondas, O-2 en MySQL, el lint de `payment_method.code` y 9 mutantes contra las pruebas permanentes. DEF-001, DEF-002, DEF-003 y O-2 cerrados. Limpieza comprobada. Estado: `QA_APPROVED`.

### Correcciones del QA del PR 1 (2026-12-10)

senior-fullstack (T3): se aplicaron las decisiones del usuario sobre el QA del PR 1:

- corregidos DEF-001 (reenvío del Z ante envíos simultáneos), O-2 (cada venta una vez en el desglose), DEF-002 (caracteres de control) y DEF-003 (código inmutable, con lint);
- DEF-004 y la nota de `despliegue.md` quedan para el PR 3;
- pruebas mínimas para MU-1, MU-6, MU-7, MU-14, MU-15 y MU-24, y para la carrera del Z, todas verificadas contra su mutante.

Validaciones en verde. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.

### QA del PR 1, ronda 1 (2026-12-10)

senior-qa (Q2): plan aprobado («Aprobar plan»); A-1 a A-6 autorizadas. Se ejecutó el plan completo: regresión, sondas de core y de MySQL, migración y vuelta atrás con el código de `main`, lint de inmutabilidad y 24 mutaciones. Resultado: DEF-001 (MAJOR), DEF-002 y DEF-003 (MINOR) y DEF-004 (TRIVIAL); O-1 a O-8 resueltas. Limpieza comprobada. Estado: `NEEDS_USER_DECISION`.

### QA Action Plan del PR 1 (2026-12-10)

senior-qa (Q1): implementación del PR 1 aprobada por el usuario («Aprobar e ir a QA»). Añadida la sección «QA Action Plan — PR 1», con las observaciones O-1 a O-8 y las autorizaciones A-1 a A-6. No se ejecutaron pruebas, sondas, mutaciones ni bases propias. Estado: `NEEDS_QA_PLAN_APPROVAL`.

### Implementación del PR 1 (2026-12-10)

senior-fullstack (T2): rama `feature/REQ-F-057-ventas-caja-corte-ciego`; el ticket pasa a `in-progress/`. Se implementó el PR 1 (dominio y persistencia), con las validaciones en verde. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.

### Revisión técnica (2026-12-10)

senior-fullstack (T1): revisión técnica (RT-1 a RT-13) y Technical Action Plan (DT-T2-1 a DT-T2-22, PT-1 a PT-8 con recomendación). Estado: `NEEDS_TECHNICAL_PLAN_APPROVAL`. El ticket sigue en `backlog/`.

### Versión 1

Descripción inicial (2026-12-10). Refinamiento de E2 T2 con las respuestas del usuario a las preguntas 1 a 9 (D-T2-1 a D-T2-9) y los pendientes PC-1 a PC-12, confirmados al aprobar la v1.
