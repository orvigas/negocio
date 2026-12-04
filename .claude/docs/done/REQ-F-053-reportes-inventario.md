# REQ-F-053 — T5 de la épica de inventario: reportes de inventario (Kardex filtrable, valorización, compras y precios, mermas, consumo de insumos clave y escandallos) y cierre de E1

## Estado

DONE. Los tres PR están mergeados en `main`:

- PR 1 (#218): merge `173a279`, CI ejecución 47215135725.
- PR 2 (#219): merge `844d370`, CI ejecución 47250226346.
- PR 3 (#220): merge `5521664`, CI ejecución 47282138788.

En los tres, el CI del PR listo dejó `calidad`, `docker`, `auditoria` y `pruebas` en `pass`. Con este ticket se cierra la épica de inventario (E1): REQ-F-049 está en `done/`, con la hoja de ruta v7.

Quedan abiertas, para un ticket aparte si el usuario lo pide:

- DEF-004: la fila «Total (valor)» de Consumo no muestra «N líneas sin costo» cuando solo faltan algunas.
- OBS-1 a OBS-4, OBS-6 y OBS-7 (PR 1).
- OBS-33 y OBS-34 (PR 3).

La lista de revisión manual del usuario sigue pendiente (ver «Implementation Result → PR 3»):

- VoiceOver;
- OBS-5, el formato del control de fecha según el idioma, en Safari y Firefox;
- OBS-31, el `datalist` en un teléfono real.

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

### PR 2: pérdidas y consumo

#### Rama

`feature/REQ-F-053-reportes-inventario-mermas-consumo`, creada desde `main` (`173a279`). Sin commit ni PR.

#### Cambios realizados

- **Marca «Insumo clave» (RF-T5-7).**
  - Columna `inventory_item.key_input` (`BOOLEAN NOT NULL DEFAULT false`), con la migración `20261204120000_inventario_insumo_clave` (`ALTER TABLE ... ADD COLUMN ..., ALGORITHM=INSTANT`, sin `CREATE TABLE`).
  - Dominio (`item-schema.ts`, `inventory-repository.ts`): `keyInput` en el artículo, en el alta y en la edición, y en el historial (antes y después).
    - Un padre la rechaza: «Un artículo padre no lleva la marca: va en cada variante.»
    - Un Compuesto la rechaza: «Un Compuesto no puede ser insumo clave.»
    - Un valor que no sea booleano da error en el campo `keyInput`.
    - Una variante se valida con el tipo que hereda.
    - La importación de datos maestros no marca nada.
    - Filtro `keyInput` en la lista de artículos.
  - API: `keyInput` va con los datos de costos (`COST_FIELDS`), así que solo administrador y gerente lo escriben; Cocina y el editor ya reciben 403 en el catálogo. La lista se filtra con `clave=si`.
  - Admin:
    - casilla «Insumo clave» con ayuda en el formulario (no aparece en el padre);
    - fila en la ficha;
    - «Sí/No» en el historial;
    - filtro «Solo insumos clave» en la lista.
- **Lectura agregada** `sumMovements` (`inventory-store.ts`, store en memoria y `prisma-inventory-reports.ts`): un `groupBy` por artículo sobre `inventory_movement`.
  - Filtra por tipo de documento y fecha del hecho (`occurred_on`), motivo, signo de la cantidad, artículo, categoría, autor y solo insumos clave.
  - Las reversiones se seleccionan con `reverses` (el tipo y el motivo son los del documento revertido).
  - Devuelve Σ cantidad, Σ `line_total`, líneas y líneas sin importe, en `bigint` exacto.
- **Mermas (RF-T5-5)**: `reports.waste`, `GET /api/v1/admin/inventario/reportes/mermas` y la pantalla `/inventario/reportes/mermas`.
  - Filtros: `desde`, `hasta` (fecha del hecho; por defecto, el mes en curso; máximo 366 días), `articulo`, `categoria`, `motivo` y `usuario`.
  - Filas por motivo y artículo: cantidad en la unidad base y valor al costo de salida.
  - Cada fila se redondea una vez (Σ exacta de `line_total` con signo, salidas menos reversiones). Los subtotales por motivo, la suma por artículo y el total suman las filas (P-T1-2).
  - Las líneas sin costo se dicen con texto. Cada fila enlaza a «Ver en el Kardex» (artículo, tipo merma y rango).
- **Consumo de insumos clave (RF-T5-6, DT-T5-8)**: `reports.consumption`, `GET .../reportes/consumo` y la pantalla `/inventario/reportes/consumo`, con filtros de rango (fecha del hecho) y categoría.
  - Solo artículos marcados: los vigentes y los inactivos con movimientos en el rango.
  - Columnas:
    - producción: salidas de los lotes; la entrada del Intermedio no cuenta;
    - merma;
    - consumo interno;
    - venta: «Sin datos (llega con Ventas)»;
    - total = producción + merma + consumo interno;
    - diferencias de ajuste y conteo, netas con signo y aparte del total.
  - Las reversiones cuentan en su periodo, con signo contrario y en la columna del tipo revertido.
  - Excluye el saldo inicial, las compras y las devoluciones a proveedor.
  - Un insumo clave no inventariable sale en 0 con la nota «No lleva existencias: su consumo es 0.».
- Contratos (`inventory-reports.ts`, `admin-client.ts`), rutas de la API y del admin, índice «Reportes» con «Mermas» y «Consumo de insumos clave», y el doble de la API del admin.

#### Criterios de aceptación

- **CA-7. Cumplido.** Lo prueba `api/tests/unit/inventory-reports.test.ts` («mermas»):
  - Σ por artículo = Σ por motivo = total (41.66);
  - la merma revertida en el periodo queda en 0.000 / 0.00;
  - la revertida en diciembre no cambia noviembre y resta −1.000 / −3.33 en diciembre.

  Se repite sobre MySQL en `landing-pages/tests/integration/prisma-inventory-reports.test.ts`, con los filtros de categoría y autor.
- **CA-8. Cumplido.** Con un lote, una merma, un consumo interno, una devolución a proveedor y una diferencia de conteo:
  - cada importe cae en su columna;
  - total 4.500 kg / $90.00;
  - la devolución no aparece y las diferencias van aparte (−0.500 / −10.00);
  - el artículo sin marca no aparece;
  - `sale` siempre es `null`;
  - el insumo no inventariable sale en 0 con la nota.
- **CA-9. Cumplido.**
  - El historial guarda autor y antes/después al activar y al quitar la marca.
  - Un padre, un Compuesto y un valor no booleano dan error en `keyInput`; en el admin, el error sale en su campo.
  - Cocina y el editor no la cambian: el catálogo les responde 403, como prueban las pruebas existentes CA-18 de REQ-F-052 y CA-10 de REQ-F-049.
- **CA-13. Cumplido.** En la prueba unitaria de consumo:
  - el valor de merma = Σ exacta de los movimientos de merma con fecha del hecho en el rango;
  - con fecha del hecho = fecha de registro, el total de Mermas y el consumo interno del Kardex filtrable dan lo mismo.
- **CA-12 (filtros nuevos).** Cumplido para las rutas nuevas: un motivo o un usuario inválido y una categoría inexistente dan 422 en su parámetro; en el admin, el error sale en su campo, sin tabla.
- **CA-15 (pantallas nuevas).**
  - Cumplido en el código: formularios GET con etiquetas, tablas con `caption` y `th`, estados con texto y sin JavaScript.
  - Queda para el QA: axe, el teclado y la lectura a 360 px en navegador.
- **CA-1 (rutas nuevas).** Cocina y el editor reciben 403 `FORBIDDEN_ROLE` sin datos; sin sesión, 401.

#### Validaciones ejecutadas

- `npm run build:css`: 0.
- `npm run typecheck`: 0.
- `npm run lint`: 0 (`check-private-data`: 966 archivos sin datos privados; ESLint sin avisos).
- `npm test`: 0.
  - landing-pages: 59 archivos, 1311 pruebas.
  - api: 66 archivos, 924 pruebas.
  - inventory-manager: 22 archivos, 333 pruebas.
- `npm run db:migrate` local con la migración nueva y `prisma migrate diff` vacío. La prueba de colación de migraciones pasa.
- Limpieza:
  - en el MySQL local no queda ninguna base `restaurante_test*` (solo `restaurante` y `restaurante_shadow`);
  - no quedan procesos de Vitest;
  - `git worktree list` muestra solo el principal;
  - se borraron los temporales del scratchpad.

#### Archivos afectados

- Dominio y datos:
  - `packages/core/inventory/{item-schema,inventory-repository,inventory-store,memory-inventory-store,master-import,report-repository}.ts`;
  - `packages/db/prisma/schema.prisma` y `packages/db/prisma/migrations/20261204120000_inventario_insumo_clave/migration.sql`;
  - `packages/db/src/{prisma-inventory-store,prisma-inventory-reports}.ts`.
- Contratos: `packages/contracts/{inventory,inventory-reports,admin-client}.ts`.
- API: `api/src/admin/{inventory-routes,inventory-report-routes,router}.ts`.
- Admin: `inventory-manager/src/{routes.ts,controllers/inventory.ts,controllers/inventory-reports.ts,views/inventory.ts,views/inventory-reports.ts}`.
- Pruebas funcionales:
  - `api/tests/unit/inventory-reports.test.ts`: CA-7, CA-8, CA-9 y CA-13;
  - `api/tests/integration/admin-inventory-api.test.ts`: `keyInput` y `clave`;
  - `api/tests/integration/admin-inventory-kardex-api.test.ts`: permisos y 422 de las rutas nuevas;
  - `landing-pages/tests/integration/prisma-inventory-reports.test.ts`: `sumMovements` y `key_input` sobre MySQL;
  - `inventory-manager/tests/integration/inventory.test.ts`: casilla, ficha, filtro y error;
  - `inventory-manager/tests/integration/inventory-reports.test.ts`: pantallas de Mermas y Consumo.
- Ajustes por el campo nuevo:
  - en los fixtures de `inventory-manager/tests/integration/{inventory-counts,inventory-kardex-forms,inventory-kardex-views,inventory-recipes}.test.ts`;
  - en los dobles `inventory-manager/tests/support/{api-double-inventory,api-double-reports}.ts`.

#### Riesgos o pendientes

- **Consultas por reporte.** Mermas hace hasta 20 `groupBy` (5 motivos × directo/reversión × signo) y Consumo, 14. Todas son agregadas, en paralelo y por el índice `(type, occurred_on)` del documento. No se midió el tiempo con volumen sintético en este PR; queda como evidencia para el QA si se pide.
- **Rango y fecha.** Mermas y Consumo usan la fecha del hecho. «Ver en el Kardex» abre el Kardex filtrable, que usa la fecha de registro, y la pantalla lo avisa.
- **Navegador.** La revisión con axe, el teclado y la lectura a 360 px no se hicieron en navegador; quedan para el QA.
- **NotebookLM.** No se consultó en esta sesión.
- **OBS abiertas.** Ninguna está cubierta por el plan del PR 2 y ninguna se tocó: OBS-1, OBS-2, OBS-3, OBS-4, OBS-5 (prevista para el PR 3 con OBS-32), OBS-6 y OBS-7.


#### Correcciones de la ronda 1 de QA (QA_REJECTED)

Decisiones del usuario: QR-2 «A: dejarlo como el Kardex (Recomendado)» y DEF-003 «A: en este PR (Recomendado)».

- **DEF-002 (CRITICAL). Corregido.** Antes, Consumo clasificaba una reversión por el signo de su propio movimiento. Ahora usa el signo del movimiento que revierte (`MovementSumQuery.sign`; la reversión lleva el signo contrario) y la resta en esa columna:
  - la reversión de una salida (merma, consumo interno o ingredientes de un lote) resta en su columna;
  - la reversión de la entrada del Intermedio de un lote queda fuera, igual que su entrada.

  El cambio está en el store en memoria (`memory-inventory-store.ts`), en Prisma (`prisma-inventory-reports.ts`, `sumMovements`) y en el signo del importe (`signedSums` de `report-repository.ts`). Mermas pide ahora solo las salidas y sus reversiones: el resultado no cambia y pasa de 20 a 10 consultas agregadas.
  - **Prueba unitaria.** Se amplió «CA-8 y CA-13» de `api/tests/unit/inventory-reports.test.ts` con:
    - una merma, un consumo interno y un lote revertidos en el mismo periodo, que quedan netos en 0; el Intermedio no tiene producción;
    - la merma de Consumo igual a Mermas de los insumos clave;
    - el cuadre exacto contra los movimientos con sus reversiones, y contra el Kardex filtrable (mermas menos reversiones de mermas);
    - reversiones del 02/12 del consumo interno y del lote del 10/11: noviembre no cambia, y diciembre muestra producción −3.000 kg / −$60.00 y consumo interno −0.500 kg / −$10.00, con el Intermedio en 0.
  - **Prueba sobre MySQL.** Se añadió la aserción equivalente en `landing-pages/tests/integration/prisma-inventory-reports.test.ts`:
    - un consumo interno revertido en el periodo queda neto en 0;
    - la merma de Consumo es igual a Mermas de los insumos clave;
    - una merma revertida el 02/12 resta −1.000 kg / −$3.33 en diciembre, sin cambiar noviembre.
  - **Mutación.** Con la clasificación anterior, fallan 2 pruebas unitarias en memoria y 1 sobre MySQL.
- **DEF-003 (MINOR). Corregido.**
  - El dominio cuenta las líneas de cada celda (`lines`).
  - La API devuelve `value: null` cuando todas las líneas de la celda son sin costo. Aplica a las filas, los subtotales por motivo, la suma por artículo y el total de Mermas, y a cada columna y total de Consumo. El contrato admite `null`.
  - El admin muestra «Sin costo» en esas celdas, en lugar de «$0.00». Si solo faltan algunas líneas, se mantienen el importe y el aviso «N líneas sin costo».
  - Pruebas:
    - `api/tests/integration/admin-inventory-kardex-api.test.ts`: caso nuevo «RN-T5-5 (DEF-003)»;
    - `inventory-manager/tests/integration/inventory-reports.test.ts`: filas «Sal sin costo» en Mermas y Consumo.
- **QR-2. Filtro por usuario en Mermas.** Se deja como en el Kardex filtrable: filtra por el autor del documento del periodo. Con un usuario, salen las mermas que registró y, aparte, las reversiones que hizo. Las de otros autores no se netean. No hay cambio de código.

Validaciones de la corrección:

- `npm run build:css`: 0.
- `npm run typecheck`: 0.
- `npm run lint`: 0 (966 archivos sin datos privados).
- `npm test`: 0.
  - api: 59 archivos, 1312 pruebas.
  - landing-pages: 66 archivos, 924 pruebas.
  - inventory-manager: 22 archivos, 333 pruebas.
- Limpieza:
  - en el MySQL local no queda ninguna base `restaurante_test*`;
  - no quedan procesos de Vitest ni de Chrome;
  - `git worktree list` muestra solo el principal;
  - el scratchpad está vacío.

No se tocaron las demás observaciones del QA Report del PR 2 ni OBS-1 a OBS-7.

Archivos de la corrección:

- `packages/core/inventory/{inventory-store,memory-inventory-store,report-repository}.ts`
- `packages/db/src/prisma-inventory-reports.ts`
- `packages/contracts/inventory-reports.ts`
- `api/src/admin/inventory-report-routes.ts`
- `inventory-manager/src/views/inventory-reports.ts`
- las 4 pruebas citadas arriba

### PR 3: escandallos y cierre

#### Rama

`feature/REQ-F-053-reportes-inventario-escandallos`, creada desde `main` (`844d370`). Sin commit ni PR.

#### Cambios realizados

- **Escandallos (RF-T5-8, RN-T5-6, DT-T5-10).**
  - Dominio (`report-repository.ts`): `costSheets({ date, type, page })` y `costSheet(itemId, { date })`.
  - Hoy (fecha vacía u hoy) usa `loadCostCatalog`, el mismo cálculo de la pantalla de la receta. Se exportó la función privada `loadCatalog` de `recipe-repository.ts` con ese nombre. CA-10 se cumple por construcción.
  - Un día pasado construye un `CostCatalog` al cierre de ese día (hora del negocio) y lo pasa a la misma calculadora `createCostCalculator`, con el mismo orden de costeo y la misma explosión. El catálogo lleva:
    - las versiones vigentes en ese instante;
    - el CPP del último movimiento anterior;
    - por artículo, el costo de referencia, el inventariable y el tipo de esa fecha: el `before` del primer cambio posterior del historial;
    - nada de los artículos creados después;
    - los nombres actuales.
  - Lista: Compuestos y, con `tipo=intermedio`, Intermedios, con versión, costo total, rendimiento y costo por unidad base (4 decimales), 50 por página. Detalle: por ingrediente, con cantidad bruta, costo unitario, fuente e importe.
  - «Sin costo» indica cuántos ingredientes lo impiden (lista) y cuáles (detalle).
  - Un platillo sin receta en esa fecha no aparece en la lista, y su detalle lo dice.
- **Store** (`inventory-store.ts`, en memoria y Prisma): `recipeVersionsAt(at)` (`valid_from < at` y `valid_to` nula o `>= at`) e `itemChangesSince(at)` (historial de artículos con `at >= at`, en orden). Sin índices nuevos: es una consulta de cientos de filas, como prevé DT-T5-10.
- **API.**
  - `GET /api/v1/admin/inventario/reportes/escandallos?fecha=&tipo=&pagina=` y `GET .../escandallos/:id?fecha=`, con permiso `manage`.
  - Un filtro inválido da 422 en su parámetro.
  - Un artículo que no es Compuesto ni Intermedio, o que no existe, da 404.
  - Contratos: `costSheetListResponseSchema`, `costSheetDetailResponseSchema` y 2 métodos del cliente.
- **Admin:** pantallas «Escandallos» (`/inventario/reportes/escandallos` y `/inventario/reportes/escandallos/:id`), con formulario GET, tablas con `caption` y `th`, y sin JavaScript. El índice «Reportes» las enlaza antes de «Por reordenar».
- **OBS-32 (RF-T5-9, DT-T5-15).**
  - La ayuda de la fecha del hecho de los documentos y del lote dice «Formato dd/mm/aaaa. Hoy o hasta 31 días atrás (desde el dd/mm/aaaa); nunca una fecha futura.».
  - `dayText` y `DATE_HELP` quedan en un solo lugar (`views/inventory-kardex.ts`); antes había dos copias de `dayText`.
  - `readOccurredOn` deja de citar `AAAA-MM-DD`: «Escribe la fecha.» y «Escribe una fecha válida.».
  - Los reportes ya decían «Formato dd/mm/aaaa.».
- **Cierre de E1 (RF-T5-10, CA-18).**
  - `restaurante/docs/arquitectura.md`:
    - árbol de `core/inventory` y módulo `report-*`;
    - sección «Reportes del inventario (REQ-F-053, T5)»;
    - T4, T5 y la hoja de ruta v7 en el paso 5.
  - REQ-F-049: hoja de ruta v7 (T1, T2, T3 → T4 → T5 → E2), estado `DONE`, alcance de T2 y T5, y tabla de épicas. El ticket pasó de `in-progress/` a `done/` con `git mv`.
  - `.claude/CLAUDE.md` §8: una sola línea nueva sobre los reportes del inventario (administrador y gerente) y la marca «Insumo clave», según P-T1-4. Nada más en ese archivo (`git diff --stat`: 1 inserción).

#### Lista de revisión manual (la hace el usuario; no bloquea)

- **OBS-31.** El `datalist` de artículos de los formularios del Kardex, en un teléfono real (iOS Safari y Android Chrome): que se pueda elegir un artículo escribiendo parte del nombre.
- **VoiceOver (Y3 de T2).** Una muestra con VoiceOver en macOS o iOS:
  - la tabla de un reporte (se anuncian `caption` y encabezados);
  - el formulario de filtros con un error (se anuncia el mensaje del campo);
  - la receta de un platillo.
- **OBS-5 (con OBS-32).** La máscara de `input type=date` depende del idioma del navegador. Con el navegador en español, comprobar que el control muestra dd/mm/aaaa, como dice la ayuda. En inglés puede mostrar `dd/mm/yyyy` o `mm/dd/yyyy`; la ayuda no lo puede controlar.

#### Criterios de aceptación

- **CA-10. Cumplido.** En `api/tests/unit/inventory-reports.test.ts` («escandallos»), cada escandallo de hoy da el mismo total y costo por unidad que `recipes.getRecipe` (4 decimales). La prueba sobre MySQL lo repite (`landing-pages/tests/integration/prisma-inventory-reports.test.ts`).
- **CA-11. Cumplido.**
  - Al 10/11 usa la versión 1 y no la 2 del 20/11, el CPP 20 y no el 30 posterior, y el costo de referencia 10 y no el 20 editado después: 2.5000 por pieza.
  - La Quesadilla dice «Sin costo» con la Salsa que lo impide.
  - La Torta, creada después, no aparece.
  - Sobre MySQL, una versión guardada a las 23:30 del 10/11 cuenta en ese cierre, y los cambios de las 00:10 del 11/11 no.
- **CA-16. Cumplido.**
  - Las ayudas de fecha del inventario dicen «Formato dd/mm/aaaa.», y la de la fecha del hecho da el mínimo en ese formato. Lo prueba `inventory-manager/tests/integration/inventory-kardex-forms.test.ts`.
  - Ningún mensaje de validación de fecha cita `AAAA-MM-DD`.
  - Lo que depende del idioma del navegador queda en la lista de revisión manual (OBS-5).
- **CA-18. Cumplido.** REQ-F-049 registra la hoja de ruta v7 y está en `done/`. `arquitectura.md` y `.claude/CLAUDE.md` describen los reportes sin inventar funciones.
- **CA-1, CA-12, CA-14, CA-15 y CA-17 en las pantallas nuevas.**
  - Cocina y el editor reciben 403; sin sesión, 401.
  - Un filtro inválido da 422.
  - Consultar no escribe documentos (prueba sobre MySQL).
  - Las tablas tienen `caption` y `th`.
  - Con la API caída, 503 (la prueba de CA-17 del admin recorre todas las rutas del índice).
  - axe, el teclado y la lectura a 360 px quedan para el QA en navegador.

#### Validaciones ejecutadas

- `npm run build:css`: 0.
- `npm run typecheck`: 0.
- `npm run lint`: 0 (967 archivos sin datos privados; ESLint sin avisos).
- `npm test`: 0.
  - api: 59 archivos, 1314 pruebas.
  - landing-pages: 66 archivos, 925 pruebas.
  - inventory-manager: 22 archivos, 335 pruebas.
- Limpieza:
  - en el MySQL local no queda ninguna base `restaurante_test*` (solo `restaurante` y `restaurante_shadow`);
  - no quedan procesos de Vitest;
  - `git worktree list` muestra solo el principal;
  - el scratchpad está vacío.

#### Archivos afectados

- Dominio: `packages/core/inventory/{report-repository,recipe-repository,inventory-store,memory-inventory-store,business-date}.ts`.
- Datos: `packages/db/src/prisma-inventory-store.ts`.
- Contratos: `packages/contracts/{inventory-reports,admin-client}.ts`.
- API: `api/src/admin/{inventory-report-routes,router}.ts`.
- Admin: `inventory-manager/src/{routes.ts,controllers/inventory-reports.ts,views/inventory-reports.ts,views/inventory-kardex.ts,views/inventory-documents.ts,views/inventory-production.ts,views/inventory-recipes.ts}`.
- Pruebas funcionales:
  - `api/tests/unit/inventory-reports.test.ts`: CA-10 y CA-11;
  - `api/tests/integration/admin-inventory-kardex-api.test.ts`: permisos, 422 y 404 de las rutas nuevas;
  - `landing-pages/tests/integration/prisma-inventory-reports.test.ts`: escandallos sobre MySQL, con el límite del día;
  - `inventory-manager/tests/integration/inventory-reports.test.ts`: pantallas;
  - `inventory-manager/tests/integration/inventory-kardex-forms.test.ts`: ayuda de OBS-32.
- Doble: `inventory-manager/tests/support/api-double-reports.ts`.
- Documentación:
  - `restaurante/docs/arquitectura.md`;
  - `.claude/docs/done/REQ-F-049-epica-inventario-catalogo-articulos.md` (movido desde `in-progress/`);
  - `.claude/CLAUDE.md` (1 línea).

#### Corrección tras el QA (ronda 1, `QA_APPROVED`)

- **DEF-005.** El usuario eligió "A: corregir solo la línea 51 (Recomendado)". Se corrigió la ruta de REQ-F-049 en la línea 51 de `.claude/docs/done/REQ-F-050-recetas-multinivel-costo-teorico.md`, que ahora apunta a `done/`. La línea 1206 de REQ-F-051 se deja como historial.
- **Siguen abiertas:** OBS-33, OBS-34, DEF-004, OBS-1 a OBS-4, OBS-6 y OBS-7.

#### Riesgos o pendientes

- **R-1, reconstrucción con el historial.** Depende de que toda escritura de `referenceCost`, `inventoriable` y `type` deje historial. Lo hacen el catálogo y la importación, y lo prueba CA-11 sobre MySQL.
- **Rendimiento.** No medí el escandallo histórico con volumen sintético. Hace 4 consultas: versiones vigentes, historial de artículos desde el cierre, artículos y último movimiento anterior. El historial crece con el tiempo y se lee desde la fecha consultada hasta hoy.
- **Enlaces.** REQ-F-049 enlaza a REQ-F-053 en `in-progress/`. Hay que actualizar ese enlace cuando REQ-F-053 pase a `done/` (T5 de este ticket).
- **Observaciones abiertas, que no toca este PR:**
  - DEF-004 (MINOR, PR 2): la fila «Total (valor)» de Consumo no muestra «N líneas sin costo» cuando solo faltan algunas.
  - OBS-1, OBS-2, OBS-3, OBS-4, OBS-6 y OBS-7 (PR 1).

  OBS-5 queda atendida en la lista de revisión manual.
- **NotebookLM.** No se consultó en esta sesión.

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

### PR 2: pérdidas y consumo (ronda 1)

Plan diseñado por senior-qa el 2026-12-03 sobre el árbol de trabajo de `feature/REQ-F-053-reportes-inventario-mermas-consumo`: sin commit, sobre la base `main` `173a279`, con 33 archivos modificados y la migración `20261204120000_inventario_insumo_clave`.

Fuentes:

- el ticket, en especial "Implementation Result → PR 2";
- el QA Report del PR 1;
- CodeGraph: `report-repository.ts` (`waste`, `consumption`, `signedSums`), `sumMovements` en memoria y en Prisma, `item-schema.ts` (`keyInputError`) y `inventory-repository.ts`;
- la migración.

NotebookLM no expone herramientas en esta sesión, así que no se consultó.

#### Objetivo

Comprobar con evidencia lo siguiente:

- el PR 2 cumple CA-7, CA-8, CA-9 y CA-13, CA-1 y CA-12 en las rutas nuevas, y CA-15 y CA-16 en las pantallas nuevas;
- no hay regresión en los reportes del PR 1, en el catálogo de artículos ni en el resto del inventario;
- la migración es segura sobre datos de T1 a T4;
- la imagen de `main` sigue funcionando con la base migrada.

#### Requisito bajo prueba

- RF-T5-5 (Mermas), RF-T5-6 (Consumo de insumos clave) y RF-T5-7 (marca «Insumo clave»).
- RN-T5-1 a RN-T5-5, RN-T5-7, RN-T5-8, RN-T5-9 y RN-T5-10.
- Decisiones PV-T5-2, PV-T5-3, PV-T5-4, PV-T5-7, P-T1-1 (CA-13 reescrito) y P-T1-2 (redondeo), y DT-T5-7, DT-T5-8 y DT-T5-9.

Fuera de este QA:

- CA-10, CA-11 y CA-18, que son del PR 3;
- OBS-1 a OBS-7 del PR 1, salvo que aparezca una regresión.

#### Criterios de aceptación → pruebas

| CA | Pruebas |
| --- | --- |
| CA-7 | M-1, M-2, M-3, M-4 |
| CA-8 | C-1, C-2, C-3, C-4 |
| CA-9 | K-1 a K-6, P-1 |
| CA-13 | X-1, X-2 |
| CA-12 (rutas nuevas) | N-1 a N-3 |
| CA-1 (rutas nuevas) | P-1 |
| CA-15 (pantallas nuevas) | A-1 a A-6, RS-1 |
| CA-16 (pantallas nuevas) | F-10 |

#### Riesgos identificados

- **QR-1. Reversiones en Consumo (prioritario).** Lo vi al leer el código; está sin ejecutar ni confirmar.
  - En `consumption`, la producción, la merma y el consumo interno llaman a `signedSums(..., ['negative'])`. Ese mismo signo se aplica a la consulta de reversiones (`reversed: true`).
  - La reversión de una salida tiene cantidad positiva, así que con ese filtro quedaría fuera.
  - La reversión de la entrada del Intermedio de un lote tiene cantidad negativa, así que entraría.
  - Si es así:
    - una merma o un consumo interno revertidos no restarían en Consumo;
    - un lote revertido no restaría la producción de sus ingredientes;
    - si el Intermedio es insumo clave, la reversión del lote sumaría producción al Intermedio.
  - Eso contradiría PV-T5-4 y RN-T5-4 («una reversión cuenta en su propio periodo, con signo contrario») y descuadraría Consumo frente a Mermas en CA-13.
  - Mermas usa los dos signos, así que no le afecta.
  - Se comprueba con C-3, C-4 y X-1.
- **QR-2. Filtro «Usuario» y reversiones en Mermas.** Con `usuario`, una reversión se filtra por el autor de la reversión, no por el de la merma original (comentario de `MovementSumQuery.actorId`). Ningún requisito dice cuál de los dos debe usarse. Se observa en M-5. Si los resultados no fueran razonables, se elevaría como `REQUIREMENT_AMBIGUITY`; no se convierte en defecto por suposición.
- **QR-3. Coherencia de la marca con el tipo y la clase.** Hay varios caminos que pueden dejar un artículo marcado donde no debe:
  - cambiar a Compuesto el tipo de un artículo marcado;
  - cambiar a Compuesto el tipo de un padre de Reventa con variantes marcadas;
  - reactivar un artículo;
  - una variante que hereda el tipo;
  - la importación de datos maestros sobre artículos ya marcados;
  - la edición desde la imagen de `main`, que no conoce la columna.
- **QR-4. Consultas por petición.** Mermas hace hasta 20 `groupBy` y Consumo 14, en paralelo dentro de `store.read`. El pool tiene 5 conexiones, compartidas con el bot y el admin. Riesgos: latencia con volumen, concurrencia, y esperas o agotamiento del pool (`P2024`).
- **QR-5. Enlace «Ver en el Kardex».** Pasa de la fecha del hecho a la de registro. La pantalla debe avisarlo, y el enlace debe llevar el artículo, el tipo `merma` y el rango correctos.
- **QR-6. Redondeo (P-T1-2).** Cada fila se redondea una vez; los subtotales y el total son la suma de las filas mostradas. Las filas sin costo nunca valen 0.
- **QR-7. Contrato del artículo.** `keyInput` es un campo nuevo en el DTO y en el historial, y la lista acepta un filtro nuevo (`clave`). Es un cambio aditivo: Existencias, la ficha y las recetas no deben cambiar más allá del campo añadido.
- **QR-8. Migración `ALGORITHM=INSTANT`.** Hay que comprobar que se aplica sobre datos reales sin reconstruir la tabla, que conserva los datos y que la imagen anterior no la escribe mal.

#### Pruebas funcionales

Sobre una base de QA preparada con el código de `main` y migrada después con la rama (ver "Entorno"), por la `api` (HTTP) y por el admin, comparadas con SQL independiente.

**Mermas (CA-7)**

- **M-1.** Mermas de varios motivos y artículos en el rango:
  - cada fila = Σ `line_total` de sus movimientos de merma, menos sus reversiones, redondeada una vez a 2 decimales;
  - Σ por artículo = Σ por motivo = total, sumando las filas redondeadas.
- **M-2.** Una merma revertida en el mismo periodo deja neto 0 (cantidad y valor).
- **M-3.** Una merma revertida en un periodo posterior: el periodo original no cambia (instantánea antes y después de revertir) y el posterior resta.
- **M-4.** Filtros:
  - artículo, categoría y motivo, y combinaciones entre ellos;
  - líneas sin costo: con texto y contadas aparte, nunca como 0;
  - enlace a los documentos que componen cada fila;
  - «Ver en el Kardex» con artículo, `tipo=merma` y rango, y el aviso de que el Kardex usa la fecha de registro (QR-5).
- **M-5.** Filtro por usuario con mermas de dos autores y una reversión hecha por un tercero. Se documenta qué devuelve (QR-2).

**Consumo (CA-8)**

- **C-1.** Con un lote, una merma, un consumo interno, una diferencia de ajuste, una de conteo y una devolución a proveedor en el rango:
  - cada importe cae en su columna;
  - total = producción + merma + consumo interno;
  - las diferencias van aparte, netas y con signo;
  - la devolución no aparece;
  - la venta queda sin datos.
- **C-2.**
  - Un artículo sin la marca no aparece.
  - Un artículo marcado e inactivo con movimientos en el rango aparece; sin movimientos, no.
  - Un insumo clave no inventariable sale en 0 con su nota.
  - El filtro por categoría funciona.
  - La entrada del Intermedio producido no cuenta como consumo.
- **C-3 (QR-1).** Revertir en el periodo una merma, un consumo interno y un lote de un insumo clave:
  - cada columna debe quedar neta, con el signo contrario de la reversión;
  - el Intermedio marcado no debe sumar producción por la reversión del lote.
- **C-4 (QR-1, RN-T5-4).** Las mismas reversiones hechas en un periodo posterior:
  - el periodo original no cambia;
  - el posterior resta en la columna del tipo revertido.

**Cuadre global (CA-13)**

- **X-1.** Para 4 rangos (un día, un mes, un rango que cruza meses y uno de 366 días):
  - Σ de Mermas = Σ de los movimientos `merma` (y sus reversiones) cuyos documentos tienen la fecha del hecho en el rango;
  - la columna «merma» de Consumo, limitada a los insumos clave, = ese mismo Σ filtrado por `key_input`;
  - lo mismo para producción y consumo interno;
  - todo calculado por SQL independiente.
- **X-2.** Con documentos cuya fecha del hecho es igual a la de registro, Σ de Mermas = Σ del Kardex filtrable con `tipo=merma` y el mismo rango, y lo mismo para el consumo interno.

**Marca «Insumo clave» (CA-9)**

- **K-1.** Activar y quitar la marca como administrador y como gerente: el historial guarda autor, fecha, antes y después; la ficha muestra la marca; el historial del admin dice «Sí/No».
- **K-2.** Un padre, un Compuesto y un valor no booleano (`"si"`, `1`, `null`) dan 422 en `keyInput`, y en el admin el error sale en su campo.
- **K-3 (QR-3).**
  - Cambiar a Compuesto el tipo de un artículo marcado.
  - Cambiar el tipo de un padre con variantes marcadas.
  - Crear una variante marcada de un padre de Reventa.
  - Desactivar y reactivar un artículo marcado, que debe conservar la marca (RF-T5-7).
- **K-4.** En la lista de artículos, el filtro «Solo insumos clave» (`clave=si`) funciona solo y combinado con texto, tipo, categoría y estado. La paginación conserva el filtro, y un valor manipulado (`clave=xyz`) no da un 500.
- **K-5.** La casilla no aparece en el padre y aparece en el alta y la edición de los tipos admitidos, con ayuda y etiqueta.
- **K-6 (QR-3).** La importación de datos maestros (`inventory:import`, en la base de QA y con datos ficticios) no marca ni desmarca nada.

**Sin escritura y fechas**

- **F-9 (CA-14 en las rutas nuevas).** Checksum de las tablas `inventory*` antes y después de recorrer Mermas y Consumo con todos los filtros, e `inventory:verify` en 0.
- **F-10 (CA-16).** Ayudas «Formato dd/mm/aaaa.» en los campos de fecha de Mermas y Consumo, sin `AAAA-MM-DD`.

#### Pruebas negativas y casos límite

- **N-1.** Por la `api`, Mermas y Consumo dan 422 en su parámetro, sin datos parciales ni 500, con:
  - fecha futura, «desde» posterior a «hasta», 367 días (366 sí), fecha imposible o mal escrita;
  - `motivo` desconocido;
  - `articulo`, `categoria` o `usuario` inexistentes, no numéricos, `0`, negativos o de 20 dígitos;
  - un artículo padre o Compuesto en `articulo`.
- **N-2.** Parámetros repetidos o desconocidos, y `"><script>` en cada campo reflejado: escapado y sin 500.
- **N-3.** En las pantallas, cada 422 muestra el error en su campo, con `aria-invalid` y `aria-describedby`, el resumen y ninguna tabla.
- **L-1.** Periodo vacío: «No hay datos en este periodo» en los dos reportes.
- **L-2.** Fecha del hecho en el límite: una merma con fecha del hecho de ayer, registrada hoy, cae en ayer en Mermas y en hoy en el Kardex filtrable, y el aviso de QR-5 lo explica.
- **L-3.** Variantes: la marca y las filas van por variante, y el padre no tiene filas.
- **L-4.** Una merma de un artículo sin CPP («sin costo»), en Mermas y en Consumo.

#### Pruebas de permisos por rol

- **P-1.** Administrador, gerente, Cocina, editor y sin sesión contra:
  - `GET …/reportes/mermas` y `GET …/reportes/consumo` en la `api`;
  - las pantallas `/inventario/reportes/mermas` y `/inventario/reportes/consumo`;
  - la escritura de `keyInput` (`POST` y `PUT /inventario/articulos`).

  Esperado: 200 para administrador y gerente; 403 `FORBIDDEN_ROLE` sin datos para Cocina y el editor; 401, o el acceso, sin sesión. La escritura de la marca se comprueba también con el CSRF que ya existe.
- **P-2.** Ni las respuestas ni los logs tienen datos de usuarios aparte de `id` y nombre, ni filtros ni cifras.

#### Pruebas de accesibilidad

Pantallas a revisar:

- Mermas: con datos, filtrada, vacía y en 422.
- Consumo: con datos, vacía y en 422.
- Artículos: alta y edición con la casilla, edición con error en `keyInput`, ficha con historial y lista con el filtro.
- El índice «Reportes».

Pruebas:

- **A-1.** axe-core 4.10.2 por CDP a 360 y 1280 px: 0 violaciones, sin regiones con nombre duplicado (lección de DEF-001).
- **A-2.** Un solo `h1`, jerarquía correcta y landmarks.
- **A-3.** Tablas con `caption`, `th scope="col"` y `th scope="row"`; estados con texto («Sin costo», «Sin datos (llega con Ventas)», la nota de no inventariable).
- **A-4.** Casilla con `label` y ayuda asociada; errores con `aria-invalid` y `aria-describedby`.
- **A-5.** Recorrido con teclado a 360 px por Mermas y por el formulario del artículo (marcar y desmarcar la casilla con la barra espaciadora), con foco visible y sin trampas.
- **A-6.** Sin JavaScript: los formularios GET y el formulario del artículo funcionan.

#### Pruebas responsive

- **RS-1.** A 360×800, 768×1024 y 1280×900: sin desbordamiento horizontal de la página; las tablas se desplazan dentro de su contenedor; capturas.

#### Pruebas UX/UI

- **U-1.** Sistema visual del admin (PV-8): comparar con los reportes del PR 1 y con Existencias.
  - Cada encabezado dice que usa la fecha del hecho.
  - La columna de venta dice que llega con Ventas.
  - El aviso de «Ver en el Kardex» se entiende.

#### Pruebas de performance

- **R-1 (QR-4).** Base de rendimiento con unos 60 000 movimientos en 366 días, que incluyan mermas de los 5 motivos, consumos internos, lotes, ajustes, conteos, reversiones de cada tipo y unos 30 insumos clave, con `ANALYZE TABLE`. Se mide:
  - el tiempo medio de 5 ejecuciones de Mermas y de Consumo con un mes y con 366 días, con y sin filtros;
  - el `EXPLAIN` de la agregación equivalente a `sumMovements`.

  Objetivo orientativo: menos de 300 ms. Si no se cumple, es un hallazgo y no bloquea.
- **R-2 (QR-4).** Concurrencia: 10 peticiones simultáneas de Consumo y Mermas de 366 días, más lecturas de Existencias. Se espera que no haya errores, `P2024` ni 503, y se registra la latencia máxima.
- **R-3.** Peso de las pantallas: sin JavaScript nuevo y consola sin errores (sin axe).

#### Pruebas de regresión

- **RG-1.** `npm run build:css`, `npm run typecheck`, `npm run lint` y `npm test` completos, con la duración de los archivos ampliados por debajo de 20 s. Se revisa que las pruebas nuevas sean funcionales y no dupliquen otras.
- **RG-2.** Sobre la misma base migrada, las respuestas de la `api` de `main` y de la rama:
  - idénticas en los reportes del PR 1 (Kardex, Valorización, Compras, Precios y Opciones), Existencias, Kardex por artículo, documentos y Por reordenar;
  - en la lista y la ficha de artículos, solo puede cambiar el campo añadido `keyInput`: se comparan sin él.
- **RG-3 (QR-8).** Migración sobre datos:
  - `migrate deploy` de `main`, `inventory:seed-dev` y documentos de T3 y T4 creados con el código de `main`;
  - volcado de las columnas anteriores de `inventory_item` y checksums de las demás tablas;
  - `migrate deploy` de la rama.

  Esperado: aplicada sin error y sin reconstruir la tabla; volcado idéntico; `key_input = 0` en todas las filas; el resto de checksums sin cambios; `prisma migrate diff` vacío.
- **RG-4.** `api` de `main` con la base migrada (`DATABASE_ALLOW_NEWER_SCHEMA=true`):
  - arranca y responde;
  - un alta desde `main` queda con `key_input = 0`;
  - una edición desde `main` de un artículo marcado conserva `key_input = 1` (QR-3).
- **RG-5.** En el admin, Existencias, Por reordenar, la ficha, las recetas y los reportes del PR 1 dan 200, y axe sigue en 0 en los reportes del PR 1.
- **RG-6.** Landings y bot: dentro de `npm test`.

#### Pruebas automatizadas

- **Existentes:** toda la suite (RG-1), incluidas las nuevas o ampliadas del PR 2.
- **Sondas temporales:**
  - qué cubren: M, C, X, K, N, L, P, R y RG-2 a RG-4;
  - dónde: en `scratchpad/q053pr2/`, fuera del repositorio, importando los paquetes del checkout o de la copia de `main`, o por HTTP;
  - se borran al terminar y no se añade ninguna prueba al repositorio.
- Si una sonda confirma un defecto sin cobertura (por ejemplo, QR-1), el QA Report propone la prueba más barata que lo cubra, para que la escriba `senior-fullstack`.

#### Pruebas en navegador

- **Entorno.**
  - Bases propias `restaurante_test_qa053pr2_*` en el MySQL 8.4 local.
  - Usuarios de QA administrador, gerente, Cocina y editor, con contraseñas de prueba generadas en la sesión.
  - `api` e `inventory-manager` de la rama, y la `api` de `main` para RG-2 y RG-4, arrancados con `env -i` en los puertos 3101 a 3106.
  - Se comprueba con conteos que cada servidor usa la base de QA.
- **Chrome sin interfaz con CDP** (puerto 9301) para axe, teclado, desbordamiento y la prueba sin JavaScript.
- **Claude in Chrome**, en una pestaña nueva que se cierra al terminar, para una revisión visual y capturas. Si la extensión no responde, lo visual queda como revisión manual; CA-15 no depende solo de ella.

#### Evidencia requerida

- Salidas y códigos de `build:css`, `typecheck`, `lint` y `test`.
- Tabla de P-1.
- Comparaciones de M, C y X contra SQL.
- Instantáneas antes y después de M-3 y C-4.
- Historial de K-1 y respuestas de K-2 y K-3.
- Volcado, checksums, `migrate diff` y comprobaciones de RG-4 para RG-3.
- Diferencias de RG-2 (vacías salvo `keyInput`).
- axe, `scrollWidth`, `activeElement` y capturas.
- Tiempos, `EXPLAIN` y resultado de la concurrencia.
- Comprobación final de la limpieza.

#### Criterios de aprobación

- CA-7, CA-8, CA-9 y CA-13, CA-1 y CA-12 en las rutas nuevas, y CA-15 y CA-16 en las pantallas nuevas, en PASS con evidencia.
- QR-1 descartado con evidencia, o, si se confirma, tratado como defecto de CA-13 y RN-T5-4.
- P-1 sin ninguna ruta abierta de más.
- RG-1 a RG-6 en verde.
- Ningún BLOCKER ni CRITICAL, y los MAJOR decididos por el usuario.
- Limpieza comprobada:
  - bases `restaurante_test_qa053pr2_*` borradas tras confirmar el prefijo;
  - sin procesos ni puertos (3101 a 3106, 9301, Vitest);
  - `git worktree list` solo con el checkout;
  - scratchpad borrado;
  - pestañas cerradas.

#### Autorizaciones que se piden con la aprobación del plan

Las del PR 1 no se extienden a este PR.

1. **Sondas y axe-core.** Escribir y ejecutar sondas en `scratchpad/q053pr2/`, fuera del repositorio, y borrarlas al terminar. Descargar `axe-core` 4.10.2 con `npm pack` al scratchpad, sin tocar ningún `package.json`. Sin esto, axe correría sobre jsdom y CA-15 quedaría parcial.
2. **Copia de `main`** con `git archive` en el scratchpad, para RG-2, RG-3 y RG-4, sin construir imágenes de Docker. Sin ella, RG-2 y RG-4 quedarían como revisión estática.
3. **Base de rendimiento** `restaurante_test_qa053pr2_perf`, con unos 60 000 movimientos sintéticos de todos los tipos, borrada al terminar, para R-1 y R-2. Sin ella, R-1 y R-2 se harían sobre la base funcional, con poco volumen.

### PR 3: escandallos, OBS-32 y cierre de E1 (ronda 1)

Diseñado por senior-qa el 2026-12-03. Partí de:

- la implementación aprobada por el usuario con "Aprobar e ir a QA";
- la rama `feature/REQ-F-053-reportes-inventario-escandallos`, sin commit, sobre `main` `844d370`, con 27 archivos cambiados (781 inserciones y 44 borrados), incluido el `git mv` de REQ-F-049;
- el "Implementation Result → PR 3";
- `git diff --stat` de `business-date.ts`, `recipe-repository.ts`, `arquitectura.md` y `.claude/CLAUDE.md`;
- `grep` de los enlaces a REQ-F-049.

NotebookLM no expone herramientas en la sesión, así que no lo consulté.

#### Objetivo

Comprobar con evidencia ejecutada:

- los escandallos de hoy y a una fecha (CA-10 y CA-11), su API y sus pantallas, con CA-1, CA-12, CA-14, CA-15 y CA-17 aplicados a lo nuevo;
- las ayudas de fecha dd/mm/aaaa (CA-16);
- el cierre de E1 (CA-18);
- que no haya regresiones en recetas, documentos, lotes, Kardex y en los reportes del PR 1 y del PR 2.

#### Requisito bajo prueba

- RF-T5-8, RN-T5-6 y DT-T5-10: escandallos.
- RF-T5-9 y DT-T5-15: OBS-32.
- RF-T5-10: cierre de E1, con la línea de `.claude/CLAUDE.md` §8 autorizada en P-T1-4.
- RN-T5-5, RN-T5-7, RN-T5-8 y RN-T5-10: «Sin costo», solo lectura, precisión y permisos.

#### Criterios de aceptación → pruebas

| CA | Pruebas |
| --- | --- |
| CA-10 | E-1, E-2 |
| CA-11 | E-3 a E-9, L-1 a L-3 |
| CA-1 / RN-T5-10 (escandallos) | A-1 |
| CA-12 (escandallos) | N-1 a N-3 |
| CA-14 | W-1 |
| CA-15 | X-1 a X-4 |
| CA-16 | F-1 a F-4 |
| CA-17 | A-2 |
| CA-18 | D-1 a D-4 |
| Regresión | RG-1 a RG-6 |
| Rendimiento | R-1, R-2 |

#### Riesgos identificados

- **QR-1. Reconstrucción por historial.** Para un día pasado, el costo de referencia, el inventariable y el tipo salen del `before` del primer cambio posterior del historial. Fallaría si:
  - un camino de escritura no deja historial (alta, edición, importación maestra, reactivación, herencia de una variante);
  - un cambio posterior toca otros campos y no el que interesa;
  - hay varios cambios después de la fecha;
  - el artículo se creó después de la fecha.

  Se prueba con cadenas de varios cambios (E-5) y contra la importación maestra (E-6).
- **QR-2. CPP «del último movimiento anterior».** Se decide por `MAX(id)` con `recorded_at` anterior al cierre (OBS-6). Casos a probar:
  - un movimiento registrado después del cierre, con fecha del hecho anterior: no cuenta;
  - una reversión;
  - un artículo sin movimientos hasta la fecha, que usa la referencia o queda «Sin costo».
- **QR-3. Límite del día.** El cierre es el inicio del día siguiente en `BUSINESS_TIMEZONE`, sobre `recorded_at` (UTC). Debe contar lo de las 23:30 y no lo de las 00:10, tanto en la versión de receta como en el CPP y en el historial. También hay que probar el último día de un mes.
- **QR-4. Versiones de receta en el límite.** La condición es `valid_from < at` y `valid_to` nula o `>= at`. Casos a probar:
  - una versión que se cierra exactamente al cierre;
  - el mismo platillo con dos versiones el mismo día;
  - un platillo cuya receta se creó después: no aparece en la lista y su detalle lo dice.
- **QR-5. Explosión multinivel a una fecha.** Un Intermedio con receta propia dentro de un Compuesto debe usar su versión y sus costos de esa fecha, no los de hoy.
- **QR-6. Nombres actuales.** Es una decisión documentada, no un defecto: solo se registra lo que se ve.
- **QR-7. Rendimiento.** Son 4 consultas sin índices nuevos y no se midieron, y el historial y las versiones crecen con el tiempo.
- **QR-8. Cambio de mensajes de `readOccurredOn`.** Puede afectar a toda la creación de documentos, lotes y conteos que valida la fecha del hecho, en la API y en el admin.
- **QR-9. Enlaces a REQ-F-049.** Al pasar a `done/`, quedan rutas `in-progress/REQ-F-049` como texto en `done/REQ-F-050` (línea 51) y `done/REQ-F-051` (línea 1206). El desarrollo declaró solo el enlace de REQ-F-049 a REQ-F-053. D-4 lo revisa.

#### Pruebas funcionales

Las cifras se comprueban con un cálculo independiente: SQL sobre `inventory_recipe_version`, sus líneas, `inventory_movement` e historial de artículos, más un costeo hecho en la sonda, sin usar `createCostCalculator`.

- **E-1 (CA-10).** Para cada Compuesto e Intermedio con receta de la base de QA, el escandallo de hoy, en lista y en detalle, coincide con la pantalla y la API de la receta: costo total, rendimiento, costo por unidad base (4 decimales), fuente e importe por ingrediente.
- **E-2.** «Hoy» explícito (`fecha=<hoy>`) y fecha vacía dan respuestas idénticas.
- **E-3 (CA-11, versión).** Una receta con versión 1 y una versión 2 posterior: a una fecha anterior a la v2 se usa la v1 (número de versión, líneas y rendimiento). El día de la v2, se usa la v2.
- **E-4 (CA-11, CPP).** Un ingrediente con compras antes y después de la fecha usa el CPP del último movimiento hasta el cierre. Variantes:
  - una compra registrada después del cierre con fecha del hecho anterior: no cuenta;
  - una reversión antes del cierre;
  - un lote del Intermedio antes del cierre.
- **E-5 (CA-11, referencia y tipo).** Un insumo sin movimientos, con costo de referencia editado tres veces después de la fecha (10 → 20 → 15), usa el 10. Un cambio de inventariable posterior se reconstruye igual. Si cambia un campo sin costo (nombre), la referencia no cambia.
- **E-6 (QR-1).** Un costo de referencia cambiado por la importación maestra (`master-import`) después de la fecha se reconstruye bien. También se comprueba que cada camino de escritura del costo deja historial: alta, edición, importación y reactivación.
- **E-7 (CA-11, Sin costo).** Un ingrediente sin CPP ni referencia a esa fecha:
  - la lista dice «Sin costo (falta N)» con N correcto;
  - el detalle nombra los ingredientes que lo impiden, también a través de un Intermedio;
  - nunca muestra 0.
- **E-8 (CA-11, ausente).** Un Compuesto creado después de la fecha, o con receta posterior, no aparece en la lista. Su detalle a esa fecha lo dice y responde 200 o 404, según lo documentado.
- **E-9 (QR-5).** Un Compuesto con un Intermedio con receta, donde la receta y el CPP del Intermedio cambiaron después de la fecha, explota con los de la fecha.
- **E-10.** Filtro `tipo=intermedio`, paginación de 50 (con más de 50 recetas en la base de rendimiento) y orden.

#### Límite del día (QR-3)

Con reloj controlado y `BUSINESS_TIMEZONE=America/Mexico_City`:

- **L-1.** Una versión de receta guardada a las 23:30 del 10/11 cuenta en el cierre del 10/11. Una de las 00:10 del 11/11, no.
- **L-2.** Lo mismo para una compra (CPP) y para una edición del costo de referencia.
- **L-3.** El cierre del 30/11 frente a un cambio del 01/12 a las 00:10, y el cierre del 31/12 frente al 01/01.

#### Pruebas negativas y casos límite

- **N-1 (CA-12, lista).** Fecha futura, mal escrita y del 30/02; `tipo` desconocido; `pagina` 0, negativa o no numérica. Todas dan 422 en su campo, sin datos parciales y sin 500. Una página mayor que la última da lista vacía o 422, según lo documentado.
- **N-2 (detalle).** Un id inexistente, un Insumo, una Reventa, un padre y un id no numérico dan 404. Una `fecha` inválida en el detalle da 422.
- **N-3.** Fechas límite: una fecha anterior a cualquier receta da una lista vacía con un mensaje claro, y el día de hoy coincide con E-1.

#### Permisos, API caída y escritura

- **A-1 (CA-1).** Lista y detalle, en la API y en el admin:
  - administrador y gerente: 200;
  - Cocina/Producción y editor: 403 `FORBIDDEN_ROLE` sin datos;
  - sin sesión: 401 en la API y 303 a `/acceso?next=…` en el admin.

  En el índice «Reportes», el enlace «Escandallos» aparece solo para administrador y gerente.
- **A-2 (CA-17).** Admin con la API caída: lista y detalle dan 503 con el mensaje común, sin detalles internos.
- **W-1 (CA-14).** `CHECKSUM TABLE` del inventario igual antes y después de consultar lista y detalle con varias fechas, e `inventory:verify` sin diferencias.

#### Accesibilidad, responsive y UX (CA-15)

- **X-1.** axe-core 4.10.2 por CDP a 360 y 1280 px en: lista (hoy, una fecha pasada, `tipo=intermedio`, vacía y 422); detalle (con costo, «Sin costo», a una fecha y 404); e índice «Reportes».
- **X-2.** Un `h1`, sin desbordamiento horizontal (las tablas se desplazan dentro de su contenedor), `caption` y `th` y nombres de región únicos (el caso de DEF-001 del PR 1).
- **X-3.** Con teclado, recorrido por Tab de lista y detalle con foco visible. Sin JavaScript, el formulario GET y las tablas funcionan.
- **X-4.** Capturas por CDP a 360 y 1280 px, coherentes con las pantallas de recetas y de reportes existentes. No hay definición propia en `_stich_source_/`: se aplica el sistema visual del admin.

#### OBS-32 (CA-16)

- **F-1.** La ayuda de la fecha del hecho dice «Formato dd/mm/aaaa. Hoy o hasta 31 días atrás (desde el dd/mm/aaaa); nunca una fecha futura.», con el mínimo correcto según el reloj del negocio, en:
  - los documentos nuevos: saldo inicial, compra, merma, consumo interno y ajuste, y la devolución si tiene fecha;
  - el lote de producción.
- **F-2.** Los reportes con fecha (Kardex, Valorización, Compras, Mermas, Consumo y Escandallos) dicen «Formato dd/mm/aaaa.», y los conteos, si tienen fecha.
- **F-3.** Ningún mensaje de validación de fecha, en la API ni en el admin, cita `AAAA-MM-DD`: fecha vacía, mal escrita, futura y fuera de la ventana, al crear documentos y lotes.
- **F-4.** El control `input type=date` con el navegador en español muestra dd/mm/aaaa. Si Claude in Chrome lo permite, se comprueba; si no, sigue en la lista de revisión manual (OBS-5).

#### Documentación y cierre (CA-18)

- **D-1.** `git diff -- .claude/CLAUDE.md`: exactamente una línea añadida en §8, la autorizada en P-T1-4, sin ningún otro cambio.
- **D-2.** `restaurante/docs/arquitectura.md`: lo que describe (árbol de `core/inventory`, módulo `report-*`, sección de reportes, rutas, permisos, T4, T5 y la hoja de ruta v7) se contrasta con las rutas y módulos reales (CodeGraph y `routes.ts`). No debe describir nada que no exista.
- **D-3.** REQ-F-049 está en `done/` (`git status`: rename) y en ningún otro sitio. Estado `DONE`, la hoja de ruta v7, el alcance de T2 y T5 y la tabla de épicas.
- **D-4.** Todos los enlaces Markdown relativos de REQ-F-049, REQ-F-053 y `arquitectura.md` resuelven a un archivo existente. Las rutas `in-progress/REQ-F-049` citadas como texto en `done/REQ-F-050` y `done/REQ-F-051` se listan (QR-9). Solo el enlace a REQ-F-053, ya declarado, queda pendiente hasta su cierre.

#### Regresión

- **RG-1.** `npm run build:css`, `typecheck`, `lint` y `npm test` completos.
- **RG-2.** Reportes del PR 1 y del PR 2 (Kardex, Valorización actual y al cierre, Compras, Precios, Mermas, Consumo y Opciones) idénticos byte a byte entre la `api` de `main` (copia por `git archive`) y la de la rama, sobre la misma base. El arreglo cambió `report-repository.ts`, `inventory-store.ts` y las rutas.
- **RG-3.** La pantalla y la API de la receta (`getRecipe`, lista de recetas y costo) idénticas a `main`, porque `loadCatalog` se exportó y se tocó.
- **RG-4 (QR-8).** Crear documentos y lotes con fecha válida funciona igual que en `main`. Las respuestas de error solo cambian en el texto de los dos mensajes de `readOccurredOn`.
- **RG-5.** Las pantallas que comparten `dayText` y `DATE_HELP` (documentos, lote, Kardex y reportes) muestran las fechas igual que en `main`, salvo la ayuda nueva.
- **RG-6.** DEF-004 y OBS-1 a OBS-4, 6 y 7 se comprueban solo por regresión: siguen como estaban y no empeoran.

#### Rendimiento

- **R-1 (QR-7).** Base de rendimiento con unos 60 000 movimientos, unos 200 Compuestos e Intermedios con varias versiones de receta, y unos 3 000 cambios en el historial de artículos, con `ANALYZE TABLE`. Se mide:
  - el tiempo medio de 5 ejecuciones de la lista (hoy, una fecha pasada y `tipo=intermedio`) y del detalle (hoy y a una fecha);
  - el `EXPLAIN` de las 4 consultas: versiones vigentes, historial desde la fecha, último movimiento anterior y artículos.

  Objetivo orientativo: menos de 300 ms. Si no se cumple, es un hallazgo y no bloquea.
- **R-2.** 10 peticiones simultáneas de lista y detalle a una fecha, con el pool de 5. No debe haber errores, `P2024` ni 503, y se registra la latencia máxima.

#### Pruebas automatizadas

- Existentes: toda la suite (RG-1).
- Sondas temporales en `scratchpad/q053pr3/`, fuera del repositorio:
  - escenario con reloj controlado;
  - cálculo independiente;
  - cuadre;
  - CDP y axe;
  - rendimiento.

  No se añade ninguna prueba al repositorio. Si una sonda encuentra un defecto sin cobertura, el QA Report propone la prueba más barata para que la escriba `senior-fullstack`.

#### Pruebas en navegador

- CDP con Chrome sin interfaz para axe, teclado, sin JavaScript y capturas.
- Claude in Chrome solo para F-4 y una revisión visual corta, si responde. Si no responde, F-4 queda en revisión manual: no bloquea, porque CA-16 ya excluye lo que depende del idioma (OBS-5).

#### Evidencia requerida

- Salidas de los comandos.
- Tablas del cuadre, con el valor esperado y el obtenido.
- `git diff` de `.claude/CLAUDE.md`.
- Lista de enlaces.
- axe por pantalla y ancho.
- Tiempos y `EXPLAIN`.
- Resultado de la comparación con `main`.

#### Criterios de aprobación

- CA-10, CA-11, CA-16 y CA-18 pasan con evidencia, y CA-1, CA-12, CA-14, CA-15 y CA-17 pasan en lo nuevo.
- Sin defectos BLOCKER ni CRITICAL, y cada MAJOR con decisión del usuario.
- `npm test`, `typecheck`, `lint` y `build:css` en verde.
- RG-2 a RG-5 sin diferencias no explicadas.

#### Entorno y limpieza

- Bases `restaurante_test_qa053pr3_*`.
- Puertos 3101 a 3107 y CDP en el 9301.
- Al terminar, compruebo y declaro: bases, procesos y puertos, worktrees, scratchpad y pestañas.

#### Autorizaciones que pido (las de los PR 1 y 2 no se heredan)

1. **Sondas y axe-core.** Sondas en `scratchpad/q053pr3/`, borradas al terminar, y `axe-core` 4.10.2 con `npm pack` en el scratchpad, sin tocar ningún `package.json`. Sin esto, X-1 se haría sobre jsdom y CA-15 quedaría parcial.
2. **Copia de `main`** con `git archive` en el scratchpad, sin Docker, para RG-2 a RG-5. Sin ella, la regresión contra `main` quedaría como revisión estática.
3. **Base de rendimiento** `restaurante_test_qa053pr3_perf`, con unos 60 000 movimientos, unos 200 platillos con recetas versionadas y unos 3 000 cambios de historial, borrada al terminar. Sin ella, R-1 y R-2 se harían con poco volumen.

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

### PR 2: ronda 1 (2026-12-03, senior-qa)

Plan aprobado por el usuario: "Aprobar el plan". Autorizaciones, válidas solo para este PR: "Sondas y axe-core (Recomendado)", "Copia de main (Recomendado)" y "Base de rendimiento (Recomendado)". No se añadió ninguna prueba al repositorio ni se tocó código de producción.

#### Entorno

- Rama `feature/REQ-F-053-reportes-inventario-mermas-consumo`, sin commit, sobre `main` `173a279`.
- Base `restaurante_test_qa053pr2_main`, preparada con el código de `main` (copia por `git archive`, sin Docker, con su propio cliente Prisma):
  - `migrate deploy`, la semilla de desarrollo, 5 usuarios de QA (admin, dos gerentes, cocina y editor) y 6 artículos de QA;
  - con reloj controlado (hora de México): compras; mermas de los 5 motivos; una merma revertida el mismo día por otro gerente; consumos internos, uno revertido el mismo día; una merma sin costo; un ajuste; una devolución a proveedor; dos lotes del Intermedio «Salsa base», el segundo revertido el mismo día; un conteo aplicado; una merma con fecha del hecho 30/11 registrada el 01/12; y un artículo desactivado con movimientos.
  - Después se migró con la rama (RG-3) y se marcaron 8 insumos clave por la API como gerente: 5 de QA, el Intermedio y los ingredientes Jitomate y Sal.
- Servidores, arrancados con `env -i`:
  - `api` e `inventory-manager` de la rama en los puertos 3101 y 3102;
  - la `api` de `main` en el 3103, con `DATABASE_ALLOW_NEWER_SCHEMA=true`;
  - un `inventory-manager` en el 3104 apuntando a un puerto cerrado (CA-17).
- Chrome sin interfaz con CDP en el puerto 9301, y axe-core 4.10.2 obtenido con `npm pack` (sha256 `9ea2d2d6917da998…`, el mismo del PR 1).
- Las cifras se comprobaron con una consulta SQL independiente sobre `inventory_movement` e `inventory_document`. Para cada reversión, la consulta usa el tipo y el motivo del documento revertido y el signo de su movimiento de origen.

#### Pruebas ejecutadas

| Prueba | Resultado |
| --- | --- |
| RG-1: `npm run build:css` / `typecheck` / `lint` | 0 / 0 / 0. `lint`: «966 archivos revisados, sin datos privados.» |
| RG-1: `npm test` | Código 0. api: 59 archivos y 1311 pruebas; landing-pages: 66 y 924; inventory-manager: 22 y 333. |
| RG-1: duración de los archivos ampliados, por separado | `api` `inventory-reports` 0,19 s; `admin-inventory-api` 1,48 s; `landing-pages` `prisma-inventory-reports` 4,45 s; `inventory-manager` `inventory-reports` 1,54 s. Todos por debajo de 20 s. |
| RG-3: migración `20261204120000_inventario_insumo_clave` sobre los datos de T1 a T4 | `CHECKSUM TABLE … EXTENDED` igual en las 29 tablas distintas de `inventory_item`. Las columnas anteriores de `inventory_item` son idénticas antes y después (28 filas). `key_input` es `tinyint(1) NOT NULL DEFAULT 0`, con 0 en las 28 filas. `migrate diff --exit-code`: «No difference detected». PASS |
| RG-4: la `api` de `main` sobre la base migrada | Un alta deja `key_input = 0`. Editar en `main` un artículo marcado conserva `key_input = 1`. PASS |
| RG-2: Kardex, Valorización actual, Valorización al 20/11 y Compras, `main` frente a la rama sobre la misma base | 4 de 4 respuestas idénticas byte a byte. PASS |
| Cuadre de Mermas contra SQL: 7 rangos (noviembre, 06/11, 08/11, 16/11, 01/11–03/12, 01/12–03/12 y 366 días), antes y después de las reversiones tardías | Filas (motivo, artículo, cantidad, valor y líneas sin costo) iguales a SQL en los 14 casos. Σ artículos = Σ motivos = total en los 14. La merma revertida el mismo día queda en 0 kg y $0.00. PASS |
| Cuadre de Consumo contra SQL, mismos rangos | **FAIL en 5 de 7 rangos antes y en 6 de 7 después** (DEF-002). |
| C-4 / M-3: reversiones el 02/12 de la merma del 05/11, del consumo interno del 07/11 y del lote del 15/11 | Noviembre: Mermas y Consumo iguales byte a byte antes y después. PASS (RN-T5-4, segunda viñeta). Mermas del 02/12: −1 kg, −$20.00, correcto. Consumo del 02/12: merma, consumo interno y producción en 0. **FAIL** (DEF-002). |
| CA-1 en la API y en el admin | Gerente y admin: 200. Cocina y editor: 403 `FORBIDDEN_ROLE`, sin `rows`. Sin sesión: 401 en la API y 303 a `/acceso?next=…` en el admin. Cocina no ve «Reportes». El índice enlaza los 6 reportes. PASS |
| CA-8, lo que no depende de reversiones | No aparece el artículo sin marca (QA Chile). Aparece el insumo inactivo con movimientos (QA Sal). La devolución no aparece: las diferencias de QA Queso son −4 kg (ajuste −1 y conteo −3). Venta: `null` en la API y «Sin datos (llega con Ventas)» en pantalla. El no inventariable (QA Gas) sale con 0 y «No lleva existencias: su consumo es 0.». PASS |
| Filtros de Mermas (artículo, categoría y motivo) y de Consumo (categoría) | Solo las filas que corresponden. PASS |
| M-5 / QR-2: filtro por usuario en Mermas | Con `usuario=<Gema>`, sale la merma original de «preparación» de QA Masa (0.5 kg) sin su reversión. Con `usuario=<Tere>`, que la revirtió, sale solo la fila −0.5 kg. El filtro se aplica al autor del documento del periodo. Pregunta 1 abajo. |
| CA-12 en las dos rutas: fecha futura, desde > hasta, más de 366 días, fecha mal escrita, y artículo, categoría o usuario inexistentes; motivo `robo` y artículo `abc` | 422 con error en su campo y sin `rows`, en 11 de 11. En pantalla: 422 con `f-desde-error` y `f-hasta-error`. PASS. Un parámetro desconocido (`zzz=1`, o `articulo` en Consumo) se ignora con 200, igual que en los reportes del PR 1 (`valorizacion?zzz=1` da 200): no es un defecto. |
| CA-9 | Gerente: marcar y desmarcar da 200, y el historial guarda «Gema Gerente», `keyInput` false→true y true→false. Un padre (Reventa) da 422 en la edición y en el alta, con «Un artículo padre no lleva la marca: va en cada variante.». Un Compuesto da 422 en `keyInput`, y `keyInput: "si"` también. Cocina y editor: 403. El formulario del admin, por CDP, desmarca, guarda («Cambios guardados.»), deja `key_input = 0` y queda en el historial. `?clave=si` lista solo los 7 marcados activos, y `clave=quizas` da 422. PASS |
| RN-T5-5: sin costo | Se cuenta aparte en las dos rutas: `noCostLines: 1` y «1 línea sin costo». Una fila cuyas líneas son todas sin costo se muestra como «$0.00 • 1 línea sin costo» (DEF-003). |
| CA-14 | `CHECKSUM` de documentos, movimientos, existencias, artículos y su historial: iguales antes y después de consultar los dos reportes en 4 combinaciones. `inventory:verify`: `inventory_verify_ok artículos=27 movimientos=43 documentos=33`. PASS |
| CA-17 | Mermas y Consumo con la API caída: 503, «Servicio no disponible. No se pudo conectar con el sistema. …», sin detalles internos. PASS |
| CA-15 / A-1 a A-6 / RS-1: axe por CDP a 360 y 1280 px | 18 combinaciones: Mermas con datos, de un día y con 422; Consumo con datos y con 422; índice; edición, ficha y lista `?clave=si`. **0 violaciones**, un `h1`, sin desbordamiento horizontal y 0 errores de consola en todas. Tablas con `caption` y `th`. PASS |
| Teclado (Mermas, 360 px, 22 Tab) | Orden lógico: saltar al contenido, cabecera, menú del inventario, «Todos los reportes» y luego el campo `desde`. Foco visible en los 22. PASS |
| Sin JavaScript | Mermas: 2 tablas, formulario GET y botón de envío. Consumo: 1 tabla, formulario GET y botón. PASS |
| Visual (capturas por CDP) | Consumo a 1280 px y Mermas a 360 px coherentes con el sistema visual del admin. En móvil, las tablas se desplazan dentro de su contenedor y la página no desborda. La ayuda de Consumo dice «Una reversión cuenta en su periodo, con signo contrario», y las cifras no lo cumplen (DEF-002). |

#### Criterios de aceptación

| CA | Resultado |
| --- | --- |
| CA-1 (Mermas y Consumo) | PASS |
| CA-7 | PASS: Σ artículos = Σ motivos = total; filas iguales a SQL; la merma revertida en el periodo deja 0; la revertida después no cambia noviembre y resta el 02/12. |
| CA-8 | **FAIL**, cubierto por DEF-002. La viñeta «con un lote … cada uno cae en su columna» falla cuando hay reversiones: la reversión de un lote suma producción en lugar de restarla, y el Intermedio aparece con producción. Las viñetas sin marca, devoluciones y venta: PASS. |
| CA-9 | PASS |
| CA-12 (rutas nuevas) | PASS |
| CA-13 | **FAIL** (DEF-002). La merma de Consumo no cuadra con Mermas limitado a insumos clave (Consumo frente a Mermas): $242.00 frente a $232.00 en noviembre, $50.00 frente a $30.00 del 01/12 al 03/12, y $292.00 frente a $262.00 en el rango de 366 días. Consumo no cuadra con los movimientos por fecha del hecho. |
| CA-14 | PASS |
| CA-15 (pantallas nuevas) | PASS |
| CA-17 (pantallas nuevas) | PASS |

#### Defectos encontrados

##### DEF-002

- **Severidad:** CRITICAL. Consumo es el reporte que decide sobre los insumos críticos, y sus cifras salen mal sin ningún aviso:
  - infla producción, merma y consumo interno con lo que ya se revirtió;
  - inventa producción del Intermedio;
  - no refleja en su periodo las reversiones posteriores.

  No hay alternativa en pantalla para la producción ni para el consumo interno.
- **Criterios afectados:** CA-13; CA-8 (lote con reversión); RN-T5-4; DT-T5-8 («una reversión cae en la columna del movimiento que revierte, con signo contrario»).
- **Descripción:** Consumo solo cuenta las reversiones cuyo movimiento tiene cantidad negativa:
  - Una reversión de una salida (merma, consumo interno o la salida de ingredientes de un lote) tiene cantidad positiva y se ignora.
  - La reversión de la entrada del Intermedio de un lote tiene cantidad negativa y se cuenta como producción del Intermedio.

  Mermas sí resta bien sus reversiones.
- **Pasos para reproducir:**
  1. Marcar como insumo clave un Intermedio con receta y sus ingredientes, y dos insumos más (A y B).
  2. Registrar el 06/11 una merma de 0.5 kg de A y revertirla ese día.
  3. Registrar el 08/11 un consumo interno de 1 kg de B y revertirlo ese día.
  4. Registrar el 15/11 y el 16/11 un lote de 1 tanda, y revertir el segundo el 16/11.
  5. Consultar Consumo de noviembre.
  6. El 02/12, revertir la merma de A del 05/11 (1 kg), un consumo interno de A del 07/11 (1 kg) y el lote del 15/11, y consultar Consumo del 01/12 al 03/12.
- **Resultado esperado (SQL con RN-T5-4):**
  - Noviembre:
    - Jitomate: producción 1.5 kg, $37.50.
    - Sal: 0.02 kg, $0.24.
    - Salsa base: producción 0.
    - QA Masa: merma 1.25 kg, $25.00.
    - QA Queso: consumo interno 0.
  - 01/12–03/12:
    - Jitomate: producción −1.5 kg, −$37.50.
    - QA Masa: merma −1 kg, −$20.00, y consumo interno −0.5 kg (0.5 kg del 01/12 menos la reversión de 1 kg).
- **Resultado actual (API y pantalla):**
  - Noviembre:
    - Jitomate: producción 3 kg, $75.00.
    - Sal: 0.04 kg, $0.48.
    - Salsa base: producción 1 L, $37.74.
    - QA Masa: merma 1.75 kg, $35.00.
    - QA Queso: consumo interno 1 kg, $100.00.
    - Total de consumo: $475.22.
  - 01/12–03/12:
    - Jitomate: producción 0.
    - Salsa base: producción 1 L, $37.74.
    - QA Masa: merma 0 y consumo interno 0.5 kg, $10.00.
  - En el rango de 366 días, con todo revertido, Consumo sigue mostrando Jitomate en 3 kg y Salsa base en 2 L, $75.48.
- **Evidencia:**
  - Sonda de cuadre contra SQL: 10 fallos antes y 12 después de las reversiones tardías, todos en las comprobaciones «Consumo = SQL» y «CA-13».
  - Lectura de código previa (QR-1):
    - `consumption()` en `packages/core/inventory/report-repository.ts` pide `signedSums(..., ['negative'])` para `produccion`, `merma` y `consumo_interno`, también con `reversed: true`;
    - `sumMovements` de `packages/db/src/prisma-inventory-reports.ts` filtra `quantity < 0` sobre los movimientos de la reversión.
  - La prueba existente «CA-8 y CA-13» de `api/tests/unit/inventory-reports.test.ts` no tiene reversiones, y por eso no lo detecta.
- **Impacto:** el total de consumo y cada columna salen inflados con lo revertido, y un Intermedio marcado aparece consumido por producción.
- **Recomendación:**
  - Clasificar cada reversión por el signo del movimiento que revierte, no por el suyo, y restarla en su columna.
  - Excluir la reversión de la entrada del Intermedio, como ya se excluye su entrada.
  - Aplicarlo igual en el store en memoria y en Prisma.
- **Prueba funcional propuesta (la más barata, sin cobertura hoy):** ampliar la prueba existente «CA-8 y CA-13» de `restaurante/api/tests/unit/inventory-reports.test.ts`, con el store en memoria. Escenario:
  - una merma y un consumo interno revertidos en el mismo periodo, que deben quedar netos en 0;
  - un lote revertido en el mismo periodo: la producción de los ingredientes queda en 0 y el Intermedio marcado no tiene producción;
  - una reversión en un periodo posterior: el periodo original no cambia y el posterior muestra la cifra con signo negativo en su columna;
  - la merma de Consumo igual a Mermas limitado a insumos clave.

  Si el arreglo toca la consulta de Prisma, añadir una aserción equivalente en el caso de PR 2 de `restaurante/landing-pages/tests/integration/prisma-inventory-reports.test.ts`, que ya revierte una merma.

##### DEF-003

- **Severidad:** MINOR: la cifra se marca aparte, pero se lee como cero.
- **Regla afectada:** RN-T5-5 («"Sin costo" nunca vale 0: se cuenta y se muestra aparte»).
- **Descripción:** en Mermas y Consumo, una celda cuyas líneas son todas sin costo muestra «$0.00» seguido de «• 1 línea sin costo». Valorización (PR 1) muestra «Sin costo» en ese caso.
- **Pasos para reproducir:** con una merma de un artículo sin CPP («QA Sin CPP», motivo «otro», 1 kg), consultar Mermas y Consumo de noviembre.
- **Resultado esperado:** la celda no muestra un importe 0 cuando no hay ninguna línea con costo.
- **Resultado actual:**
  - Mermas: «Otro | QA Sin CPP | 1 kg | $0.00 | • 1 línea sin costo».
  - Consumo: merma «1 kg $0.00 • 1 línea sin costo».
  - La API devuelve `value: "0.00"` con `noCostLines: 1`.
- **Impacto:** reducido. El aviso aparece al lado y el total cuenta «1 sin costo».
- **Recomendación:** mostrar «Sin costo» cuando todas las líneas de la celda carecen de costo, como Valorización. Dejar el importe y el aviso cuando solo faltan algunas.

#### Regresión

- `npm test` completo en verde.
- RG-2: los reportes del PR 1 responden igual en `main` y en la rama.
- RG-3: la migración no toca otros datos.
- RG-4: la `api` de `main` convive con la columna nueva.
- La edición de artículos sigue funcionando: la API y el formulario del admin guardan, y el historial registra los cambios.

#### Responsive y accesibilidad

PASS, según las filas de axe, teclado, sin JavaScript y capturas de la tabla anterior.

#### Performance

R-1 y R-2 (≈60 000 movimientos y 10 peticiones simultáneas) **no se ejecutaron en esta ronda**, y la base de rendimiento no llegó a crearse. El arreglo de DEF-002 tiene que cambiar las consultas de Consumo, y probablemente las de Mermas, que comparten `signedSums` y `sumMovements`. Medirlas ahora daría cifras de un código que va a cambiar. Se ejecutarán completas en la ronda 2. Esto no cuenta como PASS.

#### Pendientes de revisión manual

- No se usó Claude in Chrome. La comprobación visual se hizo con capturas por CDP.
- Siguen en la lista de revisión manual del usuario OBS-31 y VoiceOver.

#### Preguntas para el usuario

1. **QR-2, filtro por usuario en Mermas.** Hoy, filtrar por un usuario muestra lo que ese usuario registró en el periodo: sus mermas y las reversiones que hizo él. Si otra persona revierte su merma, la reversión aparece en el filtro de esa otra persona, y la merma original del usuario sigue sin restar en su filtro. El Kardex filtrable (PR 1) usa el mismo criterio: el autor del movimiento. ¿Debe quedarse así, o el filtro debe atribuir la reversión al autor de la merma revertida?
2. **DEF-003.** ¿Se corrige en este PR junto con DEF-002, o se anota como observación?

#### Limpieza

- Base `restaurante_test_qa053pr2_main` borrada. `SHOW DATABASES LIKE 'restaurante\_test%'` queda vacío.
- La base de rendimiento `restaurante_test_qa053pr2_perf` no se creó.
- `api`, `inventory-manager` (los dos de la rama, el de la API caída y la `api` de `main`) y Chrome sin interfaz detenidos:
  - ningún puerto 3101 a 3106 ni 9301 a la escucha;
  - ningún proceso `src/server.ts`, `vitest` ni `remote-debugging-port=9301`.
- `git worktree list`: solo el checkout.
- Borrado `scratchpad/q053pr2`: copia de `main`, axe, sondas, perfil de Chrome, capturas y logs.
- No se abrieron pestañas de Claude in Chrome.
- Se dejaron sin tocar `scratchpad/test-full.log`, `checks.log` y `pr-body.md`, que no son de esta ronda.

#### Resultado final

QA_REJECTED

### PR 2: ronda 2 (2026-12-03, senior-qa)

Revalidación de las correcciones de DEF-002 y DEF-003. El usuario la aprobó con "Aprobar y repetir QA". Siguen vigentes, solo para este PR, las autorizaciones del plan: sondas y axe, copia de `main` y base de rendimiento. QR-2 lo decidió el usuario (filtro por el autor del documento del periodo, como el Kardex) y no es defecto. No se añadió ninguna prueba al repositorio ni se tocó código de producción.

#### Qué cambió

Lo describe "Correcciones de la ronda 1 de QA":

- `packages/core/inventory/{inventory-store,memory-inventory-store,report-repository}.ts`;
- `packages/db/src/prisma-inventory-reports.ts`;
- `packages/contracts/inventory-reports.ts`;
- `api/src/admin/inventory-report-routes.ts`;
- `inventory-manager/src/views/inventory-reports.ts`;
- 4 pruebas.

La migración, la marca «Insumo clave», los permisos, los controladores del admin y los reportes del PR 1 no cambiaron.

#### Entorno

- Base funcional `restaurante_test_qa053pr2_main`, preparada con el código de la rama:
  - `migrate deploy`, la semilla de desarrollo y 5 usuarios de QA;
  - el mismo escenario de la ronda 1, con reloj controlado: mermas de los 5 motivos; una merma revertida el mismo día por otro gerente; consumos internos, uno revertido el mismo día; ajuste; devolución; dos lotes del Intermedio «Salsa base», el segundo revertido el mismo día; conteo; merma con fecha del hecho 30/11 registrada el 01/12; y un artículo inactivo;
  - para DEF-003, una celda **sin ningún costo**: QA Sin CPP, con una merma «otro» y un consumo interno;
  - una celda **parcial**: QA Parcial, con una merma sin costo antes de comprar y otra con costo después.
  - 9 insumos clave marcados por la API como gerente, entre ellos el Intermedio y sus ingredientes Jitomate y Sal.
  - Después, el 02/12: reversiones de la merma del 05/11, del consumo interno del 07/11, del lote del 15/11 y de la merma sin costo.
- Base de rendimiento `restaurante_test_qa053pr2_perf`:
  - **60 009 movimientos** sintéticos del 03/12/2025 al 03/12/2026, insertados por SQL: 10 504 compras, 6 000 mermas de los 5 motivos, 3 000 consumos internos, 3 000 lotes, 1 501 ajustes, 1 500 conteos y 4 501 reversiones de merma, lote y consumo interno;
  - 40 artículos, de ellos 33 clave e Intermedios, y 1 de cada 97 líneas sin costo;
  - `ANALYZE TABLE`.
- Servidores, arrancados con `env -i`:
  - `api` e `inventory-manager` de la rama en los puertos 3101 y 3102;
  - la `api` de `main` (copia por `git archive`, con su propio cliente Prisma) en el 3103, para RG-2;
  - después, la `api` de la rama sobre la base de rendimiento en el 3103.
- Chrome sin interfaz con CDP en el puerto 9301, y axe-core 4.10.2 (sha256 `9ea2d2d6917da998…`).
- La sonda de cuadre de la ronda 1 se rehízo y se amplió con:
  - el valor `null` esperado cuando todas las líneas de una celda son sin costo, y la suma de las filas;
  - la cantidad, además del valor, en CA-13;
  - el Intermedio sin producción;
  - CA-13 contra el Kardex filtrable.

#### Pruebas ejecutadas

| Prueba | Resultado |
| --- | --- |
| `npm run build:css` / `typecheck` / `lint` | 0 / 0 / 0. `lint`: «966 archivos revisados, sin datos privados.» |
| `npm test` | Código 0. api: 59 archivos y 1312 pruebas; landing-pages: 66 y 924; inventory-manager: 22 y 333. |
| DEF-002, cuadre de Mermas y Consumo contra SQL independiente, 9 rangos (noviembre, 06/11, 08/11, 09/11–11/11, 16/11, 01/11–03/12, 01/12–03/12, 02/12 y 366 días), antes y después de las reversiones del 02/12 | **102 de 102 PASS** antes y **102 de 102** después. Por rango comprueba: filas de Mermas; Σ filas = Σ motivos = Σ artículos = total; columnas de Consumo con las reversiones netas; Intermedio sin producción; CA-13 (merma de Consumo = Mermas de insumos clave, en valor y en cantidad); CA-8 (total = producción + merma + consumo interno, venta `null`, totales = Σ filas); y `null` en los subtotales y totales. |
| C-3, reversiones en el mismo periodo (noviembre) | Jitomate: producción 1.500 kg, $37.50 (en la ronda 1 salía 3 kg, $75.00). Sal: 0.020 kg, $0.24. **Salsa base no aparece con producción** (en la ronda 1, 1 L, $37.74). QA Masa: merma 1.250 kg, $25.00. QA Queso: consumo interno 0 (en la ronda 1, 1 kg, $100.00). Total de consumo: $299.74. PASS |
| C-4 / X-1, reversiones en un periodo posterior (02/12) | Consumo del 02/12: Jitomate −1.500 kg / −$37.50; Sal −0.020 kg / −$0.24; QA Masa con merma −1 kg / −$20.00 y consumo interno −1 kg / −$20.00; QA Sin CPP con merma −1 kg «Sin costo»; Salsa base en 0. Mermas del 02/12: −$20.00 y 1 línea sin costo. Noviembre cuadra con SQL antes y después: no cambia. En el rango de 366 días, todo lo revertido queda en 0 (Jitomate, Sal y Salsa base fuera). PASS |
| CA-13, segunda viñeta: Mermas frente al Kardex filtrable (`tipo=merma` menos `tipo=reversion` de movimientos de merma, paginado) en 3 rangos con fecha del hecho = fecha de registro (01/11–29/11, 02/12 y 06/11–08/11) | Iguales en los 3. La sonda comprueba por SQL que en esos rangos no hay ningún movimiento con fechas distintas. PASS |
| DEF-003 en la API | Una celda sin ningún costo da `value: null` con `noCostLines`: la fila de Mermas, el subtotal «otro» del 09/11, el total de Mermas del 09/11, y la merma, el consumo interno, el total de la fila y los totales de columna de Consumo. Una celda parcial da importe y `noCostLines`: QA Parcial `"10.00"` con 1; total de Mermas de noviembre `"252.00"` con 2; merma de Consumo `"242.00"` con 2. Una celda sin líneas da `"0.00"`. PASS |
| DEF-003 en el admin, Mermas | Celda sin costo: «• Sin costo • 1 línea sin costo». Parcial: «$10.00 • 1 línea sin costo». Total parcial: «$252.00 \| 2 sin costo». Total sin ningún costo (09/11): «• Sin costo \| 2 sin costo». Ya no aparece «$0.00» en las celdas sin costo. PASS |
| DEF-003 en el admin, Consumo | Filas: «Sin costo» en merma, consumo interno y total de QA Sin CPP; QA Parcial con «$10.00 • 1 línea sin costo». Un total de columna sin ningún costo (09/11) muestra «• Sin costo». **Un total de columna parcial muestra solo el importe**, sin el aviso: «Total (valor) \| $37.74 \| $242.00 \| $20.00 \| — \| $299.74», aunque la API trae `noCostLines` 2, 1 y 3 (DEF-004). |
| Contrato con `value: null` | La API valida su respuesta con el esquema del contrato (`costValue = valueText.nullable()`). El admin interpreta y pinta sin error todas las respuestas con `null`. |
| CA-1 en las dos rutas (el arreglo cambió las rutas) | Cocina y editor 403; sin sesión 401. PASS |
| CA-12 en las dos rutas | 9 de 9 casos dan 422 con error en su campo y sin `rows`, también una fecha imposible (30/02). PASS |
| CA-14 | `CHECKSUM` de documentos, movimientos, existencias y artículos igual antes y después de consultar. `inventory:verify`: `inventory_verify_ok artículos=27 movimientos=48 documentos=38`. PASS |
| Regresión de accesibilidad: axe por CDP a 360 y 1280 px en Mermas y Consumo (noviembre, 09/11 sin costo, 02/12 en negativo y 422) | **0 violaciones en 16 combinaciones**. Un `h1`, sin desbordamiento horizontal (360/360 y 1280/1280) y 0 errores de consola. «Sin costo» es texto, no solo color. PASS |
| RG-2: reportes del PR 1 en `main` y en la rama, sobre la misma base | Kardex (rango, página 2 y artículo), Valorización (actual y al 20/11), Compras, Precios (2 artículos), Opciones y Existencias: **10 de 10 idénticos byte a byte**. PASS |
| R-1: rendimiento sobre 60 009 movimientos, media de 5 tras calentar | Mermas: del mes 31,7 ms; 366 días 125,5 ms; con motivo 29,8 ms; con categoría 136,4 ms; con artículo 15,3 ms; con usuario 129,8 ms. Consumo: del mes 34,2 ms; 366 días 201,9 ms; con categoría 192,2 ms. Todas por debajo del objetivo orientativo de 300 ms. PASS |
| R-1, `EXPLAIN FORMAT=TREE` de la agregación equivalente a `sumMovements`, original y reversión | Original: búsqueda en `inventory_document_type_id_idx`, después `inventory_movement_document_id_line_key` por documento y el artículo por `PRIMARY`. Reversión: el mismo índice por `type='reversion'`, el revertido por `PRIMARY` y los movimientos por `document_id`. Ningún recorrido completo de tabla; solo la tabla temporal del `GROUP BY` sobre las filas filtradas. |
| R-2: concurrencia, 3 rondas de 10 peticiones simultáneas (5 de Consumo y 4 de Mermas de 366 días, y Existencias) con el pool de 5 | 30 de 30 respuestas 200, sin códigos de error, sin `P2024` ni 503, y ningún error en el log de la `api`. Latencia máxima por ronda: 688, 686 y 685 ms. PASS |
| R-1 a volumen: la misma sonda de cuadre sobre la base de rendimiento | **102 de 102 PASS**, con los tres cuadres de CA-13 contra el Kardex filtrable. |

#### Criterios de aceptación

| CA | Resultado |
| --- | --- |
| CA-7 | PASS: cuadre con SQL, una merma revertida en el mismo periodo deja 0, y una revertida después resta en su periodo sin cambiar el original. |
| CA-8 | PASS: cada tipo en su columna, también con lotes revertidos; el Intermedio no tiene producción. Las devoluciones, los artículos sin marca y la venta, verificados en la ronda 1, salen igual en el cuadre de esta ronda. |
| CA-13 | PASS en las dos viñetas, con datos funcionales y con volumen. |
| CA-1, CA-12 y CA-14 (rutas del arreglo) | PASS |
| CA-15 (pantallas del arreglo) | PASS |
| CA-9 y CA-17 | PASS en la ronda 1, sin cambios por el arreglo. |

#### Defectos

- DEF-002 (CRITICAL): **corregido y verificado** con el escenario de la ronda 1 y en volumen.
- DEF-003 (MINOR): **corregido y verificado** en las celdas, filas, subtotales y totales de la API, y en las celdas y totales sin ningún costo del admin.

##### DEF-004

- **Severidad:** MINOR. Las filas de la tabla sí muestran el aviso, y el importe del total es correcto (suma de las filas con costo).
- **Regla afectada:** RN-T5-5 («se cuenta y se muestra aparte»). También la corrección de DEF-003: si solo faltan algunas líneas, se mantienen el importe y el aviso.
- **Descripción:** en Consumo, la fila «Total (valor)» muestra el importe de una columna parcial sin el aviso «N líneas sin costo». Mermas sí lo muestra en su total («$252.00 \| 2 sin costo»).
- **Pasos para reproducir:** con una merma sin costo y otra con costo de insumos clave en noviembre, abrir Consumo del 01/11 al 30/11.
- **Resultado esperado:** el total de merma y el total de consumo dicen cuántas líneas sin costo excluyen, como las filas y el total de Mermas.
- **Resultado actual:** «$242.00» y «$299.74», sin aviso. La API trae `noCostLines` 2 y 3.
- **Evidencia:** el HTML del `tfoot` de Consumo: las celdas solo tienen el importe.
- **Impacto:** reducido. Quien lee solo el total no sabe que excluye líneas sin costo.
- **Recomendación:** mostrar en las celdas del total de Consumo el mismo aviso que en las filas cuando `noCostLines > 0` y el valor no es `null`.
- **Prueba:** si se corrige, basta ampliar la aserción de las filas «Sal sin costo» de `inventory-manager/tests/integration/inventory-reports.test.ts` al `tfoot` de Consumo.

#### Regresión

- `npm test` completo en verde.
- Los reportes del PR 1 responden igual que en `main`.
- axe en 0 en las pantallas cambiadas.
- CA-1, CA-12 y CA-14 se mantienen.

#### No repetido y por qué

- **RG-3 y RG-4** (migración sobre datos de T1 a T4, y la `api` de `main` sobre la base migrada): el arreglo no toca la migración, el esquema ni la escritura de la marca.
- **CA-9** (marca, historial, padre y Compuesto, formulario y `?clave=si`): no cambian `item-schema.ts`, `inventory-repository.ts`, `inventory-routes.ts` ni las vistas de artículos.
- **CA-17** (API caída): el controlador de reportes y la gestión de fallos del admin no cambiaron.
- **Teclado y sin JavaScript:** el arreglo solo cambia el contenido de las celdas. La estructura del formulario y de las tablas es la misma, y axe se repitió en las dos pantallas.
- **Filtros de Mermas por artículo, categoría y motivo, y QR-2:** ya cuadran en la ronda 1. El cuadre de esta ronda cubre el cálculo, que es lo que cambió. QR-2 lo decidió el usuario.
- **Captura visual:** sustituida por el texto renderizado de las filas y el `tfoot`, que es donde cambió la pantalla.

#### Pendientes de revisión manual

- No se usó Claude in Chrome.
- Siguen OBS-31 y VoiceOver en la lista del usuario.

#### Limpieza

- Bases `restaurante_test_qa053pr2_main` y `restaurante_test_qa053pr2_perf` borradas. `SHOW DATABASES LIKE 'restaurante\_test%'` queda vacío; las bases de `npm test` se borraron solas.
- Detenidos las dos `api` de la rama, el `inventory-manager`, la `api` de `main` y Chrome sin interfaz:
  - ningún puerto 3101 a 3107 ni 9301 a la escucha;
  - ningún proceso `src/server.ts`, `vitest` ni `remote-debugging-port=9301`.
- `git worktree list`: solo el checkout.
- Borrados `scratchpad/q053pr2r2` (copia de `main`, axe, sondas, perfil de Chrome y logs) y `scratchpad/r2-test.log`. El scratchpad queda vacío.
- No se abrieron pestañas de Claude in Chrome.

#### Resultado final

QA_APPROVED. DEF-004 (MINOR) no bloquea. El usuario decide si se corrige antes del commit o se anota.

**Decisión del usuario sobre DEF-004:** "A: anotar y seguir (Recomendado)". Queda como **observación abierta** y no se corrige en el PR 2:
- Hoy, la fila «Total (valor)» de Consumo muestra solo el importe cuando a algunas líneas les falta costo, sin el aviso «N líneas sin costo».
- Propuesta: añadir el aviso y ampliar la aserción de las filas «Sal sin costo» de `inventory-manager/tests/integration/inventory-reports.test.ts` para que compruebe también el pie de la tabla.

### PR 3: ronda 1 (2026-12-04, senior-qa)

Rama `feature/REQ-F-053-reportes-inventario-escandallos`, sin commit, sobre `main` `844d370`. Plan aprobado por el usuario ("Aprobar el plan"), con las 3 autorizaciones concedidas solo para este PR: sondas y axe-core, copia de `main` y base de rendimiento. NotebookLM no expone herramientas en esta sesión, así que no se consultó.

#### Entorno

- MySQL 8.4 de pruebas (`restaurante-mysql-dev-1`, puerto 3307).
- Base funcional `restaurante_test_qa053pr3_main`:
  - migrada y con la semilla de desarrollo;
  - 4 usuarios QA: administrador, gerente, Cocina y editor de Molotes;
  - escenario con reloj controlado (`scenario.ts`, repositorios de `core` con el store de Prisma y `America/Mexico_City`).
- Base de rendimiento `restaurante_test_qa053pr3_perf`:
  - 60 009 movimientos;
  - 200 Compuestos y 50 Intermedios, con 3 versiones de receta cada uno (753 versiones y 6 007 líneas);
  - 3 036 cambios en el historial de artículos;
  - `ANALYZE TABLE` aplicado.
- Servidores:
  - `api` de la rama en el 3101 (webhook 3105) y admin de la rama en el 3102;
  - `api` de `main` (copia por `git archive` con su cliente Prisma) en el 3103 (webhook 3106) y admin de `main` en el 3104;
  - `api` de rendimiento en el 3107 (webhook 3108);
  - `api` desechable para A-2 en el 3109 (webhook 3110);
  - Chrome sin interfaz con CDP en el 9301, y axe-core 4.10.2 por `npm pack` (sha256 `9ea2d2d6917da998…`).

#### Pruebas ejecutadas

| Prueba | Acción | Resultado |
| --- | --- | --- |
| RG-1 | `npm run build:css`, `typecheck`, `lint` y `npm test` | 0 en los cuatro. lint revisó 967 archivos sin avisos. Tests: api 59 archivos/1314, landing-pages 66/925, inventory-manager 22/335 |
| E-1 a E-9, L-1 a L-3 | Cálculo independiente (`calc.ts`): SQL sobre versiones, líneas, movimientos e historial, más un costeo propio con BigInt, sin `createCostCalculator`. Se comparan lista (con todas sus páginas) y detalle por ingrediente, hoy y en 12 fechas (31/12/2025, 04, 05, 09, 10, 11, 16, 19, 24 y 30/11, y 01 y 03/12) | 194 comprobaciones, 0 fallos. Se repitió tras las compras de RG-4 (194/0) y tras la edición de E-5 (54/0) |
| E-1 (CA-10) | Para cada Compuesto e Intermedio con receta (10), escandallo de hoy (lista y detalle) frente a `GET articulos/:id/recetas`: versión, total, costo por unidad, faltantes y, por línea, ingrediente, cantidad bruta, costo unitario, fuente e importe | 10 iguales, 0 distintos (3 ejecuciones) |
| E-2 | `fecha=<hoy>` frente a fecha vacía, Compuestos e Intermedios | Respuestas idénticas (`date` null en ambas) |
| E-10 | `tipo=intermedio`; paginación de 50 en la base de rendimiento (201 Compuestos: 5 páginas) | Correcto; `calc.ts` recorrió todas las páginas: 759 comprobaciones, 0 fallos |
| N-1 a N-3 | Filtros inválidos en la API | Ver CA-12 |
| A-1 | 5 roles × lista y detalle, hoy y a una fecha, en la API y en el admin, más el índice | Ver CA-1 |
| A-2 | Admin con la `api` caída, después de iniciar sesión | 503 en lista y detalle |
| W-1 | `CHECKSUM TABLE ... EXTENDED` de 7 tablas del inventario antes y después de consultar, más `inventory:verify` | Iguales; `inventory_verify_ok artículos=36 movimientos=17 documentos=14` |
| X-1 a X-4 | CDP a 360 y 1280 px en 14 pantallas | Ver Accesibilidad |
| F-1 a F-3 | Ayudas de fecha de los 6 formularios de alta y de los 7 reportes; mensajes de compra, merma y vista previa del lote en la rama y en `main` | Ver CA-16 |
| F-4 | Claude in Chrome (Chrome del usuario, en español): «Nueva compra» y Escandallos | El control muestra `04/12/2026` y `10/11/2026` (dd/mm/aaaa) |
| D-1 a D-4 | `git diff`, contraste con `router.ts` y `routes.ts`, revisión de los enlaces | Ver CA-18 |
| RG-2, RG-3 | 18 respuestas de la API, rama frente a `main`, sobre la misma base | 18/18 idénticas byte a byte |
| RG-4, RG-5 | Alta de compra válida en ambas; HTML del admin en 17 pantallas, rama frente a `main` (sin CSRF ni `requestId`) | Ver Regresión |
| R-1, R-2 | Tiempos y `EXPLAIN` en la base de rendimiento | Ver Performance |

#### Criterios de aceptación

- **CA-10: PASS.**
  - E-1: los 10 escandallos de hoy coinciden con la API de la receta en todos los campos.
  - E-2: `fecha=hoy` es idéntico a la fecha vacía.
- **CA-11: PASS.** Valores de la API (y de la pantalla) que confirman el cálculo independiente:
  - E-3 (versión):
    - QA Pizza al 19/11 usa la v1 (0.5 de Harina) y hoy la v2 (0.6).
    - QA Masa preparada al 17/11 usa la v1 (2 kg) y el día de la v2, 18/11, la v2 (3 kg).
  - E-4 (CPP):
    - Harina al cierre del 10/11 vale $25.0001: (200 + 300) / 20.
    - Ese valor no incluye la compra de las 00:10 del 11/11 ni la compra registrada el 15/11 con fecha del hecho 08/11.
    - La compra del 09/11 y su reversión dejan el CPP en 20 antes de la compra de las 23:30.
    - El lote del 12/11 (Intermedio) no altera la lectura.
  - E-5 (referencia):
    - QA Queso, editado a 20 el 15/11, renombrado y editado a 15 el 16/11, vale $10.0000 al 10/11 y $15.0000 al 19/11. El cambio de nombre no movió la referencia.
    - Inventariable: QA Chile se cambió hoy a no inventariable con referencia 8. Hoy, QA Salsa roja vale $4.7000 (Chile a $8.0000 por referencia). Al 03/12 queda «Sin costo» (Chile sin CPP ni referencia), como era.
  - E-6: la importación maestra solo crea artículos (los que ya existen se omiten o chocan: no puede cambiar un costo después). Todos los artículos de la base (38) tienen su `create` en el historial, también los de la semilla, y la reactivación no toca los campos de costo. Con esto queda cubierto QR-1.
  - E-7: QA Quesadilla al 10/11 muestra «Sin costo (falta 1)» en la lista. El detalle nombra «QA Chile (en QA Quesadilla → QA Salsa roja → QA Chile)» y no muestra 0 en ninguna celda.
  - E-8:
    - QA Torta (creada el 25/11) no aparece en la lista del 10/11. Su detalle da 200 con «QA Torta no tenía receta vigente al cierre del 10/11/2026.» (`current: null`, según el contrato).
    - QA Molote, con la receta cerrada el 02/12: 200 sin receta el 02/12 y hoy, y v1 hasta el 01/12.
  - E-9: QA Pizza al 10/11 explota QA Masa preparada con su v1 y el CPP de esa fecha ($50.0002 = 2 × 25.0001), no con los de hoy ($160.0002).
  - L-1: QA Sope, con la v1 de las 23:30 del 10/11 y la v2 de las 00:10 del 11/11: al 10/11, v1 ($25.0001); al 11/11, v2 ($73.3334).
  - L-2:
    - Compra: la de las 23:30 cuenta y la de las 00:10 no (E-4).
    - Referencia: QA Sal pasó a 6 a las 23:30 y a 7 a las 00:10. QA Molote al 10/11 vale 7.0000 (Sal 6) y al 30/11, 8.0000 (Sal 7).
  - L-3:
    - Fin de mes: Comino pasó a 2 el 01/12 a las 00:10. QA Molote vale 8.0000 al 30/11 y 9.0000 al 01/12.
    - Fin de año: QA Hoja pasó a 2 el 01/01/2026 a las 00:10. QA Tamal vale 1.0000 al 31/12/2025 y 2.0000 al 01/01/2026.
- **CA-1 / RN-T5-10 (escandallos): PASS.**
  - API: administrador y gerente 200; Cocina y editor 403 `FORBIDDEN_ROLE` sin datos; sin sesión 401. Igual en lista, detalle, hoy y a una fecha.
  - Admin: administrador y gerente 200, Cocina y editor 403, y sin sesión 303 a `/acceso?next=…` con la query completa.
  - El enlace «Escandallos» del índice aparece a administrador y gerente; Cocina recibe 403 en el índice.
- **CA-12 (escandallos): PASS.**
  - Lista: fecha futura → 422 «La fecha no puede ser futura.». `2026-02-30`, `04/12/2026` y `ayer` → 422 «Escribe una fecha válida.».
  - `tipo` platillo, insumo o reventa → 422 «Elige un tipo de la lista.». `pagina` 0, -1 o abc → 422.
  - Sin datos parciales en ningún 422.
  - Una página mayor que la última da 200 con lista vacía y `page.total` (6). Es coherente con los reportes del PR 1.
  - Un parámetro desconocido se ignora (contrato).
  - Detalle: id inexistente, Insumo, no inventariable, Reventa, padre, `abc`, `0`, `-1` y `1.5` → 404 `ITEM_NOT_FOUND`. Una fecha inválida o futura → 422.
  - N-3: el 01/01/2020 da una lista vacía con `total: 0`, y la pantalla lo dice.
  - Admin: la fecha futura da 422 con el resumen de error, y el id inexistente da 404.
- **CA-14: PASS.** Checksums idénticos antes y después de consultar, e `inventory:verify` sin diferencias.
- **CA-15: PASS.** Ver Accesibilidad y Responsive.
- **CA-16: PASS.**
  - F-1: saldo inicial, compra, ajuste, merma, consumo interno y lote dicen «Formato dd/mm/aaaa. Hoy o hasta 31 días atrás (desde el 03/11/2026); nunca una fecha futura.», con `min=2026-11-03` y `max=2026-12-04`. La devolución no tiene campo de fecha.
  - F-2: Kardex, Valorización, Compras, Mermas, Consumo, Escandallos y Precios dicen «Formato dd/mm/aaaa.». Los conteos no tienen fecha.
  - F-3:
    - Rama: «Escribe la fecha.», «Escribe una fecha válida.», «La fecha no puede ser futura.» y «La fecha puede ser de hasta 31 días atrás.», en compra, merma y lote.
    - `main` decía «… (AAAA-MM-DD).» en los dos primeros.
    - No queda `AAAA-MM-DD` en ningún mensaje de `api/src`, `packages` ni `inventory-manager/src`, solo en comentarios y en el esquema generado.
  - F-4: PASS en Chrome en español (dd/mm/aaaa). OBS-5 sale de la lista manual para Chrome; otros navegadores siguen sin comprobar.
- **CA-17: PASS.** Con la `api` caída, lista y detalle dan 503 «Servicio no disponible. No se pudo conectar con el sistema…», sin puerto, `ECONNREFUSED` ni traza.
- **CA-18: PASS, con DEF-005 (TRIVIAL).**
  - D-1: `git diff --numstat -- .claude/CLAUDE.md` da `1 0`: solo la línea de §8 sobre los reportes.
  - D-2: `arquitectura.md` coincide con lo real:
    - las 9 rutas de `router.ts` (opciones, kardex, valorización, compras, `precios/:id`, mermas, consumo, `escandallos` y `escandallos/:id`);
    - las del admin en `routes.ts`;
    - los 4 módulos citados existen;
    - los permisos (`manage`, 403 `FORBIDDEN_ROLE`) son los observados.
  - D-3: `git status` muestra `RM in-progress/REQ-F-049… -> done/REQ-F-049…`. El estado es `DONE`, con la «Hoja de ruta … (v7)» y T5 descrito.
  - D-4:
    - Todos los enlaces Markdown relativos de REQ-F-049, REQ-F-053, `arquitectura.md`, `.claude/CLAUDE.md` y `restaurante/README.md` resuelven.
    - Los 5 enlaces rotos de toda `.claude/docs` son ejemplos de texto en tickets antiguos ya cerrados (REQ-F-030, 047 y 048) que este PR no toca.
    - Los enlaces de REQ-F-049 a `../in-progress/REQ-F-053-…` (líneas 5, 39, 119, 136 y 2338) son válidos hoy y quedan pendientes del cierre de REQ-F-053, como estaba declarado.
    - QR-9: ver DEF-005.

#### Defectos encontrados

### DEF-005
- Severidad: TRIVIAL
- Criterio de aceptación afectado: CA-18 (cierre de la documentación), solo como texto.
- Descripción: dos tickets cerrados citan como texto la ruta vieja de REQ-F-049, que ya está en `done/`.
- Pasos para reproducir: `grep -rn "in-progress/REQ-F-049" .claude/docs/done/`.
- Resultado esperado: ninguna referencia de los tickets cerrados apunta a una ruta que ya no existe.
- Resultado actual:
  - `.claude/docs/done/REQ-F-050-recetas-multinivel-costo-teorico.md:51` dice «… está en REQ-F-049 (`.claude/docs/in-progress/REQ-F-04…`».
  - `.claude/docs/done/REQ-F-051-kardex-compras-cpp-existencias.md:1206` lista `.claude/docs/in-progress/REQ-F-049-epica-inventario-catalogo-articulos.md`.
  - Son texto entre comillas invertidas, no enlaces. La línea 1206 de REQ-F-051 forma parte de un registro histórico de archivos tocados.
- Evidencia: la salida del grep anterior. El revisor de enlaces no los cuenta como rotos porque no son enlaces.
- Impacto: quien lea esos tickets busca el archivo en la carpeta equivocada. No afecta a ningún comportamiento.
- Recomendación: que el usuario decida si se actualiza la línea 51 de REQ-F-050 (es una referencia viva al marco de la épica) y se deja la 1206 de REQ-F-051 como historial. No hace falta ninguna prueba: es documentación.

#### Observaciones (no bloquean)

- **OBS-33 (rendimiento, QR-7).**
  - `EXPLAIN` de versiones vigentes: `type=ALL` sobre `inventory_recipe_version` (753 filas, sin índice que use `valid_from`/`valid_to` sin `item_id`).
  - `EXPLAIN` del historial desde la fecha: `type=ALL` con filesort sobre `inventory_change` (3 082 filas): no hay índice por `at`.
  - Con este volumen cuestan unos 50 ms por petición, muy por debajo del objetivo. Crecen de forma lineal con el historial y las versiones.
  - Si el historial llega a cientos de miles de filas, un índice `(entity, at)` lo resolvería. Hoy no hace falta.
- **OBS-34 (accesibilidad, no es de este PR).**
  - Al recorrer con Tab el campo de fecha en Chrome, la cuarta parada es el botón nativo del calendario dentro de `input type=date`, sin contorno visible (`:focus-visible` falso).
  - Ocurre igual en la Valorización de la rama y en la de `main` (puerto 3104): viene del control nativo y existía antes.
  - El resto de paradas tiene foco visible.

#### Regresión

- RG-2 y RG-3: las 18 respuestas de la `api` son idénticas byte a byte entre `main` y la rama sobre la misma base.
  - Respuestas comparadas: Kardex (rango y artículo), Valorización (actual y al 10/11), Compras, Precios, Mermas, Consumo, Opciones, Existencias, lista de recetas (y `tipo=intermedio`), receta de 3 artículos, «usado en» e ingredientes.
  - `/inventario/por-reordenar` da 404 en ambas.
  - `main` no tiene escandallos (404).
- RG-4:
  - Una compra válida da 201 en ambas.
  - Los errores de fecha de compra, merma y vista previa del lote son iguales salvo los dos mensajes de `readOccurredOn`: vacío y mal escrito sin «(AAAA-MM-DD)».
  - Los mensajes de fecha futura, fuera de ventana y los demás campos no cambian.
- RG-5: HTML del admin, rama frente a `main`:
  - 14 de 17 pantallas idénticas: documentos, documento, Kardex del artículo, Existencias, los 6 reportes, recetas y receta.
  - Las 3 distintas solo difieren en:
    - la ayuda nueva de la fecha de «Nueva compra» y del lote (`03/11/2026` en lugar de `2026-11-03`, con «Formato dd/mm/aaaa.»);
    - el enlace «Escandallos» con su texto en el índice;
    - el `requestId` aleatorio.
- RG-6: DEF-004 y OBS-1 a OBS-4, 6 y 7 siguen como estaban. El HTML de Consumo y Mermas es idéntico a `main`, y las respuestas de la API también.

#### Responsive

- A 360 y 1280 px no hay desbordamiento horizontal en las 14 pantallas (`scrollWidth = innerWidth`).
- A 360 px, las tablas se desplazan dentro de su contenedor (alcanzable con Tab), como en los reportes del PR 1 y del PR 2.
- Capturas revisadas (lista a 360, detalle a 1280 y «Sin costo» a 360): coherentes con el sistema visual del admin. No hay definición propia en `_stich_source_/`.

#### Accesibilidad

- axe-core 4.10.2 da 0 violaciones en las 28 combinaciones de pantalla y ancho:
  - lista: hoy, 10/11, intermedios, vacía y 422;
  - detalle: hoy, 10/11, «Sin costo», sin receta y 404;
  - el índice, «Nueva compra», «Nueva merma» y el lote.
- Un `h1` por pantalla, cada tabla con `caption` y `th`, sin nombres de región duplicados y sin errores en la consola.
- Teclado: el recorrido completo de lista y detalle tiene foco visible en enlaces, campo, selector, botones y región de la tabla. La única excepción es OBS-34, que ya estaba en `main`.
- El aviso «Sin costo» nombra el ingrediente y su ruta con texto, no solo con color.
- Sin JavaScript, el formulario GET envía `?fecha=2026-11-10&tipo=` y muestra «Escandallos de los Compuestos al cierre del 10/11/2026».

#### UX/UI

- Las pantallas dicen qué se usa a una fecha («la versión de receta vigente entonces, el CPP del último movimiento hasta ese día y el costo de referencia de esa fecha. Los nombres son los actuales.»).
- «Sin costo (falta N)» nunca aparece como 0.
- El detalle muestra la fuente de cada línea (CPP, Referencia o Receta).
- Los nombres actuales en fechas pasadas (QA Queso fresco al 10/11) son la decisión documentada QR-6, no un defecto.

#### Performance

Base de rendimiento, 5 ejecuciones por caso:

| Caso | Media (ms) | Máximo (ms) |
| --- | --- | --- |
| Lista hoy | 46 | 60 |
| Lista al 10/11 | 51 | 54 |
| Intermedios al 15/03 | 55 | 58 |
| Página 4 al 30/09 | 52 | 53 |
| Detalle hoy | 40 | 45 |
| Detalle al 10/11 | 53 | 55 |
| Valorización (control del PR 1) | 28 | 30 |

- R-2: 10 peticiones simultáneas con fechas distintas tardaron 337 ms en total, todas 200, sin `P2024` ni 503.
- `EXPLAIN`: ver OBS-33. El último movimiento anterior usa `inventory_movement_item_id_recorded_at_idx` (rango, `Using index`). La consulta de artículos es por clave primaria.
- Objetivo orientativo (< 300 ms): se cumple con holgura.

#### SEO

No aplica: es un admin interno.

#### Pendientes de revisión manual

- VoiceOver (OBS-31), como en los PR anteriores.
- OBS-5 en navegadores distintos de Chrome (Safari y Firefox) con el idioma en español. En Chrome quedó comprobado (F-4).

#### Limpieza

Se declara en el resultado devuelto a la sesión principal, después de comprobarla.

#### Resultado final

QA_APPROVED.

- Pasan con evidencia CA-10, CA-11, CA-16 y CA-18, y en lo nuevo CA-1, CA-12, CA-14, CA-15 y CA-17.
- Sin defectos BLOCKER, CRITICAL ni MAJOR. DEF-005 (TRIVIAL, solo texto en tickets cerrados) no bloquea.
- RG-2 a RG-5 sin diferencias no explicadas.
- `npm test`, `typecheck`, `lint` y `build:css` en verde.
- No se añadió ninguna prueba al repositorio.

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
- 2026-12-03, senior-fullstack: CI del PR #218 con el PR ya listo (ejecución 47215135725, commit `8dfc60b`): `calidad`, `docker`, `auditoria`, `pruebas (1/2)`, `pruebas (2/2)`, `cambios`, `verificacion` y GitGuardian en `pass`. `deploy`, `publish`, `validado` y `vigente` quedan en `skipping`, que es lo normal en un PR.
- 2026-12-03, senior-fullstack: el usuario confirma el merge del PR 1 ("mergeado"): PR #218, merge commit `173a279`.
  - Se borraron la rama local y la remota `feature/REQ-F-053-reportes-inventario`.
  - Solo queda el worktree principal.
  - El PR 2 se trabaja en la rama `feature/REQ-F-053-reportes-inventario-mermas-consumo`, creada desde `main` (`173a279`). Estado: `IN_PROGRESS`.
- 2026-12-03, senior-fullstack: implementa el PR 2 (marca «Insumo clave» con la columna `key_input`, Mermas y Consumo de insumos clave; CA-7 a CA-9 y CA-13). `build:css`, `typecheck`, `lint` y `npm test` en 0, sin commit. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.
- 2026-12-03, senior-qa: el usuario aprueba la implementación del PR 2 ("Aprobar e ir a QA"). Se registra el "QA Action Plan" del PR 2, ronda 1:
  - Mermas, Consumo y la marca «Insumo clave», con cuadres contra SQL independiente y reversiones en el mismo periodo y en uno posterior;
  - matriz de roles, accesibilidad con axe por CDP, rendimiento y concurrencia con volumen, migración sobre datos de T1 a T4 y la `api` de `main` con la base migrada.

  Riesgo prioritario QR-1, visto al leer el código y sin ejecutar: Consumo podría no restar las reversiones de merma, consumo interno y lote. Se piden 3 autorizaciones nuevas: sondas y axe, copia de `main` y base de rendimiento. Sin ejecutar pruebas. NotebookLM no expone herramientas en la sesión. Estado: `NEEDS_QA_PLAN_APPROVAL`.

- 2026-12-03 — senior-qa — Q2 del PR 2, ronda 1. Resultado: **QA_REJECTED**.
  - Plan aprobado con "Aprobar el plan" y las 3 autorizaciones. Sin pruebas permanentes nuevas y sin tocar código de producción.
  - Pasan: `build:css`, `typecheck`, `lint` y `npm test`; migración y convivencia con `main`; CA-1, CA-7, CA-9, CA-12, CA-14, CA-15 y CA-17.
  - QR-1 confirmado como DEF-002 (CRITICAL): Consumo no resta las reversiones de lotes, mermas y consumos internos, y cuenta como producción la reversión de la entrada del Intermedio. Fallan CA-13 y CA-8 con reversiones. Se propone ampliar la prueba «CA-8 y CA-13» de `api/tests/unit/inventory-reports.test.ts`.
  - DEF-003 (MINOR): una celda solo con líneas sin costo muestra «$0.00».
  - QR-2 (filtro por usuario y reversiones de otra persona) queda como pregunta para el usuario.
  - Rendimiento aplazado a la ronda 2, porque el arreglo cambia las consultas.
  - Limpieza comprobada. NotebookLM no expone herramientas en la sesión.
- 2026-12-03, senior-fullstack: corrige DEF-002 (Consumo resta las reversiones en la columna del movimiento revertido y excluye la reversión de la entrada del Intermedio) y DEF-003 (celdas todas sin costo: «Sin costo», `value: null`) de la ronda 1 del QA del PR 2. QR-2 se deja como en el Kardex, por decisión del usuario. `build:css`, `typecheck`, `lint` y `npm test` en 0. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.
- 2026-12-03 — senior-qa — Q2 del PR 2, ronda 2. Resultado: **QA_APPROVED**.
  - DEF-002 y DEF-003 corregidos y verificados:
    - cuadre contra SQL de 102 de 102 comprobaciones antes y después de las reversiones tardías, y también con 60 009 movimientos;
    - CA-13 contra el Kardex filtrable;
    - `value: null` y «Sin costo» en celdas y totales.
  - Rendimiento con volumen: medias de 15 a 202 ms; `EXPLAIN` sin recorridos completos; 30 de 30 peticiones concurrentes en 200.
  - axe en 0 a 360 y 1280 px. Reportes del PR 1 idénticos a `main`. `build:css`, `typecheck`, `lint` y `npm test` en 0.
  - Nuevo DEF-004 (MINOR, no bloquea): la fila de totales de Consumo no muestra el aviso «N líneas sin costo».
  - Limpieza comprobada. NotebookLM no expone herramientas en la sesión.
- 2026-12-03, senior-fullstack: DEF-004 se anota como observación abierta ("A: anotar y seguir (Recomendado)"). Commit `f792d12` (`feat: añade la marca de insumo clave y los reportes de mermas y consumo del inventario`) y PR #219 (https://github.com/orvigas/negocio/pull/219) hacia `main`, abierto como borrador. Estado: `READY_FOR_MERGE`. El CI se valida al marcar el PR como listo, y su resultado se registra en el cierre (T5), porque no se suben commits después de `gh pr ready`.
- 2026-12-03, senior-fullstack: CI del PR #219 con el PR ya listo (ejecución 47250226346, commit `5abba5a`): `calidad`, `docker`, `auditoria`, `pruebas (1/2)`, `pruebas (2/2)`, `cambios`, `verificacion` y GitGuardian en `pass`. `deploy`, `publish`, `validado` y `vigente` quedan en `skipping`, lo normal en un PR.
- 2026-12-03, senior-fullstack: el usuario confirma el merge del PR 2 ("mergeado"): PR #219, merge commit `844d370`.
  - Se borraron la rama local y la remota `feature/REQ-F-053-reportes-inventario-mermas-consumo`.
  - Solo queda el worktree principal.
  - El PR 3 se trabaja en la rama `feature/REQ-F-053-reportes-inventario-escandallos`, creada desde `main` (`844d370`).
- 2026-12-03, senior-fullstack: implementa el PR 3:
  - escandallos de hoy y a una fecha (CA-10 y CA-11);
  - OBS-32 en las ayudas y en los mensajes de fecha (CA-16);
  - cierre de E1 (CA-18): `arquitectura.md`, REQ-F-049 en `done/` con la hoja de ruta v7, y la línea autorizada de `.claude/CLAUDE.md` §8;
  - la lista de revisión manual (OBS-31, VoiceOver y OBS-5).

  `build:css`, `typecheck`, `lint` y `npm test` en 0, sin commit. Estado: `NEEDS_IMPLEMENTATION_APPROVAL`.
- 2026-12-03 — senior-qa — Q1 del PR 3: QA Action Plan registrado. Estado: **NEEDS_QA_PLAN_APPROVAL**.
  - Cubre: escandallos contra cálculo independiente; límite del día; permisos de 5 roles; 422 y 404; OBS-32 en documentos, lote y reportes; axe a 360 y 1280 px; rendimiento con volumen; regresión del PR 1, del PR 2 y de la receta contra `main`; documentación y enlaces de REQ-F-049.
  - Riesgo nuevo QR-9: rutas `in-progress/REQ-F-049` citadas como texto en `done/REQ-F-050` y `done/REQ-F-051`.
  - Pide 3 autorizaciones: sondas y axe, copia de `main` y base de rendimiento.
  - Sin ejecutar pruebas. NotebookLM no expone herramientas en la sesión.
- 2026-12-04 — senior-qa — PR 3, ronda 1 (Q2): ejecuta el QA Action Plan aprobado ("Aprobar el plan", con las 3 autorizaciones).
  - Resultado: QA_APPROVED.
  - Cálculo independiente de escandallos: 194 comprobaciones en la base funcional y 759 en la de rendimiento, 0 fallos. CA-10: 10/10 iguales a la API de la receta.
  - Límites del día, de fin de mes y de fin de año correctos.
  - OBS-32 comprobado en la API, en el admin y en Chrome.
  - Regresión frente a `main`: 18/18 respuestas de la API idénticas y 14/17 pantallas idénticas, más 3 con diferencias esperadas.
  - axe: 0 violaciones en 28 combinaciones. Rendimiento: unos 50 ms por petición.
  - Nuevos: DEF-005 (TRIVIAL, QR-9), OBS-33 (sin índice por fecha en el historial y las versiones) y OBS-34 (foco del calendario nativo, ya en `main`).
  - Sin pruebas nuevas en el repositorio. NotebookLM no expone herramientas en la sesión.
- 2026-12-04, senior-fullstack: corrige DEF-005 ("A: corregir solo la línea 51 (Recomendado)"). Commit `51969bb` (`feat: añade los escandallos del inventario y cierra la épica de inventario`) y PR #220 (https://github.com/orvigas/negocio/pull/220) hacia `main`, abierto como borrador. Estado: `READY_FOR_MERGE`. El resultado del CI con el PR listo se registra en el cierre (T5), porque no se suben commits después de `gh pr ready`.
- 2026-12-04, senior-fullstack: CI del PR #220 con el PR ya listo (ejecución 47282138788, commit `6f5deb4`): `calidad`, `docker`, `auditoria`, `pruebas (1/2)`, `pruebas (2/2)`, `cambios`, `verificacion` y GitGuardian en `pass`. `deploy`, `publish`, `validado` y `vigente` quedan en `skipping`, lo normal en un PR. El resultado del PR #219 (ejecución 47250226346, todo en `pass`) ya estaba registrado en el historial.
- 2026-12-04, senior-fullstack (T5): el usuario confirma el merge del PR 3 ("Mergeado"): PR #220, merge commit `5521664`.
  - Se borraron la rama local y la remota `feature/REQ-F-053-reportes-inventario-escandallos`, y solo queda el worktree principal.
  - El ticket pasa a `done/` con `git mv` y estado `DONE`.
  - En REQ-F-049, los enlaces a `../in-progress/REQ-F-053-…` (estado, hoja de ruta v7, alcance de T5, tabla de épicas e historial) apuntan ahora a `done/`.
  - Siguen abiertas DEF-004, OBS-1 a OBS-4, OBS-6, OBS-7, OBS-33 y OBS-34, y la lista de revisión manual.
