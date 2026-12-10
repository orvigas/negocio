# REQ-F-057 — Ventas T2: caja, corte X y corte Z ciego, propinas y vales

## Estado

QA_APPROVED (PR 1, ronda 2 del QA, 2026-12-10). Pull Request del PR 1: https://github.com/orvigas/negocio/pull/229 (commit `c75b2b8`, hacia `main`). Pasa a `READY_FOR_MERGE` cuando su CI (calidad, docker, auditoria y pruebas) esté en `pass`; ese estado se registra en el cierre. DEF-001, DEF-002, DEF-003 y O-2 se revalidaron con evidencia; ver «QA Report — PR 1» → «Ronda 2». Las correcciones las aprobó el usuario: «Aprobar y volver a QA (Recomendado)». Pendientes para el PR 3, por decisión del usuario: DEF-004 (sugerencia de propina, PC-5) y la nota de vuelta atrás de `despliegue.md` (O-6). El commit no debe incluir `prompt.md` ni `.github/hooks/`.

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
| Mesas — REQ-F-058 (por refinar) | Mesas configurables, cuentas abiertas y cuenta dividida por comensal |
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

## Historial de cambios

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
