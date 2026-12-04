# REQ-F-055 — Seguimientos menores del inventario tras la épica

## Estado

DONE. Pull Request #222 mergeado en `main` (merge commit `43a4c30`, 2026-12-04). Quedan abiertas OBS-1 a OBS-3 y la revisión manual del usuario (ver «Observaciones abiertas»).

## Aprobación del Technical Action Plan

- Decisión textual del usuario (2026-12-04): "Aprobar el plan".
- Con la aprobación, el usuario acepta expresamente dos cosas:
  - el efecto lateral de R-3: si una petición trae errores de formato e ids válidos y la base está caída, la respuesta es 503 en vez de 422;
  - la interpretación de CA-5 en la captura: el error del artículo inactivado va al resumen como texto, sin enlace, y el enlace con foco solo existe en la revisión.
- DT-5 (emparejar la captura por `itemId`) queda incluido.

## Aprobación

Aprobado por el usuario (versión 1, fecha 2026-12-04): "Apruebo con las recomendadas".

## Decisiones del usuario

| Id | Pregunta | Decisión |
| --- | --- | --- |
| D-1 | Precios sin artículo cuando fallan las opciones de los filtros | A: se queda como hoy (API no disponible, 503). No hay datos que mostrar y el caso es raro. |
| D-2 | R-3 (todos los errores de los filtros en una sola respuesta) | A: se incluye. |
| D-3 | OBS-6 (DT-T5-5 dice `MAX(seq)` y el código usa `MAX(id)`) | A: fuera de alcance, anotado. El resultado es equivalente, el comentario del código ya lo explica y no se modifica un ticket en `done/`. |
| D-4 | R-6 (foco del botón nativo del calendario) | A: se incluye con RG-1. Si no se puede sin sustituir el control, senior-fullstack devuelve `NEEDS_TECHNICAL_CLARIFICATION`. |

## Objetivo

Corregir los defectos y observaciones pendientes de T4 (REQ-F-052) y T5 (REQ-F-053) que afectan a quien usa el admin de inventario: totales que ocultan líneas sin costo, filtros que se pierden en silencio, errores que se informan por partes, un enlace de error sin destino y un foco no visible. No añade funcionalidad.

## Alcance

| # | Origen | Qué se corrige | Usuario afectado |
| --- | --- | --- | --- |
| R-1 | DEF-004 (REQ-F-053, PR 2) | Aviso «N líneas sin costo» en la fila «Total (valor)» de Consumo | Administrador y gerente |
| R-2 | OBS-1 (REQ-F-053, PR 1) | Aviso y conservación del filtro cuando no se cargan las listas de los filtros | Administrador y gerente |
| R-3 | OBS-2 (REQ-F-053, PR 1) | Todos los errores de los filtros de reportes en una sola respuesta | Administrador y gerente |
| R-4 | DEF-001 (REQ-F-052, PR 3) | Enlace del resumen de errores con destino y mensaje que dice cómo seguir, para el artículo inactivado en un conteo | Administrador y gerente (los conteos) |
| R-5 | OBS-1 (REQ-F-052, PR 3) | Mensaje correcto cuando `lines` no es una lista | Cliente de la API (no se ve en el admin) |
| R-6 | OBS-4 y OBS-34 (REQ-F-053) | Foco visible en el botón nativo del calendario de los campos de fecha | Usuarios de teclado del admin |

## Fuera de alcance

- **OBS-3** (REQ-F-053; `businessDayStart` en zonas con cambio de horario a medianoche): no afecta a `America/Mexico_City`. Se anota y se corrige solo si cambia `BUSINESS_TIMEZONE`.
- **OBS-7** (plan del rango del Kardex) y **OBS-33** (índice `(entity, at)` en `inventory_change`), de REQ-F-053: hoy no tienen impacto. Se vigilan con datos reales.
- **OBS-6** (REQ-F-053): anotada (D-3).
- **OBS-1 del PR 2 de REQ-F-052** (total de la reversión de un lote hecha con la API anterior): ya documentada en `restaurante/docs/despliegue.md` §6.
- Precios sin artículo cuando fallan las opciones: se mantiene como hoy (D-1).
- Quitar desde la interfaz la línea de un artículo inactivado en un conteo: es funcionalidad nueva. La salida sigue siendo reactivar el artículo o cancelar el conteo.
- Sustituir el selector de fecha nativo por uno propio.
- Revisión manual del usuario (VoiceOver, OBS-5 y OBS-31) y E2 Ventas.

## Requisitos

- **R-1.** En el reporte de Consumo, cada celda de la fila «Total (valor)» sigue estas reglas:
  - si su total tiene un importe y `noCostLines > 0`, muestra el importe y el aviso «N líneas sin costo», con el mismo texto y formato que las filas;
  - si no hay ninguna línea con costo, sigue mostrando «Sin costo», como hoy;
  - el importe no cambia.
- **R-2.** En los reportes con filtros de lista (Artículo, Categoría, Usuario y Proveedor), si fallan las listas de opciones pero los datos sí llegan:
  - a) la página muestra los datos y un aviso en texto que dice que no se pudieron cargar las listas de los filtros;
  - b) cada filtro que estaba aplicado sigue seleccionado, con una etiqueta genérica (p. ej. «Artículo elegido»), al estilo de «Categoría elegida», de modo que si se reenvía el formulario se conserva el filtro;
  - c) un filtro que no estaba aplicado se queda en «Todos»;
  - d) Precios sin artículo se mantiene como hoy (D-1).
- **R-3.** Si un filtro tiene un error de formato (fechas, tipo o página) y otro una referencia inexistente (artículo, categoría, usuario, documento o proveedor), la primera respuesta 422 informa ambos, cada uno en su campo.
  - El campo con formato inválido muestra solo su error de formato.
  - Se mantiene CA-12 de REQ-F-053: 422, error en su campo y sin datos.
- **R-4.** Al aplicar o guardar un conteo con un artículo que se inactivó después de capturarlo:
  - a) el enlace del resumen de errores lleva el foco al control junto al que se muestra el error de esa línea, tanto en la revisión como en la captura;
  - b) el mensaje indica cómo seguir: reactivar el artículo o cancelar el conteo.
- **R-5.** Si la API recibe `lines` con un valor que no es una lista, responde 422 con un mensaje que describe el error de tipo (que las líneas deben enviarse como una lista), no el del límite de 500.
- **R-6.** En todos los campos de fecha del admin de inventario, cuando el foco está en el botón nativo del calendario, se ve un indicador de foco con el mismo estilo que el resto de los controles (2 px, `rgb(234,179,8)`). Se aplica RG-1 (D-4).

## Reglas de negocio

- RN-T5-5 (REQ-F-053): las líneas sin costo se cuentan y se muestran aparte; un valor sin ninguna línea con costo se muestra «Sin costo», nunca 0.
- Cocina/Producción no ve costos en ninguna respuesta.
- Un filtro inválido da 422, con el error en su campo y sin datos (CA-12 de REQ-F-053).

## Criterios de aceptación

- **CA-1 (R-1).**
  - Dado noviembre con una merma con costo y otra sin costo de un insumo clave, al abrir Consumo del 01/11 al 30/11 la celda de merma del pie muestra su importe y «1 línea sin costo».
  - El total de la columna Total muestra el número de líneas sin costo que trae la API.
  - Una columna sin ninguna línea con costo sigue mostrando «Sin costo».
- **CA-2 (R-2).**
  - Con solo `GET …/reportes/opciones` fallando, Kardex filtrado por un artículo y Compras filtrado por un proveedor muestran sus datos y el aviso.
  - El valor filtrado aparece seleccionado.
  - Al pulsar «Filtrar» sin cambiar nada, la URL resultante conserva el mismo filtro.
- **CA-3 (R-2).** Con las opciones disponibles, el comportamiento es igual al actual: sin aviso y con los nombres reales.
- **CA-4 (R-3).** Una petición con `desde` inválida y `articulo` inexistente responde 422 con los dos errores, cada uno en su campo, en la API y en el admin.
- **CA-5 (R-4).**
  - Ocurre al capturar un artículo, inactivarlo y aplicar desde «Revisar».
  - Hay que comprobarlo en la revisión y en la captura.
  - El enlace del resumen apunta a un `id` que existe y lleva el foco a ese control.
  - El mensaje menciona reactivar el artículo o cancelar el conteo.
  - En ese estado no queda ningún enlace del resumen sin destino.
- **CA-6 (R-5).** `lines: 'x'` da 422 con el mensaje de tipo, y `lines` con más de 500 elementos sigue dando el mensaje del límite.
- **CA-7 (R-6).**
  - Al recorrer con Tab un campo de fecha en Chrome (Valorización, un reporte con rango y la compra), cada parada, incluido el botón del calendario, tiene un indicador de foco visible.
  - Se aplica RG-1.
- **CA-8 (regresión).**
  - Cocina sigue sin ver costos.
  - Las respuestas de los reportes sin errores no cambian.
  - `typecheck`, `lint` y `npm test` en verde.

## Casos límite

- R-1: una columna con todas sus líneas sin costo sigue mostrando «Sin costo», sin el número.
- R-1: la columna Diferencias, que tiene signo, sigue la misma regla.
- R-2: un filtro aplicado con un id con formato válido pero que ya no existe. La API lo rechaza con su 422; el aviso de las listas no lo enmascara.
- R-2: si fallan a la vez las listas y los datos, se aplica el comportamiento actual de API no disponible.
- R-3: la página inválida junto con una referencia inexistente da ambos errores.
- R-4: con varios artículos inactivados en el mismo conteo, cada enlace lleva a su línea.
- R-6: funciona con y sin JavaScript, en móvil y en escritorio.

## Dependencias

- Contratos de los reportes y de los conteos (`restaurante/packages/contracts`): no hacen falta campos nuevos. `noCostLines` ya existe en los totales de Consumo.
- El estilo de foco del admin ya está definido. Revisar `./_stich_source_/` solo para confirmar el indicador.

## Riesgos

- **RG-1 (R-6).** El botón del calendario es un control interno del navegador. Puede que no se pueda dar un foco visible sin sustituir el control. Si es así, senior-fullstack devuelve `NEEDS_TECHNICAL_CLARIFICATION`: sustituir el selector está fuera de alcance (D-4).
- **RG-2 (R-3).** Juntar las validaciones exige comprobar la existencia solo de los campos con formato válido. Puede añadir consultas a la respuesta de error, aunque es despreciable.

## Action Plan

### Objetivo

Cerrar los seguimientos R-1 a R-6 sin cambiar ningún otro comportamiento.

### Alcance

Reportes del inventario (Consumo, filtros y validación), conteos físicos (el error del artículo inactivado y el tipo de `lines`) y el foco de los campos de fecha del admin.

### Fuera de alcance

OBS-3, OBS-6, OBS-7 y OBS-33; la reversión de lotes anteriores; Precios sin artículo sin opciones; quitar líneas desde la interfaz; un selector de fecha propio; la revisión manual y E2.

### Cambios requeridos

1. Pie de Consumo con el aviso de líneas sin costo (R-1).
2. Aviso y conservación de los filtros aplicados cuando fallan las opciones (R-2).
3. Validación de los filtros de reportes que informa a la vez los errores de formato y de existencia (R-3).
4. Ancla y mensaje del artículo inactivado en la revisión y la captura del conteo (R-4).
5. Mensaje de tipo para `lines` (R-5).
6. Indicador de foco del botón del calendario (R-6).

### Reglas de negocio

RN-T5-5, Cocina sin costos, y 422 con el error en su campo y sin datos.

### UX/UI

- Avisos en texto, no solo con color.
- Foco visible.
- Mobile-first.
- Sin JavaScript nuevo salvo que sea imprescindible.

### Integraciones

Ninguna externa.

### Casos límite

Los de la sección «Casos límite».

### Criterios de aceptación

CA-1 a CA-8.

### Dependencias

Las de la sección «Dependencias».

### Riesgos

RG-1 y RG-2.

### Orden recomendado

R-1, R-5 y R-4 (los más acotados), después R-2 y R-3 (los reportes) y al final R-6 (por RG-1). Un solo PR hacia `main`.

### Resultado esperado

- Ningún total ni filtro oculta información en silencio.
- Los errores se informan de una vez y llevan a su campo.
- El teclado ve siempre dónde está el foco.
- Pruebas permanentes, según `.claude/rules/testing.md`:
  - DEF-004: ampliar la aserción existente de «Sal sin costo» al pie de Consumo en `restaurante/inventory-manager/tests/integration/inventory-reports.test.ts`;
  - R-2 a R-5: solo si ninguna prueba existente los cubre, en el archivo existente más barato.

## Revisión técnica

Revisión del 2026-12-04 (senior-fullstack, T1). Código explorado con CodeGraph. NotebookLM no se consultó: sus herramientas MCP no estaban disponibles en esta sesión.

### Resultado

El requisito es viable sin cambiar contratos, esquema ni dependencias. RG-1 queda resuelto: el foco del botón del calendario se puede marcar solo con CSS (DT-7), sin sustituir el control. RG-2 tiene un coste despreciable (DT-3). Durante la revisión apareció un defecto previo en la captura del conteo que afecta a R-4 (DT-5). Se incluye en el plan porque, sin corregirlo, R-4 no se cumple en la captura. Al aprobar el plan se acepta también cómo se interpreta CA-5 en la captura (DT-5).

### Decisiones técnicas

- **DT-1 (R-1). Pie de Consumo.**
  - Hoy, el pie de `consumptionReport` (`inventory-manager/src/views/inventory-reports.ts`) usa `costCell(value.value)`: muestra el importe o «Sin costo», pero nunca el aviso de líneas sin costo. Las filas sí lo muestran (`amount`).
  - Cambio: un helper común para el aviso «1 línea sin costo» / «N líneas sin costo», que usan las filas y el pie. El pie muestra el importe y el aviso cuando `value !== null && noCostLines > 0`; con `value === null`, solo «Sin costo», como hoy.
  - La API ya envía `noCostLines` en `totals.*` (`amountDto`), y el valor `null` solo cuando todas las líneas son sin costo (`costMoney`). La columna Diferencias sigue la misma regla. No cambian la API ni los contratos.
- **DT-2 (R-2). Listas de los filtros sin opciones.**
  - El controlador ya pasa `options: null` a la vista cuando falla `GET …/reportes/opciones`. Hoy cada `select` se queda solo con «Todos», el valor aplicado no aparece seleccionado y al reenviar el formulario se pierde. El cambio es solo de la vista.
  - Con `options === null` y un valor aplicado con formato de id (`/^[1-9]\d{0,9}$/`, el mismo criterio que `fallbackCategories` de `controllers/inventory.ts`), cada lista añade una opción seleccionada con ese valor y una etiqueta genérica: «Artículo elegido», «Categoría elegida», «Usuario elegido» o «Proveedor elegido». Un valor sin formato de id no se conserva, como hoy con las opciones disponibles, y la API ya lo rechaza en su campo.
  - Aviso `tone: 'warning'` (rol `status`: no roba el foco), en texto, en Kardex, Compras, Precios con artículo, Mermas y Consumo. Se muestra con 200 y con 422: si hay un 422, el aviso de error de los filtros sigue saliendo y el de las listas no lo tapa. Texto propuesto: título «No se pudieron cargar las listas de los filtros.», y el párrafo «Los filtros aplicados se conservan. Para elegir otros, vuelve a cargar la página más tarde.».
  - Valorización y Escandallos no tienen filtros de lista: sin aviso, como hoy (solo pierden el `max` de la fecha). Precios sin artículo sigue con 503 (D-1). Si fallan a la vez las listas y los datos, se mantiene `apiFailure` (503).
- **DT-3 (R-3). Errores de formato y de existencia juntos** (`packages/core/inventory/report-repository.ts`).
  - En `kardex`, `purchases`, `waste` y `consumption` se quita el primer `fail(errors)`. `readOptionalId` ya devuelve `null` cuando el formato es inválido, así que solo se comprueba la existencia de los ids con formato válido. Un campo con formato inválido muestra solo su error de formato.
  - Si hay errores de formato y no queda ningún id que comprobar, se falla sin abrir la lectura. No hay consulta extra, y con la base caída sigue respondiendo 422.
  - Si queda alguno, se hacen las mismas búsquedas que hoy en el camino correcto y en la misma lectura (`Promise.all`: artículo, categoría, autores y documento, o proveedor y artículo), y después se aplica `fail` con todos los errores. Sin errores en total, la consulta de datos no cambia (CA-8).
  - **RG-2:** como mucho 4 lecturas puntuales, más `documentAuthors` si se filtra por usuario. Solo ocurren en las respuestas que ya son de error y que tienen ids válidos. El coste es despreciable.
  - Efecto lateral aceptado: si una petición tiene errores de formato y además ids válidos, con la base caída responde 503 en vez de 422.
  - `priceHistory`: el artículo va en la ruta (`reportes/precios/:id`), pero en el admin es el filtro «Artículo». Si hay errores de fecha, también se comprueba el artículo y, si no existe o no lleva existencias, se añade `itemId` («El artículo no existe o no lleva existencias.»). La API responde 422 con `desde`/`hasta` y `articulo`; el campo se renombra con `FILTER_FIELDS`, que ya existe. Si solo falta el artículo, sigue el 404 de hoy. El controlador del admin ya convierte el 422 en errores por campo. Valorización y escandallos no tienen referencias: no cambian.
- **DT-4 (R-4, revisión y captura). Enlace del resumen y mensaje.**
  - Hoy el error `lines.N.item` se pinta junto al «Motivo» (revisión) o junto a «Contado» (captura). Pero el resumen enlaza a `#f-lines-N-item`, que no existe.
  - `errorSummary` (`inventory-manager/src/views/index.ts`) acepta en cada campo un `target` opcional, que es el campo al que apunta el enlace (por defecto, el propio). El cambio es compatible con los usos actuales.
  - `summaryOf` (`views/inventory-counts.ts`) apunta `lines.N.item` a `lines.N.reason` en la revisión y a `lines.N.quantity` en la captura.
  - Si en la misma línea hay error del artículo y del motivo (o de la cantidad), el control muestra los dos mensajes, primero el del artículo. Hoy el segundo se pierde.
  - Mensaje en core: una constante para el artículo inactivo de un conteo, «El artículo se inactivó: reactívalo para contarlo o cancela el conteo.». Se usa en `applyCount` (`kardex-repository.ts`, cuando el problema es la inactividad) y en `capture` (`count-repository.ts`). Los demás mensajes de `stockItemProblem` no cambian: los documentos los siguen usando.
  - Con varios artículos inactivados, cada enlace lleva a su línea, porque el índice `N` es el de cada uno.
- **DT-5 (R-4, captura). Hallazgo: la captura se vuelve a pintar por posición.**
  - Al repetir la captura tras un 422, el controlador vuelve a pedir la hoja, y la hoja ya no incluye el artículo inactivado (`scopeItems` solo cuenta los activos). La vista empareja lo escrito (`values[slot]`) y los errores (`lines.slot.*`) por posición. Por eso, a partir del artículo que falta, cada cantidad escrita y cada error se pintan en el artículo siguiente.
  - Si el usuario vuelve a guardar, se guardarían cantidades en artículos que no son los suyos. Es un defecto previo, no lo introduce este ticket. Sin corregirlo, R-4 no se cumple en la captura.
  - Cambio, solo en la vista `inventoryCountCapture`: lo escrito y los errores se emparejan por `itemId` (cada fila enviada lleva su `lines.N.itemId`) y no por posición.
  - El error de un artículo que ya no está en la hoja va al resumen como texto, sin enlace: «Un artículo que ya no está en esta página: <mensaje>». La hoja no lo incluye y no hay control al que llevar el foco. Mostrarlo para quitarlo sería funcionalidad nueva (fuera de alcance).
  - **Interpretación de CA-5 en la captura:** se cumple que no queda ningún enlace sin destino y que el mensaje dice cómo seguir. El enlace con foco solo aplica cuando el control existe: en la revisión siempre existe, y en la captura existe para el resto de los errores de la línea.
- **DT-6 (R-5). `lines` que no es una lista** (`applyCount`, `kardex-repository.ts`).
  - Se separa la condición: si no es un array, «Las líneas deben enviarse como una lista.»; si pasa de 500, el mensaje actual. `lines` ausente o `null` se sigue aceptando, como hoy.
  - La captura (`readCaptureLines`) no se toca. Su mensaje para un valor que no es una lista («No hay ninguna cantidad que guardar.») no forma parte de OBS-1.
- **DT-7 (R-6). Foco del botón del calendario: viable sin sustituir el control.**
  - Prueba hecha el 2026-12-04 con Chrome 158 sin interfaz y CDP, recorriendo un `input type=date` con Tab:
    - En la cuarta parada (el botón), el `input` no cumple `:focus` ni `:focus-visible`, pero sí `:focus-within`.
    - `::-webkit-calendar-picker-indicator:focus` y `:focus-visible` no se aplican: Chrome no admite esas pseudoclases sobre el pseudoelemento.
    - `input[type="date"]:focus-within:not(:focus)::-webkit-calendar-picker-indicator { outline: 2px solid var(--color-maiz); outline-offset: 2px; }` dibuja el contorno de 2 px `rgb(234,179,8)` alrededor del botón, solo en esa parada. Lo confirman las capturas, con y sin valor.
    - En las paradas de día, mes y año sigue el `:focus-visible` del `input`, sin cambios.
  - Cambio: esa regla en `@layer base` de `inventory-manager/src/styles/main.css`, junto al `:focus-visible` existente, con `border-radius` de 2 px. Es solo CSS: funciona sin JavaScript y en todos los campos de fecha del admin (reportes, compra y demás documentos), porque la hoja es global.
  - `_stich_source_/` no define este control. Se usa el estilo de foco del admin, ya validado (P-4).
  - Alcance del navegador: CA-7 habla de Chrome. Firefox ignora el pseudoelemento `-webkit-` y la regla no tiene efecto allí. En móvil no hay recorrido con Tab. Al pulsar el icono con el ratón, el contorno también se ve mientras el botón tiene el foco, igual que en los campos de texto.
  - Las capturas y los scripts de la prueba se borraron y no quedó ningún proceso de Chrome.

### Impacto por paquete y archivo

| Paquete / app | Archivo | R | Cambio |
| --- | --- | --- | --- |
| `inventory-manager` | `src/views/inventory-reports.ts` | R-1, R-2 | Aviso de líneas sin costo en el pie de Consumo; opción «… elegido/a» y aviso cuando faltan las opciones |
| `inventory-manager` | `src/views/index.ts` | R-4 | `errorSummary`: `target` opcional por campo |
| `inventory-manager` | `src/views/inventory-counts.ts` | R-4 | `summaryOf` con destino; dos mensajes en el control; captura emparejada por `itemId` (DT-5) |
| `inventory-manager` | `src/styles/main.css` | R-6 | Regla de foco del botón del calendario |
| `packages/core` | `inventory/report-repository.ts` | R-3 | Validación de formato y existencia en una sola respuesta; `priceHistory` con errores de fecha |
| `packages/core` | `inventory/kardex-repository.ts` | R-4, R-5 | Mensaje del artículo inactivado en `applyCount`; mensaje de tipo de `lines` |
| `packages/core` | `inventory/count-repository.ts` | R-4 | Mensaje del artículo inactivado en `capture` |
| docs | `restaurante/docs/arquitectura.md` | R-2, R-3, R-5 | 422 con todos los errores de los filtros; 422 de precios con fechas y artículo; `lines` como lista; aviso de las listas |

Sin cambios en `api` (rutas), `packages/contracts`, `packages/db`, `packages/web`, `landing-pages`, el esquema ni las dependencias. Cocina no usa los reportes (403) ni los conteos, así que sus respuestas no cambian.

### Riesgos técnicos

- **RT-1 (DT-3).** Mover el primer `fail` podría llevar a consultar datos con un rango inválido. Mitigación: la consulta de datos queda siempre detrás del `fail` final, y la prueba de CA-12 se amplía.
- **RT-2 (DT-5).** El emparejamiento por `itemId` cambia cómo se vuelve a pintar la captura. Mitigación: una prueba de la captura en la que la hoja pierde un artículo entre el envío y la respuesta.
- **RT-3 (DT-7).** Es un selector propio de WebKit y Blink, y una versión futura de Chrome podría cambiar el árbol interno del control. Mitigación: es solo CSS y, si deja de aplicarse, se vuelve al estado actual sin romper nada. QA lo comprueba con CDP en la versión instalada.
- **RT-4 (DT-2).** Una etiqueta genérica no dice qué artículo está filtrado. Se acepta: es el estilo de «Categoría elegida» que pide R-2 b, y el aviso explica la causa.

## Technical Action Plan

### Objetivo técnico

Cerrar R-1 a R-6 con cambios acotados en la vista de reportes y de conteos del admin, la validación de filtros de los reportes y de los conteos en `core`, y una regla de CSS. Sin cambiar contratos, esquema ni dependencias, en un solo PR hacia `main`.

### Archivos o componentes afectados

Los de la tabla «Impacto por paquete y archivo», más las pruebas de la sección Testing.

### Frontend

- R-1, DT-1: pie de Consumo con el aviso de líneas sin costo.
- R-2, DT-2: opción «… elegido/a» y aviso `warning` cuando `options === null`.
- R-4, DT-4 y DT-5: enlaces del resumen con destino, dos mensajes en el control y captura emparejada por `itemId`.
- R-6, DT-7: regla de foco en `main.css`.
- Sin JavaScript nuevo. Los avisos van en texto.

### Backend

- R-3, DT-3: `report-repository.ts`.
- R-4, DT-4: mensaje del artículo inactivado en `kardex-repository.ts` (`applyCount`) y en `count-repository.ts` (`capture`).
- R-5, DT-6: `applyCount`.
- La API no cambia de código: los mensajes y los campos llegan con el mapeo actual.

### Validaciones

- Filtros de los reportes: todos los errores de formato y de existencia de los ids con formato válido, en una sola respuesta 422.
- `lines` de `aplicar`: debe ser una lista, con un máximo de 500.

### Manejo de errores

- Igual que hoy: 422 `VALIDATION_FAILED` con `fields`, 404 de precios cuando solo falta el artículo y 503 con la API caída.
- Los logs no cambian. Siguen sin incluir filtros, nombres ni cantidades.

### Testing

Pruebas permanentes (`.claude/rules/testing.md`: solo funcionales, en archivos existentes):

1. **R-1 (DEF-004)** — `inventory-manager/tests/integration/inventory-reports.test.ts`, en el `it` de consumo: se amplía la aserción de «Sal sin costo» al pie.
   - `totals.waste` con `noCostLines: 1` y valor: el pie muestra el importe y «1 línea sin costo».
   - Una columna de totales con `value: null`: «Sin costo», sin número.
2. **R-2** — mismo archivo, un `it` nuevo: ninguna prueba cubre el fallo de las opciones con datos.
   - Kardex con `articulo` y Compras con `proveedor`, con solo las opciones fallando: 200, datos, aviso y el valor seleccionado.
   - El formulario reenviado conserva el filtro.
   - Soporte: un indicador `optionsUnavailable` en `inventory-manager/tests/support/api-double-reports.ts`, para que `GET /reportes/opciones` responda 503.
   - CA-3 ya lo cubren las pruebas actuales (con opciones, los nombres reales).
3. **R-3** — `api/tests/unit/inventory-reports.test.ts`, se amplía el `it` de CA-12 existente:
   - `kardex({ from: '2026-02-30', itemId: '999' })` da `from` e `itemId`;
   - `purchases({ page: '0', supplierId: '999' })` da `page` y `supplierId`;
   - `priceHistory(999, { from: 'x' })` da 422 con `from` e `itemId`, y `priceHistory(999)` sigue dando `ItemNotFoundError`.
4. **R-4 core** — `api/tests/unit/inventory-counts.test.ts`, en el `it` existente de DT-T4-3:
   - la aserción de la captura con un artículo inactivo comprueba también que el mensaje dice cómo seguir;
   - se añade el caso de aplicar después de inactivar un artículo capturado: `lines.0.item` con ese mensaje. Hoy ninguna prueba cubre la aplicación.
5. **R-4 admin** — `inventory-manager/tests/integration/inventory-counts.test.ts`, un `it` nuevo:
   - revisión con un 422 `lines.0.item` del doble: el `href` del enlace del resumen apunta a un `id` que existe, el de «Motivo»;
   - captura en la que la hoja pierde un artículo (DT-5): las cantidades escritas siguen en su artículo y el error va como texto, sin enlace roto.
   - Si el doble no permite forzar esos casos, se añade la opción mínima en su soporte.
6. **R-5** — `api/tests/unit/inventory-counts.test.ts`, en el `it` de CA-15: `lines: 'x'` da el mensaje de tipo y 501 líneas dan el del límite.
7. **R-6:** sin prueba permanente, porque es visual. QA lo comprueba con CDP en Chrome (CA-7).

Validación: `npm run build:css`, `npm run typecheck`, `npm test` (con `npm run db:up`), `npm run lint` y `git diff`. Al terminar se limpian las bases `restaurante_test*`, los procesos y los temporales.

### Seguridad

- No se relajan CSP ni las cabeceras, y no se añade JavaScript.
- El valor aplicado en la opción «… elegido/a» solo se acepta si tiene formato de id, y la plantilla lo escapa con `{{ }}`.
- Los mensajes no exponen detalles internos.

### Performance

- R-3 añade consultas solo en respuestas de error con ids válidos (DT-3).
- R-6 es CSS de una regla.
- Sin efecto en el camino correcto.

### Riesgos técnicos

RT-1 a RT-4 (sección «Revisión técnica»).

### Orden de implementación

1. R-1.
2. R-5 y el mensaje de R-4 en core.
3. R-4 en la vista, y DT-5.
4. R-3.
5. R-2.
6. R-6.
7. Documentación.
8. Pruebas y validación completa.

### Criterios de finalización

- CA-1 a CA-8 comprobados.
- Las pruebas de la sección Testing están en verde.
- `typecheck` y `lint` terminan con 0.
- `build:css` está regenerado.
- `restaurante/docs/arquitectura.md` está actualizado.
- `git diff` sin cambios ajenos.
- La limpieza está comprobada.

## Implementation Result

### Rama

`feature/REQ-F-055-seguimientos-inventario`, creada desde `main` actualizado (`5b4b149`). Sin commits.

### Cambios realizados

- **R-1 (DT-1):** en `inventory-reports.ts`, los helpers `noCostNote` y `totalCell`. La fila «Total (valor)» de Consumo muestra el importe y «N líneas sin costo». Con `value === null`, solo «Sin costo». Las filas usan el mismo helper.
- **R-2 (DT-2):**
  - `chosen` añade «Artículo elegido», «Categoría elegida», «Usuario elegido» o «Proveedor elegido» cuando `options === null`, solo para ids con formato válido. Nuevo `authorSelect`.
  - `optionsNotice` es un aviso `warning` (rol `status`). Sale en Kardex, Compras, Precios, Mermas y Consumo, con 200 y con 422. `listPage` recibe avisos extra.
  - El controlador no cambia.
- **R-3 (DT-3):** en `report-repository.ts`, el primer `fail` solo se aplica cuando no queda ningún id válido que comprobar. En `kardex`, `purchases`, `waste` y `consumption`, los errores de existencia se suman a los de formato. En `priceHistory`, con errores de fecha, el artículo que falta va en `itemId` (422); si solo falta el artículo, sigue el 404.
- **R-4 (DT-4):**
  - `COUNT_INACTIVE_ITEM` en `kardex-schema.ts`: «El artículo se inactivó: reactívalo para contarlo o cancela el conteo.». Se usa en `applyCount` y en `capture`.
  - `errorSummary` (`views/index.ts`) acepta un `target` por campo.
  - `summaryOf` apunta `lines.N.item` a `lines.N.reason` en la revisión y a `lines.N.quantity` en la captura.
  - `lineError` muestra en el control el mensaje del artículo y el propio.
- **DT-5:** `captureByItem` vuelve a pintar la captura emparejando lo escrito y los errores por `itemId`. El error de un artículo que ya no está en la hoja va al resumen como texto: «Un artículo que ya no está en esta página: …».
- **R-5 (DT-6):** en `applyCount`, si `lines` no es una lista, el mensaje es «Las líneas deben enviarse como una lista.». Si pasa de 500, sigue el mensaje del tope.
- **R-6 (DT-7):** la regla `input[type="date"]:focus-within:not(:focus)::-webkit-calendar-picker-indicator` (2 px `--color-maiz`, separación de 2 px) en `@layer base` de `inventory-manager/src/styles/main.css`.
- **Documentación:** en `restaurante/docs/arquitectura.md`, el 422 con todos los errores de los filtros, el 422 o 404 de precios, `lines` como lista, el artículo inactivado del conteo y el aviso de las listas.

### Criterios de aceptación

- **CA-1:** cumple. El pie muestra el importe y «1 línea sin costo». Una columna sin ninguna línea con costo muestra «Sin costo», sin número. Lo cubre `inventory-reports.test.ts` (consumo) del admin.
- **CA-2:** cumple. Con solo las opciones fallando, Kardex con artículo y Compras con proveedor dan 200, con los datos, el aviso y el valor seleccionado. Al reenviar el formulario se conserva el filtro, comprobado con la query que llega a la API. Prueba nueva en `inventory-reports.test.ts`.
- **CA-3:** cumple. Con opciones, las pruebas existentes siguen en verde, con los nombres reales y sin aviso. Sin opciones, un filtro no aplicado se queda en «Todos».
- **CA-4:** cumple.
  - API: `mermas?motivo=robo&usuario=abc&categoria=999` da 422 con `categoria`, `motivo` y `usuario`, en `admin-inventory-kardex-api.test.ts`. Antes de este cambio no incluía `categoria`.
  - Core: Kardex, Compras, Mermas, Consumo y Precios, en `api/tests/unit/inventory-reports.test.ts`.
  - Admin: muestra cada error de `fields` en su campo, con el mismo mecanismo de CA-12.
- **CA-5:** cumple, con la interpretación aprobada.
  - Revisión: el enlace apunta a `#f-lines-0-reason`, que existe, con el mensaje que dice cómo seguir.
  - Captura: lo escrito sigue en su artículo y el error del inactivado va como texto.
  - Ningún enlace queda sin destino: se comprueba cada `href`.
  - Prueba nueva en `inventory-counts.test.ts` del admin. El mensaje de core se comprueba en `api/tests/unit/inventory-counts.test.ts`.
- **CA-6:** cumple. `lines: 'x'` da el mensaje de tipo y 501 líneas dan el del tope (`api/tests/unit/inventory-counts.test.ts`).
- **CA-7:** cumple en lo que se puede comprobar aquí.
  - La regla está en el CSS compilado (`inventory-manager/public/css/main.css`).
  - Es la misma regla que se comprobó en T1 con Chrome 158 y CDP: contorno de 2 px `rgb(234,179,8)` solo en la parada del botón.
  - Falta comprobarla en las pantallas reales: lo hace QA.
- **CA-8:** cumple.
  - Cocina no tiene acceso a los reportes ni a los conteos, y sus pruebas siguen en verde.
  - Las respuestas sin errores no cambian.
  - `typecheck`, `lint` y `npm test` en verde.

### Validaciones ejecutadas

- `npm run build:css`: código 0.
- `npm run typecheck`: código 0.
- `npm run lint`: código 0 (967 archivos revisados, sin datos privados; ESLint sin avisos).
- `npm test`: código 0.
  - api: 59 archivos, 1314 pruebas.
  - landing-pages: 66 archivos, 925 pruebas.
  - inventory-manager: 22 archivos, 337 pruebas.
- La primera ejecución completa falló en `admin-inventory-kardex-api.test.ts`: esperaba solo `motivo` y `usuario`, el comportamiento anterior a R-3. Se actualizó la aserción porque el comportamiento cambió.
- `git diff` revisado: sin cambios ajenos al ticket.

### Archivos afectados

- `restaurante/inventory-manager/src/views/inventory-reports.ts`, `restaurante/inventory-manager/src/views/inventory-counts.ts`, `restaurante/inventory-manager/src/views/index.ts` y `restaurante/inventory-manager/src/styles/main.css`.
- `restaurante/packages/core/inventory/report-repository.ts`, `restaurante/packages/core/inventory/kardex-repository.ts`, `restaurante/packages/core/inventory/count-repository.ts` y `restaurante/packages/core/inventory/kardex-schema.ts`.
- `restaurante/docs/arquitectura.md`.
- Pruebas: `restaurante/api/tests/unit/inventory-reports.test.ts`, `restaurante/api/tests/unit/inventory-counts.test.ts`, `restaurante/api/tests/integration/admin-inventory-kardex-api.test.ts`, `restaurante/inventory-manager/tests/integration/inventory-reports.test.ts` y `restaurante/inventory-manager/tests/integration/inventory-counts.test.ts`.
- Soporte de pruebas:
  - `restaurante/inventory-manager/tests/support/api-double-reports.ts`: nuevo `optionsUnavailable`;
  - `restaurante/inventory-manager/tests/support/api-double-counts.ts`: el artículo inactivo se rechaza en `lines.N.item`, como en core.

### Riesgos o pendientes

- CA-7: falta comprobarlo con CDP en las pantallas reales de Valorización, de un reporte con rango y de la compra. Se hace en QA.
- RT-3: la regla depende del árbol interno del control de fecha de Chrome.
- Efecto lateral aceptado por el usuario (R-3): si una petición trae errores de formato e ids válidos, o errores de fecha en Precios, y la base está caída, la respuesta es 503 en vez de 422.
- Limpieza comprobada: el MySQL local no tiene bases `restaurante_test*`, no queda ningún proceso de Vitest, no hay worktrees extra y se borraron los logs temporales. El MySQL local (`npm run db:up`) sigue levantado, como estaba.

## QA Action Plan

Plan del 2026-12-04, senior-qa (Q1). Sin ejecutar todavía.

- Base: rama `feature/REQ-F-055-seguimientos-inventario`, sin commit, sobre `main` `5b4b149`.
- Fuentes: el diff (16 archivos, +232/−42), el Implementation Result, la Revisión técnica y las reglas del proyecto.
- NotebookLM no expone herramientas en esta sesión, así que no se consultó.

### Objetivo

Comprobar con evidencia, en el entorno real (api y admin sobre MySQL), que R-1 a R-6 y DT-5 cumplen CA-1 a CA-8 con las dos interpretaciones aceptadas por el usuario:

- (a) con errores de formato, ids válidos y la base caída, la respuesta es 503;
- (b) en la captura, el error del artículo inactivado va al resumen como texto sin enlace.

También hay que comprobar que nada cambia fuera de eso: reportes sin errores, Cocina, conteos y documentos.

### Requisito bajo prueba

- R-1 a R-6 y DT-5 del ticket.
- RN-T5-5, «Sin costo» nunca 0.
- Cocina sin costos.
- CA-12 de REQ-F-053: 422 en su campo y sin datos.

### Criterios de aceptación → pruebas

| CA | Pruebas |
| --- | --- |
| CA-1 (R-1) | C-1, C-2 |
| CA-2 (R-2) | O-1, O-2, O-3 |
| CA-3 (R-2) | O-4 |
| CA-4 (R-3) | V-1 a V-6 |
| CA-5 (R-4) | K-1 a K-4 |
| DT-5 | K-5, K-6 |
| CA-6 (R-5) | L-1, L-2 |
| CA-7 (R-6) | F-1 a F-4 |
| CA-8 (regresión) | RG-1 a RG-6 |
| Accesibilidad de lo tocado | X-1 a X-3 |

### Riesgos identificados

- **QR-1 (RT-1). Datos con un filtro inválido.**
  - Al quitar el primer `fail`, una petición con un error de formato y un id válido llega a la lectura de existencia.
  - Si la consulta de datos quedara antes del `fail` final, habría datos parciales o un 500 (por ejemplo, un rango `null`).
  - Se prueba con todas las combinaciones de formato inválido más id válido, en los 5 reportes.
- **QR-2 (R-3, Precios).** Hay que distinguir 4 casos:
  - fecha inválida con artículo inexistente: 422 con las dos;
  - solo artículo inexistente: 404;
  - fecha inválida con artículo válido: 422 solo con la fecha;
  - artículo que no lleva existencias (no inventariable o padre) con fecha inválida: 422 con `articulo`.
- **QR-3 (R-2). La opción «… elegido/a».**
  - Solo debe aparecer con `options === null` y un id con formato válido, escapada (`{{ }}`).
  - Un valor como `articulo=<script>` o `articulo=1e3` no se conserva.
  - Con un 422 a la vez, el aviso de las listas no tapa el de error.
- **QR-4 (DT-5).** Volver a pintar la captura por `itemId` cambia una pantalla con escritura. Un error dejaría cantidades en el artículo equivocado, y se guardarían al reenviar. Es el riesgo de mayor impacto: se comprueba el reenvío completo, no solo el HTML.
- **QR-5 (R-6, RT-3).** Es un selector interno de Blink y depende de la versión de Chrome instalada. No debe afectar a otros controles (texto, `select`, botones, `checkbox`, número) ni a las paradas de día, mes y año, que siguen con su `:focus-visible`.
- **QR-6 (`errorSummary` compartido).** `target` es nuevo en una función que usan todas las pantallas del admin (productos, página, usuarios, bot, cotizador e inventario). Sin `target`, el HTML debe ser idéntico al de `main`.
- **QR-7 (mensaje de core).** `COUNT_INACTIVE_ITEM` solo debe salir en los conteos. Los documentos (compra, merma, ajuste…) con un artículo inactivo siguen con su mensaje de `stockItemProblem`.

### Pruebas funcionales

**Consumo (R-1)**

- **C-1 (CA-1).** Escenario real: un insumo clave con, en noviembre, una merma con costo y otra sin costo (artículo sin CPP ni referencia en esa fecha). Consumo del 01/11 al 30/11:
  - la celda de merma del pie muestra el importe y «1 línea sin costo»;
  - la columna Total muestra el `noCostLines` de la API;
  - el importe es igual a `totals.*.value` de la API.
- **C-2.**
  - Una columna con todas sus líneas sin costo muestra solo «Sin costo», sin número.
  - Diferencias (con signo, mediante un conteo con diferencia sin costo) sigue la misma regla.
  - «2 líneas» en plural.
  - Las filas siguen mostrando su aviso como en `main`.

**Opciones de los filtros (R-2)**

Para que solo fallen las opciones con los datos disponibles, el admin se apunta a un proxy de sonda en el scratchpad. El proxy reenvía todo a la `api` de la rama, salvo `GET …/reportes/opciones`, al que responde 503.

- **O-1 (CA-2).**
  - Kardex con `articulo=<id>` y Compras con `proveedor=<id>`: 200, con los datos, el aviso en texto (rol `status`) y la opción «Artículo elegido» o «Proveedor elegido» seleccionada.
  - Al enviar el formulario sin tocarlo (CDP, botón real «Filtrar»), la URL conserva el filtro.
- **O-2.** Lo mismo en Mermas (categoría, usuario), Consumo (categoría) y Precios con artículo.
  - Un filtro no aplicado queda en «Todos».
  - Valorización y Escandallos: sin aviso, como hoy.
  - Precios sin artículo: 503 (D-1).
- **O-3 (casos límite).**
  - Un id con formato válido que no existe: el 422 de la API se ve y el aviso de las listas no lo tapa.
  - Un valor sin formato de id (`abc`, `1e3`, `0`, `<script>`) no aparece como opción y no rompe el HTML.
  - Si fallan a la vez las opciones y los datos (`api` detenida tras iniciar sesión): 503, como hoy.
- **O-4 (CA-3).** Con las opciones disponibles, el HTML de las 7 pantallas de reportes con filtros es idéntico a `main` (sin CSRF ni `requestId`): sin aviso y con los nombres reales.

**Validación de los filtros (R-3)**

- **V-1 (CA-4).** API y admin: `desde` inválida con `articulo` inexistente da 422 con los dos campos, sin datos. En el admin, cada error se ve en su campo y en el resumen, y cada enlace apunta a un `id` que existe.
- **V-2 (matriz, API).** En Kardex, Compras, Mermas y Consumo, cada combinación de un error de formato (`desde`, `hasta`, rango mayor de 366 días o al revés, `tipo`, `pagina`, `motivo`) con una referencia inexistente:
  - Kardex: `articulo`, `categoria`, `usuario`, `documento`;
  - Compras: `proveedor`, `articulo`;
  - Mermas: `categoria`, `usuario`, `articulo`;
  - Consumo: `categoria`.

  En todos los casos: 422 con todos los campos, sin `entries`, `rows` ni `lines`, y sin 500.
- **V-3 (QR-1).** Error de formato con ids válidos y existentes: 422 solo con el de formato y sin datos. Un campo con formato inválido (`articulo=abc`) muestra solo su error de formato y no «no existe».
- **V-4 (QR-2, Precios).**
  - `precios/999999?desde=x`: 422 con `desde` y `articulo`.
  - `precios/999999`: 404.
  - `precios/<válido>?desde=x`: 422 solo con `desde`.
  - `precios/<no inventariable o padre>?desde=x`: 422 con `articulo`.
  - `precios/<no inventariable>` sin errores de fecha: 404, como hoy.
- **V-5 (aceptado, a).** Con la base detenida, error de formato con un id válido: 503 (aceptado). Error de formato sin ids: 422 sin tocar la base.

  La base no se puede detener, porque el contenedor es compartido. Por eso se hace contra una `api` de la rama apuntada a un puerto de MySQL cerrado. Se registra como se observa.
- **V-6.** Valorización y Escandallos no cambian: las mismas respuestas de error que `main`.

**Conteos (R-4, DT-5)**

- **K-1 (CA-5, revisión).** Conteo con 3 artículos capturados.
  - Se inactiva uno con la API en otra sesión y se aplica desde «Revisar».
  - El resumen enlaza a `#f-lines-N-reason`, que existe; con CDP, el clic lleva el foco a ese control.
  - El mensaje es «El artículo se inactivó: reactívalo para contarlo o cancela el conteo.».
  - Ningún `href` del resumen apunta a un `id` inexistente.
- **K-2 (varios inactivados).** Dos artículos inactivados en el mismo conteo: cada enlace lleva a su línea (su `N`) y el foco llega a cada uno.
- **K-3 (dos mensajes).** Una línea con error del artículo y del motivo a la vez: el control muestra los dos, primero el del artículo, con `aria-describedby` coherente.
- **K-4 (CA-5, captura).**
  - Se captura, se inactiva un artículo de la hoja y se guarda la captura.
  - El error va al resumen como texto: «Un artículo que ya no está en esta página: …», sin enlace.
  - Ningún enlace queda sin destino.
- **K-5 (DT-5, cantidades).** Hoja de 4 artículos con cantidades distintas (1, 2, 3, 4).
  - Se inactiva el segundo y se guarda la captura.
  - Al volver a pintarla, cada cantidad sigue en su artículo (`name` e `itemId` de cada fila).
  - Si se corrige y se reenvía, en la base cada `counted_quantity` cae en su artículo. Se comprueba con SQL.
- **K-6 (DT-5, otros errores).** El error de cantidad de otra línea (por ejemplo, un negativo) se pinta en su artículo y no en el siguiente.
- **K-7 (QR-7).** Un documento (compra y merma) con un artículo inactivo sigue dando el mensaje de `main` (comparación con `main`).

**Tipo de `lines` (R-5)**

- **L-1 (CA-6).** API de aplicar: con `lines` igual a `'x'`, `{}`, `1`, `true` y `"[]"` (texto), 422 «Las líneas deben enviarse como una lista.».
- **L-2.**
  - 501 líneas: el mensaje del tope.
  - 500 líneas: sin error de tope.
  - `lines` ausente o `null`: se acepta como hoy, igual que `main`.

**Foco del calendario (R-6)**

- **F-1 (CA-7, CDP).** Chrome con CDP a 1280 y 360 px, recorriendo con Tab el campo de fecha de Valorización, de Kardex (rango: `desde` y `hasta`) y de «Nueva compra».
  - En cada parada se mide el contorno del elemento con foco.
  - En la parada del botón se mide `getComputedStyle(input, '::-webkit-calendar-picker-indicator').outlineStyle/Width/Color`: `solid`, 2 px y `rgb(234, 179, 8)`.
  - Capturas de la parada del botón.
- **F-2.**
  - En las paradas de día, mes y año sigue el `:focus-visible` del `input`, sin doble contorno.
  - Sin foco, el botón no tiene contorno.
  - Con un valor y sin valor.
  - Sin JavaScript, igual.
- **F-3 (QR-5).** El estilo de foco de un campo de texto, un `select`, un botón, un enlace, un `checkbox` y un número no cambia frente a `main`: valores computados de `outline` con y sin foco.
- **F-4 (Chrome real).** Con Claude in Chrome, en el navegador del usuario: Tab sobre el campo de fecha de Valorización, de un reporte con rango y de la compra, con capturas de la parada del botón.

  Si la extensión no responde tras 2 o 3 intentos, F-1 (CDP sobre el Chrome instalado) es la evidencia, y la comprobación visual queda pendiente de revisión manual.

### Pruebas negativas y casos límite

- V-2 a V-5: varios errores a la vez, página inválida con referencia inexistente y base caída.
- O-3: ids sin formato válido y fallo simultáneo de opciones y datos.
- K-2 y K-3: varios artículos inactivados y dos mensajes en la misma línea.
- L-1 y L-2: `lines` de otros tipos.
- Permisos sin cambios:
  - Cocina y editor reciben 403 en los reportes;
  - en los conteos, 403 a Cocina y a editor;
  - sin sesión: 401 en la API y 303 en el admin.

### Pruebas de accesibilidad

- **X-1.** axe-core 4.10.2 por CDP a 360 y 1280 px en:
  - Consumo con el pie nuevo;
  - Kardex y Compras sin opciones (aviso y opción «… elegido/a»);
  - Kardex y Mermas con el 422 de varios errores;
  - Precios con 422;
  - la revisión y la captura del conteo con el artículo inactivado;
  - Valorización y «Nueva compra».
- **X-2.** Un `h1`, sin desbordamiento horizontal, aviso en texto con su rol (`status` o `alert`) y resumen de errores con enlaces válidos. El estado no depende solo del color.
- **X-3.** El recorrido con Tab de las pantallas tocadas tiene foco visible en cada parada (F-1 incluido).

### Pruebas UX/UI

- Los textos nuevos (aviso de las listas, «… elegido/a», mensaje del conteo y del artículo que ya no está en la página) son claros y coinciden con el ticket.
- El pie de Consumo usa el mismo formato que las filas.
- `_stich_source_/` no define estas pantallas: se usa el sistema visual del admin.

### Pruebas de performance

- Sin base de rendimiento: R-3 solo añade lecturas puntuales por clave en respuestas que ya son de error, R-6 es una regla de CSS y el camino correcto no cambia (RG-2 lo comprueba byte a byte).
- Se registra el tiempo de 5 peticiones de error de V-2 con ids válidos frente a `main`, en la base funcional, como evidencia.

### Pruebas de regresión

- **RG-1.** `npm run build:css`, `typecheck`, `lint` y `npm test` completos.
- **RG-2.** Las respuestas sin errores de la API de los reportes son idénticas byte a byte entre `main` (copia por `git archive`) y la rama, sobre la misma base:
  - Opciones, Kardex (rango, artículo y documento), Valorización (actual y al cierre), Compras, Precios, Mermas, Consumo y Escandallos (lista y detalle, hoy y a una fecha).
- **RG-3.** Cocina sin costos: las respuestas de Cocina son idénticas a `main` y no tienen campos de costo:
  - Existencias, recetas, Por reordenar, vista previa y alta de un lote, mermas y consumo interno.
  - Reportes y conteos siguen dando 403.
- **RG-4.** Conteos sin errores:
  - El flujo crear → capturar → revisar → aplicar y el de cancelar dan los mismos estados y movimientos que en `main`.
  - El HTML de la captura y de la revisión sin errores es idéntico a `main`.
  - `inventory:verify` sin diferencias al terminar.
- **RG-5 (QR-6).** Las pantallas con resumen de errores fuera de los conteos dan HTML idéntico a `main` con el mismo error:
  - un 422 de un producto, de un usuario y de una compra del inventario.
- **RG-6.** Los documentos con un artículo inactivo mantienen su mensaje (K-7). Las respuestas de error de Valorización y Escandallos son iguales a `main` (V-6).

### Pruebas automatizadas

- Existentes: toda la suite (RG-1), incluidas las pruebas permanentes del ticket.
- Sondas temporales en `scratchpad/q055/`, fuera del repositorio:
  - escenario y base de QA;
  - proxy de opciones;
  - matriz de V-2;
  - flujo de conteos con SQL;
  - comparación con `main`;
  - CDP, axe y foco.
- No se añade ninguna prueba al repositorio. Si una sonda encuentra un defecto sin cobertura, el QA Report propone la prueba funcional más barata para `senior-fullstack`.

### Pruebas en navegador

- CDP con el Chrome instalado sin interfaz (puerto 9301): axe, foco, teclado, sin JavaScript y capturas.
- Claude in Chrome: F-4 y una revisión visual corta de Consumo, del aviso de las listas y de la revisión del conteo. Se usa una pestaña propia que se cierra al terminar, en un servidor local `127.0.0.1` con los usuarios de prueba de la base de QA.

### Evidencia requerida

- Salidas de los comandos.
- Matriz de V-2 con el resultado esperado y el obtenido.
- Tabla de cantidades de K-5 (escrito, re-pintado y guardado en la base).
- `href` y destino de cada enlace del resumen.
- Valores computados del contorno y capturas de F-1 y F-4.
- axe por pantalla y ancho.
- Comparación con `main` (RG-2 a RG-5).

### Criterios de aprobación

- CA-1 a CA-8 pasan con evidencia, con las interpretaciones (a) y (b) aceptadas.
- DT-5 sin cantidades desplazadas.
- Sin defectos BLOCKER ni CRITICAL, y cada MAJOR con decisión del usuario.
- `npm test`, `typecheck`, `lint` y `build:css` en verde.
- RG-2 a RG-6 sin diferencias no explicadas.

### Entorno y limpieza

- Bases `restaurante_test_qa055_*`.
- Puertos: 3101–3110 (api, webhooks, admins de la rama y de `main`, proxy y `api` sin base) y 9301 para CDP.
- Al terminar, compruebo y declaro: bases, procesos y puertos, worktrees, scratchpad y pestañas.

### Autorizaciones que pido (las de REQ-F-053 no se heredan)

1. **Sondas, base de QA y axe-core.** Incluye:
   - sondas en `scratchpad/q055/` (proxy de opciones, matriz, flujo de conteos, CDP);
   - la base `restaurante_test_qa055_main` con la semilla de desarrollo y 4 usuarios QA;
   - `axe-core` 4.10.2 con `npm pack` en el scratchpad, sin tocar ningún `package.json`.

   Todo se borra al terminar. Sin esto, CA-2 y CA-5 solo tendrían la evidencia de los dobles de prueba y X-1 se haría sobre jsdom.
2. **Copia de `main`** con `git archive` en el scratchpad (sin Docker), para RG-2 a RG-5 y K-7 byte a byte. Sin ella, la regresión quedaría como revisión estática del diff.
3. **No pido base de rendimiento:**
   - R-3 solo añade hasta 4 lecturas por clave primaria, y solo en respuestas 422 con ids válidos;
   - el camino sin errores no cambia, y RG-2 lo demuestra byte a byte;
   - R-6 es CSS;
   - no hay consultas nuevas que dependan del volumen.

## QA Report

### Ronda 1 (2026-12-04, senior-qa)

- Plan aprobado por el usuario ("Aprobar el plan").
- Autorizaciones concedidas solo para este ticket: "Sondas, base QA y axe" y "Copia de main".
- Rama `feature/REQ-F-055-seguimientos-inventario`, sin commit, sobre `main` `5b4b149`.
- NotebookLM no expone herramientas en esta sesión, así que no se consultó.

#### Entorno

- MySQL 8.4 de pruebas (`restaurante-mysql-dev-1`, puerto 3307).
- Base `restaurante_test_qa055_main`:
  - semilla de desarrollo;
  - 4 usuarios QA (administrador, gerente, Cocina y editor de Molotes);
  - escenario: 2 insumos clave (Harina con CPP 10 y Chile sin costo), un no inventariable, 4 artículos «QA Conteo», un proveedor, compras, una merma con una línea con costo y otra sin costo, un consumo interno sin costo y un conteo aplicado con diferencias.
- Servidores:
  - rama: `api` en el 3101 (webhook 3105) y admin en el 3102;
  - `main` (copia por `git archive`, con su cliente Prisma y su CSS compilado): `api` en el 3103 (webhook 3106) y admin en el 3104;
  - proxy de sonda en el 3107: reenvía a la `api` de la rama y responde 503 solo a `GET …/reportes/opciones`;
  - admin «sin opciones» en el 3108, apuntado al proxy;
  - `api` de la rama en el 3109 (webhook 3110), con MySQL detrás de un proxy TCP en el 3399, para V-5.
- Chrome sin interfaz con CDP en el 9301, y axe-core 4.10.2 por `npm pack` (sha256 `9ea2d2d6917da998…`).
- Claude in Chrome en el navegador del usuario, en una pestaña propia, cerrada al terminar.

#### Pruebas ejecutadas

| Prueba | Acción | Resultado |
| --- | --- | --- |
| RG-1 | `build:css`, `typecheck`, `lint` y `npm test` | 0 en los cuatro. lint revisó 967 archivos sin datos privados ni avisos. Tests: api 59 archivos/1314, landing-pages 66/925, inventory-manager 22/337 |
| C-1, C-2 | Consumo del 01/11 al 04/12, rama frente a `main` | Ver CA-1 |
| O-1 a O-4 | Admin sin opciones (3108) y con opciones frente a `main` | Ver CA-2 y CA-3 |
| V-1 a V-6 | Matriz de 63 combinaciones de formato × referencia; ids válidos; Precios; base caída; Valorización y Escandallos | 63/63 OK. Ver CA-4 |
| K-1 a K-7 | Conteos reales en el navegador (CDP, botones reales), rama frente a `main`, con SQL | Ver CA-5 y DT-5 |
| L-1, L-2 | `aplicar` con `lines` de 9 formas, rama frente a `main` | Ver CA-6 |
| F-1 a F-4 | CDP: valores computados y capturas a 360 y 1280 px, con y sin JS; Claude in Chrome en Valorización, Kardex y «Nueva compra» | Ver CA-7 |
| RG-2 a RG-6 | Comparación con `main` | Ver Regresión |
| X-1 a X-3 | axe, estructura y teclado | Ver Accesibilidad |

#### Criterios de aceptación

- **CA-1 (R-1): PASS.**
  - API: `totals.waste` = `$10.00` con `noCostLines: 1`; `internalUse` = `null` (1); `differences` = `-5.00` (1); `total` = `10.00` (2).
  - Pie de la rama: «$0.00 | $10.00 • 1 línea sin costo | • Sin costo | — | $10.00 • 2 líneas sin costo | −$5.00 • 1 línea sin costo».
  - En `main`, el mismo pie salía sin ningún aviso.
  - Diferencias (con signo) sigue la regla, el plural es correcto y la columna sin ninguna línea con costo dice «Sin costo», sin número.
  - Las filas de la tabla son idénticas a `main`: el HTML de Consumo sin `<tfoot>` es igual byte a byte.
- **CA-2 (R-2): PASS.** Admin con `reportes/opciones` en 503 (proxy):
  - Kardex (`articulo`), Compras (`proveedor`), Mermas (`categoria` y `usuario`, o `articulo`), Consumo (`categoria`) y Precios con artículo dan 200 con los datos.
  - Aparece el aviso «No se pudieron cargar las listas de los filtros.» (rol `status`).
  - La opción «Artículo elegido», «Proveedor elegido», «Categoría elegida» o «Usuario elegido» queda seleccionada con su id.
  - Al pulsar «Filtrar» sin tocar nada (CDP, botón real), la URL conserva el filtro: `articulo=23`, `proveedor=4`, `categoria=8&usuario=1` y `articulo=23`.
  - Los filtros no aplicados quedan en «Todos» y la lista solo tiene esa opción.
  - Valorización y Escandallos: sin aviso. Precios sin artículo: 503 (D-1).
  - O-3:
    - un id con formato válido que no existe (`articulo=999999`, `proveedor=999999`) da 422 con el aviso de error (`alert`), y el de las listas (`status`) no lo tapa;
    - `abc`, `1e3`, `0` y `<script>alert(1)</script>` no se conservan como opción, la API los rechaza en su campo y el HTML los escapa (sin `<script>` inyectado).
- **CA-3 (R-2): PASS.** Con las opciones disponibles, 12 de 13 pantallas son idénticas a `main` byte a byte (sin CSRF ni `requestId`): índice, Kardex (sin filtros, con artículo y con 422), Valorización, Compras, Precios (con y sin artículo), Mermas, Escandallos, Existencias y «Nueva compra». La única distinta es Consumo, solo en el pie (R-1).
- **CA-4 (R-3): PASS.**
  - API: 63/63 combinaciones de un error de formato con una referencia inexistente dan 422 con los dos campos y sin datos. Cubren `desde`, `hasta`, rango mayor de 366 días o invertido, fecha futura, `pagina`, `tipo` y `motivo`, combinados con `articulo`, `categoria`, `usuario`, `documento` y `proveedor` en Kardex, Compras, Mermas y Consumo. `main` solo daba el de formato. Sin ningún 500.
  - V-3:
    - un error de formato con ids válidos y existentes da 422 solo con el de formato, sin datos (RT-1 mitigado);
    - un id con formato inválido (`articulo=abc`) da solo «Elige un artículo de la lista.», nunca «no existe».
  - V-4 (Precios):
    - `precios/999999?desde=x`: 422 con `desde` y `articulo`;
    - `precios/999999`: 404;
    - `precios/<válido>?desde=x`: 422 solo con `desde`;
    - un no inventariable o un padre con fecha inválida: 422 con `articulo`; sin errores de fecha: 404, como `main`;
    - el rango invertido con un artículo inexistente da ambos errores;
    - `precios/abc`: 404, como `main`.
  - Admin (V-1): `kardex?desde=x&articulo=999999` marca `f-desde` y `f-articulo`; Precios marca `f-articulo` y `f-desde`; Mermas marca `f-categoria`, `f-motivo` y `f-usuario`. `main` marcaba un campo menos. Sin enlaces rotos y sin filas de datos.
  - V-5 (aceptado, a):
    - Con la base caída, toda petición autenticada da 503 `DATABASE_UNAVAILABLE`, también la que solo tiene errores de formato: la sesión se valida contra la base antes de llegar al reporte.
    - La afirmación de DT-3 se comprobó en `core`, con un store que falla en cada lectura. Solo con errores de formato: `InventoryValidationError` y 0 lecturas. Con algún id válido: 1 lectura y error de base (→ 503). En `main`, siempre 0 lecturas.
  - V-6: los errores de Valorización y Escandallos son idénticos a `main`.
- **CA-5 (R-4): PASS, con la interpretación (b) aceptada.**
  - Revisión real en el navegador (K-1, K-2, K-3), con Frijol y Lenteja inactivados después de capturarlos:
    - el resumen enlaza a `#f-lines-1-reason` y `#f-lines-2-reason`, que existen;
    - el clic en cada enlace lleva el foco a ese `select`;
    - el mensaje es «El artículo se inactivó: reactívalo para contarlo o cancela el conteo.»;
    - en la línea de Frijol, sin motivo, el control muestra los dos mensajes, primero el del artículo, con `aria-describedby` hacia ese error.
    - En `main`, los enlaces apuntaban a `#f-lines-1-item` y `#f-lines-2-item`, que no existen, y se perdía el mensaje del artículo cuando faltaba el motivo.
  - Captura (K-4): un artículo que se inactiva entre abrir la hoja y guardarla da 422 con el texto «Un artículo que ya no está en esta página: El artículo se inactivó: reactívalo…», sin enlace. No queda ningún enlace sin destino y no se guarda nada (SQL sin cambios).
- **DT-5: PASS.**
  - K-5: hoja con Arroz 1.5, Frijol 2.5, Lenteja −3 y Maíz 4.5. Frijol se inactiva antes de guardar.
    - Rama: cada cantidad vuelve a pintarse en su artículo (Arroz 1.5, Lenteja −3 con su error, Maíz 4.5).
    - `main`: se desplazaban a la fila siguiente (Lenteja 2.5 y Maíz −3 con el error); un reenvío habría guardado cantidades en el artículo equivocado.
  - Tras corregir Lenteja a 3.5 y reenviar, la base guarda Arroz 1.500, Lenteja 3.500 y Maíz 4.500, cada una en su `item_id`. Frijol conserva su captura anterior, 2.000.
  - K-6: el error de cantidad se pinta en su artículo (Lenteja) y su enlace (`#f-lines-1-quantity`) existe.
  - K-7: compra, merma y ajuste con un artículo inactivo dan la misma respuesta 422 que `main`. `COUNT_INACTIVE_ITEM` no sale fuera de los conteos.
- **CA-6 (R-5): PASS.**
  - `lines` igual a `'x'`, `{}`, `1`, `true` o `"[]"` da 422 «Las líneas deben enviarse como una lista.». En `main` daba «Envía como máximo 500 líneas.».
  - 501 líneas siguen dando el mensaje del tope. 500 líneas, `null` y ausente se comportan igual que en `main`.
- **CA-7 (R-6): PASS.**
  - CDP en Valorización (con y sin valor), Kardex (`desde` y `hasta`) y «Nueva compra», a 1280 y 360 px y sin JavaScript: el recorrido con Tab tiene 4 paradas en el campo (día, mes, año y botón).
  - Capturas recortadas:
    - en las paradas de día, mes y año, el contorno amarillo de 2 px es el del `input`;
    - en la parada del botón, solo el botón tiene el contorno amarillo de 2 px con separación (`rama-boton.png`);
    - sin foco, el botón no tiene contorno.
  - En `main`, la parada del botón mostraba el anillo azul por defecto de Chrome, no el del admin.
  - En el Chrome real del usuario (Claude in Chrome, F-4), en Valorización, Kardex («Hasta») y «Nueva compra»: tras 3 Tab desde el campo, el botón del calendario muestra el contorno amarillo del admin.
  - F-3: el recorrido de 45 paradas en «Nueva compra», «Nuevo artículo», Kardex y «Nuevo usuario» (enlaces, botones, texto, contraseña, `select`, `textarea`, `checkbox` y fecha) tiene los mismos estilos de foco que `main`. Solo cambia la posición en la que el ciclo vuelve al `body`.
  - Nota de método: `getComputedStyle(input, '::-webkit-calendar-picker-indicator')` no refleja el estado `:focus-within`/`:not(:focus)` (da valores invertidos), así que la evidencia válida son las capturas.
- **CA-8 (regresión): PASS.** Ver Regresión.

#### Defectos encontrados

Ninguno.

#### Observaciones (no bloquean)

- **OBS-1 (captura, previa a este ticket).** Si en el mismo envío de la captura hay un error de formato en otra línea (por ejemplo, una cantidad negativa) y además un artículo que se inactivó, el 422 solo informa el error de formato.
  - `readCaptureLines` valida el formato antes de comprobar los artículos.
  - El artículo inactivado desaparece de la hoja sin explicación, y su cantidad escrita no se guarda.
  - Al corregir y reenviar, el resto se guarda bien y ese artículo conserva su captura anterior.
  - No hay pérdida ni desplazamiento de datos, y `main` hace lo mismo. Queda fuera de CA-5, que trata el artículo inactivado solo.
- **OBS-2 (cosmético).** Las celdas del pie de Consumo ya no llevan la clase `break-words`, porque usan el mismo bloque que las filas. No se desbordan a 360 px y coinciden con las filas.
- **OBS-3 (corrección de OBS-34 de REQ-F-053).** En `main`, el botón del calendario sí tenía un anillo: el azul por defecto de Chrome, con poco contraste sobre el fondo oscuro. La medición de entonces usaba `getComputedStyle`, que no es fiable para ese pseudoelemento. R-6 lo sustituye por el estilo del admin.

#### Regresión

- RG-1: en verde (ver arriba).
- RG-2: 19 de 19 respuestas sin errores de la `api` de reportes son idénticas byte a byte entre `main` y la rama:
  - Opciones; Kardex (sin filtros, rango, artículo, documento, y categoría con usuario y tipo); Valorización (actual y al 20/11); Compras (con y sin filtros); Precios; Mermas (con y sin filtros); Consumo (con y sin categoría); Escandallos (lista, intermedios, detalle de hoy y a una fecha).
- RG-3: Cocina.
  - 12 de 12 respuestas son idénticas a `main`: Existencias, recetas (dos listas y detalle), Por reordenar, documentos de merma y su detalle, y 403 en los reportes y en los conteos.
  - El recorrido de claves del JSON no encuentra ningún campo de costo (`avgCost`, `unitCost`, `value`, `amount`, `lineTotal`, `referenceCost`, `cost`, `lastCost`, `totalCost`; `total` solo como `page.total`).
- Permisos sin cambios: el editor recibe 403 `FORBIDDEN_ROLE` y sin sesión 401, en reportes (también con errores), conteos y precios.
- RG-4: conteos.
  - El HTML de la lista, el detalle, la captura, la revisión, cancelar y «Nuevo conteo», sin errores, es idéntico a `main`.
  - Rama: abrir → capturar → revisar → aplicar (botón real) redirige a `/inventario/documentos/13?ok=created`; el documento es `conteo` con un movimiento por artículo.
  - `main`, por la API: abrir, capturar y aplicar dan 201, 200 y 201, y sin diferencias cierra sin documento, igual que la regla documentada.
  - Cancelar un conteo da 200 en los dos.
  - `inventory:verify`: `inventory_verify_ok artículos=27 movimientos=23 documentos=13`.
- RG-5 (`errorSummary` compartido): el 422 de «Nuevo usuario», «Nueva compra», «Nueva merma» y «Nueva categoría» es idéntico a `main` byte a byte, y sus enlaces apuntan a campos que existen.
- RG-6: los documentos con un artículo inactivo dan respuestas idénticas a `main` (K-7). Valorización y Escandallos también (V-6).

#### Responsive

- A 360 y 1280 px no hay desbordamiento horizontal en 10 pantallas: Consumo, 3 reportes con 422, Valorización, «Nueva compra», el conteo, y Kardex y Compras sin opciones.
- Tampoco en la revisión ni en la captura del conteo con el 422 del artículo inactivado.

#### Accesibilidad

- axe-core 4.10.2: 0 violaciones en 24 combinaciones de pantalla y ancho, entre ellas la revisión y la captura del conteo con el 422.
- Un `h1` por pantalla, sin enlaces `#` rotos y sin errores en la consola.
- Los avisos usan rol `status` (listas) y `alert` (errores de los filtros), y el estado no depende del color: los avisos son texto.
- El foco va al control al pulsar cada enlace del resumen (K-1), y el recorrido con Tab tiene foco visible en todas las paradas (CA-7).

#### UX/UI

- Los textos coinciden con el ticket: el aviso de las listas, «… elegido/a», el mensaje del conteo y «Un artículo que ya no está en esta página: …».
- El pie de Consumo usa el mismo formato que las filas.
- `_stich_source_/` no define estas pantallas: se usa el sistema visual del admin.

#### Performance

Sin base de rendimiento, como se aprobó. Base funcional, 5 ejecuciones:

| Petición | Rama (ms) | `main` (ms) |
| --- | --- | --- |
| Error con 4 ids válidos (Kardex) | 6.7 | 3.3 |
| Error con 2 ids válidos (Compras) | 5.4 | 2.6 |
| Kardex sin errores | 10.3 | 12.5 |

- Las respuestas de error con ids válidos tardan unos 3 ms más, por las lecturas puntuales (RG-2 del ticket). El coste es despreciable.
- El camino sin errores no cambia.

#### SEO

No aplica: es un admin interno.

#### Pendientes de revisión manual

- Las de REQ-F-053: VoiceOver (OBS-31) y OBS-5 en Safari y Firefox.
- R-6 en Firefox no aplica: ignora el pseudoelemento (DT-7).

#### Limpieza

Se declara en el resultado devuelto a la sesión principal, después de comprobarla.

#### Resultado final

QA_APPROVED.

- CA-1 a CA-8 y DT-5 pasan con evidencia, con las interpretaciones (a) y (b) aceptadas.
- Sin defectos. Las observaciones OBS-1 a OBS-3 no bloquean.
- `build:css`, `typecheck`, `lint` y `npm test` en verde.
- RG-2 a RG-6 sin diferencias no explicadas.
- No se añadió ninguna prueba al repositorio ni se tocó código de producción.

## Observaciones abiertas

Ninguna se corrige en este ticket. Quedan abiertas:

- **OBS-1 (QA, ronda 1).** En la captura, si el mismo envío trae una cantidad mal escrita y un artículo que se inactivó, el 422 solo informa la cantidad. La validación de formato corre antes que la del artículo. Ya ocurría en `main`.
- **OBS-2 (QA, ronda 1, cosmético).** Las celdas del pie de Consumo ya no llevan `break-words`. No se desbordan a 360 px.
- **OBS-3 (QA, ronda 1).** Corrige cómo se midió OBS-34 de REQ-F-053. En `main` el botón del calendario tenía el anillo azul de Chrome, con poco contraste. R-6 lo sustituye por el estilo del admin.
- **Pendiente de revisión manual del usuario:** VoiceOver (OBS-31) y el formato dd/mm/aaaa en Safari y Firefox (OBS-5).

## Trazabilidad

| Requisito | Origen | Criterios |
| --- | --- | --- |
| R-1 | DEF-004, REQ-F-053 (QA PR 2, ronda 2) | CA-1, CA-8 |
| R-2 | OBS-1, REQ-F-053 (QA PR 1) | CA-2, CA-3 |
| R-3 | OBS-2, REQ-F-053 (QA PR 1) | CA-4 |
| R-4 | DEF-001, REQ-F-052 (QA PR 3) | CA-5 |
| R-5 | OBS-1, REQ-F-052 (QA PR 3) | CA-6 |
| R-6 | OBS-4 y OBS-34, REQ-F-053 | CA-7 |

## Historial de cambios

### Versión 1

Descripción inicial (2026-12-04). Agrupa los seguimientos abiertos de la épica de inventario que el usuario dejó para un ticket pequeño. Aprobada con las opciones recomendadas: D-1 A, D-2 A, D-3 A y D-4 A.

### Revisión técnica (T1)

2026-12-04, senior-fullstack.
- Se añadieron la revisión técnica (DT-1 a DT-7, RT-1 a RT-4) y el Technical Action Plan.
- RG-1 se resolvió: el foco del calendario se marca con CSS, comprobado en Chrome 158 con CDP.
- RG-2 se evaluó y su coste es despreciable.
- Hallazgo DT-5: la captura del conteo se vuelve a pintar por posición. Se incluye porque R-4 lo necesita.
- Estado: `NEEDS_TECHNICAL_PLAN_APPROVAL`.

### Implementación (T2)

2026-12-04, senior-fullstack.
- Plan aprobado por el usuario («Aprobar el plan»).
- Ticket movido a `in-progress/` y rama `feature/REQ-F-055-seguimientos-inventario` creada.
- Implementados R-1 a R-6 y DT-5. `build:css`, `typecheck`, `lint` y `npm test` en verde.
- Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.

### QA Action Plan (Q1)

2026-12-04, senior-qa.
- Implementación aprobada por el usuario («Aprobar e ir a QA»).
- QA Action Plan registrado:
  - pruebas C, O, V, K, L, F, X y RG;
  - riesgos QR-1 a QR-7, entre ellos los datos con un filtro inválido, la escritura de la captura (DT-5) y `errorSummary` compartido.
- Pide 2 autorizaciones: sondas, base de QA y axe; copia de `main`. No pide base de rendimiento, con justificación.
- Sin ejecutar pruebas. NotebookLM no expone herramientas en la sesión.
- Estado: `NEEDS_QA_PLAN_APPROVAL`.

### QA, ronda 1 (Q2)

2026-12-04, senior-qa.
- Plan aprobado («Aprobar el plan»), con las autorizaciones «Sondas, base QA y axe» y «Copia de main».
- Resultado: QA_APPROVED.
  - V-2: 63/63 combinaciones.
  - DT-5 comprobado con SQL; `main` desplazaba las cantidades.
  - R-6 comprobado con capturas por CDP y en el Chrome real.
  - Regresión frente a `main`: 19/19 respuestas de reportes y 12/12 de Cocina idénticas.
  - axe: 0 violaciones en 24 combinaciones.
- Sin defectos. OBS-1 (captura con error de formato y artículo inactivado, ya en `main`), OBS-2 (cosmético) y OBS-3 (corrige OBS-34 de REQ-F-053).
- Sin pruebas nuevas en el repositorio. NotebookLM no expone herramientas en la sesión.

### Commit y Pull Request (T4)

2026-12-04, senior-fullstack.
- Commit `5411bbf` en `feature/REQ-F-055-seguimientos-inventario`.
- Pull Request #222 hacia `main`, abierto como borrador; se marca como listo después de este registro.
- Quedan anotadas como abiertas OBS-1 a OBS-3 de QA, OBS-31 y OBS-5.
- Estado: `READY_FOR_MERGE`.

### Cierre (T5)

2026-12-04, senior-fullstack.
- El usuario confirmó el merge del PR #222 (https://github.com/orvigas/negocio/pull/222) en `main`, con el merge commit `43a4c30`.
- CI del PR listo (ejecución 47355660398): `calidad`, `docker`, `auditoria`, `pruebas (1/2)`, `pruebas (2/2)` y `verificacion` en `pass`.
- Rama `feature/REQ-F-055-seguimientos-inventario` borrada en local y en el remoto. No quedan worktrees.
- Ticket movido a `done/`.
- Siguen abiertas OBS-1, OBS-2 y OBS-3, y la revisión manual del usuario: VoiceOver (OBS-31) y el formato dd/mm/aaaa en Safari y Firefox (OBS-5).
- Estado: `DONE`.
