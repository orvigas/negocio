# REQ-F-053 — T5 de la épica de inventario: reportes de inventario (Kardex filtrable, valorización, compras y precios, mermas, consumo de insumos clave y escandallos) y cierre de E1

## Estado

READY_FOR_MERGE (PR 1 de 3, rama `feature/REQ-F-053-reportes-inventario`): Pull Request https://github.com/orvigas/negocio/pull/218 hacia `main`. Se abrió como borrador y se marca como listo cuando termine de subirse este commit; el resultado del CI se informa en el PR.

## Aprobación

Aprobado por el usuario (versión 1, fecha 2026-12-03), con cita textual: "Apruebo la versión 1".

Technical Action Plan aprobado por el usuario (2026-12-03), con cita textual: "Aprobar el plan".

## Decisiones del usuario

Preguntas de refinamiento (P-T5) con la respuesta textual del usuario:

| ID | Respuesta del usuario | Decisión |
| --- | --- | --- |
| PV-T5-1 | "A: antes de E2 (Recomendado)" | T5 se hace antes de E2 Ventas. Hoja de ruta v7: T1, T2, T3 → T4 → **T5** → E2. Ningún reporte requiere ventas. |
| PV-T5-2 | "B: mixta (Recomendado)" | Compras, mermas y consumo se filtran por la **fecha del hecho**; el Kardex filtrable y la valorización, por la **fecha de registro**. Cada reporte dice en su encabezado qué fecha usa. |
| PV-T5-3 | "A: "Insumo clave" por artículo (Recomendado)" | Atributo sí/no **"Insumo clave"** en el artículo (Insumo, Intermedio y Reventa; nunca un padre ni un Compuesto). Lo editan el administrador y el gerente en la ficha, y queda en el historial (RN-16). |
| PV-T5-4 | "A: columnas por tipo (Recomendado)" | El consumo va en columnas por tipo: producción, merma, consumo interno, diferencias por ajuste o conteo, y venta (futura). Total de consumo = producción + merma + consumo interno + venta. Las diferencias van aparte. Las devoluciones a proveedor no cuentan. Una reversión cuenta en su propio periodo, con signo contrario. |
| PV-T5-5 | "A: el vigente en esa fecha (Recomendado)" | El escandallo a una fecha usa el costo de referencia vigente en esa fecha, reconstruido con el historial de cambios del artículo. |
| PV-T5-6 | "A: basta Por reordenar (Recomendado)" | No hay reporte nuevo de stock crítico: "Por reordenar" (T4) lo cubre y se enlaza desde "Reportes". |
| PV-T5-7 | "A: ninguno (Recomendado)" | Cocina no ve ningún reporte. Solo el administrador y el gerente. |
| PV-T5-8 | "A: 3 PR verticales (Recomendado)" | Un solo ticket con 3 PR verticales hacia `main`. Sustituye para T5 los 2 PR por capas de DT-1. |
| PV-T5-9 | "A: mes en curso, máx. 366 días (Recomendado)" | Rango por defecto: el mes en curso. Máximo: 366 días. |
| PV-T5-10 | "A: solo OBS-32 (Recomendado)" | Ver el detalle debajo de esta tabla. |
| PV-T5-11 | "A: en el último PR de T5 (Recomendado)" | El PR 3 cierra la épica en la documentación: actualiza REQ-F-049 (hoja de ruta, estado y paso a `done/`). La rama `epic/inventario` ya no existe. |

Preguntas de la revisión técnica (P-T1), con la respuesta textual del usuario (2026-12-03):

| ID | Respuesta del usuario | Decisión |
| --- | --- | --- |
| P-T1-1 | "A: reescribir criterio (Recomendado)" | CA-13 se reescribe: el cuadre es contra los movimientos por fecha del hecho y contra el Kardex filtrable cuando ambas fechas coinciden. Sin selector de fecha nuevo en el Kardex filtrable. |
| P-T1-2 | "A: misma regla en todos (Recomendado)" | En todos los reportes cada fila se redondea una vez y los subtotales y totales son la suma de las filas redondeadas (DT-T3-8). CA-7 se lee con esa regla. |
| P-T1-3 | "A: categoría actual (Recomendado)" | La valorización al cierre de un día agrupa por la categoría y el tipo actuales del artículo, con una nota en el encabezado. |
| P-T1-4 | "A: autorizar una línea (Recomendado)" | Autorización expresa para editar `.claude/CLAUDE.md` §8 en el PR 3 con **una sola línea** sobre los reportes del inventario y la marca "Insumo clave". Nada más en ese archivo. |

Detalle de PV-T5-10:

- T5 absorbe OBS-32: las ayudas de fecha usan el formato dd/mm/aaaa, el que muestra el control.
- OBS-31 (datalist en un teléfono real) y la muestra con VoiceOver (Y3 de T2) pasan a una lista de revisión manual que hace el usuario. No bloquean.
- OBS-13 y OBS-17: T5 sigue el comportamiento actual y no cambia contratos ya mergeados.
- DEF-001 y OBS-1 del PR 3 de T4: fuera de T5. Quedan para un ticket pequeño aparte cuando el usuario lo pida.
- OBS-1 del PR 2 de T4: se resuelve con RN-T5-3.
- OBS-18, 25, 28, 29 y 33: siguen anotadas.

Se mantienen del marco (REQ-F-049) y de T3/T4:

- D-1: sin ventas.
- D-3: inventario compartido entre los dos negocios.
- PV-1: roles.
- PV-2: se permiten negativos.
- PV-8: sistema visual del admin, sin Stitch.
- PV-12: los PR van a `main`.
- PV-13: precisión.
- P-6: avisos solo en pantalla.
- P-7: tablas, sin gráficas.
- DT-7: los Intermedios se explotan hasta los insumos.
- DT-11: valorización a una fecha.
- DT-12: sin exportación.
- RN-T3-3: fecha del hecho de hoy o hasta 31 días atrás; el orden es el de registro.
- "Costo incompleto" y "Sin costo" nunca valen 0.

## Objetivo

Que el administrador y el gerente consulten, sin ventas registradas:

- qué entró y qué salió del inventario;
- cuánto vale, hoy y al cierre de un día;
- cómo varió el precio de compra;
- cuánto se pierde en mermas;
- cuánto se consume de los insumos clave;
- cuánto cuesta cada platillo por porción, hoy y en una fecha.

T5 cierra la épica E1.

## Contexto verificado en el repositorio

- **Existencias** (`listStock`): valor por artículo y totales (positivo, negativo y sin costo), con filtros de texto, categoría, tipo y estado. No tiene subtotales ni fecha.
- **Por reordenar** (`listReorder`): Crítico primero, ordenado por déficit.
- **Kardex:**
  - solo por artículo (`itemKardex`), paginado y sin filtros;
  - `listDocuments` filtra por tipo y proveedor, sin fechas.
- **Movimientos:** guardan `balance_after`, `avg_cost_after`, `recorded_at` y el autor. Los documentos guardan `occurred_on` y el motivo.
- **Costo teórico** (`recipe-cost.ts`): solo con la versión vigente y el CPP actual. Orden: no inventariable → referencia; receta vigente → receta; si no, CPP → referencia → sin costo.
- **Historial de cambios del artículo:** guarda `referenceCost` antes y después (`inventory-repository.ts`).

## Contradicciones resueltas

| Conflicto | Resolución |
| --- | --- |
| "Crítico" (estado de T4) frente a "insumo crítico" (marco v5) | PV-T5-3: la marca se llama "Insumo clave". |
| Fecha de registro frente a fecha del hecho; cuadre del periodo | PV-T5-2 y RN-T5-1. |
| Stock crítico en T5 frente a "Por reordenar" de T4 | PV-T5-6. |
| DT-1 (2 PR por capas) frente al tamaño de T5 | PV-T5-8. |
| Costo de referencia mutable en el escandallo histórico | PV-T5-5. |
| OBS-1 del PR 2 de T4: el total del documento no cuadra | RN-T5-3. |
| Hoja de ruta v6: "T5 se decide al refinarlo" | PV-T5-1: v7, T5 antes de E2. Se registra en REQ-F-049 con el PR 3. |

## Alcance

- La sección "Reportes" del inventario, para el administrador y el gerente.
- Seis reportes:
  1. Kardex filtrable.
  2. Valorización: actual con subtotales, y al cierre de un día.
  3. Compras y evolución de precios.
  4. Mermas.
  5. Consumo de insumos clave.
  6. Escandallos, actuales y a una fecha.
- La marca "Insumo clave" en el catálogo.
- OBS-32.
- La lista de revisión manual (OBS-31 y VoiceOver).
- El cierre de la épica en la documentación.

## Fuera de alcance

- Exportación CSV (DT-12) y gráficas (P-7).
- Un reporte propio de stock crítico (PV-T5-6).
- Acceso de Cocina o del editor (PV-T5-7).
- Ventas, descuento por venta, Food Cost, costo frente al precio de venta, ingeniería de menú e inventario teórico contra físico (E2 y E3).
- Notificaciones (P-6).
- Cambiar contratos o filtros ya mergeados de T1 a T4 (OBS-13 y OBS-17).
- DEF-001 y OBS-1 del PR 3 de T4, y OBS-18, 25, 28, 29 y 33.
- Editar o borrar documentos.

## Actores

- **Administrador y gerente:** todos los reportes y la marca "Insumo clave".
- **Cocina y editor:** sin acceso.

## Requisitos

- **RF-T5-1. Índice "Reportes".**
  - Aparece en la subnavegación del inventario solo para el administrador y el gerente.
  - Enlaza los seis reportes y "Por reordenar".
- **RF-T5-2. Kardex filtrable.**
  - Filtros: rango por fecha de registro, artículo, categoría, tipo de movimiento, usuario y número de documento.
  - Columnas: fecha y hora de registro, fecha del hecho, documento (enlazado), tipo, artículo, cantidad en la unidad base, saldo anterior y nuevo, costo unitario, importe y usuario.
  - Paginado, en orden de registro.
  - Con un solo artículo filtrado, muestra también el saldo al inicio y al final del periodo.
- **RF-T5-3. Valorización.**
  - **Actual:** subtotales por categoría y por tipo de artículo, y total general. Los negativos y los "sin costo" van aparte, igual que en Existencias.
  - **Al cierre de un día pasado:** la misma estructura, con la existencia y el CPP del último movimiento registrado hasta el final de ese día. Un artículo sin movimientos hasta entonces no aparece.
- **RF-T5-4. Compras y evolución de precios.**
  - **Compras:** filtro por rango (fecha del hecho), proveedor y artículo. Columnas: fecha del hecho, documento, folio, proveedor, criterio de IVA, importe y la marca "Revertida".
  - **Evolución de un artículo:** una fila por compra, en orden cronológico, con proveedor, cantidad, costo por unidad base y la variación frente a la compra anterior, en importe y en porcentaje. Las compras revertidas aparecen marcadas y no cuentan para la variación.
- **RF-T5-5. Mermas.**
  - Filtro por rango (fecha del hecho), artículo, categoría, motivo y usuario.
  - Por artículo: cantidad en la unidad base y valor al costo de salida.
  - Subtotal por motivo y total general.
  - Enlace a los documentos que lo componen.
- **RF-T5-6. Consumo de insumos clave.**
  - Filtro por rango (fecha del hecho) y categoría.
  - Solo artículos marcados como Insumo clave.
  - Por artículo, en cantidad y valor, columnas por tipo: producción, merma, consumo interno, diferencias (ajuste y conteo), y la columna de venta prevista, sin datos hasta E2.
  - Total de consumo según PV-T5-4.
- **RF-T5-7. Marca "Insumo clave".**
  - Casilla en el alta y la edición del artículo, solo en los tipos admitidos.
  - Se muestra en la ficha, se puede filtrar en Artículos y queda en el historial de cambios.
  - Un artículo inactivo conserva la marca y aparece en el historial de los periodos en que tuvo movimientos.
- **RF-T5-8. Escandallos.**
  - Selector de fecha: hoy, o un día pasado.
  - Lista de los Compuestos (y de los Intermedios, si se filtra por tipo) con receta vigente en esa fecha.
  - Columnas: versión de la receta, costo total, rendimiento y costo por unidad base (porción).
  - Detalle por ingrediente: cantidad bruta, costo unitario, fuente (CPP, referencia o receta) e importe.
  - Si falta un costo: "Sin costo", con los ingredientes que lo impiden.
- **RF-T5-9. Formato de fecha (OBS-32).** Todas las ayudas de los campos de fecha del inventario muestran el formato dd/mm/aaaa, el que ve el usuario en el control.
- **RF-T5-10. Cierre de la épica.** Con el PR 3:
  - REQ-F-049 registra la hoja de ruta v7 y el cierre de E1, y pasa a `done/`;
  - `restaurante/docs/arquitectura.md` y `.claude/CLAUDE.md` §8 describen los reportes. Editar `.claude/CLAUDE.md` requiere la autorización expresa del usuario.

## Historias de usuario

- **HU-1.** Como **gerente** quiero ver los movimientos de un periodo, filtrados por artículo, tipo o usuario, para auditar qué pasó.
- **HU-2.** Como **administrador** quiero saber cuánto vale el inventario hoy y cuánto valía al cierre de un día, por categoría, para comparar periodos.
- **HU-3.** Como **gerente** quiero ver cómo varió el precio de un insumo entre compras, para negociar con los proveedores.
- **HU-4.** Como **administrador** quiero saber cuánto perdí en mermas y por qué motivo, para reducirlas.
- **HU-5.** Como **gerente** quiero marcar los insumos clave y ver su consumo por periodo, para planear las compras.
- **HU-6.** Como **administrador** quiero conocer el costo por porción de cada platillo, hoy y en una fecha, para ver cómo cambia.

## Reglas de negocio

- **RN-T5-1. Fechas (PV-T5-2).**
  - Días de `BUSINESS_TIMEZONE`. Rango inclusivo de días locales.
  - "Al cierre del día X" = hasta las 23:59:59.999 hora local de X.
  - Kardex y valorización: fecha de registro. Compras, mermas y consumo: fecha del hecho.
  - El encabezado de cada reporte dice qué fecha usa.
- **RN-T5-2. Rango (PV-T5-9).**
  - Por defecto, del día 1 del mes en curso a hoy.
  - No se admiten fechas futuras ni un "desde" posterior al "hasta". Máximo: 366 días.
  - Un filtro inválido muestra el error en su campo y no muestra datos.
- **RN-T5-3. Importes desde los movimientos.**
  - Valores e importes salen de los movimientos (cantidad × costo aplicado), nunca del total del documento.
  - Se redondea una sola vez, a 2 decimales para mostrar.
- **RN-T5-4. Reversiones (PV-T5-4).**
  - Una reversión cuenta en su propio periodo, con signo contrario y bajo el tipo del documento revertido.
  - Un periodo ya consultado no cambia por una reversión posterior.
- **RN-T5-5. Sin costo.**
  - "Sin costo" nunca vale 0: se cuenta y se muestra aparte.
  - La marca "Costo incompleto" de un lote se conserva en los reportes.
- **RN-T5-6. Escandallo a una fecha (PV-T5-5).** El cálculo usa:
  - la versión de receta vigente en ese instante;
  - el CPP del último movimiento hasta el cierre;
  - el costo de referencia vigente en esa fecha;
  - el mismo orden de costeo y la misma explosión de T2 (DT-7).
  - "Hoy" da exactamente el mismo resultado que la pantalla de la receta.
- **RN-T5-7. Solo lectura.** Los reportes no escriben nada. La marca "Insumo clave" es la única escritura nueva, con su historial.
- **RN-T5-8. Precisión.** PV-13: cantidades con 3 decimales, costos unitarios con 4 e importes con 2.
- **RN-T5-9. Sin ventas.** Ningún reporte requiere ventas. La columna de venta del consumo queda vacía hasta E2.
- **RN-T5-10. Permisos (PV-T5-7).** Solo el administrador y el gerente, en la pantalla y en la API.

## Criterios de aceptación

- **CA-1. Acceso.**
  - El administrador y el gerente ven "Reportes" y cada reporte.
  - Cocina y el editor no ven el enlace, y reciben 403 sin datos en la pantalla y en la API.
  - Sin sesión, van al acceso.
- **CA-2. Kardex filtrable.**
  - Dado un artículo con movimientos dentro y fuera del rango, al filtrarlo solo aparecen los de dentro.
  - Saldo al inicio + Σ cantidades = saldo al final.
  - Los filtros por tipo, usuario y documento solo devuelven las filas que les corresponden.
- **CA-3. Día local.**
  - Un movimiento registrado a las 23:30 hora local aparece en ese día.
  - Uno registrado a las 00:10 del día siguiente aparece en el día siguiente.
- **CA-4. Valorización actual.** Σ de los subtotales = el total general = los totales de Existencias (positivo, negativo y sin costo).
- **CA-5. Valorización al cierre de un día.** Con movimientos posteriores a ese día, el valor de cada artículo = `balance_after × avg_cost_after` de su último movimiento hasta el cierre. Registrar un movimiento hoy no cambia el resultado de un día anterior.
- **CA-6. Compras y precios.**
  - Una compra con fecha del hecho dentro del rango y registrada después aparece en el rango.
  - Tres compras de un artículo dan tres filas con su variación.
  - Una compra revertida aparece marcada y no se usa en la variación.
- **CA-7. Mermas.**
  - Σ de los valores por artículo = Σ de los subtotales por motivo = el total (P-T1-2: suma de filas redondeadas).
  - Cada valor por artículo = Σ de los importes de sus movimientos de merma del periodo, redondeada una vez a 2 decimales.
  - Una merma revertida en el mismo periodo deja neto 0.
  - Una revertida en un periodo posterior no cambia el original y resta en el posterior.
- **CA-8. Consumo.**
  - Un artículo sin la marca no aparece.
  - Con un lote, una merma, un consumo interno y una diferencia de conteo, cada uno cae en su columna, y el total = producción + merma + consumo interno.
  - Las devoluciones a proveedor no aparecen.
  - La columna de venta no tiene datos.
- **CA-9. Marca.**
  - Activar y desactivar "Insumo clave" queda en el historial: quién, cuándo, y antes y después.
  - Un padre y un Compuesto no admiten la marca: error en el campo.
  - Cocina y el editor no pueden cambiarla.
- **CA-10. Escandallo actual.** Coincide con el costo de la pantalla de la receta, con 4 decimales.
- **CA-11. Escandallo a una fecha.**
  - Con una versión nueva de receta posterior a la fecha, usa la anterior.
  - Con un CPP que cambió después, usa el de la fecha.
  - Con un costo de referencia editado después, usa el anterior.
  - Si falta un costo, dice "Sin costo" con los ingredientes que lo impiden.
  - Un platillo sin receta en esa fecha no aparece.
- **CA-12. Filtros inválidos.** Una fecha futura, un "desde" posterior al "hasta", más de 366 días, una fecha mal escrita o un id inexistente dan error en su campo (422 en la API), sin datos parciales y sin error 500.
- **CA-13. Cuadre global (P-T1-1).**
  - Para cualquier rango, Σ de los importes de mermas y de consumo = Σ de los movimientos de esos tipos cuyos documentos tienen la fecha del hecho en el rango.
  - Cuando la fecha del hecho y la de registro coinciden, también = Σ del Kardex filtrable con el mismo filtro de tipo y rango.
- **CA-14. Sin escritura.** Consultar todos los reportes no crea documentos ni movimientos, y `inventory:verify` sigue sin diferencias.
- **CA-15. Accesibilidad y responsive.**
  - Formularios GET con etiquetas, tablas con `caption` y encabezados `th`, y errores accesibles.
  - Todo se usa con teclado y con foco visible, se lee a 360 px y axe no marca violaciones.
  - Sin JavaScript necesario.
- **CA-16. OBS-32.** Las ayudas de fecha del inventario dicen "dd/mm/aaaa" y coinciden con el control de fecha.
- **CA-17. API caída.** Si la API no responde, 503 con el mensaje común, sin detalles internos.
- **CA-18. Cierre.** Tras el PR 3:
  - REQ-F-049 registra la hoja de ruta v7 y está en `done/`;
  - la documentación describe los reportes sin inventar funciones.

## Casos límite

- Un periodo sin movimientos muestra "No hay datos en este periodo".
- Artículos inactivos: aparecen en la historia y se pueden filtrar.
- Variantes: filas por variante; un padre no tiene filas.
- Existencias negativas en la valorización a una fecha: van aparte.
- Un lote "Costo incompleto" conserva su marca.
- Un artículo no inventariable marcado como clave (p. ej. el gas): no tiene movimientos, así que su consumo es 0, con una nota.
- Una fecha anterior al primer movimiento: valorización vacía, con un mensaje.
- Un rango que cruza meses o años.
- Una URL con filtros manipulados o desconocidos.
- Volumen: miles de movimientos al mes, siempre paginados.
- El botón atrás y la recarga conservan los filtros, porque van en la URL (GET).

## Dependencias

- T1 a T4 en `main`. T4 está en `done/` y el PR #217 de cierre está pendiente de merge.
- El historial de cambios del catálogo (RN-16).
- `BUSINESS_TIMEZONE`.
- La autorización del usuario para editar `.claude/CLAUDE.md` §8 en el PR 3.

## Riesgos

- Rendimiento de la valorización a una fecha y del escandallo histórico. El plan §2.4 prevé índices solo si las mediciones los piden; uno es `(actor_id, recorded_at)`.
- Diferencias de redondeo entre las líneas y los totales: se redondea una sola vez.
- El pool de 5 conexiones, compartido con el bot y el admin: las lecturas deben ser cortas y paginadas.
- Reconstruir el costo de referencia a partir del historial de cambios.

## Action Plan

### Objetivo

Entregar los seis reportes y la marca "Insumo clave" sin ventas, y cerrar E1.

### Alcance

El de la sección "Alcance".

### Fuera de alcance

El de la sección "Fuera de alcance".

### Cambios requeridos

1. El atributo "Insumo clave" en el artículo, con validación por tipo, historial, ficha y filtro.
2. Consultas de solo lectura por rango en `BUSINESS_TIMEZONE`, con el criterio de fecha de RN-T5-1.
3. Valorización actual con subtotales, y al cierre de un día.
4. Compras y evolución de precios por artículo.
5. Mermas, y consumo por tipo de los insumos clave.
6. Costeo de recetas a una fecha: versión, CPP y costo de referencia de esa fecha.
7. Pantallas SSR con formulario GET, tablas accesibles, paginación e índice "Reportes".
8. Permisos de RN-T5-10.
9. OBS-32 en las ayudas de fecha.
10. Documentación y cierre de la épica (RF-T5-10), y la lista de revisión manual (OBS-31 y VoiceOver).

### Reglas de negocio

RN-T5-1 a RN-T5-10.

### UX/UI

- Sistema visual del admin (PV-8), sin Stitch.
- Sin JavaScript necesario.
- Bloques BEM propios para las tablas de reportes: no reutilizar `recipe-table` (OBS-25).

### Integraciones

Ninguna externa.

### Casos límite

Los de la sección "Casos límite".

### Criterios de aceptación

CA-1 a CA-18.

### Dependencias

Las de la sección "Dependencias".

### Riesgos

Los de la sección "Riesgos".

### Orden recomendado

PV-T5-8: 3 PR verticales hacia `main`.

1. **PR 1. Movimientos y valor.** Índice "Reportes", Kardex filtrable, Valorización (actual y al cierre de un día), Compras y evolución de precios, y permisos. CA-1 a CA-6, CA-12, CA-14, CA-15 y CA-17.
2. **PR 2. Pérdidas y consumo.** Marca "Insumo clave", Mermas y Consumo. CA-7 a CA-9 y CA-13.
3. **PR 3. Escandallos y cierre.** Escandallos actuales y a una fecha, OBS-32, documentación, lista de revisión manual y cierre de REQ-F-049. CA-10, CA-11, CA-16 y CA-18.

### Resultado esperado

El negocio consulta movimientos, valor, compras, mermas, consumo y costo por porción en cualquier periodo, con cifras que cuadran con el Kardex. E1 queda cerrada y la épica siguiente es E2 Ventas.

## Trazabilidad

| Objetivo o línea del marco | RF | HU | CA | PR |
| --- | --- | --- | --- | --- |
| Kardex filtrable | RF-T5-2 | HU-1 | CA-2, CA-3, CA-13 | 1 |
| Valorización actual y a una fecha | RF-T5-3 | HU-2 | CA-4, CA-5 | 1 |
| Stock crítico | RF-T5-1, que enlaza "Por reordenar" de T4 | — | CA-1 | 1 |
| Compras y evolución de precios | RF-T5-4 | HU-3 | CA-6 | 1 |
| Mermas y desperdicios | RF-T5-5 | HU-4 | CA-7, CA-13 | 2 |
| Consumo de insumos críticos | RF-T5-6, RF-T5-7 | HU-5 | CA-8, CA-9 | 2 |
| Escandallos | RF-T5-8 | HU-6 | CA-10, CA-11 | 3 |
| OBS-32 | RF-T5-9 | — | CA-16 | 3 |
| Cierre de E1 | RF-T5-10 | — | CA-18 | 3 |

## Revisión técnica

Revisión de senior-fullstack (2026-12-03), sobre `main` en `9cd6cfa` (PR #217 ya mergeado: la dependencia "PR #217 pendiente" está cumplida). Fuentes: CodeGraph (`kardex-repository.ts`, `inventory-store.ts`, `kardex-schema.ts`, `recipe-cost.ts`, `business-date.ts`, `authorization.ts`, `inventory-repository.ts`, `master-import.ts`, `inventory-common.ts`, vistas de documentos y lotes) y lectura dirigida de `packages/db/prisma/schema.prisma`. NotebookLM: el servidor MCP `notebooklm` no expuso herramientas en esta sesión; no se consultó.

### Hechos verificados que condicionan el diseño

- **Índices.** `inventory_movement` solo tiene `(item_id, seq)`, `(document_id, line)` y `source_movement_id` (más el índice de la FK `actor_id`). `inventory_document` tiene `(type, id)`, `(supplier_id, id)` y `source_document_id`. **Ninguna columna de fecha está indexada** (`recorded_at`, `occurred_on`): sin índices nuevos, todos los reportes por rango recorren la tabla entera.
- **Reversiones.** El documento `reversion` lleva `occurred_on` = hoy (`kardex-repository.ts:1073`) y sus movimientos tienen `type = 'reversion'` y `source_movement_id` → el movimiento revertido. RN-T5-4 ("bajo el tipo del documento revertido, en su propio periodo") se resuelve uniendo `reverses_document_id`; no hace falta guardar nada nuevo.
- **Lotes.** Un documento `produccion` tiene salidas (ingredientes, cantidad < 0) y una entrada (el Intermedio, cantidad > 0) del mismo tipo.
- **Historial del artículo.** `itemSnapshot` guarda `type`, `kind`, `referenceCost`, `inventoriable` y `categoryId` antes y después en cada cambio, y la importación (`master-import.ts`) nunca sobrescribe: crea con historial. Reconstruir el costo de referencia a una fecha (PV-T5-5) es viable sin tablas nuevas.
- **Costeo.** `createCostCalculator(catalog: CostCatalog)` ya recibe artículos, recetas y CPP como mapas: el escandallo a una fecha solo necesita construir otro `CostCatalog` con los datos de esa fecha; el orden de costeo y la explosión (DT-7) quedan en un solo lugar.
- **Permisos.** `INVENTORY_PERMISSIONS` = `read | costs | operate | manage`; `manage` es exactamente administrador y gerente.
- **OBS-32.** Las ayudas de los campos de fecha muestran la fecha mínima en ISO (`desde el 2026-11-02`) y `readOccurredOn` responde "Escribe una fecha válida (AAAA-MM-DD)." mientras el control nativo muestra dd/mm/aaaa.
- **Redondeo de Existencias.** `listStock` suma los valores ya redondeados por artículo (DT-T3-8). CA-4 exige que la valorización iguale esos totales.

### Decisiones técnicas (DT-T5-*)

- **DT-T5-1. Dominio de reportes en `core`.** Módulo nuevo `packages/core/inventory/report-repository.ts` (solo lectura, RN-T5-7) con `report-schema.ts` (lectura y validación de filtros: rango, ids, página; errores por campo → 422). Los cálculos (subtotales, columnas de consumo, variación de precio, saldos) viven en `core`; el store solo trae filas.
- **DT-T5-2. Lectura en el store.** Métodos nuevos de solo lectura en `InventoryStoreReader`, implementados en un archivo nuevo `packages/db/src/prisma-inventory-reports.ts` (como `prisma-kardex.ts` y `prisma-count.ts`) y en `memory-inventory-store.ts`. Prisma por defecto; `$queryRaw` con plantilla etiquetada (parámetros enlazados, ya hay precedentes) solo para el "último movimiento por artículo hasta un instante" y las agregaciones por tipo, que Prisma no expresa en una sola consulta. Sin transacciones: cada reporte son 1 a 4 consultas cortas, y los datos del pasado son inmutables (documentos y movimientos solo se insertan).
- **DT-T5-3. Días locales.** `business-date.ts` gana `businessDayStart(date, timeZone): Date` (instante UTC de las 00:00 locales, calculado con `Intl.DateTimeFormat` y sin dependencias; correcto también con horario de verano). Rango por fecha de registro = `[inicio(desde), inicio(hasta + 1))`; "al cierre del día X" = `< inicio(X + 1)` (equivale a ≤ 23:59:59.999, CA-3). Rango por fecha del hecho = `occurred_on BETWEEN desde AND hasta` (columna `DATE`).
- **DT-T5-4. Índices (PR 1).** Migración `*_inventario_reportes` con `inventory_movement (recorded_at, id)`, `inventory_movement (item_id, recorded_at)` e `inventory_document (type, occurred_on)`. Se crean antes de medir porque sin ellos el plan es un recorrido completo garantizado; `(actor_id, recorded_at)` solo si la medición lo pide (el filtro por usuario ya tiene el índice de la FK). `ALTER TABLE … ADD INDEX` es en línea en InnoDB y no toca la colación.
- **DT-T5-5. Valorización al cierre y CPP a una fecha.** Una consulta: el movimiento de `MAX(seq)` por artículo con `recorded_at <` cierre (subconsulta agrupada unida por `(item_id, seq)`). El valor por artículo = `balance_after × avg_cost_after`, redondeado una vez (CA-5). La misma consulta da el CPP a una fecha del escandallo. Agrupa por la categoría y el tipo **actuales** del artículo (P-T1-3), con la nota "Agrupado por la categoría y el tipo actuales del artículo" en el encabezado.
- **DT-T5-6. Valorización actual.** Reutiliza la lectura y el redondeo de `listStock` (no una consulta paralela), para que CA-4 se cumpla por construcción.
- **DT-T5-7. Importes y redondeo.** Toda cifra sale de `line_total` / `unit_cost` de los movimientos (RN-T5-3), nunca de `total_cost`. Se suma exacto en escala 4; cada fila se redondea una vez a 2 decimales, y los subtotales y totales son la suma de las filas mostradas (la regla DT-T3-8 de Existencias), para que lo que se ve sume y CA-4 cuadre. Se aplica igual en todos los reportes (P-T1-2) y CA-7 se lee con esta regla.
- **DT-T5-8. Clasificación del consumo (RF-T5-6, PV-T5-4).** Por movimiento, con la fecha del hecho de **su** documento:
  - producción: salidas (cantidad < 0) de documentos `produccion`; la entrada del Intermedio producido no es consumo;
  - merma y consumo interno: sus salidas;
  - diferencias: ajuste y conteo, netas con signo;
  - una reversión cae en la columna del movimiento que revierte (`source_movement_id`), con signo contrario, en el periodo de la reversión (RN-T5-4);
  - fuera: saldo inicial, compra, devolución a proveedor y la reversión de cualquiera de ellas;
  - venta: columna vacía (RN-T5-9). Total de consumo = producción + merma + consumo interno + venta; diferencias aparte.
  - Un insumo clave no inventariable sale con 0 y la nota "No lleva existencias".
- **DT-T5-9. Marca "Insumo clave" (PR 2).** Columna `inventory_item.key_input BOOLEAN NOT NULL DEFAULT false` (migración `*_inventario_insumo_clave`), campo `keyInput` en `InventoryItem`, en `itemSnapshot` (historial RN-16) y en el contrato del artículo (campo nuevo: cambio aditivo, no rompe a T1-T4; OBS-13/17 se respetan). Core rechaza `keyInput = true` en un padre o en un Compuesto en cualquier escritura (alta, edición o cambio de tipo) con error en el campo `keyInput`. Filtro `clave=si` en la lista de Artículos (parámetro nuevo opcional). Solo `manage` la escribe (Cocina ya no edita artículos). La importación de datos maestros no la toca (queda en `false`).
- **DT-T5-10. Escandallo a una fecha (PR 3).** "Hoy" usa exactamente el camino actual (`currentRecipes` + `allStock` + artículos actuales), así que CA-10 se cumple por construcción. Un día pasado construye un `CostCatalog` con: versiones con `valid_from <` cierre y (`valid_to` nula o ≥ cierre); CPP de DT-T5-5; y por artículo `referenceCost`, `inventoriable` y `type` reconstruidos del historial (valor = `before` del primer cambio de ese campo posterior al cierre; si no hay, el actual; un artículo creado después del cierre no existía). El nombre que se muestra es el actual. La consulta del historial es una sola (`entity = 'item'`, `at >` cierre), en memoria; volumen de cientos de filas.
- **DT-T5-11. Permisos.** Se reutiliza `manage` (administrador y gerente) en la API (`access.ts` → 403 `FORBIDDEN_ROLE`) y `inventorySession` (`INVENTORY_MANAGER_ROLES`) en `inventory-manager`; sin permiso nuevo. Cocina y el editor no ven el enlace "Reportes".
- **DT-T5-12. API.** Rutas `GET /api/v1/admin/inventario/reportes/{kardex,valorizacion,compras,precios/:itemId,mermas,consumo,escandallos,escandallos/:itemId}` en `api/src/admin/inventory-report-routes.ts`, con contratos zod en `packages/contracts/inventory-reports.ts` y sus métodos en `AdminApiClient`. Filtros por query; los desconocidos se ignoran, los inválidos dan 422 con errores por campo (CA-12); la API caída da 503 en el admin (CA-17).
- **DT-T5-13. Pantallas.** `inventory-manager/src/controllers/inventory-reports.ts`, `views/inventory-reports.ts` y páginas `inventory-reports*.html`; sección de cabecera `inventory-reports`; formularios GET (filtros en la URL); tablas con `caption` y `th scope`; bloque BEM propio `report-table` (no `recipe-table`, OBS-25); paginación con enlaces; sin JavaScript. Fechas con `input type="date"` y ayudas en dd/mm/aaaa.
- **DT-T5-14. Detalle de los reportes.**
  - Kardex filtrable: orden ascendente de registro (`recorded_at`, `id`), 50 por página (`KARDEX_PAGE_SIZE`); con un solo artículo, saldo inicial = `balance_after` del último movimiento antes del rango (o 0) y saldo final = el del último del rango. Las opciones de "Usuario" salen de los autores distintos de `inventory_document` (el gerente no puede listar usuarios).
  - Compras: importe = Σ `line_total` de las líneas de la compra; las devoluciones no se restan (no lo pide RF-T5-4).
  - Evolución de precios: la variación se compara con la compra no revertida inmediatamente anterior del artículo, aunque quede fuera del rango (la primera fila del rango no queda sin variación por el filtro).
  - Mermas: valor = Σ `line_total`; líneas sin costo se cuentan aparte (RN-T5-5); subtotales por motivo del documento original.
  - Escandallos: lista paginada de Compuestos (y de Intermedios con el filtro de tipo); detalle por artículo con sus ingredientes.
- **DT-T5-15. OBS-32.** Las ayudas muestran la fecha mínima como dd/mm/aaaa (función de formato compartida en las vistas) y los mensajes de `readOccurredOn` y de los filtros dejan de citar `AAAA-MM-DD` ("Escribe una fecha válida."), porque el usuario nunca escribe ese formato. Se actualizan las pruebas que comparan esos textos.

### Impacto por paquete

| Paquete | PR 1 | PR 2 | PR 3 |
| --- | --- | --- | --- |
| `packages/db` | Migración de índices; `prisma-inventory-reports.ts` (Kardex filtrable, saldos, último movimiento a una fecha, compras, precios, autores) | Migración `key_input`; columna en el mapeo del artículo; mermas y consumo agregados | Versiones vigentes a una fecha; historial de artículos posterior a una fecha |
| `packages/core` | `report-schema.ts`, `report-repository.ts`, `businessDayStart`; métodos del store y del store en memoria | `keyInput` en el artículo, validación e historial; mermas y consumo | Catálogo de costeo a una fecha sobre `createCostCalculator`; OBS-32 en `readOccurredOn` |
| `packages/contracts` | `inventory-reports.ts` y 5 métodos del cliente | `keyInput` en el artículo y su filtro; 2 métodos | 2 métodos (lista y detalle de escandallos) |
| `api` | `inventory-report-routes.ts` y su registro en el router | Mermas y consumo; `keyInput` en las rutas del artículo | Escandallos |
| `inventory-manager` | Índice "Reportes", subnavegación, Kardex, Valorización, Compras y Precios | Casilla, ficha y filtro "Insumo clave"; Mermas y Consumo | Escandallos; OBS-32 en las ayudas |
| Documentación | — | — | `restaurante/docs/arquitectura.md`, README de la `api` si lista rutas, `.claude/CLAUDE.md` §8 (una sola línea, autorizada en P-T1-4), REQ-F-049 a `done/`, lista de revisión manual |

### Rendimiento

- Volumen supuesto: unos cientos de artículos y "miles de movimientos al mes" (≈ 60 000 al año). Pool de 5 conexiones compartido con el bot y el admin.
- Kardex filtrable: `COUNT` + página de 50 sobre `(recorded_at, id)`; con artículo, `(item_id, recorded_at)`. Rango máximo 366 días.
- Valorización al cierre / CPP a una fecha: la subconsulta `MAX(seq) … GROUP BY item_id` recorre `(item_id, recorded_at)` hasta el cierre: decenas de miles de entradas de índice, sin leer filas; luego una lectura por clave primaria única por artículo.
- Compras, mermas y consumo: `(type, occurred_on)` en documentos y `(document_id, line)` en movimientos; agregación en la base para consumo y mermas (no se traen todas las filas a Node).
- Escandallo a una fecha: 3 consultas pequeñas y costeo en memoria memoizado (como hoy).
- Medición en PR 1 y PR 3 (evidencia en el ticket, no prueba permanente): base local con ≈ 100 000 movimientos sintéticos, `EXPLAIN` de cada consulta y tiempo por reporte; objetivo < 300 ms por petición en local. Si una consulta no usa índice, se ajusta en el mismo PR.

### Riesgos técnicos

- **R-1. Reconstrucción del historial.** Si algún camino de escritura cambió `referenceCost`, `inventoriable` o `type` sin dejar historial, el escandallo a una fecha sería incorrecto. Revisado: catálogo e importación lo registran. Mitigación: prueba funcional de CA-11 sobre MySQL real.
- **R-2. Reloj.** "Último movimiento" se decide por `seq`, no por `recorded_at`, así un reloj que retrocede no reordena el Kardex.
- **R-3. Cambio de categoría o tipo en el tiempo.** Resuelto por P-T1-3: se agrupa por la categoría y el tipo actuales y el encabezado lo dice.
- **R-4. Tamaño de los PR.** El PR 1 es el mayor (cuatro reportes y la infraestructura). Si al implementarlo supera lo revisable, se abre como borrador y se divide el commit por reporte, sin cambiar el alcance del PR.
- **R-5. Migraciones.** Dos migraciones aditivas (índices; columna con valor por defecto): una imagen anterior sigue funcionando con la base migrada, así que la vuelta atrás de la app no exige revertir el esquema.

### Preguntas para el usuario (P-T1-*)

Respondidas el 2026-12-03, todas con la opción A (ver "Decisiones del usuario"). Se conserva el planteamiento original:

- **P-T1-1. CA-13 (cuadre global) no se puede cumplir tal como está escrito.** El Kardex filtrable filtra por fecha de registro y mermas y consumo por fecha del hecho (PV-T5-2); ningún reporte ofrece "el mismo criterio de fecha" que el otro. Una merma registrada el 1 de diciembre con fecha del hecho del 30 de noviembre cae en meses distintos en cada reporte.
  - **A (recomendada):** CA-13 se reescribe así: "Para cualquier rango, Σ de los importes de mermas y consumo = Σ de los movimientos de esos tipos cuyos documentos tienen la fecha del hecho en el rango; y cuando la fecha del hecho y la de registro coinciden, = Σ del Kardex filtrable con el mismo filtro de tipo". Se prueba en `core` y en MySQL real; sin cambios de pantalla.
  - B: el Kardex filtrable gana un selector "Fecha de: registro / hecho" (más alcance y más índices; contradice en parte PV-T5-2).
- **P-T1-2. Redondeo de totales en mermas y consumo (CA-7).** Para que CA-4 cuadre con Existencias, la valorización suma valores ya redondeados por fila (DT-T3-8). Si mermas y consumo siguen la misma regla, el total mostrado puede diferir en centavos de Σ exacta de los importes de los movimientos redondeada una vez.
  - **A (recomendada):** misma regla en todos los reportes (fila redondeada una vez; subtotales y total = suma de las filas mostradas). CA-7 se lee: "Σ de los valores por artículo = Σ de los subtotales por motivo = el total; y cada valor por artículo = Σ de los importes de sus movimientos, redondeada una vez".
  - B: totales redondeados desde la suma exacta (pueden no coincidir al centavo con la suma visual de las filas, y la valorización seguiría con la regla A por CA-4).
- **P-T1-3. Categoría y tipo en la valorización al cierre de un día.** Un artículo puede cambiar de categoría después de esa fecha.
  - **A (recomendada):** agrupar por la categoría y el tipo actuales, con la nota "Agrupado por la categoría actual del artículo" en el encabezado.
  - B: reconstruir la categoría de esa fecha con el historial (como el costo de referencia del escandallo): más exacto, más lógica y más pruebas.
- **P-T1-4. Autorización para editar `.claude/CLAUDE.md` §8 en el PR 3** (RF-T5-10 la exige y depende del usuario).
  - **A (recomendada):** autorizar ya una línea en §8 que mencione los reportes del inventario (solo administradores y gerentes) y la marca "Insumo clave".
  - B: no autorizar; el PR 3 solo actualiza `restaurante/docs/arquitectura.md` y REQ-F-049, y CA-18 se da por cumplido sin `.claude/CLAUDE.md`.

## Technical Action Plan

Ajustado con las respuestas P-T1-1 a P-T1-4 (todas A, 2026-12-03). Aprobado por el usuario el 2026-12-03 ("Aprobar el plan").

### Objetivo técnico

Seis reportes de solo lectura y la marca "Insumo clave", con las cifras sacadas de los movimientos del Kardex, las fechas en `BUSINESS_TIMEZONE`, solo para administradores y gerentes, en 3 PR verticales hacia `main`, y el cierre documental de E1.

### Archivos o componentes afectados

- `restaurante/packages/db/prisma/schema.prisma`, `prisma/migrations/*_inventario_reportes/` (PR 1) y `*_inventario_insumo_clave/` (PR 2).
- `restaurante/packages/db/src/prisma-inventory-reports.ts` (nuevo), `prisma-inventory-store.ts` (mapeo de `keyInput` y registro de los métodos de lectura).
- `restaurante/packages/core/inventory/`: `report-schema.ts` y `report-repository.ts` (nuevos), `business-date.ts`, `inventory-store.ts`, `memory-inventory-store.ts`, `item-schema.ts`, `inventory-repository.ts`, `index.ts`.
- `restaurante/packages/contracts/`: `inventory-reports.ts` (nuevo), `inventory.ts` (artículo y filtro), `admin-client.ts`, `index.ts`.
- `restaurante/api/src/admin/inventory-report-routes.ts` (nuevo), `router.ts`, `inventory-routes.ts`; `api/src/server.ts` (crear el repositorio de reportes).
- `restaurante/inventory-manager/src/`: `controllers/inventory-reports.ts` (nuevo), `views/inventory-reports.ts` (nuevo), `views/pages/inventory-report*.html` (nuevas), `routes.ts`, `views/index.ts` (sección y subnavegación), `views/inventory.ts` y la página del artículo (marca), `views/inventory-documents.ts` y `views/inventory-production.ts` (OBS-32), hoja de estilos del admin (bloque `report-table`).
- Documentación (PR 3): `restaurante/docs/arquitectura.md`, `.claude/docs/in-progress/REQ-F-049-*` → `done/`, `.claude/CLAUDE.md` §8: una sola línea sobre los reportes del inventario (administrador y gerente) y la marca "Insumo clave", nada más en ese archivo (P-T1-4).

### Cambios requeridos

1. **PR 1. Movimientos y valor:** índices; `businessDayStart`; `report-schema` (rango por defecto = mes en curso, máximo 366 días, sin futuro, ids existentes); Kardex filtrable con saldos; valorización actual (sobre `listStock`) y al cierre; compras y evolución de precios; rutas, contratos y pantallas; índice "Reportes" con el enlace a "Por reordenar"; permisos.
2. **PR 2. Pérdidas y consumo:** columna `key_input`, validación, historial, casilla en alta y edición, ficha y filtro; reportes de mermas y de consumo (DT-T5-8).
3. **PR 3. Escandallos y cierre:** catálogo de costeo a una fecha (DT-T5-10), lista y detalle de escandallos; OBS-32; documentación, lista de revisión manual (OBS-31 y VoiceOver) y cierre de REQ-F-049.

### Frontend

SSR con formularios GET y tablas accesibles (DT-T5-13); sistema visual actual del admin (PV-8), revisado contra las pantallas de Existencias y Documentos ya implementadas; mobile-first con desplazamiento horizontal de la tabla en su contenedor a 360 px; sin JavaScript; `npm run build:css` en cada PR.

### Backend

`ReportRepository` en `core` sobre el store; rutas GET en la `api` con `access.ts` (sesión 401 → permiso 403) y errores con el formato centralizado; sin escrituras salvo la marca (PR 2), que usa el camino existente de `updateItem` con su CSRF y su historial.

### Validaciones

Filtros validados en `core` (fechas `AAAA-MM-DD` reales, no futuras, desde ≤ hasta, ≤ 366 días; ids enteros que existen; tipo, motivo y categoría de las listas cerradas; página 1..99 999). Error por campo → 422 sin datos parciales (CA-12). Parámetros desconocidos se ignoran.

### Manejo de errores

`InventoryValidationError` → 422; `DatabaseUnavailableError` → 503 con el mensaje común; en el admin, `apiFailure` (401 → acceso, 403, 503). Nunca se registran filtros con datos personales ni mensajes de Prisma.

### Testing

Permanentes (funcionales, `.claude/rules/testing.md`), en archivos por PR y sin pasar de 20 s:

- `api/tests/unit/inventory-reports.test.ts` (store en memoria): reglas de rango y día local (CA-3, CA-12), saldos (CA-2), valorización actual y a una fecha (CA-4, CA-5), compras y variación (CA-6), mermas y reversiones (CA-7), consumo por columnas (CA-8), marca (CA-9), escandallos (CA-10, CA-11), cuadre (CA-13 reescrito: contra los movimientos por fecha del hecho, y contra el Kardex filtrable con fechas de hecho y registro iguales).
- `landing-pages/tests/integration/prisma-inventory-reports.test.ts` (MySQL real): las consultas nuevas de `prisma-inventory-reports.ts` (último movimiento a una fecha, agregados por tipo con reversiones, versiones e historial a una fecha), CA-14 (sin escrituras; `inventory:verify` sin diferencias).
- `inventory-manager/tests/` con el doble de la API: acceso por rol (CA-1), filtros en la URL y error por campo, 503 (CA-17), `caption`/`th` y ayudas dd/mm/aaaa (CA-15, CA-16).
- Se actualizan las pruebas existentes que comparan los textos de fecha (OBS-32) y las del contrato del artículo (`keyInput`).
- No permanentes (evidencia en el ticket): medición de rendimiento con volumen sintético, axe a 360 px y teclado.

Cada PR: `npm run build:css`, `npm run typecheck`, `npm run lint`, `npm test`, y limpieza de bases `restaurante_test*`, procesos y temporales.

### Seguridad

Solo GET de lectura bajo sesión y `manage`; la marca exige CSRF como toda escritura; `$queryRaw` solo con plantilla etiquetada; sin datos de clientes en los reportes; nombres de autores escapados con `{{ }}`.

### Performance

Ver "Rendimiento" de la revisión técnica: índices en PR 1, agregaciones en la base, paginación de 50, rango máximo de 366 días y medición con `EXPLAIN` en PR 1 y PR 3.

### Riesgos técnicos

R-1 a R-5 de la revisión técnica.

### Orden de implementación

1. PR 1 (rama `feature/REQ-F-053-reportes-inventario`, desde `main`): migración de índices → `businessDayStart` y `report-schema` → store (Prisma y memoria) → repositorio → contratos → rutas → pantallas → pruebas → medición.
2. PR 2 (rama nueva desde `main` tras el merge del PR 1): migración `key_input` → artículo, historial y contrato → pantallas de la marca → mermas y consumo → pruebas.
3. PR 3 (rama nueva desde `main` tras el merge del PR 2): costeo a una fecha → escandallos → OBS-32 → documentación y cierre de REQ-F-049.

Cada PR pasa por implementación, aprobación del usuario, QA y CI en verde antes del siguiente.

### Criterios de finalización

CA-1 a CA-18 cumplidos en su PR (CA-7 y CA-13 en su redacción ajustada por P-T1-2 y P-T1-1; CA-18 con la línea de `.claude/CLAUDE.md` §8 autorizada en P-T1-4); typecheck, lint y tests en verde; CI del PR en verde; medición de rendimiento registrada; REQ-F-049 en `done/` con la hoja de ruta v7.

## Implementation Result

### PR 1: movimientos y valor

#### Rama

`feature/REQ-F-053-reportes-inventario`, desde `main` (`9cd6cfa`). Sin commits todavía.

#### Cambios realizados

- **Base de datos.** La migración `20261203130000_inventario_reportes` solo crea índices, con `ALGORITHM=INPLACE LOCK=NONE`:
  - `inventory_document (type, occurred_on)`;
  - `inventory_movement (recorded_at, id)`;
  - `inventory_movement (item_id, recorded_at)`.

  Ya está aplicada al MySQL local, y `prisma migrate diff` no encuentra diferencias con el esquema.
- **Core (`packages/core/inventory`):**
  - `business-date.ts` incorpora `addDays` y `businessDayStart`: el instante UTC de las 00:00 del día del negocio.
  - `report-schema.ts` valida los filtros:
    - el rango por defecto va del día 1 del mes en curso a hoy;
    - no se aceptan fechas futuras;
    - «desde» no puede ser posterior a «hasta»;
    - el rango admite como mucho 366 días;
    - las fechas deben ser `AAAA-MM-DD` reales;
    - la fecha de la valorización se valida aparte.
  - `report-repository.ts` contiene `options`, `kardex`, `valuation`, `purchases` y `priceHistory`.
    - Los ids de los filtros que no existen dan error en su campo.
    - Todo se lee en una sola transacción de lectura (`store.read`).
  - `kardex-repository.ts` extrae `valuedStock` y `stockTotals` sin cambiar el comportamiento de Existencias. La valorización actual usa las mismas funciones, así que CA-4 se cumple por construcción.
  - El store tiene seis lecturas nuevas, en memoria y en Prisma.
- **db.** `prisma-inventory-reports.ts` hace las consultas solo con Prisma, sin SQL crudo:
  - el último movimiento a un instante es `MAX(id)` por artículo con `recorded_at <` el instante;
  - las compras se filtran por fecha del hecho;
  - el importe de cada compra es la Σ de `line_total` agrupada por documento;
  - los autores se agrupan por usuario.

  Este PR no tiene `$queryRaw`: DT-T5-2 se cumple con `groupBy` de Prisma.
- **Contratos.**
  - `inventory-reports.ts` define las rutas, los esquemas zod y los tipos de los filtros.
  - `admin-client.ts` añade cinco métodos, con la query en español.
- **API.**
  - `inventory-report-routes.ts` expone `GET /api/v1/admin/inventario/reportes/{opciones,kardex,valorizacion,compras,precios/:id}`.
  - Usa el permiso `manage` (administrador y gerente; Cocina y editor reciben 403 `FORBIDDEN_ROLE`).
  - Un 422 lleva `fields` con el nombre del parámetro de la query (`desde`, `hasta`, `articulo`…); un artículo de precios que no existe da 404.
  - Las rutas están conectadas en `index.ts`, `router.ts`, `server.ts` y el arnés de pruebas.
- **inventory-manager:**
  - Pantallas `/inventario/reportes` (índice, con enlace a «Por reordenar»), `/kardex`, `/valorizacion`, `/compras` y `/precios`.
  - Todas son formularios GET con los filtros en la URL y funcionan sin JavaScript.
  - Las tablas usan el bloque BEM propio `report-table`, con `caption`, `th scope="col"` y `th scope="row"`, desplazamiento horizontal dentro de su contenedor y estados escritos en texto («Sin costo», «Negativo», «Revertida»…).
  - El enlace «Reportes» aparece en la subnavegación solo para administradores y gerentes.
  - Respuestas: un 422 muestra el error en su campo y ningún dato; un 503 muestra el mensaje común.
  - Las ayudas de fecha dicen «Formato dd/mm/aaaa.».
  - El doble de la API tiene ahora `api-double-reports.ts`.
- **Prueba existente actualizada.** `inventory-manager/tests/integration/inventory.test.ts` esperaba la subnavegación del gerente sin «Reportes»; ahora la incluye, porque cambió el comportamiento.

#### Criterios de aceptación (PR 1)

| CA | Estado | Evidencia |
| --- | --- | --- |
| CA-1 | Cumplido | API: 403 sin datos para Cocina y el editor en las 5 rutas, y 401 sin sesión. Admin: enlace solo para administrador y gerente, 403 sin pedir datos para Cocina y el editor, y sin sesión al acceso con la misma query. |
| CA-2 | Cumplido | Prueba unitaria: rango, saldo inicial + Σ = saldo final, y filtros por tipo, usuario, documento y categoría. También sobre MySQL. |
| CA-3 | Cumplido | Prueba unitaria y sobre MySQL: 23:30 local cae en su día y 00:10 en el siguiente. |
| CA-4 | Cumplido | Totales = Existencias; Σ de los subtotales por categoría y por tipo = total, con negativos y sin costo aparte. |
| CA-5 | Cumplido | Al cierre del día con movimientos posteriores. Registrar hoy no cambia el resultado (`toEqual` del reporte entero). También sobre MySQL. |
| CA-6 | Cumplido | Compra con fecha del hecho en el rango registrada después; tres compras con variación; la revertida aparece marcada y sin variación (compara con la vigente anterior, también fuera del rango). |
| CA-12 | Cumplido para los reportes del PR 1 | Fecha futura, desde > hasta, 367 días, fecha imposible, ids inexistentes, tipo y página: 422 en su campo (API y pantalla, sin datos). |
| CA-14 | Cumplido para el PR 1 | Sobre MySQL: mismos documentos y movimientos antes y después de consultar, y `verifyKardex` sin incidencias. En la API: el store en memoria no cambia. |
| CA-15 | Parcial (PR 1) | Probado: `caption`, `th`, etiquetas, errores con `aria-invalid` y `aria-describedby`, y sin JavaScript. Pendiente: la revisión con axe, el teclado a 360 px y VoiceOver se hace en el QA y en el PR 3 (lista manual), como dice el plan. |
| CA-16 | Parcial | Las pantallas nuevas dicen «dd/mm/aaaa». El cambio en las pantallas existentes (OBS-32) queda para el PR 3. |
| CA-17 | Cumplido | 503 con «Servicio no disponible.» y sin detalles internos, con la API caída y con la base no disponible. |
| CA-7 a CA-11, CA-13, CA-18 | Fuera del PR 1 | PR 2 y PR 3. |

#### Validaciones ejecutadas

Desde `restaurante/`, todos con resultado real:

- `npm run build:css`: código 0.
- `npm run typecheck`: código 0.
- `npm run lint`: código 0 («check-private-data: 941 archivos revisados, sin datos privados.» y ESLint sin avisos).
- `npm test`: código 0.
  - api: 59 archivos y 1308 pruebas.
  - landing-pages: 66 archivos y 923 pruebas.
  - inventory-manager: 22 archivos y 329 pruebas.
- Duración por archivo de las pruebas nuevas o ampliadas:
  - `api/tests/unit/inventory-reports.test.ts`: 7 pruebas, unos 50 ms;
  - `admin-inventory-kardex-api.test.ts`: 14 pruebas, 1,3 s;
  - `prisma-inventory-reports.test.ts`: 1 prueba, 3,9 s;
  - `inventory-manager/tests/integration/inventory-reports.test.ts`: 6 pruebas, 0,5 s.
- **Medición de rendimiento.** Es solo evidencia: se hizo con un archivo temporal ya borrado, sobre una base `restaurante_test_*` con 200 artículos y 60 000 documentos y movimientos repartidos en 366 días, tras `ANALYZE TABLE`. Media de 5 ejecuciones:

  | Reporte | Tiempo medio |
  | --- | --- |
  | Kardex del mes | 11,8 ms |
  | Kardex de 366 días, página 40 | 20,5 ms |
  | Kardex de un artículo, 366 días | 13,5 ms |
  | Valorización actual | 9,8 ms |
  | Valorización al 30/06/2026 | 21,2 ms |
  | Compras del mes | 8,4 ms |
  | Compras de 366 días, página 100 | 50,8 ms |
  | Precios, 366 días | 14,3 ms |
  | Opciones | 11,9 ms |

  `EXPLAIN` de las consultas:

  | Consulta | Tipo de acceso | Índice | Filas estimadas | Extra |
  | --- | --- | --- | --- | --- |
  | Rango del Kardex | `range` | `inventory_movement_recorded_at_id_idx` | 4932 | Using index |
  | Último de un artículo | `range` | `inventory_movement_item_id_recorded_at_idx` | 173 | Using index |
  | Último por artículo | `index` | `inventory_movement_item_id_recorded_at_idx` | 59 653 | índice que cubre la consulta, sin leer la tabla |
  | Compras por fecha del hecho | `range` | `inventory_document_type_occurred_on_idx` | 3288 | Using index |

- **Limpieza.**
  - Se borró el archivo temporal de medición.
  - No quedan bases `restaurante_test*`: en MySQL solo están `restaurante` y `restaurante_shadow`.
  - No quedan procesos de Vitest ni servidores.
  - `git worktree list` muestra solo el árbol principal.

#### Archivos afectados

- Nuevos:
  - `packages/core/inventory/{report-repository,report-schema}.ts`;
  - `packages/db/src/prisma-inventory-reports.ts`;
  - `packages/db/prisma/migrations/20261203130000_inventario_reportes/migration.sql`;
  - `packages/contracts/inventory-reports.ts`;
  - `api/src/admin/inventory-report-routes.ts`;
  - `inventory-manager/src/controllers/inventory-reports.ts`, `inventory-manager/src/views/inventory-reports.ts`;
  - `inventory-manager/src/views/pages/inventory-reports.html`;
  - `inventory-manager/src/views/partials/report-{table,th,row,foot,cell,cell-html,cell-head,text,link-item,balance,block}.html`.
- Modificados:
  - `packages/core/inventory/{business-date,index,inventory-store,kardex-repository,memory-inventory-store}.ts`;
  - `packages/db/prisma/schema.prisma`;
  - `packages/db/src/{prisma-inventory-store,prisma-kardex}.ts`;
  - `packages/contracts/{admin-client,index}.ts`;
  - `api/src/{server,admin/index,admin/router}.ts`;
  - `inventory-manager/src/{app,routes}.ts`;
  - `inventory-manager/src/controllers/inventory-common.ts`;
  - `inventory-manager/src/views/index.ts`.
- Pruebas:
  - nuevas: `api/tests/unit/inventory-reports.test.ts`, `landing-pages/tests/integration/prisma-inventory-reports.test.ts`, `inventory-manager/tests/integration/inventory-reports.test.ts`, `inventory-manager/tests/support/api-double-reports.ts`;
  - ampliadas: `api/tests/integration/admin-inventory-kardex-api.test.ts` (bloque de reportes), `api/tests/support/admin.ts`, `inventory-manager/tests/support/api-double-inventory.ts`, `inventory-manager/tests/integration/inventory.test.ts`.

#### Correcciones tras QA (ronda 1)

- DEF-001 (CA-15, axe `landmark-unique` en Valorización). La región de la tabla por categoría se llamaba igual que su sección: las dos decían «Valor actual por categoría». Ahora el `caption` de esa tabla es «<Valor actual | Valor al cierre del dd/mm/aaaa>: subtotales por categoría», y la sección conserva su h2. La tabla por tipo ya tenía nombres distintos. En las demás pantallas de reportes el patrón no se repite: las regiones de las tablas usan su `caption` y la sección se llama «Resultados»; «Existencia de …» no contiene ninguna tabla.
- Archivos: `inventory-manager/src/views/inventory-reports.ts`, que tiene el `caption` nuevo, e `inventory-manager/tests/integration/inventory-reports.test.ts`, donde se actualiza el texto esperado del `caption`.
- Validaciones:
  - `npm run build:css` 0, `npm run typecheck` 0 y `npm run lint` 0.
  - inventory-manager `vitest run`: 22 archivos y 329 pruebas, todas en verde.
  - No queda nada que limpiar: no hay procesos de Vitest y solo existe el worktree principal.
- OBS-1 a OBS-7 no se tocan en esta ronda, por indicación del usuario.

#### Riesgos o pendientes

- **Fuera de este PR.** La revisión con axe, el teclado y la lectura a 360 px no se hicieron en navegador; quedan para el QA. OBS-32 en las pantallas existentes y la documentación quedan para el PR 3, según el plan.
- **Riesgo R-2.** La valorización a una fecha decide el «último movimiento» por id, no por `recorded_at`. Si dos movimientos del mismo artículo cruzan la medianoche fuera de orden, cuenta el último registrado: es el orden del Kardex.
- **Artículos sin movimientos hasta la fecha.** No aparecen en la valorización a esa fecha; la pantalla lo explica.
- **Importe de la columna del Kardex filtrable.** Se muestra sin signo, como `line_total` en el resto del Kardex; el signo lo da la cantidad.
- **Alcance de la medición.** Se hizo con volumen sintético en el MySQL local, no en producción.
- **NotebookLM.** No estuvo disponible en la sesión, así que no se consultó.

## QA Action Plan

### PR 1: movimientos y valor (ronda 1)

Diseñado por senior-qa el 2026-12-03 sobre el árbol de trabajo de `feature/REQ-F-053-reportes-inventario` (sin commit, base `main` `9cd6cfa`). Fuentes: el ticket, CodeGraph (`report-schema.ts`, `report-repository.ts`, `inventory-report-routes.ts`, `business-date.ts`, `controllers/inventory-reports.ts`, `views/inventory-reports.ts`, `contracts/inventory-reports.ts`, `inventory-common.ts`), la migración y el precedente del QA de REQ-F-052. NotebookLM: el servidor `notebooklm` no expone herramientas en esta sesión; no se consultó.

#### Objetivo

Comprobar con evidencia que el PR 1 cumple CA-1 a CA-6, CA-12, CA-14 y CA-17, y la parte de CA-15 y CA-16 de las pantallas nuevas, sin regresiones en Existencias, el Kardex por artículo, los documentos, la subnavegación del inventario, el resto del admin, la `api`, el bot y las landings.

#### Requisito bajo prueba

RF-T5-1 (índice "Reportes" con enlace a "Por reordenar"), RF-T5-2 (Kardex filtrable), RF-T5-3 (valorización actual y al cierre de un día), RF-T5-4 (compras y evolución de precios), RN-T5-1 a RN-T5-3, RN-T5-5, RN-T5-7, RN-T5-8 y RN-T5-10, con las decisiones PV-T5-2, PV-T5-7, PV-T5-9, P-T1-2, P-T1-3 y DT-T5-3 a DT-T5-7, DT-T5-11 a DT-T5-14.

Fuera de este QA: CA-7 a CA-11, CA-13 y CA-18 (PR 2 y PR 3), y OBS-32 en las pantallas existentes (PR 3).

#### Criterios de aceptación → pruebas

| CA | Pruebas |
| --- | --- |
| CA-1 | P-1 (matriz de roles), F-1, N-6 |
| CA-2 | F-2, F-3, N-3 |
| CA-3 | F-4, L-1, L-2 |
| CA-4 | F-5 |
| CA-5 | F-6, L-5 |
| CA-6 | F-7, F-8, L-6 |
| CA-12 | N-1 a N-5 |
| CA-14 | F-9 |
| CA-15 (pantallas nuevas) | A-1 a A-6, RS-1, RS-2 |
| CA-16 (pantallas nuevas) | F-10 |
| CA-17 | N-7 |

#### Riesgos identificados

- **QR-1. "Último movimiento" por `id`, no por `seq`.** DT-T5-5 dice `MAX(seq)` por artículo y la implementación usa `MAX(id)` (R-2 del Implementation Result). Hay que comprobar que, en el Kardex real, el orden por `id` y por `seq` de un mismo artículo coincide (incluidas reversiones, lotes y conteos), y que CA-5 se cumple con los dos criterios.
- **QR-2. Límites del día local.** 23:59:59.999 frente a 00:00:00.000 del día siguiente, un rango que cruza mes y año, y una zona con horario de verano (aunque `America/Mexico_City` ya no lo tiene, `businessDayStart` debe acertar en otra `BUSINESS_TIMEZONE`).
- **QR-3. Refactor de Existencias.** `valuedStock` y `stockTotals` salen de `kardex-repository.ts`: Existencias no debe cambiar ni un centavo.
- **QR-4. Filtros manipulados.** Parámetros repetidos (`?desde=a&desde=b`), página 0, negativa, decimal o enorme, ids no numéricos o enormes, `tipo` desconocido, un artículo padre, Compuesto o no inventariable, parámetros desconocidos, y texto con HTML reflejado en el formulario (escapado).
- **QR-5. Opciones de los filtros.** El controlador pide `reportOptions` en paralelo; si esa llamada falla y el reporte no, la pantalla no debe romperse ni mostrar un 500.
- **QR-6. Privacidad.** Las opciones de "Usuario" exponen autores al gerente: solo `id` y nombre, sin correo ni rol; los logs no deben registrar filtros, nombres, cantidades ni costos.
- **QR-7. Migración de índices.** Aditiva, en línea, sin deriva con `schema.prisma`, y aplicable sobre una base con datos de T1 a T4.
- **QR-8. Rendimiento.** Pool de 5 conexiones compartido; la valorización a una fecha recorre el índice `(item_id, recorded_at)` entero.

#### Pruebas funcionales

Sobre la base de QA del entorno (ver "Pruebas en navegador"), por la `api` (HTTP con `fetch`) y por el admin:

- **F-1. Índice "Reportes".** El administrador y el gerente ven el enlace en la subnavegación del inventario y el índice enlaza a Kardex, Valorización, Compras, Precios y "Por reordenar" (enlace que funciona). Cocina y el editor no ven el enlace en ninguna pantalla del inventario.
- **F-2. Kardex filtrable.** Un artículo con movimientos dentro y fuera del rango: solo los de dentro, en orden de registro, con todas las columnas de RF-T5-2 (registro, hecho, documento enlazado a una pantalla que existe, tipo, artículo, cantidad en unidad base, saldo anterior y nuevo, costo unitario, importe y usuario) y la precisión de RN-T5-8.
- **F-3. Saldos y filtros.** Con un solo artículo: saldo al inicio + Σ cantidades de todas las páginas = saldo al final, y el saldo final coincide con la existencia del Kardex por artículo al cierre del rango. Filtros por tipo, usuario, documento y categoría devuelven solo sus filas (comparado contra una consulta independiente a la base). Paginación de 50 con enlaces que conservan los filtros.
- **F-4. Día local (CA-3).** Movimientos registrados a las 23:30 y a las 00:10 hora del negocio (hora del sistema controlada en la sonda, sin tocar el reloj del equipo): cada uno en su día, en el Kardex filtrable y en la valorización al cierre.
- **F-5. Valorización actual (CA-4).** Σ subtotales por categoría = Σ subtotales por tipo = total general = totales de Existencias (positivo, negativo y sin costo), con artículos negativos y sin costo en los datos; los negativos y los "sin costo" aparte y con texto.
- **F-6. Valorización al cierre (CA-5).** Con movimientos posteriores al día: valor por artículo = `balance_after × avg_cost_after` de su último movimiento hasta el cierre (verificado contra SQL independiente). Registrar una compra hoy por la `api` y repetir: el reporte del día anterior es idéntico (comparación del JSON completo). Agrupación por categoría y tipo actuales, con la nota en el encabezado.
- **F-7. Compras (CA-6).** Una compra con fecha del hecho dentro del rango registrada después aparece; columnas fecha del hecho, documento, folio, proveedor, criterio de IVA, importe (= Σ `line_total`, no `total_cost`) y "Revertida"; filtros por proveedor y artículo.
- **F-8. Evolución de precios (CA-6).** Tres compras de un artículo: tres filas en orden cronológico con proveedor, cantidad, costo por unidad base y variación en importe y porcentaje; una revertida aparece marcada, sin variación, y la siguiente compara con la vigente anterior (también fuera del rango).
- **F-9. Sin escritura (CA-14).** Conteo y checksum de `inventory_document`, `inventory_movement`, `inventory_stock` y del historial antes y después de recorrer todas las rutas y pantallas con todos los filtros; `npm run inventory:verify` sobre la base de QA sin diferencias.
- **F-10. Ayudas de fecha (CA-16, pantallas nuevas).** Cada campo de fecha de los reportes dice "dd/mm/aaaa" y ningún mensaje de error de los reportes cita `AAAA-MM-DD`.

#### Pruebas negativas y casos límite

- **N-1. Fechas.** Futura, "desde" > "hasta", 367 días (366 exactos sí), fecha imposible (`2026-02-30`), mal escrita (`03/12/2026`, `abc`): 422 con `fields` en el parámetro correcto en la `api`, y error en su campo con `aria-invalid` en la pantalla, sin datos parciales.
- **N-2. Ids.** Artículo, categoría, proveedor, usuario y documento inexistentes, no numéricos, `0`, negativos y de 20 dígitos: 422 en su campo; precios de un artículo inexistente, padre, Compuesto o no inventariable: 404 en la `api` y error en el campo en la pantalla. Nunca 500.
- **N-3. Página y tipo.** Página 0, negativa, decimal, > 99 999 y más allá de la última (mensaje "La última página es la N"); `tipo` desconocido.
- **N-4. Parámetros manipulados.** Repetidos, desconocidos (se ignoran) y con `<script>` u otros caracteres HTML: escapados en el formulario y en los enlaces de paginación.
- **N-5. Valorización.** `fecha` = hoy (es la actual), futura, imposible y anterior al primer movimiento (vacía con su mensaje).
- **N-6. Sesión.** Sin sesión, cada pantalla lleva al acceso y vuelve a la misma pantalla con su query; la `api` da 401.
- **N-7. API caída (CA-17).** Con la `api` detenida, cada pantalla responde 503 con "Servicio no disponible." y sin detalles internos; con la base detenida o inaccesible para la `api`, 503 con el mensaje común. Con solo `reportOptions` fallando (doble de la API), la pantalla no da 500 (QR-5).
- **L-1. Límites del día.** 23:59:59.999 y 00:00:00.000 del día siguiente.
- **L-2. Horario de verano.** `businessDayStart` en `America/New_York` en los días de cambio de 2026 (sonda unitaria), y rango que cruza mes y año.
- **L-3. Periodo vacío.** Mensaje "No hay datos en este periodo" en cada reporte.
- **L-4. Inactivos y variantes.** Un artículo inactivo aparece en la historia y se puede filtrar; las variantes tienen filas y el padre no.
- **L-5. QR-1.** Comparar, sobre la base de QA con reversiones, lotes y conteos, el último movimiento por `MAX(id)` y por `MAX(seq)` de cada artículo a varias fechas: deben coincidir.
- **L-6. Costo 0.** Evolución con una compra anterior de costo 0: porcentaje vacío, no división entre cero.
- **L-7. Atrás y recarga** conservan los filtros (GET).

#### Pruebas de permisos por rol

- **P-1. Matriz.** Administrador, gerente, Cocina, editor y sin sesión, contra las 5 rutas de la `api` (`opciones`, `kardex`, `valorizacion`, `compras`, `precios/:id`) y las 5 pantallas (`/inventario/reportes`, `/kardex`, `/valorizacion`, `/compras`, `/precios`): 200 para administrador y gerente; 403 `FORBIDDEN_ROLE` sin datos para Cocina y el editor (el cuerpo no contiene ningún nombre de artículo ni importe); 401 o acceso sin sesión. Se registra el estado y el código de cada celda.
- **P-2. Privacidad.** Las respuestas de `opciones` y `kardex` no tienen correo, rol ni otros datos del usuario aparte de `id` y nombre; los logs de la `api` y del admin durante las pruebas no contienen filtros, nombres, cantidades ni costos.

#### Pruebas de accesibilidad

En las 5 pantallas, con datos, vacías y con error 422:

- **A-1.** axe-core 4.10.2 (mismo paquete que en REQ-F-051 y REQ-F-052) por CDP en Chrome sin interfaz, a 360 y 1280 px: 0 violaciones.
- **A-2.** Un solo `h1` y jerarquía correcta; landmarks.
- **A-3.** Tablas con `caption`, `th scope="col"` y `th scope="row"`; estados con texto ("Sin costo", "Negativo", "Revertida"), no solo color.
- **A-4.** Formularios GET con `label` en cada control; errores con `aria-invalid` y `aria-describedby` que apuntan al texto visible.
- **A-5.** Teclado: recorrido completo con Tab (filtros, botón, tabla con desplazamiento, enlaces de documento y paginación), foco visible en cada paso (`activeElement` y captura) y sin trampas de foco.
- **A-6.** Sin JavaScript (CDP con JS desactivado): todo funciona igual.

#### Pruebas responsive

- **RS-1.** 360×800, 768×1024 y 1280/1440×900: sin desbordamiento horizontal de la página (`document.documentElement.scrollWidth <= innerWidth`); la tabla se desplaza dentro de su contenedor; textos sin cortes; controles con área táctil adecuada.
- **RS-2.** Lectura a 360 px de cada reporte con datos (capturas).

#### Pruebas UX/UI

- **U-1.** Sistema visual del admin (PV-8, sin Stitch): las pantallas nuevas se comparan con Existencias y Documentos (cabecera, subnavegación, formulario de filtros, tabla, avisos y paginación). Cada reporte dice en su encabezado qué fecha usa (RN-T5-1) y la valorización al cierre lleva la nota de P-T1-3.

#### Pruebas de performance

- **R-1.** Reproducción independiente, como evidencia: base de QA con ≈ 60 000 movimientos sintéticos en 366 días y `ANALYZE TABLE`; `EXPLAIN` de las 4 consultas principales (debe usar los índices nuevos, sin recorrido completo) y tiempo medio de 5 ejecuciones por reporte por la `api` (objetivo orientativo < 300 ms; un incumplimiento es hallazgo, no bloqueo).
- **R-2.** Peso de las pantallas nuevas: sin JavaScript nuevo y sin CSS añadido fuera del bloque `report-table`; ningún error en la consola.

#### Pruebas de regresión

- **RG-1.** `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` completos desde `restaurante/`, con la duración de los archivos nuevos (< 20 s).
- **RG-2. Existencias (QR-3).** Sobre la base de QA, la respuesta JSON de Existencias con varios filtros, de `main` (copia con `git archive` en el scratchpad) y de la rama: idénticas.
- **RG-3.** Kardex por artículo, lista y detalle de documentos, Por reordenar y el aviso de reposición de la cabecera (también en las pantallas de reportes): 200 con el contenido esperado.
- **RG-4.** Subnavegación del inventario para los cuatro roles: solo cambia "Reportes" para administrador y gerente.
- **RG-5. Migración (QR-7).** `prisma migrate deploy` de `main` + `inventory:seed-dev` + documentos de T3/T4, y después `migrate deploy` de la rama: sin error, `SHOW INDEX` con los 3 índices, mismos conteos y checksums de los datos, y `prisma migrate diff` sin diferencias. La `api` de `main` arranca y responde sobre la base migrada (R-5).
- **RG-6.** Landings `/`, `/molotes` y `/birria` en 200 y la suite del bot en verde (dentro de `npm test`).

#### Pruebas automatizadas

- **Existentes:** toda la suite (RG-1), incluidas las nuevas del PR 1: `api/tests/unit/inventory-reports.test.ts`, el bloque de reportes de `admin-inventory-kardex-api.test.ts`, `landing-pages/tests/integration/prisma-inventory-reports.test.ts` e `inventory-manager/tests/integration/inventory-reports.test.ts`. Se revisa que sean funcionales (no reproducen la implementación) y que no dupliquen casos.
- **Sondas temporales** (F-3 a F-9, N-1 a N-7, L-1 a L-7, P-1, P-2, R-1, RG-2): en `scratchpad/q053/`, fuera del repositorio, importando los paquetes del checkout o hablando por HTTP con los servidores de QA. No se añade ninguna prueba al repositorio. Si una sonda encuentra un defecto sin cobertura, el QA Report propone la prueba más barata que lo cubra.

#### Pruebas en navegador

- **Entorno.** MySQL 8.4 local con bases propias `restaurante_test_qa053_*` (creadas con `TEST_ADMIN_DATABASE_URL`, migradas y con `inventory:seed-dev`, más documentos de compra, ajuste, merma, lote, conteo y reversión creados por la `api`), y usuarios de QA administrador, gerente, Cocina y editor. `api` e `inventory-manager` de la rama arrancados con un entorno explícito (`env -i`, sin los `.env` locales) en los puertos 3101 a 3106; en cada arranque se comprueba con conteos que la base es la de QA. Nunca se toca la base de desarrollo `restaurante`.
- **Chrome sin interfaz con CDP** (puerto 9301) para axe, teclado, desbordamiento y sin JavaScript.
- **Claude in Chrome**, en una pestaña nueva que se cierra al terminar, para lo visual a 360, 768 y 1280 px y las capturas. Si la extensión no responde tras 2 o 3 intentos, lo visual queda como revisión manual del usuario; CA-15 no depende solo de ella (A-1 a A-6 van por CDP).

#### Evidencia requerida

- Salida y código de salida de `build:css`, `typecheck`, `lint` y `test`.
- Tabla de la matriz P-1 y resultado de P-2.
- Comparaciones de F-3, F-5, F-6 y L-5 contra SQL independiente.
- Conteos y checksums antes y después (F-9) y salida de `inventory:verify`.
- `SHOW INDEX`, `migrate diff` y checksums de RG-5; diferencia de RG-2 (vacía).
- Resultado de axe, `scrollWidth` y `activeElement` por pantalla y ancho; capturas.
- `EXPLAIN` y tiempos de R-1.
- Comprobación final de la limpieza.

#### Criterios de aprobación

- CA-1 a CA-6, CA-12, CA-14 y CA-17 en PASS con evidencia; CA-15 y CA-16 en PASS para las pantallas nuevas.
- P-1 sin ninguna ruta abierta de más; P-2 sin datos de más.
- L-5 sin diferencias entre `MAX(id)` y `MAX(seq)` (si las hay, es defecto de CA-5).
- RG-1 a RG-6 en verde.
- Ningún defecto BLOCKER ni CRITICAL, y los MAJOR decididos por el usuario.
- Limpieza comprobada: bases `restaurante_test_qa053_*` borradas tras confirmar el prefijo (`SHOW DATABASES LIKE 'restaurante\_test%'`); sin procesos ni puertos (3101 a 3106, 9301, Vitest); `git worktree list` solo con el checkout; `scratchpad/q053` borrado (sondas, copia de `main`, axe, capturas y logs); pestaña cerrada.

#### Decisiones que se piden con la aprobación del plan

1. **Sondas y axe-core.** Escribir y ejecutar las sondas en `scratchpad/q053/` (fuera del repositorio) y borrarlas al terminar; descargar `axe-core` 4.10.2 con `npm pack` al scratchpad, sin tocar ningún `package.json`. Sin esta autorización, axe se ejecutaría sobre jsdom (sin reglas de color ni de viewport) y CA-15 quedaría parcial.
2. **Copia de `main`** con `git archive` en el scratchpad para RG-2 y RG-5 (sin construir imágenes de Docker).
3. **Volumen sintético de R-1** (≈ 60 000 movimientos en una base `restaurante_test_qa053_perf`, borrada al terminar). Si no se autoriza, R-1 se limita a revisar la medición del desarrollo y el `EXPLAIN` sobre los datos de QA.

**Aprobación (2026-12-03).** Plan: "Aprobar el plan". Autorizaciones: "Sondas y axe-core (Recomendado)", "Copia de main (Recomendado)" y "Base de rendimiento (Recomendado)".

## QA Report

### PR 1: ronda 1 (2026-12-03, senior-qa)

#### Entorno

- Árbol de trabajo de `feature/REQ-F-053-reportes-inventario`, sin commit, base `main` en `9cd6cfa`. Copia de `main` con `git archive`, en el scratchpad.
- MySQL 8.4 local con dos bases de QA:
  - `restaurante_test_qa053_main`, preparada en este orden:
    - `migrate deploy` e `inventory:seed-dev` con el código de `main`;
    - el escenario de QA, también con el código de `main` y un reloj controlado:
      - 4 usuarios: administrador, gerente, Cocina y editor con Molotes;
      - 3 artículos de QA y 1 proveedor;
      - compras: una de costo 0, una revertida, una registrada a las 23:30 y otra registrada después de su fecha del hecho;
      - una merma a las 00:10, un ajuste que deja una existencia negativa, un consumo interno, un lote y un conteo aplicado;
    - después, `migrate deploy` de la rama.
  - `restaurante_test_qa053_perf`: 200 artículos y 60 000 documentos y movimientos repartidos en 366 días, con `ANALYZE TABLE`.
- Servidores de la rama arrancados con `env -i`, sin los `.env` locales, en los puertos 3101 a 3106: `api`, `inventory-manager` y un proxy de inyección de fallos. La `api` de `main` se levantó solo para RG-2 y R-5.
- Navegadores:
  - Chrome sin interfaz con CDP (puerto 9301) para axe-core 4.10.2. El paquete se obtuvo con `npm pack`, sha256 `9ea2d2d6…`, el mismo de REQ-F-051 y REQ-F-052.
  - Claude in Chrome para la revisión visual a 768 px.
- Todas las sondas estuvieron en el scratchpad. No se añadió ninguna prueba al repositorio ni se tocó código de producción.

#### Pruebas ejecutadas

| Prueba | Comando o acción | Resultado |
| --- | --- | --- |
| RG-1 | `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` desde `restaurante/` | Todos terminan con código 0. `lint`: «941 archivos revisados, sin datos privados» y ESLint sin avisos. `test`: api 59 archivos y 1308 pruebas; landing-pages 66 y 923; inventory-manager 22 y 329. |
| RG-1, duración | Los archivos nuevos o ampliados, ejecutados por separado | api (unitaria + kardex-api) 1,7 s; `prisma-inventory-reports` 3,5 s; `inventory-manager/.../inventory-reports` 1,15 s. Todos por debajo de 20 s. PASS |
| RG-2 | Mismas 14 peticiones a la `api` de `main` y a la de la rama sobre la misma base: Existencias con 6 filtros, Kardex de 2 artículos, documentos (lista, filtro y detalle), Por reordenar (lista y resumen) y opciones del Kardex | **14 de 14 respuestas idénticas byte a byte** (estado y cuerpo). El refactor de `valuedStock` y `stockTotals` no cambia nada. PASS |
| RG-5 | `CHECKSUM TABLE … EXTENDED` de las 32 tablas antes y después del `migrate deploy` de la rama; `information_schema.statistics`; `prisma migrate diff --from-config-datasource --to-schema` | Solo cambia `_prisma_migrations`. Están los 3 índices: `(type, occurred_on)`, `(recorded_at, id)` e `(item_id, recorded_at)`. `migrate diff`: «No difference detected». PASS |
| R-5 | Arranque de la `api` de `main` sobre la base ya migrada | Sin bandera se niega con `DATABASE_NEWER_THAN_CODE`, el comportamiento previsto. Con `DATABASE_ALLOW_NEWER_SCHEMA=true` arranca y responde (RG-2). PASS |
| P-1 (API) | 5 roles × 5 rutas | Administrador y gerente: 200. Cocina y editor: 403 `FORBIDDEN_ROLE`, sin ningún nombre ni importe en el cuerpo. Sin sesión: 401 `UNAUTHENTICATED`. 25 de 25 PASS |
| P-1 (pantallas) | 5 roles × 5 pantallas, con query | Administrador y gerente: 200. Cocina y editor: 403 sin datos. Sin sesión: 303 a `/acceso?next=` con la misma pantalla y su query. 25 de 25 PASS |
| P-2 | Opciones y logs | Los autores solo llevan `id` y `name`, sin correo, hash ni rol. Los logs de `api` y `inventory-manager` registran ruta, estado y duración, nunca la query, nombres ni cifras: 0 apariciones de `desde=`. PASS |
| F-1 | Subnavegación e índice | «Reportes» aparece para el administrador y el gerente, pero no para Cocina ni el editor. El índice enlaza los 4 reportes y `/inventario/por-reordenar` (200). PASS |
| F-2 / F-3 | Kardex filtrable contra SQL independiente | QA Masa en noviembre devuelve los ids exactos del SQL, en orden de registro, y hay movimientos fuera del rango. Saldo inicial 0 + Σ = saldo final 22, igual al SQL. Los filtros por tipo (merma, reversión), usuario (gerente), documento y categoría coinciden con el SQL. Columnas de RF-T5-2 completas y precisión 3/4/4. Total paginado y tamaño 50 correctos. PASS |
| F-3, paginación | Pantallas sobre la base de 60 000 movimientos | «Página 1 de 19» y Anterior/Siguiente conservan `desde`, `hasta`, `tipo` y `categoria`. La valorización al cierre conserva `fecha`. Con `pagina=9999`, «La última página es la 109» con enlace. PASS |
| F-4 / CA-3 | Movimiento registrado a las 23:30 del 25/11 y otro a las 00:10 del 26/11 (en la base: 05:30 y 06:10 UTC) | Cada uno cae en su día. PASS |
| L-1 | Compras registradas a las 23:59:59.999 del 29/11 y a las 00:00:00.000 del 30/11 | Kardex: una en cada día. Valorización al cierre del 29: 3 kg; al del 30: 4 kg. PASS |
| L-2 | `businessDayStart` en 10 casos: Nueva York (ambos cambios de horario), Madrid, Kolkata, Ciudad de México, cruce de año | 9 PASS. Santiago de Chile se aparta: ver OBS-3, sin efecto en `America/Mexico_City`. |
| F-5 / CA-4 | Valorización actual frente a Existencias | Totales idénticos (`5076.80 / -140.00 / 9`, tras la compra de CA-5). Σ subtotales por categoría y por tipo = total, en positivo, negativo y sin costo. Los datos incluyen negativos y sin costo. «Sin costo» siempre con valor `null`. PASS |
| F-6 / CA-5 | Valorización al cierre del 10/11, 25/11, 30/11 y 02/12, con todas las páginas, contra SQL `balance_after × avg_cost_after` del `MAX(seq)` | Coincide en los 4 días (cantidad, CPP y valor). PASS |
| CA-5, escritura posterior | Instantánea JSON de 5 reportes de días pasados; compra registrada hoy; instantánea otra vez | 5 de 5 idénticas. PASS |
| L-5 / QR-1 | `MAX(id)` frente a `MAX(seq)` por artículo en 4 fechas; pares con `id` y `seq` en orden distinto | Iguales en las 4 fechas y 0 pares en el orden de registro real (reversiones, lote y conteo incluidos). La desviación de DT-T5-5 no cambia el resultado: OBS-6. PASS |
| F-7 / CA-6 | Compras de noviembre | La compra registrada en diciembre con fecha del hecho 30/11 aparece. Importe = Σ `line_total` por documento, igual al SQL. La revertida va marcada (solo esa). Filtros por proveedor y por artículo exactos. PASS |
| F-8 / CA-6 | Evolución de QA Masa | 5 filas en orden cronológico. Variaciones: 20 → 25 da +5.0000 (+25.00 %). La revertida (100) va marcada y sin variación. La siguiente (22) compara con 25, no con la revertida: −3.0000 (−12.00 %). Con el rango desde el 14/11, la primera fila compara con la compra anterior, fuera del rango. PASS |
| L-6 | Compra anterior de costo 0 | Importe +30.0000, porcentaje `null`, sin error. PASS |
| N-1 a N-5 / CA-12 | 26 casos en la `api` | Fecha futura, desde > hasta, 367 días, `2026-02-30`, `03/12/2026`, `abc`, ids inexistentes, `0`, negativos y de 20 dígitos, tipo desconocido, páginas 0, −2, 1.5 y 100000, proveedor y fecha de valorización inválidos: todos 422 con `fields` en el parámetro correcto y sin datos. 366 días exactos, 29/02/2024 y un rango que cruza el año: 200. Ningún 500. PASS |
| N-2 | Precios de un padre, un Compuesto o un no inventariable, y de `abc`, `0`, `999999` y 20 dígitos | 404, y error en su campo en la pantalla (422). PASS |
| N-4 | Parámetro repetido (`desde` dos veces), parámetros desconocidos, `"><script>` en 5 campos | Repetido: 422 «Escribe una fecha válida.». Desconocidos: se ignoran. Script: escapado, nunca reflejado. PASS |
| N-5 / L-3 | Valorización anterior al primer movimiento, fecha = hoy, periodo vacío | Vacía con «No hay movimientos registrados hasta ese día…»; hoy = la actual (`date: null`); «No hay datos en este periodo». PASS |
| CA-12 (pantallas) | 422 de cada reporte | Error junto a su campo con `aria-invalid` y `aria-describedby` hacia el texto visible, resumen «Revisa los filtros: no se muestran datos.» y ninguna tabla. Página inválida: mensaje en el resumen. PASS |
| F-9 / CA-14 | Checksum de las 16 tablas `inventory*` antes y después de 2 pasadas completas de las sondas de la `api` y de las pantallas; `inventory:verify` | Checksums idénticos. `inventory_verify_ok artículos=23 movimientos=26 documentos=22`. PASS |
| F-10 / CA-16 | Ayudas de fecha de las 4 pantallas con fecha | Todas dicen «Formato dd/mm/aaaa.» y ninguna página de reportes contiene `AAAA-MM-DD`. PASS para las pantallas nuevas; ver OBS-5. |
| N-7 / CA-17 | Admin con la `api` detenida | Las 6 pantallas responden 503 «Servicio no disponible…», sin detalles internos. PASS |
| N-7 / CA-17 | `api` con MySQL en pausa (`docker pause`, 10 s) | 503 `DATABASE_UNAVAILABLE` «Servicio no disponible temporalmente.» en unos 5 a 6 s, sin detalles. El error se registra en el servidor con `code`. MySQL vuelve a «healthy» y la `api` responde 200 sin reiniciarse. PASS |
| N-7 (proxy) | Reportes en 503 desde la `api` | Pantallas en 503 con el mensaje común. PASS |
| QR-5 (proxy) | Solo `opciones` en 503 | Kardex, Valorización, Compras y Precios con artículo: 200 con sus datos. Precios sin artículo: 503. Las listas desplegables quedan vacías: OBS-1. |
| A-1 | axe-core 4.10.2 por CDP, 16 pantallas o estados × 360 y 1280 px (32 combinaciones) | **4 violaciones `landmark-unique` (moderate)** en Valorización (actual y al cierre del 25/11) a los dos anchos: **DEF-001**. Las otras 28 combinaciones dan 0, incluidas Existencias y Por reordenar como regresión. |
| A-2 / A-3 / A-4 | Estructura de 15 variantes (jsdom) | Un `h1`; tablas con `caption` y `th scope="col"`; `label` en cada control; errores asociados; formularios GET; estados con texto («Sin costo», «Negativo», «Revertida»). PASS |
| A-5 | Teclado con CDP a 360 px en Kardex con un artículo (45 Tab) | Orden lógico: salto al contenido, cabecera, subnavegación, aviso, «Todos los reportes», filtros, Filtrar, Quitar filtros, tabla desplazable (`tabindex=0`) y enlaces de la tabla. Foco visible (2 px, `rgb(234,179,8)`) en todos, salvo el botón nativo del calendario dentro de `input type=date`: igual en la compra existente, ver OBS-4. Sin trampas. Controles de 42 a 44 px de alto. PASS |
| A-6 | CDP con JavaScript desactivado | El Kardex filtrado por URL muestra sus filas, el `caption` y el formulario GET. PASS |
| RS-1 / RS-2 | `scrollWidth` frente a `innerWidth` y capturas | 360/360 y 1280/1280 en las 32 combinaciones, sin desbordamiento de página. A 360 px la tabla se desplaza dentro de su contenedor. Capturas a 360, 768 y 1280 px (CDP) y a 768 px con Claude in Chrome: textos sin cortes y aspecto coherente con Existencias y Documentos. PASS |
| U-1 | Encabezados | El Kardex dice «por fecha de registro (días de la hora del negocio)»; Compras, «por fecha del hecho»; la valorización al cierre, «Agrupado por la categoría y el tipo actuales del artículo». PASS |
| R-1 | 13 consultas por la `api` sobre 60 000 movimientos, media de 5 tras calentar | Kardex del mes 17,8 ms; 366 días página 40: 26,8 ms; última página (1200): 66,1 ms; por artículo 16,2 ms; por tipo 24,7 ms; por categoría 20,2 ms. Valorización actual 15,7 ms; al 30/06/2026: 27,0 ms. Compras del mes 9,8 ms; 366 días página 100: 39,6 ms; por artículo 17,9 ms. Precios 19,1 ms. Opciones 15,9 ms. Todas por debajo de 300 ms. PASS |
| R-1, `EXPLAIN` | SQL equivalente a las consultas | Rango de compras: `inventory_document_type_occurred_on_idx`. Último movimiento por artículo: índice que cubre la consulta. Último de un artículo: `(item_id, recorded_at)` hacia atrás. Rango del Kardex: el optimizador eligió un *skip scan* de `(item_id, recorded_at)` con `filesort` sobre los datos sintéticos (OBS-7). Ninguna recorre la tabla entera. |
| R-2 | Red y consola (CDP, sin axe) | 0 errores de consola. Sin JavaScript nuevo: `main.js`, `submit-guard.js` y `reorder.js` ya existían. `main.css` 28,6 kB sin comprimir. Los errores de CSP que aparecían con axe los provoca axe al leer la hoja de Google Fonts, no la página. PASS |
| RG-3 / RG-4 | Kardex por artículo, documentos, Por reordenar, aviso de la cabecera y subnavegación | Idénticos a `main` (RG-2). El aviso de reposición aparece también en los reportes. La subnavegación solo cambia en «Reportes». PASS |
| RG-6 | Landings y bot | Dentro de `npm test`: landing-pages (66 archivos) y api (incluidas las pruebas del bot) en verde. Las landings no se levantaron aparte, porque el PR no toca `landing-pages/src`. PASS |

#### Criterios de aceptación

| CA | Resultado | Evidencia |
| --- | --- | --- |
| CA-1 | PASS | P-1 (50 celdas) y F-1. |
| CA-2 | PASS | F-2 y F-3 contra SQL; saldo inicial + Σ = saldo final. |
| CA-3 | PASS | F-4 y L-1 (23:30, 23:59:59.999, 00:00 y 00:10). |
| CA-4 | PASS | F-5: totales = Existencias y Σ subtotales = total. |
| CA-5 | PASS | F-6 en 4 días contra SQL, instantáneas idénticas tras registrar hoy y L-5. |
| CA-6 | PASS | F-7, F-8 y L-6. |
| CA-12 | PASS | 26 casos en la `api` y 422 en su campo en las pantallas, sin datos parciales ni 500. |
| CA-14 | PASS | Checksums idénticos e `inventory:verify` en 0. |
| CA-15 (pantallas nuevas) | **FAIL** | axe marca `landmark-unique` en Valorización (DEF-001). Lo demás pasa: etiquetas, `caption`, `th`, errores accesibles, teclado, foco, 360 px y sin JavaScript. |
| CA-16 (pantallas nuevas) | PASS | «Formato dd/mm/aaaa.» en todas las ayudas de fecha de los reportes. |
| CA-17 | PASS | 503 con el mensaje común, sin detalles, con la `api` caída y con MySQL en pausa. |

#### Defectos encontrados

##### DEF-001

- **Severidad:** MINOR.
- **Criterio de aceptación afectado:** CA-15 («axe no marca violaciones»).
- **Descripción:** en Valorización, la sección de subtotales por categoría y la región desplazable de su tabla son dos landmarks `region` con el mismo nombre accesible, «Valor actual por categoría» (o «Valor al cierre del … por categoría»):
  - la sección `<section aria-labelledby="valuation-categories">` toma el nombre de su `h2`;
  - el contenedor `<div class="report-table" role="region" aria-labelledby="valuation-categories-caption">` lo toma del `caption`.

  En la tabla por tipo no ocurre, porque el `h2` dice «por tipo» y el `caption`, «por tipo de artículo».
- **Pasos para reproducir:**
  1. Abrir `/inventario/reportes/valorizacion` o `/inventario/reportes/valorizacion?fecha=2026-11-25` como administrador o gerente.
  2. Ejecutar axe-core 4.10.2.
- **Resultado esperado:** 0 violaciones.
- **Resultado actual:** 1 violación `landmark-unique` (impacto moderate), a 360 y a 1280 px. El nodo es `section[aria-labelledby="valuation-categories"]` y el relacionado, el `div.report-table[role=region]` del `caption` `valuation-categories-caption`.
- **Evidencia:** salida de axe por CDP, con `failureSummary` «The landmark must have a unique aria-label, aria-labelledby, or title to make landmarks distinguishable».
- **Impacto:** en la lista de landmarks de un lector de pantalla aparecen dos regiones con el mismo nombre y no se distinguen. La página se puede usar igual.
- **Recomendación:** que las dos regiones de la tabla por categoría tengan nombres distintos, como ya pasa en la tabla por tipo.

#### Observaciones (no bloquean; no son incumplimientos de un CA)

- **OBS-1. Opciones no disponibles.** Si solo falla `GET …/reportes/opciones`, Kardex y Compras muestran los datos, pero las listas de Artículo, Categoría, Usuario y Proveedor quedan con una sola opción («Todos»), sin aviso. El valor filtrado deja de aparecer seleccionado, así que, si se vuelve a enviar el formulario, el filtro se pierde en silencio. Precios sin artículo responde 503.
- **OBS-2. Validación por etapas.** Los errores de existencia (`articulo`, `categoria`, `usuario`, `documento`, `proveedor` inexistentes) solo se informan cuando los de formato (fechas, tipo, página) ya están corregidos. Se cumple CA-12 (error en su campo, 422 y sin datos), pero la primera respuesta no muestra todos los errores a la vez.
- **OBS-3. `businessDayStart` en zonas donde no existe la medianoche.** En Santiago de Chile (06/09/2026) y en La Habana (08/03/2026), el cambio de horario es a las 00:00. Ahí la función devuelve las 23:00 del día anterior y no la 01:00 del día pedido. No afecta a `America/Mexico_City`, que no tiene horario de verano desde 2022 y cuyos cambios eran a las 02:00, ni a las zonas de México con horario de verano (Tijuana, a las 02:00).
- **OBS-4. Foco en el botón del calendario.** Dentro de `input type=date`, el foco en ese botón nativo no muestra el indicador del input. Ya existía: pasa igual en la compra (`/inventario/documentos/nuevo/compra`).
- **OBS-5. Ayuda frente a máscara del control.** La máscara de `input type=date` depende del idioma del navegador. Claude in Chrome, en inglés, mostró `dd/mm/yyyy` mientras la ayuda dice «dd/mm/aaaa». En un navegador en español coinciden. Es para la lista de revisión manual del PR 3 (OBS-32).
- **OBS-6. DT-T5-5 frente a la implementación.** La técnica dice `MAX(seq)`; el código usa `MAX(id)`. Son equivalentes porque `id` y `seq` crecen juntos por artículo: L-5 da 0 pares en otro orden. Con un reloj que retrocede, ambos toman el último registrado (R-2, aceptado). Conviene alinear la documentación o el código.
- **OBS-7. Plan del rango del Kardex.** Con los datos sintéticos, MySQL eligió *skip scan* sobre `(item_id, recorded_at)` con `filesort` en lugar de `(recorded_at, id)`. Los tiempos siguen muy por debajo del objetivo (66 ms en la última página de 366 días). Es para vigilar con datos reales, no para cambiar ahora.
- **Corrección de la sonda.** `tipo=venta` devuelve 200 vacío porque `venta` es un tipo declarado en `MOVEMENT_TYPES` (para E2). No es un defecto; un tipo desconocido (`xyz`, `VENTA`) da 422.

#### Regresión

Existencias, el Kardex por artículo, los documentos, Por reordenar y su resumen dan respuestas idénticas byte a byte a `main` (RG-2). La subnavegación de los 4 roles solo cambia en «Reportes». La migración es aditiva y sin deriva, y la imagen anterior funciona con `DATABASE_ALLOW_NEWER_SCHEMA`. Toda la suite está en verde. Existencias y Por reordenar dan 0 violaciones de axe a 360 y 1280 px. Sin regresión.

#### Responsive

Sin desbordamiento horizontal a 360, 768 y 1280 px. A 360 px las tablas se desplazan dentro de su contenedor, que se puede enfocar con el teclado. El formulario se apila en una columna y los textos no se cortan.

#### Accesibilidad

Pasa todo menos DEF-001: `h1` único, landmarks, etiquetas, `caption` y `th scope`, errores con `aria-invalid` y `aria-describedby`, estados en texto, teclado con foco visible (salvo OBS-4) y sin JavaScript.

#### UX/UI

Las pantallas siguen el sistema visual del admin (PV-8), igual que Existencias y Documentos: cabecera, subnavegación, tarjeta de filtros, tablas, avisos y paginación. Cada encabezado dice qué fecha usa y la nota de P-T1-3 está presente.

#### Performance

Ningún reporte pasa de 70 ms de media con 60 000 movimientos. Las consultas usan los índices nuevos (OBS-7). No hay JavaScript ni peticiones nuevas, y la consola queda limpia.

#### SEO

No aplica: es el admin interno.

#### Pendientes de revisión manual

- VoiceOver y la lista de revisión manual siguen previstos para el PR 3 (PV-T5-10).
- La revisión visual con Claude in Chrome solo se hizo a 768 px. Lo demás se cubrió con capturas por CDP a 360, 768 y 1280 px.

#### Limpieza

- Bases `restaurante_test_qa053_main` y `restaurante_test_qa053_perf` borradas, tras confirmar el prefijo. `SHOW DATABASES LIKE 'restaurante\_test%'` queda vacío.
- Procesos detenidos: `api` (rama, `main` y perf), `inventory-manager` (3 instancias), el proxy y Chrome sin interfaz. Ningún puerto 3101 a 3106 ni 9301 a la escucha, y ningún proceso `src/server.ts`, `vitest`, `proxy.ts` ni `remote-debugging`.
- `git worktree list`: solo el checkout.
- MySQL de desarrollo en «healthy» después del `docker pause` y el `unpause` de N-7.
- Pestañas de Claude in Chrome cerradas: el grupo quedó vacío.
- `scratchpad/q053` borrado: copia de `main`, sondas, axe-core, perfil de Chrome, capturas y logs.
- `git status`: solo los cambios del desarrollo y este ticket.

#### Resultado final

QA_REJECTED: CA-15 falla por DEF-001 (MINOR). Para revalidar en la ronda 2:

- axe en Valorización (actual y al cierre) a 360 y 1280 px;
- la estructura de esa pantalla;
- `npm test`, `lint` y `typecheck` si cambia código.

### PR 1: ronda 2 (2026-12-03, senior-qa)

Revalidación de la corrección de DEF-001, aprobada por el usuario: "Aprobar y repetir QA". La corrección se describe en "Correcciones tras QA (ronda 1)".

#### Qué cambió

- `inventory-manager/src/views/inventory-reports.ts`: el `caption` de la tabla por categoría pasa a ser «`<Valor actual | Valor al cierre del dd/mm/aaaa>`: subtotales por categoría».
- `inventory-manager/tests/integration/inventory-reports.test.ts`: se actualiza el texto esperado del `caption`.

No cambia nada más del PR (no hay commits; se comprobó contra el diff descrito y con `git status`: 46 entradas, las mismas de la ronda 1).

#### Entorno

- Base nueva `restaurante_test_qa053r2`, preparada con el código de la rama:
  - `migrate deploy` e `inventory:seed-dev`;
  - un gerente de QA;
  - tres artículos de QA con compras, una existencia negativa, una compra revertida y una merma, registradas el 20/11 y el 25/11 con reloj controlado.
- `api` e `inventory-manager` de la rama, arrancados con `env -i` en los puertos 3101 y 3102.
- Chrome sin interfaz con CDP en el puerto 9301.
- axe-core 4.10.2 obtenido con `npm pack`; sha256 `9ea2d2d6917da998…`, el mismo de la ronda 1.

#### Pruebas ejecutadas

| Prueba | Resultado |
| --- | --- |
| `npm run build:css` / `typecheck` / `lint` | 0 / 0 / 0. `lint`: «941 archivos revisados, sin datos privados.» y ESLint sin avisos. |
| `npm test` | Código 0. api: 59 archivos y 1308 pruebas; landing-pages: 66 y 923; inventory-manager: 22 y 329. |
| DEF-001, con el mismo escenario de la ronda 1: axe por CDP en Valorización actual, al cierre del 25/11 y del 20/11, a 360 y 1280 px | **0 violaciones**. Las regiones se llaman distinto: «Valor actual por categoría» (sección) frente a «Valor actual: subtotales por categoría» (tabla). Lo mismo «Valor al cierre del 25/11/2026 por categoría» frente a «…: subtotales por categoría». Ningún nombre de región duplicado. PASS |
| Estructura de Valorización | Un `h1`, tablas con `caption` y `th scope="col"`, sin desbordamiento (360/360 y 1280/1280). Los tres `caption` son distintos. También sin violaciones ni duplicados con la valorización vacía (2020-01-01), con el 422 (2026-02-30) y en la página 2. PASS |
| Regresión de accesibilidad: índice, Kardex (rango, artículo, vacío y 422), Compras (con datos y 422), Precios (sin artículo, con datos y 422), Existencias y Por reordenar, a 360 y 1280 px | **0 violaciones en 36 combinaciones** (18 pantallas o estados × 2 anchos). Un `h1` y sin desbordamiento en todas. PASS |

#### Criterios de aceptación

| CA | Resultado |
| --- | --- |
| CA-15 (pantallas nuevas) | **PASS**: axe en 0 en todas las pantallas de reportes. Etiquetas, `caption`, `th`, errores accesibles, teclado, foco, 360 px y sin JavaScript ya se comprobaron en la ronda 1, y el cambio de texto del `caption` no les afecta. |
| CA-1 a CA-6, CA-12, CA-14, CA-16 (pantallas nuevas) y CA-17 | PASS en la ronda 1. El cambio es solo de texto en una vista. La regresión de código queda cubierta con `npm test`, `lint` y `typecheck` en verde. |

#### No repetido y por qué

El cambio solo toca el texto de un `caption` en la vista de Valorización y la prueba que compara ese texto. Por eso no se repitieron:

- la matriz de permisos;
- las sondas de cifras contra SQL (CA-2 a CA-6);
- los filtros inválidos;
- CA-14;
- la API caída;
- el rendimiento;
- la migración y la comparación con `main`;
- el teclado y la prueba sin JavaScript.

Ninguna de esas pruebas comprueba lo que cambió. `npm test` se repitió completo porque cambió código.

#### Defectos

- DEF-001: corregido y verificado.
- Ningún defecto nuevo.
- OBS-1 a OBS-7 siguen anotadas, sin cambios por indicación del usuario.

#### Limpieza

- Base `restaurante_test_qa053r2` borrada. `SHOW DATABASES LIKE 'restaurante\_test%'` queda vacío, incluidas las bases temporales de `npm test`, que se borraron solas al terminar.
- `api`, `inventory-manager` y Chrome sin interfaz detenidos. Ningún puerto 3101 a 3106 ni 9301 a la escucha, y ningún proceso `src/server.ts`, `vitest` ni `remote-debugging`.
- `git worktree list`: solo el checkout.
- Borrados `scratchpad/q053r2` (axe, sondas, perfil de Chrome y logs) y los logs `r2-*`.
- No se abrieron pestañas de Claude in Chrome en esta ronda.

#### Resultado final

QA_APPROVED

## Historial de cambios

### Versión 1

Descripción inicial, con las decisiones PV-T5-1 a PV-T5-11 (respuestas textuales del usuario en "Decisiones del usuario").

- 2026-12-03, business-analyst: aprobada por el usuario con la cita textual "Apruebo la versión 1". Persistida en `backlog/` con estado `APPROVED`. Siguiente paso: revisión técnica de senior-fullstack.

### Revisión técnica (senior-fullstack)

- 2026-12-03, senior-fullstack: revisión técnica T1 hecha sobre `main` (`9cd6cfa`). Se añaden "Revisión técnica" (DT-T5-1 a DT-T5-15, impacto por paquete, rendimiento y riesgos R-1 a R-5) y el "Technical Action Plan" en 3 PR verticales. Quedan cuatro preguntas para el usuario (P-T1-1 cuadre de CA-13, P-T1-2 redondeo de CA-7, P-T1-3 categoría en la valorización a una fecha, P-T1-4 autorización de `.claude/CLAUDE.md` §8). Estado: `NEEDS_TECHNICAL_CLARIFICATION`. NotebookLM no disponible en la sesión (sin consulta).
- 2026-12-03, senior-fullstack: el usuario responde P-T1-1 a P-T1-4 con la opción A (citas textuales en "Decisiones del usuario"). Se reescriben CA-7 y CA-13, se ajustan DT-T5-5, DT-T5-7, R-3 y el Technical Action Plan. Estado: `NEEDS_TECHNICAL_PLAN_APPROVAL`.
- 2026-12-03, senior-fullstack: el usuario aprueba el Technical Action Plan ("Aprobar el plan"). Rama `feature/REQ-F-053-reportes-inventario` desde `main` (`9cd6cfa`); el ticket pasa a `in-progress/` con estado `IN_PROGRESS` (el archivo no estaba versionado: se movió con `mv`, no con `git mv`). Empieza el PR 1.
- 2026-12-03, senior-fullstack: PR 1 implementado (índices, Kardex filtrable, valorización actual y al cierre, compras y precios, índice «Reportes» y permisos). typecheck, lint y `npm test` en verde, con la medición de rendimiento como evidencia. Sin commit. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.

### QA (senior-qa)

- 2026-12-03, senior-qa: el usuario aprueba la implementación del PR 1 ("Aprobar e ir a QA"). Se añade el "QA Action Plan" del PR 1 (ronda 1): CA-1 a CA-6, CA-12, CA-14, CA-17 y la parte de CA-15 y CA-16 de las pantallas nuevas, con matriz de roles, sondas en el scratchpad, axe por CDP a 360 y 1280 px, regresión de Existencias contra `main`, migración sobre datos y medición de rendimiento. Riesgo destacado QR-1 (`MAX(id)` frente a `MAX(seq)` de DT-T5-5). Sin ejecutar pruebas. NotebookLM sin herramientas en la sesión (no se consultó). Estado: `NEEDS_QA_PLAN_APPROVAL`.
- 2026-12-03, senior-qa: el usuario aprueba el QA Action Plan ("Aprobar el plan") y las tres autorizaciones (sondas y axe-core, copia de `main`, base de rendimiento). Ronda 1 ejecutada:
  - CA-1 a CA-6, CA-12, CA-14, CA-16 (pantallas nuevas) y CA-17 en PASS;
  - CA-15 en FAIL por DEF-001 (MINOR: axe `landmark-unique` en Valorización);
  - 7 observaciones;
  - limpieza comprobada.

  Estado: `QA_REJECTED`.
- 2026-12-03, senior-fullstack: corrige DEF-001 de la ronda 1 de QA (el `caption` de la tabla por categoría de Valorización tiene ahora un nombre distinto del de su sección). Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.
- 2026-12-03, senior-qa: ronda 2 del QA del PR 1, tras la aprobación del usuario de la corrección de DEF-001 ("Aprobar y repetir QA"):
  - axe-core 4.10.2 en 0 violaciones en 36 combinaciones, entre ellas Valorización actual y al cierre a 360 y 1280 px, sin regiones con nombre duplicado;
  - `build:css`, `typecheck`, `lint` y `npm test` en 0;
  - limpieza comprobada.

  Estado: `QA_APPROVED`.
- 2026-12-03, senior-fullstack: commit `c382e71` (`feat: añade los reportes del inventario de movimientos, valorización, compras y precios`) y PR #218 (https://github.com/orvigas/negocio/pull/218) hacia `main`. Estado: `READY_FOR_MERGE`, pendiente de que el CI quede en verde.
