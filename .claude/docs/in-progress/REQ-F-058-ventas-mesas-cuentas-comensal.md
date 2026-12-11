# REQ-F-058 — Ventas: mesas, cuentas abiertas y cuenta dividida por comensal

## Estado

READY_FOR_MERGE — PR 1 (2026-12-10). El PR 1 (dominio y persistencia) está abierto hacia `main`: [#233](https://github.com/orvigas/negocio/pull/233), commit `18aa149`. Se marca como listo después de este registro, y el merge queda pendiente de que el CI pase completo (`calidad`, `docker`, `auditoria` y `pruebas`), cosa que se comprueba con `gh pr checks`. QA_APPROVED, con OBS-1 y OBS-2 como seguimiento por decisión del usuario. REQ-F-058 sigue abierto: el PR 2 (API, permisos y gestión) y el PR 3 (pantallas) están pendientes.

Anterior: NEEDS_QA_PLAN_APPROVAL (2026-12-10); NEEDS_IMPLEMENTATION_APPROVAL (2026-12-10); APPROVED (versión 1, 2026-12-10).

## Aprobación

Aprobado por el usuario (versión 1, fecha 2026-12-10): «Aprobar v1 tal cual (Recomendado)». La aprobación incluye:

- las decisiones D-58-1 a D-58-15;
- los pendientes PC-58-1 a PC-58-7;
- los criterios CA-58-1 a CA-58-17;
- la partición en tres PR a `main`;
- las exclusiones decididas que se nombran en «Fuera de alcance».

## Épica

E2 — Ventas, tercer ticket. T1 es [REQ-F-056](../done/REQ-F-056-ventas-pos-descuento-receta.md) y T2 es [REQ-F-057](../done/REQ-F-057-ventas-caja-corte-ciego.md), los dos `DONE` y desplegados. Orden de la épica:

| Ticket | Contenido |
| --- | --- |
| T1 — REQ-F-056 (`DONE`) | Punto de venta mínimo con descuento de insumos por receta, rol Cajero y anulación total |
| T2 — REQ-F-057 (`DONE`) | Caja: fondo, movimientos, propinas, vales y cortes X y Z ciego |
| **Mesas — REQ-F-058 (este)** | Mesas configurables, cuentas abiertas y cuenta dividida por comensal |
| T3 | Modificadores, cortesías, cancelación parcial o por línea y PIN de supervisor |
| T4 | Reportes de ventas |
| T5 | Pedidos del bot |
| T6 (diferido) | Apps de reparto y sus comisiones |

Los PR van directo a `main` (DA-2).

## Decisiones

| # | Decisión | Origen |
| --- | --- | --- |
| D-58-1 | El número de mesas es configurable. | Usuario: «el número de mesas debe ser configurable» |
| D-58-2 | Las mesas se usan todos los días. | Usuario: «las mesas se usan todos los días» |
| D-58-3 | Una orden no está obligada a tener mesa: la venta para llevar sigue siendo el flujo de T1, sin mesa. | Usuario: «una orden no es forzoso que tenga mesa (puede ser para llevar)» |
| D-58-4 | La cuenta se divide por comensal. Cada comensal se cobra como una venta propia, con su folio, sus pagos y su propina. No se divide por platillo ni en partes iguales. | Usuario: «Por comensal»; D-T2-8 de REQ-F-057: «Ticket propio entre T2 y T3 (Recomendado)» |
| D-58-5 | El ciclo de la venta pasa de «cobrada al instante» a «cuenta abierta → cobro». T3 se apoya en él para el PIN de supervisor al anular, cancelar líneas y aplicar descuentos. | Usuario, a través de la sesión principal |
| D-58-6 | Los insumos se descuentan al cobrar a cada comensal, con la regla de T1: receta vigente al cobrar y un documento `venta` por cobro. Agregar, mover o quitar líneas no toca el inventario. | Usuario (P-58-1): «Al cobrar a cada comensal (Recomendado)» |
| D-58-7 | El precio de una línea es el del menú en el momento de agregarla a la cuenta, y con ese precio se cobra aunque el menú cambie después. | Usuario (P-58-2): «El de cuando se agregó (Recomendado)» |
| D-58-8 | El corte Z se permite con cuentas abiertas y muestra el aviso «Hay N cuentas abiertas». Las cuentas siguen abiertas y sus comensales se cobran en la sesión siguiente. | Usuario (P-58-3): «Sí, con aviso (Recomendado)» |
| D-58-9 | Una cuenta abierta se puede mover a una mesa libre, y se le pueden agregar mesas libres (juntar mesas). | Usuario (P-58-4): «Mover y agregar mesas libres (Recomendado)» |
| D-58-10 | Cada línea pertenece a un solo comensal y se puede mover a otro antes de cobrar. Si uno paga por todos, se le pasan las líneas. | Usuario (P-58-5): «Cada línea a un solo comensal (Recomendado)» |
| D-58-11 | Quitar líneas antes de cobrar y cancelar cuentas entran en este ticket. Cualquier rol de ventas quita una línea con motivo obligatorio, y el registro queda visible para el Gerente. Cancelar una cuenta con consumo es solo del Gerente y del Administrador. T3 añadirá el PIN y la merma. | Usuario (P-58-6): «Entran ahora (Recomendado)» |
| D-58-12 | Atienden las mesas los tres roles de ventas actuales, sin crear un rol nuevo. | Usuario (P-58-7): «Cajero, Gerente y Administrador (Recomendado)» |
| D-58-13 | Las mesas son del local y las comparten Molotes y Birria. Cada cuenta es de un solo negocio, propuesto según el calendario. | Usuario (P-58-8): «Del local, compartidas (Recomendado)» |
| D-58-14 | Se puede abrir una cuenta y anotar consumo con la caja cerrada. Solo el cobro exige la caja abierta (D-T2-2). | Usuario (P-58-9): «Sí; solo el cobro exige caja (Recomendado)» |
| D-58-15 | Una cuenta abierta siempre tiene mesa. La barra se da de alta como una mesa más. Para llevar y mostrador siguen siendo venta directa inmediata. | Usuario (P-58-10): «Sí; la barra es una mesa más (Recomendado)» |
| PC-58-1 | Como máximo 50 mesas activas. | Confirmado por el usuario: «Aceptar los siete (Recomendado)» |
| PC-58-2 | Una instalación nueva arranca sin mesas. Las semillas de desarrollo traen de «Mesa 1» a «Mesa 6», ficticias. | Confirmado por el usuario: «Aceptar los siete (Recomendado)» |
| PC-58-3 | Como máximo 20 comensales por cuenta y 30 líneas por comensal (`SALE_MAX_LINES`). | Confirmado por el usuario: «Aceptar los siete (Recomendado)» |
| PC-58-4 | Anular la venta de un comensal no reabre la cuenta. Si hay que volver a cobrar, se registra una venta nueva. | Confirmado por el usuario: «Aceptar los siete (Recomendado)» |
| PC-58-5 | Las ventas que salen de una cuenta no admiten captura diferida. La captura diferida sigue siendo solo de la venta directa. | Confirmado por el usuario: «Aceptar los siete (Recomendado)» |
| PC-58-6 | La venta directa no registra canal (mostrador o para llevar). T4 distingue las ventas «en mesa» de las «directas» por la referencia a la cuenta. | Confirmado por el usuario: «Aceptar los siete (Recomendado)» |
| PC-58-7 | Una unidad de venta que, ya agregada a la cuenta, se queda sin precio o pasa a «no disponible» se cobra igual, con su precio congelado. | Confirmado por el usuario: «Aceptar los siete (Recomendado)» |

Siguen vigentes las decisiones de T1 y T2:

- Folio global sin huecos (DT-1) e idempotencia (DT-3).
- Una venta es de un solo negocio (RN-3 y DA-1).
- Ninguna venta se bloquea por el inventario (RN-4).
- El Cajero no ve costos (P-3).
- La anulación total es solo del Gerente y del Administrador (P-4).
- La captura diferida es solo de quien gestiona (DA-6).
- Una caja única del local, y sin caja abierta no se vende (D-T2-1 y D-T2-2).
- La propina se registra al cobrar, y la sugerida se calcula sobre el total (D-T2-6 y PC-5).
- Un pago por forma de pago activa (PC-7).
- El corte Z es ciego e inmutable (D-T2-3 y D-T2-9).
- El admin funciona sin JavaScript (RF-11).

D-58-7 sustituye a RN-1 y a DT-7 de T1 solo en las ventas que salen de una cuenta. La venta directa sigue leyendo el precio al confirmar.

## Objetivo

- Que una mesa pueda consumir durante toda su estancia con una cuenta abierta.
- Que cada comensal pague lo suyo como una venta normal de T1 y T2.
- Que la venta para llevar o de mostrador siga igual de rápida que hoy.

## Contexto verificado en el repositorio

- **H-58-1.** Hoy la venta nace cobrada:
  - `create` exige las líneas, los pagos y `expectedTotalCents`;
  - en una sola transacción escribe la venta, los pagos, la propina, la sesión de caja (`placeSale`) y el documento `venta` del Kardex;
  - el folio se pide al final;
  - no existe ningún estado intermedio.
- **H-58-2.** `Sale` no tiene mesa, cuenta, comensal ni canal. `SALE_STATUSES` solo admite `vigente | anulada`.
- **H-58-3.** El precio se lee del menú dentro de la transacción. Si no coincide con el total que vio el cajero, la API responde 409 `SALE_PRICE_CHANGED` (DT-7).
- **H-58-4.** Límites vigentes de una venta:
  - 30 líneas (`SALE_MAX_LINES`);
  - cantidad de 1 a 99 por línea;
  - total de hasta $1 000 000.
- **H-58-5.** El código no tiene mesas, cuentas abiertas ni comensales. `_stich_source_/` no tiene ninguna pantalla de ventas ni de mesas: solo las de las landings.
- **H-58-6.** Los roles actuales son admin, editor, gerente, cocina y cajero.
- **H-58-7.** No existen la comanda, el KDS ni la impresión. «Enviar a cocina» no es un evento del sistema.

## Alcance

- **Catálogo de mesas del local:** alta, renombre, orden, desactivación y reactivación, con historial. Las mesas nunca se borran.
- **Cuenta abierta ligada a una mesa:**
  - apertura y negocio;
  - líneas con precio congelado;
  - comensales;
  - mover y quitar líneas;
  - mover la cuenta de mesa y agregarle mesas;
  - cancelación.
- **Cobro por comensal:** crea una venta de T1 y T2 con su folio, sus pagos, su propina y vales.
- **Cierre automático** de la cuenta al cobrar a todos sus comensales con consumo.
- **Tablero de mesas** y aviso de cuentas olvidadas.
- **Aviso de cuentas abiertas en el corte Z.**
- **Permisos.**
- **Pantallas**, diseñadas con Stitch.
- **Migración aditiva.**

## Fuera de alcance

- Fusionar dos cuentas ya abiertas (D-58-9).
- Rol Mesero (D-58-12).
- Descontar insumos al agregar la línea o al comandar (D-58-6).
- Cuentas abiertas sin mesa (D-58-15).
- Dividir por platillo o en partes iguales, o repartir el importe de una línea entre comensales (D-58-4 y D-58-10).
- Mapa visual o plano de mesas con posiciones: se usa una lista o cuadrícula.
- Comanda, KDS, impresión y envío a cocina por estaciones.
- Modificadores, descuentos, cortesías, PIN de supervisor y cancelación de líneas con merma (T3).
- Reportes de ventas por mesa, por persona o por tiempo de ocupación (T4).
- Reservaciones, tiempos de espera, mesero asignado y comisiones.
- Captura diferida de cuentas (PC-58-5).
- Canal de la venta directa (PC-58-6).
- Modo sin conexión.
- Cambios en las landings, el menú público y el bot.

## Requisitos

**RF-58-1. Catálogo de mesas** (D-58-1, D-58-2, D-58-13, D-58-15, PC-58-1, PC-58-2)

- Las mesas son del local: las comparten Molotes y Birria y sirven todos los días.
- Cada mesa tiene:
  - un nombre único, sin distinguir mayúsculas, de hasta 20 caracteres (por ejemplo «Mesa 1», «Barra» o «Terraza 2»);
  - una posición de orden;
  - un estado: activa o inactiva.
- La gestionan el Administrador y el Gerente: alta, renombre, cambio de orden, desactivación y reactivación. Una mesa nunca se borra.
- No se puede desactivar una mesa que tiene una cuenta abierta.
- Como máximo hay 50 mesas activas.
- Cada cambio queda en el historial: quién, cuándo, y el valor anterior y el nuevo.
- Una instalación nueva arranca sin mesas, y el catálogo se llena en pantalla.

**RF-58-2. Venta directa sin mesa** (D-58-3, D-58-15)

- El punto de venta de T1 y T2 (`/ventas/nueva`) no cambia: la venta es inmediata, sin mesa y sin cuenta.
- Este ticket no añade pasos ni campos obligatorios a ese flujo.

**RF-58-3. Cuenta abierta** (D-58-5, D-58-13, D-58-14, D-58-15)

- Se abre sobre una mesa activa y libre. Una mesa tiene como máximo una cuenta abierta.
- La cuenta guarda:
  - un número de cuenta interno, que no es folio ni tiene que ser consecutivo sin huecos;
  - el negocio (RN-3), propuesto según el calendario de DT-11 y modificable mientras la cuenta no tenga líneas;
  - la mesa o las mesas;
  - quién la abrió, cuándo, y su fecha del negocio en `BUSINESS_TIMEZONE`.
- Estados: abierta, cerrada (todos sus comensales con consumo están cobrados) y cancelada.
- La apertura es idempotente.
- Se puede abrir una cuenta y agregarle consumo con la caja cerrada. El cobro exige la caja abierta.

**RF-58-4. Comensales** (D-58-4, PC-58-3)

- Una cuenta nace con el Comensal 1. Se pueden agregar comensales hasta tener 20.
- Cada comensal puede llevar un nombre opcional, de hasta 40 caracteres, para distinguirlo en la pantalla.
- Un comensal sin líneas y sin cobrar se puede quitar.

**RF-58-5. Líneas de la cuenta** (D-58-7, D-58-10, PC-58-3, PC-58-7)

- Se agregan con el mismo catálogo de unidades de venta que usa T1, del negocio de la cuenta:
  - el producto o la variante;
  - la cantidad, de 1 a 99;
  - la variante del artículo, si el enlace la pide (DA-3).
- Cada línea pertenece a exactamente un comensal. Mientras ese comensal no esté cobrado, la línea se puede mover a otro comensal que tampoco lo esté.
- El precio se congela al agregar la línea. Si después la unidad se queda sin precio o pasa a «no disponible», se cobra igual con ese precio.
- Cada comensal admite como máximo 30 líneas.
- Una línea guardada en la cuenta cuenta como «comandada» para T3.

**RF-58-6. Quitar líneas y cancelar la cuenta** (D-58-11, D-58-6)

- Cualquier rol de ventas puede quitar una línea de un comensal que no esté cobrado, con un motivo obligatorio de hasta 400 caracteres.
- La línea quitada no se borra: queda en el historial de la cuenta como «Quitada», con quién, cuándo y por qué.
- Cancelar una cuenta con consumo lo pueden hacer solo el Gerente y el Administrador, con motivo, y siempre que ningún comensal esté cobrado.
- Una cuenta sin líneas la puede cerrar o cancelar cualquier rol de ventas.
- Quitar líneas o cancelar la cuenta no toca el inventario, porque aún no se descontó nada.
- T3 añadirá el PIN de supervisor y la opción «con merma».

**RF-58-7. Mover y juntar mesas** (D-58-9)

- Una cuenta abierta se puede mover a otra mesa activa y libre.
- Se le pueden agregar mesas activas y libres (juntar mesas), y quitarle mesas mientras le quede al menos una.
- Cada movimiento queda en el historial de la cuenta.

**RF-58-8. Cobro por comensal** (D-58-4, D-58-6, D-58-7, D-58-14)

- Se elige un comensal que tenga líneas y no esté cobrado.
- Se cobra con la misma pantalla y las mismas reglas que T2:
  - los pagos, uno por forma de pago activa, deben sumar el total más la propina;
  - se sugiere una propina del 10, 15 o 20 % sobre el total del comensal, o un monto libre;
  - se admiten vales;
  - la caja debe estar abierta.
- El cobro crea una venta de T1 y T2 con:
  - un folio global sin huecos, asignado en el cobro;
  - las líneas del comensal, a su precio congelado;
  - el descuento de insumos según la receta vigente al cobrar (RF-4 de T1 y DA-7);
  - la sesión de caja abierta.
- La venta guarda la referencia a la cuenta, al comensal y a la mesa o mesas.
- El cobro es idempotente: un doble envío produce una sola venta.
- Si las líneas del comensal cambiaron desde que el cajero vio el total, la API responde 409 y la pantalla vuelve al resumen, igual que en DT-7.
- Un comensal cobrado queda bloqueado: ya no se le pueden agregar, mover ni quitar líneas.
- Cuando todos los comensales con líneas quedan cobrados, la cuenta se cierra sola y sus mesas quedan libres.

**RF-58-9. Anulación de la venta de un comensal** (PC-58-4)

- Se aplica la anulación total de T1: la hacen solo el Gerente y el Administrador, con motivo.
- La anulación no reabre la cuenta ni cambia el estado de la mesa.
- La cuenta muestra que esa venta quedó anulada.

**RF-58-10. Tablero de mesas**

- Lista o cuadrícula de las mesas activas, en su orden.
- El estado de cada mesa se indica con texto, no solo con color:
  - libre;
  - ocupada, con su número de cuenta, el negocio, la hora de apertura y los comensales pendientes de cobro;
  - con cuenta olvidada.
- Desde el tablero se abre una cuenta en una mesa libre o se entra en la cuenta de una mesa ocupada.

**RF-58-11. Cuentas olvidadas y corte Z** (D-58-8)

- Una cuenta abierta desde una fecha del negocio anterior se marca «Cuenta abierta desde <fecha>». Se puede seguir cobrando o, si hace falta, cancelar.
- El corte Z se permite con cuentas abiertas:
  - antes de confirmar se muestra el aviso «Hay N cuentas abiertas»;
  - esa cifra no forma parte del Z y no revela lo esperado (RN-T2-7).
- Las cuentas siguen abiertas después del Z, y sus comensales se cobran en la sesión siguiente.

**RF-58-12. Permisos** (D-58-11, D-58-12)

- Cajero, Gerente y Administrador:
  - ver el tablero;
  - abrir una cuenta y gestionar sus comensales;
  - agregar y mover líneas, y quitarlas con motivo;
  - mover la cuenta de mesa y juntar mesas;
  - cobrar;
  - cerrar o cancelar una cuenta vacía.
- Solo el Gerente y el Administrador, además:
  - el catálogo de mesas;
  - la cancelación de una cuenta con consumo;
  - el historial de cuentas cerradas y canceladas, con sus líneas quitadas.
- Editor y Cocina/Producción no tienen acceso (403).
- El Cajero nunca ve costos en las cuentas ni en los cobros.

**RF-58-13. Interfaz**

- Móvil y tableta primero, con controles táctiles amplios.
- Se puede usar solo con teclado y sin JavaScript, con formularios y redirecciones.
- Los errores son accesibles y no dependen solo del color.
- Con Stitch se diseñan el tablero de mesas, la cuenta con sus comensales y el cobro del comensal, que reutiliza el cobro de T2. El usuario aprueba el diseño antes del PR de pantallas (`.claude/rules/stitch-diseno.md`).
- El catálogo de mesas y el historial de cuentas reutilizan los patrones del admin.

## Historias de usuario

- **HU-58-1.** Como cajero, quiero abrir una cuenta en una mesa e ir agregando lo que piden, para cobrar al final sin perder nada.
- **HU-58-2.** Como cajero, quiero asignar cada platillo a un comensal y cobrar a cada uno por separado, con su propina y su forma de pago.
- **HU-58-3.** Como cajero, quiero ver qué mesas están libres y cuáles ocupadas, para acomodar a los clientes.
- **HU-58-4.** Como gerente, quiero configurar las mesas del local y ver las cuentas canceladas y las líneas quitadas, para controlar el consumo que no se cobró.
- **HU-58-5.** Como cajero, quiero seguir cobrando al instante los pedidos para llevar, sin pasos extra.

## Reglas de negocio

- **RN-58-1.** Una mesa activa tiene como máximo una cuenta abierta, y una cuenta abierta ocupa una o más mesas.
- **RN-58-2.** Una cuenta es de un solo negocio, y todas sus ventas son de ese negocio.
- **RN-58-3.** Cada línea pertenece a un solo comensal, y cada comensal cobrado es exactamente una venta.
- **RN-58-4.** La cuenta no mueve dinero ni inventario. El dinero y el inventario solo se mueven al cobrar, con la venta de T1 y T2.
- **RN-58-5.** El precio de una línea es el del menú al agregarla a la cuenta y no cambia después.
- **RN-58-6.** Nada se borra: las líneas quitadas, las cuentas canceladas y las mesas inactivas se conservan con su autor, su hora y su motivo.
- **RN-58-7.** El folio sin huecos solo existe en las ventas. La cuenta tiene un número propio.
- **RN-58-8.** Las fechas se calculan en `BUSINESS_TIMEZONE` y los importes van en centavos enteros.

## Criterios de aceptación

Los datos de los ejemplos son ficticios.

- **CA-58-1. Catálogo de mesas.**
  - El Gerente da de alta de «Mesa 1» a «Mesa 6» y «Barra», cambia su orden y renombra una.
  - Dar de alta «mesa 1» se rechaza por duplicada.
  - Desactivar una mesa con una cuenta abierta se rechaza.
  - Ninguna acción borra una mesa, y el historial muestra cada cambio.
  - Intentar activar una mesa número 51 se rechaza.
- **CA-58-2. Venta directa intacta.** La venta para llevar en `/ventas/nueva` funciona igual que antes, sin mesa y con los mismos pasos. Las pruebas existentes de T1 y T2 pasan.
- **CA-58-3. Apertura.** Abrir una cuenta en una mesa ocupada se rechaza, también si dos personas lo intentan a la vez: queda una sola cuenta. Un doble envío de la apertura crea una sola cuenta.
- **CA-58-4. Cobro por comensal y cierre automático.** En una cuenta con tres comensales:
  - el Comensal 1 pide $120, el Comensal 2 pide $90 y el Comensal 3 no pide nada;
  - cobrar al Comensal 1 crea una venta de $120 con un folio nuevo;
  - cobrar al Comensal 2 con una propina del 10 % ($9) crea otra venta con el folio siguiente;
  - la cuenta se cierra sola y la mesa queda libre: el Comensal 3, sin líneas, no impide el cierre.
- **CA-58-5. Inventario.** Agregar, mover o quitar líneas no crea movimientos del Kardex. Cobrar a un comensal crea un documento `venta` solo con sus líneas, según la receta vigente al cobrar.
- **CA-58-6. Precio congelado.** Si el precio de un producto cambia en el menú después de agregarlo a la cuenta, el cobro usa el precio de cuando se agregó. Lo mismo ocurre si el producto se queda sin precio o pasa a «no disponible».
- **CA-58-7. Caja cerrada.** Con la caja cerrada se puede abrir una cuenta y agregarle líneas. Al cobrar, la pantalla muestra «Abre la caja» y la API responde 409, como en CA-T2-3.
- **CA-58-8. Edición y cobro a la vez.** Si alguien mueve una línea al Comensal 2 mientras otra persona cobra al Comensal 1 con esa línea, ocurre una de dos cosas:
  - el cobro incluye la línea y el movimiento se rechaza; o
  - el cobro se rechaza con 409 y la pantalla vuelve al resumen.

  En ningún caso se cobra una línea dos veces ni queda una línea sin comensal.
- **CA-58-9. Quitar líneas.**
  - Quitar una línea sin motivo se rechaza.
  - Con motivo, la línea sale del total y aparece como «Quitada» en el historial, con autor y hora.
  - En un comensal cobrado no se pueden quitar ni mover líneas.
  - Un comensal con 30 líneas no admite una línea más.
- **CA-58-10. Cancelar una cuenta con consumo.**
  - El Cajero recibe 403.
  - El Gerente puede cancelarla con motivo si ningún comensal está cobrado: la mesa queda libre y la cuenta queda «Cancelada».
  - Con algún comensal cobrado, la cancelación se rechaza.
- **CA-58-11. Mover y juntar mesas.**
  - Mover la cuenta de la Mesa 2 a la Mesa 5, libre, deja la Mesa 2 libre y la Mesa 5 ocupada.
  - Agregar la Mesa 6 a la cuenta deja ocupadas la 5 y la 6.
  - Mover la cuenta o agregarle una mesa ocupada se rechaza.
  - Quitarle a la cuenta su única mesa se rechaza.
- **CA-58-12. Corte Z con cuentas abiertas.** Con una cuenta abierta, el Z se confirma con el aviso «Hay 1 cuenta abierta» y sin revelar lo esperado. Después, esa cuenta se cobra en la sesión siguiente.
- **CA-58-13. Cuenta olvidada.** Una cuenta abierta el sábado que sigue sin cobrar el domingo aparece en el tablero como «Cuenta abierta desde <sábado>».
- **CA-58-14. Anulación.** Anular la venta del Comensal 1, cosa que solo pueden hacer el Gerente y el Administrador, no reabre la cuenta. La cuenta muestra esa venta como anulada.
- **CA-58-15. Permisos.**
  - El Editor y Cocina/Producción reciben 403 en todo lo de mesas y cuentas.
  - El Cajero recibe 403 en el catálogo de mesas y en el historial de cuentas.
  - Ninguna respuesta que recibe el Cajero trae costos.
- **CA-58-16. Interfaz sin JavaScript.**
  - El tablero, la apertura de una cuenta, agregar y mover una línea, y el cobro de un comensal se completan solo con teclado, a 360 px y sin JavaScript.
  - Todas las escrituras exigen sesión y token CSRF.
- **CA-58-17. Migración.** La migración es aditiva:
  - las ventas existentes quedan sin cuenta;
  - la imagen anterior arranca y vende con la base ya migrada;
  - la captura diferida no se ofrece en el cobro de un comensal.

## Casos límite

- Dos dispositivos editan la misma cuenta a la vez.
- Doble envío, recarga y botón atrás en la apertura, en las líneas y en el cobro.
- Una cuenta que cruza la medianoche o un corte Z, o que se queda abierta varios días.
- Un comensal llega al tope de 30 líneas, o la cuenta llega al de 20 comensales.
- Un producto se queda sin precio o pasa a «no disponible» después de agregarlo.
- Se renombra o desactiva una mesa cuya cuenta ya está cerrada.
- La caja se cierra entre el resumen y la confirmación del cobro (PC-9 de T2).
- Una cuenta de Molotes abierta en sábado.
- Una forma de pago se desactiva mientras hay cuentas abiertas.
- La API no responde.
- Un lunes con cuentas abiertas.

## Dependencias

- REQ-F-056: la venta, la idempotencia, el plan por receta y la anulación.
- REQ-F-057: la caja, el cobro con propina y vales, y el corte Z.
- El diseño en Stitch, aprobado por el usuario antes del PR 3.
- La revisión técnica de senior-fullstack: cómo reutilizar la creación de la venta desde el cobro del comensal sin duplicar la lógica, con el precio congelado (D-58-7).

## Riesgos

- **R-58-1. Existencias atrasadas.** Mientras dura una mesa, las existencias no reflejan lo que ya se sirvió. Además, una cuenta cancelada o una línea quitada después de preparar el platillo no deja merma hasta T3 (D-58-6).
- **R-58-2. Fraude al quitar líneas.** Hasta T3, cualquier rol de ventas puede quitar líneas solo con un motivo. Lo mitiga el historial que ve el Gerente (D-58-11).
- **R-58-3. Precio congelado.** El precio congelado en la cuenta se aparta de DT-7, porque hoy el precio se lee al confirmar la venta. El cobro del comensal necesita otra forma de obtener el precio, y senior-fullstack debe resolverla sin duplicar el plan de la venta.
- **R-58-4. Candados en hora pico.** Hay concurrencia entre editar la cuenta y cobrarla, y entre abrir cuentas y mover mesas. Esos candados se suman a los de la sesión de caja y del folio en hora pico, así que hay que medirlo, igual que R-T2-2.
- **R-58-5. Cuentas olvidadas.** Una cuenta olvidada no se refleja ni en el dinero ni en el inventario hasta que se cobra o se cancela. Lo mitigan el aviso del tablero y el del Z.

## Action Plan

### Objetivo

Que las mesas operen con cuentas abiertas y cobro por comensal, reutilizando la venta de T1 y T2.

### Alcance

El de la sección «Alcance».

### Fuera de alcance

El de la sección «Fuera de alcance».

### Cambios requeridos

- Catálogo de mesas, con su historial.
- Cuenta, comensales, líneas con precio congelado e historial de la cuenta.
- Cobro del comensal como venta de T1 y T2, con su referencia a la cuenta.
- Cierre automático de la cuenta.
- Tablero de mesas y aviso de cuentas olvidadas.
- Aviso de cuentas abiertas en el Z.
- Permisos.
- Pantallas.
- Documentación:
  - `restaurante/docs/arquitectura.md`;
  - `restaurante/README.md`;
  - `restaurante/docs/despliegue.md`, con la vuelta atrás;
  - `.claude/CLAUDE.md` §8, con autorización expresa.
- Seguimiento de la épica (ver «Seguimiento de la épica»).

### Reglas de negocio

RN-58-1 a RN-58-8.

### UX/UI

RF-58-13. El diseño se hace con Stitch, en paralelo con el PR 1, y el usuario lo aprueba antes del PR 3.

### Integraciones

Ninguna externa.

### Casos límite

Los de la sección «Casos límite».

### Criterios de aceptación

CA-58-1 a CA-58-17.

### Dependencias

Las de la sección «Dependencias».

### Riesgos

R-58-1 a R-58-5.

### Orden recomendado

Son tres PR hacia `main`. Cada uno se abre como borrador hasta que termine el CI (`.claude/rules/git.md`).

1. **Diseño en Stitch**, en paralelo con el PR 1: el tablero, la cuenta con sus comensales y el cobro del comensal.
2. **PR 1. Dominio y persistencia.**
   - Migración aditiva.
   - Mesas e historial.
   - Cuenta, comensales y líneas: mover y quitar líneas, mover la cuenta y juntar mesas, y cancelación.
   - Cobro del comensal sobre la venta existente: precio congelado, idempotencia, caja y cierre automático.
   - Pruebas de concurrencia en MySQL.
   - Seguimiento de la épica.
   - Cubre CA-58-3 a CA-58-6, CA-58-8 a CA-58-11, CA-58-14 y CA-58-17 en el dominio.
3. **PR 2. API, permisos y gestión.**
   - Rutas y contratos.
   - Matriz de roles.
   - Catálogo de mesas e historial de cuentas en el admin.
   - Aviso de cuentas abiertas en el Z.
   - Cubre CA-58-1, CA-58-12, CA-58-13 y CA-58-15.
4. **PR 3. Pantallas.**
   - Tablero, cuenta y cobro del comensal, sin JavaScript.
   - Medición de R-58-4.
   - Documentación y lista de revisión manual.
   - Cubre CA-58-2, CA-58-7 y CA-58-16.

Orden de E2: REQ-F-058 → T3 → T4 → T5, con T6 diferido.

### Resultado esperado

- Las mesas operan con cuentas abiertas.
- Cada comensal se cobra como una venta, con su folio, sus pagos y su propina.
- El inventario se descuenta al cobrar.
- La venta para llevar queda intacta.

## Revisión técnica

Revisión de senior-fullstack (T1, 2026-12-10), contrastada con el código de `main` (`dfd3b74`). Se exploraron con CodeGraph:

- `createSaleRepository` (`create`, `readSale`, `planOn`, `placeSale` y `checkTotals`);
- `planSale`, `saleUnitsOf`, `SalesStoreTx`;
- `saleTransaction` (READ COMMITTED con `SELECT … FOR UPDATE` ordenado, como el Kardex);
- los permisos de `packages/core/identity/authorization.ts`;
- los contratos de la caja (`cashStateOperatorSchema`).

NotebookLM no se consultó en esta fase: el ticket y los DT de REQ-F-056 y REQ-F-057 que lo sustentan están en el repositorio.

**Conclusión: el ticket es implementable sin cambios de alcance.** No hay contradicciones que solo el usuario pueda resolver. Las decisiones técnicas abiertas van como PT-58-n, con una recomendación cada una, y se aprueban junto con este plan.

Hallazgos:

- **RT-58-1. El precio congelado sí se puede reutilizar sin duplicar el plan (R-58-3).** `planSale` calcula el importe como `unit.priceCents × quantity` sobre `SaleUnit` y resuelve el descuento con el enlace por `unit.key`. Solo `planOn` lee el menú: arma las unidades con `saleUnitsOf(productsOf(business))`. Si la fuente de las unidades se vuelve un parámetro (menú o líneas congeladas de la cuenta), el resto se reutiliza tal cual: enlaces, recetas vigentes, candado de existencias, documento `venta`, folio, idempotencia, caja y propina. Así se cumplen PC-58-7 y CA-58-6, porque el enlace se busca por la clave guardada aunque el producto ya no tenga precio o no esté disponible.
- **RT-58-2. `SalePriceChangedError` (DT-7) no aplica al cobro del comensal.** Con el precio congelado el total no cambia por el menú: lo que cambia son las líneas del comensal. El 409 del RF-58-8 se resuelve con una versión del comensal (DT-58-4), no con `expectedTotalCents`.
- **RT-58-3. Si la carrera CA-58-8 se resolviera con candados de fila sueltos, habría riesgo de interbloqueo.** Mover una línea toca dos comensales y cobrar toca uno y, al cerrar, las mesas. Se resuelve con un orden único de candados en el que la cuenta es el primero (DT-58-5).
- **RT-58-4. Una sola cuenta abierta por mesa (CA-58-3) no se puede garantizar con un índice único parcial**, porque MySQL no los tiene. Se garantiza con una columna `open_tab_id` en la mesa, bloqueada con `FOR UPDATE` (DT-58-3): una columna admite un solo valor, así que una mesa no puede tener dos cuentas, y varias mesas sí pueden apuntar a la misma cuenta.
- **RT-58-5. Tope del total.** `planSale` rechaza una venta de más de $1 000 000 (`SALE_MAX_TOTAL_CENTS`). Para que ese error no aparezca hasta el cobro, el total de cada comensal se limita al agregar líneas.
- **RT-58-6. El aviso del Z cabe en el estado de la caja sin romper la privacidad (RN-T2-7).** Basta con añadir al estado de la caja el número de cuentas abiertas (`openTabs`), que no es una cifra de dinero. El Z lo muestra sin que la cifra forme parte del corte inmutable.
- **RT-58-7. La imagen anterior y la base migrada (CA-58-17).** La migración solo crea tablas y añade a `sale` columnas que admiten NULL. Una `api` anterior, con `DATABASE_ALLOW_NEWER_SCHEMA=true`, arranca y vende: sus ventas quedan sin cuenta. No ve las cuentas, pero las cuentas abiertas siguen en la base y las mesas siguen ocupadas al volver a avanzar. Va en `despliegue.md`.

## Technical Action Plan

### Objetivo técnico

Añadir mesas, cuentas abiertas con precio congelado y cobro por comensal como una capa sobre la venta de T1 y T2:

- **Una sola forma de escribir una venta.** El cobro del comensal y la venta directa usan el mismo escritor; solo cambia de dónde salen las unidades: del menú o de la cuenta.
- **Un orden de candados único y sin interbloqueos**, compatible con los de la caja y el folio.
- **Migración aditiva** que la imagen anterior tolera.

### Decisiones técnicas (DT-58-n)

**DT-58-1. Modelo de datos.** Una migración aditiva, `ventas_mesas`, en utf8mb4 con `utf8mb4_es_0900_as_cs` revisada a mano. Crea estas tablas:

- **`dining_table`**: `id`, `name` VARCHAR(20), `name_key` VARCHAR(24) UNIQUE (normalizado, sin distinguir mayúsculas; CA-58-1), `position`, `active`, `open_tab_id` INT NULL (FK a `tab`; DT-58-3), `version`, `updated_at`, `updated_by_id` y `updated_by_name`.
- **`dining_table_change`**: el historial de la mesa (RF-58-1). Guarda la acción (`alta`, `renombre`, `orden`, `desactivar` o `reactivar`), los valores anterior y nuevo, el autor y la hora.
- **`tab`** (la cuenta):
  - `id`, que es también su número visible (PT-58-2), `business`, `status` (`abierta`, `cerrada` o `cancelada`) y `business_date` de la apertura en `BUSINESS_TIMEZONE`;
  - la apertura: `opened_at`, `opened_by_id`, `opened_by_name`;
  - el cierre o la cancelación: `closed_at`, `cancelled_at`, `cancelled_by_id`, `cancelled_by_name`, `cancel_reason` VARCHAR(400);
  - `version` (DT-58-4) e `idempotency_key` UNIQUE más `request_hash` (para la apertura);
  - índice `(status, business_date)`.
- **`tab_table`**: las mesas de cada cuenta, con su historia (`tab_id`, `table_id`, `added_at` y quién, `released_at` y quién). Las vigentes tienen `released_at` NULL. Es la base de RF-58-7 y de las mesas de la venta.
- **`tab_diner`** (el comensal):
  - `id`, `tab_id`, `position` (Comensal 1, 2…), `name` VARCHAR(40) NULL;
  - `status` (`pendiente`, `cobrado` o `quitado`; PT-58-6), `version` (DT-58-4) y `sale_id` NULL UNIQUE.
- **`tab_line`** (la línea de la cuenta):
  - qué se pidió: `id`, `tab_id`, `diner_id`, `unit_key` VARCHAR(64), `product_id`, `unit_kind`, `product_name`, `unit_label`, `variant_item_id` NULL, `variant_name` NULL, `quantity`;
  - el precio congelado: `price_cents` y `amount_cents` (D-58-7);
  - el estado: `status` (`activa` o `quitada`), `added_at` y quién, `removed_at`, quién y `remove_reason`.
- **`tab_event`**: el historial de la cuenta (RN-58-6). Guarda la acción, `line_id`, `diner_id`, `from_diner_id`, `to_diner_id`, `table_id`, `from_table_id`, `reason`, el autor y la hora.
- **`sale` añade** `tab_id` INT NULL y `tab_diner_id` INT NULL UNIQUE, con índice en `tab_id`. Un comensal tiene como máximo una venta (RN-58-3, PC-58-4).
- **`sale_table`**: las mesas de la venta en el momento del cobro (`sale_id`, `table_id`).

Notas:
- Las ventas existentes quedan con `tab_id` NULL (CA-58-17).
- PC-58-2: la semilla de desarrollo (`inventory:seed-dev` o la de ventas) crea de «Mesa 1» a «Mesa 6». La `api` no crea mesas al arrancar.

**DT-58-2. Una sola forma de escribir una venta (R-58-3).**

- **El escritor común.** De `create` se extrae un escritor interno, `writeSaleIn(tx, parsed, source)`, en `packages/core/sales/sale-writer.ts`, con la parte que hoy hace en orden:
  1. comprobar las formas de pago;
  2. `placeSale`;
  3. `planOn`;
  4. `checkTotals`;
  5. `nextFolio`;
  6. el documento `venta`;
  7. `insertSale`.
- **La fuente de las unidades** (`source`) es `{ kind: 'menu' }` en la venta directa, con el comportamiento actual, o `{ kind: 'cuenta', units, tabRef }` en el cobro del comensal, con las unidades armadas desde `tab_line` con su precio congelado.
- **`planOn` recibe un `UnitResolver`.** Con el menú hace lo de hoy. Con la cuenta devuelve las `SaleUnit` congeladas y no lee productos. El resto de `planOn` y `planSale` no cambia.
- **`create` queda como envoltorio de la venta directa**, sin cambio de comportamiento ni de contrato (CA-58-2).
- **El cobro (`chargeDiner`) vive en `tab-repository.ts`.** Bloquea, lee las líneas del comensal y llama al mismo `writeSaleIn` con `soldAt` null, porque la captura diferida no existe para las cuentas (PC-58-5).
- **Idempotencia del cobro: la de T1**, con clave `<actorId>:venta:<requestId>` en `sale.idempotency_key`. La huella incluye la cuenta, el comensal, su versión, los pagos y la propina. Reenviar lo mismo devuelve la misma venta; reenviar otra cosa con la misma clave responde 409 `IDEMPOTENCY_KEY_REUSED` con el folio.
- **El descuento de insumos es el de T1** (D-58-6 y CA-58-5): receta vigente al cobrar y un documento `venta` por cobro, con referencia `V-<folio>`. Agregar, mover o quitar líneas no llama al Kardex.

**DT-58-3. Mesa libre u ocupada (CA-58-3, CA-58-11).**

- **La columna `dining_table.open_tab_id` es la ocupación.** Abrir, mover o juntar mesas bloquea la fila de cada mesa destino (`FOR UPDATE`, por id ascendente) y exige que esté activa y con `open_tab_id` NULL. Si no, responde 409 `TABLE_OCCUPIED` o `TABLE_INACTIVE`.
- **Dos aperturas simultáneas en la misma mesa** se ordenan por el candado de la fila: la segunda ve la mesa ocupada y no crea nada.
- **Liberar una mesa** (al mover, al quitarla, al cerrar o al cancelar) pone `open_tab_id` en NULL y escribe `released_at` en `tab_table`.
- **Desactivar una mesa** bloquea su fila y se rechaza si tiene una cuenta (409 `TABLE_HAS_OPEN_TAB`).
- **El tope de 50 mesas activas** se comprueba con todas las filas de `dining_table` bloqueadas, en orden ascendente. El catálogo no toca cuentas, así que el orden de DT-58-5 se mantiene.

**DT-58-4. Concurrencia optimista de los formularios.** Responde a RF-58-8, CA-58-8 y a los casos de doble envío, recarga y botón atrás.

- **Dos versiones.** `tab.version` cubre la estructura: negocio, mesas, comensales y cancelación. `tab_diner.version` cubre las líneas de cada comensal.
- **Cada escritura lleva la versión que vio la pantalla:**
  - agregar líneas: la versión del comensal;
  - mover una línea: las versiones de los dos comensales;
  - quitar una línea: la del comensal;
  - mesas, comensales y negocio: la de la cuenta;
  - cobrar: la del comensal.
- **Si la versión no coincide**, la respuesta es 409 `TAB_CHANGED` con la cuenta vigente, y la pantalla vuelve a pintarla con un aviso; nada se escribe.
- **Doble envío de «agregar líneas».** El segundo envío llega con una versión ya vieja y no duplica las líneas. Así no hacen falta claves de idempotencia en cada edición (PT-58-1).
- **La apertura usa `Idempotency-Key`**, que se guarda en `tab.idempotency_key`; el cobro usa la clave de la venta (DT-58-2).
- **CA-58-8** queda así:
  - si el cobro llega primero, el comensal pasa a `cobrado` y el movimiento posterior responde 409 (`DINER_CHARGED` o `TAB_CHANGED`);
  - si el movimiento llega primero, sube la versión de los dos comensales y el cobro responde 409 `TAB_CHANGED`, con lo que la pantalla vuelve al resumen.
  - Como las dos operaciones se serializan con el candado de la cuenta (DT-58-5), una línea nunca se cobra dos veces ni se queda sin comensal.

**DT-58-5. Orden de los candados (R-58-4).** Todo corre en `saleTransaction`, en READ COMMITTED. El orden global es:

1. la fila de la cuenta (`tab`, `FOR UPDATE`);
2. las filas de las mesas que intervienen (`dining_table`, por id ascendente);
3. solo al cobrar, la lectura de las formas de pago (sin candado);
4. la sesión de caja, con el candado compartido de `placeSale`;
5. las existencias (`lockStock`, por id ascendente);
6. el folio (`nextFolio`), que sigue siendo el último (DT-1).

Reglas que evitan los interbloqueos:
- Una transacción bloquea como máximo una cuenta.
- Ninguna transacción bloquea una cuenta después de una mesa. La apertura no tiene cuenta todavía: bloquea solo su mesa.
- El catálogo de mesas bloquea solo mesas.
- El Z bloquea solo la sesión de caja, en exclusivo. Para contar las cuentas abiertas hace una lectura sin candado.
- La anulación (`lockSale`) no toca la cuenta (PC-58-4).

Con este orden, el ciclo que sí se puede formar (dos transacciones que se esperan entre la cuenta y la mesa) no existe. La venta directa conserva su orden actual: caja, existencias, folio.

**DT-58-6. Cierre automático (RF-58-8, CA-58-4).**
- Dentro de la misma transacción del cobro, tras insertar la venta, el comensal pasa a `cobrado`, con su `sale_id`.
- Si no queda ningún comensal `pendiente` con líneas activas, la cuenta pasa a `cerrada`, sus mesas se liberan (`open_tab_id` en NULL y `released_at`) y se escribe el evento `cerrada`.
- Los comensales sin líneas no impiden el cierre.

**DT-58-7. Aviso de cuentas abiertas en el Z (RF-58-11, CA-58-12).**

- **El estado de la caja añade `openTabs`**, el número de cuentas abiertas, para el operador y para quien gestiona.
- **El Z de `inventory-manager`** muestra el aviso «Hay N cuentas abiertas» (con singular y plural) antes de «Confirmar corte».
- **El Z guardado no lleva esa cifra** y nada revela lo esperado (RN-T2-7).
- **Las cuentas siguen abiertas tras el Z.** Su cobro cae en la sesión siguiente, como cualquier venta (`placeSale`).
- **Cuenta olvidada (CA-58-13):** el tablero marca la cuenta con `business_date` menor que hoy como «Cuenta abierta desde <fecha>».

**DT-58-8. Permisos (RF-58-12, CA-58-15).**

- **`packages/core/identity/authorization.ts` añade `TAB_PERMISSIONS = ['operate', 'manage']`:**
  - administrador y gerente tienen las dos;
  - el Cajero, solo `operate`;
  - editor y Cocina, ninguna, y reciben 403 `FORBIDDEN_ROLE`.
- **Dentro de `operate`:**
  - cancelar una cuenta con líneas activas exige además `manage` (403);
  - cancelar o cerrar una cuenta vacía, no.
- **Costos:** las respuestas de las cuentas no llevan nunca costos. La venta resultante sigue la regla de T1 (`costsVisible` según `costs`).

**DT-58-9. Límites (PC-58-1, PC-58-3, RT-58-5).**
- 50 mesas activas.
- 20 comensales no quitados por cuenta.
- 30 líneas activas por comensal (`SALE_MAX_LINES`).
- Cantidad de 1 a 99.
- Total del comensal hasta `SALE_MAX_TOTAL_CENTS`, comprobado al agregar y al mover.
- Motivo de 1 a 400 caracteres.
- Nombre de mesa de 1 a 20 caracteres.
- Nombre de comensal de hasta 40 caracteres.

### Archivos o componentes afectados

- **`packages/db/prisma/schema.prisma`** y la migración `*_ventas_mesas`, con la colación revisada a mano.
- **`packages/core/sales/`:**
  - `sale-writer.ts` (nuevo, extraído de `sale-repository.ts`);
  - `sale-repository.ts` (`create` como envoltorio; `planOn` con `UnitResolver`);
  - `table-schema.ts`, `table-repository.ts`, `tab-schema.ts` y `tab-repository.ts` (nuevos);
  - `sales-store.ts` (métodos nuevos del store);
  - `memory-sales-store.ts`;
  - `errors.ts` (`TabError`, `TableError`…);
  - `index.ts`.
- **`packages/db/src/`:** `prisma-tabs.ts` (nuevo, dentro del store de ventas, como `prisma-cash.ts`) y `prisma-sales-store.ts`.
- **`packages/core/identity/authorization.ts`:** los permisos de DT-58-8.
- **`packages/contracts/tabs.ts`** (nuevo), más `sales.ts` (referencia de la venta a la cuenta) y `cash.ts` (`openTabs`).
- **`api/src/admin/`:** `tables-routes.ts` y `tabs-routes.ts` (nuevos), `router.ts`, `access.ts` (`access.tabs`) y `cash-routes.ts` (`openTabs`); además `sales-routes.ts` (referencia en el detalle).
- **`inventory-manager/src/`:** controladores, vistas y rutas de mesas y cuentas; el cobro del comensal reutiliza `saleCheckout`; el Z (`views/cash.ts`) muestra el aviso; navegación «Mesas».
- **Semilla de desarrollo:** Mesa 1 a Mesa 6.

### Backend

**Rutas bajo `/api/v1/admin`**, con orden de acceso sesión 401 → permiso 403 → CSRF 403 → 404 → 409 o 422, y errores con el formato centralizado de `api/src/errors.ts`:

| Ruta | Permiso | Qué hace |
| --- | --- | --- |
| `GET /mesas` | operate | Tablero: mesas activas en orden, con su estado y un resumen de la cuenta (número, negocio, hora, comensales pendientes y «desde <fecha>»). |
| `GET /mesas/catalogo`, `POST /mesas/catalogo`, `PATCH /mesas/catalogo/:id` (con `version`), `GET /mesas/catalogo/:id/historial` | manage | Catálogo de mesas e historial. |
| `POST /cuentas` | operate | Apertura con `tableId` y `business` (opcional; el propuesto por DT-11). Exige `Idempotency-Key`: 201, o 200 con `replayed` al reenviar. |
| `GET /cuentas/:id` | operate | La cuenta: mesas, comensales, líneas activas y ventas de los comensales con su estado. Las líneas quitadas y el historial, solo con `manage`. |
| `PATCH /cuentas/:id` | operate | Cambia el negocio mientras no haya líneas (con `version`). |
| `POST /cuentas/:id/comensales`, `PATCH` y `DELETE /cuentas/:id/comensales/:dinerId` | operate | Agrega comensales, cambia su nombre y quita uno vacío (se marca `quitado`). |
| `POST /cuentas/:id/comensales/:dinerId/lineas` | operate | Agrega hasta 30 líneas a la vez, con `dinerVersion`; congela el precio del menú. |
| `POST /cuentas/:id/lineas/:lineId/movimiento` | operate | Mueve una línea a otro comensal, con `toDinerId` y las dos versiones. |
| `POST /cuentas/:id/lineas/:lineId/baja` | operate | Quita una línea, con `reason` y `dinerVersion`. |
| `POST /cuentas/:id/mesas` | operate | `action` = `mover`, `agregar` o `quitar`, con `tableId` y `version`. |
| `POST /cuentas/:id/cancelacion` | operate; con consumo, manage | Cancela la cuenta, con `reason` y `version`. |
| `POST /cuentas/:id/comensales/:dinerId/vista-previa` | operate | Total congelado del comensal, `tipSuggestions` y su versión. |
| `POST /cuentas/:id/comensales/:dinerId/cobro` | operate | Cobra con `dinerVersion`, `payments`, `tip` y `tipConfirmed`. Exige `Idempotency-Key`. Responde 201 o 200 con la venta (folio) y si la cuenta se cerró. Puede responder 409 `TAB_CHANGED`, `DINER_CHARGED`, `CASH_SESSION_CLOSED`, `CASH_CLOSED_DURING_SALE` o `IDEMPOTENCY_KEY_REUSED`, y 422 en pagos y propina como T2. |
| `GET /cuentas?estado=cerrada\|cancelada&fecha=&pagina=` | manage | Historial de cuentas. |

**Cambios en los contratos de T1 y T2:**
- el detalle y la lista de ventas añaden `tab: { id, dinerPosition, dinerName, tables } | null`;
- el estado de la caja añade `openTabs`.

**Contratos Zod** en `packages/contracts/tabs.ts`, con esquemas propios para el operador (sin costos ni historial de líneas quitadas) y para quien gestiona.

**Logs:** solo ids y conteos (`tab_opened`, `tab_line_added`, `tab_line_removed`, `tab_charged`, `tab_closed`, `tab_cancelled` y `table_saved`). Nunca importes, motivos ni nombres de comensales.

### Frontend

Se implementa en el PR 3, con el diseño que el usuario apruebe en Stitch (`.claude/rules/stitch-diseno.md`; no lo genera senior-fullstack). Todo funciona sin JavaScript, con formularios POST y redirección 303, una versión o clave oculta por formulario y móvil primero.

- **`/mesas` (tablero):** cuadrícula de las mesas activas con el estado en texto («Libre», «Ocupada · Cuenta 57 · Birria · 14:05 · 2 por cobrar» y «Cuenta abierta desde <fecha>»). Una mesa libre lleva el botón «Abrir cuenta»; una ocupada, el enlace a su cuenta.
- **`/cuentas/:id` (la cuenta):**
  - las mesas, con mover, agregar y quitar;
  - los comensales, con sus líneas, el subtotal y su estado;
  - por línea, «Mover a» (un select con los comensales pendientes) y «Quitar» (con motivo);
  - los botones «Agregar comensal», «Agregar productos» y «Cobrar» por comensal, y «Cancelar cuenta».
- **`/cuentas/:id/comensales/:d/agregar`:** reutiliza la cuadrícula de productos del paso 1 del punto de venta (cantidades por unidad y variantes), del negocio de la cuenta (PT-58-3).
- **`/cuentas/:id/comensales/:d/cobro`:** reutiliza `saleCheckout` de T2 (propina, pagos, «Abre la caja» y «Calcular totales y cambio») sin el bloque de captura diferida. En lugar de las líneas lleva ocultos la cuenta, el comensal, su versión y la clave. Al confirmar, 303 al detalle de la venta con el folio y un enlace de vuelta a la cuenta o al tablero si se cerró.
- **Para quien gestiona:** `/mesas/catalogo` (lista, alta, edición, desactivación e historial) y `/cuentas/historial` (cuentas cerradas y canceladas, con las líneas quitadas), con los patrones del admin.
- **El Z (`/caja/corte-z`)** muestra «Hay N cuentas abiertas» (DT-58-7).
- **Navegación:** «Mesas» para los tres roles de ventas.
- **Accesibilidad:** etiquetas, foco visible, errores junto al campo y estado en texto, no solo en color. JavaScript opcional y mínimo (por ejemplo, el balance del cobro, que ya existe).

### Validaciones

En el dominio, con errores por campo (422), y entradas `unknown` validadas en el borde:
- nombres únicos, sin distinguir mayúsculas;
- límites de DT-58-9;
- unidad vendible del negocio de la cuenta al agregar (con el precio de ese momento) y variante si el enlace la pide (DA-3);
- comensal de la misma cuenta, `pendiente`;
- mesa activa y libre;
- motivo obligatorio;
- negocio editable solo sin líneas;
- formularios cerrados en `inventory-manager` (un campo desconocido da 400, como en el punto de venta).

### Manejo de errores

- **Errores de dominio:** `TabError` y `TableError`, que la API traduce a 404 `TAB_NOT_FOUND` o `TABLE_NOT_FOUND`; 409 `TABLE_OCCUPIED`, `TABLE_INACTIVE`, `TABLE_HAS_OPEN_TAB`, `TAB_NOT_OPEN`, `TAB_CHANGED`, `DINER_CHARGED`, `TAB_HAS_CHARGED_DINERS` o `TABLE_VERSION_CONFLICT`; y 422 por campo.
- **Errores inesperados de la base:** 503 (`DatabaseUnavailableError`), sin registrar el mensaje de Prisma.
- **En la pantalla:** un 409 vuelve a pintar la cuenta vigente con un aviso urgente. El 409 de caja muestra «Abre la caja» (CA-58-7), igual que en el punto de venta.

### Testing

Solo pruebas funcionales permanentes, cada una en la prueba más barata que cubra el comportamiento (`.claude/rules/testing.md`).

- **Dominio con el store en memoria** (`api/tests/unit/tabs.test.ts` y `tables.test.ts`, nuevos):
  - catálogo, nombres únicos, tope de 50 e historial (CA-58-1);
  - apertura y su idempotencia;
  - precio congelado tras cambiar el menú, quitar el precio o marcar «no disponible» (CA-58-6);
  - mover y quitar líneas con motivo (CA-58-9);
  - topes de 20 comensales y 30 líneas;
  - versiones y su 409;
  - cobro y cierre automático, con el comensal sin líneas (CA-58-4);
  - documento `venta` solo al cobrar y solo con las líneas del comensal (CA-58-5);
  - anulación que no reabre la cuenta (CA-58-14);
  - mover y juntar mesas (CA-58-11);
  - cancelación (CA-58-10);
  - el cobro sin captura diferida (CA-58-17).
- **MySQL real** (`landing-pages/tests/integration/prisma-tabs.test.ts`, nuevo, como `prisma-sales` y `prisma-cash`):
  - dos aperturas simultáneas en la misma mesa (CA-58-3);
  - cobro frente a movimiento de la misma línea (CA-58-8);
  - cobro frente a Z;
  - el folio sigue sin huecos;
  - ningún interbloqueo en estos casos.
- **API** (`api/tests/integration/admin-tabs-api.test.ts`, nuevo):
  - matriz de roles, con 403 para editor y Cocina y 403 para el Cajero en el catálogo y el historial (CA-58-15);
  - orden 401 → 403 → CSRF → 404 → 409 o 422;
  - ninguna respuesta del Cajero lleva costos;
  - `openTabs` y el aviso del Z (CA-58-12);
  - cuenta olvidada (CA-58-13);
  - caja cerrada (CA-58-7).
- **De punta a punta con los procesos reales** (`landing-pages/tests/integration/admin-tabs-e2e.test.ts`, nuevo; PT-58-11): tablero, apertura, agregar productos a dos comensales, mover una línea, cobrar a los dos con propina y la cuenta cerrada, sin JavaScript (CA-58-16).
- **Regresión:** las pruebas de T1 y T2 siguen pasando sin cambios de comportamiento (CA-58-2). La extracción de `writeSaleIn` no deja pruebas de arquitectura.
- **Medición R-58-4** (evidencia en el ticket; la sonda se borra):
  - escenario: 5 cajeros cobrando comensales de cuentas distintas, más ediciones de cuentas, ventas directas y un Z durante la carga;
  - objetivos: p95 del cobro < 1 s, ningún interbloqueo (error 1213) y ningún 503;
  - además, `EXPLAIN` del tablero y de la lista de cuentas abiertas.

### Seguridad

- CSRF y sesión en todas las escrituras.
- Permisos en la API, que es la autoridad.
- Formularios cerrados y del mismo origen.
- Escape de toda salida (`{{ }}`).
- Ningún costo para el Cajero.
- Logs sin datos sensibles.
- Idempotencia y versiones contra el doble envío.
- El cobro mantiene las reglas de caja y propina de T2, y la privacidad del Z.

### Performance

- **Las ediciones de una cuenta se serializan solo dentro de esa cuenta**, porque el candado es la fila de la cuenta. Cuentas distintas no se esperan entre sí, salvo en la sesión de caja (compartido), las existencias y el folio, igual que hoy.
- **El tablero lee en una consulta** las mesas con su cuenta abierta y el número de comensales pendientes, sin N+1.
- **Índices:** `tab(status, business_date)`, `tab_line(diner_id, status)`, `tab_diner(tab_id)`, `tab_table(tab_id, released_at)` y `sale(tab_id)`.

### Riesgos técnicos

- **La extracción de `writeSaleIn` toca la ruta crítica de la venta.** Se mitiga porque las pruebas de T1 y T2 se ejecutan sin cambios y por la regla de no cambiar comportamiento en `create`.
- **Contención en hora pico (R-58-4).** Se mide antes del PR 3.
- **El tablero refleja el estado al cargar la página**, porque no hay JavaScript obligatorio. El botón de recargar y los 409 cubren la carrera.
- **R-58-1 (existencias atrasadas) y R-58-2 (fraude al quitar líneas)** siguen siendo de negocio, como dice el ticket.

### Orden de implementación (tres PR a `main`, cada uno abierto como borrador hasta su CI)

0. **Diseño en Stitch**, en paralelo con el PR 1, a cargo de la sesión principal con el usuario: tablero, cuenta con comensales y cobro del comensal sobre el de T2. El usuario lo aprueba antes del PR 3. No se guarda en `_stich_source_/` sin su autorización.
1. **PR 1. Dominio y persistencia.**
   - Migración `ventas_mesas`.
   - Esquema Prisma y store en Prisma y en memoria.
   - `table-repository` y `tab-repository`.
   - Extracción de `writeSaleIn`, con `create` sin cambios de comportamiento.
   - Cobro, cierre automático, versiones y candados.
   - Semilla de desarrollo con Mesa 1 a Mesa 6.
   - Pruebas de dominio y de MySQL.
   - Nota de migración y vuelta atrás en `despliegue.md` (PT-58-10).
   - Seguimiento de la épica en REQ-F-049, REQ-F-056 y REQ-F-057 (en `done/`), sin tocar sus estados: la fila «Mesas» pasa a REQ-F-058 (`APPROVED`) con su enlace, según «Seguimiento de la épica».
   - No expone rutas: se despliega sin cambio visible.
   - Cubre en el dominio CA-58-3 a CA-58-6, CA-58-8 a CA-58-11, CA-58-14 y CA-58-17.
2. **PR 2. API, permisos y gestión.**
   - Permisos.
   - `tables-routes` y `tabs-routes` y sus contratos.
   - `openTabs` en el estado de la caja y el aviso en el Z de HTML.
   - La referencia a la cuenta en el detalle de la venta.
   - En el admin, el catálogo de mesas y el historial de cuentas.
   - Pruebas de API.
   - Cubre CA-58-1, CA-58-12, CA-58-13 y CA-58-15.
3. **PR 3. Pantallas.**
   - Tablero, cuenta, agregar productos y cobro del comensal, con el diseño aprobado.
   - Navegación «Mesas».
   - Prueba de punta a punta.
   - Medición de R-58-4.
   - Documentación: `restaurante/docs/arquitectura.md`, `restaurante/README.md` y `.claude/CLAUDE.md` §8, con la autorización que da la aprobación de este plan.
   - Lista de revisión manual del usuario.
   - Cubre CA-58-2, CA-58-7 y CA-58-16.

### Criterios de finalización

- CA-58-1 a CA-58-17 en PASS, cada uno con su evidencia en el QA del PR que lo cubre.
- `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` terminan con 0.
- La venta directa no cambia.
- La medición de R-58-4 cumple los objetivos.
- La documentación y la épica quedan actualizadas.
- No queda ningún resto de pruebas.

### Decisiones que necesitan visto bueno (PT-58-n)

| # | Decisión | Recomendación |
| --- | --- | --- |
| PT-58-1 | Cómo se evita el doble envío y se resuelve CA-58-8 en las ediciones de la cuenta | **Versiones optimistas** (de la cuenta y de cada comensal; DT-58-4), con `Idempotency-Key` solo en la apertura y el cobro. La alternativa, una clave por cada edición, exige otra tabla y no resuelve la carrera entre dispositivos. |
| PT-58-2 | Número de la cuenta | **El id de la cuenta** («Cuenta 57»): es interno, no es folio y puede tener huecos (RN-58-7). No necesita otra secuencia. |
| PT-58-3 | Cómo se agregan productos a un comensal | **Varias líneas en un envío**, con la cuadrícula del paso 1 del punto de venta (cantidad por unidad y variante). Es más rápido en mesa y reutiliza la pantalla de T1. La alternativa es agregar una línea por envío. |
| PT-58-4 | Garantía de una sola cuenta por mesa | **La columna `dining_table.open_tab_id` bloqueada con `FOR UPDATE`** (DT-58-3). MySQL no tiene índices únicos parciales, y una columna generada sobre `tab_table` complica mover y juntar mesas. |
| PT-58-5 | Orden de los candados | **Cuenta → mesas → sesión de caja → existencias → folio** (DT-58-5), con un máximo de una cuenta por transacción. |
| PT-58-6 | Quitar un comensal vacío | **Marcarlo `quitado`** y no borrar la fila (RN-58-6). Sigue en el historial y no cuenta para el tope de 20. |
| PT-58-7 | Referencia de la venta a la cuenta | **`sale.tab_id`, `sale.tab_diner_id` UNIQUE y `sale_table`** con las mesas del cobro. El UNIQUE protege RN-58-3 en la base; tras una anulación, el nuevo cobro es una venta directa (PC-58-4). |
| PT-58-8 | Quién ve las líneas quitadas y el historial de una cuenta abierta | **Solo Gerente y Administrador** (D-58-11: «visible para el Gerente»). El Cajero ve la cuenta vigente, con sus líneas activas. |
| PT-58-9 | Cerrar una cuenta vacía | **Una sola acción, «Cancelar cuenta»**, para cualquier rol, con motivo opcional si no tiene líneas activas. Con consumo, solo Gerente y Administrador, con motivo obligatorio. La cuenta vacía queda `cancelada`. |
| PT-58-10 | Dónde va la nota de despliegue y vuelta atrás | **En el PR 1**, porque la migración llega a producción con ese merge. El resto de la documentación va en el PR 3. |
| PT-58-11 | Prueba de punta a punta | **Un archivo nuevo, `admin-tabs-e2e.test.ts`**, porque `admin-sales-e2e.test.ts` ya tarda unos 10 s y el límite es de 20 s por archivo. Es un flujo principal propio que se conserva (`.claude/rules/testing.md`). |
| PT-58-12 | `openTabs` en el estado de la caja | **Visible para el operador y para quien gestiona.** Es un conteo, no dinero, así que no revela lo esperado (RN-T2-7). |

## Implementation Result — PR 1 (dominio y persistencia)

### Rama

`feature/REQ-F-058-mesas-cuentas-dominio`, creada desde `main` en `dfd3b74`. Sin commit (T2).

### Cambios realizados

- **Migración `20261210180000_ventas_mesas`** (DT-58-1). Es aditiva y se generó con `prisma migrate diff` desde la base local migrada, porque `migrate dev` no acepta un entorno no interactivo. La colación de cada `CREATE TABLE` está fijada a mano en `utf8mb4_es_0900_as_cs`. Crea:
  - `dining_table` (con `name_key` UNIQUE y `open_tab_id`) y su historial `dining_table_change`;
  - `tab`, `tab_table`, `tab_diner`, `tab_line` y `tab_event`;
  - `sale_table`;
  - en `sale`, las columnas `tab_id` (con índice) y `tab_diner_id` UNIQUE.
  - Todas las llaves foráneas son `ON DELETE RESTRICT`.
- **Esquema Prisma:** los modelos `DiningTable`, `DiningTableChange`, `Tab`, `TabTable`, `TabDiner`, `TabLine`, `TabEvent` y `SaleTable`, y sus relaciones inversas en `User`, `Product` y `Sale`.
- **Escritor común `packages/core/sales/sale-writer.ts`** (DT-58-2):
  - Extrae de `create` la lectura de pagos y propina, la comprobación de las formas de pago y de los totales, `placeSale`, `planOn` y la escritura del documento y la venta (`writeSaleIn`).
  - La fuente de las unidades es un parámetro, `UnitSource`: puede ser `menu` o `cuenta`. Con `cuenta` lleva las unidades congeladas de cada línea, indexadas por el id de la línea, así que dos líneas de la misma unidad con precios distintos no se mezclan.
  - El total esperado (DT-7) solo se comprueba cuando viene informado, es decir, en la venta directa.
  - `create` queda como envoltorio, con el mismo comportamiento y el mismo contrato. Las pruebas de T1 y T2 pasan sin cambios.
  - El negocio propuesto (DT-11) se comparte con la cuenta (`proposedBusinessAt`).
- **`table-repository.ts`** (RF-58-1):
  - alta, renombre, orden, desactivación y reactivación con versión, y el historial de cada cambio;
  - nombres únicos sin distinguir mayúsculas y un tope de 50 mesas activas;
  - cada escritura bloquea todas las mesas;
  - no se desactiva una mesa con una cuenta abierta.
- **`tab-repository.ts`** (RF-58-3 a RF-58-9):
  - apertura idempotente con la clave `<actorId>:cuenta:<requestId>`;
  - negocio, comensales (alta, nombre y quitar), agregar hasta 30 líneas con el precio del menú de ese momento, mover y quitar líneas;
  - mover, agregar y quitar mesas, y «Cancelar cuenta» (PT-58-9);
  - vista previa del cobro y cobro del comensal con `writeSaleIn`: precio congelado, sin captura diferida, clave de T1 y una huella con la cuenta, el comensal, su versión, los pagos y la propina;
  - cierre automático y versiones optimistas (DT-58-4);
  - orden de candados cuenta → mesas → caja → existencias → folio (DT-58-5).
- **`tab-schema.ts`** (tipos, listas cerradas y límites) y los errores `TabError`… en `errors.ts`.
- **`Sale.tab`** (`{ tabId, dinerId, tableIds }` o null): se guarda al insertar la venta y se lee con `sale_table`.
- **Stores:**
  - `sales-store.ts` incorpora las operaciones nuevas;
  - el store en memoria las implementa y también impone la unicidad de `tab_diner_id`;
  - `packages/db/src/prisma-tabs.ts` es nuevo y se compone en `prisma-sales-store.ts`.
- **Lint de inmutabilidad** (`eslint.config.ts`):
  - `dining_table_change`, `tab_event` y `sale_table` solo admiten altas;
  - mesas, cuentas, comensales y líneas nunca se borran.
- **Semilla de desarrollo** (`npm run inventory:seed-dev`): crea de «Mesa 1» a «Mesa 6» si el catálogo está vacío.
- **Documentación:** `restaurante/docs/despliegue.md`, sección «Mesas y cuentas (REQ-F-058) y su vuelta atrás» (PT-58-10).
- **Épica:** solo la fila «Mesas», que pasa a REQ-F-058 (`APPROVED`) con su enlace, en REQ-F-049, REQ-F-056 y REQ-F-057 (en `done/`). En REQ-F-057 también se añade una línea en «Nota: REQ-F-058». Ningún estado cambia.

Decisiones de implementación, dentro del plan aprobado:

- **I-1. Cierre automático también al quitar** (extensión de DT-58-6). Quitar la última línea del único comensal pendiente, o quitar un comensal vacío, cierra la cuenta si ya hay algún comensal cobrado. Sin esto, la cuenta quedaría abierta y sin poder cancelarse, porque RF-58-6 no permite cancelar con comensales cobrados.
- **I-2. Al menos un comensal.** No se puede quitar el último comensal que no esté quitado (422).
- **I-3. «Mover» la cuenta** la lleva a la mesa destino y libera todas sus mesas vigentes. «Agregar» y «quitar» actúan sobre una sola mesa.
- **I-4. Las mesas se bloquean siempre al cobrar,** no solo cuando el cobro cierra la cuenta. La llave foránea de `sale_table` pide un candado sobre la mesa, y no debe pedirse después del folio.
- **I-5. Doble envío simultáneo:** la apertura y el cobro vuelven a buscar su clave tras tomar el candado de la mesa o de la cuenta. Así, el segundo envío devuelve la misma cuenta o venta (`replayed`) y no un 409.

### Criterios de aceptación (lo que cubre el PR 1 en el dominio)

| Criterio | Estado | Evidencia |
| --- | --- | --- |
| CA-58-1 (dominio) | Cubierto | `api/tests/unit/tables.test.ts`. La API y la pantalla van en el PR 2. |
| CA-58-2 | Cubierto (regresión) | Las pruebas de ventas y caja (`sales.test.ts`, `cash.test.ts`, `prisma-sales`, `prisma-cash`, `admin-sales-*`, `admin-cash-*`) pasan sin cambios. |
| CA-58-3 | Cubierto | Memoria: doble envío, mesa ocupada e inactiva. MySQL: 5 aperturas simultáneas dejan 1 cuenta, y un triple envío simultáneo da 1 cuenta y 2 `replayed`. |
| CA-58-4 | Cubierto | Venta de $120 (folio 1) y de $90 con propina de $9 (folio 2); la cuenta se cierra y el Comensal 3, sin líneas, no la bloquea. |
| CA-58-5 | Cubierto | Ningún documento `venta` antes del cobro; `V-1` lleva solo la masa y el queso del Comensal 1. |
| CA-58-6 | Cubierto | Precio cambiado, «no disponible» y sin precio: se cobra el precio congelado. |
| CA-58-7 (dominio) | Cubierto | Con la caja cerrada se abre la cuenta y se agregan líneas; el cobro da `CashSessionClosedError`. |
| CA-58-8 | Cubierto | Memoria: la versión vieja da 409. MySQL: 4 carreras de cobro contra movimiento, siempre con un ganador y la línea con un solo comensal. |
| CA-58-9 | Cubierto | Motivo obligatorio, «Quitada» con autor y motivo, comensal cobrado bloqueado, tope de 30 líneas y de 20 comensales. |
| CA-58-10 (dominio) | Cubierto | `TabForbiddenError` sin `canManage`, motivo obligatorio, `TabHasChargedDinersError`, y una cuenta vacía la cancela cualquiera. |
| CA-58-11 | Cubierto | Mover, juntar, mesa ocupada y quitar la única mesa. |
| CA-58-14 | Cubierto | La anulación no reabre la cuenta. |
| CA-58-17 | Cubierto | Migración aditiva. Sin captura diferida en el cobro. Con el código de `main` sobre la base migrada: sin `DATABASE_ALLOW_NEWER_SCHEMA` da `DATABASE_NEWER_THAN_CODE`; con la variable arranca y su venta queda con `tab_id` y `tab_diner_id` NULL (sonda revertida, ver abajo). |
| CA-58-12, 13, 15 y 16 | Pendientes | PR 2 y PR 3, según el plan. |

### Validaciones ejecutadas

- `npm run db:migrate` aplicó la migración en la base local (`All migrations have been successfully applied`), y `npm run db:generate` generó el cliente.
- `npm run typecheck`: 0.
- `npm run lint`: 0 (sin errores ni avisos; `check-private-data` sin datos privados).
- `npm test`: 0. Resultado: 65 archivos / 1363 pruebas, 70 / 939 y 22 / 347, todas en verde. Incluye `migrations-collation.test.ts`.
- `npm run build:css`: no aplica, porque no se tocaron plantillas ni estilos.
- Archivos nuevos: `tables.test.ts` (2 pruebas, unos 0,2 s), `tabs.test.ts` (11 pruebas, unos 0,3 s) y `prisma-tabs.test.ts` (4 pruebas, unos 7 s, por debajo del límite de 20 s).
- Mutación (evidencia; se restauró el código): sin `FOR UPDATE` en la cuenta y las mesas, fallan las pruebas MySQL CA-58-8 y DT-58-5. La de CA-58-3 sigue pasando en ese mutante, porque la llave foránea de `tab_table` produce un interbloqueo que el reintento del store resuelve y vuelve a leer la mesa ocupada. El candado explícito sigue siendo la garantía diseñada.
- **Sonda R-58-4** (borrada después), sobre MySQL real:
  - carga: 5 cajeros cobraron 40 comensales de cuentas distintas, con 2 editores agregando líneas, 2 vendedores directos y un Z durante la carga;
  - cobro: p50 94 ms, p95 108 ms y máximo 126 ms, con el objetivo de p95 por debajo de 1 s;
  - ningún interbloqueo, ningún 503 y el folio sin huecos (42 ventas);
  - las ventas directas que llegaron tras el Z se rechazaron con `CashSessionClosedError` o `CashClosedDuringSaleError`, como corresponde;
  - una sonda aparte confirmó que un cobro tras el Z se rechaza con `CashSessionClosedError`;
  - la medición completa con pantallas sigue en el PR 3.
- **Revisión previa a QA, vuelta atrás de `despliegue.md`:** se probó con un `git worktree` de `main` con sus propios paquetes y su cliente de Prisma, contra la base local migrada:
  - sin la variable: `DATABASE_NEWER_THAN_CODE`;
  - con `DATABASE_ALLOW_NEWER_SCHEMA=true`: arranca;
  - una venta de esa versión dentro de una transacción revertida quedó con `tab_id` y `tab_diner_id` NULL, y no quedó ningún resto (`sonda restante: 0`).
  - El worktree se borró.
- **Semilla:** `npm run inventory:seed-dev` en la base local creó 6 mesas, y una segunda ejecución no creó ninguna.

### Archivos afectados

- Nuevos:
  - `restaurante/packages/core/sales/{sale-writer,tab-schema,tab-repository,table-repository}.ts`;
  - `restaurante/packages/db/src/prisma-tabs.ts`;
  - `restaurante/packages/db/prisma/migrations/20261210180000_ventas_mesas/migration.sql`;
  - `restaurante/api/tests/unit/{tabs,tables}.test.ts`;
  - `restaurante/landing-pages/tests/integration/prisma-tabs.test.ts`.
- Modificados:
  - `restaurante/packages/core/sales/{sale-repository,sale-schema,sales-store,memory-sales-store,errors,index}.ts`;
  - `restaurante/packages/db/src/prisma-sales-store.ts` y `restaurante/packages/db/prisma/schema.prisma`;
  - `restaurante/eslint.config.ts`;
  - `restaurante/api/scripts/inventory-seed-dev.ts` y `restaurante/api/scripts/support/inventory-dev-seed.ts`;
  - `restaurante/docs/despliegue.md`;
  - `.claude/docs/done/REQ-F-049-…`, `REQ-F-056-…` y `REQ-F-057-…` (solo la fila «Mesas»).

### Riesgos o pendientes

- **R-I-1. Enlace cambiado entre agregar y cobrar.** Si el enlace de una unidad pasa a pedir variante, o la variante elegida queda inactiva después de agregar la línea, el cobro responde 422 en `lines.<id de la línea>.variant`, igual que la venta directa de T1. Se resuelve quitando la línea y volviéndola a agregar. Se documentará en la pantalla del PR 3.
- **R-I-2. Defecto previo, ajeno a este ticket.** En una base local con ventas de días anteriores, `seedSalesDev` falla con `SaleKeyReusedError`, porque solo mira las ventas del día y reutiliza claves fijas. La semilla de mesas va antes, así que no la bloquea. No se corrigió, porque no es del alcance.
- **R-I-3.** Los enlaces de REQ-F-049, REQ-F-056 y REQ-F-057 apuntan a `../in-progress/`. Hay que actualizarlos en T5.
- **R-I-4.** La API (rutas, permisos, contratos, `openTabs` y el aviso del Z) y las pantallas siguen pendientes: PR 2 y PR 3. Este PR no expone nada.
- **Limpieza:** no quedan bases `restaurante_test*` (comprobado con `SHOW DATABASES`), procesos de Vitest, worktrees (`git worktree list` muestra solo el principal), sondas ni archivos temporales. La base local `restaurante` queda migrada y con las 6 mesas de la semilla.
- No se tocaron `prompt.md`, `.github/hooks/` ni `restaurante/inventory-manager/PRODUCT.md`.

## QA Action Plan — PR 1 (dominio y persistencia)

### Objetivo

Comprobar con evidencia que el PR 1 cumple en el dominio y en MySQL real los criterios que le corresponden (CA-58-1 en el dominio, CA-58-2 como regresión, CA-58-3 a CA-58-6, CA-58-7 en el dominio, CA-58-8 a CA-58-11, CA-58-14 y CA-58-17), que la extracción de `writeSaleIn` no cambia la venta directa de T1 y T2, que el orden de candados no produce interbloqueos y que la migración es aditiva y reversible. Este PR no expone rutas ni pantallas: no se usa navegador.

### Requisito bajo prueba

RF-58-1 (dominio), RF-58-2 (regresión), RF-58-3 a RF-58-9, RN-58-1 a RN-58-8, DT-58-1 a DT-58-6 y DT-58-9, PT-58-1, 2, 4 a 7, 9 y 10, y las decisiones de implementación aprobadas I-1 a I-5. Fuera del QA de este PR: CA-58-12, 13, 15 y 16, y las rutas, permisos de la API, contratos y pantallas (PR 2 y PR 3). Lo que el PR 1 deja preparado para ellos (`Tab` y `Sale` completos en el dominio) se revisa solo como riesgo de privacidad para el PR 2.

### Criterios de aceptación

| Criterio | Pruebas que lo cubren |
| --- | --- |
| CA-58-1 (dominio) | F-1, L-1 a L-5, P-6, M-7, M-8 |
| CA-58-2 | R-1 a R-6 (suite completa, diferencial main vs rama, mutaciones de `writeSaleIn`) |
| CA-58-3 | F-2, P-1, P-2, M-1, M-3 |
| CA-58-4 | F-3, L-9, M-6 |
| CA-58-5 | F-4 |
| CA-58-6 | F-5, M-5 |
| CA-58-7 (dominio) | F-6, P-4 |
| CA-58-8 | P-3, M-2 |
| CA-58-9 | F-7, L-6, L-7, L-8, M-9, M-10 |
| CA-58-10 (dominio) | F-8 |
| CA-58-11 | F-9, P-5 |
| CA-58-14 | F-10, P-5 |
| CA-58-17 | G-1 a G-5 |

### Riesgos identificados

- **QR-1 (principal).** La extracción de `writeSaleIn` toca la ruta crítica de la venta directa: orden de candados (caja → existencias → folio), redondeos, costo, documento `venta`, DT-7 (`expectedTotalCents`), captura diferida, idempotencia y su huella (`requestHash`). Una huella distinta cambiaría el resultado de un reenvío hecho justo durante el despliegue.
- **QR-2.** CA-58-3 depende de `FOR UPDATE` en la mesa, pero según la propia implementación el mutante sin candado sigue pasando gracias al reintento ante 1213. Las pruebas pueden estar ocultando interbloqueos que el reintento absorbe: «ningún interbloqueo» se mide en el servidor (contador `lock_deadlocks` de InnoDB), no solo por ausencia de error.
- **QR-3.** Doble envío simultáneo del cobro con la misma clave (I-5): la prueba MySQL actual cubre la apertura, no el cobro.
- **QR-4.** Carreras no cubiertas: desactivar una mesa mientras se abre una cuenta en ella; dos altas simultáneas en el catálogo vacío con el mismo nombre o en el tope 49 → 50; cobro de un comensal mientras se anula la venta de otro de la misma cuenta.
- **QR-5.** Paridad entre el store en memoria (que sostiene casi todas las pruebas de dominio) y el de Prisma.
- **QR-6.** `tableNameKey`: normalización de espacios, NFC/NFD y el recorte a 24 puntos de código.
- **QR-7.** Fechas del negocio de la cuenta cerca de la medianoche en `BUSINESS_TIMEZONE` (RN-58-8).
- **QR-8.** Vuelta atrás: la imagen anterior con la base migrada (`DATABASE_ALLOW_NEWER_SCHEMA`) y las llaves foráneas nuevas sobre `sale`.
- **QR-9.** Privacidad: `Tab` lleva motivos y líneas quitadas, y `TabChargeResult.sale` lleva costos. En el PR 1 no salen de la API, pero el PR 2 debe filtrarlos; los errores del dominio no deben llevar importes, costos, lo esperado de la caja ni datos internos.
- **QR-10.** Cambios fuera del alcance: los tickets de `done/` solo deben cambiar la fila «Mesas» y la nota de REQ-F-057, sin estados.

### Pruebas funcionales (dominio, store en memoria y MySQL)

- **F-1.** Catálogo: alta de «Mesa 1» a «Mesa 6» y «Barra», cambio de orden, renombre, desactivar y reactivar, con versión; historial con autor, hora, antes y después por cada acción; ninguna acción borra.
- **F-2.** Apertura en mesa libre y activa; rechazo en ocupada (`TableOccupiedError`) e inactiva; doble envío secuencial con la misma clave = la misma cuenta (`replayed`); misma clave con otra mesa = `TabKeyReusedError`; nace con Comensal 1, `business_date` y negocio propuesto (DT-11) o elegido.
- **F-3.** CA-58-4 literal: tres comensales, $120, $90 y nada; folios consecutivos; propina del 10 % ($9); cierre automático, mesa libre (`open_tab_id` NULL y `released_at`), evento `cerrada`; el Comensal 3 no lo impide.
- **F-4.** CA-58-5: agregar, mover y quitar no crean documentos ni movimientos del Kardex (conteo antes y después en MySQL); el cobro crea un documento `venta` `V-<folio>` solo con las líneas del comensal y la receta vigente al cobrar (se cambia la receta entre agregar y cobrar).
- **F-5.** CA-58-6: precio cambiado, sin precio y «no disponible» después de agregar: la venta lleva el precio y el nombre congelados; dos líneas de la misma unidad con precios distintos no se mezclan.
- **F-6.** CA-58-7: con `cashRequired` y la caja cerrada se abre la cuenta y se agregan líneas; el cobro da `CashSessionClosedError` y no escribe nada (sin venta, comensal `pendiente`, versión igual).
- **F-7.** CA-58-9: quitar sin motivo (vacío, solo espacios) = 422; con motivo la línea queda `quitada` con autor, hora y motivo, sale del total y deja evento; en un comensal cobrado no se agrega, mueve ni quita (`DinerChargedError`); I-1 (cierre al quitar la última línea pendiente si ya hay un cobrado) e I-2 (no se quita el último comensal).
- **F-8.** CA-58-10: con consumo y sin `canManage` = `TabForbiddenError`; con `canManage` exige motivo, deja `cancelada` y libera las mesas; con un comensal cobrado = `TabHasChargedDinersError`; vacía la cancela cualquiera con motivo opcional; nada toca el inventario.
- **F-9.** CA-58-11: mover de la Mesa 2 a la 5 (I-3: libera todas las vigentes), agregar la 6, rechazo de mesa ocupada o inactiva, quitar la única mesa = rechazo; cada cambio queda en `tab_table` y en `tab_event`.
- **F-10.** CA-58-14 y PC-58-4: anular la venta del Comensal 1 deja la cuenta y el comensal como estaban (`cobrado`, con su `sale_id`), y `Sale.tab` conserva la referencia; un nuevo cobro de ese comensal se rechaza.
- **F-11.** CA-58-17 / PC-58-5: el cobro ignora o rechaza la captura diferida (no hay `soldAt` ni `lateNote` posibles) y la venta resultante lleva `tab`, `tab_diner_id` y `sale_table` con las mesas del momento.
- **F-12.** Versiones (DT-58-4): cada escritura con versión vieja da `TabChangedError` y no escribe; el doble envío de «agregar líneas» no duplica.

### Pruebas negativas y casos límite

- **L-1.** Nombre de mesa: vacío, 20 y 21 caracteres (incluidos acentos y emoji), «mesa 1» frente a «Mesa 1», « Mesa 1 », «Mesa  1» (dos espacios), NFC frente a NFD; resultado documentado con lo que marca RF-58-1.
- **L-2.** Tope de 50 activas: alta y reactivación de la número 51 rechazadas; desactivar una y activar otra sí.
- **L-3.** Desactivar una mesa con cuenta abierta = `TableHasOpenTabError`; renombrar o desactivar una mesa cuya cuenta ya se cerró sí se permite y la venta conserva su `sale_table`.
- **L-4.** Versión vieja del catálogo = `TableVersionConflictError`.
- **L-5.** Posición fuera de rango (0, negativa, > 999, no entera).
- **L-6.** 30 líneas por comensal: la 31 se rechaza, también en un solo envío de 31 y al mover una línea a un comensal con 30.
- **L-7.** 20 comensales no quitados: el 21 se rechaza; un comensal `quitado` no cuenta.
- **L-8.** Motivo de 400 y 401 caracteres; nombre de comensal de 40 y 41; cantidad 0, 1, 99, 100, decimal y texto.
- **L-9.** Total del comensal en `SALE_MAX_TOTAL_CENTS` y uno más, al agregar y al mover.
- **L-10.** Unidad de otro negocio, inexistente o con variante obligatoria sin elegir al agregar; R-I-1 (enlace cambiado entre agregar y cobrar) da 422 en `lines.<id>.variant` sin escribir nada.
- **L-11.** Comensal o línea de otra cuenta, comensal `quitado`, cuenta cerrada o cancelada (`TabNotOpenError`), ids inexistentes.
- **L-12.** Fechas: cuenta abierta a las 23:59 y cobrada a las 00:01 en `America/Mexico_City` con el servidor en UTC: `business_date` de la cuenta y de la venta en la zona del negocio.
- **L-13.** Negocio cambiable solo sin líneas; cuenta de Molotes abierta en sábado (negocio elegido) conserva el negocio en sus ventas (RN-58-2).

### Pruebas de concurrencia (MySQL real, sonda temporal)

Cada escenario se repite 20 veces (salvo P-7). Invariantes comprobados con consultas directas al final de cada repetición, y el contador `lock_deadlocks` de `information_schema.INNODB_METRICS` leído antes y después de cada bloque (QR-2).

- **P-1.** CA-58-3: 5 aperturas simultáneas de usuarios distintos en la misma mesa → 1 cuenta, 4 `TableOccupiedError`, `open_tab_id` apunta a esa cuenta, ninguna fila huérfana en `tab`, `tab_table` ni `tab_diner`.
- **P-2.** I-5: 3 aperturas simultáneas con la misma clave → 1 cuenta y 2 `replayed`; 3 cobros simultáneos del mismo comensal con la misma clave → 1 venta, 2 `replayed`, un solo folio y un solo documento `venta`.
- **P-3.** CA-58-8: cobro del Comensal 1 frente a mover su línea al Comensal 2, en ambos órdenes de llegada: o venta con la línea y movimiento 409, o cobro 409 y la línea en el Comensal 2; nunca dos ventas con la misma línea ni una línea sin comensal.
- **P-4.** Cobro frente al Z: cobros de comensales de cuentas distintas mientras se hace el Z → cada venta queda en la sesión cerrada o se rechaza (`CashSessionClosedError` / `CashClosedDuringSaleError`) sin tocar la cuenta; folio sin huecos (`MAX(folio) = COUNT(*)`); la cuenta sigue abierta y se cobra en la sesión siguiente.
- **P-5.** DT-58-5 mezclado: sobre las mismas mesas, abrir, mover, juntar, quitar mesa, agregar líneas, cobrar, cancelar, anular la venta de otro comensal de la misma cuenta y una venta directa a la vez → sin 1213 en el contador, sin 503, sin espera agotada (1205), cada mesa ocupada por como máximo una cuenta abierta y `open_tab_id` coherente con `tab_table`.
- **P-6.** Catálogo: dos altas simultáneas con el mismo nombre en el catálogo vacío y con 49 activas → una alta, la otra rechazada por nombre o por tope, nunca 51 activas; desactivar una mesa frente a abrir una cuenta en ella → o cuenta abierta y desactivación 409, o mesa inactiva y apertura 409, nunca una mesa inactiva con cuenta abierta.
- **P-7.** Estabilidad: `prisma-tabs.test.ts` ejecutado 10 veces seguidas sin fallos, con su duración por ejecución (límite de 20 s por archivo).

### Pruebas de regresión

- **R-1.** `npm run typecheck`, `npm run lint` (0, sin avisos) y `npm test` completo en las tres apps.
- **R-2.** Las pruebas de T1 y T2 sin cambios (`sales.test.ts`, `cash.test.ts`, `prisma-sales`, `prisma-cash`, `admin-sales-*`, `admin-cash-*`, `admin-sales-e2e`): `git diff main` confirma que no se modificaron.
- **R-3.** Diferencial main vs rama de la venta directa (sonda con el mismo guion en los dos árboles, cada uno con su base desechable migrada con su propio código): ventas con recetas de cantidades fraccionarias (redondeos), costo incompleto, «sin descuento», variante, captura diferida, propina y vales, `fuera_de_corte` y anexo, DT-7 (`SalePriceChangedError`), caja cerrada, clave reutilizada. Se comparan total, importes por línea, costo, movimientos del documento, folio, asignación de caja y `requestHash`; deben ser idénticos.
- **R-4.** Orden de candados de la venta directa sin cambios (caja → existencias → folio) observado por la regresión de `prisma-sales` y `prisma-cash` y por R-3.
- **R-5.** Paridad memoria vs Prisma (QR-5): el guion de F-3 a F-10 contra los dos stores, comparando `Tab`, `Sale.tab` y estados.
- **R-6.** Revisión del diff de los tickets de `done/` (QR-10) y de que `prompt.md`, `.github/hooks/` y `restaurante/inventory-manager/PRODUCT.md` siguen sin tocar.

### Migración y vuelta atrás (CA-58-17)

- **G-1.** Migración sobre una base desechable con datos de T1 y T2 (migrada y poblada con el código de `main`, después migrada con la rama): `migrate deploy` sin errores; solo `CREATE TABLE`, `ADD COLUMN` NULL, índices y llaves; las ventas existentes con `tab_id` y `tab_diner_id` NULL; recuentos de `sale`, `sale_line`, `sale_payment`, documentos y caja idénticos antes y después; colación `utf8mb4_es_0900_as_cs` en cada tabla nueva (además de `migrations-collation.test.ts`).
- **G-2.** Código de `main` con la base migrada: sin `DATABASE_ALLOW_NEWER_SCHEMA` se niega a arrancar (`DATABASE_NEWER_THAN_CODE`); con la variable arranca la `api` de `main` (servidor local), y una venta directa y una anulación de esa versión se escriben con `tab_id` NULL y sin errores de llaves foráneas.
- **G-3.** Los pasos de vuelta atrás de `restaurante/docs/despliegue.md` («Mesas y cuentas (REQ-F-058) y su vuelta atrás») se siguen tal como están escritos y se anota cualquier paso ambiguo o incorrecto.
- **G-4.** Lint de inmutabilidad: en la copia desechable, un `update` o `delete` sobre `tabEvent`, `diningTableChange`, `saleTable` y un `delete` sobre `diningTable`, `tab`, `tabTable`, `tabDiner`, `tabLine` hacen fallar `npm run lint`; las altas no.
- **G-5.** Semilla: `inventory:seed-dev` sobre una base desechable `restaurante_test*` crea «Mesa 1» a «Mesa 6» y una segunda ejecución no crea ninguna; la `api` no crea mesas al arrancar sobre una base vacía (PC-58-2).

### Privacidad y errores

- **S-1.** Recorrer los mensajes y campos de todos los errores nuevos (`TabError`, `TableError`…) y de los 422 por campo: sin importes de costo, lo esperado de la caja, SQL, ids internos de usuarios, claves de envío ni mensajes de Prisma.
- **S-2.** Comprobar que el dominio de cuentas no lee ni devuelve nada de la caja salvo la asignación de la venta (lo esperado no aparece en `Tab`, `TabChargePreview` ni `TabChargeResult`).
- **S-3.** Dejar constancia, como pendiente para el PR 2, de qué campos de `Tab` (`removeReason`, `cancelReason`, líneas quitadas) y de `TabChargeResult.sale` (`costTotal`, `costValue`) tendrá que filtrar la API para el Cajero (DT-58-8, PT-58-8). No es defecto del PR 1 si no sale por ninguna ruta.
- **S-4.** Logs: el PR 1 no debe registrar importes, motivos ni nombres de comensales (búsqueda de llamadas a log en los archivos nuevos).

### Pruebas automatizadas

- **Existentes:** toda la suite (`npm test`), más las nuevas `api/tests/unit/tables.test.ts`, `api/tests/unit/tabs.test.ts` y `landing-pages/tests/integration/prisma-tabs.test.ts`.
- **Evaluación de las pruebas permanentes nuevas:** que protejan comportamiento (no la implementación interna), con nombres de dominio y sin sufijo `qa-req-f-*`; que no dupliquen pruebas existentes de T1 y T2; que cada comportamiento se pruebe en la capa más barata (la concurrencia en MySQL, el resto en memoria); que usen `makeDatabase` / `listenLocal` según corresponda, sin esperas fijas, sin `retry` ni tiempos subidos; duración por archivo; y que fallen ante las mutaciones de su comportamiento (M-1 a M-12). Se informa si alguna sobra o si falta una funcional.
- **Sondas temporales** (`restaurante/landing-pages/tests/**/qa-req-f-058-pr1-*.test.ts`, QA-A-1): L-1 a L-13, P-1 a P-6, R-5, S-1/S-2 y las partes de F-n que las pruebas nuevas no cubren. Se borran al terminar; si alguna descubre un defecto o un caso funcional sin cubrir, se propone como prueba permanente en el QA Report, sin añadirla.
- **Mutaciones** (copia desechable, QA-A-3), cada una contra las pruebas permanentes nuevas y, si sobrevive, contra las sondas:
  - M-1: sin `FOR UPDATE` en las mesas de la apertura (CA-58-3; se mide además el contador de interbloqueos para QR-2);
  - M-2: sin `lockTab` (CA-58-8);
  - M-3: sin volver a buscar la clave tras el candado (I-5, apertura y cobro);
  - M-4: en `writeSaleIn`, el folio antes de `placeSale`, `planOn` sin `lock`, y DT-7 siempre omitido (deben fallar las pruebas de T1 y T2);
  - M-5: el cobro toma el precio del menú en lugar del congelado (CA-58-6);
  - M-6: el cierre automático exige que todos los comensales estén cobrados (CA-58-4);
  - M-7: `tableNameKey` sin pasar a minúsculas (CA-58-1);
  - M-8: tope de 51 mesas (CA-58-1);
  - M-9: motivo opcional al quitar (CA-58-9);
  - M-10: permitir editar un comensal cobrado (CA-58-9);
  - M-11: no liberar las mesas al cancelar (CA-58-10);
  - M-12: el store en memoria sin la unicidad de `tab_diner_id` (RN-58-3).

### Evidencia requerida

Salida resumida de cada comando (código de salida, archivos y pruebas), tabla de resultados de las sondas con sus repeticiones, valores del contador `lock_deadlocks` antes y después, el diferencial R-3 (igual / distinto por campo), la tabla de mutantes (muerto / vivo y por qué prueba), las consultas de G-1 y G-2, y la comprobación final de limpieza (`git worktree list`, procesos, puertos y `SHOW DATABASES LIKE 'restaurante_test%'`).

### Criterios de aprobación

- Los criterios del PR 1 de la tabla anterior en PASS con evidencia.
- `typecheck`, `lint` y `npm test` en 0, y las pruebas de T1 y T2 sin modificar.
- Diferencial R-3 idéntico y mutantes de M-4 muertos por las pruebas existentes.
- Sin interbloqueos medidos en P-1 a P-6 con el código actual (si el contador sube pero el reintento lo absorbe, se informa como hallazgo y se clasifica según su impacto: no se convierte en PASS en silencio).
- Ningún defecto `BLOCKER` o `CRITICAL`; los `MAJOR`, solo con decisión del usuario.
- Mutantes vivos en las pruebas permanentes: se informan con la prueba funcional que faltaría; un mutante vivo de un comportamiento de CA-58-3 u CA-58-8 que tampoco detectan las sondas es defecto.
- Limpieza completa y comprobada.

### Autorizaciones que necesita el QA (cada una por separado)

| # | Qué | Alcance y límites |
| --- | --- | --- |
| QA-A-1 | Sondas temporales | Crear archivos `restaurante/landing-pages/tests/{unit,integration}/qa-req-f-058-pr1-*.test.ts` y, si hace falta, un ayudante `restaurante/landing-pages/tests/support/qa-req-f-058-pr1-*.ts`. Usan `makeDatabase` / `makeScratchDatabase`, no se commitean y se borran al terminar. No se modifica ninguna prueba existente. |
| QA-A-2 | Bases desechables | Crear y borrar bases con prefijo `restaurante_test_qa058` en el MySQL de pruebas (con `TEST_ADMIN_DATABASE_URL`) para G-1, G-2, G-5 y R-3, además de las que creen las sondas. Nunca se toca la base de desarrollo `restaurante` ni producción. Todas se borran y se comprueba con `SHOW DATABASES`. |
| QA-A-3 | Copia desechable para mutaciones y lint | Un `git worktree` desechable de `HEAD` en el scratchpad con los cambios del árbol de trabajo copiados (sin `prompt.md`, `.github/hooks/` ni `PRODUCT.md`), su `npm ci` (con la caché local; puede descargar paquetes del registro de npm si falta alguno) y `prisma generate`. Las mutaciones M-1 a M-12 y el archivo de G-4 solo se escriben en esa copia. Se borra con su `node_modules` al terminar. |
| QA-A-4 | Worktree de `main` | Un `git worktree` de `main` (`dfd3b74`) en el scratchpad, con `npm ci` (puede descargar paquetes del registro de npm) y `prisma generate`, para G-1 (poblar con el código de `main`), G-2 y el diferencial R-3. Solo lectura del repositorio; se borra al terminar. |
| QA-A-5 | Servidores locales | Arrancar en segundo plano, solo en `127.0.0.1` y en puertos libres, la `api` de `main` (con y sin `DATABASE_ALLOW_NEWER_SCHEMA`) y la de la rama, contra bases `restaurante_test_qa058*`, para G-2 y G-5. Se detienen por su PID al terminar y se comprueba que el puerto quedó libre. |
| QA-A-6 | Semilla sobre base desechable | Ejecutar `npm run inventory:seed-dev` con `DATABASE_URL` apuntando a una base `restaurante_test_qa058*` (local), dos veces, para G-5. No se ejecuta contra la base de desarrollo. |
| QA-A-7 | Métricas de InnoDB del MySQL de pruebas | Leer `information_schema.INNODB_METRICS` (`lock_deadlocks`, `lock_timeouts`) y, solo si `lock_deadlocks` está desactivado, activarlo con `SET GLOBAL innodb_monitor_enable` en el contenedor de pruebas local y devolverlo a su estado al terminar. Sin otros cambios de configuración del servidor. |

No se pide navegador ni Chrome. No se hace commit ni push.

## QA Report — PR 1 (dominio y persistencia)

### Ronda

1 (2026-12-10). Rama `feature/REQ-F-058-mesas-cuentas-dominio`, sin commit, sobre `dfd3b74`. Plan aprobado por el usuario («Aprobar plan»). Autorizaciones concedidas por separado: QA-A-1 a QA-A-3 («Autorizar las tres (Recomendado)»), QA-A-4 y QA-A-5 («Autorizar ambas (Recomendado)») y QA-A-6 y QA-A-7 («Autorizar ambas (Recomendado)»).

### Pruebas ejecutadas

| Prueba | Comando o acción | Resultado real |
| --- | --- | --- |
| R-1 | `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` (desde `restaurante/`) | Los cuatro terminan con 0. Lint sin errores ni avisos (`check-private-data`: 1034 archivos, sin datos privados). Pruebas: `api` 65 archivos / 1363, `landing-pages` 70 / 939 e `inventory-manager` 22 / 347, todas en verde. |
| R-2 | `git status` y `git diff main` sobre `*/tests` | Ninguna prueba existente modificada; solo hay tres archivos nuevos (`tables.test.ts`, `tabs.test.ts` y `prisma-tabs.test.ts`). |
| R-3 | Sonda diferencial con el mismo guion y la misma hora simulada en un worktree de `main` y en la rama, cada uno con su base migrada con su propio código (17 casos de venta directa) | Salidas **idénticas, byte a byte** (`diff` vacío, 5123 bytes cada una). Campos comparados: total, costo, importes por línea, cantidad del enlace, receta, motivo «sin descuento», movimientos del documento (con merma del 7,5 %, rendimientos de 3 y 7 y existencia negativa), folio, asignación de caja (`sesion`, `fuera_de_corte`, `anexo` con su ajuste, sin caja), propina, vales, `requestHash`, `idempotencyKey`, existencias finales, vista previa y errores con su mensaje (`CashSessionClosedError`, `SalePriceChangedError` 2100, `SaleKeyReusedError` folio 5, `SaleForbiddenError`, captura futura, validación y 31 líneas). |
| R-5 | Sonda de paridad: el mismo guion (apertura, comensales con nombre normalizado, agregar, mover, quitar, mover y juntar mesas, cambio de receta y dos cobros con propina) sobre el store en memoria y sobre MySQL | Resultado **idéntico** en los dos stores: estados, versiones, líneas, eventos, ventas y Kardex. |
| Sonda de dominio | `qa-req-f-058-pr1-dominio.test.ts`, en memoria (11 casos: L-1 a L-13, F-2, F-5 a F-10, F-12 y S-1) | 11/11 en PASS (antes, dos expectativas mal escritas en la propia sonda: el historial de la mesa va del más reciente al más antiguo y la versión 0 da 422; se corrigió la sonda, no el código). |
| P-1 a P-6 | `qa-req-f-058-pr1-mysql.test.ts`, MySQL 8.4 real, 20 repeticiones por escenario, con interbloqueos (1213/P2034) y esperas agotadas (1205) contados en el cliente antes del reintento del store | 6/6 en PASS. **0 interbloqueos y 0 esperas agotadas** en todos los escenarios. Para que ganen los dos lados, las carreras se escalonaron con unos milisegundos (sin escalonar, el movimiento ganó 20 de 20 y el Z 80 de 80). Con el escalonado: P-3 cobro 10 / movimiento 10; P-4 32 cobros en la sesión del Z y 48 rechazados; P-6 apertura 19 / desactivación 1. |
| P-7 | `prisma-tabs.test.ts` 10 veces seguidas, y 3 con `--reporter=verbose` | 10/10 en verde y unos 5,9 s por ejecución (límite de 20 s). |
| G-1 | Base `restaurante_test_qa058_mig`: migrada con `main` (15 migraciones) y poblada con su código (ventas, anulación, Z y nueva sesión); después, `prisma migrate deploy` de la rama | Solo se aplica `20261210180000_ventas_mesas`. Los recuentos de `sale`, `sale_line`, `sale_payment`, documentos, movimientos, sesiones y cortes son iguales antes y después, y la huella MD5 de las ventas también. Las ventas existentes quedan con `tab_id` y `tab_diner_id` NULL. Las 8 tablas nuevas están en `utf8mb4_es_0900_as_cs` y ninguna columna de texto tiene otra colación. Índices UNIQUE en `name_key`, `sale.tab_diner_id`, `tab.idempotency_key`, `tab_diner.sale_id` y `(tab_id, position)`; índices de DT-58 presentes. |
| G-2 | `api` de `main` (worktree) contra la base migrada, en 127.0.0.1:3191 | Sin la variable sale con código 1: `database_init_failed` / `DATABASE_NEWER_THAN_CODE` (`20261210180000_ventas_mesas`). Con `DATABASE_ALLOW_NEWER_SCHEMA=true` arranca (`server_started`, `allowNewerSchema: true`). Con el código de `main`, una venta directa (folio 3, `sesion`) y su anulación se escriben con `tab_id` y `tab_diner_id` NULL, sin errores de llave foránea (`sale_table` vacía). |
| G-3 | Pasos de «Mesas y cuentas (REQ-F-058) y su vuelta atrás» de `despliegue.md` | Los pasos del VPS no se ejecutan en QA: están fuera de alcance y tocan el despliegue a producción. Se reprodujeron en local, y se confirman las tres afirmaciones del documento: sin la variable no arranca; con la variable vende y sus ventas quedan sin cuenta; el `inventory:verify` de `main` rechaza la base (`DATABASE_NEWER_THAN_CODE`) y el de la rama la valida (`inventory_verify_ok artículos=2 movimientos=5 documentos=5`). No se encontró ningún paso ambiguo. |
| G-4 | Lint de inmutabilidad sobre un archivo temporal en la copia desechable | Las 8 líneas prohibidas fallan: `update`, `deleteMany` y `upsert` en `tabEvent`, `diningTableChange` y `saleTable`, y `delete` y `deleteMany` en `diningTable`, `tab`, `tabTable`, `tabDiner` y `tabLine`. Las 3 permitidas (alta en `tabEvent` y `update` en `tab` y `diningTable`) no fallan. |
| G-5 | `api` de la rama sobre una base vacía migrada (`restaurante_test_qa058_seed`, 127.0.0.1:3192), y `inventory-seed-dev.ts` ejecutado dos veces contra esa base | El arranque no crea mesas (`dining_table` = 0). Primera ejecución de la semilla: «Mesas de desarrollo cargadas: 6» («Mesa 1» a «Mesa 6», posiciones 1 a 6, `name_key` en minúsculas, 6 cambios `alta`). Segunda: «Ya hay mesas: no se cargaron las de desarrollo». |
| Mutaciones | 15 mutantes en la copia desechable, con su línea base en verde (ver la tabla siguiente) | Ver la tabla. |
| S-4 | Búsqueda de `console`, `logger` y `log(` en los archivos nuevos del dominio y de Prisma | El PR 1 no registra nada. |
| R-6 | Diff de los tickets de `done/` | Solo cambian la fila «Mesas» de REQ-F-049, REQ-F-056 y REQ-F-057, la frase «Lo siguiente en E2…» de REQ-F-056 y la «Nota» de REQ-F-057. Ningún estado cambia. `prompt.md`, `.github/hooks/` y `PRODUCT.md` siguen sin tocar. |

Mutantes (U = `tabs.test.ts` y `tables.test.ts`; I = `prisma-tabs.test.ts`; T = pruebas de T1 y T2: `sales.test.ts`, `cash.test.ts`, `admin-sales-api`, `admin-cash-api`, `prisma-sales` y `prisma-cash`; QD y QM = sondas de dominio y de MySQL):

| Mutante | Permanentes | Sondas | Nota |
| --- | --- | --- | --- |
| M-1 apertura sin `FOR UPDATE` en la mesa | I **vive** | QM muere (2 fallos) | La sonda contó **80 interbloqueos en P-1/P-2** que el reintento del store absorbe; con el código real, 0. Ver OBS-1. |
| M-2 sin `FOR UPDATE` en la cuenta | I muere | QM muere | 10 interbloqueos en P-5. |
| M-3 sin volver a buscar la clave tras el candado (I-5) | I muere | QM muere | |
| M-4a folio antes de `placeSale` | T **vive** | — | Ver OBS-3: hueco previo de las pruebas de T1, no de este PR. |
| M-4b `planOn` sin bloquear existencias | T **vive** | — | Ver OBS-3. |
| M-4c DT-7 omitido | T muere (2) | — | |
| M-5 precio del menú al cobrar | U muere | QD muere | |
| M-6 el cierre exige todos los comensales cobrados | U muere (3) | QD muere | |
| M-7 `tableNameKey` sin minúsculas | U muere | QD muere | |
| M-8 tope de 51 mesas | U muere | QD muere | |
| M-9 motivo opcional al quitar | U muere | QD muere | |
| M-10 comensal cobrado editable | U muere (I vive) | QD muere | |
| M-11 cancelar sin liberar las mesas | U muere | QD muere (2) | |
| M-12 memoria sin unicidad de `tab_diner_id` | U vive | QD vive | Defensa en profundidad: antes ya responde `DinerChargedError`; en MySQL lo protege el UNIQUE. Informativo. |

### Criterios de aceptación

| Criterio | Resultado | Evidencia |
| --- | --- | --- |
| CA-58-1 (dominio) | PASS | `tables.test.ts`, L-1 (mayúsculas, espacios, NBSP, NFC frente a NFD, 20 y 21 caracteres, emoji), L-2 (la 51 se rechaza al darla de alta y al reactivarla), L-3, L-4, L-5, P-6 (altas simultáneas con el mismo nombre y en el paso de 49 a 50) y M-7/M-8. |
| CA-58-2 | PASS | Suite completa en verde y pruebas de T1 y T2 sin modificar (R-1, R-2). Diferencial main vs rama idéntico (R-3). M-4c muere. |
| CA-58-3 | PASS | `tabs.test.ts`, P-1 (20 × 5 aperturas: una cuenta, el resto `TableOccupiedError`, sin huérfanas), P-2 (apertura triple con la misma clave: 1 + 2 `replayed`), 0 interbloqueos, y M-1 y M-3 muertos por las sondas. |
| CA-58-4 | PASS | `tabs.test.ts` ($120 folio 1, $90 + $9 folio 2, cierre con el Comensal 3 vacío), R-5 en MySQL y M-6. |
| CA-58-5 | PASS | R-5: el Kardex no cambia al agregar, mover ni quitar (documentos y movimientos iguales antes y después), un documento por cobro con enlace, la receta cambiada entre agregar y cobrar se aplica (costo de 6 molotes = 100 g de masa × 6), y una unidad sin enlace no deja documento. |
| CA-58-6 | PASS | `tabs.test.ts` y F-5 (dos líneas de la misma unidad a $25 y $30 se cobran cada una con su precio; sin precio y «no disponible» se cobran igual). M-5 muere. |
| CA-58-7 (dominio) | PASS | F-6: con la caja cerrada se abre la cuenta y se agregan líneas; el cobro da `CashSessionClosedError` sin escribir nada (sin documento ni movimiento, y la versión del comensal no cambia). |
| CA-58-8 | PASS | P-3: 20 carreras con ganador en los dos lados (10/10); la línea nunca queda cobrada dos veces ni sin comensal (`sale_line` = líneas activas, total = 20 × 2 × $25). Además, `prisma-tabs`, `tabs.test.ts` y M-2. |
| CA-58-9 | PASS | `tabs.test.ts` y L-6 a L-8 (31 líneas en un envío, al agregar y al mover; motivo vacío, de 400 y de 401; cantidades 0, 1,5, 100, −1 y texto), F-7, F-10 (comensal cobrado bloqueado) y M-9/M-10. |
| CA-58-10 (dominio) | PASS | `tabs.test.ts` y F-8 (con consumo, el motivo es obligatorio; libera también las mesas juntadas; no toca el inventario). M-11 muere. |
| CA-58-11 | PASS | `tabs.test.ts` y F-9 (I-3: «mover» con dos mesas vigentes libera las dos; mesa inactiva, acción inválida y versión vieja se rechazan). |
| CA-58-14 | PASS | `tabs.test.ts` y F-10 (anular deja la cuenta abierta y al comensal `cobrado` con su venta; volver a cobrarlo da `DinerChargedError`; `Sale.tab` se conserva). |
| CA-58-17 | PASS | G-1, G-2 y G-3; F-6/F-10 (el cobro ignora `soldAt` y `lateNote`: `lateNote` null y la fecha de hoy). |
| CA-58-12, 13, 15 y 16 | No aplica a este PR | PR 2 y PR 3. |

### Defectos encontrados

Ninguno en el producto. Observaciones (no bloquean):

- **OBS-1 (MINOR, calidad de prueba).** La prueba permanente de CA-58-3 (`prisma-tabs.test.ts`) no detecta la falta de `FOR UPDATE` en la mesa (M-1). El resultado sigue siendo correcto porque el store reintenta tras el interbloqueo: la sonda midió 80 interbloqueos en 20 repeticiones, frente a 0 con el código real. Si en hora pico se agotaran los reintentos, el resultado sería un 503. Recomendación opcional: que la prueba compruebe también que no hubo conflictos de transacción.
- **OBS-2 (MINOR, calidad de prueba).** Las carreras de `prisma-tabs.test.ts` (cobro frente a movimiento, cobro frente a Z) lanzan las operaciones sin escalonar. Sin escalonar, la sonda vio ganar siempre al mismo lado (movimiento 20/20, Z 80/80), así que la rama «gana el cobro» casi no se ejercita y la aserción `saleCount = filas` se cumple también con 0 ventas. Lo cubrieron las sondas con escalonado (P-3 y P-4).
- **OBS-3 (informativo, previo a este PR).** El orden de candados de la venta directa (folio al final; existencias bloqueadas en `planOn`) no lo protege ninguna prueba de T1 y T2: M-4a y M-4b viven. Las pruebas son las mismas que en `main`. El código de la rama conserva el orden (revisado) y el diferencial es idéntico.
- **OBS-4 (TRIVIAL).** `tableNameKey` recorta a 24 puntos de código después de pasar a minúsculas. Un carácter que se expande al hacerlo (p. ej. «İ») podría, en teoría, hacer chocar dos nombres de 20 caracteres. No afecta a nombres reales.
- **OBS-5 (informativo para el PR 2).** El historial de una mesa sale del más reciente al más antiguo, igual que el de los enlaces.

### Regresión

Suite completa en verde, sin pruebas modificadas. Diferencial de la venta directa idéntico entre `main` y la rama. Paridad memoria ↔ MySQL. La `api` de la rama arranca sobre una base vacía migrada. El lint de inmutabilidad funciona.

### Responsive

No aplica: el PR 1 no tiene pantallas.

### Accesibilidad

No aplica: el PR 1 no tiene pantallas.

### UX/UI

No aplica: el PR 1 no tiene pantallas.

### Performance

0 interbloqueos y 0 esperas agotadas en P-1 a P-6. `prisma-tabs.test.ts` tarda unos 5,9 s. La medición de R-58-4 con pantallas sigue en el PR 3.

### SEO

No aplica.

### Privacidad (S-1 a S-4)

- Los mensajes de los errores nuevos no llevan costos, SQL, claves de envío, ids de usuario, lo esperado de la caja ni texto de Prisma (S-1).
- `Tab`, `TabChargePreview` y `TabChargeResult` no traen nada de la caja salvo la asignación de la venta (S-2).
- **Pendiente para el PR 2 (S-3):** el dominio devuelve en `Tab` `cancelReason`, `idempotencyKey`, `requestHash` y las líneas quitadas con `removeReason` y `removedByName`, y en `TabChargeResult.sale`, los costos. La API tendrá que filtrarlos para el Cajero (DT-58-8, PT-58-8).
- Sin logs nuevos (S-4).

### Pendientes de revisión manual

- **QA-A-7, parcialmente bloqueada por el entorno.** Leer `information_schema.INNODB_METRICS` exige el privilegio PROCESS. El usuario de pruebas no lo tiene y la clasificación automática denegó usar root del contenedor. Los interbloqueos se midieron en el cliente: cada transacción que Prisma rechaza con 1213/P2034 o 1205 se cuenta antes del reintento del store. Esa medición es equivalente para estas pruebas y quedó demostrada con M-1 (80) y M-2 (10). No se cambió ninguna variable global del servidor: `lock_deadlocks` sigue en su estado original.
- Ningún criterio del PR 1 depende de una revisión visual.

### Limpieza

- **Sondas:** se borraron `qa-req-f-058-pr1-dominio.test.ts`, `qa-req-f-058-pr1-mysql.test.ts`, `qa-req-f-058-pr1-diff.test.ts` y `tests/support/qa-req-f-058-pr1-support.ts`.
- **Worktrees:** se borraron los dos (`main` y la copia de mutaciones) con sus `node_modules`; `git worktree list` muestra solo el principal.
- **Bases:** se borraron `restaurante_test_qa058_mig` y `restaurante_test_qa058_seed`. `SHOW DATABASES LIKE 'restaurante_test%'` ya no devuelve ninguna (las de las ejecuciones de Vitest se borraron solas).
- **Servidores:** las `api` de `main` (PID 89357) y de la rama se detuvieron por su PID; los puertos 3191, 3192 y 3004 quedaron libres.
- **Procesos:** no queda ningún proceso de Vitest, servidor ni semilla.
- **Archivos:** las huellas `shasum` de los 27 archivos de producción y de las pruebas permanentes son las mismas antes y después del QA. `git status` es igual al inicial.
- **Fuera de este QA:** en el MySQL de pruebas, el usuario admin tiene un permiso antiguo sobre `restaurante_test_rollback_req052` (no es una base existente). No es de este QA y no se tocó. Las carpetas `stitch-caja` y `stitch-mesas` del scratchpad tampoco son de este QA.

### Calidad de las pruebas permanentes nuevas

- `tables.test.ts` (2), `tabs.test.ts` (11) y `prisma-tabs.test.ts` (4) son funcionales: protegen comportamiento con nombres de dominio, no reproducen la implementación, no duplican pruebas de T1 y T2, y la concurrencia está en MySQL y el resto en memoria. Usan `makeDatabase`, no tienen esperas fijas, `retry` ni tiempos subidos, y quedan dentro del límite de duración.
- Matan 11 de los 15 mutantes. Los vivos: M-1 (OBS-1), M-4a/M-4b (OBS-3, previo) y M-12 (redundante por diseño).
- Ninguna sobra. No hace falta añadir pruebas permanentes; OBS-1 y OBS-2 son mejoras opcionales.

### Resultado final

QA_APPROVED

### Seguimientos del PR 1 (decisión del usuario)

El usuario decidió no aplicar OBS-1 ni OBS-2 en el PR 1 («No, commit y PR tal cual (Recomendado)»). Quedan como seguimiento, sin cambiar las pruebas:

- **OBS-1:** que la prueba de CA-58-3 compruebe también que no hubo conflictos de transacción, para detectar la falta de `FOR UPDATE` en la mesa.
- **OBS-2:** escalonar las carreras de `prisma-tabs.test.ts`, para ejercitar también la rama «gana el cobro».

OBS-3 (previa a este PR), OBS-4 (trivial) y OBS-5 (para el PR 2) quedan anotadas en el QA Report.

## Seguimiento de la épica

El business-analyst solo escribe en `backlog/`, así que no modificó estos tickets de `done/`. Igual que en T2, senior-fullstack aplica este cambio mínimo dentro del PR 1, sin tocar sus estados:

- **REQ-F-049**, fila E2 de la hoja de ruta y orden: Mesas = REQ-F-058 (`APPROVED`), entre T2 (REQ-F-057, `DONE`) y T3.
- **REQ-F-056**, tabla de la sección «Épica»: la fila «Mesas» pasa a REQ-F-058 (`APPROVED`).
- **REQ-F-057**, tabla de la sección «Épica» y sección «Nota: REQ-F-058»: la fila «Mesas» pasa a REQ-F-058 (`APPROVED`), con un enlace a este ticket.

## Trazabilidad

| Objetivo | Requisito | Decisión | Historia | Criterios | Diseño/UI | Action Plan |
| --- | --- | --- | --- | --- | --- | --- |
| Mesas configurables del local | RF-58-1 | D-58-1, 2, 13, 15; PC-58-1, 2 | HU-58-4 | CA-58-1 | Admin | PR 1 y PR 2 |
| Para llevar intacto | RF-58-2 | D-58-3, 15; PC-58-6 | HU-58-5 | CA-58-2 | Sin cambios | PR 3 (regresión) |
| Cuenta abierta | RF-58-3, 5, 6, 7 | D-58-5, 7, 9, 10, 11, 14; PC-58-3, 7 | HU-58-1 | CA-58-3, 6, 8 a 11 | Stitch | PR 1 y PR 3 |
| Cobro por comensal | RF-58-4, 8, 9 | D-58-4, 6, 7; PC-58-4, 5 | HU-58-2 | CA-58-4, 5, 7, 14 | Stitch (cobro de T2) | PR 1 y PR 3 |
| Tablero y cuentas olvidadas | RF-58-10, 11 | D-58-8 | HU-58-3 | CA-58-12, 13 | Stitch | PR 2 y PR 3 |
| Permisos e interfaz | RF-58-12, 13 | D-58-11, 12 | Todas | CA-58-15, 16, 17 | Stitch y admin | PR 2 y PR 3 |

## Historial de cambios

### Commit y Pull Request del PR 1 (2026-12-10)

senior-fullstack (T4): commit `18aa149` y PR [#233](https://github.com/orvigas/negocio/pull/233) hacia `main`, abierto como borrador y marcado como listo después de registrarlo aquí. OBS-1 y OBS-2 quedan como seguimiento (el usuario respondió «No, commit y PR tal cual (Recomendado)»). Estado: READY_FOR_MERGE — PR 1, sujeto al CI completo del PR.

### QA del PR 1, ronda 1 (2026-12-10)

senior-qa (Q2): ejecutó el plan aprobado con las autorizaciones QA-A-1 a QA-A-7. Todos los criterios del PR 1 están en PASS: suite completa en verde, diferencial de la venta directa idéntico entre `main` y la rama, 0 interbloqueos en 20 repeticiones por escenario, migración aditiva y vuelta atrás comprobadas, y 11 de 15 mutantes muertos por las pruebas permanentes. Sin defectos de producto; con las observaciones OBS-1 a OBS-5. QA-A-7 quedó parcialmente bloqueada (sin el privilegio PROCESS), y se sustituyó por una medición en el cliente. Limpieza completa. Estado: QA_APPROVED.

### QA Action Plan del PR 1 (2026-12-10)

senior-qa (Q1): con la implementación del PR 1 y las decisiones I-1 a I-5 aprobadas por el usuario, redactó el «QA Action Plan — PR 1» (funcionales, límites, concurrencia en MySQL con medición de interbloqueos, diferencial de la venta directa main vs rama, migración y vuelta atrás, privacidad, mutaciones y evaluación de las pruebas nuevas) y pide las autorizaciones QA-A-1 a QA-A-7. No ejecutó pruebas. Estado: NEEDS_QA_PLAN_APPROVAL.

### Implementación del PR 1 (2026-12-10)

senior-fullstack (T2): el usuario aprobó el Technical Action Plan («Aprobar plan e implementar (Recomendado)»). El ticket pasó a `in-progress/`. El PR 1 (migración `ventas_mesas`, escritor común `writeSaleIn`, mesas, cuentas, cobro por comensal, stores, semilla, pruebas y nota de despliegue) está implementado en `feature/REQ-F-058-mesas-cuentas-dominio` sin commit. Typecheck, lint y `npm test` terminan en 0. Estado: NEEDS_IMPLEMENTATION_APPROVAL.

### Revisión técnica (2026-12-10)

senior-fullstack (T1): revisión técnica y Technical Action Plan contra `main` (`dfd3b74`). Incluye RT-58-1 a RT-58-7, DT-58-1 a DT-58-9, la partición en tres PR y las decisiones PT-58-1 a PT-58-12, con una recomendación cada una. No se implementó nada. Estado: NEEDS_TECHNICAL_PLAN_APPROVAL.

### Versión 1 (aprobada el 2026-12-10)

- Descripción inicial.
- Incorpora las decisiones del usuario D-58-1 a D-58-15, que responden a P-58-1 a P-58-10.
- Incorpora los pendientes PC-58-1 a PC-58-7, que el usuario confirmó con «Aceptar los siete (Recomendado)».
- El usuario aprobó la versión el 2026-12-10: «Aprobar v1 tal cual (Recomendado)».
