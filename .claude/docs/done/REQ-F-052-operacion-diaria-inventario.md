# REQ-F-052 — T4 de la épica de inventario: producción por lotes, mermas, consumo interno, conteos físicos, mínimo y punto de reorden con alertas, y rol Cocina/Producción

## Estado

DONE

T4 de la épica de inventario completo en `main` (2026-12-03). El usuario confirmó el merge del PR 3 ("continua") y autorizó el cierre ("haz todo tú, te autorizo"). Pull Requests de T4, todos mergeados en `main` por el usuario:

- PR 1 (reorden y rol Cocina): #213 (https://github.com/orvigas/negocio/pull/213), cabeza `7a3921e`, merge `02860bc` (2026-12-03 00:13:22 UTC).
- PR 2 (lotes, mermas y consumo interno): #215 (https://github.com/orvigas/negocio/pull/215), commit `641ca53`, cabeza `777c34f`, merge `7925545` (2026-12-03 04:09:08 UTC).
- PR 3 (conteos físicos y cierre): #216 (https://github.com/orvigas/negocio/pull/216), commit `74bd233`, cabeza `069e5dd`, merge `a5b91ae` (2026-12-03 16:04:42 UTC).

**Despliegue verificado.** La ejecución del CI sobre `a5b91ae` en `main` (47146274580) terminó en `success`: `cambios`, `validado`, `publish`, `vigente` y `deploy` en `success` (las validaciones ya corrieron en el PR). URLs en vivo comprobadas por la sesión principal: landings en 200, admin en 303 a `/acceso` y las rutas nuevas del inventario en 303 a `/acceso`.

**Seguimientos vigentes tras el cierre de T4** (no bloquean el cierre):

1. **DEF-001 (MINOR, PR 3):** si un artículo capturado en un conteo se inactiva antes de aplicarlo, el resumen de errores enlaza a `#f-lines-N-item`, que no existe, y el mensaje no indica la salida (reactivar el artículo o cancelar el conteo). Decisión del usuario: "Dejar como seguimiento (Recomendado)".
2. **OBS-1 (PR 3):** con `lines: 'x'`, la API responde "Envía como máximo 500 líneas.", que no describe el error de tipo.
3. **OBS-1 (PR 2):** la reversión de un lote hecha por la `api` anterior lleva como total la suma de las líneas (DT-T4-5). Ya está en la nota de `restaurante/docs/despliegue.md` §6. Al cerrar la épica (T5), valorar si hace falta algo más.
4. **Seguimientos de T3 que siguen abiertos** (registrados en "Seguimientos tras el cierre de T3" de `.claude/docs/done/REQ-F-051-kardex-compras-cpp-existencias.md`; este cierre no comprueba su estado en el VPS):
   - 2: reinstalación manual de `ops/backup` en el VPS tras desplegar la épica;
   - 3: importación de los datos reales (PT-5);
   - 4: simulacro de restauración (`verify-backup.sh --drill`), a cargo del usuario;
   - 7: observaciones anotadas sin cambios (OBS-13, OBS-17, OBS-18, OBS-25, OBS-28, OBS-29, OBS-31, OBS-32 y OBS-33);
   - 8: revisión manual del datalist en un teléfono real (OBS-31).

   El seguimiento 5 de T3 (decimales de las recetas) quedó absorbido por T4 (PV-T4-5, RF-T4-9 y CA-22, PR 1). El 1 (PR de la épica a `main`) y el 6 (OBS-24) ya estaban cerrados.

El DEF-001 del PR 2 (ayuda de Cocina sin costos) quedó corregido en el PR 3. La épica (REQ-F-049) sigue en `in-progress/` hasta T5 (REQ-F-053).

Histórico de estados de T4:

READY_FOR_MERGE. PR 3 (conteos físicos y cierre), el último PR de T4. QA aprobado en la ronda 2. El usuario autorizó el commit y el PR a `main` ("Sí, autorizo commit y PR") desde la rama `feature/REQ-F-052-operacion-diaria-inventario-conteos`. Commit `74bd233` y PR #216 (https://github.com/orvigas/negocio/pull/216). El PR se abre en borrador y se marca como listo solo con este registro dentro. El usuario lo mergea cuando el CI esté en `pass`. El ticket sigue en `in-progress/` hasta que el usuario confirme el merge; entonces pasa a `done/` (T5).

**Seguimientos posteriores a T4:**
- **DEF-001 (MINOR, PR 3):** el error del artículo inactivado entre la captura y la aplicación tiene dos problemas: el enlace del resumen a `#f-lines-N-item` no tiene destino, y el mensaje no indica la salida (reactivar el artículo o cancelar el conteo).
- **OBS-1 (PR 3):** con `lines: 'x'`, el mensaje "Envía como máximo 500 líneas." no describe el error de tipo.
- **OBS-1 (PR 2):** la reversión de un lote hecha por la `api` anterior lleva como total la suma de las líneas (DT-T4-5). Ya está en la nota de `docs/despliegue.md` §6. Al cerrar la épica, valorar si hace falta algo más.
- El DEF-001 del PR 2 (la ayuda de Cocina sin costos) quedó corregido en el PR 3.

PR 3: QA aprobado en la ronda 2 (2026-12-03; ver "QA Report — PR 3" → "Ronda 2"). DEF-002 y DEF-003 corregidos y comprobados con el mismo escenario de la ronda 1. DEF-001 y OBS-1 quedan como seguimientos por decisión del usuario. La edición del agente sin el espacio está aceptada por el usuario (OBS-2). La limpieza se comprobó. Sin commits.

**Seguimientos del PR 3** (decisión del usuario sobre DEF-001: "Dejar como seguimiento (Recomendado)"):
- **DEF-001 (MINOR, PR 3), después de T4:** si un artículo capturado se inactiva antes de aplicar, el resumen de errores enlaza a `#f-lines-N-item`, que no existe, y el mensaje no dice cómo seguir. La salida actual es reactivar el artículo o cancelar el conteo. Hay que enlazar al control que muestra el error e indicar esa salida en el mensaje.
- **OBS-1 (PR 3):** con `lines: 'x'`, la API responde "Envía como máximo 500 líneas.", que no describe el error de tipo. Queda como observación.

PR 3: QA aprobado en la ronda 1 (2026-12-03; ver "QA Report — PR 3"). Todos los CA del PR 3 pasan con evidencia, con 3 defectos MINOR (DEF-001 a DEF-003) y 3 observaciones para que el usuario decida si se corrigen en este PR o como seguimiento. La limpieza se comprobó. Sin commits.

PR 3 (conteos físicos y cierre) implementado en la rama `feature/REQ-F-052-operacion-diaria-inventario-conteos`, desde `main` (`7925545`, con el PR #215 ya mergeado). Sin commits. Ver "Implementation Result" → "PR 3". Incluye los seguimientos del PR 2: DEF-001 corregido; OBS-1 ya estaba en la nota de §6, así que no se añadió nada. Queda pendiente la autorización expresa del usuario para editar `.claude/CLAUDE.md` §8 y `.claude/agents/senior-fullstack.md`. El texto exacto propuesto está en "Riesgos o pendientes" del PR 3.

PR 2 (lotes, mermas y consumo interno), mergeado con el PR #215 (merge `7925545`). QA aprobado en la ronda 1 (ver "QA Report — PR 2"). Commit y Pull Request a `main` autorizados por el usuario ("Sí, autorizo commit y PR") desde la rama `feature/REQ-F-052-operacion-diaria-inventario-lotes`: commit `641ca53`, PR #215 (https://github.com/orvigas/negocio/pull/215). El PR se marca como listo solo con este registro dentro, y el usuario lo mergea cuando el CI esté en `pass`. El ticket sigue en `in-progress/` hasta el merge del PR 3.

**Seguimientos para el PR 3** (decisión del usuario sobre DEF-001: "Dejar como seguimiento (Recomendado)"):
- **DEF-001 (TRIVIAL, PR 2):** el texto de ayuda de los formularios de merma y consumo interno menciona el CPP y los importes también a Cocina. Hay que darle a Cocina una ayuda sin costos.
- **OBS-1 (PR 2):** la reversión de un lote hecha por la `api` anterior lleva como total la suma de las líneas, no el total del lote (DT-T4-5). Ya se menciona en la nota de `docs/despliegue.md` §6. Al cerrar la épica, valorar si hace falta algo más.

PR 1 (reorden y rol Cocina) mergeado. El usuario mergeó el PR #213 (https://github.com/orvigas/negocio/pull/213) en `main` con el merge `02860bc` (2026-12-03 00:13:22 UTC). La cabeza del PR era el commit `7a3921e`, con el CI en `pass`: `calidad`, `docker`, `auditoria`, `pruebas (1/2)`, `pruebas (2/2)`, `verificacion` y `cambios`.

El ticket sigue en `in-progress/` hasta el merge del PR 3. El usuario pidió el PR 2 ("lanza el PR 2 de T4"). Technical Action Plan aprobado por el usuario el 2026-12-02 ("Apruebo el plan"), con D-SF-1 a D-SF-7.

## Aprobación

Aprobado por el usuario (versión 1, fecha 2026-12-02), con cita textual: "Apruebo la versión 1".

La aprobación incluye las consecuencias derivadas listadas en "Consecuencias derivadas confirmadas con la aprobación".

## Decisiones del usuario

Preguntas de refinamiento (P-T4) y puntos a validar (PV-T4), con la respuesta textual del usuario:

| ID | Respuesta del usuario | Decisión |
| --- | --- | --- |
| P-T4-1 | "A: T4 ahora, E2 después (Recomendado)" | Hoja de ruta v6: T1 a T3 (hechos), después **T4**, después **E2 Ventas**. T5 se decide al refinarlo, antes o después de E2. |
| P-T4-2 | "Lista de 4 motivos (Recomendado)" | La diferencia de un conteo lleva uno de cuatro motivos: `consumo_no_registrado`, `merma_no_registrada`, `error_captura` y `otro`. `otro` exige nota. |
| P-T4-3 | "A: dos campos, dos estados (Recomendado)" | Hay dos umbrales, **mínimo** y **punto de reorden**, con reorden ≥ mínimo. Dan dos estados: **Por reordenar** si existencia ≤ punto de reorden, y **Crítico** si existencia ≤ mínimo o negativa. |
| P-T4-4 | "A: registrar con aviso (Recomendado)" | Un lote con ingredientes sin costo se registra tras un aviso previo. La entrada lleva el costo de los ingredientes conocidos y queda marcada **"Costo incompleto"** en el documento y en el Kardex. |
| PV-T4-1 a PV-T4-7 | "Confirmo las 7 (Recomendado)" | Ver la tabla siguiente. |

| ID | Decisión |
| --- | --- |
| PV-T4-1 | Se reutilizan los ajustes de T3: T4 no crea otro tipo de ajuste. |
| PV-T4-2 | En mermas y en consumo interno hay un solo motivo por documento. |
| PV-T4-3 | Administrador y Gerente pueden revertir lotes, mermas y consumo interno. Un conteo aplicado no se revierte. Cocina no revierte. |
| PV-T4-4 | Solo puede haber un conteo abierto a la vez, y el conteo no es ciego. |
| PV-T4-5 | T4 absorbe el seguimiento 5 de T3: los costos de las recetas pasan a 4 decimales. |
| PV-T4-6 | La marca de "insumo crítico" para los reportes se define en T5, no en T4. |
| PV-T4-7 | Cocina consulta existencias, recetas sin costos, la lista Por reordenar y los documentos de T4, todo sin importes. |

Se mantienen del marco (REQ-F-049) y de T3:

- RN-10: el lote es todo o nada, según la versión vigente de la receta.
- RN-11: los motivos son de lista cerrada y queda registrado quién los capturó.
- P-5: motivos de merma y de consumo interno.
- P-6: las alertas son solo en pantalla.
- P-8: Cocina no captura conteos.
- DT-10: el lote se captura en tandas más la cantidad real.
- PV-2: se permiten los negativos.
- PV-12: T4 va directo a `main`.
- RN-T3-2 a RN-T3-11: documentos, orden, CPP, reversión, inmutabilidad y precisión.

### Consecuencias derivadas confirmadas con la aprobación

- **Lote sin ningún ingrediente con costo** (RN-T4-2): entra a 0.0000 con la marca "Costo incompleto". Es la consecuencia literal de P-T4-4.
- **Ingredientes no inventariables** (RN-T4-1 y RN-T4-2): no generan movimiento y aportan su costo de referencia al lote. Si no lo tienen, cuentan como ingrediente sin costo.
- **Umbrales independientes** (RN-T4-6): cada uno es opcional por separado. Un negativo está en Crítico aunque el artículo no tenga umbrales.
- **4 decimales en recetas** (RF-T4-9): se aplican al costo por unidad de la receta y al costo unitario de cada ingrediente. Los totales siguen con 2.
- **Aviso de costo incompleto a Cocina** (CA-19): Cocina lo ve, con los nombres de los ingredientes y sin importes.

## Objetivo

Registrar en el inventario la operación diaria que no es compra ni venta:

- lo que se produce;
- lo que se pierde;
- lo que consume el personal;
- lo que se encuentra al contar.

Así las existencias y el costo promedio (CPP) reflejan la realidad, y el personal sabe a tiempo qué hay que reponer. Se añade el rol **Cocina/Producción** para que cocina registre su propia operación sin ver costos.

## Contradicciones resueltas

| Conflicto | Impacto | Resolución |
| --- | --- | --- |
| REQ-F-049 v5 pone E2 entre T3 y T4; el usuario quiere T4 ahora. | Ese orden haría esperar a T4 por E2. | P-T4-1: hoja de ruta v6, registrada en REQ-F-049. |
| La sección 2.3 del plan definía Crítico como "existencia ≤ punto de reorden o negativa" y no usaba el mínimo. | Los dos umbrales no se distinguían. | P-T4-3: dos estados con dos umbrales. |
| El plan proponía en T4 el documento de ajuste, que ya existe desde T3 (PV-T3-1). | Habría un ajuste duplicado. | PV-T4-1: se reutiliza el de T3. Los conteos generan su propio documento "Conteo" (tipo ya reservado en T3). |
| T3 muestra los costos unitarios con 4 decimales y las recetas con 2 (seguimiento 5). | El mismo costo aparece distinto según la pantalla. | PV-T4-5. |
| En T3 la reversión cubre compras, saldo inicial, ajuste y devolución, pero no los tipos de T4. | No habría forma de corregir un lote o una merma capturados con error. | PV-T4-3. |

## Alcance

- Lotes de producción de Intermedios.
- Mermas.
- Consumo interno.
- Reversión de esos tres tipos de documento.
- Conteos físicos con diferencia justificada.
- Mínimo y punto de reorden por artículo, con sus estados y la alerta en pantalla.
- Rol Cocina/Producción.
- Costos de recetas con 4 decimales.

## Fuera de alcance

- Notificaciones por WhatsApp, correo u otro canal (P-6).
- Caducidad y trazabilidad por lote, escáner y comandas.
- Conteo ciego, varios conteos abiertos a la vez y reversión de un conteo aplicado.
- Un tipo de ajuste nuevo: se usa el de T3.
- Reportes de mermas, consumo, valorización y Kardex filtrable (T5).
- La marca de insumo crítico (T5).
- Ventas y descuento por venta (E2).
- Sugerencia de cantidades a comprar y órdenes de compra.
- Costo de mano de obra o de energía en el lote.
- Editar o borrar documentos (RN-T3-9).

## Actores

- **Administrador:** todo.
- **Gerente:** todo el inventario (PV-1).
- **Cocina/Producción** (nuevo): registra lotes, mermas y consumo interno, y consulta sin costos.
- **Editor:** sin acceso al inventario.

## Requisitos

- **RF-T4-1. Lote de producción.**
  - Pasos:
    1. Elegir un Intermedio con existencias.
    2. Revisar la versión vigente de su receta: rendimiento, ingredientes y cantidades.
    3. Indicar las tandas (> 0, hasta 3 decimales), la cantidad real obtenida (> 0, en la unidad base, hasta 3 decimales), la fecha del hecho y una nota opcional de hasta 400 caracteres.
  - La pantalla muestra:
    - la cantidad esperada (rendimiento × tandas);
    - el consumo previsto de cada ingrediente;
    - un aviso si algún ingrediente quedará en negativo.
  - Al confirmar se genera un documento "Producción" que:
    - descuenta los ingredientes;
    - suma la cantidad real del Intermedio;
    - guarda las tandas, la cantidad esperada, la real y la versión de receta usada.
  - Lo usan: Administrador, Gerente y Cocina.
- **RF-T4-2. Merma.** Un documento "Merma" de 1 a 50 líneas:
  - cada línea lleva el artículo con existencias y la cantidad (> 0, en la unidad base o en un empaque convertible);
  - el documento lleva un solo motivo: `caducidad`, `dano`, `preparacion`, `derrame` u `otro`, y `otro` exige nota;
  - lleva también la fecha del hecho y una nota.
  - Lo usan: Administrador, Gerente y Cocina.
- **RF-T4-3. Consumo interno.** Igual que RF-T4-2, con los motivos `comida_personal`, `prueba` y `otro` (con nota). Lo usan: Administrador, Gerente y Cocina.
- **RF-T4-4. Conteo físico.**
  - **Abrir.** Se abre por categoría o de todo el inventario. Solo uno abierto a la vez.
  - **Capturar.** Por cada artículo se ve la existencia teórica (el conteo no es ciego) y se captura la cantidad contada, en la unidad base o en un empaque. Se puede guardar y continuar después.
  - **Revisar.** Cada línea muestra la diferencia (contado − existencia teórica al capturar). Toda diferencia ≠ 0 exige uno de los cuatro motivos de P-T4-2, y `otro` exige nota.
  - **Aplicar.** Genera un documento "Conteo" con un movimiento por cada línea con diferencia ≠ 0.
  - **Cancelar.** Cierra el conteo sin movimientos.
  - Lo usan: Administrador y Gerente.
- **RF-T4-5. Mínimo y punto de reorden.**
  - Son dos campos opcionales en la ficha de cada artículo con existencias, en su unidad base, ≥ 0 y con hasta 3 decimales.
  - Si están los dos, el punto de reorden debe ser ≥ mínimo.
  - Los editan Administrador y Gerente. Cada cambio queda en el historial del artículo.
- **RF-T4-6. Estados y alerta.**
  - Existencias muestra para cada artículo su estado (Crítico, Por reordenar o ninguno), con texto y no solo con color.
  - La cabecera del inventario muestra, en todas sus pantallas, cuántos artículos están en Crítico y cuántos en Por reordenar.
  - Ese aviso enlaza a la lista **Por reordenar**: primero los Críticos y luego los Por reordenar, cada grupo ordenado de mayor a menor déficit.
  - El estado se calcula al consultar.
  - Si no hay artículos en ninguno de los dos estados, la cabecera no muestra el aviso.
- **RF-T4-7. Reversión.** Desde el detalle de un documento Producción, Merma o Consumo interno no revertido, Administrador y Gerente pueden revertirlo con confirmación, con las mismas reglas que T3 (RN-T3-6).
- **RF-T4-8. Rol Cocina/Producción.**
  - El Administrador lo asigna en la pantalla de usuarios, sin negocios.
  - Al iniciar sesión, el usuario de Cocina llega al inventario.
  - Solo ve las secciones que su permiso le da (RN-T4-8).
- **RF-T4-9. Costos de recetas con 4 decimales.** La lista de recetas, la receta del artículo y el detalle de una versión muestran con 4 decimales tanto el costo por unidad de la receta como el costo unitario de cada ingrediente. Los totales (importes) siguen con 2 (RN-T3-10).

## Historias de usuario

- **HU-T4-1.** Como cocina quiero registrar un lote indicando las tandas y lo que realmente salió, para que los insumos se descuenten y el intermedio quede en existencia con su costo.
- **HU-T4-2.** Como cocina quiero registrar una merma con su motivo, para que las existencias no queden infladas.
- **HU-T4-3.** Como cocina quiero registrar la comida del personal y las pruebas, para que ese consumo no aparezca como faltante.
- **HU-T4-4.** Como gerente quiero contar físicamente y justificar cada diferencia, para corregir las existencias y saber por qué no cuadraban.
- **HU-T4-5.** Como gerente quiero definir el mínimo y el punto de reorden, y ver qué está Por reordenar o en Crítico, para comprar a tiempo.
- **HU-T4-6.** Como gerente quiero revertir un lote, una merma o un consumo interno capturado con error, sin borrar la historia.
- **HU-T4-7.** Como administrador quiero dar de alta usuarios de Cocina que operen el inventario sin ver costos ni acceder al resto del admin.

## Reglas de negocio

- **RN-T4-1. Lote (RN-10 y DT-10).**
  - **Artículo.** Solo un Intermedio con existencias y con receta vigente. Sin receta vigente, el lote se rechaza con un mensaje.
  - **Consumo.** Cada ingrediente con existencias se descuenta así: cantidad bruta en la unidad base × tandas.
  - **Intermedios usados como ingredientes.** Se descuentan de su propia existencia y su receta no se vuelve a explotar (un solo nivel).
  - **Ingredientes no inventariables.** No generan movimiento.
  - **Todo o nada.** El lote se registra completo o no se registra.
  - **Negativos.** Se permiten y se señalan (PV-2).
  - **Entrada del Intermedio.** Entra la cantidad real, no la esperada.
- **RN-T4-2. Costo del lote y "Costo incompleto" (P-T4-4).**
  - **Salidas.** Cada ingrediente descontado sale a su CPP vigente.
  - **Ingredientes no inventariables.** Aportan su costo de referencia (RN-T2-5).
  - **Costo de entrada.** Costo unitario del Intermedio = Σ valor de los ingredientes con costo / cantidad real, con 4 decimales y redondeo mitad hacia arriba. Actualiza el CPP del Intermedio según RN-T3-5.
  - **Cuándo es incompleto.** Si algún ingrediente no tiene costo (sin CPP o, en un no inventariable, sin costo de referencia):
    - antes de confirmar, la pantalla avisa y lista esos ingredientes;
    - sin la confirmación no se registra nada;
    - al confirmar, el documento y el movimiento de entrada del Kardex quedan marcados "Costo incompleto".
  - **Ningún ingrediente con costo.** La entrada se registra con costo 0.0000 y la marca "Costo incompleto".
- **RN-T4-3. Mermas y consumo interno (RN-11, P-5 y PV-T4-2).**
  - **Motivo.** Uno por documento, de su lista cerrada. `otro` exige nota.
  - **Salidas.** Cada línea sale al CPP vigente. Sin CPP, la salida queda "sin costo" (RN-T3-5).
  - **Usuario.** El documento guarda quién lo registró.
  - **Regla general de documentos.** Se aplica RN-T3-2: de 1 a 50 líneas, todo o nada.
- **RN-T4-4. Conteo (PV-T4-4 y P-T4-2).**
  - **Uno abierto.** Solo puede haber un conteo abierto. Abrir un segundo se rechaza con un mensaje que enlaza al abierto.
  - **No bloquea.** Un conteo abierto no bloquea ninguna otra operación.
  - **Al capturar.** Cada línea guarda la existencia teórica de ese momento.
  - **Al aplicar.** Diferencia = contado − existencia teórica al capturar. Se aplica sobre la existencia actual (nueva = actual + diferencia), para que los movimientos ocurridos después de la captura no se pierdan ni se dupliquen.
  - **Motivos.** Toda diferencia ≠ 0 exige motivo, y `otro` exige nota.
  - **Sin movimiento.** No generan movimiento ni las líneas con diferencia 0 ni los artículos de la categoría que no se capturaron.
  - **Estado final.** Un conteo aplicado o cancelado ya no se modifica. Un conteo aplicado no se revierte (PV-T4-3). Para corregirlo se usa un ajuste de T3.
- **RN-T4-5. Costo del conteo.**
  - Una diferencia negativa sale al CPP vigente.
  - Una diferencia positiva entra al CPP vigente y no lo cambia.
  - Sin CPP, el movimiento queda "sin costo".
  - El último costo no cambia.
- **RN-T4-6. Reorden (P-T4-3).**
  - **Umbrales.** El mínimo y el punto de reorden son opcionales e independientes. Si están los dos, reorden ≥ mínimo.
  - **Crítico** si:
    - existencia < 0, aunque el artículo no tenga umbrales;
    - o existencia ≤ mínimo, si el artículo tiene mínimo.
  - **Por reordenar** si no es Crítico y existencia ≤ punto de reorden, si el artículo tiene punto de reorden.
  - **Ningún estado** en cualquier otro caso.
  - **Déficit para ordenar la lista:** punto de reorden − existencia; sin punto de reorden, mínimo − existencia.
  - **Alcance.** Los umbrales solo existen en artículos con existencias: nunca en padres, Compuestos ni no inventariables.
- **RN-T4-7. Reversión (PV-T4-3).**
  - **Tipos.** Se pueden revertir lotes, mermas y consumo interno. Lo hacen Administrador y Gerente.
  - **Cómo.** Se revierte el documento completo, una sola vez, con movimientos contrarios según RN-T3-6:
    - en un lote, los ingredientes vuelven al costo con que salieron y el Intermedio sale al costo con que entró;
    - en una merma o un consumo interno, cada artículo vuelve a entrar al costo con que salió.
  - **Excepciones.** Un conteo aplicado no se revierte, y Cocina no revierte.
  - **Original.** El documento original muestra "Revertido por #N".
- **RN-T4-8. Permisos.**

  | Acción | Administrador | Gerente | Cocina | Editor |
  | --- | --- | --- | --- | --- |
  | Lotes, mermas y consumo interno (registrar) | sí | sí | sí | no |
  | Revertir lotes, mermas y consumo interno | sí | sí | no | no |
  | Conteos y ajustes | sí | sí | no (P-8) | no |
  | Mínimo y punto de reorden (editar) | sí | sí | no | no |
  | Existencias, recetas, lista Por reordenar y documentos de T4 (consultar) | sí, con costos | sí, con costos | sí, **sin** costos, CPP, valores ni importes | no |
  | Compras, proveedores, saldo inicial, devoluciones, Kardex con costos y catálogo (escribir) | sí | sí | no | no |
  | Productos, página, usuarios, bot y cotizador | sí (admin) | no | no | según su rol actual |

  Ocultar un dato en pantalla no basta: la API tampoco entrega a Cocina costos, CPP, valores ni importes, y rechaza con 403 cualquier acción no permitida.
- **RN-T4-9. Heredadas y precisión.**
  - **Heredadas de T3:**
    - RN-T3-3: fecha del hecho de hoy o hasta 31 días atrás, nunca futura, en `BUSINESS_TIMEZONE`; el orden es el de registro;
    - RN-T3-9: inmutabilidad;
    - RN-T3-10: 3 decimales en cantidades, 4 en costos unitarios y 2 en importes, con punto decimal;
    - RN-T3-11: bloqueo por uso;
    - un doble envío del mismo formulario produce un solo documento.
  - **Recetas.** Los costos se muestran con 4 decimales (RF-T4-9). El cálculo no cambia: solo la presentación.

## Criterios de aceptación

Todos los datos son ficticios.

- **CA-1. Lote básico.**
  - Given "Salsa" (Intermedio, kg) con receta vigente de rendimiento 2.000 kg, que usa 1.500 kg de Tomate (CPP 20.0000) y 0.500 kg de Chile (CPP 40.0000).
  - When se registran 2 tandas con una cantidad real de 3.800 kg.
  - Then:
    - salen 3.000 kg de Tomate a 20.0000 y 1.000 kg de Chile a 40.0000;
    - entran 3.800 kg de Salsa a 26.3158/kg;
    - el documento muestra 4.000 kg esperados, 3.800 kg reales y la versión de receta usada.
- **CA-2. Todo o nada.** Given un lote cuyo registro falla en un ingrediente, Then no hay ningún movimiento ni documento, y las existencias no cambian.
- **CA-3. Sin receta vigente.** Given un Intermedio sin versión vigente, When se intenta registrar un lote, Then se rechaza con un mensaje que lo explica y no hay movimientos.
- **CA-4. Negativo.**
  - Given Tomate con 2.000 kg.
  - When un lote consume 3.000 kg.
  - Then:
    - antes de confirmar se ve el aviso de negativo;
    - tras confirmar, Tomate queda en −1.000 kg, señalado en Existencias y en estado Crítico.
- **CA-5. Costo incompleto.**
  - Given el lote de CA-1, con Tomate sin CPP.
  - When se envía el lote.
  - Then:
    - aparece un aviso que nombra a "Tomate" como ingrediente sin costo;
    - sin confirmar no se registra nada;
    - al confirmar, la Salsa entra a 10.5263/kg (40.0000 / 3.800), y el documento y su movimiento de entrada en el Kardex muestran "Costo incompleto".
  - Y un lote sin ningún ingrediente con costo entra a 0.0000 con la misma marca.
- **CA-6. Intermedio como ingrediente.** Given una receta que usa 1.000 kg de "Salsa" (Intermedio con existencia), When se registra 1 tanda, Then sale 1.000 kg de Salsa a su CPP y no se descuentan los ingredientes de la Salsa.
- **CA-7. Merma.**
  - Given Tomate con 10.000 kg y CPP 20.0000.
  - When se registra una merma de 1.500 kg con el motivo `caducidad`.
  - Then:
    - salen 1.500 kg a 20.0000;
    - el documento guarda el motivo y el usuario;
    - con el motivo `otro` y sin nota se rechaza con un mensaje junto al campo;
    - el formulario no permite un motivo distinto por línea.
- **CA-8. Consumo interno.** Igual que CA-7, con los motivos `comida_personal`, `prueba` y `otro`.
- **CA-9. Reversión.**
  - Given el lote de CA-1.
  - When un Gerente lo revierte.
  - Then:
    - vuelven a entrar 3.000 kg de Tomate a 20.0000 y 1.000 kg de Chile a 40.0000;
    - sale 3.800 kg de Salsa a 26.3158;
    - el original muestra "Revertido por #N";
    - un segundo intento se rechaza.
  - Y Cocina no ve la acción "Revertir", y la API le responde 403.
- **CA-10. Reorden con los dos estados.**
  - Given un artículo con mínimo 5.000 y punto de reorden 10.000.
  - Then:
    - con existencia 12.000 no tiene estado;
    - con 10.000, "Por reordenar";
    - con 7.000, "Por reordenar";
    - con 5.000, "Crítico";
    - con 0.000, "Crítico";
    - con −1.000, "Crítico".
  - Y un artículo sin umbrales con existencia −0.500 está en "Crítico".
  - Y guardar un punto de reorden 4.000 con un mínimo 5.000 se rechaza con un mensaje.
  - Y el estado se ve como texto, no solo como color.
- **CA-11. Alerta y lista.**
  - Given 2 artículos en Crítico y 3 en Por reordenar.
  - Then:
    - la cabecera de cualquier pantalla del inventario muestra los dos números;
    - el aviso enlaza a la lista Por reordenar, con los 2 Críticos primero y luego los 3 Por reordenar, cada grupo por déficit de mayor a menor.
  - Y sin artículos en esos estados, la cabecera no muestra el aviso.
- **CA-12. Estado al día.** Given un artículo Por reordenar, When una compra lo deja por encima del punto de reorden, Then en la siguiente consulta ya no aparece ni en el aviso ni en la lista.
- **CA-13. Un conteo abierto.** Given un conteo abierto, When se intenta abrir otro, Then se rechaza con un mensaje que enlaza al abierto.
- **CA-14. Conteo no ciego.** Al capturar, cada línea muestra la existencia teórica del artículo.
- **CA-15. Motivo de la diferencia.**
  - Given una línea contada con diferencia ≠ 0 y sin motivo.
  - When se intenta aplicar el conteo.
  - Then se rechaza y el error se señala en esa línea.
  - Y solo se aceptan los motivos `consumo_no_registrado`, `merma_no_registrada`, `error_captura` y `otro`. `otro` sin nota se rechaza.
- **CA-16. Conteo con movimientos posteriores.**
  - Given un artículo con existencia teórica 12.000, capturado como 10.000 (diferencia −2.000).
  - When después de la captura hay una merma de 3.000 (existencia 9.000) y luego se aplica el conteo.
  - Then la existencia final es 7.000 y el documento Conteo tiene un movimiento de −2.000 al CPP vigente.
- **CA-17. Cierre del conteo.**
  - Un conteo aplicado no se edita ni se revierte: no aparece la acción, y la API la rechaza.
  - Un conteo cancelado no genera movimientos.
  - Las líneas con diferencia 0 y los artículos sin capturar no generan movimiento.
- **CA-18. Cocina sin conteos ni ajustes.** Un usuario de Cocina no ve Conteos ni Ajustes en la navegación, y la API le responde 403 al abrir, capturar o aplicar un conteo o al registrar un ajuste.
- **CA-19. Cocina sin costos.**
  - Para un usuario de Cocina, las pantallas de Existencias, Recetas, la lista Por reordenar y los documentos de T4 no muestran ninguna columna ni cifra de costo, CPP, valor o importe.
  - Las respuestas de la API para ese usuario no incluyen esos campos.
  - El aviso de RN-T4-2 nombra los ingredientes sin costo sin mostrar importes.
- **CA-20. Cocina fuera del resto.** Un usuario de Cocina no accede, ni por la navegación ni por URL directa, a:
  - compras, proveedores, saldo inicial, devoluciones o el Kardex con costos;
  - la edición del catálogo o de las recetas;
  - productos, página, usuarios, bot o cotizador.

  En todos esos casos recibe 403 o la página de acceso denegado del admin.
- **CA-21. Alta de Cocina.** El Administrador crea un usuario con el rol Cocina/Producción sin negocios, y al iniciar sesión ese usuario llega al inventario. El Editor y el Gerente no pueden crear usuarios.
- **CA-22. Recetas con 4 decimales.** Given una receta cuyo costo total es 100.00 y cuyo rendimiento es 3.000 kg, Then la lista de recetas, la receta del artículo y el detalle de la versión muestran 33.3333/kg (antes, 33.33), y el costo unitario de cada ingrediente aparece con 4 decimales.
- **CA-23. Doble envío.** El mismo envío de un lote, una merma o un consumo interno, repetido, produce un solo documento.
- **CA-24. Fecha del hecho.** Una fecha futura o de más de 31 días atrás, en `BUSINESS_TIMEZONE`, se rechaza con un mensaje junto al campo.
- **CA-25. Concurrencia.**
  - Un lote y una compra simultáneos del mismo insumo dejan la existencia y el CPP exactos.
  - Aplicar un conteo mientras ocurre una salida del mismo artículo deja la existencia según CA-16.
- **CA-26. Umbrales con historial.** Editar el mínimo o el punto de reorden queda en el historial del artículo con el usuario, y solo lo pueden hacer el Administrador y el Gerente.
- **CA-27. Accesibilidad y sin JavaScript.**
  - Las pantallas nuevas funcionan sin JavaScript, a 360 px y con teclado.
  - Tienen etiquetas, foco visible y errores asociados a su campo o a su línea.
  - Su revisión automática de accesibilidad da 0 problemas.
- **CA-28. Regresión.** El catálogo, las recetas, el Kardex, las compras y los ajustes de T1 a T3, las landings, el bot y el resto del admin se comportan igual que antes.

## Casos límite

- Un ingrediente inactivo en la receta vigente: se descuenta igual, con aviso.
- Una cantidad real distinta de la esperada: es válido y queda como rendimiento real.
- Una cantidad real de 0 no se admite: el lote fallido se registra como merma.
- Revertir un lote cuyo Intermedio ya se consumió puede dejar negativos: se permite y se señala.
- Revertir una merma de un artículo que hoy no tiene CPP: la entrada va al costo con que salió.
- Un conteo que lleva días abierto: es válido gracias a RN-T4-4.
- Un artículo que entra a la categoría después de abrir el conteo: se puede capturar mientras el conteo siga abierto.
- Un mínimo de 0 con existencia 0: Crítico.
- Un usuario de Cocina cuyo rol cambia con la sesión abierta: su sesión se invalida, como en los cambios de rol existentes.
- Una URL directa de una acción no permitida: 403 o la página de acceso denegado, nunca datos con costos.
- Recarga o botón Atrás tras enviar un formulario: no duplica el documento (CA-23).

## Dependencias

- T1 a T3 en `DONE` y en `main`: #202, merge `c97d54a`, desplegado.
- Las recetas de T2.
- El Kardex, el CPP, los ajustes y la reversión de T3. Los tipos de documento `produccion`, `merma`, `consumo_interno` y `conteo` ya están reservados desde T3.
- La pantalla de usuarios (REQ-F-040).
- Ruta de los PR: a `main` (PV-12; `epic/inventario` ya cerrada).
- Hoja de ruta v6 registrada en REQ-F-049 (P-T4-1).

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un "Costo incompleto" subestima el CPP del Intermedio. | Aviso previo y marca visible en el documento y en el Kardex. La corrección pasa por revertir y volver a registrar cuando haya costos. |
| Un conteo mal aplicado no se revierte. | Pantalla de revisión antes de aplicar, motivo obligatorio y corrección con un ajuste de T3. |
| Cocina obtiene costos por la API aunque la pantalla los oculte. | RN-T4-8 y CA-19 exigen el filtrado en la API. |
| Volver a una versión anterior con usuarios de Cocina ya creados. | Procedimiento de roles de `despliegue.md` §6 ampliado a `cocina` (plan de REQ-F-049, §2.3). |
| Concurrencia entre lotes, conteos y compras. | CA-25 y las pruebas reales en MySQL que hereda T3. |

## Action Plan

### Objetivo

Registrar la producción, las pérdidas, el consumo interno y los conteos en el Kardex, avisar de lo que hay que reponer y dar a cocina un acceso propio sin costos.

### Alcance

RF-T4-1 a RF-T4-9.

### Fuera de alcance

Ver la sección "Fuera de alcance".

### Cambios requeridos

1. Persistencia de:
   - el detalle del lote (tandas, esperado, real y versión de receta);
   - los conteos y sus líneas;
   - el mínimo y el punto de reorden;
   - la marca "Costo incompleto";
   - el rol Cocina.
2. Reglas de dominio RN-T4-1 a RN-T4-7, reutilizando el Kardex, el CPP y la reversión de T3.
3. API con permisos por rol y filtrado de costos para Cocina (RN-T4-8).
4. Pantallas:
   - lote, merma y consumo interno;
   - reversión desde el detalle;
   - conteos: abrir, capturar, revisar y aplicar o cancelar;
   - umbrales en la ficha;
   - estado en Existencias;
   - aviso en la cabecera y lista Por reordenar;
   - navegación por rol.
5. Pantalla de usuarios con el rol Cocina.
6. Costos de recetas con 4 decimales.
7. Documentación:
   - `arquitectura.md`: lotes, conteos y rol Cocina;
   - `despliegue.md` §6: procedimiento de roles;
   - `README.md`.

### Reglas de negocio

RN-T4-1 a RN-T4-9.

### UX/UI

- Patrones del admin existente, mobile-first, sin JavaScript obligatorio, estados con texto.
- Aviso previo y confirmación para "Costo incompleto" y para la reversión.
- Errores por línea.

### Integraciones

Ninguna externa. Sin notificaciones (P-6).

### Casos límite

Ver la sección "Casos límite".

### Criterios de aceptación

CA-1 a CA-28.

### Dependencias

Ver la sección "Dependencias".

### Riesgos

Ver la sección "Riesgos".

### Orden recomendado

Tres PR a `main`. La partición definitiva la confirma senior-fullstack.

1. **PR 1. Modelo, dominio y API:**
   - lotes con costo incompleto;
   - mermas y consumo interno;
   - reversión;
   - conteos;
   - umbrales y estados;
   - rol Cocina en el dominio y los permisos;
   - pruebas funcionales.
2. **PR 2. Pantallas de operación:**
   - lote, merma y consumo interno;
   - reversión;
   - conteos.
3. **PR 3. Pantallas y cierre:**
   - umbrales, estados, aviso en la cabecera y lista Por reordenar;
   - rol Cocina en usuarios y navegación;
   - recetas con 4 decimales;
   - documentación;
   - con autorización expresa, `.claude/CLAUDE.md` §8.

### Resultado esperado

- Existencias y CPP que reflejan la producción, las pérdidas y los conteos.
- Alertas en pantalla de lo que hay que reponer.
- Cocina opera sin ver costos.
- Todo verificable con CA-1 a CA-28.

## Trazabilidad

| Objetivo | RF | RN | HU | CA |
| --- | --- | --- | --- | --- |
| Producción | RF-T4-1 | RN-T4-1, RN-T4-2, RN-T4-9 | HU-T4-1 | CA-1 a 6, 23 a 25 |
| Pérdidas y consumo | RF-T4-2, RF-T4-3 | RN-T4-3 | HU-T4-2, HU-T4-3 | CA-7, CA-8 |
| Corrección | RF-T4-7 | RN-T4-7 | HU-T4-6 | CA-9 |
| Conteos | RF-T4-4 | RN-T4-4, RN-T4-5 | HU-T4-4 | CA-13 a 17, 25 |
| Reponer a tiempo | RF-T4-5, RF-T4-6 | RN-T4-6 | HU-T4-5 | CA-10, 11, 12, 26 |
| Rol Cocina | RF-T4-8 | RN-T4-8 | HU-T4-7 | CA-18 a 21 |
| Coherencia de costos | RF-T4-9 | RN-T4-9 | — | CA-22 |
| Calidad transversal | todos | — | — | CA-27, CA-28 |

- **Diseño:** `_stich_source_/` no tiene pantallas del inventario. Las pantallas nuevas siguen los patrones del admin de T1 a T3. Si alguna necesita diseño nuevo, se propone con Stitch y se aprueba antes (`stitch-diseno.md`).
- **Requisitos sin trazabilidad suficiente:** ninguno.

## Cambios fuera de este ticket que implica la aprobación

1. **REQ-F-049, hoja de ruta v6.** Se registra en el marco que T4 va antes de E2, y que T5 se decide al refinarlo. Lo hace senior-fullstack, porque el ticket está en `in-progress/` (autorizado por el usuario con "Sí, registrarla"). Hay que actualizar el orden "T1, T2, T3 → [E2] → T4, T5", la mención "se hace después de E2", PV-12 y el historial. **Hecho** (2026-12-02).
2. **`.claude/CLAUDE.md` §8, en el PR 3.** Añadir el rol Cocina a los roles del admin y la producción, las mermas, el consumo interno, los conteos y el reorden a la descripción de `api` e `inventory-manager`. Solo con autorización expresa del usuario en ese momento.

## Revisión técnica

senior-fullstack, T1, 2026-12-02, sobre `main` en `ed2ff79`.

**Fuentes.**

- Código explorado con CodeGraph:
  - `core/inventory`: `kardex-repository`, `kardex-math`, `kardex-schema`, `kardex-verify`, `recipe-cost`, `recipe-schema`, `inventory-store` y `memory-inventory-store`.
  - `core/identity/authorization.ts` y `user-schema.ts`.
  - `api/src/admin/access.ts`, `inventory-shared.ts`, `inventory-kardex-routes.ts` e `inventory-recipe-routes.ts`.
  - `contracts/inventory-kardex.ts` y `admin-client.ts`.
  - De `inventory-manager`: `views/index.ts` (cabecera y subnavegación), `controllers/admin.ts` (inicio por rol) y las vistas de recetas y documentos.
- Además: `packages/db/prisma/schema.prisma`, la migración `rol_gerente`, `despliegue.md` §6 y la sección 2.3 del plan técnico de REQ-F-049.
- `_stich_source_/` no tiene pantallas del admin ni del inventario. Las pantallas nuevas reutilizan los patrones de T1 a T3: el formulario genérico de documento de `/inventario/documentos/nuevo/:tipo`, la confirmación en dos pasos de la reversión y las tablas con `caption`. No hace falta Stitch.
- NotebookLM: esta sesión no expone las herramientas MCP del servidor `notebooklm`, así que no se consultó. Las fuentes fueron el repositorio y los tickets.

### Viabilidad contra el código actual

| Tema | Estado actual (observado) | Viabilidad y ajuste necesario |
| --- | --- | --- |
| Kardex, CPP y verificación | `write()` de `kardex-repository` ya da todo o nada, idempotencia (`requestId` y huella), bloqueo del documento de origen y de las existencias en orden, y cálculo por línea con `compute()`. `nextAvgCost` sirve igual para las entradas, las salidas al CPP y las reversiones (`applyEntryReversal`). `inventory:verify` recalcula la cadena con la misma función. Los tipos `produccion`, `merma`, `consumo_interno` y `conteo` ya están en `MOVEMENT_TYPES`. | **Viable sin cambiar la aritmética.** Producción: salidas al CPP y una entrada (`applyEntry`). Merma y consumo: salidas al CPP. Conteo: entrada al CPP vigente, que no lo cambia (`applyEntry` con k = c da c), o salida al CPP. Reversión de un lote: los ingredientes vuelven a entrar con `applyEntry` y el Intermedio sale con `applyEntryReversal`. Todo cuadra con RN-T4-5 y RN-T4-7, y `inventory:verify` lo valida sin cambios. Hay que añadir dos tipos (`T4_DOCUMENT_TYPES`) y que el total del documento Producción sea el valor de la entrada, porque `compute()` suma todas las líneas y lo duplicaría. |
| Reversión | `reverseDocument` revierte **cualquier** tipo salvo `reversion`. | **Ajuste obligatorio:** con T4, un `conteo` no se revierte (nuevo error `COUNT_NOT_REVERSIBLE`), y revertir pasa a exigir el permiso de gestión, que Cocina no tiene. `reversalLines` sirve tal cual para lotes, mermas y consumo. |
| Recetas | Versiones inmutables. Cada línea guarda `grossBaseQuantity` (bruta en la unidad base, escala 3). Hasta 40 líneas. Los ingredientes solo pueden ser Insumo, Intermedio o Reventa, nunca un Compuesto. `recipe-cost` da los costos con escala 4 y la API ya los entrega así (`formatDecimal(…, COST_SCALE)`). | **Viable.** Un lote genera como mucho 40 salidas y 1 entrada: 41 líneas, dentro del máximo de 50. El lote lee la versión que envía el formulario (inmutable, así que sus ingredientes se bloquean antes de construir) y comprueba dentro de la transacción que siga vigente. Si cambió, responde 409 `RECIPE_VERSION_CHANGED`. RF-T4-9 es **solo de presentación**: `inventory-manager/src/views/inventory-recipes.ts` usa `money()`, que redondea a 2 decimales, para el costo unitario. Se cambia a `unitCost()` de `inventory-kardex.ts`, que muestra 4. |
| Roles y filtrado en la API | `access.inventory(ctx, { write })` es binario (`canManageInventory`: administrador o gerente). `INVENTORY_ROLES` y `USER_ROLES` están en `contracts/admin.ts`. El DTO de `inventory-kardex-routes` siempre lleva `unitCost`, `lineTotal`, `avgCost*` y `totalCost`. | **Viable, y es el cambio más transversal.** `authorization.ts` pasa a decidir por permiso (`read`, `costs`, `operate` y `manage`) y `access.inventory` recibe el permiso. Cada ruta existente del inventario se clasifica: todas las de T1 a T3 piden `manage` salvo las lecturas permitidas a Cocina. Las respuestas para Cocina usan **esquemas propios sin campos de costo** y en modo estricto (`.strict()`): si un campo de costo se cuela, `send()` falla con 500 en lugar de entregarlo (defensa de CA-19). |
| Rol Cocina en la base | `Role` es un ENUM de MySQL. `rol_gerente` añadió su valor al final con `MODIFY`. | **Viable:** la migración `rol_cocina` hace lo mismo. Vuelta atrás manual a una imagen sin `cocina`: se amplía el procedimiento de `despliegue.md` §6. |
| Conteos | No existen. | Tablas nuevas. Una restricción única sobre una columna que vale 1 mientras el conteo está abierto, y NULL después, garantiza en la base que solo haya un conteo abierto (PV-T4-4). **Conflicto con RN-T3-2** (máximo 50 líneas por documento): ver DT-T4-1. |
| Mínimo y punto de reorden | `inventory_item` no los tiene. El historial (`inventory_change`) guarda los cambios por campo. | `ADD COLUMN NULL` (instantáneo en MySQL 8.4; la imagen anterior lo ignora). Se validan en `item-schema` y se guardan con la versión del artículo y su historial. El estado se calcula al consultar con una función pura de core. |
| Aviso en la cabecera | `header()` de `inventory-manager` es síncrono y solo recibe el contexto. | El controlador de cada pantalla del inventario pide el resumen (`GET …/reorden/resumen`) junto con la sesión. Si la API no responde, la página sale sin el aviso, nunca con un error. |
| Doble envío y fecha del hecho | Ya resueltos en T3: `Idempotency-Key` persistente y `readOccurredOn` en `BUSINESS_TIMEZONE`. | Se reutilizan sin cambios (CA-23 y CA-24). |

### Decisiones técnicas del usuario

Respuestas del usuario (2026-12-02, cita textual de la opción elegida). Las 6 eligen la opción recomendada:

| ID | Respuesta del usuario | Decisión |
| --- | --- | --- |
| DT-T4-1 | "A: Conteo exento, tope 500 (Recomendado)" | El documento Conteo queda exento del máximo de 50 líneas de RN-T3-2, con un tope de 500 líneas. La captura se pagina de 50 en 50 artículos. |
| DT-T4-2 | "Mínimo, sin Artículos ni Kardex (Recomendado)" | Cocina no accede a Artículos, Categorías, Proveedores ni al Kardex del artículo. Ve: los documentos Producción, Merma y Consumo interno de todos los usuarios y sus reversiones; todas las recetas sin costos; Existencias sin costos (su inicio); la lista Por reordenar y el aviso de la cabecera. |
| DT-T4-3 | "Mantener la regla de T3 (Recomendado)" | Se mantiene RN-T3-1. Se rechazan la merma, el consumo y el conteo de un artículo inactivo, y el lote de un Intermedio inactivo. El conteo solo incluye artículos activos. Un ingrediente inactivo de la receta vigente se descuenta con aviso (caso límite del ticket). |
| DT-T4-4 | "3 PR verticales (Recomendado)" | Partición definitiva en 3 PR a `main`: PR 1, reorden y rol Cocina; PR 2, lotes, mermas y consumo interno; PR 3, conteos y cierre. |
| DT-T4-5 | "Valor de la entrada / salidas / sin signo (Recomendado)" | Total del documento: Producción = valor de la entrada; Merma y Consumo interno = Σ de las salidas con costo; Conteo = Σ de los valores sin signo. |
| DT-T4-6 | "RN-T4-2 tal cual (Recomendado)" | Un ingrediente con existencias y sin CPP sale sin costo y deja el lote en "Costo incompleto". El costo de referencia solo cuenta en los ingredientes no inventariables. |

### Problemas detectados y opciones (ya resueltos; contexto de las decisiones)

**DT-T4-1. Un conteo puede tener más de 50 diferencias (RN-T3-2 y RN-T4-4).**

- Problema: RN-T3-2 limita cada documento a 50 líneas (`DOCUMENT_MAX_LINES`), pero un conteo de "todo el inventario" o de una categoría grande puede dar más de 50 líneas con diferencia.
- Requisito afectado: RF-T4-4 ("Aplicar" genera **un** documento "Conteo") y RN-T4-9 (RN-T3-2 heredada).
- Impacto: tal como está, un conteo grande no se podría aplicar.
- Opciones:
  - **A (recomendada).** El documento "Conteo" queda exento del máximo de 50 porque no se captura línea a línea: lo genera el sistema. Tendrá un tope técnico de 500 líneas (el inventario esperado es de cientos de artículos; 500 bloqueos de existencia caben de sobra en la transacción del Kardex). La captura se pagina de 50 en 50 artículos.
  - B. Aplicar en varios documentos "Conteo" de 50 líneas. Se pierde el "un documento por conteo" y el todo o nada del conteo entero.
  - C. Limitar cada conteo a 50 artículos. Obliga a partir una categoría grande en varios conteos, y con "uno abierto a la vez" eso es lento.

**DT-T4-2. Qué ve exactamente Cocina (PV-T4-7 y RN-T4-8).**

La tabla de permisos no dice qué pasa con:

- (a) la ficha del artículo y su Kardex sin costos;
- (b) qué documentos ve en "Documentos";
- (c) qué recetas ve.

Recomendación (mínimo privilegio):

- (a) **sin acceso** a Artículos, Categorías, Proveedores ni al Kardex del artículo, ni siquiera sin costos. Los enlaces a la ficha no se muestran a Cocina.
- (b) ve los documentos Producción, Merma y Consumo interno **de todos los usuarios**, y las reversiones de esos documentos (para que "Revertido por #N" no lleve a un 403). Nada de compras, saldos iniciales, ajustes, devoluciones ni conteos.
- (c) **todas** las recetas vigentes y sus versiones, sin costos.
- Cocina llega a **Existencias** al iniciar sesión.
- Ve el aviso de la cabecera y la lista Por reordenar.

Alternativa: dejar a Cocina abrir la ficha y el Kardex del artículo sin costos. Es más superficie que filtrar, y ningún RF lo pide.

**DT-T4-3. Mermas, consumo interno y conteos de artículos inactivos.**

- Hoy RN-T3-1 rechaza los movimientos de un inactivo (salvo las devoluciones), aunque Existencias lo muestra si su existencia no es 0.
- El ticket solo resuelve el ingrediente inactivo de un lote: se descuenta, con aviso.
- **Recomendado:** mantener RN-T3-1. Una merma, un consumo o un conteo de un inactivo se rechazan con el mensaje actual ("El artículo está inactivo"), y quien quiera darle salida lo reactiva antes. El conteo solo incluye artículos activos.
- También se rechaza un lote **de** un Intermedio inactivo.
- Alternativa: permitir merma y consumo de inactivos con existencia distinta de 0, como la devolución de T3.

**DT-T4-4. Partición en PR a `main` (cada merge se despliega a producción).**

- La propuesta del BA es horizontal: dominio y API, luego pantallas. Así se desplegarían a producción endpoints sin pantalla, y el filtrado de costos de Cocina quedaría separado de las vistas que lo consumen.
- **Recomendada:** **3 PR verticales**, cada uno usable y verificable con sus CA al desplegarse. El detalle está en "Orden de implementación" del plan.
  - PR 1: reorden y rol Cocina (base).
  - PR 2: lotes, mermas, consumo interno y su reversión.
  - PR 3: conteos y cierre, con `.claude/CLAUDE.md` §8 si se autoriza.
- Alternativa: la partición horizontal del BA.

**DT-T4-5. Totales de los documentos nuevos.**

- `compute()` suma el valor de todas las líneas. En un lote eso daría ingredientes + entrada, es decir, casi el doble.
- **Recomendado:**
  - Producción: total = valor de la entrada (Σ del valor de los ingredientes con costo, incluido el costo de referencia de los no inventariables).
  - Merma y Consumo interno: Σ del valor de las salidas con costo.
  - Conteo: Σ de los valores sin signo, como el ajuste de T3.
- Ese total es informativo; T5 hará los reportes.

**DT-T4-6. Lote: ingrediente inventariable sin CPP pero con costo de referencia.**

- RN-T4-2 dice que un ingrediente con existencias sale a su CPP y que "sin CPP" cuenta como sin costo. El costo teórico de T2, en cambio, sí cae al costo de referencia.
- **Recomendado: aplicar RN-T4-2 al pie de la letra.** Sin CPP, la salida queda sin costo y el lote queda en "Costo incompleto", igual que una salida sin CPP de T3. El costo de referencia solo cuenta en los ingredientes no inventariables.
- Alternativa: usar el costo de referencia como respaldo. El lote quedaría "completo" con un costo que no salió del Kardex.

### Decisiones técnicas propuestas por senior-fullstack

Las propone senior-fullstack, cumplen el requisito y no se registró ninguna objeción. **Se confirman con la aprobación del plan.**

- **D-SF-1. Lote en dos pasos sin JavaScript:**
  - formulario;
  - vista previa del servidor: cantidad esperada, consumo por ingrediente, avisos de negativo, de ingrediente inactivo y de "Costo incompleto" con sus nombres;
  - "Registrar".
- **D-SF-2. Confirmación del costo incompleto en el servidor:** sin `confirmIncompleteCost: true`, la API responde 409 `INCOMPLETE_COST_UNCONFIRMED` con los nombres. Lo comprueba dentro de la transacción, así que un cambio entre la vista previa y el envío no se cuela.
- **D-SF-3. Un movimiento por artículo ingrediente:** si la receta repite un ingrediente, las cantidades se suman. Cada cantidad (bruta × tandas) se redondea una vez a 3 decimales, mitad hacia arriba.
- **D-SF-4. Costo de la entrada del lote:** Σ valor / cantidad real, con 4 decimales y mitad hacia arriba (CA-1: 100.0000 / 3.800 = 26.3158). El `lineTotal` de la entrada es la suma exacta, como el importe de una compra, así que la reversión devuelve exactamente ese valor.
- **D-SF-5. La marca "Costo incompleto"** se guarda en el documento (`cost_incomplete`). El movimiento de entrada la muestra porque es la entrada (cantidad > 0) de un documento Producción marcado. No hace falta otra columna en el movimiento.
- **D-SF-6. Umbrales en el formulario de edición del artículo.** Se pueden editar aunque el artículo esté bloqueado por uso (RN-T3-11 no los afecta). Un artículo sin existencias (padre, Compuesto o no inventariable) los rechaza. Si un artículo deja de ser inventariable, sus umbrales se borran y el cambio queda en el historial.
- **D-SF-7. Estado de reorden** calculado en core con una función pura (`reorderStatus`) y usado por Existencias, la lista y el resumen de la cabecera.

### Otros riesgos técnicos

- **Vuelta atrás a la imagen de T3 con datos de T4.** La imagen de T3 lee los documentos nuevos sin romperse (DT-9: los tipos ya existen y las columnas nuevas no se leen). Pero **permitiría revertir un Conteo**, porque T3 no lo prohíbe. Es una vuelta atrás manual y excepcional. Se documenta en `despliegue.md` §6 como precaución: no revertir conteos mientras se esté en la versión anterior.
- **Coste del aviso de la cabecera:** una lectura de las existencias por cada pantalla del inventario. Con cientos de artículos es despreciable. Si un día pesa, se cambia por una consulta agregada.
- **Tamaño de las pruebas:** ningún archivo debe pasar de 20 s. Los archivos de prueba nuevos se separan por área (lotes, conteos, permisos de Cocina).

## Technical Action Plan

Plan final con las decisiones DT-T4-1 a DT-T4-6 del usuario y las propuestas D-SF-1 a D-SF-7 (a confirmar con la aprobación del plan).

### Objetivo técnico

- Registrar lotes, mermas y consumo interno sobre el Kardex de T3, con la misma aritmética, transacción e idempotencia.
- Revertir lotes, mermas y consumo interno.
- Conteos físicos con un solo conteo abierto.
- Mínimo, punto de reorden y estados calculados al consultar.
- Rol Cocina con permisos por acción y la API sin costos para ese rol.
- Costos de recetas mostrados con 4 decimales.

### Archivos o componentes afectados

- **Migraciones:**
  - `20261203…_rol_cocina` (PR 1);
  - `…_inventario_reorden` (PR 1);
  - `…_inventario_produccion` (PR 2);
  - `…_inventario_conteos` (PR 3).
  - Todas aditivas y con la colación de cada `CREATE TABLE` revisada a mano.
- **`packages/core`:**
  - `identity/user-schema.ts` y `authorization.ts`;
  - en `inventory/`: `kardex-schema.ts`, `kardex-repository.ts`, `item-schema.ts`, `inventory-repository.ts`, `inventory-store.ts` y `memory-inventory-store.ts`;
  - archivos nuevos: `reorder.ts`, `production.ts` (plan y costo del lote) y `count-repository.ts`;
  - `errors.ts` (errores nuevos).
- **`packages/db`:** `schema.prisma`, `prisma-inventory-store.ts`, `prisma-kardex.ts`, `user-repository.ts` y un `prisma-count.ts` nuevo.
- **`packages/contracts`:**
  - `admin.ts` (`USER_ROLES`, `INVENTORY_ROLES`), `inventory.ts` (umbrales y estado), `inventory-kardex.ts` (rutas, DTO de producción y esquemas sin costos), `inventory-recipes.ts` (esquemas sin costos) y `admin-client.ts`;
  - un `inventory-counts.ts` nuevo.
- **`api`:**
  - `admin/access.ts`, `inventory-routes.ts`, `inventory-kardex-routes.ts`, `inventory-recipe-routes.ts` e `inventory-supplier-routes.ts` (todos con el permiso de cada ruta);
  - nuevos: `inventory-count-routes.ts` e `inventory-reorder-routes.ts`;
  - `router.ts`.
- **`inventory-manager`:**
  - `views/index.ts` (cabecera, aviso y navegación por rol), `controllers/admin.ts` (inicio de Cocina) y `views/users.ts` (rol Cocina);
  - vistas y controladores de existencias, recetas, documentos, lote y conteos;
  - plantillas `views/pages/inventory-*.html` y `partials/` nuevas siguiendo los patrones actuales.
- **Documentación:** `restaurante/docs/arquitectura.md`, `restaurante/docs/despliegue.md` (§6 y las listas de tablas de §9 y §11.1) y `restaurante/README.md`. En el PR 3, y solo con autorización expresa, `.claude/CLAUDE.md` §8.

### Backend

**Permisos (core `authorization.ts`).** Una función `inventoryPermissions(user)` que devuelve:

| Permiso | Administrador | Gerente | Cocina | Editor |
| --- | --- | --- | --- | --- |
| `read` | sí | sí | sí | no |
| `costs` | sí | sí | no | no |
| `operate` | sí | sí | sí | no |
| `manage` | sí | sí | no | no |

- `operate`: lote, merma y consumo interno.
- `manage`: todo lo demás del inventario, incluidas la reversión, los conteos, los ajustes y los umbrales.
- `access.inventory(ctx, { write, permission })` mantiene el orden 401 → 403 `FORBIDDEN_ROLE` → CSRF 403.
- Las rutas abiertas a Cocina (DT-T4-2) son:
  - `GET existencias`;
  - `GET reorden` y `GET reorden/resumen`;
  - `GET recetas`, `GET articulos/:id/receta` (solo la receta) y `GET recetas/versiones/:id`;
  - `GET documentos` (filtrado a los tipos de T4 y sus reversiones);
  - `GET documentos/:id` (si es de ese conjunto; si no, 403);
  - `GET kardex/opciones` (sin costos);
  - el lote (`POST documentos/produccion/vista-previa` y `POST documentos/produccion`);
  - `POST documentos/mermas` y `POST documentos/consumo-interno`.
- El resto pide `manage`.
- `allowedBusinesses` de Cocina = [].

**Respuestas sin costos.** Cada lectura abierta a Cocina tiene un esquema `…KitchenResponseSchema`, derivado con `.omit()` de los campos de costo, CPP, valor e importe y declarado `.strict()`. La ruta elige el esquema según `costs`. El cliente acepta los dos, distinguidos por `costsVisible: true|false`.

**Lote (`production.ts` + `createProduction` en el repositorio del Kardex).**

- Valida:
  - `itemId`;
  - `recipeVersionId`;
  - las tandas (> 0, 3 decimales);
  - la cantidad real (> 0, 3 decimales);
  - `occurredOn`;
  - la nota (≤ 400);
  - `confirmIncompleteCost`.
- `lockItemIds` = los ingredientes inventariables de esa versión + el Intermedio.
- `build`:
  - comprueba que la versión sea la vigente (409 `RECIPE_VERSION_CHANGED`);
  - que el Intermedio esté activo, con existencias y con receta (409 `NO_ACTIVE_RECIPE` si no la tiene);
  - después calcula las salidas al CPP, el costo de los no inventariables a su referencia y la entrada al costo calculado;
  - con faltantes y sin confirmación, 409 `INCOMPLETE_COST_UNCONFIRMED` con `missing: [nombres]`.
- Guarda `inventory_production` (`document_id`, `item_id`, `recipe_version_id`, `batches`, `expected_quantity`, `actual_quantity`) y `inventory_document.cost_incomplete`.
- `previewProduction` hace el mismo cálculo en una lectura, sin escribir, y devuelve las cantidades, los negativos, los inactivos y los faltantes. Para Cocina, sin importes.

**Merma y consumo interno.**

- `createWaste` y `createInternalUse` siguen el patrón de `createAdjustment`, solo con salidas al CPP (sin CPP: "sin costo").
- Motivos (con `otro` exigiendo nota):
  - `WASTE_REASONS` = `caducidad`, `dano`, `preparacion`, `derrame`, `otro`;
  - `INTERNAL_USE_REASONS` = `comida_personal`, `prueba`, `otro`.

**Reversión.** Se reutiliza `reverseDocument`, más `COUNT_NOT_REVERSIBLE` y el permiso `manage`.

**Conteos (`count-repository.ts`; PR 3).**

Tablas:

- `inventory_count`:
  - `id`;
  - `status` VARCHAR(16) con la lista en core;
  - `open_slot` TINYINT NULL UNIQUE (1 si está abierto);
  - `category_id` NULL;
  - `opened_at`, `opened_by_id`, `opened_by_name`;
  - `closed_at`, `closed_by_id`, `closed_by_name`;
  - `document_id` NULL UNIQUE;
  - `version`.
- `inventory_count_line`:
  - PK (`count_id`, `item_id`);
  - `counted_quantity`, `entered_quantity`, `entered_unit`;
  - `theoretical_quantity` (existencia al capturar);
  - `reason` VARCHAR(32) NULL, `note` VARCHAR(400) NULL;
  - `captured_at`, `captured_by_id`, `captured_by_name`.

Operaciones:

- **Abrir:** con `Idempotency-Key`. Si ya hay uno abierto, 409 `COUNT_ALREADY_OPEN` con su id.
- **Capturar:** por página de 50 artículos activos con existencias, en el alcance actual (incluye los que entraron a la categoría después). Hace upsert de cada línea con su existencia teórica.
- **Revisar:** diferencias y motivos (`COUNT_REASONS` = `consumo_no_registrado`, `merma_no_registrada`, `error_captura`, `otro`).
- **Aplicar:**
  - un `write()` del Kardex de tipo `conteo`, con una línea por diferencia ≠ 0 y su cantidad = la diferencia;
  - la diferencia negativa sale al CPP, la positiva entra al CPP vigente y sin CPP queda "sin costo" (RN-T4-5);
  - exento de las 50 líneas, con tope de 500 (DT-T4-1);
  - bloquea antes la fila del conteo;
  - un segundo "aplicar" devuelve el documento ya creado;
  - un conteo cerrado responde 409 `COUNT_CLOSED`.
- **Cancelar:** cierra el conteo sin movimientos.

**Reorden (`reorder.ts`).**

- `reorderStatus(quantity, min, reorder)` devuelve `critico`, `por_reordenar` o `null`, según RN-T4-6.
- `deficit` = punto de reorden − existencia, o mínimo − existencia si no hay punto de reorden.
- `listStock` añade el estado y el filtro `estado=critico|por_reordenar`.
- `reorderList` ordena: Críticos primero y después Por reordenar, cada grupo por déficit descendente; paginado de 50.
- `reorderSummary` devuelve los dos conteos.

### Frontend

Todo SSR, sin JavaScript obligatorio, mobile-first, BEM con Tailwind y los parciales existentes.

- **Navegación por rol:**
  - Administrador y Gerente: Artículos, Categorías, Recetas, Existencias, Por reordenar, Documentos, Conteos y Proveedores.
  - Cocina: Existencias, Por reordenar, Recetas y Documentos.
- **Aviso de la cabecera:** "N en Crítico · M por reordenar", con texto e icono, enlazado a la lista. Se oculta si los dos son 0.
- **Existencias:** columna "Estado" con texto ("Crítico" o "Por reordenar") y filtro. Para Cocina, sin las columnas de CPP, último costo ni valor, y sin los totales.
- **Documentos:**
  - acciones nuevas: "Registrar lote", "Registrar merma" y "Registrar consumo interno". La merma y el consumo reutilizan el formulario genérico de documento, con el motivo en la cabecera;
  - el lote tiene su propio formulario y su vista previa;
  - el detalle de Producción muestra las tandas, lo esperado, lo real, la versión (enlazada) y "Costo incompleto";
  - "Revertir" solo aparece con `manage`.
- **Conteos:**
  - lista;
  - abrir (por categoría o todo);
  - captura paginada con la existencia teórica visible;
  - revisión con diferencias y un motivo por línea, con los errores en cada línea;
  - aplicar o cancelar, con confirmación.
- **Ficha y edición del artículo:** campos "Mínimo" y "Punto de reorden" con su ayuda y su error.
- **Recetas:** costos unitarios con 4 decimales (`unitCost()`), los totales con 2 (`money()`). Para Cocina, sin columnas ni datos de costo y sin enlaces a la ficha.
- **Usuarios:** opción "Cocina/Producción", sin negocios, con su descripción. El inicio de Cocina es Existencias.

### Validaciones

En core, con errores por campo y por línea (`lines.N.campo`):

- **Cantidades y fechas:** cantidades > 0 con 3 decimales, umbrales ≥ 0 con 3 decimales y reorden ≥ mínimo, y fecha del hecho según RN-T3-3.
- **Notas y motivos:** nota ≤ 400; motivo de una lista cerrada, y `otro` exige nota.
- **Lote:** Intermedio activo, con existencias y receta vigente.
- **Cuerpos:** las rutas del Kardex ya rechazan los cuerpos con campos desconocidos, también dentro de cada línea, y los conteos usan el mismo patrón.

### Manejo de errores

- Formato central (`api/src/errors.ts`). Códigos nuevos en `contracts`:
  - `NO_ACTIVE_RECIPE` (409), `RECIPE_VERSION_CHANGED` (409) e `INCOMPLETE_COST_UNCONFIRMED` (409, con `missing`);
  - `COUNT_ALREADY_OPEN` (409, con `countId`), `COUNT_CLOSED` (409) y `COUNT_NOT_REVERSIBLE` (409);
  - y los que ya existen: `FORBIDDEN_ROLE` (403), `INVENTORY_BUSY` (503) y el 422 con `fields`.
- `inventory-manager` vuelve a pintar el formulario con lo escrito y los errores asociados a su campo o línea.

### Testing

Solo pruebas funcionales permanentes (`testing.md`), una por comportamiento y en la prueba más barata que lo cubra.

- **Core, unitarias con el store en memoria** (`api/tests/unit/inventory-production.test.ts`, `inventory-counts.test.ts` e `inventory-reorder.test.ts`):
  - CA-1 a CA-8;
  - el dominio de CA-9;
  - CA-10, CA-12 y CA-13 a CA-17;
  - la validación de los umbrales;
  - `verifyKardex` sin problemas tras cada tipo nuevo.
- **MySQL real** (`landing-pages/tests/integration/prisma-inventory-*.test.ts`):
  - CA-25 (lote y compra simultáneos; aplicar un conteo con una salida simultánea);
  - unicidad del conteo abierto en la base;
  - guardado y lectura de `inventory_production`, `cost_incomplete` y los umbrales.
  - La prueba de colación de las migraciones ya cubre los `CREATE TABLE` nuevos.
- **API** (`api/tests/integration/admin-inventory-kitchen-api.test.ts` y ampliaciones de las existentes):
  - la matriz de permisos de Cocina (CA-18 y CA-20);
  - ningún campo de costo para Cocina (CA-19);
  - la idempotencia de los tres documentos nuevos (CA-23);
  - el 409 de un conteo aplicado (CA-17).
- **`inventory-manager`:**
  - lote con vista previa y confirmación;
  - merma con errores por campo;
  - conteo de punta a punta;
  - navegación y aviso por rol;
  - Cocina en Usuarios.
  - Se modifican las pruebas de recetas por los 4 decimales (CA-22).
- **Punta a punta:** se amplía la cadena real de `admin-inventory-e2e.test.ts` con un lote (flujo principal nuevo). Nada más.
- **Evidencia de QA, sin prueba permanente:**
  - axe (CA-27) a 360 px y con teclado;
  - mediciones de duración;
  - vuelta atrás a la imagen anterior;
  - el procedimiento de roles de §6.

Plan de QA por PR (lo detalla senior-qa en su fase; aquí va lo que el QA debe cubrir):

- **PR 1:**
  - CA-10, 11, 12, 18 (ajustes), 19 (Existencias, Recetas y Por reordenar), 20, 21, 22, 26, 27 y 28;
  - matriz completa de permisos de Cocina por ruta de la API (403) y por URL directa del admin;
  - inspección de las respuestas JSON de Cocina (ningún campo de costo);
  - procedimiento de roles de §6 ejecutado en local en los dos sentidos;
  - migraciones sobre una copia con datos de T3 y vuelta atrás a la imagen anterior.
- **PR 2:**
  - CA-1 a 9, 19 (documentos y aviso de costo incompleto), 23, 24, 25 (lote y compra), 27 y 28;
  - `inventory:verify` en 0 tras lotes, mermas, consumos y sus reversiones;
  - casos límite: ingrediente inactivo, cantidad real distinta de la esperada, reversión que deja negativos y cambio de receta entre la vista previa y el envío.
- **PR 3:**
  - CA-13 a 17, 18 (conteos), 25 (conteo con salida simultánea), 27 y 28;
  - conteo de más de 50 diferencias (DT-T4-1), con el rechazo por encima de 500;
  - artículo que entra a la categoría con el conteo abierto;
  - `inventory:verify` en 0;
  - revisión de la documentación final.
- En todos: accesibilidad con axe a 360 px y con teclado, regresión de T1 a T3, landings, bot y resto del admin, y limpieza comprobada de bases `restaurante_test*`, procesos y worktrees.

### Seguridad

- El filtrado de costos se hace en la API, con esquemas estrictos, y no depende de la vista.
- Permisos en core, comprobados en cada ruta.
- CSRF en cada escritura.
- El cambio de rol invalida la sesión (`sessionVersion`).
- Los logs solo guardan ids, tipos y contadores; nunca notas ni costos.
- Sin cambios en CSP ni en las cabeceras.

### Performance

- Todo en las transacciones del Kardex de T3 (ReadCommitted, con bloqueo de las existencias por id).
- Lote: como mucho 41 filas.
- Conteo: hasta 500.
- Estado de reorden: una lectura de las existencias por petición, sin caché.

### Riesgos técnicos

Ver "Otros riesgos técnicos" en "Revisión técnica", y el Riesgo del ticket sobre la vuelta atrás con usuarios de Cocina.

### Orden de implementación

Partición definitiva: 3 PR verticales a `main` (DT-T4-4, "3 PR verticales (Recomendado)"). Cada PR pasa su propio ciclo: implementación, aprobación de la implementación, QA, commit y PR con el CI en verde, y merge del usuario. Cada merge se despliega a producción. El ticket se mueve a `in-progress/` al empezar el PR 1 y llega a `done/` tras el merge del PR 3. Cada PR empieza solo cuando el anterior esté mergeado.

Migraciones por PR (todas aditivas; la colación de cada `CREATE TABLE` se fija a mano en `utf8mb4_es_0900_as_cs`):

| PR | Migración | Contenido | Vuelta atrás automática (imagen anterior con `DATABASE_ALLOW_NEWER_SCHEMA`) | Vuelta atrás manual |
| --- | --- | --- | --- | --- |
| 1 | `…_rol_cocina` | `ALTER TABLE user MODIFY role ENUM('admin','editor','gerente','cocina')`, con el valor al final | Sin pasos: en el despliegue todavía no hay usuarios de Cocina | Procedimiento de `despliegue.md` §6 ampliado a `cocina` (degradar a editor sin negocios e invalidar la sesión) |
| 1 | `…_inventario_reorden` | `inventory_item`: `min_quantity` y `reorder_point`, DECIMAL(13,3) NULL | La imagen anterior ignora las columnas | Sin pasos |
| 2 | `…_inventario_produccion` | Tabla `inventory_production` (1:1 con el documento) e `inventory_document.cost_incomplete` BOOLEAN NOT NULL DEFAULT false | La imagen de T3 lee los documentos de T4 (sus tipos ya existen) e inserta con el valor por defecto | Sin pasos |
| 3 | `…_inventario_conteos` | Tablas `inventory_count` (con `open_slot` único) e `inventory_count_line` | La imagen anterior las ignora | Precaución en §6: la imagen anterior no impide revertir un Conteo; no hay que hacerlo mientras se esté en esa versión |

1. **PR 1. Reorden y rol Cocina (base).**
   - Migraciones `rol_cocina` e `inventario_reorden`.
   - Permisos y esquemas sin costos para todas las lecturas abiertas a Cocina.
   - Umbrales (API y ficha), estados en Existencias, lista Por reordenar y aviso en la cabecera.
   - Rol Cocina en Usuarios, navegación e inicio.
   - Recetas con 4 decimales.
   - Documentación: `despliegue.md` §6, con el procedimiento de roles ampliado a `cocina` y ejecutado en local en los dos sentidos; `arquitectura.md`, con permisos y reorden.
   - CA: 10, 11, 12, 18 (ajustes), 19 (existencias, recetas y lista), 20, 21, 22, 26, 27 y 28.
2. **PR 2. Lotes, mermas y consumo interno.**
   - Migración `inventario_produccion`.
   - Core, API y pantallas.
   - Costo incompleto y reversión de los tres tipos (incluido `COUNT_NOT_REVERSIBLE`, preparado para PR 3).
   - Documentación: `arquitectura.md` y `README.md`.
   - CA: 1 a 9, 19 (documentos y aviso), 23, 24, 25 (lote), 27 y 28.
3. **PR 3. Conteos y cierre.**
   - Migración `inventario_conteos`.
   - Core, API y pantallas.
   - Documentación: `arquitectura.md`, `despliegue.md` §9 y §11.1 (tablas nuevas) y `README.md`.
   - `.claude/CLAUDE.md` §8 (rol Cocina; producción, mermas, consumo interno, conteos y reorden en `api` e `inventory-manager`) y la propuesta para "Persistencia y API" de `.claude/agents/senior-fullstack.md`: **solo con autorización expresa del usuario en ese momento**. Aprobar este plan no autoriza esa edición. Sin la autorización, el PR 3 sale sin ella y queda como pendiente en el ticket.
   - CA: 13 a 17, 18 (conteos), 25 (conteo), 27 y 28.

Cada PR sale de `main` actualizado:

- `feature/REQ-F-052-operacion-diaria-inventario`, para el PR 1;
- con los sufijos `-lotes` y `-conteos`, para los PR 2 y 3.

### Criterios de finalización

- CA-1 a CA-28 verificados, cada uno en el PR que le toca.
- En cada PR:
  - `npm run build:css`, `typecheck`, `lint` y `test` en verde;
  - `inventory:verify` en 0 sobre una base con documentos de T4;
  - migraciones aplicadas sobre una copia con datos de T3;
  - procedimiento de §6 ejecutado en local;
  - CI del PR (`calidad`, `docker`, `auditoria` y `pruebas`) en `pass`.
- Ningún remanente de pruebas.

## Implementation Result

### PR 1. Reorden y rol Cocina (T2, 2026-12-02)

#### Rama

`feature/REQ-F-052-operacion-diaria-inventario`. Sale de `main` en `ed2ff79` y todavía no tiene commits.

#### Cambios realizados

**Migraciones y modelo.** Las dos migraciones son aditivas y están revisadas a mano:

- `20261203120000_rol_cocina` añade `cocina` al final del ENUM de `user.role`.
- `20261203120100_inventario_reorden` añade a `inventory_item` las columnas `min_quantity` y `reorder_point`, `DECIMAL(13,3) NULL`, con `ALGORITHM=INSTANT`.
- `schema.prisma` y `prisma-inventory-store.ts` mapean los dos umbrales.

**Permisos (core).** `authorization.ts` define cuatro permisos del inventario: `read`, `costs`, `operate` y `manage`.

- Administrador y gerente tienen los cuatro.
- Cocina tiene `read` y `operate`.
- El editor no tiene ninguno.
- `access.inventory()` exige `manage` por omisión, así que una ruta nueva nace cerrada para Cocina.
- El rol `cocina` se añade en `user-schema.ts` (etiqueta «Cocina/Producción») y en los contratos (`USER_ROLES`, `INVENTORY_ROLES` y el nuevo `INVENTORY_MANAGER_ROLES`).

**Reposición (core, `reorder.ts`).**

- Estado: Crítico si la existencia es menor que 0 o no pasa del mínimo; Por reordenar si no es Crítico y no pasa del punto de reorden.
- El faltante y el orden de la lista siguen RN-T4-6.
- La validación de los umbrales exige 3 decimales como máximo, ningún negativo, reorden ≥ mínimo, y solo en artículos con existencias.
- `updateItem` guarda los umbrales con su historial. Si el artículo deja de llevar existencias, los quita.
- `kardex-repository` añade `listReorder` y `reorderSummary`, y en `listStock` el estado y los filtros `critical` y `reorder`.

**API.**

- `PUT articulos/:id` admite `minQuantity` y `reorderPoint`.
- Rutas nuevas, también para Cocina: `GET reorden` y `GET reorden/resumen`.
- `GET existencias`, `GET recetas`, `GET articulos/:id/recetas` y `GET recetas/versiones/:id` quedan abiertas a Cocina. Le responden sin costos, con `costsVisible: false` y esquemas estrictos (`stockKitchenResponseSchema`, `recipeListKitchenResponseSchema` y `recipeDetailKitchenResponseSchema`).
- Todo lo demás del inventario sigue exigiendo `manage`, así que Cocina recibe 403.

**inventory-manager.**

- Navegación por rol: Cocina ve Recetas, Existencias y Por reordenar, y empieza en Existencias. La sesión de Cocina solo vale en esas pantallas (`readSession`); en el resto recibe la página de acceso denegado.
- Pantalla «Por reordenar» (`/inventario/por-reordenar`).
- Aviso de reposición en la cabecera de las pantallas del inventario. Sale cuando hay al menos un artículo en Crítico o Por reordenar, y no sale si la API no responde.
- Existencias muestra el estado con texto y el filtro Crítico / Por reordenar.
- La vista de Cocina no tiene columnas de costo, totales, filtro de categoría ni enlaces a la ficha.
- Recetas para Cocina: sin costo, sin acciones y sin enlace a la ficha.
- Los costos unitarios de las recetas van con 4 decimales (`unitCost`, que pasa a `inventory-recipes.ts` para no crear un ciclo de imports). Los totales siguen con 2.
- Mínimo y Punto de reorden se editan en «Editar» del artículo (solo Insumo, Intermedio o Reventa) y se muestran en la ficha.
- Usuarios ofrece el rol Cocina/Producción, con «No aplica» en negocios.

**Documentación.**

- `docs/despliegue.md` §6: nueva subsección «Volver a una versión anterior a REQ-F-052 con usuarios de Cocina».
- `docs/arquitectura.md`: permisos y reposición.
- `README.md`: roles, tablas y pantallas.

#### Decisión de alcance tomada al implementar

La lista y el detalle de documentos para Cocina pasan al PR 2. En el PR 1 no hay documentos de T4, y los de T3 (compras, ajustes, saldos) son de gestión. Por eso Cocina no ve «Documentos» en el PR 1.

La ruta del admin es `/inventario/por-reordenar`, y la de la API, `/api/v1/admin/inventario/reorden`.

#### Criterios de aceptación (PR 1)

| CA | Estado | Evidencia |
| --- | --- | --- |
| CA-10 | Cumple | Prueba unitaria de los 9 casos de `reorderStatus`, del rechazo de reorden < mínimo (core, API y formulario) y del estado con texto («Crítico», «Por reordenar») en Existencias. |
| CA-11 | Cumple | Lista ordenada (core y API), resumen `{ critical, reorder }` y aviso en la cabecera con enlace a la lista. Sin artículos en esos estados no hay aviso. |
| CA-12 | Cumple | Una entrada saca al artículo de la lista y del resumen en la siguiente consulta (core). |
| CA-18 (ajustes) | Cumple | La API responde 403 en `documentos/ajustes`, y Cocina no ve «Documentos» en la navegación y recibe 403 por URL directa. |
| CA-19 (existencias, recetas y lista) | Cumple | El JSON de Cocina no tiene campos de costo (esquemas estrictos, comprobado en la prueba) y las pantallas no muestran «$», CPP ni Valor. |
| CA-20 | Cumple | Cocina recibe 403 en la API (catálogo, categorías, proveedores, documentos, compras, ajustes, reversión, Kardex del artículo, ingredientes, usado-en, guardar y cerrar receta) y en el admin (artículos, categorías, documentos, proveedores, ajuste, usuarios y productos). |
| CA-21 | Cumple | El administrador da de alta a Cocina sin negocios, y Cocina entra a Existencias. Que solo el administrador gestione usuarios ya estaba cubierto. |
| CA-22 | Cumple | La lista y la receta muestran el costo unitario con 4 decimales (`$50.0000 / kg`); se actualizaron las pruebas existentes. |
| CA-26 | Cumple | Los cambios de mínimo y punto de reorden quedan en el historial con el usuario. Cocina recibe 403 en `PUT articulos/:id`. |
| CA-27 | Parcial | Las pantallas son SSR sin JavaScript, los errores van asociados a su campo (`aria-invalid` y `-error`) y los estados se muestran con texto. **Falta la revisión con axe a 360 px y con teclado, que queda para el QA.** |
| CA-28 | Cumple | La suite completa está en verde: api 1286, landing-pages 918 e inventory-manager 317. |

#### Validaciones ejecutadas

- `npm run db:generate`: OK.
- `npm run db:up` y `npm run db:migrate`: las dos migraciones nuevas se aplicaron sobre el MySQL local.
- `npm run build:css`: OK.
- `npm run typecheck`: 0 errores.
- `npm run lint`: 0 errores y 0 avisos.
- `npm test`:
  - api: 57 archivos y 1286 pruebas en verde;
  - landing-pages: 65 archivos y 918 pruebas en verde (36.7 s en total, en paralelo);
  - inventory-manager: 20 archivos y 317 pruebas en verde.
- Procedimiento de `despliegue.md` §6 (Cocina), ejecutado en local sobre una base temporal `restaurante_test_rollback_req052` con todas las migraciones y tres usuarios (administrador, cocina y gerente):
  - Paso 1: la consulta lista a `cora`.
  - Paso 2: deja `cocina_restantes = 0` y `cora` pasa a editor con `session_version` 1. El gerente y el administrador no cambian.
  - Vuelta adelante: devolver el rol `cocina` funciona (el ENUM lo admite) y `session_version` sube a 2.
  - Después se borró la base.

Pruebas permanentes añadidas, todas funcionales:

- `api/tests/unit/inventory-kardex.test.ts`: 3 casos de reposición (CA-10, CA-11, CA-12 y CA-26).
- `api/tests/integration/admin-inventory-kardex-api.test.ts`: 2 casos de Cocina (matriz de 403, respuestas sin costos y umbrales del gerente).
- `inventory-manager/tests/integration/inventory.test.ts`: 3 casos (navegación e inicio de Cocina, aviso, y umbrales en el formulario y la ficha).
- `inventory-manager/tests/integration/users.test.ts`: 1 caso (alta de Cocina).
- `landing-pages/tests/integration/prisma-inventory-store.test.ts`: amplía un caso existente con la ida y vuelta de los umbrales en MySQL.

Pruebas existentes modificadas por un cambio de comportamiento:

- costos unitarios con 4 decimales;
- «Por reordenar» en la navegación del gerente;
- fixtures y dobles con los campos nuevos.

#### Archivos afectados

- `restaurante/packages/db/prisma/schema.prisma` y `restaurante/packages/db/prisma/migrations/20261203120000_rol_cocina/` y `restaurante/packages/db/prisma/migrations/20261203120100_inventario_reorden/` (nuevas);
- `restaurante/packages/db/src/{prisma-inventory-store,user-repository}.ts`;
- `restaurante/packages/core/identity/{authorization,user-schema}.ts`;
- `restaurante/packages/core/inventory/{reorder (nuevo),index,item-schema,inventory-repository,kardex-repository,master-import}.ts`;
- `restaurante/packages/contracts/{admin,admin-client,inventory,inventory-kardex,inventory-recipes}.ts`;
- `restaurante/api/src/admin/{access,router,inventory-routes,inventory-kardex-routes,inventory-recipe-routes}.ts`;
- `restaurante/inventory-manager/src/controllers/{admin,inventory-common,inventory,inventory-kardex,inventory-recipes,inventory-documents}.ts` y `restaurante/inventory-manager/src/routes.ts`;
- `restaurante/inventory-manager/src/views/{index,inventory,inventory-kardex,inventory-recipes,users}.ts`;
- `restaurante/inventory-manager/src/views/pages/inventory-recipe.html`;
- `restaurante/inventory-manager/src/views/pages/inventory-reorder.html`, `restaurante/inventory-manager/src/views/partials/reorder-alert.html` y `restaurante/inventory-manager/src/views/partials/recipe-item-link.html` (nuevos);
- pruebas y soporte: `restaurante/api/tests/{unit/inventory-kardex,integration/admin-inventory-kardex-api,support/admin}.ts`, `restaurante/inventory-manager/tests/integration/{inventory,inventory-kardex-forms,inventory-kardex-views,inventory-recipes,users}.test.ts`, `restaurante/inventory-manager/tests/support/{api-double,api-double-inventory,api-double-kardex,browser}.ts` y `restaurante/landing-pages/tests/integration/prisma-inventory-store.test.ts`;
- documentación: `restaurante/docs/despliegue.md`, `restaurante/docs/arquitectura.md` y `restaurante/README.md`.

#### Riesgos o pendientes

- **CA-27, revisión con axe a 360 px y con teclado:** no se ejecutó en esta fase y queda para el QA del PR 1.
- **Vuelta atrás a la imagen anterior con `DATABASE_ALLOW_NEWER_SCHEMA=true`:** no se ejecutó contra una `api` de `main` real; solo se ejecutaron los pasos SQL del procedimiento. Que la imagen anterior ignore `min_quantity` y `reorder_point` es una inferencia: Prisma selecciona columnas explícitas y las columnas nuevas admiten nulos. Queda para el QA, con «migraciones sobre una copia con datos de T3».
- **Aviso de la cabecera:**
  - cuesta una llamada más a la API (`reorden/resumen`) en cada GET de las pantallas del inventario;
  - no se pinta al volver a mostrar un formulario tras un POST (422, 409 o 503), por diseño;
  - si la API del resumen falla, la página sale sin aviso.
- **Documentos para Cocina:** pasan al PR 2 (ver «Decisión de alcance»).
- **`.claude/CLAUDE.md` §8:** sin tocar, porque requiere autorización expresa en el PR 3.
- **NotebookLM:** el MCP no estuvo disponible en esta sesión y no se consultó.
- **Limpieza comprobada:**
  - no queda ninguna base `restaurante_test*` en el MySQL local (`SHOW DATABASES LIKE "restaurante_test%"` vacío);
  - no hay worktrees aparte del principal;
  - no quedan procesos de Vitest, servidores ni Chrome headless;
  - se borraron los scripts temporales del scratchpad.

  El contenedor MySQL de desarrollo (`npm run db:up`) sigue levantado.

#### Correcciones de la ronda 1 de QA (T3, 2026-12-02)

**Decisiones del usuario sobre REQUIREMENT_AMBIGUITY-1 (CA-22)**, citas textuales:

- Costo unitario de cada ingrediente: "A: darlo por cumplido (Recomendado)". No se añade ninguna columna. La columna «Costo» de los ingredientes sigue siendo el importe de la línea, con 2 decimales.
- Detalle de versión: "A: sigue sin costos (Recomendado)". No cambia nada.

Con esas dos decisiones, CA-22 cuenta como cumplido.

**DEF-001 y DEF-002:** el usuario eligió "Corregir ambos en este PR (Recomendado)".

- **DEF-001 (MINOR).** `root()` de `inventory-manager/src/controllers/inventory.ts` siempre redirigía a Artículos, así que Cocina caía en una pantalla de «Sin permiso».
  - Ahora valida la sesión con `readSession`: el editor sigue recibiendo 403.
  - Después redirige al inicio que corresponde al rol (`inventoryHome`): Artículos para administrador y gerente, Existencias para Cocina.
- **DEF-002 (TRIVIAL).** Dos textos mencionaban costos a Cocina:
  - La introducción de Recetas pasa a ser un dato de la plantilla (`{{ intro }}` en `pages/inventory-recipes.html`). Cocina lee «Recetas vigentes de los artículos Intermedios y Compuestos, con su rendimiento y sus ingredientes.», sin costos ni enlace a la ficha. Administrador y gerente siguen leyendo el texto anterior.
  - En `GET existencias`, el 422 de un `estado` no válido le daba a Cocina el mensaje del core, que enumeraba «sin costo». La ruta lo sustituye por «Elige todos, negativos, crítico o por reordenar.» y conserva los demás errores.

**Pruebas.** Solo se ampliaron dos casos existentes, sin añadir casos nuevos:

- `inventory-manager/tests/integration/inventory.test.ts`, caso de Cocina: `/inventario` responde 303 a `/inventario/existencias`, y la página de Recetas no contiene «costo».
- `api/tests/integration/admin-inventory-kardex-api.test.ts`, caso CA-19: el mensaje exacto del 422 de `estado=sin_costo` para Cocina.

**Validaciones:**

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | 0 errores |
| `npm run lint` | 0 errores y 0 avisos |
| `npm test -w api` | 57 archivos y 1286 pruebas en verde |
| `npm test -w inventory-manager` | 20 archivos y 317 pruebas en verde |

`landing-pages` no se volvió a ejecutar porque ningún paquete compartido cambió.

**Limpieza comprobada:** no quedan bases `restaurante_test*`, worktrees de más ni procesos de Vitest o de navegador.

### PR 2. Lotes, mermas y consumo interno (T2, 2026-12-02)

#### Rama

`feature/REQ-F-052-operacion-diaria-inventario-lotes`, desde `main` actualizado (`6399f56`). Sin commits: el commit y el PR son de la fase T4.

#### Cambios realizados

**Base de datos (migración `20261203120200_inventario_produccion`, aditiva).**
- `inventory_document.cost_incomplete` (BOOLEAN NOT NULL DEFAULT false, `ALGORITHM=INSTANT`).
- Tabla `inventory_production` (`document_id` PK y FK, Intermedio, versión de receta, tandas, cantidad esperada y real, `DECIMAL(13,3)`; FKs `RESTRICT`), con la colación `utf8mb4_es_0900_as_cs` fijada a mano.
- La carpeta se renombró desde el nombre generado (`20261203002458`), que se ordenaba antes de las migraciones del PR 1.

**Dominio (`packages/core/inventory`).**
- `production.ts` (nuevo, puro): `productionItemProblem` y `planProduction`. La vista previa y el registro usan la misma función.
  - Una salida por ingrediente (D-SF-3): las brutas repetidas se suman y se redondean una vez.
  - Un ingrediente con existencias sale a su CPP; sin CPP, sale sin costo y deja el lote «Costo incompleto». Un no inventariable aporta su costo de referencia sin movimiento. Un Intermedio ingrediente sale de su propia existencia, sin explotar su receta (CA-6).
  - Entrada del Intermedio = Σ valores / cantidad real, con 4 decimales y mitad hacia arriba (D-SF-4). Ese valor es también el total del documento (DT-T4-5).
- `kardex-repository.ts`: `previewProduction`, `createProduction`, `createWaste` y `createInternalUse`.
  - El lote es todo o nada: va en una sola transacción (`write`) con el Intermedio y los ingredientes de la versión bloqueados en orden.
  - La vista previa usa la receta vigente. El registro exige la `recipeVersionId` revisada; si cambió, `RecipeVersionChangedError`, y sin receta vigente, `NoActiveRecipeError`.
  - Con costo incompleto, el registro exige `confirmIncompleteCost`. Se comprueba dentro de la transacción (`IncompleteCostUnconfirmedError`, con los nombres).
  - Merma y consumo interno: un motivo por documento, de su lista; `otro` exige nota; cada línea sale al CPP vigente.
  - La reversión de un lote conserva su total. Un `conteo` no se revierte (`CountNotReversibleError`), preparado para el PR 3.
  - `listDocuments` admite `scope`: tipos más las reversiones de esos tipos. El detalle trae `production` y `reversesType`, y el Kardex del artículo trae `incomplete`.
- Store en memoria y Prisma (`prisma-kardex.ts`): `costIncomplete`, `production` con un create anidado, y filtro por `scope`.

**API (`api/src/admin/inventory-kardex-routes.ts` y `router.ts`).**
- `POST documentos/produccion/vista-previa`, `POST documentos/produccion`, `POST documentos/mermas` y `POST documentos/consumo-interno`, con permiso `operate` (administrador, gerente y Cocina), CSRF y `Idempotency-Key`.
- 409 `NO_ACTIVE_RECIPE`, `RECIPE_VERSION_CHANGED` (con `currentVersionId`), `INCOMPLETE_COST_UNCONFIRMED` (con `missing`) y `COUNT_NOT_REVERSIBLE`.
- Cocina lee también `GET kardex/opciones`, `GET documentos` y `GET documentos/:id`. Solo ve los documentos de T4 y sus reversiones: otro `tipo` da 422 y otro documento, 403. Las respuestas usan esquemas estrictos sin costos (`*KitchenResponseSchema` en `packages/contracts`). La reversión sigue con `manage`.
- `GET articulos/:id/kardex` marca `costIncomplete` en la entrada de un lote con costo incompleto.

**Admin (`inventory-manager`).**
- «Registrar lote» (`/inventario/documentos/nuevo/lote`), en dos pasos y sin JavaScript (D-SF-1):
  - formulario (Intermedio, tandas, cantidad real, fecha y nota);
  - vista previa del servidor con la cantidad esperada, el consumo de cada ingrediente, los avisos de negativo, de inactivo y de «Costo incompleto» (con los nombres de los ingredientes) y la casilla de confirmación cuando falta algún costo (D-SF-2);
  - «Registrar lote» y «Corregir».
  - Un 409 por receta cambiada vuelve a mostrar la vista previa con la receta vigente; sin confirmar, el error queda en la casilla.
  - La clave de envío viaja oculta en los dos pasos (CA-23).
- «Registrar merma» y «Registrar consumo interno» reutilizan el formulario con líneas, con un solo motivo en la cabecera (PV-T4-2). Cocina los usa con sus opciones sin costos.
- «Documentos» para Cocina (el pendiente del PR 1):
  - en la navegación, una lista solo de T4 sin «Total» ni filtro de proveedor;
  - un detalle sin costos, sin enlaces a la ficha y sin «Revertir»;
  - una URL directa a otro documento da 403.
- Detalle de documento: sección «Lote de producción» (Intermedio, receta usada con su enlace, tandas, cantidad esperada y real) y la marca «Costo incompleto». La lista marca también el tipo, y el Kardex del artículo, el costo de la entrada.
- Revertir un lote, una merma o un consumo interno queda en la acción «Revertir» de T3 (administrador y gerente). Un conteo no la ofrece.

**Documentación.** `docs/arquitectura.md` (sección del PR 2), `README.md` (admin, roles y tablas) y `docs/despliegue.md`: nota en §6 sobre la vuelta atrás de `inventario_produccion` (aditiva, sin pasos) y la tabla en los respaldos y la restauración. `.claude/CLAUDE.md` §8 no se tocó (es del PR 3).

#### Decisiones tomadas dentro del plan

- Los datos del lote se guardan en una tabla 1:1 con el documento (`inventory_production`) y la marca en `inventory_document.cost_incomplete`. No se añaden columnas por tipo a la cabecera.
- Si con las tandas el consumo de un ingrediente redondea a 0 o no cabe en su columna, es un 422 en `batches`; lo mismo si la cantidad esperada no cabe.
- La vista previa es `POST` (con CSRF) porque recibe un cuerpo. No escribe nada.
- La lista de Cocina incluye las reversiones de los documentos de T4, también las que hizo un gerente, para que vea que se revirtieron.

#### Criterios de aceptación

| CA | Estado | Evidencia |
| --- | --- | --- |
| CA-1 | Cumple | Core (`inventory-kardex.test.ts`): 3.000 kg de Tomate a 20, 1.000 kg de Chile a 40, entrada de 3.800 kg a 26.3158, total 100.0000, y documento con esperado 4.000, real 3.800 y versión. API y admin: vista previa y detalle. |
| CA-2 | Cumple | Core: un consumo que no cabe responde 422 sin documento ni movimientos, con las existencias iguales. La transacción única garantiza el todo o nada también en MySQL. |
| CA-3 | Cumple | Core: `NoActiveRecipeError` en la vista previa y en el registro. El admin lo muestra en el campo del Intermedio. |
| CA-4 | Cumple | Core: la vista previa marca la línea como negativa; tras registrar, Tomate queda en −1.000 y en Crítico. El admin muestra el aviso «Quedará negativa». |
| CA-5 | Cumple | Core: aviso con «Tomate», sin confirmar no escribe y confirmado entra a 10.5263 con la marca en el documento y en el Kardex del artículo. Sin ningún costo entra a 0.0000. MySQL: la marca y el lote se leen tras reiniciar. Admin: aviso, casilla y error en la casilla. |
| CA-6 | Cumple | Core: un Intermedio ingrediente sale a su CPP (26.3158) sin tocar sus ingredientes. |
| CA-7 | Cumple | Core: la merma sale al CPP, el documento guarda el motivo y el usuario, `otro` sin nota da error en `note` y un motivo de otro tipo da error en `reason`. Admin: un solo motivo en la cabecera y ningún campo de motivo por línea. |
| CA-8 | Cumple | Igual que CA-7 con `comida_personal`, `prueba` y `otro` (core, API y admin). |
| CA-9 | Cumple | Core: la reversión devuelve 3.000 y 1.000, saca 3.800 a 26.3158, enlaza «Revertido por» y un segundo intento se rechaza. API: Cocina recibe 403 en la vista previa y en la reversión, y el gerente revierte. Admin: Cocina no ve «Revertir» y la URL directa da 403. |
| CA-19 (documentos de T4 y aviso) | Cumple | Las respuestas de Cocina (opciones, vista previa, alta, lista y detalle) no tienen campos de costo: esquemas estrictos, comprobado en la prueba de la API. Las pantallas no muestran «$», Importe, Total ni Costo unitario. El aviso nombra el ingrediente sin costo sin importes. |
| CA-20 (documentos) | Cumple | Cocina recibe 403 en compras, ajustes, reversión y cualquier documento fuera de T4 (API y admin), y 422 al filtrar por otro tipo. |
| CA-23 | Cumple | Core (lote y consumo interno), API (lote de Cocina: 200 con `replayed`) y admin (la clave viaja en los dos pasos). |
| CA-24 | Cumple | Core: la fecha futura de una merma da error en `occurredOn`. Para el lote se reutiliza la misma validación (`readOccurredOn`) y el admin limita el campo con `min` y `max`. |
| CA-25 (lote y compra) | Cumple | MySQL: un lote y una compra simultáneos del mismo insumo dejan 17.000 kg y el CPP exacto según el orden aplicado, con `verify` en 0. La parte del conteo es del PR 3. |
| CA-27 | Parcial | Las pantallas son SSR y funcionan sin JavaScript, los errores van asociados a su campo (`aria-invalid` y resumen enlazado) y los estados se muestran con texto. Falta la revisión con axe a 360 px y con teclado, que queda para el QA. |
| CA-28 | Cumple | Suite completa en verde (ver validaciones). Se actualizaron dos pruebas del PR 1 que exigían el 403 de Cocina en los documentos, porque ese comportamiento cambia por decisión del usuario (los documentos de Cocina pasaron al PR 2). |

CA-10 a CA-12, CA-21, CA-22 y CA-26 se cerraron en el PR 1. CA-13 a CA-18 y la parte de conteos de CA-25 son del PR 3.

#### Validaciones ejecutadas

| Comando | Resultado |
| --- | --- |
| `npm run db:migrate` y `npm run db:generate` | Migración aplicada al MySQL local y cliente generado |
| `npm run build:css` | 0 |
| `npm run typecheck` | 0 errores |
| `npm run lint` | 0 errores y 0 avisos (también `check-private-data`: sin datos privados) |
| `npm test` | api: 57 archivos y 1294 pruebas; landing-pages: 65 archivos y 920 pruebas (incluida `migrations-collation`); inventory-manager: 20 archivos y 320 pruebas. Todo en verde. |
| `npm run inventory:verify -w api` | `inventory_verify_ok` (la base local está vacía; con documentos de T4, `verifyKardex` da 0 en las pruebas de core y de MySQL) |

Duración de los archivos tocados: `prisma-inventory-kardex.test.ts` 5.7 s, `admin-inventory-e2e.test.ts` 5.4 s y el resto por debajo de 2 s (límite: 20 s).

**Pruebas permanentes añadidas** (funcionales, en archivos existentes):
- core: 7 casos en `api/tests/unit/inventory-kardex.test.ts`;
- API: un caso de Cocina en `admin-inventory-kardex-api.test.ts`, y las 4 rutas nuevas en la matriz de acceso del editor, sin sesión y sin CSRF;
- admin: 3 casos en `inventory-kardex-forms.test.ts`;
- MySQL: 2 casos en `prisma-inventory-kardex.test.ts`;
- el lote en la cadena real de `admin-inventory-e2e.test.ts`.

El doble de la API de `inventory-manager` añade las rutas de T4 y el alcance de Cocina.

**Limpieza comprobada:** no quedan bases `restaurante_test*` (en el MySQL local solo están `restaurante` y `restaurante_shadow`), procesos de Vitest ni de servidores, ni worktrees de más. Los logs temporales del scratchpad se borraron.

#### Archivos afectados

- Nuevos:
  - `restaurante/packages/core/inventory/production.ts`;
  - `restaurante/packages/db/prisma/migrations/20261203120200_inventario_produccion/migration.sql`;
  - `restaurante/inventory-manager/src/controllers/inventory-production.ts`;
  - `restaurante/inventory-manager/src/views/inventory-production.ts`;
  - `restaurante/inventory-manager/src/views/partials/submit-secondary.html`.
- Modificados:
  - core: `errors.ts`, `index.ts`, `inventory-store.ts`, `kardex-repository.ts`, `kardex-schema.ts` y `memory-inventory-store.ts`;
  - db: `schema.prisma` y `src/prisma-kardex.ts`;
  - contracts: `inventory-kardex.ts` y `admin-client.ts`;
  - api: `src/admin/inventory-kardex-routes.ts` y `src/admin/router.ts`;
  - inventory-manager: `app.ts`, `routes.ts`, `controllers/inventory-common.ts`, `controllers/inventory-documents.ts`, `controllers/inventory-kardex.ts`, `views/index.ts`, `views/inventory-documents.ts` y `views/inventory-kardex.ts`;
  - documentación: `docs/arquitectura.md`, `docs/despliegue.md` y `README.md`;
  - pruebas y dobles: los archivos citados arriba, más `inventory-kardex-views.test.ts`, `inventory.test.ts` y `tests/support/api-double-*.ts`.

#### Riesgos o pendientes

- **CA-27:** la revisión con axe a 360 px y con teclado de las pantallas nuevas queda para el QA.
- **Vuelta atrás:** la de `inventario_produccion` no se ejecutó en local. Es aditiva y una `api` anterior ya conoce los tipos de T4 (documentado en §6). Si se vuelve atrás, esa `api` mostraría los lotes como documentos sin sus datos de lote y podría revertirlos.
- **Conteo:** `COUNT_NOT_REVERSIBLE` ya está en el código, pero solo se podrá probar con un conteo real en el PR 3.
- **NotebookLM:** el servidor MCP no estaba disponible en esta sesión, así que no se consultó. Las fuentes fueron el ticket, el código (CodeGraph) y las reglas del proyecto.

### PR 3. Conteos físicos y cierre (T2, 2026-12-03)

#### Rama

`feature/REQ-F-052-operacion-diaria-inventario-conteos`, desde `main` actualizado (`7925545`, merge del PR #215). Sin commits: el commit y el PR son de la fase T4.

#### Cambios realizados

**Base de datos (migración `20261203120300_inventario_conteos`, aditiva).**
- Tabla `inventory_count`:
  - `status` VARCHAR(16);
  - `open_slot` TINYINT NULL UNIQUE: vale 1 mientras el conteo está abierto y NULL después, así que la base admite un solo conteo abierto;
  - `category_id` NULL;
  - quién abrió y quién cerró, y cuándo;
  - `document_id` NULL UNIQUE;
  - `version`.
- Tabla `inventory_count_line`:
  - PK (`count_id`, `item_id`);
  - cantidad contada y la capturada con su unidad;
  - `theoretical_quantity` (la existencia al capturar, con signo);
  - `reason` VARCHAR(32) y `note` VARCHAR(400);
  - quién capturó y cuándo.
- FKs `RESTRICT` y colación `utf8mb4_es_0900_as_cs` fijada a mano en los dos `CREATE TABLE`. La carpeta se renombró desde el nombre generado para que se ordene después de `inventario_produccion`.

**Dominio (`packages/core/inventory`).**
- `count-schema.ts` (nuevo):
  - estados (`abierto`, `aplicado` y `cancelado`) y motivos (`consumo_no_registrado`, `merma_no_registrada`, `error_captura` y `otro`);
  - `COUNT_PAGE_SIZE` = 50;
  - el alcance (`countableItem`: activo, con existencias y de la categoría);
  - el orden de las líneas: por nombre y, a igual nombre, por id.
- `count-repository.ts` (nuevo):
  - **Abrir:** por categoría activa o de todo el inventario. Con uno ya abierto, `CountAlreadyOpenError(countId)`. Dos aperturas a la vez chocan en la clave única y la segunda recibe el id del abierto.
  - **Captura:** de 50 en 50 artículos del alcance actual, con la existencia de ahora. Lo contado puede ser 0; una cantidad vacía quita la captura; se puede capturar en empaques, que se convierten a la unidad base. Una línea que se guarda sin cambios conserva su teórica. Hasta 500 artículos capturados.
  - **Cancelar.**
  - Todas las escrituras van en una transacción del Kardex con la fila del conteo bloqueada primero.
- `kardex-repository.ts`:
  - `write()` se separa en `writeIn(tx, spec)`, sin cambiar su comportamiento, para que `applyCount` escriba el documento en la misma transacción en que bloquea el conteo.
  - `applyCount` exige un motivo por diferencia (error en `lines.N.reason` o `lines.N.note`, con N en el orden de la revisión). Escribe un documento `conteo` con un movimiento por diferencia ≠ 0: un faltante sale al CPP, un sobrante entra al CPP vigente sin cambiarlo y, sin CPP, queda sin costo. El total es Σ de los valores sin signo (DT-T4-5).
  - Exento del máximo de 50 líneas, con tope de 500 (DT-T4-1).
  - Guarda los motivos y cierra el conteo. Sin diferencias, lo cierra sin documento. Repetir «aplicar» devuelve lo ya guardado (`replayed`).
  - El detalle del documento trae `countId`.
- `kardex-schema.ts`: `conteo` pasa a ser un tipo escribible y entran `COUNT_MAX_LINES` y `stockItemProblem`. Esta se movió aquí sin cambios para compartirla con los conteos.
- Errores nuevos: `CountNotFoundError`, `CountAlreadyOpenError` y `CountClosedError`.
- Store en memoria y Prisma (`packages/db/src/prisma-count.ts`, nuevo). Las líneas del conteo se crean, cambian y borran solo con el conteo abierto y bloqueado; los documentos y movimientos del Kardex siguen sin updates ni deletes.

**Contratos (`packages/contracts/inventory-counts.ts`, nuevo).**
- Rutas, esquemas y códigos `COUNT_NOT_FOUND`, `COUNT_ALREADY_OPEN` y `COUNT_CLOSED`.
- Siete métodos del cliente del admin.
- `countId` en el cuerpo de error y en el detalle del documento (opcional, para que lo lea también una `api` anterior).

**API (`api/src/admin/inventory-count-routes.ts`, nuevo; `router.ts`, `index.ts` y `server.ts`).**
- Rutas:
  - `GET` y `POST conteos` (con `Idempotency-Key`);
  - `GET conteos/:id`;
  - `GET` y `POST conteos/:id/captura`;
  - `POST conteos/:id/aplicar`;
  - `POST conteos/:id/cancelar`.
- Todas con permiso `manage` (administrador y gerente). Cocina recibe 403 `FORBIDDEN_ROLE` (CA-18).
- Cuerpos cerrados, también por línea (422 «Campo desconocido.»).
- Los logs solo llevan ids, estados y conteos de líneas: nunca cantidades, notas ni nombres.

**Admin (`inventory-manager`).**
- «Conteos» en la navegación del inventario, solo para administradores y gerentes.
- Pantallas sin JavaScript obligatorio, con POST/redirect/GET:
  - **lista**, con «Abrir conteo» o «Continuar el conteo #N»;
  - **abrir**, eligiendo el alcance, con la clave de envío oculta;
  - **detalle**, con lo contado, la teórica al capturar, la diferencia y, ya aplicado, el motivo;
  - **captura** por página, junto a la existencia de ahora: «Guardar y seguir», «Guardar y revisar» y «Guardar»;
  - **revisión**, con un motivo y una nota por diferencia y «Aplicar conteo»;
  - **confirmación** de la cancelación.
- Los errores van en su línea (`aria-invalid`, mensaje asociado y resumen con enlace al campo).
- Un 409 de conteo cerrado vuelve al detalle con el aviso. Un 409 de conteo abierto enlaza al abierto. Con la API caída u ocupada, 503 con lo escrito.
- La lista de documentos ofrece el filtro «Conteo» (solo a administradores y gerentes), y el detalle de un Conteo enlaza a su conteo.
- Plantilla nueva `pages/inventory-count-form.html`.

**DEF-001 (seguimiento del PR 2).** «Registrar merma» y «Registrar consumo interno» tienen una ayuda propia para Cocina (`kitchenIntro`): cada línea descuenta la cantidad de las existencias, sin CPP ni «sin costo». Los decimales de importes y costos solo se mencionan en los formularios que los capturan.

**OBS-1 (seguimiento del PR 2).** La nota de §6 ya dice que la reversión de un lote hecha con la versión anterior lleva como total la suma de sus líneas. No se añadió nada.

**Documentación.**
- `docs/arquitectura.md`: la sección de conteos.
- `docs/despliegue.md`:
  - en §6, la vuelta atrás de `inventario_conteos`: aditiva y sin pasos. Con una `api` anterior, un conteo abierto queda abierto y un Conteo aplicado se sigue viendo y sigue sin poder revertirse;
  - las dos tablas en los respaldos y en la restauración.
- `README.md`: las tablas.

#### Decisiones tomadas al implementar (dentro del plan)

- **Aplicar sobre la existencia de ahora (RN-T4-4).** La cantidad del movimiento es la diferencia guardada en la captura, no lo contado. Así, una merma posterior a la captura no se pierde ni se duplica (CA-16).
- **Sin diferencias.** Aplicar cierra el conteo como `aplicado` sin documento ni movimientos (`documentId` null). La pantalla lo dice.
- **Inactivos (DT-T4-3).**
  - La captura solo ofrece y acepta artículos activos con existencias del alcance.
  - Si un artículo capturado se inactiva antes de aplicar, su línea se rechaza en `lines.N.item` y no se escribe nada.
  - El alcance es el actual: un artículo que entra en la categoría después de abrir también aparece.
- **Lo que se puede capturar.**
  - Lo contado admite 0.
  - Se puede capturar en empaques; se guarda la cantidad y la unidad capturadas, y la conversión a la unidad base.
  - Vaciar la cantidad quita la captura.
  - Una línea que se guarda sin cambios conserva su existencia teórica, para no mover el punto de referencia sin querer.
- **Tope de 500 (DT-T4-1).** Se impone al capturar (como máximo 500 artículos en el conteo) y se vuelve a comprobar al aplicar.
- **Idempotencia.**
  - Abrir usa la `Idempotency-Key` en memoria de las altas de la API (`runOnce`).
  - Aplicar no necesita clave: el estado del conteo, bloqueado, ya evita el doble documento, y un segundo «aplicar» devuelve el primero.
- **Formulario de revisión.** Admite hasta 500 diferencias, con 3 campos cada una. Por eso lee el cuerpo con su propio límite de campos (1504) y de tamaño (1 MiB), y valida los nombres por patrón. El resto de formularios sigue con los 600 campos por defecto.
- **Orden de los bloqueos.** Primero la fila del conteo y después las existencias en orden de id, como la devolución y la reversión con su documento de origen.

#### Criterios de aceptación

| CA | Estado | Evidencia |
| --- | --- | --- |
| CA-13 | Cumple | Core: el segundo `open` da `CountAlreadyOpenError` con el id del abierto. MySQL: dos aperturas simultáneas abren uno y la otra recibe el abierto; cancelado, se abre otro. API: 409 `COUNT_ALREADY_OPEN` con `countId`. Admin: 409 con el enlace «Ir al conteo abierto #N». |
| CA-14 | Cumple | Core: la captura da la existencia de ahora y la línea guarda la teórica (12.000 con 0.4 bulto = 10.000 kg). Admin: «Existencia de ahora 12 kg» junto a cada artículo y, ya capturado, «Existencia teórica al capturar». |
| CA-15 | Cumple | Core y API: sin motivo, 422 en `lines.N.reason`; motivo de otra lista, rechazado; `otro` sin nota, 422 en `lines.N.note`; nada se escribe hasta que todo es válido. Admin: el error va en el `select` de su línea (`aria-invalid` y mensaje) y lo elegido se conserva. |
| CA-16 | Cumple | Core: teórica 12.000, contado 10.000 y merma posterior de 3.000. Resultado: existencia final 7.000 y el documento Conteo con −2.000 al CPP 20.0000. Un sobrante entra al CPP sin cambiarlo ni el último costo, y un artículo sin CPP queda sin costo. Total 140.0000 (Σ de valores sin signo). `verify` en 0. |
| CA-17 | Cumple | Core: sin movimiento lo no capturado y las diferencias 0; aplicado no se captura ni se cancela (`CountClosedError`) ni se revierte (`CountNotReversibleError`); cancelado, sin movimientos; todo igual cierra sin documento. API: 409 `COUNT_CLOSED` y `COUNT_NOT_REVERSIBLE`. Admin: el detalle aplicado no ofrece capturar, revisar ni cancelar, y capturar responde 409 con el aviso. |
| CA-18 | Cumple | API: las 7 rutas de conteos están en la matriz de Cocina (403 `FORBIDDEN_ROLE`, sin escribir nada). Admin: Cocina y el Editor reciben 403 en las 5 pantallas, y la navegación de Cocina no tiene «Conteos». Ajustes, ya en el PR 1. |
| CA-25 (conteo) | Cumple | MySQL: aplicar un conteo a la vez que una merma del mismo artículo deja 7.000 y un movimiento de −2.000 a 20.0000, en cualquier orden. `verify` en 0. |
| CA-27 | Parcial | SSR sin JavaScript, etiquetas en cada campo, errores asociados a su línea y resumen enlazado, y estados con texto. Falta la revisión con axe a 360 px y con teclado, que queda para el QA (como en los PR 1 y 2). |
| CA-28 | Cumple | Suite completa en verde. `write()` se refactorizó sin cambiar su comportamiento: todas las pruebas del Kardex, de T4 y de MySQL siguen en verde. |
| CA-19 (DEF-001) | Cumple | La ayuda de merma y consumo interno de Cocina no menciona CPP, costo promedio, «sin costo» ni importes; está en la prueba existente de Cocina. |

#### Validaciones ejecutadas

| Comando | Resultado |
| --- | --- |
| `npm run db:migrate:dev -- --name inventario_conteos --create-only`, renombrado y colación a mano; `npm run db:migrate` y `npm run db:generate` | Migración aplicada al MySQL local y cliente generado |
| `npm run build:css` | 0 |
| `npm run typecheck` | 0 errores |
| `npm run lint` | 0 errores y 0 avisos (también `check-private-data`: sin datos privados) |
| `npm test` | api: 58 archivos y 1299 pruebas; landing-pages: 65 archivos y 922 pruebas (incluida `migrations-collation`); inventory-manager: 21 archivos y 323 pruebas. Todo en verde. |

Duración de los archivos tocados (límite: 20 s):
- `prisma-inventory-kardex.test.ts`: 6.1 s;
- `admin-inventory-kardex-api.test.ts`: 1.4 s;
- `inventory-counts.test.ts` (core): 0.3 s;
- los tres archivos del admin juntos: 2.3 s.

**Pruebas permanentes** (funcionales, la más barata de cada comportamiento):
- **core:** `api/tests/unit/inventory-counts.test.ts` (nuevo), 4 casos: CA-13 y CA-14, CA-15, CA-16 con RN-T4-5 y `verify`, y CA-17;
- **MySQL:** 2 casos en `prisma-inventory-kardex.test.ts`: la clave única ante dos aperturas a la vez con relectura tras reiniciar, y CA-25 con un conteo;
- **API:**
  - un caso en `admin-inventory-kardex-api.test.ts`: contrato, 201, 200, 409, 422 y `countId`;
  - las 7 rutas en la matriz de Cocina;
- **admin:** `inventory-manager/tests/integration/inventory-counts.test.ts` (nuevo), 3 casos: el flujo completo, la cancelación con la API ocupada y CA-18.

Pruebas existentes modificadas porque cambió su comportamiento:
- la navegación del gerente incluye «Conteos» (`inventory.test.ts`);
- la ayuda de Cocina sin CPP (DEF-001), en `inventory-kardex-forms.test.ts`.

El doble de la API del admin añade `api-double-counts.ts`.

**Limpieza comprobada:**
- MySQL local: 0 bases `restaurante_test*`.
- Sin procesos de Vitest, servidores ni Chrome.
- `git worktree list`: solo el árbol principal.
- Se borraron los logs temporales del scratchpad y las carpetas `.vitest/` que dejó una medición con `--reporter=json`.

#### Archivos afectados

- Nuevos:
  - `restaurante/packages/core/inventory/count-schema.ts` y `count-repository.ts`;
  - `restaurante/packages/db/src/prisma-count.ts`;
  - `restaurante/packages/db/prisma/migrations/20261203120300_inventario_conteos/migration.sql`;
  - `restaurante/packages/contracts/inventory-counts.ts`;
  - `restaurante/api/src/admin/inventory-count-routes.ts`;
  - `restaurante/inventory-manager/src/controllers/inventory-counts.ts` y `src/views/inventory-counts.ts`;
  - `restaurante/inventory-manager/src/views/pages/inventory-count-form.html`;
  - pruebas: `restaurante/api/tests/unit/inventory-counts.test.ts`, `restaurante/inventory-manager/tests/integration/inventory-counts.test.ts` y `restaurante/inventory-manager/tests/support/api-double-counts.ts`.
- Modificados:
  - core: `errors.ts`, `index.ts`, `inventory-store.ts`, `kardex-repository.ts`, `kardex-schema.ts` y `memory-inventory-store.ts`;
  - db: `schema.prisma` (`prisma format` realineó las columnas de dos modelos) y `src/prisma-inventory-store.ts`;
  - contracts: `index.ts`, `inventory-kardex.ts` y `admin-client.ts`;
  - api: `src/admin/index.ts`, `router.ts`, `inventory-kardex-routes.ts`, `src/server.ts` y `tests/support/admin.ts`;
  - inventory-manager: `app.ts`, `routes.ts`, `controllers/inventory-common.ts`, `views/index.ts`, `views/inventory-documents.ts` y `views/inventory-kardex.ts`;
  - documentación: `docs/arquitectura.md`, `docs/despliegue.md` y `README.md`;
  - pruebas: `admin-inventory-kardex-api.test.ts`, `prisma-inventory-kardex.test.ts`, `inventory.test.ts`, `inventory-kardex-forms.test.ts` y `tests/support/api-double-inventory.ts`.

#### Riesgos o pendientes

- **CA-27:** la revisión con axe a 360 px y con teclado de las pantallas de conteos queda para el QA.
- **Vuelta atrás:** la de `inventario_conteos` no se ejecutó en local. Es aditiva, y la imagen anterior (PR 2) ya rechaza revertir un Conteo. Está documentada en §6.
- **Formulario de revisión grande:** con 500 diferencias y notas largas, el formulario puede acercarse al límite de 1 MiB del admin (la API de aplicar admite 2 MiB de JSON desde la corrección de DEF-003; antes, 256 KiB). Si el formulario pasa de 1 MiB, el admin responde 413 sin escribir nada. Es un caso extremo; si llega a pasar, se aplica el conteo por categorías.
- **Aplicar no tiene `Idempotency-Key`:** el doble envío lo resuelve el estado del conteo (el segundo devuelve lo ya aplicado). Es distinto de los documentos de T3 y T4, que sí la llevan.
- **NotebookLM:** el servidor MCP no estaba disponible en esta sesión, así que no se consultó. Las fuentes fueron el ticket, el código (CodeGraph) y las reglas del proyecto.
- **`.claude/CLAUDE.md` §8 y `.claude/agents/senior-fullstack.md` (aplicado, 2026-12-03, con autorización expresa del usuario).**
  - El usuario respondió directamente a la sesión principal (AskUserQuestion): «Sí, autorizo ese texto exacto». El subagente no aplicó el cambio porque la autorización le llegó reenviada por otro agente; la sesión principal aplicó las 7 sustituciones tal como están abajo, sin tocar nada más ni `.claude/rules/`.
  - Texto aplicado (se conserva como registro):

  **`.claude/CLAUDE.md` §8**

  1. En la viñeta de `api`, sustituir «y el catálogo de inventario: artículos, unidades, variantes y categorías; REQ-F-049)» por:

     > y el inventario: catálogo de artículos, unidades, variantes y categorías (REQ-F-049), recetas y costo teórico (REQ-F-050), proveedores, Kardex y existencias (REQ-F-051), y la operación diaria: lotes de producción, mermas, consumo interno, conteos físicos, y mínimo y punto de reorden con su aviso (REQ-F-052))

  2. En la viñeta de `inventory-manager`, sustituir «y el inventario (sección "Inventario", solo administradores y gerentes; REQ-F-049)» por:

     > y el inventario (sección "Inventario": administradores y gerentes; Cocina/Producción solo ve recetas, existencias, Por reordenar y sus lotes, mermas y consumo interno, sin costos; REQ-F-049 y REQ-F-052)

  3. Sustituir la línea «Roles del admin: administrador, editor (solo los negocios que tiene asignados) y gerente (solo el inventario).» por:

     > Roles del admin: administrador, editor (solo los negocios que tiene asignados), gerente (solo el inventario) y Cocina/Producción (solo la operación diaria del inventario y sin costos: lotes, mermas, consumo interno, existencias, recetas y Por reordenar; sin conteos ni ajustes; REQ-F-052).

  **`.claude/agents/senior-fullstack.md`, sección "Persistencia y API"**

  1. En la viñeta de la API JSON, sustituir «(REQ-F-049 a REQ-F-051: catálogo de artículos y categorías, recetas multinivel con costo teórico, proveedores, Kardex y existencias con costo promedio ponderado)» por:

     > (REQ-F-049 a REQ-F-052: catálogo de artículos y categorías, recetas multinivel con costo teórico, proveedores, Kardex y existencias con costo promedio ponderado, lotes de producción, mermas, consumo interno, conteos físicos y reorden)

     y «con sus rutas en `api/src/admin/inventory-*.ts`» se queda igual (incluye `inventory-count-routes.ts`).

  2. En la viñeta del inventario, sustituir «El inventario (REQ-F-049 a REQ-F-051) se guarda en MySQL en las tablas `inventory_*` (migraciones `*_inventario_catalogo`, `*_inventario_recetas` e `*_inventario_kardex`). El dominio vive en `packages/core/inventory/` (repositorios de artículos, recetas, proveedores y Kardex)» por:

     > El inventario (REQ-F-049 a REQ-F-052) se guarda en MySQL en las tablas `inventory_*` (migraciones `*_inventario_catalogo`, `*_inventario_recetas`, `*_inventario_kardex`, `*_inventario_reorden`, `*_inventario_produccion` e `*_inventario_conteos`). El dominio vive en `packages/core/inventory/` (repositorios de artículos, recetas, proveedores, Kardex, que incluye lotes, mermas y consumo interno, y conteos físicos)

  3. En la viñeta de autenticación del admin, sustituir «y **gerente** (solo el inventario; REQ-F-049)» por:

     > , **gerente** (solo el inventario; REQ-F-049) y **cocina** (Cocina/Producción: solo la operación diaria del inventario, sin costos ni conteos; REQ-F-052)

  4. En la viñeta de la administración bajo `/api/v1/admin`, sustituir «o, en el inventario, rol administrador o gerente» por:

     > o, en el inventario, el permiso de su rol (`packages/core/identity/authorization.ts`: administrador y gerente, todo; Cocina, solo consulta y operación diaria, sin costos)

#### Correcciones de la ronda 1 de QA del PR 3 (T3, 2026-12-03)

Decisiones del usuario: DEF-002, "Corregir en este PR (Recomendado)"; DEF-003, "Corregir en este PR (Recomendado)"; DEF-001, "Dejar como seguimiento (Recomendado)". OBS-1 queda como observación.

**DEF-002 corregido (doble envío de "Abrir conteo").**
- `packages/contracts/admin-client.ts`: `openInventoryCount` acepta 201 (abierto ahora) y 200 (reenvío idempotente con la misma `Idempotency-Key`). El admin ya trataba el resultado correcto como éxito, así que el reenvío lleva a la captura del mismo conteo (303 a `…/captura?ok=created`), sin 503.
- El doble de la API del admin (`inventory-manager/tests/support/api-double-counts.ts`) responde 200 con el mismo conteo a la misma clave, como la API.
- Prueba: en `inventory-manager/tests/integration/inventory-counts.test.ts`, el mismo formulario enviado dos veces da 303 al mismo conteo y no crea otro. Un formulario nuevo (otra clave) sigue dando 409 con el enlace al abierto (CA-13).

**DEF-003 corregido (límites del cuerpo de aplicar).**
- `api/src/admin/inventory-count-routes.ts`: nuevo `COUNT_APPLY_BODY_LIMIT` = 2 MiB, solo para aplicar. Abrir, capturar y cancelar siguen con `COUNT_BODY_LIMIT` = 256 KiB (el admin manda como mucho 4 KiB y 32 KiB).
  - Por qué 2 MiB: el admin acepta hasta 1 MiB de formulario y lo reenvía como JSON. Cada byte del formulario da como mucho 2 bytes de JSON: el peor caso es un carácter de control, que ocupa `%01` (3 bytes) en el formulario y `\u0001` (6) en JSON. Los acentos ocupan menos en JSON (2 bytes frente a 6), y los nombres de campo, también.
  - Así, un formulario que el admin acepta nunca lo rechaza la API.
- `inventory-manager/src/controllers/inventory-counts.ts` (aplicar): si la API respondiera 413, el admin vuelve a pintar la revisión con lo escrito y un aviso: "La revisión es demasiado grande para enviarla. No se aplicó nada. Acorta las notas y vuelve a aplicar." Responde 413, nunca 503. Es una defensa: con los límites alineados no debería ocurrir. El log solo lleva `inventory_count_rejected` con el código.
- Capturar no cambia: su formulario (32 KiB) da como mucho 64 KiB de JSON, muy por debajo de 256 KiB.
- Pruebas:
  - API (`admin-inventory-kardex-api.test.ts`): aplicar con 500 líneas y notas de 400 caracteres con acento (unos 420 KB de JSON, el caso de N-9 que antes daba 413) se valida: 422, sin aplicar.
  - Admin (`inventory-counts.test.ts`): con un 413 de la API, la revisión responde 413 con el motivo y la nota escritos y el aviso, y el conteo sigue abierto.
- Frase inexacta corregida en "Riesgos o pendientes" del PR 3: decía "límite de 1 MiB del admin y de la API". `docs/` y `README.md` no la repetían (comprobado con grep).

**Criterios de aceptación.** CA-13 y CA-15 siguen en PASS, ahora también con el doble envío y con cuerpos grandes (R-Q1). El resto, sin cambios.

**Validaciones ejecutadas.** Ver la línea del historial de esta fase (typecheck, lint y `npm test`).

**Archivos afectados.**
- `restaurante/packages/contracts/admin-client.ts`
- `restaurante/api/src/admin/inventory-count-routes.ts`
- `restaurante/api/tests/integration/admin-inventory-kardex-api.test.ts`
- `restaurante/inventory-manager/src/controllers/inventory-counts.ts`
- `restaurante/inventory-manager/tests/support/api-double-counts.ts`
- `restaurante/inventory-manager/tests/integration/inventory-counts.test.ts`

**Qué debe repetir QA en la ronda 2.**
- DEF-002: enviar dos veces el mismo formulario "Abrir conteo" (mismo `requestId`). Debe llevar a la captura del mismo conteo, sin 503 y con un solo conteo creado. Con un formulario nuevo, 409 con el enlace al abierto.
- DEF-003: repetir N-9:
  - la API con unos 420 KB de JSON (notas con acentos) ya no da 413;
  - el admin con el formulario de 604 241 bytes llega a la API y aplica o valida, sin 503 y sin perder lo escrito;
  - más de 1 MiB o más de 1504 campos en el admin sigue dando 413 sin llamar a la API.
- Regresión acotada al diff: el flujo de conteos (abrir, capturar, revisar, aplicar y cancelar), axe en la revisión con el aviso del 413, y las pruebas de api e inventory-manager.

## QA Action Plan — PR 1

Plan de senior-qa (Q1, 2026-12-02). No se ha ejecutado ninguna prueba.

### Objetivo

Comprobar con evidencia que el PR 1 (reorden y rol Cocina) cumple los CA que le tocan: CA-10, 11, 12, 18 (ajustes), 19 (Existencias, Recetas y Por reordenar), 20, 21, 22, 26, 27 y 28. También hay que comprobar cuatro cosas más:

- las migraciones se aplican sin pérdida sobre una base con datos de T3;
- se puede volver a la versión anterior (`api` de `main`) y avanzar de nuevo con el procedimiento de `despliegue.md` §6;
- `inventory:verify` termina en 0;
- no hay regresión en T1 a T3, las landings, el bot ni el resto del admin.

### Requisito bajo prueba

Requisitos RF-T4-5, RF-T4-6, RF-T4-8 y RF-T4-9, y reglas RN-T4-6 y RN-T4-8 (filas aplicables al PR 1). El alcance lo ajustan las dos decisiones aprobadas con la implementación:

- **Documentos para Cocina.** Pasan al PR 2. En el PR 1, Cocina recibe 403 en `GET documentos`, `GET documentos/:id` y `GET kardex/opciones`, aunque el plan técnico (DT-T4-2) las abre en el PR 2.
- **Rutas de la lista.** En el admin es `/inventario/por-reordenar`, y en la API, `/api/v1/admin/inventario/reorden`.

Fuera del PR 1 (no se prueban aquí): CA-1 a 9, 13 a 17, 23 a 25, CA-18 en conteos, CA-19 en documentos y en el aviso de costo incompleto.

### Criterios de aceptación

| CA | Pruebas |
| --- | --- |
| CA-10 | F-1, F-2, F-3, N-1, N-2, A-3 |
| CA-11 | F-4, F-5, F-6, N-5 |
| CA-12 | F-7 |
| CA-18 (ajustes) | P-1, P-3 |
| CA-19 (Existencias, Recetas, Por reordenar) | P-2, P-4 |
| CA-20 | P-1, P-3 |
| CA-21 | F-8, P-5 |
| CA-22 | F-9 |
| CA-26 | F-10, P-1 |
| CA-27 | A-1 a A-5 |
| CA-28 | T-1, R-1 a R-6, M-1 a M-4, V-1 a V-6 |

### Riesgos identificados

- **R-Q1. Un costo para Cocina se cuela por una lectura nueva.** Por ejemplo, en `reorden`, en filtros de existencias como `estado=sin_costo` o `categoria`, en `recetas?…` o en la receta de un artículo con ingredientes inactivos o sin costo. Los esquemas son estrictos, pero solo cubren las rutas que los usan.
- **R-Q2. Una ruta de la API o del admin queda abierta a Cocina por error.** Pasa si usa `readSession` en lugar de `inventorySession`, o si llama a `access.inventory` con un permiso más amplio del debido.
- **R-Q3. La `api` de `main` y los datos nuevos.**
  - Si actualiza un artículo, puede borrar `min_quantity` y `reorder_point`.
  - Puede fallar con algo más que la lectura de un usuario `cocina`, la única falla que documenta §6.
- **R-Q4. La migración del ENUM sobre datos reales.** Hay que comprobar que no altere los roles guardados ni la colación, y que `ALGORITHM=INSTANT` funcione en MySQL 8.4 sobre una tabla con filas.
- **R-Q5. El aviso de la cabecera.**
  - Solo se pinta en los GET. Al volver a mostrar un formulario tras 422, 409 o 503 no aparece, y CA-11 dice "cualquier pantalla del inventario" (ver la pregunta 4).
  - Añade una lectura completa de las existencias en cada GET.
- **R-Q6. La lista Por reordenar.** Con más de 50 artículos, el orden debe seguir correcto entre páginas. Los artículos inactivos y los de un tipo que deja de llevar existencias no están definidos por el requisito.
- **R-Q7. La sesión de Cocina tras un cambio de rol.** Debe invalidarse, y también al degradarla con el SQL de §6.

### Pruebas funcionales

Se ejecutan contra la `api` y el `inventory-manager` de la rama, sobre la base de QA `restaurante_test_qa052_main`: la copia con datos de T3 ya migrada, de M-2.

- **F-1. Estados de CA-10.** Un artículo con mínimo 5.000 y punto de reorden 10.000 se lleva a 12, 10, 7, 5, 0 y −1 con ajustes de T3. En cada paso se revisan el estado en la API (`existencias` y `reorden`), en la pantalla de Existencias y en el aviso. Esperado: ninguno, Por reordenar, Por reordenar, Crítico, Crítico y Crítico.
- **F-2. Sin umbrales en negativo.** Un artículo sin umbrales con −0.500 está en Crítico.
- **F-3. Umbrales sueltos.** Solo mínimo; solo punto de reorden; los dos iguales (5 y 5, con existencia 5: Crítico); y mínimo 0 con existencia 0 (Crítico, caso límite del ticket).
- **F-4. Aviso y lista de CA-11.** Con 2 artículos en Crítico y 3 en Por reordenar, de déficits distintos, se revisa:
  - el texto del aviso con los dos números;
  - el enlace a `/inventario/por-reordenar`;
  - el orden de la lista: los Críticos y después los Por reordenar, cada grupo por déficit de mayor a menor, comparado con el cálculo a mano;
  - el déficit sin punto de reorden (mínimo − existencia).
- **F-5. El aviso en todas las pantallas del inventario.** Con el administrador, el gerente y Cocina, en cada GET de su navegación: artículos, ficha, edición, categorías, recetas, receta del artículo, versión, existencias, Por reordenar, documentos, detalle, formularios nuevos, proveedores y el 404 del inventario. También se comprueba que no salga fuera del inventario (productos, página, usuarios, cuenta).
- **F-6. Sin artículos en esos estados no hay aviso.** Con un solo grupo en 0 se revisa cómo se muestra (por ejemplo, "2 en Crítico" sin la otra cifra, o con "0 por reordenar").
- **F-7. CA-12.** Un artículo Por reordenar recibe una compra de T3 que lo deja por encima del punto de reorden. En la siguiente consulta ya no está en el aviso, en la lista ni en el filtro. Al revertir la compra, vuelve.
- **F-8. CA-21.** El administrador crea un usuario Cocina/Producción desde Usuarios:
  - el formulario muestra "No aplica" en negocios;
  - la API rechaza un alta de Cocina con negocios (o los ignora), y se registra qué hace;
  - al iniciar sesión, el usuario llega a Existencias (`/` y `/inventario` también lo llevan ahí);
  - el editor y el gerente no pueden crear usuarios (403 en la API y en el admin).
- **F-9. CA-22.** Una receta con costo total 100.00 y rendimiento 3.000 kg muestra 33.3333/kg en la lista de recetas, en la receta del artículo y en el detalle de la versión. El costo unitario de cada ingrediente sale con 4 decimales y los totales con 2. Se repite con un costo que redondea en el cuarto decimal (mitad hacia arriba).
- **F-10. CA-26.** El gerente y el administrador ponen, cambian y quitan los umbrales desde "Editar". Cada cambio queda en el historial de la ficha con el usuario y con el valor anterior y el nuevo. La ficha muestra los valores.

### Pruebas negativas y casos límite

- **N-1. Validación de los umbrales (API y formulario).**
  - Casos: un negativo, más de 3 decimales, texto, coma decimal, un número muy grande (fuera de DECIMAL(13,3)), y punto de reorden 4.000 con mínimo 5.000 (CA-10).
  - Esperado: 422 con el error junto a su campo (`aria-invalid` y `aria-describedby`), lo escrito se conserva y no se guarda nada (historial sin cambios).
- **N-2. Umbrales en artículos sin existencias.** En un padre, un Compuesto y un no inventariable:
  - la API los rechaza;
  - el formulario no muestra los campos.
  
  Si un artículo deja de llevar existencias (pasa a no inventariable), sus umbrales se quitan, queda en el historial y sale de la lista.
- **N-3. Cuerpos cerrados.** `PUT articulos/:id` con campos desconocidos sigue dando 422, y `minQuantity: null` quita el umbral.
- **N-4. Filtros de Existencias.** `estado` con valores desconocidos, y `critico` y `por_reordenar` combinados con búsqueda y categoría. Para Cocina, además, `estado=sin_costo` y `categoria`: se registra la respuesta, que no debe filtrar costos.
- **N-5. Paginación de la lista.** Con 55 artículos en estado:
  - la página 2 sigue el orden sin repetir ni saltar artículos;
  - una página fuera de rango y una página inválida (`?pagina=0`, `abc`) se manejan sin un 500;
  - el resumen cuenta todos los artículos, no solo los de la página.
- **N-6. Artículos inactivos** con existencia negativa o bajo el umbral: se registra si entran en la lista y en el aviso. El requisito no lo define, así que es una observación y no un defecto salvo decisión del usuario.
- **N-7. La API del resumen caída.** La página sale sin aviso y sin un 500. Se prueba en el admin con la `api` detenida a mitad de la sesión, o con el doble ya cubierto en las pruebas. Se registra cuál de las dos se usó.
- **N-8. Cambio de rol con la sesión abierta.** El administrador cambia el rol de un usuario Cocina a gerente (y viceversa) con su sesión abierta. Esperado: la siguiente petición vuelve al acceso (`sessionVersion`).
- **N-9. Usuario Cocina desactivado.** No puede entrar, igual que con los demás roles.

### Matriz de permisos de Cocina (P)

- **P-1. API.** Una sonda recorre las rutas de `api/src/admin/router.ts` con la sesión de Cocina, con el token CSRF válido en las escrituras.
  - **Esperado 200:** `GET existencias` (con y sin filtros), `GET reorden`, `GET reorden/resumen`, `GET recetas`, `GET articulos/:id/recetas` y `GET recetas/versiones/:id`.
  - **Esperado 403 `FORBIDDEN_ROLE` (cuerpo de error común, sin datos):**
    - el resto del inventario: los 7 de artículos (incluidos `conversion` y `PUT`, CA-26), `usado-en`, `kardex` del artículo, `recetas/ingredientes`, guardar y cerrar receta, los 6 de proveedores, `kardex/opciones`, `documentos` (lista y detalle), saldo inicial, compras, ajustes (CA-18), devoluciones, la vista previa de la reversión, la reversión y las 5 rutas de categorías;
    - usuarios, bot, cotizador, página y productos de los dos negocios.
  - **Orden de los controles:** sin sesión, 401; con sesión de Cocina, 403 `FORBIDDEN_ROLE` antes que el CSRF en una escritura sin token. El orden se comprueba en una muestra de 5 rutas.
  - **Ningún efecto:** después de la sonda, los `CHECKSUM TABLE` de las tablas del inventario, `user` y `product` no cambian.
- **P-2. JSON sin costos (CA-19).** Las respuestas 200 de P-1 se recorren en profundidad buscando claves de costo, CPP, valor, importe o precio (`cost`, `avg`, `cpp`, `value`, `total`, `price`, `amount`, `missing`). También se buscan cifras con 4 decimales en lugares de costo.
  - Esperado: ninguna, y `costsVisible: false` en existencias y recetas.
  - Con un administrador las mismas rutas sí traen los costos (control positivo).
  - Se prueba además una receta con ingredientes sin costo e inactivos.
- **P-3. Admin por URL directa (CA-20 y CA-18).**
  - **GET con la sesión de Cocina:** `/inventario/articulos`, `/articulos/nuevo`, `/articulos/:id`, `/editar`, `/desactivar`, `/receta/nueva`, `/receta/cerrar`, `/inventario/categorias` y `/categorias/:id/editar`; `/inventario/documentos`, `/documentos/nuevo/{saldo-inicial,compra,ajuste}`, `/documentos/:id`, `/revertir` y `/devolver`; `/inventario/proveedores`, `/nuevo` y `/:id/editar`; `/usuarios`, `/usuarios/nuevo`, `/bot`, `/molotes/productos`, `/birria/productos`, `/birria/pagina` y `/birria/cotizador`.
  - **POST con el CSRF válido** a cada escritura del inventario y del resto del admin.
  - **Esperado:** 403 o la página de acceso denegado, sin datos ni costos en el HTML, y sin efecto en la base (checksums).
- **P-4. Pantallas de Cocina sin costos.** En Existencias, Por reordenar, Recetas, la receta del artículo y la versión, se busca en el HTML `$`, "CPP", "Costo", "Valor", "Importe" y "Total", y cifras con formato de dinero. Esperado: nada. Tampoco hay enlaces a la ficha ni acciones de edición.
- **P-5. Cocina y la cuenta propia.** Se comprueba qué ocurre en `/cuenta` y `POST cuenta/contrasena` (ver la pregunta 5).
- **P-6. Regresión de los otros roles.**
  - El editor sigue sin inventario (403), con sus negocios.
  - El gerente ve "Por reordenar" y edita los umbrales.
  - El administrador conserva todo.

### Migraciones (M)

Bases propias `restaurante_test_qa052_*` en el MySQL 8.4 local, creadas con `TEST_ADMIN_DATABASE_URL`.

- **Código de `main` (`ed2ff79`).** Se exporta con `git archive` a `scratchpad/q052/main`, sin worktrees y sin tocar el checkout. Recibe una copia de `node_modules` (`cp -a`) y su propio `npm run db:generate`, para que el cliente de Prisma sea el de `main`.
- **Código de la rama.** El del checkout.

Pruebas:

- **M-1. Desde cero.** `migrate deploy` de la rama sobre una base vacía. Esperado:
  - `migrate status` al día;
  - en `information_schema`: `user.role` = `enum('admin','editor','gerente','cocina')` con la colación `utf8mb4_es_0900_as_cs`, y `min_quantity` y `reorder_point` en `decimal(13,3)` y NULL;
  - la prueba de colación de migraciones de la suite en verde.
- **M-2. Copia con datos de T3.**
  - Se crea una base con el `migrate deploy` de `main`.
  - Se carga con el código de `main`:
    - `inventory:seed-dev`;
    - usuarios administrador, editor con negocios y gerente;
    - por la `api` de `main`: saldo inicial, compras con varios costos, un ajuste, una devolución, una reversión, recetas con versiones y un artículo con existencia negativa.
  - Se guardan los conteos de filas, `CHECKSUM TABLE` de todas las tablas y un volcado ordenado de `user` e `inventory_item`.
  - Se aplica el `migrate deploy` de la rama. Esperado:
    - las 2 migraciones se aplican sin error (también `ALGORITHM=INSTANT` con filas);
    - todas las tablas, salvo `user` e `inventory_item`, quedan con el mismo checksum;
    - `user` tiene los mismos datos y roles (volcado idéntico);
    - `inventory_item` conserva sus columnas anteriores, con las 2 nuevas en NULL;
    - `_prisma_migrations` crece en 2.
- **M-3. `inventory:verify`.** Con el código de la rama y con el de `main` sobre la copia migrada, y otra vez al final de V-6 (tras los umbrales, el rol y las operaciones de T3). Esperado: código 0 las tres veces. Como control, una alteración en una copia devuelve 1.
- **M-4. Permisos del migrador (opcional; pregunta 3).** Se repite M-1 y M-2 con un usuario temporal que tenga exactamente los permisos del migrador de `docker/mysql/initdb/`. El usuario se borra al terminar.

### Vuelta atrás y procedimiento de §6 (V)

Sobre la copia de M-2 migrada, con la `api` y el `inventory-manager` de `main` (copia de `scratchpad`) y de la rama, cada uno con su propio env exportado y sus puertos (3101 a 3106). `api/.env` existe y lo carga `--env-file-if-exists`, así que en cada arranque se comprueba con conteos que la base usada es la de QA.

- **V-1. `api` de `main` sin `DATABASE_ALLOW_NEWER_SCHEMA`.** Esperado: termina con `DATABASE_NEWER_THAN_CODE` y código distinto de 0.
- **V-2. `api` de `main` con `DATABASE_ALLOW_NEWER_SCHEMA=true`, todavía sin usuarios Cocina.** Esperado:
  - arranca;
  - el catálogo, la ficha, las recetas, las existencias, los documentos y el Kardex responden igual;
  - editar con `main` un artículo que tiene umbrales los conserva (R-Q3: se comprueba en la base);
  - un alta y una compra con `main` funcionan;
  - `inventory:verify` da 0;
  - el `inventory-manager` de `main` contra esa `api` funciona.
- **V-3. Con un usuario Cocina creado por la rama.** Se registra qué hace la `api` de `main`:
  - al iniciar sesión ese usuario;
  - con una sesión suya creada antes;
  - al listar usuarios como administrador;
  - en el resto de las rutas.

  Esperado según §6: 503 al leer a ese usuario. Cualquier otra rotura se registra.
- **V-4. §6 en el sentido de vuelta, tal como está escrito.**
  - Se ejecuta el SQL literal de los pasos 1 y 2 contra la copia, adaptando solo el envoltorio `docker compose` al MySQL local (se anota la adaptación).
  - Esperado:
    - el paso 1 lista a los usuarios Cocina;
    - el paso 2 deja `cocina_restantes = 0`, el usuario como editor sin negocios y `session_version` + 1;
    - los demás usuarios no cambian.
  - Con la `api` de `main` (paso 3): se listan los usuarios (200), el antiguo Cocina inicia sesión y no tiene acceso a nada, y su sesión anterior ya no vale.
- **V-5. §6 en el sentido de vuelta adelante (paso 4).**
  - Se arranca de nuevo la `api` de la rama sin la variable.
  - El administrador devuelve el rol Cocina/Producción desde Usuarios del admin.
  - Esperado: el usuario llega a Existencias, y los umbrales y los estados siguen como estaban.
- **V-6. Imagen.** Se prueba con el código fuente de `main` (A, recomendada) y, si se autoriza, con la imagen `docker build --target api` de `main` y de la rama construida en local (B; pregunta 2).

### Pruebas responsive

Se revisan a 360 × 800, 768 × 1024 y 1280 × 900: Por reordenar (con filas, vacía y en la página 2), Existencias (gestor y Cocina, con filtro), ficha y edición con umbrales (también con errores), lista de recetas, receta del artículo y versión (gestor y Cocina), Usuarios con la opción Cocina, y el aviso en la cabecera.

En cada una: `scrollWidth` ≤ `clientWidth` (sin desbordamiento horizontal), textos sin cortes y áreas táctiles de al menos 44 px en el aviso, los filtros y la paginación.

### Pruebas de accesibilidad (CA-27)

- **A-1. axe-core** en una versión fija, ejecutado por CDP (`Runtime.evaluate`) en un Chrome sin interfaz, a 360 y 1280 px, en todas las pantallas de la sección anterior y en los estados de error (pregunta 1). Esperado: 0 violaciones.
- **A-2. Teclado.**
  - Orden de tabulación lógico: el aviso es alcanzable y tiene el foco visible, los filtros, la paginación, los campos de los umbrales y el selector de rol.
  - Sin trampas de foco.
  - Se toman `activeElement` y el estilo del foco.
- **A-3. Sin JavaScript.** Con `Emulation.setScriptExecutionDisabled` funcionan:
  - el filtro de Existencias;
  - la paginación de la lista;
  - guardar los umbrales con un error y corregirlos;
  - el alta de Cocina.
- **A-4. Semántica.**
  - Un solo `h1`.
  - Una tabla con `caption` o encabezado y `th` con `scope`.
  - El estado se muestra con texto, no solo con color (CA-10).
  - El aviso es un enlace con un texto que lo explica.
  - El icono "⚠" lleva `aria-hidden`.
  - `aria-current` en la navegación.
- **A-5. Errores asociados.** `aria-invalid` y `aria-describedby` apuntan a un `id` existente en cada error de umbral.

### Pruebas UX/UI

`_stich_source_/` no tiene diseños del admin. La referencia es el sistema visual vigente del admin (parciales y tokens):

- el aviso y la lista usan los parciales y las clases existentes (`notice`, `business-nav`, tablas de Existencias);
- no hay colores ni espaciados nuevos fuera del `@theme`;
- el contraste del aviso (`border-l-error` sobre `surface-high`) lo revisa axe y se mide a mano;
- capturas a 360 y 1280 px con Claude in Chrome.

### Pruebas de rendimiento

Solo informativas, sin umbral bloqueante (`rendimiento.md`):

- tiempo de `GET reorden/resumen` y de `/inventario/existencias`, con y sin el aviso, sobre la copia de T3 y sobre una base con 500 artículos (mediana de 20 peticiones);
- número de llamadas a la API por GET del inventario (antes y después);
- errores en la consola.

### Pruebas de regresión

- **T-1. Calidad del código.** Desde `restaurante/`: `npm run build:css`, `npm run typecheck`, `npm run lint` (0 errores y 0 avisos) y `npm test` (las tres apps completas). Se anotan los conteos y la duración de cada archivo nuevo o ampliado (ninguno de más de 20 s, por `testing.md`).
- **T-2. Pruebas permanentes frente a `testing.md`.** Se revisan las nuevas y las ampliadas:
  - que sean funcionales y no estén duplicadas;
  - que ninguna sea de arquitectura;
  - que usen `listenLocal` y no `callback()`;
  - que no lleven el sufijo `qa-req-f-*`.
- **R-1. T1 a T3 en el navegador** con el administrador, sobre la copia migrada:
  - alta y edición de cada tipo de artículo (los campos de umbral solo en los tipos con existencias);
  - categorías;
  - el editor de recetas (guardar y cerrar);
  - proveedor;
  - saldo inicial, compra, ajuste, devolución y reversión;
  - el Kardex de la ficha.
- **R-2. Resto del admin:** productos de los dos negocios, página, usuarios (editor y gerente), cuenta, bot y cotizador.
- **R-3. Landings.** `/`, `/molotes` y `/birria` en 200 con el contenido de la `api`, y las suites de `landing-pages` en verde.
- **R-4. Bot:** la suite de `api` en verde, sin cambios en la ruta del webhook.
- **R-5. Diff.** Se revisan los archivos tocados fuera de lo esperado (`master-import.ts`, `user-repository.ts` y `views/users.ts`) y los consumidores según el blast radius de CodeGraph.
- **R-6. Documentación.** `despliegue.md` §6, `arquitectura.md` y `README.md` se contrastan con el comportamiento observado. El procedimiento de §6 se ejecuta tal como está escrito, en V-4 y V-5.

### Pruebas automatizadas

- **Existentes:** toda la suite (T-1).
- **Sondas temporales** (pregunta 1):
  - la matriz P-1 y P-2;
  - los checksums;
  - el recorrido de pantallas con CDP y axe.

  Se escriben en `scratchpad/q052/`, se ejecutan importando los paquetes del checkout o de la copia de `main`, y se borran al terminar. No se añade ninguna prueba al repositorio. Si una sonda encuentra un defecto sin cobertura, se propone la prueba más barata en el QA Report.

### Pruebas en navegador

Claude in Chrome, en una pestaña nueva que se cierra al terminar, para:

- lo visual a 360, 768 y 1280 px;
- el teclado;
- las capturas.

Chrome sin interfaz con CDP, para axe y sin JavaScript. Si la extensión no responde tras 2 o 3 intentos, la revisión visual queda pendiente de revisión manual (CA-27 no depende solo de ella).

### Evidencia requerida

- Salidas y códigos de salida de `build:css`, `typecheck`, `lint` y `test`.
- Tabla de la matriz P-1, con el estado y el código de error de cada ruta, y el resultado de P-2 (claves encontradas: 0).
- Conteos, checksums y volcados de M-2, antes y después.
- Columnas de `information_schema` (M-1).
- Salida de `inventory:verify` en M-3.
- Logs de arranque de V-1 a V-5.
- Salida del SQL de §6.
- HTML relevante y capturas por pantalla y ancho.
- `scrollWidth`, `activeElement` y el resultado de axe por pantalla y ancho.
- Comprobación final de la limpieza.

### Criterios de aprobación

- CA-10, 11, 12, 18 (ajustes), 19 (las tres pantallas), 20, 21, 22, 26, 27 y 28 en PASS con evidencia.
- P-1 sin ninguna ruta abierta de más y P-2 sin campos de costo.
- M-1 y M-2 sin pérdida de datos, y M-3 en 0.
- V-1 a V-5 según §6, o con sus diferencias documentadas y aceptadas.
- `build:css`, `typecheck`, `lint` y `test` en verde.
- Ningún defecto BLOCKER ni CRITICAL, y los MAJOR decididos por el usuario.
- Limpieza comprobada:
  - las bases `restaurante_test_qa052_*` borradas, tras confirmar el prefijo (`SHOW DATABASES LIKE 'restaurante\_test%'`);
  - sin procesos ni puertos ocupados (3101 a 3106, Chrome sin interfaz);
  - `git worktree list` solo con el checkout;
  - `scratchpad/q052` borrado, con la copia de `main`, las sondas, axe y los volcados;
  - las imágenes de Docker de V-6 borradas;
  - el usuario temporal de M-4 borrado;
  - la pestaña cerrada.

### Decisiones que se piden con la aprobación del plan

1. **Sondas y axe-core.** Se piden dos autorizaciones:
   - escribir y ejecutar las sondas en `scratchpad/q052/`, fuera del repositorio, y borrarlas al terminar;
   - descargar `axe-core` 4.10.2 con `npm pack` al scratchpad (sin tocar ningún `package.json`) y ejecutarlo por CDP, como en REQ-F-051.

   Sin esa autorización, axe se ejecutaría sobre jsdom (sin reglas de color ni de viewport) y CA-27 quedaría parcial.
2. **Imagen anterior (V-6).** Hay dos opciones:
   - **A (recomendada):** solo el código fuente de `main` desde una copia con `git archive`.
   - **A + B:** además, construir en local las imágenes `api` de `main` y de la rama (unos minutos cada una) y borrarlas al terminar.
3. **M-4.** ¿Se autoriza crear y borrar un usuario MySQL temporal con los permisos del migrador, limitado a una base `restaurante_test_qa052_*`? Si no, M-4 queda como revisión estática de los permisos.
4. **El aviso tras un error de formulario (R-Q5).** CA-11 dice "cualquier pantalla del inventario". La implementación no muestra el aviso al volver a pintar un formulario tras un 422, 409 o 503 ("por diseño"). ¿Se acepta?
   - **Recomendado:** sí. Es la misma pantalla tras un envío fallido y el aviso vuelve en el siguiente GET.
   - Si no se acepta, QA lo clasifica como defecto de CA-11.
5. **Cuenta propia de Cocina (P-5).** RN-T4-8 no la menciona. ¿Puede Cocina cambiar su propia contraseña en `/cuenta`, como el resto de los roles?
   - **Recomendado:** sí, porque la cuenta propia es de todos los usuarios (REQ-F-040).
   - QA registrará lo que hace la implementación y solo lo marcará como defecto si contradice la respuesta.

NotebookLM: en esta sesión no hay herramientas MCP de `notebooklm` y no se consultó. El plan se basa en el ticket, el diff y CodeGraph.

**Aprobación (2026-12-02), citas textuales del usuario:**

- **Plan:** "Apruebo el plan de QA".
- **Pregunta 1:** "Sí, autorizo (Recomendado)".
- **Pregunta 2:** "A: solo código de main (Recomendado)".
- **Pregunta 3:** "Sí, autorizo".
- **Pregunta 4:** "Sí, se acepta (Recomendado)". No es defecto de CA-11.
- **Pregunta 5:** "Sí, puede (Recomendado)".

## QA Report — PR 1

### Ronda

1 (2026-12-02), sobre el checkout con los cambios sin commit de `feature/REQ-F-052-operacion-diaria-inventario` (base `ed2ff79`).

**Entorno:**

- MySQL 8.4.11 local, con bases propias `restaurante_test_qa052_*`.
- La rama: `api` y `inventory-manager` arrancados con `node src/server.ts` y un entorno explícito (`env -i`, sin los `.env` locales).
- `main`: copia de `ed2ff79` hecha con `git archive` en el scratchpad, con su propio `node_modules` y su propio cliente de Prisma (sin worktrees).
- Sondas en el scratchpad y axe-core 4.10.2 (`npm pack`, sha256 `9ea2d2d6…`, el mismo que en REQ-F-051) ejecutado por CDP en un Chrome sin interfaz.

### Pruebas ejecutadas

| ID | Acción | Resultado |
| --- | --- | --- |
| T-1 | Desde `restaurante/`: `npm run build:css`, `typecheck`, `lint` y `test` | Los cuatro con código 0. `lint` sin errores ni avisos. `test`: api, 57 archivos y 1286 pruebas; landing-pages, 65 y 918; inventory-manager, 20 y 317. Los 6 archivos tocados tardan entre 1.3 y 4.8 s (por debajo de 20 s). PASS |
| T-2 | Revisión de las pruebas nuevas y ampliadas | 9 casos `it` nuevos, todos funcionales, con nombre de dominio y sin el sufijo `qa-req-f-*`. Usan `listenLocal` (ningún `callback()`). Hay una prueba existente ampliada (factores y umbrales en MySQL). PASS |
| M-1 | `migrate deploy` de la rama sobre una base vacía, con el usuario temporal con los permisos del migrador (M-4) | Todas las migraciones aplicadas y `migrate status` al día. `user.role` = `enum('admin','editor','gerente','cocina')` con `utf8mb4_es_0900_as_cs`. `min_quantity` y `reorder_point` en `decimal(13,3)` NULL. PASS |
| M-2 | Copia con datos de T3 (ver la nota bajo la tabla). Se guardaron `CHECKSUM TABLE … EXTENDED` de las 27 tablas y volcados de `user` e `inventory_item`. Después, `migrate deploy` de la rama con el usuario migrador | Las 2 migraciones se aplicaron sin error (INSTANT con filas). 26 de 27 checksums idénticos; también el de `user`. Solo cambia `inventory_item`, por las columnas nuevas: el volcado de sus columnas anteriores es idéntico y las 22 filas tienen los umbrales en NULL. `_prisma_migrations` pasa de 7 a 9. PASS |
| M-3 | `inventory:verify` | La rama da 0 tres veces: tras la migración (20 artículos, 13 movimientos, 10 documentos), al final sobre la copia (26, 24 y 20) y sobre la base de 497 artículos. Control: una existencia alterada en una copia da 1 (`existencia_distinta`). Con el código de `main` sobre la base migrada, 2 (`DATABASE_NEWER_THAN_CODE`; OBS-1). PASS |
| M-4 | Usuario temporal `qa052_migrator` con los permisos del migrador de producción (`SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES`), limitado a 2 bases `restaurante_test_qa052_*` | Aplicó M-1 y M-2. Se borró al terminar: `mysql.user` queda en 0. PASS |
| V-1 | `api` de `main` sin `DATABASE_ALLOW_NEWER_SCHEMA` | `database_init_failed` con `DATABASE_NEWER_THAN_CODE` (migración `20261203120000_rol_cocina`) y código 1. PASS |
| V-2 | `api` de `main` con `DATABASE_ALLOW_NEWER_SCHEMA=true`, sin usuarios Cocina | Arranca (`database_newer_than_code_allowed` con las 2 migraciones). Responden 200 las 8 lecturas de la API (artículos, ficha, recetas, existencias, documentos, detalle, Kardex y usuarios) y las 10 pantallas del `inventory-manager` de `main`. Editar con `main` el artículo 1, que tiene umbrales, **los conserva** (5.000 y 10.000 en la base; R-Q3 descartado). El alta y la compra con `main` dan 201, y después `verify` da 0. PASS |
| V-3 | Usuarios Cocina creados con la rama, con la `api` de `main` | El login de Cocina da 503, `GET usuarios` y `GET usuarios/5` dan 503, y la sesión previa de Cocina da 401. El resto responde (artículos, existencias, documentos y productos en 200; el editor y el gerente entran). Coincide con §6 ("503 al leer a uno de esos usuarios"). PASS |
| V-4 | §6, pasos 1 a 3, con el SQL literal (solo se cambió el envoltorio `docker compose … exec mysql` por el `docker exec` del MySQL local, con root) | Paso 1: lista `cora_biz` y `cora`. Paso 2: `cocina_restantes = 0`; los dos pasan a editor sin negocios con `session_version` 1, y los demás usuarios no cambian. Paso 3 (`api` de `main`): `GET usuarios` da 200 y el antiguo Cocina entra como editor sin acceso a nada (403 `FORBIDDEN_ROLE` en el inventario y los usuarios, 403 `FORBIDDEN_BUSINESS` en los productos, "Sin permiso" en el admin). Su sesión anterior da 401. PASS |
| V-5 | §6, paso 4: la `api` de la rama sin la variable | Arranca. El administrador devuelve "Cocina/Producción" desde Usuarios del admin (303 `ok=updated`). `cora` entra y llega a `/inventario/existencias`. Los umbrales siguen guardados. PASS |
| V-6 | Imagen anterior | Opción A aprobada: solo el código fuente de `main` (V-1 a V-5). No se construyó ninguna imagen. PASS |
| F-1 | CA-10: un artículo con mínimo 5 y punto de reorden 10, llevado a 12, 10, 7, 5, 0 y −1 con ajustes | En la API (`existencias` y `reorden`) y en la fila de Existencias: ninguno, Por reordenar, Por reordenar, Crítico, Crítico y Crítico. Los estados se muestran con texto ("• Por reordenar", "⚠ Crítico"; en −1, "⚠ Negativo ⚠ Crítico"). PASS |
| F-2/F-3 | Sin umbrales en −0.500; umbrales sueltos | Sin umbrales y −0.500: Crítico. Mínimo 0 con −0.5: Crítico. Mínimo y punto de reorden iguales (5/5) con 4: Crítico. Solo punto de reorden 8 con 5: Por reordenar. Mínimo 0 con existencia 3: ninguno. Quitar (`null`) y no enviar el campo (no cambia) funcionan. PASS |
| F-4 | CA-11: orden de la lista y resumen | 6 Críticos y 1 Por reordenar. Los Críticos van primero y cada grupo va de mayor a menor faltante (desempate por nombre), igual que el cálculo hecho a mano. Faltante sin punto de reorden = mínimo − existencia. El resumen `{critical:6, reorder:1}` coincide con la lista. PASS |
| F-5 | Aviso en las pantallas del inventario, con el administrador, el gerente y Cocina (19 rutas cada uno) | Sale en todas las GET del inventario a las que entra cada rol, también en el 404 del inventario: "⚠ Reposición: 6 artículos en Crítico y 1 por reordenar. Ver la lista Por reordenar.", enlazado a `/inventario/por-reordenar`. No sale en productos, página, usuarios, cuenta ni bot. A Cocina le sale en sus 4 pantallas, y no en las páginas 403. Tras un 422 no sale (aceptado; pregunta 4). PASS |
| F-6 | Aviso sin artículos, o con un solo grupo | Con una base vacía, o solo con artículos sin umbrales: no hay aviso y el resumen es `{0,0}`. Con un solo grupo: "0 artículos en Crítico y 1 por reordenar" o "6 … y 0 por reordenar". PASS |
| F-7 | CA-12: compra y reversión | Una compra deja Sal en 9 (por encima de 8): sale del resumen, de la lista, del filtro y de la pantalla. Al revertir la compra (201), vuelve. PASS |
| F-8 | CA-21: alta de Cocina | El formulario ofrece "Cocina/Producción" con su descripción, y en Negocios dice "Solo para el editor". Las altas por la API y por el formulario dan 201/303. Un alta con negocio marcado guarda `businesses: []` (sin filas en `user_business`). La lista muestra "Negocios: No aplica". Cocina entra en `/inventario/existencias`. El editor y el gerente reciben 403 al crear usuarios. PASS |
| F-9 | CA-22: receta con total 100.00 y rendimiento 3.000 kg | En la API, `unitCost` 33.3333 y `total` 100.0000. En la lista de recetas, "$33.3333 / kg". En la receta del artículo: "Costo total $100.00", "Costo por unidad $33.3333 / kg", y en la línea del ingrediente "Costo $100.00" (importe) más el origen "CPP". **No se muestra el costo unitario del ingrediente ($25.0000).** El detalle de la versión (`/inventario/recetas/versiones/:id`) no muestra ningún costo, ni con `main` ni con la rama, porque la API de la versión no los lleva. Redondeo: 21.3333 / 2 da "$10.6667 / kg". Ver REQUIREMENT_AMBIGUITY-1. **BLOCKED** |
| F-10 | CA-26: umbrales con historial | El gerente y el administrador ponen, cambian y quitan los umbrales. Cada cambio queda en `inventory_change` con el usuario y con el valor anterior y el nuevo (por ejemplo, `[{"field":"minQuantity","before":"2.000","after":"1.000"}, …]`). La ficha los muestra. Cocina recibe 403 en el `PUT` (P-1). PASS |
| N-1 | Validación de los umbrales (API y formulario) | Todos los casos dan 422 con el mensaje de su campo: punto de reorden < mínimo, negativo, 4 decimales, texto, coma, un número de 11 dígitos, un número JSON y un campo desconocido. El historial no cambia. En el formulario se marcan con `aria-invalid`, con un `-error` enlazado y en el resumen, y conservan lo escrito. PASS |
| N-2 | Umbrales en artículos sin existencias | Padre, Compuesto y no inventariable: 422 ("Solo un artículo con existencias lleva mínimo y punto de reorden."). Variante de reventa: 200. Al dejar de ser inventariable, el artículo pierde sus umbrales (historial `inventoriable`, `minQuantity` y `reorderPoint` a null) y sale de la lista. La edición de un Insumo no inventariable muestra los campos y los rechaza en su campo (OBS-3). PASS |
| N-4 | Filtros | Cocina: `estado=sin_costo` da 422 (sin fuga de datos; DEF-002), `categoria=1` da 200 sin costos, y un estado desconocido da 422. Gerente: `sin_costo` y `critico` combinados con categoría y búsqueda dan 200. PASS |
| N-5 | Paginación con 55 artículos en estado (base nueva) | Páginas de 50 y 5, con 55 únicos y el orden correcto entre páginas. El resumen da `{36,19}` (todos, no solo la página). `pagina=0` y `pagina=abc` dan 422 en la API y en el admin. `pagina=99` da 200 vacía. PASS |
| N-6 | Artículo inactivo en Crítico | No entra en la lista ni en el resumen (OBS-2). OBS |
| N-7 | La API caída y el resumen que falla | Con la API detenida, la pantalla da 503 "Servicio no disponible", sin aviso y sin un 500. Con un proxy que devuelve 500 solo en `reorden/resumen`: Existencias, Por reordenar y Artículos dan 200, sin aviso. PASS |
| N-8 | Cambio de rol con la sesión abierta | Al pasar de Cocina a gerente, la sesión de la API da 401 y la del admin vuelve a `/acceso`. Al volver de gerente a Cocina, la sesión de gerente da 401, y la nueva tiene `costsVisible: false`. PASS |
| N-9 | Cocina desactivado | El login da 401. PASS |
| P-1 | Matriz de la API con la sesión de Cocina (84 rutas) | Las 13 abiertas dan 200. Las 71 cerradas dan 403: 47 `FORBIDDEN_ROLE` en el inventario, los usuarios y el bot, y 24 `FORBIDDEN_BUSINESS` en productos, página y cotizador de los dos negocios. Todas con el cuerpo `{error}` y sin datos. Hay 0 discrepancias. Orden de los controles: sin sesión 401; una escritura de Cocina sin CSRF da 403 `FORBIDDEN_ROLE` (5 rutas). Los checksums de todas las tablas (salvo `user`, por `last_login`) son idénticos antes y después. PASS |
| P-2 | Claves de costo en el JSON de Cocina (13 rutas) | 0 claves de costo, CPP, valor, importe, precio o faltantes, y 0 cifras con 4 decimales. `costsVisible: false` en existencias y recetas. Control con el administrador: `avgCost`, `lastCost`, `value`, `totals`, `unitCost`, `cost`, `total` y `missing` sí aparecen. Una receta con un ingrediente inactivo para Cocina trae `inactiveIngredientIds: [4]` y ningún costo. PASS |
| P-3 | Admin por URL directa con la sesión de Cocina | 31 GET dan 403 "Sin permiso", sin costos en el HTML. `/inventario` redirige a `/inventario/articulos`, que da 403 (DEF-001). Los POST con el CSRF válido dan 403, o 400 cuando el formulario no estaba completo, siempre sin efecto: los checksums de todas las tablas (salvo `user`) son idénticos. PASS |
| P-4 | HTML de las pantallas de Cocina (8) | No aparecen `$`, CPP, Valor, Importe ni Total, no hay enlaces a la ficha y solo están el filtro y la búsqueda. Única coincidencia: el texto de la introducción de Recetas, "con su costo teórico por unidad (con IVA)" (DEF-002). PASS |
| P-5 | Cocina y la cuenta propia | `/cuenta` da 200 y el cambio de contraseña da 303 `ok=password_change`. Entra con la contraseña nueva, y `POST cuenta/contrasena` en la API da 200. PASS |
| P-6 | Los otros roles | El editor ve sus negocios y recibe 403 en el inventario y en Por reordenar. El gerente ve "Por reordenar" y edita los umbrales. El administrador conserva todas las pantallas (30 rutas en 200). PASS |
| A-1 | axe-core 4.10.2 por CDP a 360 y 1280 px | **0 violaciones en 48 combinaciones**: Por reordenar (con filas, página 2 y página inválida), Existencias (con filtros y vacía), ficha y edición con umbrales, recetas, receta, versión, artículos, usuarios (lista, alta y edición), y Cocina (sus 4 pantallas, el 403 y Cuenta). Un `h1` por página y ningún desbordamiento horizontal. PASS |
| A-2 | Teclado (CDP, Tab) | Orden lógico: saltar al contenido, cabecera, navegación, aviso (enlace, alcanzable), filtros y campos de los umbrales y del rol. Foco visible, `outline` sólido de 2 px `rgb(234,179,8)`. El aviso mide 44 px a 1280 y 78 px a 360. Las casillas usan su propio estilo de foco (OBS-4). PASS |
| A-3 | Sin JavaScript | Con JS (CDP), un error de umbral da 422 con `aria-invalid` y `aria-describedby` hacia ayuda y error existentes, y guardar lleva a la ficha con los valores. El cliente HTTP sin JS envía el formulario tal como lo serializa un navegador: 422 con los errores asociados y lo escrito conservado, y después 303 `ok=saved`. El filtro de Existencias por GET y la paginación funcionan. El alta de Cocina por formulario da 303. CDP con `setScriptExecutionDisabled` bloquea `Runtime.evaluate`, por eso se usó el cliente HTTP. PASS |
| A-4/A-5 | Semántica | El aviso es un `<a>` con texto completo y el icono lleva `aria-hidden="true"`. Hay landmarks `header`, `nav` y `main`, `aria-current` en Inventario y Existencias, `caption` y `th` con `scope`. El estado se muestra con texto. Los errores están asociados (A-3). PASS |
| R-1/R-2 | Admin de la rama sobre la copia de T3 (administrador, 30 pantallas) | Todas en 200: artículos, fichas (simple, padre y Compuesto), Kardex de la ficha, categorías, recetas, editor, cierre, existencias, documentos, detalle, devolución, reversión, formularios de compra, ajuste y saldo, proveedores, productos de los dos negocios, página, cotizador, usuarios, bot y cuenta. Escrituras de T3 por la API: compra, ajuste, saldo inicial, devolución y reversión (201). 0 errores en los logs de `api` e `inventory-manager`. PASS |
| R-3 | `landing-pages` de la rama contra la `api` de QA | `/`, `/molotes` y `/birria` dan 200 con su `title`, y 0 errores. PASS |
| R-4 | Bot | La suite de `api` está en verde (T-1) y el webhook no cambia en el diff. PASS |
| R-5 | Diff fuera de lo esperado | `master-import.ts` añade umbrales `null` al alta importada, y `user-repository.ts` solo cambia comentarios. El blast radius de CodeGraph lo cubren las suites. PASS |
| R-6 | Documentación | `arquitectura.md`, `README.md` y `despliegue.md` §6 coinciden con lo observado. El §6 se ejecutó tal como está escrito (V-4 y V-5). PASS |
| Rend. | Base con 496 artículos con existencias, mediana de 20 peticiones | En la API: `reorden/resumen` 18.5 ms, `existencias` 18.0 ms y `reorden` 18.2 ms. En el admin: Existencias 42.0 ms, Por reordenar 40.6 ms y Categorías 27.2 ms. El aviso suma una llamada de unos 18 ms por GET del inventario. Informativo. |

Nota de M-2: la copia se cargó así:

- `migrate deploy` de `main`, `inventory:seed-dev` de `main` (22 artículos, 3 recetas, 3 proveedores y 7 documentos, con negativo y reversión) y el administrador inicial;
- con la `api` de `main`: un editor con Molotes, un gerente, una compra, una devolución y un ajuste.

### Criterios de aceptación

| CA | Estado | Evidencia |
| --- | --- | --- |
| CA-10 | PASS | F-1, F-2, F-3, N-1 y A-4 |
| CA-11 | PASS | F-4, F-5, F-6 y N-5. Sin el aviso tras un 422 (aceptado; pregunta 4) |
| CA-12 | PASS | F-7 |
| CA-18 (ajustes) | PASS | P-1: `POST documentos/ajustes` da 403 `FORBIDDEN_ROLE`. P-3: sin "Documentos" en la navegación y 403 en `/documentos/nuevo/ajuste` |
| CA-19 (Existencias, Recetas, Por reordenar) | PASS | P-2 (JSON) y P-4 (HTML). DEF-002 es texto, sin cifras ni columnas |
| CA-20 | PASS | P-1 (71 rutas cerradas) y P-3 |
| CA-21 | PASS | F-8 y V-5 |
| CA-22 | **BLOCKED** | F-9. Se cumple el costo por unidad de la receta con 4 decimales en la lista y en la receta del artículo. No se puede decidir sobre el costo unitario de cada ingrediente ni sobre el detalle de la versión: REQUIREMENT_AMBIGUITY-1 |
| CA-26 | PASS | F-10 y P-1 |
| CA-27 | PASS | A-1 a A-5 y las pruebas responsive |
| CA-28 | PASS | T-1, R-1 a R-6, M-1 a M-4 y V-1 a V-5 |

### Defectos encontrados

#### REQUIREMENT_AMBIGUITY-1 (CA-22 y RF-T4-9)

- **Qué dice el requisito.** RF-T4-9 y CA-22 piden que "la lista de recetas, la receta del artículo y el detalle de la versión" muestren con 4 decimales "el costo por unidad de la receta y el costo unitario de cada ingrediente" ("antes, 33.33").
- **Qué se observa.** El costo por unidad de la receta sale con 4 decimales en la lista y en la receta del artículo. Pero:
  1. **Costo unitario del ingrediente.** Ninguna pantalla lo muestra, ni en `main` ni en la rama. La tabla de ingredientes muestra la columna "Costo" con el importe de la línea (2 decimales, como piden RN-T3-10 y "los totales siguen con 2") y "Origen". La API sí trae `lines[].unitCost` con 4 decimales.
  2. **Detalle de la versión.** `/inventario/recetas/versiones/:id` no muestra ningún costo, ni en `main` ni en la rama, porque la API de la versión no los entrega. El "antes, 33.33" de CA-22 no aplica ahí.
- **Por qué no es un defecto.** Cumplirlo al pie de la letra obliga a crear presentaciones que nunca existieron. No se puede decidir si el requisito pedía eso o daba por hecho algo que no existía.

#### DEF-001

- **Severidad:** MINOR.
- **Criterio de aceptación afectado:** ninguno directamente (relacionado con RF-T4-8 y CA-21).
- **Descripción:** para Cocina, `GET /inventario` redirige a `/inventario/articulos`, que le responde con la página "Sin permiso".
- **Pasos para reproducir:**
  1. Iniciar sesión con un usuario de Cocina.
  2. Abrir `/inventario`.
- **Resultado esperado:** llegar al inicio del inventario de su rol, Existencias (`inventoryHome`), como ya ocurre al iniciar sesión y desde el enlace "Inventario" de la cabecera.
- **Resultado actual:** 303 a `/inventario/articulos` y 403 "Sin permiso".
- **Evidencia:** P-3 (`303->/inventario/articulos`). `controllers/inventory.ts` → `root()` hace `seeOther(ctx, ITEMS_PATH)` sin mirar el rol.
- **Impacto:** reducido. Ningún enlace de la app lleva a `/inventario`: solo se llega con un marcador o escribiendo la URL. No expone datos.
- **Recomendación:** que `/inventario` lleve al inicio del inventario de cada rol.

#### DEF-002

- **Severidad:** TRIVIAL.
- **Criterio de aceptación afectado:** CA-19, solo en el texto; no hay cifras ni columnas.
- **Descripción:** la introducción de Recetas que ve Cocina dice "con su costo teórico por unidad (con IVA)", pero Cocina no ve costos. Por otro lado, el 422 de `existencias?estado=sin_costo` para Cocina enumera "sin costo" entre las opciones válidas, aunque ese filtro no le está permitido.
- **Pasos para reproducir:**
  1. Abrir `/inventario/recetas` como Cocina.
  2. Pedir a la API `GET existencias?estado=sin_costo` con la sesión de Cocina.
- **Resultado esperado:** textos acordes a lo que Cocina puede ver y usar.
- **Resultado actual:** los dos textos mencionan costos.
- **Evidencia:** P-4 y N-4.
- **Impacto:** cosmético.
- **Recomendación:** ajustar los dos textos para Cocina.

#### Observaciones (no son defectos)

- **OBS-1.** `inventory:verify` de `main` no admite `DATABASE_ALLOW_NEWER_SCHEMA` y sale con 2 sobre la base migrada. Ya pasaba desde T3 con cualquier migración, y §6 no lo usa. La `api` de `main` funciona con la variable.
- **OBS-2.** Un artículo inactivo no entra en la lista ni en el aviso. El requisito no lo define.
- **OBS-3.** La edición de un Insumo no inventariable muestra los campos de los umbrales (la casilla "Inventariable" está en el mismo formulario). Si se rellenan, se rechazan con el error en su campo, y vacíos se guarda sin problema. RN-T4-6 se cumple: los umbrales nunca se guardan en un no inventariable.
- **OBS-4.** Las casillas ("Inventariable" y los negocios) usan su propio estilo de foco. axe no las señala y no son de este PR.

### Regresión

Sin regresiones:

- la suite completa y `lint` en verde (T-1);
- T1 a T3 y el resto del admin en 200, con escrituras de T3 (R-1 y R-2);
- landings en 200 (R-3);
- las migraciones no alteran datos (M-2);
- la imagen anterior funciona con la variable y conserva los umbrales (V-2).

### Responsive

360 × 800, 768 × 1024 y 1280 × 900 en las pantallas del plan: sin desbordamiento horizontal (`scrollWidth` ≤ `clientWidth`) y textos sin cortes en las capturas. El aviso, los filtros y los botones miden al menos 44 px de alto. Los únicos elementos de menos de 24 px son enlaces dentro del texto o de las tablas, un patrón que ya existía.

### Accesibilidad

axe en 0 en 48 combinaciones y también en el estado de error de los umbrales a 360 y 1280. Teclado con foco visible, errores asociados, estado con texto y semántica correcta (A-1 a A-5).

### UX/UI

Las capturas a 360 y 1280 se revisaron en Chrome sin interfaz (Por reordenar del gerente y de Cocina, y el error de los umbrales). Usan los parciales, colores y tipografías del admin. `_stich_source_/` no tiene diseños del admin.

### Performance

Ver "Rend.": mediana de unos 18 ms por llamada de la API con 496 artículos, y el aviso añade una llamada por GET. Sin errores en los logs.

### SEO

No aplica (admin interno).

### Pendientes de revisión manual

Ninguno. Lo visual se revisó con capturas de Chrome sin interfaz en lugar de Claude in Chrome, y ningún CA depende solo de esa revisión.

### Limpieza comprobada

- Bases `restaurante_test_qa052_main`, `_fresh` y `_alt` borradas: `SHOW DATABASES LIKE 'restaurante\_test%'` queda vacío.
- Usuario MySQL `qa052_migrator` borrado: `mysql.user` queda en 0.
- Procesos detenidos: `api`, `inventory-manager`, `landing-pages`, el proxy y Chrome sin interfaz. Ningún puerto 31xx ni 93xx a la escucha y ningún proceso `src/server.ts` ni `vitest`.
- `scratchpad/q052` borrado: copia de `main`, sondas, axe-core, capturas, logs y perfiles de Chrome.
- `git worktree list` solo muestra el checkout, y no se tocó el código.
- No se usó ninguna pestaña de Claude in Chrome.
- El contenedor `restaurante-mysql-dev-1` sigue en marcha, como estaba antes del QA.

### Preguntas para el usuario

1. **CA-22, costo unitario de cada ingrediente** (REQUIREMENT_AMBIGUITY-1, punto 1):
   - **A (recomendada):** CA-22 se cumple con lo que hay hoy. El costo por unidad de la receta va con 4 decimales; la columna "Costo" de cada ingrediente es un importe y sigue con 2; no se añade una columna nueva.
   - **B:** añadir en la receta del artículo una columna "Costo unitario" por ingrediente, con 4 decimales. Eso pide un cambio a senior-fullstack, y QA rechazaría la implementación hasta que esté.
2. **CA-22, detalle de la versión** (punto 2):
   - **A (recomendada):** el detalle de una versión sigue sin costos, como antes. El costo se calcula al consultar la versión vigente y se ve en la receta del artículo.
   - **B:** mostrar costos también en el detalle de la versión, con el cambio correspondiente en la API y en la pantalla.
3. **DEF-001 (MINOR) y DEF-002 (TRIVIAL):** ¿se corrigen en este PR o quedan como seguimiento? Ninguno bloquea la aprobación por sí solo.

### Resultado final

NEEDS_USER_DECISION

### Ronda 2 (2026-12-02)

#### Qué cambió desde la ronda 1

**Decisiones del usuario, citas textuales:**

- CA-22, costo unitario de cada ingrediente: "A: darlo por cumplido (Recomendado)".
- CA-22, detalle de la versión: "A: sigue sin costos (Recomendado)".
- DEF-001 y DEF-002: "Corregir ambos en este PR (Recomendado)".
- Correcciones: "Apruebo las correcciones".

**Archivos cambiados en la ronda** (son los únicos modificados después de la ronda 1, comprobado por fecha de modificación):

- `inventory-manager/src/controllers/inventory.ts`: `root()` usa `readSession` e `inventoryHome`.
- `inventory-manager/src/views/inventory-recipes.ts` y `views/pages/inventory-recipes.html`: introducción de Recetas según el rol.
- `api/src/admin/inventory-kardex-routes.ts`: mensaje del 422 de `estado` para Cocina.
- Dos pruebas existentes ampliadas, sin casos nuevos: `inventory-manager/tests/integration/inventory.test.ts` y `api/tests/integration/admin-inventory-kardex-api.test.ts`.

Ningún paquete compartido (`packages/`) ni `landing-pages` cambió.

#### Pruebas ejecutadas

**Entorno:** base nueva `restaurante_test_qa052r2`, migrada con la rama y con `inventory:seed-dev`; `api` e `inventory-manager` de la rama, con un entorno explícito; usuarios admin, `cora` (Cocina), `gema` (gerente) y `edi` (editor con Molotes).

| ID | Acción | Resultado |
| --- | --- | --- |
| T-1 (afectada) | `npm run build:css`, `typecheck`, `lint`, `npm test -w api` y `npm test -w inventory-manager` | Todos con código 0. `lint` sin errores ni avisos. api: 57 archivos y 1286 pruebas. inventory-manager: 20 archivos y 317 pruebas. Son las mismas cifras de la ronda 1: no hay casos nuevos (el `git diff` de las pruebas tiene los mismos 6 `it`/`describe` que en la ronda 1). PASS |
| DEF-001 | `GET /inventario` con cada rol (el escenario de la ronda 1) | Cocina: 303 a `/inventario/existencias`, que da 200 "Existencias". Gerente y administrador: 303 a `/inventario/articulos`, que da 200 "Artículos". Editor: 403 "Sin permiso". Sin sesión: 303 a `/acceso?next=%2Finventario`. **Corregido.** PASS |
| DEF-002 (Recetas) | `/inventario/recetas` con cada rol | Cocina: "Recetas vigentes de los artículos Intermedios y Compuestos, con su rendimiento y sus ingredientes.", sin "costo" ni `$` en el `main`. Gerente y administrador: el texto original ("…con su costo teórico por unidad (con IVA). Para crear una receta…"), sin cambios. **Corregido.** PASS |
| DEF-002 (422) | `GET existencias?estado=sin_costo` y `estado=xyz` | Cocina: 422 "Elige todos, negativos, crítico o por reordenar." en los dos, también en la pantalla del admin. Gerente y administrador: `sin_costo` da 200, y `xyz` da 422 con el mensaje original ("…sin costo, crítico o por reordenar."). Los demás errores se conservan igual para los dos roles (`estado`+`categoria` dan los dos campos; `pagina=0` da su error). **Corregido.** PASS |
| A-1 (afectada) | axe-core 4.10.2 (sha256 `9ea2d2d6…`) por CDP a 360 y 1280 px | Pantallas: `/inventario` de Cocina, gerente y editor; Recetas de Cocina y gerente; Existencias de Cocina, también con el 422 de `sin_costo`; 422 de `estado=xyz` del gerente. **0 violaciones en 16 combinaciones.** Un `h1` por página y sin desbordamiento horizontal. PASS |
| M-3 (control) | `inventory:verify` sobre la base de la ronda | 0 (`inventory_verify_ok`). PASS |

#### No repetido, y por qué

- **Migraciones, vuelta atrás y §6 (M-1 a M-4 y V-1 a V-6):** la ronda no cambia migraciones, `schema.prisma`, `packages/` ni documentación.
- **Matriz de permisos de la API (P-1) y JSON sin costos (P-2):** la ronda no toca permisos ni esquemas. El único cambio de la API es el texto de un 422, comprobado arriba.
- **Funcionales F-1 a F-10, N-1 a N-9 y P-3 a P-6:** no dependen del código cambiado. Lo que sí tocaba (`/inventario` en P-3 y la introducción en P-4) se repitió arriba.
- **`landing-pages` y R-3:** sin cambios en esa app ni en los paquetes que usa.
- **Rendimiento y responsive completos:** los cambios son de texto y de una redirección. Las pantallas tocadas se midieron con axe y desbordamiento.

#### Criterios de aceptación (ronda 2)

| CA | Estado | Evidencia |
| --- | --- | --- |
| CA-10, 11, 12, 18 (ajustes), 20, 21, 26, 27 y 28 | PASS | Ronda 1, sin cambios en lo que comprueban. CA-27 y CA-28: además, A-1 y T-1 de esta ronda |
| CA-19 (Existencias, Recetas, Por reordenar) | PASS | Ronda 1 (P-2 y P-4) y DEF-002 corregido: ya no hay textos de costo para Cocina |
| CA-22 | PASS | F-9 de la ronda 1 con las decisiones "A" y "A" del usuario. El costo por unidad de la receta va con 4 decimales en la lista y en la receta del artículo, y no se añade nada más |

#### Defectos

- DEF-001: corregido y verificado.
- DEF-002: corregido y verificado.
- REQUIREMENT_AMBIGUITY-1: resuelta por el usuario (A y A).
- No hay defectos abiertos. Las observaciones OBS-1 a OBS-4 de la ronda 1 se mantienen y no bloquean.

#### Limpieza comprobada

- Base `restaurante_test_qa052r2` borrada: `SHOW DATABASES LIKE 'restaurante\_test%'` queda vacío.
- `api`, `inventory-manager` y Chrome sin interfaz detenidos: ningún puerto 31xx ni 93xx a la escucha, y ningún proceso `src/server.ts`, `vitest` ni `remote-debugging`.
- `scratchpad/q052r2` borrado, con las sondas, axe-core, los perfiles de Chrome y los logs.
- `git worktree list` solo muestra el checkout.
- No se usó ninguna pestaña de Claude in Chrome.

#### Resultado final

QA_APPROVED

## QA Action Plan — PR 2

Plan de senior-qa (Q1, 2026-12-02), sobre los cambios sin commit de `feature/REQ-F-052-operacion-diaria-inventario-lotes` (base `6399f56`). No se ha ejecutado ninguna prueba.

### Objetivo

Comprobar con evidencia que el PR 2 cumple los CA que le tocan: CA-1 a CA-9, CA-19 (documentos de T4 y aviso de costo incompleto), CA-20 (documentos), CA-23, CA-24, CA-25 (lote y compra), CA-27 y CA-28. También hay que comprobar cuatro cosas más:

- la migración `inventario_produccion` se aplica sin pérdida sobre una copia con datos de T3 y del PR 1;
- la vuelta atrás a la `api` anterior (`main`, `6399f56`) funciona como dice `despliegue.md` §6, también con lotes ya registrados;
- `inventory:verify` termina en 0 sobre una base con documentos de T4, incluida la reversión de un lote;
- no hay regresión en T1 a T3, en el PR 1, en las landings, en el bot ni en el resto del admin.

### Requisito bajo prueba

RF-T4-1, RF-T4-2, RF-T4-3, RF-T4-7 y la parte de documentos de RF-T4-8; RN-T4-1, RN-T4-2, RN-T4-3, RN-T4-7, RN-T4-8 (filas de registrar, revertir y consultar documentos de T4) y RN-T4-9. Las decisiones D-SF-1 a D-SF-5 y DT-T4-2, DT-T4-5 y DT-T4-6 del plan técnico.

El alcance lo ajustan las decisiones aprobadas con la implementación:

- los datos del lote van en la tabla 1:1 `inventory_production` y la marca en `inventory_document.cost_incomplete`;
- un consumo que redondea a 0 o no cabe en su columna (o una cantidad esperada que no cabe) es un 422 en `batches`;
- la vista previa es un `POST` con CSRF que no escribe;
- la lista de Cocina incluye las reversiones de documentos de T4, también las que hizo un gerente;
- dos pruebas del PR 1 se actualizaron porque los documentos de Cocina pasaron al PR 2.

Fuera del PR 2 (no se prueban aquí): CA-10 a CA-18, CA-21, CA-22, CA-26 y la parte de conteos de CA-25. `COUNT_NOT_REVERSIBLE` solo se comprueba a nivel de dominio (N-14), porque todavía no se puede crear un conteo.

### Criterios de aceptación

| CA | Pruebas |
| --- | --- |
| CA-1 | F-1, F-2 |
| CA-2 | F-3, N-3, C-3 |
| CA-3 | F-4, N-2 |
| CA-4 | F-5 |
| CA-5 | F-6, N-5 |
| CA-6 | F-7 |
| CA-7 | F-8, N-10 |
| CA-8 | F-9, N-10 |
| CA-9 | F-10, N-12, P-1, P-3 |
| CA-19 (documentos y aviso) | P-2, P-4, F-6 |
| CA-20 (documentos) | P-1, P-3 |
| CA-23 | F-11, N-11, C-2 |
| CA-24 | N-1, N-10 |
| CA-25 (lote y compra) | C-1 |
| CA-27 | A-1 a A-5 y las pruebas responsive |
| CA-28 | T-1, T-2, R-1 a R-7, M-1 a M-5, V-1 a V-5 |

### Riesgos identificados

- **R-Q1. Costos de Cocina en las respuestas nuevas.** La vista previa, el 409 de costo incompleto, el alta, la repetición idempotente (200 `replayed`), la lista, el detalle (con `production` y `reversesType`) y las opciones de los formularios son caminos nuevos. Un esquema que no sea estricto en uno de ellos, o un error (409 o 422) que copie datos del plan, filtraría importes.
- **R-Q2. El alcance de Cocina en documentos.** `inKitchenScope` decide con el tipo y con `reversesType`. Hay que probar las reversiones de documentos de T3 (no deben verse), el filtro `proveedor`, `tipo=reversion` y la paginación con el alcance (el total no debe contar documentos fuera de él).
- **R-Q3. La receta cambia entre la vista previa y el envío.** El registro exige la `recipeVersionId` revisada. También hay que cubrir que la receta se cierre (sin vigente) o que cambie el costo de un ingrediente entre los dos pasos (CPP que aparece o desaparece). La confirmación del costo incompleto se comprueba dentro de la transacción (D-SF-2).
- **R-Q4. Aritmética del lote.** Ingredientes repetidos (D-SF-3), un Intermedio como ingrediente (CA-6), no inventariables con y sin costo de referencia, el redondeo mitad hacia arriba en la entrada (D-SF-4) y un total del documento que no es la suma de las líneas (DT-T4-5). La reversión debe devolver exactamente ese total.
- **R-Q5. La `api` anterior con lotes en la base.** `main` puede leer y **revertir** un lote sin conocer `inventory_production`. Su reversión calcula el total como la suma de las líneas, distinta del total del lote. Hay que ver que la rama, al volver, lea esa reversión, que la cadena del Kardex siga sana (`inventory:verify` en 0) y que el detalle del lote muestre "Revertido por #N".
- **R-Q6. Migración con FK nuevas.** Las 3 FK de `inventory_production` piden el permiso `REFERENCES` del migrador. `ALGORITHM=INSTANT` sobre `inventory_document` con filas. La colación de la tabla está fijada a mano.
- **R-Q7. Idempotencia en dos pasos.** La clave viaja oculta entre la vista previa y el registro. "Corregir" y volver a enviar con otros datos no debe chocar con `IdempotencyKeyReusedError`, y Atrás o recargar tras registrar no debe duplicar.
- **R-Q8. Concurrencia.** Lote y compra del mismo insumo. Dos envíos simultáneos con la misma clave (`IdempotencyRaceError`). Dos reversiones simultáneas del mismo lote.
- **R-Q9. Logs.** Las notas y los costos no deben aparecer en los logs de `api` ni de `inventory-manager` (sección "Seguridad" del plan técnico).

### Entorno de las pruebas

- MySQL 8.4 local (`restaurante-mysql-dev-1`), con bases propias `restaurante_test_qa052b_*` creadas con `TEST_ADMIN_DATABASE_URL`.
- Código de `main` (`6399f56`): se exporta con `git archive` a `scratchpad/q052b/main`, sin worktrees y sin tocar el checkout ni los cambios sin commit. Recibe una copia de `node_modules` (`cp -a`) y su propio `npm run db:generate`, para que el cliente de Prisma sea el de `main`.
- Código de la rama: el del checkout.
- `api`, `inventory-manager` y `landing-pages` de cada versión arrancan con un entorno exportado explícito y puertos 3101 a 3106. Como `api/.env` existe, en cada arranque se comprueba con conteos que la base usada es la de QA.
- Usuarios de QA: administrador, gerente, Cocina y editor con Molotes, con contraseñas generadas en la sesión (no se escriben en el ticket).
- Datos ficticios: los de CA-1 (Salsa, Tomate y Chile), más el `inventory:seed-dev`.

### Pruebas funcionales

Contra la `api` y el `inventory-manager` de la rama, sobre la copia migrada de M-2 (`restaurante_test_qa052b_main`). Cada prueba revisa la API, la pantalla y, cuando aplica, los movimientos y las existencias en la base.

- **F-1. CA-1, lote básico (gerente y Cocina).** Salsa con rendimiento 2.000 kg, Tomate (CPP 20.0000) 1.500 kg y Chile (CPP 40.0000) 0.500 kg; 2 tandas y real 3.800 kg. Esperado:
  - vista previa: esperado 4.000 kg, consumo 3.000 y 1.000;
  - salidas de 3.000 a 20.0000 y 1.000 a 40.0000; entrada de 3.800 a 26.3158; total del documento 100.0000;
  - detalle: esperado, real, tandas y la versión de receta enlazada;
  - en `inventory_production`, la fila 1:1 con esos valores.
- **F-2. Lote desde el admin, de punta a punta.** Formulario → vista previa → "Corregir" (vuelve con lo escrito) → vista previa → "Registrar lote" → detalle con el mensaje de éxito. Una sola fila en `inventory_document`.
- **F-3. CA-2, todo o nada.** Un ingrediente cuyo consumo no cabe en `DECIMAL(13,3)` (o redondea a 0) da 422 en `batches`. Antes y después: mismos conteos de documentos y movimientos y mismas existencias (checksums de `inventory_stock`, `inventory_document`, `inventory_movement` e `inventory_production`).
- **F-4. CA-3, sin receta vigente.** Un Intermedio sin versión vigente da 409 `NO_ACTIVE_RECIPE` en la vista previa y en el registro, con el mensaje en el campo del Intermedio en el admin. Sin movimientos.
- **F-5. CA-4, negativo.** Tomate con 2.000 kg y un lote que consume 3.000: la vista previa avisa con texto ("Quedará negativa"); tras confirmar, Tomate queda en −1.000, señalado en Existencias, en Crítico y en el aviso de la cabecera.
- **F-6. CA-5, costo incompleto (gerente y Cocina).** CA-1 con Tomate sin CPP. Esperado:
  - la vista previa nombra a "Tomate" y pide la casilla de confirmación; para Cocina, sin importes;
  - enviar sin la casilla: 409 `INCOMPLETE_COST_UNCONFIRMED` con `missing: ["Tomate"]`, el error en la casilla y nada escrito;
  - confirmado: Salsa entra a 10.5263; el documento y su entrada en el Kardex de la ficha muestran "Costo incompleto"; `cost_incomplete = 1` en la base;
  - un lote sin ningún ingrediente con costo entra a 0.0000 con la marca;
  - DT-T4-6: un ingrediente inventariable sin CPP pero con costo de referencia cuenta como sin costo.
- **F-7. CA-6, Intermedio como ingrediente.** Receta que usa 1.000 kg de Salsa: 1 tanda saca 1.000 kg de Salsa a su CPP y no toca Tomate ni Chile.
- **F-8. CA-7, merma (gerente y Cocina).** Tomate con 10.000 kg y CPP 20.0000: merma de 1.500 kg con `caducidad`. Salen 1.500 a 20.0000; el documento guarda el motivo, la nota y el usuario (`actor_name`); el formulario tiene un solo motivo en la cabecera y ningún motivo por línea. Una línea en un empaque convertible sale en la unidad base. Sin CPP, la salida queda "sin costo".
- **F-9. CA-8, consumo interno.** Igual que F-8 con `comida_personal`, `prueba` y `otro` con nota.
- **F-10. CA-9, reversión.** El gerente revierte el lote de F-1. Esperado:
  - vista previa de la reversión con las cantidades;
  - entran 3.000 de Tomate a 20.0000 y 1.000 de Chile a 40.0000; sale 3.800 de Salsa a 26.3158; total igual al del lote;
  - el original muestra "Revertido por #N";
  - un segundo intento da 409;
  - el administrador revierte una merma y un consumo interno: cada artículo vuelve a entrar al costo con que salió.
- **F-11. CA-23, doble envío.** El mismo cuerpo con la misma `Idempotency-Key` en lote, merma y consumo interno: la primera da 201 y la segunda 200 con `replayed: true`, el mismo id y una sola fila. En el admin, reenviar el mismo formulario (y Atrás o recargar tras registrar) no crea un segundo documento.
- **F-12. Lista y filtros de documentos.** Con el gerente, el filtro por tipo admite `produccion`, `merma` y `consumo_interno`, y la lista marca el tipo y el costo incompleto.
- **F-13. `inventory:verify`.** Con la rama, tras F-1 a F-11 (lotes, mermas, consumos, costo incompleto y sus reversiones) y otra vez al final de V-5. Esperado: 0 las dos veces. Control: una existencia alterada en una copia da 1.

### Pruebas negativas y casos límite

- **N-1. Validación del lote (API y formulario).** Tandas 0, negativas, con 4 decimales, texto o coma decimal; cantidad real 0 (caso límite: no se admite) y negativa; nota de 401 caracteres; campo desconocido; sin `recipeVersionId`. Fecha del hecho (CA-24): mañana y hoy − 32 días, rechazadas con el error junto al campo; hoy y hoy − 31 días, aceptadas, en `BUSINESS_TIMEZONE`. Esperado: 422 con el campo, lo escrito conservado y nada escrito.
- **N-2. Artículo del lote.** Un Insumo, un Compuesto, un padre, un no inventariable, un Intermedio inactivo y un id inexistente: rechazados con su mensaje, sin movimientos.
- **N-3. Consumo fuera de rango.** Tandas que hacen redondear un consumo a 0, o que desbordan el consumo o la cantidad esperada: 422 en `batches` y nada escrito.
- **N-4. Receta cambiada entre los dos pasos (R-Q3).**
  - Se guarda una versión nueva tras la vista previa: 409 `RECIPE_VERSION_CHANGED` con `currentVersionId`; el admin vuelve a mostrar la vista previa con la receta vigente.
  - Se cierra la receta tras la vista previa: 409 `NO_ACTIVE_RECIPE`.
  - Sin movimientos en los dos casos.
- **N-5. Costo que cambia entre los dos pasos.** La vista previa sale completa y antes de registrar se revierte la única compra de un ingrediente (queda sin CPP): el registro sin confirmar da 409 con su nombre. Al revés: la vista previa sale incompleta y una compra le da CPP antes del registro: se registra completo y sin la marca, aunque llegue la casilla marcada.
- **N-6. Ingrediente inactivo** en la receta vigente: se descuenta igual y la vista previa lo avisa.
- **N-7. Real distinta de la esperada** (mayor y menor): válido, entra la real y el detalle muestra las dos.
- **N-8. Ingrediente repetido** en la receta (D-SF-3): una sola salida con la suma, redondeada una vez.
- **N-9. No inventariables** en la receta: sin movimiento; con costo de referencia aportan su costo; sin él, el lote queda "Costo incompleto".
- **N-10. Merma y consumo interno.** 0 líneas, 51 líneas, cantidad 0 o con 4 decimales, un artículo sin existencias (Compuesto o no inventariable), una unidad no convertible, un motivo de la otra lista, `otro` sin nota (error en `note`), un motivo dentro de una línea (campo desconocido) y fecha futura (CA-24). Esperado: 422 con el error en su campo o línea (`lines.N.campo`) y nada escrito.
- **N-11. Idempotencia.** La misma clave con otro cuerpo da error de clave reutilizada sin escribir. La misma clave usada por otro usuario crea su propio documento. En el admin: vista previa → "Corregir" → cambiar las tandas → vista previa → registrar crea un solo documento con los datos finales (R-Q7).
- **N-12. Reversión.** Revertir un lote cuyo Intermedio ya se consumió deja un negativo: se permite y se señala. Revertir una merma de un artículo que hoy no tiene CPP: entra al costo con que salió. Revertir una reversión: rechazado.
- **N-13. CSRF y sesión en las rutas nuevas.** Sin sesión, 401. Con sesión y sin token CSRF (también en la vista previa), 403. Se comprueba el orden 401 → 403 `FORBIDDEN_ROLE` → CSRF.
- **N-14. Conteo no reversible.** Sonda sobre el core con el store en memoria y un documento `conteo` insertado a mano: `reverseDocument` lanza `CountNotReversibleError` y no escribe. Se comprueba además que la ruta traduce el error a 409 `COUNT_NOT_REVERSIBLE` y que la vista del detalle no ofrece "Revertir" para un conteo (con el doble de la API). La prueba con un conteo real queda para el PR 3.
- **N-15. La API caída.** Con la `api` detenida, la vista previa y el registro del admin dan 503 "Servicio no disponible", sin un 500 y sin escribir.

### Matriz de permisos (P)

- **P-1. API.** Una sonda recorre las 88 rutas de `api/src/admin/router.ts` (las 84 del PR 1 más las 4 nuevas) con las sesiones de Cocina, editor, gerente y administrador, con el token CSRF válido en las escrituras. Esperado para Cocina:
  - **200/201:** las 13 lecturas del PR 1; `GET kardex/opciones`; `GET documentos` (solo T4 y sus reversiones); `GET documentos/:id` de un documento de T4 o de su reversión; la vista previa, el lote, la merma y el consumo interno;
  - **422:** `GET documentos?tipo=compra` (y los demás tipos de T3);
  - **403 `FORBIDDEN_ROLE`:** `GET documentos/:id` de una compra, un ajuste, un saldo inicial, una devolución y la reversión de una compra; la vista previa de la reversión y la reversión (CA-9); las devoluciones; el resto del inventario y del admin, como en el PR 1.
  - Editor: 403 en las 4 rutas nuevas y en todo el inventario. Gerente y administrador: todas las rutas del inventario abiertas.
  - **Ningún efecto** en las respuestas 403: los checksums de las tablas del inventario no cambian.
- **P-2. JSON sin costos (CA-19).** Se recorren en profundidad todas las respuestas de Cocina (200, 201, 200 `replayed`, 409 y 422) de las rutas abiertas.
  - Claves prohibidas: `cost`, `unitCost`, `avgCost`, `lastCost`, `cpp`, `value`, `total`, `totalCost`, `lineTotal`, `price` y `amount`, en cualquier forma.
  - Se buscan también cifras con 4 decimales.
  - Se admiten `costIncomplete` (booleano, sin importe) y `missing` (solo nombres), que son el aviso de RN-T4-2 que CA-19 pide.
  - Control positivo: las mismas rutas con el gerente sí traen los costos.
  - Casos: lote con costo incompleto, lote revertido por un gerente, merma sin CPP y Kardex de opciones con artículos sin costo.
- **P-3. Admin por URL directa con la sesión de Cocina.**
  - **Esperado 200:** `/inventario/documentos`, `/documentos/:id` de T4 y de su reversión, `/documentos/nuevo/{lote,merma,consumo-interno}`.
  - **Esperado 403 "Sin permiso":** `/documentos/:id` de un documento de T3, `/documentos/:id/revertir` y `/devolver`, `/documentos/nuevo/{saldo-inicial,compra,ajuste}` y los POST correspondientes con el CSRF válido, sin efecto en la base (checksums).
  - El detalle de Cocina no tiene "Revertir", ni enlaces a la ficha, ni "Total".
  - En la navegación de Cocina aparece "Documentos"; en la lista, solo las acciones de T4, sin "Total" ni filtro de proveedor.
  - Repaso de la matriz del PR 1 en el admin (31 GET) para ver que no se abrió nada más.
- **P-4. HTML de Cocina sin costos.** En la lista, el detalle (lote, merma, consumo y reversión), los tres formularios, la vista previa (con y sin costo incompleto) y los errores 409 y 422 se buscan `$`, "CPP", "Valor", "Importe", "Total", "Costo unitario" y cifras con formato de dinero. Esperado: nada. Se admite el texto "Costo incompleto" con los nombres de los ingredientes (CA-19, aviso).
- **P-5. Sesión de Cocina tras un cambio de rol.** Con un lote a medias (vista previa abierta), el administrador cambia su rol: el registro siguiente vuelve al acceso y no escribe.

### Concurrencia (C; CA-25)

Contra la `api` de la rama sobre una base propia, con peticiones en paralelo (`Promise.all`) y 20 repeticiones de cada escenario. En cada repetición se comprueban la existencia y el CPP final frente a los dos órdenes en serie posibles, y al final `inventory:verify` en 0.

- **C-1. Lote y compra simultáneos del mismo insumo.** Esperado: existencia exacta y CPP igual al de uno de los dos órdenes en serie.
- **C-2. Doble envío simultáneo** del mismo lote, merma y consumo con la misma clave: un solo documento y una respuesta `replayed` (camino de `IdempotencyRaceError`).
- **C-3. Dos reversiones simultáneas del mismo lote:** una da 201 y la otra 409, con una sola reversión en la base.
- **C-4. Lote y merma simultáneos de un ingrediente compartido:** cadena del Kardex sin huecos (`seq` contiguo) y existencias exactas.

Si aparece un `INVENTORY_BUSY` (503), se anota cuántas veces y se comprueba que no escribió nada.

### Migraciones (M)

- **M-1. Desde cero.** `migrate deploy` de la rama sobre una base vacía, con el usuario de los permisos del migrador (decisión 3). Esperado:
  - `migrate status` al día;
  - en `information_schema`: `inventory_document.cost_incomplete` `tinyint(1)` NOT NULL DEFAULT 0, y la tabla `inventory_production` con la colación `utf8mb4_es_0900_as_cs`, sus 3 FK `RESTRICT`/`CASCADE` y sus 2 índices.
- **M-2. Copia con datos de T3 y del PR 1.**
  - Base creada con el `migrate deploy` de `main` y cargada con el código de `main`: `inventory:seed-dev`, el administrador, un editor con Molotes, un gerente, un usuario Cocina, umbrales en dos artículos y, por la `api` de `main`, una compra, un ajuste, una devolución y una reversión.
  - Antes de migrar: conteos de filas, `CHECKSUM TABLE … EXTENDED` de todas las tablas y un volcado ordenado de `inventory_document`.
  - `migrate deploy` de la rama con el usuario migrador. Esperado:
    - la migración se aplica sin error (`ALGORITHM=INSTANT` con filas y FK con datos);
    - todas las tablas salvo `inventory_document` conservan su checksum;
    - el volcado de las columnas anteriores de `inventory_document` es idéntico y todas sus filas tienen `cost_incomplete = 0`;
    - `inventory_production` está vacía;
    - `_prisma_migrations` crece en 1.
- **M-3. Sin desfase entre el esquema y las migraciones.** `prisma migrate diff --from-migrations … --to-schema-datamodel …` con una base sombra `restaurante_test_qa052b_shadow`: sin diferencias, salvo la colación fijada a mano, que se anota.
- **M-4. Colación.** La prueba `migrations-collation` de la suite en verde (T-1) y la colación de la tabla nueva leída en M-1.
- **M-5. `inventory:verify`** sobre la copia recién migrada: 0.

### Vuelta atrás y `despliegue.md` §6 (V)

Sobre la copia de M-2, ya migrada y con documentos de T4 creados con la rama (F-1 a F-11): un lote completo, uno con costo incompleto, uno revertido, una merma y un consumo interno.

- **V-1. `api` de `main` sin `DATABASE_ALLOW_NEWER_SCHEMA`.** Esperado: termina con `DATABASE_NEWER_THAN_CODE` (migración `20261203120200_inventario_produccion`) y un código distinto de 0.
- **V-2. `api` y `inventory-manager` de `main` con la variable.** Esperado, según la nota nueva de §6:
  - arranca;
  - la lista, el detalle y el Kardex muestran los lotes, las mermas y los consumos como documentos, sin los datos del lote ni la marca;
  - una compra y un ajuste con `main` funcionan e insertan `cost_incomplete = 0`;
  - el usuario Cocina se comporta como en V-3 del PR 1 (503 al leerlo): §6 sigue vigente.
- **V-3. La `api` de `main` revierte un lote** sin revertir y una merma (R-Q5). Se registra el resultado: el total de su reversión frente al del lote, las existencias y los CPP, y que no se crea una fila en `inventory_production`.
- **V-4. Volver a avanzar** con la `api` de la rama sin la variable. Esperado:
  - arranca;
  - el detalle del lote revertido por `main` muestra "Revertido por #N", y la reversión es visible para Cocina;
  - los datos del lote y la marca siguen ahí;
  - `inventory:verify` da 0, como pide la nota de §6.
- **V-5. §6 tal como está escrito.** Se sigue la nota de `inventario_produccion` palabra por palabra, sin pasos extra; cualquier paso que falte o sobre se anota como hallazgo de documentación. Se repite el procedimiento de roles de §6 (pasos 1 a 4) solo si V-2 muestra algo distinto de lo que se vio en el PR 1.
- **V-6. Imagen anterior.** Según la decisión 2: código fuente de `main` (A) o, además, las imágenes `api` de `main` y de la rama construidas en local (B).

### Pruebas responsive

360 × 800 (CA-27), 768 × 1024 y 1280 × 900, más una comprobación de desbordamiento a 1440 × 900. Pantallas:

- formulario del lote (vacío y con errores);
- vista previa (normal, con negativo, con inactivo, con costo incompleto y la casilla, con el error de la casilla, tras el 409 de receta cambiada);
- merma y consumo interno (vacíos, con error de motivo y con error de línea);
- lista de documentos (gerente y Cocina);
- detalle de lote (con costo incompleto y revertido), de merma y de reversión (gerente y Cocina);
- Kardex de la ficha con la entrada marcada.

En cada una: `scrollWidth` ≤ `clientWidth`, textos sin cortes en las capturas, tablas de consumo legibles a 360 y botones de al menos 44 px de alto ("Registrar lote", "Corregir", "Registrar").

### Pruebas de accesibilidad (CA-27)

- **A-1. axe-core** 4.10.2 por CDP en Chrome sin interfaz, a 360 y 1280 px, en todas las pantallas de la sección anterior y sus estados de error (decisión 1). Esperado: 0 violaciones.
- **A-2. Teclado.** Orden lógico en los dos pasos del lote: campos → "Vista previa"; avisos → casilla de confirmación → "Registrar lote" → "Corregir". En la merma: motivo, nota, líneas y "Registrar". Foco visible en todos, sin trampas de foco, y foco o resumen de errores enlazado tras un 409 o un 422. Se toman `activeElement` y el estilo del foco.
- **A-3. Sin JavaScript.** Con un cliente HTTP que envía los formularios como un navegador (CDP con `setScriptExecutionDisabled` bloquea la sonda, como se vio en el PR 1):
  - el lote en los dos pasos, con "Corregir" y con el 409 de costo incompleto;
  - la merma con un error y su corrección;
  - la reversión.
- **A-4. Semántica.** Un solo `h1`; tablas de consumo con `caption` o encabezado y `th` con `scope`; los avisos (negativo, inactivo, costo incompleto) con texto y no solo color, e iconos con `aria-hidden`; la casilla con su `label`; "Registrar lote" y "Corregir" como `button` del formulario.
- **A-5. Errores asociados.** `aria-invalid` y `aria-describedby` apuntan a un `id` existente en cada error de campo, de línea y de la casilla, y el resumen enlaza a cada uno.

### Pruebas UX/UI

`_stich_source_/` no tiene diseños del admin. La referencia es el sistema visual vigente del admin (parciales y tokens):

- el lote, la vista previa y los formularios usan los parciales y clases existentes (`notice`, formularios con líneas y tablas de documentos);
- el parcial nuevo `submit-secondary.html` sigue los tokens del `@theme`, sin colores ni espaciados nuevos;
- capturas a 360 y 1280 px.

### Pruebas de rendimiento

Solo informativas, sin umbral bloqueante (`rendimiento.md`):

- tiempo de la vista previa y del registro de un lote con 40 ingredientes (el máximo del plan: 41 filas), y de una merma de 50 líneas (mediana de 20 peticiones);
- tiempo de la lista de documentos de Cocina con el alcance sobre 500 documentos;
- llamadas a la API por paso del lote en el admin;
- errores en los logs.

### Seguridad y logs

- **S-1.** Tras F, N y P, se buscan en los logs de `api` y de `inventory-manager` las notas capturadas (con un marcador único) y los costos de los documentos. Esperado: ninguno; solo ids, tipos y contadores.
- **S-2.** Los errores 409 y 422 usan el formato común `{error}` y no exponen SQL, trazas ni datos internos.

### Pruebas de regresión

- **T-1. Calidad del código.** Desde `restaurante/`: `npm run build:css`, `npm run typecheck`, `npm run lint` (0 errores y 0 avisos) y `npm test` (las tres apps completas). Se anotan los conteos y la duración de cada archivo tocado: ninguno de más de 20 s (`testing.md`).
- **T-2. Pruebas permanentes frente a `testing.md`.**
  - Las nuevas y las ampliadas son funcionales y no están duplicadas, usan `listenLocal` y no llevan el sufijo `qa-req-f-*`.
  - Las dos pruebas del PR 1 modificadas cambian solo por el comportamiento aprobado (Cocina ya lee documentos de T4).
  - La cadena real de `admin-inventory-e2e.test.ts` solo añade el lote.
- **R-1. T1 a T3 en el navegador**, con el administrador, sobre la copia migrada: catálogo, recetas (guardar y cerrar), proveedores, saldo inicial, compra, ajuste, devolución, reversión de T3 y Kardex de la ficha.
- **R-2. PR 1:** Existencias, Por reordenar, el aviso de la cabecera (también en las pantallas nuevas del lote y de la merma) y los umbrales; las lecturas de Cocina del PR 1 sin cambios.
- **R-3. Resto del admin:** productos de los dos negocios, página, usuarios, cuenta, bot y cotizador.
- **R-4. Landings:** `/`, `/molotes` y `/birria` en 200 con el contenido de la `api` de la rama.
- **R-5. Bot:** suite de `api` en verde y el webhook sin cambios en el diff.
- **R-6. Diff fuera de lo esperado.** Se revisan los consumidores según el blast radius de CodeGraph de `listDocuments`, `KardexDocument`, `insertDocument` y `reverseDocument`, y los dobles de la API de `inventory-manager`.
- **R-7. Documentación.** `arquitectura.md`, `README.md` y `despliegue.md` (§6, restauración y respaldos) frente a lo observado. Se comprueba que los scripts de respaldo vuelcan la base completa, de modo que `inventory_production` entra sin cambiarlos, como dice el texto.

### Pruebas automatizadas

- **Existentes:** toda la suite (T-1).
- **Sondas temporales** (decisión 1), en `scratchpad/q052b/`:
  - la matriz P-1 y la búsqueda de claves de P-2;
  - los checksums y volcados de M-2;
  - la concurrencia C-1 a C-4;
  - la sonda del core de N-14;
  - el recorrido con CDP y axe.

  Se ejecutan importando los paquetes del checkout o de la copia de `main`, y se borran al terminar. No se añade ninguna prueba al repositorio. Si una sonda encuentra un defecto sin cobertura, se propone la prueba más barata en el QA Report.

### Pruebas en navegador

- Chrome sin interfaz con CDP, para axe, teclado, desbordamiento y capturas (como en el PR 1).
- Claude in Chrome, en una pestaña nueva que se cierra al terminar, para revisar lo visual a 360 y 1280 px. Si no responde tras 2 o 3 intentos, lo visual queda con las capturas de CDP; ningún CA depende solo de esa revisión.

### Evidencia requerida

- Salidas y códigos de salida de `build:css`, `typecheck`, `lint` y `test`, con los conteos y las duraciones.
- Para F-1 a F-12: los movimientos, las existencias y los CPP leídos de la base y de la API.
- Tabla de P-1 con el estado y el código de cada ruta y rol, y el resultado de P-2 (claves prohibidas encontradas: 0).
- Resultados de C-1 a C-4 por repetición.
- Conteos, checksums y volcados de M-2, antes y después; columnas de `information_schema` (M-1); salida de M-3.
- Salidas de `inventory:verify` (F-13, M-5 y V-4).
- Logs de arranque de V-1, V-2 y V-4, y lo observado en V-3.
- HTML relevante, capturas, `scrollWidth`, `activeElement` y el resultado de axe por pantalla y ancho.
- Búsqueda en los logs (S-1).
- Comprobación final de la limpieza.

### Criterios de aprobación

- CA-1 a CA-9, CA-19 (documentos y aviso), CA-20 (documentos), CA-23, CA-24, CA-25 (lote y compra), CA-27 y CA-28 en PASS con evidencia.
- P-1 sin ninguna ruta abierta de más y P-2 sin claves de costo.
- C-1 a C-4 exactos en todas las repeticiones, con `inventory:verify` en 0.
- M-1 a M-5 sin pérdida de datos.
- V-1 a V-5 según §6, o con sus diferencias documentadas y aceptadas por el usuario.
- `build:css`, `typecheck`, `lint` y `test` en verde.
- Ningún defecto BLOCKER ni CRITICAL, y los MAJOR decididos por el usuario.
- Limpieza comprobada:
  - las bases `restaurante_test_qa052b_*` borradas, tras confirmar el prefijo (`SHOW DATABASES LIKE 'restaurante\_test%'`);
  - el usuario temporal de MySQL borrado (`mysql.user` en 0 para ese nombre);
  - sin procesos ni puertos ocupados (3101 a 3106, Chrome sin interfaz y `vitest`);
  - `git worktree list` solo con el checkout, sin tocar los cambios sin commit;
  - `scratchpad/q052b` borrado, con la copia de `main`, sus `node_modules`, las sondas, axe, las capturas y los logs;
  - las imágenes de Docker de V-6 borradas, si se construyeron;
  - la pestaña de Claude in Chrome cerrada.

### Decisiones que se piden con la aprobación del plan

Las autorizaciones del QA del PR 1 no se dan por vigentes: se vuelven a pedir.

1. **Sondas, Chrome sin interfaz y axe-core.**
   - Escribir y ejecutar las sondas en `scratchpad/q052b/`, fuera del repositorio, y borrarlas al terminar.
   - Descargar `axe-core` 4.10.2 con `npm pack` al scratchpad (sin tocar ningún `package.json`), comprobar su sha256 y ejecutarlo por CDP en un Chrome sin interfaz.

   Sin esa autorización, axe se ejecutaría sobre jsdom (sin reglas de color ni de viewport) y CA-27 quedaría parcial.
2. **Imagen anterior (V-6):**
   - **A (recomendada):** solo el código fuente de `main` desde una copia con `git archive`, como en el PR 1.
   - **A + B:** además, construir en local las imágenes `api` de `main` y de la rama (unos minutos cada una) y borrarlas al terminar.
3. **Usuario temporal de MySQL.** ¿Se autoriza crear y borrar un usuario MySQL temporal (`qa052b_migrator`) con exactamente los permisos del migrador de producción (`SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES`), limitado a las bases `restaurante_test_qa052b_*`? Importa más que en el PR 1, porque la migración crea 3 FK y necesita `REFERENCES`. Si no se autoriza, M-1 y M-2 se ejecutan con el usuario DDL de pruebas, y el permiso `REFERENCES` queda como revisión estática.
4. **Vuelta atrás que revierte un lote (V-3, R-Q5).** La nota nueva de §6 dice que la `api` anterior "puede revertirlos". ¿Se ejecuta V-3, en la que la `api` de `main` revierte de verdad un lote y una merma sobre la copia de QA?
   - **Recomendado:** sí. Es la única forma de comprobar que, al volver a avanzar, la rama lee esa reversión y que `inventory:verify` sigue en 0.
   - Si no, V-3 queda como revisión estática del código de `main`, y R-Q5 queda sin evidencia.
5. **Datos de prueba en el Kardex de la copia.** Las pruebas F, N, P, C y V escriben documentos reales (lotes, mermas, consumos, compras y reversiones) solo en bases `restaurante_test_qa052b_*`, que se borran al terminar. ¿Se autoriza? Sin esto no se pueden ejecutar F, C ni V.

**Aprobación (2026-12-02), citas textuales del usuario:**

- **Plan:** "Apruebo el plan de QA".
- **Decisión 1:** "Sí, autorizo (Recomendado)".
- **Decisión 2:** "A: solo código de main (Recomendado)" (sin construir imágenes Docker).
- **Decisión 3:** "Sí, autorizo (Recomendado)". El usuario se borra al terminar y se comprueba el borrado.
- **Decisión 4 (reversión con la `api` de `main`, V-3):** "Sí, ejecutarla (Recomendado)".
- **Decisión 5 (documentos solo en bases `restaurante_test_qa052b_*`):** "Sí, autorizo (Recomendado)". Nunca en desarrollo ni en producción; las bases se borran al terminar.

NotebookLM: en esta sesión no hay herramientas MCP de `notebooklm`, así que no se consultó. El plan se basa en el ticket, el diff, CodeGraph y las reglas del proyecto.

## QA Report — PR 2

### Ronda

1 (2026-12-02), sobre el checkout con los cambios sin commit de `feature/REQ-F-052-operacion-diaria-inventario-lotes` (base `6399f56`).

**Entorno:**
- MySQL 8.4 local, con las bases `restaurante_test_qa052b_main` (copia con datos de T3 y del PR 1), `_fresh`, `_shadow` y `_conc` (concurrencia y rendimiento).
- Código de `main` exportado con `git archive` y su propio cliente de Prisma.
- `api`, `inventory-manager` y `landing-pages` arrancados con un entorno explícito (`env -i`, sin `api/.env`) en los puertos 3101 a 3105.
- Usuarios de QA: administrador, gerente, Cocina y editor con Molotes.
- Chrome sin interfaz con CDP en el puerto 9301.

### Pruebas ejecutadas

| ID | Acción | Resultado |
| --- | --- | --- |
| T-1 | `npm run build:css`, `typecheck`, `lint` y `test` desde `restaurante/` | Los cuatro con código 0. `lint` sin errores ni avisos (`check-private-data`: 924 archivos, sin datos privados). Pruebas: api, 57 archivos y 1294; landing-pages, 65 y 920; inventory-manager, 20 y 320. Duración de los archivos tocados: entre 0.1 y 4.1 s (`prisma-inventory-kardex` 4.1 s, `admin-inventory-e2e` 3.4 s). PASS |
| T-2 | Revisión de las pruebas nuevas y modificadas | 14 casos `it` nuevos o renombrados, todos funcionales y con nombre de dominio, sin el sufijo `qa-req-f-*` y sin `callback()`. Las 2 pruebas del PR 1 cambian solo por el comportamiento aprobado (Cocina ve «Documentos»). Los cambios en `inventory-kardex-views` solo añaden `costIncomplete` y `production` a los datos de prueba. PASS |
| M-1 | `migrate deploy` de la rama sobre una base vacía con `qa052b_migrator` (permisos del migrador de producción) | 10 migraciones aplicadas y `migrate status` al día. `cost_incomplete` `tinyint(1)` NOT NULL DEFAULT 0. `inventory_production` con `utf8mb4_es_0900_as_cs`, 3 FK (`RESTRICT` al borrar, `CASCADE` al actualizar), 2 índices y PK `document_id`. El permiso `REFERENCES` alcanza. PASS |
| M-2 | Copia cargada con el código de `main`: `migrate deploy` y `inventory:seed-dev`; usuarios editor, gerente y Cocina; umbrales en 2 artículos; compra, ajuste, devolución y reversión con la `api` de `main`. Después, `CHECKSUM TABLE … EXTENDED`, volcado de `inventory_document` y `migrate deploy` de la rama con el migrador | La migración se aplica sin error (INSTANT con 11 filas, FK con datos). De las 28 tablas, 26 conservan su checksum. Solo cambian `_prisma_migrations` (pasa de 9 a 10 filas) e `inventory_document` (columna nueva): el volcado de sus columnas anteriores es idéntico y sus 11 filas tienen `cost_incomplete = 0`. `inventory_production` queda vacía. PASS |
| M-3 | `prisma migrate diff --from-migrations … --to-schema … --exit-code` con base sombra | «No difference detected». PASS |
| M-4 | Colación | `migrations-collation` en verde (T-1) y la colación leída en M-1. PASS |
| M-5 | `inventory:verify` tras migrar | `inventory_verify_ok` (20 artículos, 13 movimientos, 11 documentos). PASS |
| F-1 | CA-1 con Salsa QA: rendimiento 2.000, Tomate 1.500 (CPP 20) y Chile 0.500 (CPP 40); 2 tandas y real 3.800 | Vista previa: esperado 4.000, consumo 3.000 y 1.000, entrada 26.3158 y valor 100.0000. Documento #13: salen −3.000 a 20.0000 y −1.000 a 40.0000, entra 3.800 a 26.3158, total 100.0000. `production` con tandas 2.000, esperado 4.000, real 3.800 y versión 1. Fila en `inventory_production` (13, 25, 4, 2.000, 4.000, 3.800). Ningún documento `produccion` sin su fila. PASS |
| F-2 | Lote completo en el admin (HTTP, sin JS): formulario → vista previa → «Corregir» → tandas cambiadas → vista previa → «Registrar lote» → reenvío | «Corregir» conserva lo escrito y la misma `requestId`. El registro da 303 a `/documentos/45?ok=created`. Reenviar el mismo formulario lleva al mismo #45. Se creó 1 documento. El detalle muestra la sección «Lote de producción». PASS |
| F-3 / N-3 | CA-2: tandas 9999999999.999 (consumo que no cabe) y consumo que redondea a 0 | 422 en `batches` («supera el máximo que se puede guardar» / «menor que 0.001: aumenta las tandas»), en la vista previa y en el registro. Mismo total de documentos y misma existencia de Tomate. PASS |
| F-4 | CA-3: Intermedio sin receta | 409 `NO_ACTIVE_RECIPE` en la vista previa y en el registro, con un mensaje que lo explica. PASS |
| F-5 | CA-4: Comino 5 kg con una receta de 6 kg | La vista previa marca `negative` y `balanceAfter −1.000`. Tras registrar: −1.000, «crítico» y `negative` en Existencias, y suma en el resumen de la cabecera. El admin muestra «Alguna existencia quedará negativa» y «⚠ Quedará negativa». PASS |
| F-6 | CA-5: Ajo sin CPP (con costo de referencia: DT-T4-6) y Chile | Vista previa: `missing ["Ajo QA"]`, entrada 10.5263 y valor 40.0000. Sin confirmar: 409 `INCOMPLETE_COST_UNCONFIRMED` con `missing`, y nada escrito. Confirmado: 201, `costIncomplete` en el documento, entrada 3.800 a 10.5263, y el Kardex de la ficha marca la entrada. Lote sin ningún costo (Hierba no inventariable sin referencia): entra 2.000 a 0.0000 con la marca. En el admin: aviso con el nombre, casilla con `label`, 409 con el error en la casilla (`aria-invalid` y `-error` enlazado en el resumen), y registro al marcarla. PASS |
| F-7 | CA-6: Enchilada usa 1.000 de Salsa QA | Sale −1.000 de Salsa a 26.3158 y entra a 26.3158. Tomate y Chile no cambian. PASS |
| F-8 | CA-7: merma `caducidad` de Tomate 1.500 (CPP 20) y Chile | Salen 1.500 a 20.0000 y 0.100 a 40.0000. El documento guarda el motivo, la nota y el autor. Una línea de 0.1 caja sale 1.000 kg. Una merma de Ajo sin CPP sale sin costo (`unitCost null`). Un solo motivo en la cabecera y ningún campo de motivo por línea, en la API (`lines.0.reason`: campo desconocido) y en el admin. PASS |
| F-9 | CA-8: consumo interno | `comida_personal`, `prueba` y `otro` con nota dan 201. Un motivo de merma da 422 en `reason`, y `otro` sin nota, 422 en `note`. PASS |
| F-10 | CA-9: el gerente revierte el lote #13, y el administrador revierte una merma y un consumo | Vista previa de la reversión con las cantidades y `negative` en Salsa. Reversión #25: entran 3.000 a 20.0000 y 1.000 a 40.0000, sale 3.800 a 26.3158, total 100.0000 (igual al lote). El original muestra `reversedById 25`. Segundo intento: 409 `ALREADY_REVERSED`. Revertir la reversión: 409 `REVERSAL_NOT_REVERSIBLE`. La merma vuelve a 20.0000 aunque el CPP de Tomate ya sea 26.3158; la merma sin CPP vuelve sin costo; el consumo vuelve a 40.0000. En el admin, «Revertir» lleva a «Revertido por #49» y el botón desaparece. PASS |
| F-11 / N-11 | CA-23: la misma clave en lote, merma y consumo | 201 y luego 200 `replayed: true` con el mismo id. La misma clave con otro cuerpo: 422 `IDEMPOTENCY_KEY_REUSED`. La misma clave con otro usuario crea su propio documento. Admin: el reenvío del lote, de la merma y del consumo (gerente y Cocina) lleva al mismo documento. PASS |
| F-12 | Filtros `tipo=produccion`, `merma`, `consumo_interno` y `reversion` (gerente) | 200, solo con ese tipo. La lista marca «Costo incompleto». PASS |
| F-13 | `inventory:verify` con la rama | 0 tras F-1 a F-11 (40 artículos, 60 movimientos y 40 documentos), tras P (52 documentos), tras V-4 (56) y tras R-1 (67). PASS |
| N-1 | Validación del lote | Tandas 0, negativas, con 4 decimales, texto o coma; real 0 y negativa; nota de 401; campo desconocido: 422 con el campo, en la vista previa y en el registro. Sin `recipeVersionId`: 422 en el registro. Fecha (CA-24): mañana y hoy − 32 días dan 422 en `occurredOn`; hoy y hoy − 31 días dan 200. El admin limita la fecha con `min` y `max`. Nada escrito. PASS |
| N-2 | Artículo del lote | Insumo, Compuesto y no inventariable: 422 «Solo se registran lotes de Intermedios.». Inexistente: «El artículo no existe.». Texto: «Elige el Intermedio…». Intermedio inactivo: «El artículo está inactivo.». El selector del admin solo ofrece Intermedios activos. PASS |
| N-4 | Receta cambiada o cerrada entre los dos pasos | Versión nueva: 409 `RECIPE_VERSION_CHANGED` con `currentVersionId`. En el admin, la vista previa vuelve con la versión vigente y el aviso «La receta cambió…». Receta cerrada: 409 `NO_ACTIVE_RECIPE`. Nada escrito. PASS |
| N-5 | Costo que cambia entre los dos pasos | Vista previa incompleta y compra de Orégano antes del registro: se registra completo y sin la marca (sale a 20.0000), aunque llega la casilla marcada. El caso contrario no se puede provocar: al revertir la única compra, el CPP se conserva con existencia 0 (OBS-2), así que el lote sale completo. PASS (con OBS-2) |
| N-6 | Ingrediente inactivo (Comino) | `active: false` en la vista previa, aviso «La receta usa ingredientes inactivos… Se descuentan igual» y «Inactivo» en la línea. Se descuenta. PASS |
| N-7 | Real distinta de la esperada | 3.8/4 y 2.5/2: válidas; entra la real. PASS |
| N-8 | Ingrediente repetido | El editor de recetas lo rechaza (`lines.1.ingredient`: «Ingrediente repetido…»), así que la suma de D-SF-3 no se alcanza desde la app (OBS-3). N/A |
| N-9 | No inventariables | Pimienta (referencia 5.0000) sin movimiento: aporta su costo y la entrada es 45.0000, completa. Hierba sin referencia: lote «Costo incompleto». PASS |
| N-10 | Merma y consumo: casos negativos | Sin líneas, 51 líneas, cantidad 0 o con 4 decimales, Compuesto, no inventariable, unidad inexistente, motivo de la otra lista, `otro` sin nota, motivo dentro de una línea, fecha futura y sin motivo: 422 en su campo o línea, sin escribir. Dos líneas del mismo artículo: 201 (OBS-4). En el admin: errores en `note` y `lines.0.quantity`, con `aria-invalid`, `aria-describedby` válido y resumen enlazado, conservando lo escrito. PASS |
| N-12 | Reversión con negativo | La reversión del lote #13, con Salsa ya consumida, deja Salsa en −1.000 y la vista previa lo señala. PASS |
| N-13 | Rutas nuevas sin sesión o sin CSRF | Sin sesión: 401. Gerente o Cocina sin token: 403 `CSRF_INVALID`. Editor sin token: 403 `FORBIDDEN_ROLE` (el rol se comprueba antes que el CSRF). PASS |
| N-14 | Conteo no reversible | Core con el store en memoria: `CountNotReversibleError` sin escribir. API (con un documento `conteo` insertado por SQL en la base de QA): 409 `COUNT_NOT_REVERSIBLE` en la vista previa y en la reversión, sin crear ninguna. La vista no ofrece «Revertir» para `conteo` (`views/inventory-kardex.ts`, comprobado en el código). PASS |
| N-15 | API caída a mitad del lote | La vista previa y el registro del admin dan 503 «Servicio no disponible», sin un 500. Log `api_unavailable`. PASS |
| P-1 | Matriz de la API (141 combinaciones: 112 de Cocina y 29 del editor) | 0 discrepancias. **Cocina:** 200 en las 20 lecturas abiertas (existencias, reorden, recetas, opciones, documentos con filtros T4, `proveedor`, `pagina=2` y el detalle de T4 y de sus reversiones). 422 con `tipo` de T3. 403 `FORBIDDEN_ROLE` en el detalle de una compra, un ajuste, un saldo, una devolución y en las reversiones de T3, en la vista previa de la reversión y en las reversiones, en las devoluciones y en el resto del inventario, los usuarios y el bot. 403 `FORBIDDEN_BUSINESS` en productos, página y cotizador. Los cuerpos son solo `{error}`. Escrituras de Cocina: vista previa 200, lote 409 sin confirmar y 201 confirmado, merma y consumo 201, repeticiones 200 `replayed`. **Editor:** 403 en todas. Los checksums de las tablas, salvo `user`, son idénticos antes y después de los 403. PASS |
| P-2 | Claves de costo en el JSON de Cocina (34 respuestas, también 409, 422 y repeticiones) | 0 claves de importe (`cost`, `unitCost`, `avgCost`, `lastCost`, `value`, `total`, `totalCost`, `lineTotal`, `price`, `amount` y `entry`) y 0 cifras con 4 decimales. Solo `page.total` (cuenta de la paginación) y `costBasis`, siempre `null` en T4, que no son importes. El 409 de costo incompleto trae solo `missing` con nombres. Control con el gerente: 479 coincidencias (`avgCost`, `value`, etc.). PASS |
| P-3 | Admin por URL directa con Cocina | 200 en la lista, el detalle de T4 y de su reversión, y los tres formularios. 403 «Sin permiso» en 21 GET: documentos de T3, `/revertir`, `/devolver`, formularios de T3, artículos, ficha, proveedores, categorías, usuarios, bot, productos, página y cotizador. Los POST a `/revertir` dan 403; los de los formularios de T3 y `/devolver`, 400 sin efecto (OBS-7). Checksums idénticos. Navegación: Recetas, Existencias, Por reordenar y Documentos. Lista sin «Total» ni filtro de proveedor, con solo las acciones de T4. PASS |
| P-4 | HTML de Cocina sin costos | Lista, detalle (lote, lote incompleto, reversión, merma y consumo), vista previa (columnas: Ingrediente, Consumo, Existencia resultante y Aviso), 409 y detalle tras registrar: sin `$`, CPP, Valor, Importe, Total, Costo unitario ni cifras de dinero. Sin «Revertir» y sin enlaces a la ficha. Sí aparece «Costo incompleto» con los nombres, como pide CA-19. **Excepción:** el texto de ayuda de los formularios de merma y consumo interno menciona el CPP y los importes (DEF-001). PASS (con DEF-001) |
| P-5 | Cambio de rol de Cocina con la vista previa abierta | El registro posterior lleva a `/acceso?…&expirada=1` y no escribe nada. PASS |
| C-1 | CA-25: lote y compra simultáneos del mismo insumo (2 tandas de 20 repeticiones) | 40 de 40 exactos: existencia 13.000; CPP del insumo 23.3333 y entrada del Intermedio 46.6666 (2 × 23.3333), que corresponden al orden compra → lote. Ningún 503. `inventory:verify` en 0 (OBS-5). PASS |
| C-2 | Mismo envío ×3 en paralelo (lote, merma y consumo) | 40 de 40: un 201 y dos 200 `replayed` con el mismo id. 0 claves de idempotencia duplicadas en la base. PASS |
| C-3 | Dos reversiones simultáneas del mismo lote | 40 de 40: 201 y 409. Ningún documento con dos reversiones. PASS |
| C-4 | Lote y merma simultáneos del mismo ingrediente | 40 de 40: existencia exacta (−3.000). `inventory:verify` en 0 (520 movimientos y 360 documentos). PASS |
| V-1 | `api` de `main` sin la variable | `database_init_failed` `DATABASE_NEWER_THAN_CODE` (`20261203120200_inventario_produccion`), código 1. PASS |
| V-2 | `api` e `inventory-manager` de `main` con `DATABASE_ALLOW_NEWER_SCHEMA=true` | Arranca (`database_newer_than_code_allowed`). La lista (52 documentos con `produccion`, `merma` y `consumo_interno`), los detalles y el Kardex responden 200, sin `production` ni `costIncomplete`. Compra y ajuste con `main`: 201, con `cost_incomplete = 0` en la base. Cocina entra y se listan los usuarios (`main` ya incluye el PR 1). Las rutas de T4 no existen en `main` (404 y 405). Las 7 pantallas del admin de `main` dan 200, sin los datos del lote. PASS |
| V-3 | La `api` de `main` revierte el lote #17 (Adobo: total 45.0000 con un no inventariable) y la merma #47 | 201 y 201. El lote vuelve con Chile +1.000 a 40.0000 y Adobo −1.000 a 45.0000, pero con un total de **85.0000** (suma de las dos líneas), distinto de los 45.0000 del lote (OBS-1). No se crea ninguna fila en `inventory_production` (14 → 14) y `cost_incomplete = 0`. Ejecutado (decisión 4) |
| V-4 | Volver a la rama sin la variable | Arranca. El lote #17 muestra `reversedById 55` y conserva `production`. El #15 conserva la marca y la cantidad real. Cocina ve la reversión #55 (`reversesDocumentId 17`) y la de la merma, y las dos están en su lista. El admin muestra «Revertido por #55». `inventory:verify` da 0. PASS |
| V-5 | La nota de §6 tal como está escrita | Aditiva y sin pasos: es correcta. Tras volver a avanzar, `inventory:verify` da 0, como pide la nota. Hallazgo de documentación: no dice que la reversión de un lote hecha por la versión anterior lleva otro total (OBS-1). No hizo falta repetir el procedimiento de roles. PASS |
| V-6 | Imagen anterior | Opción A (decisión 2): código fuente de `main`. No se construyó ninguna imagen. PASS |
| A-1 | axe-core 4.10.2 por CDP | **0 violaciones en 108 combinaciones**: 27 pantallas y estados × 4 anchos (360, 768, 1280 y 1440). Pantallas: formulario del lote, 422, vista previa normal, con negativo e inactivo, incompleta, 409 de la casilla, 409 de receta cambiada, merma y consumo (formulario y 422), lista, detalles, ficha con Kardex y «Revertir» (gerente); lista, formulario, vista previa incompleta, 409, 422 de merma, detalles y 403 (Cocina). Un `h1` por página. PASS |
| A-2 | Teclado (CDP, Tab, 360 px) | Orden lógico: saltar al contenido, cabecera, navegación, aviso de reposición, «Volver», Intermedio, tandas, cantidad real, fecha, nota y botón. Tras el 409, el foco va al resumen de errores, y Tab sigue con el enlace del error, la tabla con desplazamiento, la receta, la casilla y los botones. Foco visible: `outline` sólido de 2 px `rgb(234,179,8)`. La casilla usa un anillo blanco de 2 px, visible en la captura (como OBS-4 del PR 1), y la barra espaciadora la marca. «Registrar lote», «Corregir» y «Cancelar» miden 44 px. PASS |
| A-3 | Sin JavaScript (cliente HTTP que envía los formularios como el navegador) | Lote en dos pasos con «Corregir», 409 de la casilla, 409 de receta, merma y consumo con error y su corrección, y reversión: todo funciona (F-2, F-6, N-4, N-10 y F-10). PASS |
| A-4/A-5 | Semántica y errores | Las tablas tienen `caption` y todos los `th` llevan `scope`. Los iconos ⚠ y • llevan `aria-hidden` (0 sin él). Los avisos usan texto. Hay `aria-current` en Inventario y Documentos. Los botones son `submit` del formulario. Los errores son `aria-invalid` con un `aria-describedby` que apunta a ids existentes, y el resumen enlaza a `#f-…`. PASS |
| S-1 | Logs de `api` e `inventory-manager` | 0 apariciones del marcador de las notas y 0 costos. Solo nombres de evento, rutas y contadores. El único `error` es el esperado de V-1. PASS |
| S-2 | Formato de error | 409 y 422 con `{error:{code,message,…}}`, sin SQL ni trazas. PASS |
| R-1 | T1 a T3 con la rama, con el administrador | Ajuste, compra, devolución, reversión y saldo inicial: 201. 35 pantallas del admin en 200 (y `/inventario` en 303): catálogo, ficha, edición, receta, cierre, categorías, recetas, versión, existencias, Por reordenar, documentos, detalle, devolver, revertir, los 6 formularios, proveedores, productos de los dos negocios, página, cotizador, usuarios, bot y cuenta. 0 errores en los logs. PASS |
| R-2 | PR 1 | El aviso de reposición aparece en las pantallas GET nuevas (lista, formularios y detalle), también para Cocina. Existencias y Por reordenar responden. El PR 1 no se tocó en la matriz (P-1). PASS |
| R-3 | Editor | 200 en sus productos y 403 en documentos y en el lote. PASS |
| R-4 | Landings de la rama contra la `api` de QA | `/`, `/molotes` y `/birria` en 200, cada una con su `title`. PASS |
| R-5 | Bot | Suite de `api` en verde (T-1) y el webhook no cambia en el diff. PASS |
| R-6 | Consumidores | `listDocuments` lo usa también `inventory-dev-seed` (`scope` es opcional). La semilla de la rama sobre una base nueva: 22 artículos y 7 documentos, `verify` en 0. Alcance de Cocina contra SQL: 42 de 42 en la copia y 320 de 320 en `_conc`. Las reversiones de documentos de T3 (#7, #11 y la de N-5) no aparecen. PASS |
| R-7 | Documentación | `arquitectura.md` y `README.md` coinciden con lo observado. `ops/backup/backup.sh` vuelca la base completa (`mysqldump --databases restaurante`), así que `inventory_production` entra sin cambiar los scripts, como dice `despliegue.md`. §6: ver V-5. PASS |
| Rend. | `_conc`, con 402 documentos; mediana de 20 | Vista previa de un lote de 40 ingredientes: 12.2 ms. Registro de ese lote: 136.8 ms. Merma de 50 líneas: 121.4 ms. Lista de Cocina (320 en su alcance): 9.3 ms; del gerente: 10.8 ms. Informativo. |
| Visual | Capturas CDP a 360 y 1280 (54) y Claude in Chrome (detalle #15 de Cocina en escritorio) | Usan los parciales, colores y tipografías del admin. La tabla de ingredientes a 360 px se desplaza dentro de su contenedor, como las tablas de T3, sin desbordar la página. La pestaña de Claude in Chrome se cerró. PASS |

### Criterios de aceptación

| CA | Estado | Evidencia |
| --- | --- | --- |
| CA-1 | PASS | F-1 y F-2 |
| CA-2 | PASS | F-3, N-3 y C-3 |
| CA-3 | PASS | F-4 y N-4 |
| CA-4 | PASS | F-5 |
| CA-5 | PASS | F-6 y N-9 (con 0.0000 sin ningún costo) |
| CA-6 | PASS | F-7 |
| CA-7 | PASS | F-8 y N-10 |
| CA-8 | PASS | F-9 y N-10 |
| CA-9 | PASS | F-10, N-12, P-1 (Cocina recibe 403 al revertir) y P-3 (sin «Revertir») |
| CA-19 (documentos y aviso) | PASS | P-2 (JSON) y P-4 (HTML). DEF-001 es texto de ayuda, sin cifras ni columnas |
| CA-20 (documentos) | PASS | P-1 y P-3 |
| CA-23 | PASS | F-11, N-11 y C-2 |
| CA-24 | PASS | N-1 (lote) y N-10 (merma) |
| CA-25 (lote y compra) | PASS | C-1 (40 de 40) y `verify` en 0 |
| CA-27 | PASS | A-1 a A-5 y responsive |
| CA-28 | PASS | T-1, T-2, R-1 a R-7, M-1 a M-5 y V-1 a V-6 |

### Defectos encontrados

#### DEF-001 (PR 2)

- **Severidad:** TRIVIAL.
- **Criterio de aceptación afectado:** CA-19, solo en el texto; no hay cifras ni columnas.
- **Descripción:** en «Registrar merma» y «Registrar consumo interno», el texto de ayuda de las líneas que ve Cocina dice que cada línea sale «al costo promedio (CPP) vigente; sin CPP, sale sin costo» y habla de «importes con hasta 2» decimales. Cocina no ve costos ni captura importes. Es el mismo tipo de defecto que DEF-002 del PR 1.
- **Pasos para reproducir:**
  1. Iniciar sesión como Cocina.
  2. Abrir `/inventario/documentos/nuevo/merma` (o `…/consumo-interno`).
- **Resultado esperado:** textos acordes a lo que Cocina ve y captura.
- **Resultado actual:** el texto menciona el CPP y los importes.
- **Evidencia:** P-4 (única coincidencia de «CPP» en el HTML de Cocina, en esas dos pantallas).
- **Impacto:** cosmético. No expone ningún dato.
- **Recomendación:** ajustar esa ayuda según el rol, como se hizo con la introducción de Recetas en el PR 1.

#### Observaciones (no son defectos)

- **OBS-1.** Una reversión de un lote hecha por la `api` anterior (V-3) lleva como total la suma de las líneas (85.0000 frente a los 45.0000 del lote), porque esa versión no conoce DT-T4-5. La cadena del Kardex queda correcta (`verify` en 0) y la rama la lee bien. Es comportamiento de la versión anterior. Puede convenir añadirlo a la nota de §6 («la reversión de un lote hecha con la versión anterior puede mostrar otro total»).
- **OBS-2.** Con existencia 0, el CPP se conserva (regla de T3), así que «un ingrediente pierde su CPP entre la vista previa y el registro» no se puede provocar revirtiendo una compra. D-SF-2 se comprobó en el otro sentido (N-5).
- **OBS-3.** El editor de recetas rechaza ingredientes repetidos, así que la suma de D-SF-3 no se alcanza desde la app. Es inofensivo.
- **OBS-4.** Una merma o un consumo con dos líneas del mismo artículo se acepta, como los documentos de T3. El requisito no lo define.
- **OBS-5.** En C-1, las 40 repeticiones se aplicaron en el orden compra → lote, todas exactas. No se observó el orden contrario, que sí cubre la prueba permanente de MySQL.
- **OBS-6.** El aviso de reposición no sale en la vista previa ni en los errores del lote o la merma, porque son respuestas a un POST. Es la decisión aceptada en el PR 1 (pregunta 4).
- **OBS-7.** Como en el PR 1, un POST de Cocina a un formulario de T3 da 400 sin efecto (no 403). Los GET de esas pantallas dan 403.

### Regresión

Sin regresiones:

- suite completa, `typecheck` y `lint` en verde;
- T1 a T3 con escrituras reales y 35 pantallas del admin;
- landings en 200;
- matriz de permisos sin aperturas nuevas;
- migración sin pérdida;
- vuelta atrás funcional.

### Responsive

360 × 800, 768 × 1024, 1280 × 900 y 1440 × 900 en las 27 pantallas y estados de A-1: ningún desbordamiento horizontal (`scrollWidth` ≤ `clientWidth`) y botones de 44 px. La tabla de ingredientes se desplaza dentro de su contenedor a 360 px.

### Accesibilidad

axe en 0 en 108 combinaciones. Foco visible y orden lógico, foco en el resumen de errores tras un 409, errores asociados a su campo, línea o casilla, tablas con `caption` y `scope`, iconos ocultos a lectores, y todo funciona sin JavaScript.

### UX/UI

Las capturas a 360 y 1280 usan los parciales y tokens del admin. `_stich_source_/` no tiene diseños del admin.

### Performance

Ver «Rend.»: un lote de 40 ingredientes se registra en unos 137 ms, y las listas en unos 10 ms. Sin errores en los logs.

### SEO

No aplica (admin interno).

### Pendientes de revisión manual

Ninguno.

### Limpieza comprobada

- Bases `restaurante_test_qa052b_main`, `_fresh`, `_shadow` y `_conc` borradas: `SHOW DATABASES LIKE 'restaurante\_test%'` queda vacío. Solo quedan `restaurante` y `restaurante_shadow`, que no se tocaron.
- Usuario MySQL `qa052b_migrator` borrado: `mysql.user` queda en 0.
- Procesos detenidos: `api` (rama y `main`), `inventory-manager`, `landing-pages` y Chrome sin interfaz. Ningún puerto 3100–3160 ni 9300–9310 a la escucha, y ningún proceso `src/server.ts`, `vitest` ni `remote-debugging`.
- `scratchpad/q052b` borrado: copia de `main` con sus `node_modules`, sondas, axe-core, capturas, logs, perfil de Chrome y contraseñas de QA.
- `git worktree list` solo muestra el checkout. `git status` tiene las mismas 38 entradas de antes del QA; la única tocada es este ticket.
- Pestaña de Claude in Chrome cerrada; el grupo quedó vacío.
- El contenedor `restaurante-mysql-dev-1` sigue en marcha, como estaba antes del QA.

### Resultado final

QA_APPROVED

DEF-001 (TRIVIAL) no bloquea. El usuario decide si se corrige en este PR o queda como seguimiento.

## QA Action Plan — PR 3

Plan de senior-qa (Q1, 2026-12-03), sobre los cambios sin commit de `feature/REQ-F-052-operacion-diaria-inventario-conteos` (base `7925545`). No se ha ejecutado ninguna prueba.

### Objetivo

Comprobar con evidencia que el PR 3 cumple los CA que le tocan:

- CA-13 a CA-17;
- CA-18 (conteos);
- CA-25 (conteo con una salida simultánea);
- CA-27;
- CA-28.

También hay que comprobar:

- DEF-001 del PR 2 corregido (CA-19 en la ayuda de merma y consumo interno), sin que Cocina vea costos en ninguna respuesta (JSON y HTML);
- la migración `inventario_conteos` sobre una copia con datos de T3, del PR 1 y del PR 2;
- la vuelta atrás a la `api` de `main` (`7925545`) según `despliegue.md` §6, con un conteo abierto y otro aplicado en la base;
- `inventory:verify` en 0 con conteos aplicados;
- que no haya regresión en T1 a T3, en los PR 1 y 2, en las landings, en el bot ni en el resto del admin;
- la documentación final y las 7 sustituciones de `.claude/CLAUDE.md` §8 y `.claude/agents/senior-fullstack.md`.

### Requisito bajo prueba

- **Requisitos y reglas:** RF-T4-4; RN-T4-4 y RN-T4-5; RN-T4-8 (fila "Conteos y ajustes"); RN-T4-9 (inmutabilidad y precisión).
- **Decisiones técnicas:** DT-T4-1 (exento de 50 líneas, tope de 500), DT-T4-3 (inactivos) y DT-T4-5 (total = Σ de los valores sin signo).
- **Casos límite del ticket:** conteo que lleva días abierto y artículo que entra en la categoría después de abrir.

El alcance lo ajustan las decisiones aprobadas con la implementación:

- la cantidad del movimiento es la diferencia guardada al capturar;
- aplicar sin diferencias deja el conteo `aplicado` con `documentId` nulo;
- los inactivos se rechazan al capturar y, en su línea, al aplicar;
- el tope de 500 se impone al capturar y al aplicar;
- aplicar no lleva `Idempotency-Key`: se resuelve por el estado del conteo;
- el formulario de revisión tiene límites propios: 1504 campos y 1 MiB.

Fuera del PR 3 (solo como regresión): CA-1 a CA-12, CA-19 a CA-24 y CA-26.

### Criterios de aceptación

| CA | Pruebas |
| --- | --- |
| CA-13 | F-1, N-1, C-2, C-3 |
| CA-14 | F-2, F-3, N-2 |
| CA-15 | F-4, N-4, N-5 |
| CA-16 | F-5, C-1 |
| CA-17 | F-6, F-7, F-8, N-6, C-4, C-5 |
| CA-18 (conteos) | P-1, P-3 |
| CA-19 (DEF-001 y regresión) | P-2, P-4 |
| CA-25 (conteo) | C-1, C-7 |
| CA-27 | A-1 a A-5 y las pruebas responsive |
| CA-28 | T-1, T-2, R-1 a R-9, M-1 a M-5, V-1 a V-6 |

### Riesgos identificados

- **R-Q1. Límites del cuerpo de la revisión.** El admin lee la revisión con 1 MiB y 1504 campos, pero la `api` la recibe con `COUNT_BODY_LIMIT` = 256 KiB (`inventory-count-routes.ts`). El "Implementation Result" dice que los dos límites son de 1 MiB.
  - Con 500 diferencias y notas de 400 caracteres en ASCII, el JSON ronda los 230 kB: cabe.
  - Con notas con acentos (2 bytes en UTF-8), el JSON supera los 256 KiB aunque el formulario quepa en 1 MiB (los acentos ocupan 6 bytes codificados en el formulario).
  - Hay que ver qué recibe el usuario en ese caso: el 413 de la `api` llega al admin como un error no previsto. Se comprueba si se pierde lo escrito y si se escribe algo (N-9).
- **R-Q2. Artículo capturado que después se inactiva (DT-T4-3).**
  - Al aplicar, su línea da 422 en `lines.N.item`.
  - La captura ya no lo ofrece (`scopeItems` filtra los inactivos), así que su captura no se puede vaciar desde la pantalla.
  - Hay que ver si el conteo tiene salida (reactivar, cancelar) y qué le dice la pantalla al usuario (N-7).
- **R-Q3. Errores por índice.**
  - `applyCount` nombra los errores `lines.N` según el orden de las diferencias por nombre.
  - El admin pinta la revisión en el orden del detalle.
  - Si se renombra un artículo entre la revisión y el envío, el orden puede cambiar y el error caer en otra línea. Los motivos se asocian por `itemId`, así que no se mezclan; solo se puede desplazar el mensaje (N-8).
- **R-Q4. La teórica al capturar.**
  - `capture` lee la existencia sin bloquearla.
  - Una línea guardada sin cambios conserva su teórica.
  - Cambiar la cantidad o la unidad toma la existencia de ese momento.
  - Hay que probar esos tres caminos y un empaque que convierte a la misma cantidad base con otra unidad (F-3).
- **R-Q5. Costos del conteo (RN-T4-5).**
  - Un sobrante sobre una existencia ≤ 0, o sin CPP.
  - Un faltante que deja la existencia en negativo.
  - Que el último costo no cambie.
  - El total como Σ de valores sin signo.
  - Desbordes de `DECIMAL(13,3)` con cantidades extremas (F-5 y N-3).
- **R-Q6. Refactor `write()` → `writeIn()`.** Toca todas las escrituras del Kardex de T3 y T4, incluida la idempotencia con `IdempotencyRaceError`. Hace falta regresión real de compras, ajustes, lotes y reversiones (R-6 y R-8).
- **R-Q7. Concurrencia.**
  - Aperturas simultáneas, con la clave única `open_slot` y la carrera de `runOnce`.
  - Aplicar en paralelo con: aplicar, cancelar, capturar, una merma o una compra.
- **R-Q8. La `api` anterior con conteos en la base.**
  - Debe ver un documento `conteo` con sus movimientos y rechazar su reversión.
  - Puede escribir mermas mientras hay un conteo abierto; al volver a avanzar, CA-16 debe seguir valiendo.
- **R-Q9. Cocina y costos.**
  - Cocina no debe ver conteos ni documentos `conteo`.
  - `tipo=conteo` y el detalle de un Conteo deben darle 422 y 403.
  - DEF-001 cambió la heurística `costsHidden`: hay que ver que el gerente sigue viendo el texto con CPP y que Cocina no lo ve.
- **R-Q10. Logs.** Las notas, las cantidades y los nombres no deben aparecer en los logs de las rutas nuevas.

### Entorno de las pruebas

- **Base de datos.** MySQL 8.4 local (`restaurante-mysql-dev-1`), con bases propias `restaurante_test_qa052c_*` creadas con `TEST_ADMIN_DATABASE_URL`. Nunca la base de desarrollo ni la de producción.
- **Código de `main` (`7925545`).** Se exporta con `git archive` a `scratchpad/q052c/main`, sin worktrees y sin tocar el checkout ni sus cambios sin commit. Recibe una copia de `node_modules` y su propio `npm run db:generate`.
- **Código de la rama.** El del checkout.
- **Arranque.** `api`, `inventory-manager` y `landing-pages` de cada versión arrancan con un entorno explícito (`env -i`, sin `api/.env`), en los puertos 3101 a 3106. En cada arranque se comprueba con conteos de filas que la base es la de QA.
- **Navegador.** Chrome sin interfaz con CDP en el puerto 9301.
- **Usuarios de QA.** Administrador, gerente, Cocina y editor con Molotes. Las contraseñas se generan en la sesión y no se escriben en el ticket.
- **Datos.** Ficticios: `inventory:seed-dev`, más Tomate, Chile y Salsa (los de CA-1 y CA-16), una categoría con más de 50 artículos y otra con 501 para el tope.

### Pruebas funcionales

Contra la `api` y el `inventory-manager` de la rama, sobre la copia migrada de M-2. Cada prueba revisa la API, la pantalla y, cuando aplica, las filas de `inventory_count`, `inventory_count_line`, `inventory_document`, `inventory_movement` e `inventory_stock`.

- **F-1. Abrir (CA-13).**
  - Se abre un conteo de todo el inventario y otro de una categoría (tras cancelar el primero).
  - `POST` con `Idempotency-Key`: 201 y `Location`. La misma clave repetida: 200 con el mismo id.
  - `open_slot = 1` mientras está abierto.
  - Un segundo intento da 409 `COUNT_ALREADY_OPEN` con `countId`. En el admin, "Ir al conteo abierto #N" enlaza al abierto.
  - La lista muestra "Continuar el conteo #N".
  - Cancelado o aplicado, `open_slot` pasa a NULL y se puede abrir otro.
- **F-2. Captura paginada (CA-14).**
  - Categoría con 120 artículos con existencias (activos e inactivos, padres, Compuestos y no inventariables mezclados). Solo se ofrecen los activos con existencias de la categoría, de 50 en 50 (3 páginas: 50, 50 y 20), por nombre y luego por id.
  - Cada fila muestra la "Existencia de ahora" (no ciego).
  - "Guardar y seguir", "Guardar y revisar" y "Guardar" llevan a la página siguiente, a la revisión y a la misma página.
  - Lo capturado se conserva al volver a una página, y el detalle muestra la "Existencia teórica al capturar".
- **F-3. Lo capturado (R-Q4).**
  - Contar 0: válido, con una diferencia igual a −teórica.
  - Contar en un empaque (0.4 bulto de 25 kg = 10.000 kg): se guardan la cantidad y la unidad capturadas y la conversión.
  - Vaciar una cantidad ya capturada quita la línea.
  - Guardar sin cambios después de una merma conserva la teórica anterior. Cambiar la cantidad toma la existencia nueva.
  - La misma cantidad base con otra unidad (10 kg frente a 0.4 bulto) cuenta como un cambio, y se anota qué teórica queda.
- **F-4. Revisión y motivos (CA-15).**
  - La revisión lista solo las diferencias ≠ 0, cada una con su motivo y su nota, e indica cuántas líneas están sin diferencia.
  - Los cuatro motivos se aceptan, y `otro` con nota también.
  - Lo elegido se conserva tras un 422.
- **F-5. Aplicar y costos (CA-16 y RN-T4-5).**
  - CA-16 literal: teórica 12.000, contado 10.000, merma posterior de 3.000 y, al aplicar, existencia final 7.000 y un movimiento de −2.000 al CPP 20.0000.
  - Además, en el mismo conteo:
    - un sobrante de +1.500 entra al CPP vigente sin cambiarlo;
    - un sobrante sobre una existencia negativa (teórica −1.000, contado 0) entra al CPP vigente;
    - un artículo sin CPP queda "sin costo" (`unit_cost` NULL);
    - un faltante deja una existencia negativa (se permite).
  - En todos: `last_cost` sin cambios y `avg_cost` sin cambios.
  - El total del documento es la Σ de los valores sin signo.
  - Fecha del hecho: hoy en `BUSINESS_TIMEZONE`, con el servidor en `TZ=UTC` y cerca de la medianoche del negocio si se puede simular.
  - El documento lleva `actor_name` y el detalle trae `countId`. En el admin, el detalle del Conteo enlaza a su conteo y el conteo enlaza a su documento.
- **F-6. Conteo sin diferencias.** Todas las líneas iguales a la teórica: aplicar deja el conteo `aplicado` con `documentId` null, sin documento ni movimientos. La pantalla lo dice: "Sin diferencias: no se generó ningún documento.".
- **F-7. Cancelar (CA-17).** La confirmación cierra el conteo como `cancelado`, sin movimientos (checksums del Kardex iguales) y con `closed_by`.
- **F-8. Cerrado (CA-17).**
  - Aplicado: el detalle no ofrece capturar, revisar ni cancelar, y por URL directa las pantallas redirigen al detalle.
  - Contra la API: capturar y cancelar dan 409 `COUNT_CLOSED`; aplicar otra vez da 200 `replayed` con el mismo `documentId` y nada escrito.
  - Cancelado: capturar, aplicar y cancelar dan 409 `COUNT_CLOSED`.
  - En el admin, un 409 vuelve al detalle con el aviso.
- **F-9. Revertir un Conteo (`COUNT_NOT_REVERSIBLE`, CA-17).**
  - Con un Conteo real: la vista previa y la reversión dan 409 `COUNT_NOT_REVERSIBLE`, sin crear nada.
  - El detalle del documento no ofrece "Revertir".
  - En el admin, `/documentos/:id/revertir` (GET y POST) no revierte.
- **F-10. Más de 50 diferencias (DT-T4-1).** Un conteo con 120 diferencias genera un documento Conteo de 120 líneas, exento del máximo de 50, con la cadena del Kardex correcta.
- **F-11. Tope de 500.** Con la categoría de 501 artículos: se capturan 500; el 501.º da 422 en `lines` ("aplica este conteo y abre otro") y no se guarda nada de ese envío. Aplicar las 500 diferencias, con un motivo cada una, crea un documento de 500 líneas.
- **F-12. Artículo que entra en el alcance después de abrir (caso límite).** Con el conteo de una categoría abierto, un artículo cambia a esa categoría y otro se crea en ella con un saldo inicial. Los dos aparecen en la captura y se pueden contar y aplicar. Se anota también qué pasa con uno capturado que después sale de la categoría (sigue en el conteo y se aplica).
- **F-13. Lista de documentos.** Con el gerente, el filtro "Conteo" (`tipo=conteo`) solo trae Conteos, y el detalle muestra el tipo, las líneas y el enlace al conteo.
- **F-14. `inventory:verify`.** Se ejecuta con la rama tras F-1 a F-12, tras C y al final de V. Esperado: 0. Control: una existencia alterada en una copia aparte da 1.

### Pruebas negativas y casos límite

- **N-1. Abrir.** Una categoría inexistente, inactiva o con un id no numérico da 422 en `categoryId`. Un campo desconocido da 422. Sin CSRF, 403. La misma clave con otro cuerpo da error de clave reutilizada.
- **N-2. Captura.** Cada caso da 422 en su línea y no escribe nada del envío:
  - sin líneas, o 51 líneas;
  - un artículo repetido en el envío;
  - un id inexistente, un padre, un Compuesto o un no inventariable;
  - un artículo de otra categoría o inactivo;
  - una cantidad negativa, con 4 decimales, de texto, con coma o que desborda;
  - una unidad no convertible o de más de 30 caracteres;
  - un campo desconocido en la línea.

  Además: `pagina` = 0, `abc` o 999, y un id de conteo inexistente (404 `COUNT_NOT_FOUND`).
- **N-3. Aplicar con desborde.** Una diferencia cuyo valor o existencia resultante no cabe da 422 en su línea y no escribe nada: ni documento ni motivos, y el conteo sigue abierto.
- **N-4. Motivos (CA-15).** Cada caso da 422 en su línea y no escribe nada:
  - sin motivo;
  - un motivo de merma o de consumo;
  - `otro` sin nota, o con una nota solo de espacios;
  - una nota de 401 caracteres.

  El error se ve en el `select` o en el `textarea` de su línea, con `aria-invalid` y el resumen enlazado.
- **N-5. Cuerpo de aplicar.** Cada caso da 422 o 400 sin escribir nada:
  - `lines` que no es una lista, o con 501 elementos;
  - una línea sin `itemId`;
  - un campo desconocido;
  - un `itemId` que no está en el conteo (se ignora; se anota).

  Aplicar sin nada capturado da 422 "Captura al menos un artículo".
- **N-6. Estados imposibles.** Por URL directa, la captura y la revisión de un conteo cerrado redirigen al detalle, y la confirmación de cancelar también. En el admin, un formulario de revisión con `lines.500.note`, `lines.0.foo` o `action` distinto de `apply` da 400 sin llamar a la API.
- **N-7. Inactivo después de capturar (R-Q2).** Se captura un artículo con diferencia y después se inactiva. Esperado al aplicar: 422 en `lines.N.item` y nada escrito. Se registra:
  - qué muestra la revisión;
  - si la captura permite quitar esa línea;
  - que reactivarlo o cancelar el conteo son las salidas.
- **N-8. Renombrar entre la revisión y el envío (R-Q3).** Se renombra un artículo para que cambie el orden de las diferencias. El 422 debe caer en la línea correcta y los motivos no deben mezclarse.
- **N-9. Límites del cuerpo (R-Q1).** Con 500 diferencias:
  - notas de 400 caracteres ASCII, por el admin y por la API: se espera que se aplique;
  - notas de 400 caracteres con acentos: se registra qué límite salta (el del admin o el de la `api`), el código (413), lo que ve el usuario, si se conserva lo escrito y que no se escribe nada;
  - más de 1504 campos o más de 1 MiB en el admin: 413 sin llamar a la API.
- **N-10. Sesión y CSRF en las rutas nuevas.**
  - Sin sesión, 401. El orden es 401 → 403 `FORBIDDEN_ROLE` → CSRF 403.
  - Una petición desde otro origen a `POST …/revisar` del admin se rechaza (`assertSameOrigin`).
  - Un gerente al que se le cambia el rol a Cocina con la revisión abierta: el envío siguiente vuelve al acceso y no aplica nada.
- **N-11. La API caída u ocupada.** Al abrir, capturar, aplicar y cancelar desde el admin: 503 con lo escrito (o el aviso), sin 500 y sin escribir nada.

### Matriz de permisos (P)

- **P-1. API.** Una sonda recorre todas las rutas de `api/src/admin/router.ts`, enumeradas del router en ejecución, con las sesiones de Cocina, editor, gerente y administrador, y con el token CSRF válido en las escrituras. Esperado:
  - **Cocina:** 403 `FORBIDDEN_ROLE` en las 7 rutas de conteos, sin escribir nada; 422 en `GET documentos?tipo=conteo`; 403 en `GET documentos/:id` de un Conteo. El resto, igual que en el P-1 del PR 2.
  - **Editor:** 403 en todo el inventario.
  - **Gerente y administrador:** todo el inventario abierto, incluidos los conteos.
  - Los checksums de las tablas del inventario (sin contar `user`) no cambian con los 403.
- **P-2. JSON de Cocina sin costos (CA-19).** Se recorren en profundidad todas las respuestas de Cocina en las rutas abiertas, con datos de los PR 1 a 3 en la base (Conteos aplicados incluidos).
  - Claves prohibidas, como en el PR 2: `cost`, `unitCost`, `avgCost`, `lastCost`, `cpp`, `value`, `total`, `totalCost`, `lineTotal`, `price`, `amount` y `entry`.
  - También se buscan cifras con 4 decimales.
  - Control positivo con el gerente.
- **P-3. Admin por URL directa, con los 4 roles.**
  - Todas las rutas GET de `inventory-manager/src/routes.ts`, y los 5 POST de conteos con CSRF válido.
  - Cocina y editor: 403 "Sin permiso" en las 10 rutas de conteos, sin efecto en la base. La navegación de Cocina no tiene "Conteos" y la lista de documentos de Cocina no ofrece el filtro "Conteo".
  - Gerente y administrador: "Conteos" en la navegación y todas las pantallas en 200.
  - El resto de la matriz del PR 2, sin aperturas nuevas.
- **P-4. HTML de Cocina sin costos (CA-19 y DEF-001).**
  - En "Registrar merma" y "Registrar consumo interno" de Cocina, la ayuda no menciona CPP, "sin costo", importes ni costos unitarios.
  - El gerente sigue viendo la ayuda con el CPP.
  - Se repite la búsqueda de `$`, "CPP", "Valor", "Importe", "Total", "Costo unitario" y cifras de dinero en todas las pantallas de Cocina del P-4 del PR 2. Esperado: nada, salvo "Costo incompleto" con nombres.

### Concurrencia (C; CA-25)

Contra la `api` de la rama sobre una base propia (`_conc`), con peticiones en paralelo y **20 repeticiones por escenario**. En cada repetición se comprueba el resultado frente a los órdenes en serie posibles, y al final `inventory:verify` en 0.

- **C-1. CA-25: aplicar un conteo mientras ocurre una merma del mismo artículo.** Teórica 12.000, contado 10.000 y una merma de 3.000. Esperado en todas: existencia final 7.000 y un movimiento de −2.000 al CPP, con la cadena `seq` contigua.
- **C-2. Dos aperturas simultáneas** con claves distintas: un 201 y un 409 `COUNT_ALREADY_OPEN` con el id del abierto, y un solo conteo con `open_slot = 1`.
- **C-3. Dos aperturas simultáneas con la misma clave:** un solo conteo, con un 201 y un 200 de repetición (o el 409 con el mismo id, que se anota).
- **C-4. Aplicar ×2 en paralelo:** un 201 y un 200 `replayed`, con un solo documento Conteo.
- **C-5. Aplicar y cancelar en paralelo:** queda uno de los dos estados, coherente. Si se aplica, con su documento; si se cancela, sin movimientos. La otra petición da 409.
- **C-6. Capturar y aplicar en paralelo:** la captura entra antes (y la aplicación la incluye) o da 409 `COUNT_CLOSED`. Nunca se aplica a medias.
- **C-7. Aplicar un sobrante mientras ocurre una compra del mismo artículo:** existencia exacta, y el CPP igual al de uno de los dos órdenes en serie.

Si aparece un `INVENTORY_BUSY` (503), se anota cuántas veces y se comprueba que no escribió nada.

### Migraciones (M)

- **M-1. Desde cero.** `migrate deploy` de la rama sobre una base vacía, con el usuario de los permisos del migrador (decisión 3). Esperado:
  - 11 migraciones aplicadas y `migrate status` al día;
  - en `information_schema`, las dos tablas con la colación `utf8mb4_es_0900_as_cs`;
  - los índices únicos `open_slot` y `document_id`, y la PK (`count_id`, `item_id`);
  - las 4 FK `RESTRICT` al borrar y `CASCADE` al actualizar.
- **M-2. Copia con datos de T3 y de los PR 1 y 2.**
  - La base se crea con el `migrate deploy` de `main` y se carga con el código de `main`:
    - `inventory:seed-dev`;
    - usuarios administrador, editor, gerente y Cocina;
    - umbrales;
    - una compra, un ajuste, una devolución y una reversión;
    - un lote completo, uno con costo incompleto, una merma, un consumo y la reversión de un lote.
  - Antes de migrar: conteos de filas, `CHECKSUM TABLE … EXTENDED` de todas las tablas y un volcado ordenado de `inventory_document`.
  - `migrate deploy` de la rama con el usuario migrador. Esperado:
    - se aplica sin error;
    - todas las tablas anteriores conservan su checksum;
    - `_prisma_migrations` crece en 1;
    - las dos tablas nuevas quedan vacías.
- **M-3. Sin desfase.** `prisma migrate diff --from-migrations … --to-schema … --exit-code` con la base sombra `restaurante_test_qa052c_shadow`. Esperado: "No difference detected". `prisma format` realineó dos modelos: se comprueba que solo cambió el formato.
- **M-4. Colación.** La prueba `migrations-collation` en verde (T-1) y lo leído en M-1.
- **M-5. `inventory:verify`** sobre la copia recién migrada: 0.

### Vuelta atrás y `despliegue.md` §6 (V)

Sobre la copia de M-2 ya migrada, con un Conteo aplicado (con documento), un conteo aplicado sin diferencias, uno cancelado y uno **abierto** con líneas capturadas.

- **V-1. `api` de `main` sin `DATABASE_ALLOW_NEWER_SCHEMA`.** Esperado: `DATABASE_NEWER_THAN_CODE` (`20261203120300_inventario_conteos`) y código 1.
- **V-2. `api` e `inventory-manager` de `main` con la variable.** Esperado:
  - arranca;
  - la lista y el detalle de documentos muestran el Conteo con sus movimientos, sin el enlace al conteo;
  - el Kardex de la ficha lo muestra;
  - la reversión del Conteo da 409 `COUNT_NOT_REVERSIBLE` (en la vista previa y al revertir), sin escribir;
  - una compra, un ajuste y un lote con `main` funcionan;
  - Cocina, igual que en el PR 2.
- **V-3. Escribir con la `api` de `main` con el conteo abierto (R-Q8).** Se registra una merma de un artículo ya capturado, con su teórica anterior.
- **V-4. Volver a avanzar** con la `api` de la rama sin la variable. Esperado:
  - arranca;
  - el conteo abierto se puede seguir capturando y se aplica;
  - el artículo de V-3 queda según CA-16 (existencia de ahora + diferencia guardada);
  - los Conteos y sus motivos siguen ahí;
  - `inventory:verify` da 0.
- **V-5. §6 tal como está escrito.** Se sigue la nota de `inventario_conteos` palabra por palabra; cualquier paso que falte o sobre se anota como hallazgo de documentación. El procedimiento de roles solo se repite si V-2 muestra algo distinto del PR 2.
- **V-6. Imagen anterior.** Según la decisión 2: el código fuente de `main` (A) o, además, las imágenes `api` construidas en local (B).

### Pruebas responsive

360 × 800 (CA-27), 768 × 1024, 1280 × 900 y 1440 × 900. Pantallas, con el gerente salvo que se indique:

- **lista de conteos:** vacía, con un abierto y con cerrados;
- **abrir:** vacío, 422 y 409 con el enlace;
- **captura:** página 1 y última, con empaques, con un 422 por línea, con el 409 de conteo cerrado y con el 503;
- **revisión:** normal con muchas diferencias, 422 de motivo, 422 de nota y sin diferencias;
- **detalle:** abierto, aplicado con documento, aplicado sin diferencias y cancelado;
- **confirmación de cancelar;**
- **documentos:** la lista con el filtro "Conteo" y el detalle de un Conteo;
- **merma y consumo interno de Cocina (DEF-001);**
- **403 de Conteos para Cocina.**

En cada una:

- `scrollWidth` ≤ `clientWidth`;
- textos sin cortes en las capturas;
- tablas legibles a 360 (con desplazamiento dentro de su contenedor, como en T3);
- botones de al menos 44 px de alto ("Abrir conteo", "Guardar y seguir", "Guardar y revisar", "Guardar", "Aplicar conteo" y "Cancelar conteo").

### Pruebas de accesibilidad (CA-27)

- **A-1. axe-core 4.10.2 por CDP en Chrome sin interfaz** (decisión 1), en todas las pantallas y estados de la sección anterior a los 4 anchos. Esperado: 0 violaciones.
- **A-2. Teclado (CDP, Tab, a 360 px).**
  - Orden lógico en abrir, captura (cantidad → unidad por fila → botones), revisión (motivo → nota por línea → "Aplicar conteo") y cancelar.
  - Foco visible en todos, sin trampas de foco.
  - Tras un 422 o un 409, el foco o el resumen de errores enlaza a su campo.
  - Se toman `activeElement` y el estilo del foco.
- **A-3. Sin JavaScript.** Con un cliente HTTP que envía los formularios como el navegador, se recorre el ciclo completo:
  - abrir;
  - capturar 3 páginas con "Guardar y seguir";
  - revisar con un 422 y corregirlo;
  - aplicar;
  - abrir otro y cancelarlo.

  Más el 409 de un segundo conteo.
- **A-4. Semántica.**
  - Un solo `h1`.
  - Tablas con `caption` y `th` con `scope`.
  - Estados ("Abierto", "Aplicado" y "Cancelado") y diferencias con texto, no solo color.
  - Cada cantidad, unidad, motivo y nota con su `label` (accesible por línea, con el nombre del artículo).
  - Los botones son `submit` del formulario.
  - `aria-current` en "Conteos".
- **A-5. Errores asociados.** `aria-invalid` y `aria-describedby` apuntan a un `id` existente en cada error de campo y de línea (también `lines.N.item` de N-7), y el resumen enlaza a cada uno.

### Pruebas UX/UI

`_stich_source_/` no tiene diseños del admin. La referencia es el sistema visual vigente del admin: parciales, tokens del `@theme` y los formularios con líneas y tablas de T3 y de los PR 1 y 2. Se revisa que la plantilla nueva `inventory-count-form.html` y las vistas de conteos no introduzcan colores, espaciados ni componentes nuevos. Capturas a 360 y 1280 px.

### Pruebas de rendimiento

Solo informativas, sin umbral bloqueante (`rendimiento.md`); mediana de 20 peticiones en `_conc`:

- la hoja de captura de una categoría de 501 artículos (página 1 y página 11);
- capturar 50 líneas;
- el detalle y la revisión con 500 líneas;
- aplicar 120 y 500 diferencias;
- llamadas a la API por paso en el admin;
- errores en los logs.

### Seguridad y logs

- **S-1. Logs.** Tras F, N, P y C se buscan en los logs de `api` e `inventory-manager` el marcador único de las notas, las cantidades capturadas, los nombres de los artículos y los costos. Esperado: ninguno; solo ids, estados y contadores.
- **S-2. Formato de error.** Los 404, 409, 413 y 422 de conteos usan el formato `{error}`, sin SQL ni trazas. El 409 de abierto trae solo `countId`.

### Pruebas de regresión

- **T-1. Calidad del código.** Desde `restaurante/`: `npm run build:css`, `typecheck`, `lint` (0 errores y 0 avisos) y `npm test` (las tres apps). Se anotan los conteos y la duración de cada archivo tocado: ninguno de más de 20 s.
- **T-2. Pruebas permanentes frente a `testing.md`.**
  - Las nuevas (4 de core, 2 de MySQL, 1 de API, las 7 filas de la matriz de Cocina y 3 del admin) son funcionales, no se solapan entre sí ni con las existentes, usan `listenLocal` y no llevan el sufijo `qa-req-f-*`.
  - Las dos pruebas modificadas (navegación del gerente y ayuda de Cocina) cambian solo por el comportamiento aprobado.
  - El doble `api-double-counts.ts` solo da soporte.
- **R-1. T1 a T3 en el navegador**, con el administrador y la rama sobre la copia migrada: catálogo, recetas, proveedores, saldo inicial, compra, ajuste, devolución, reversión de T3 y Kardex de la ficha.
- **R-2. PR 1.** Existencias, Por reordenar, umbrales y el aviso de la cabecera, también en las pantallas de conteos. El aviso se actualiza tras aplicar un conteo que deja un artículo en Crítico.
- **R-3. PR 2.** Lote con vista previa, costo incompleto, merma, consumo interno y sus reversiones, con escrituras reales.
- **R-4. Resto del admin.** Productos de los dos negocios, página, usuarios, cuenta, bot y cotizador.
- **R-5. Landings.** `/`, `/molotes` y `/birria` en 200 con la `api` de la rama.
- **R-6. Consumidores de `writeIn`/`write` (R-Q6).** Según el blast radius de CodeGraph: los dos caminos de idempotencia (repetición en serie y `IdempotencyRaceError` en paralelo) en compra, ajuste, lote y merma, 20 repeticiones. También la semilla de desarrollo sobre una base nueva, con `verify` en 0.
- **R-7. Bot.** Suite de `api` en verde y el webhook sin cambios en el diff.
- **R-8. Documentación.** `arquitectura.md`, `README.md` y `despliegue.md` (§6, §9 y §11.1) frente a lo observado, incluida la frase sobre los límites del cuerpo (R-Q1). Los respaldos vuelcan la base completa, así que las dos tablas entran sin cambiar los scripts.
- **R-9. `.claude/CLAUDE.md` §8 y `.claude/agents/senior-fullstack.md` (solo lectura).**
  - `git diff` contiene exactamente las 7 sustituciones autorizadas: 3 en `CLAUDE.md` y 4 en el agente.
  - Se comparan carácter a carácter con el texto registrado en "Riesgos o pendientes" del PR 3.
  - Fuera de esas sustituciones, ningún otro cambio en `.claude/` salvo este ticket, y ninguno en `.claude/rules/`.

### Pruebas automatizadas

- **Existentes:** toda la suite (T-1).
- **Sondas temporales** (decisión 1), en `scratchpad/q052c/`:
  - la matriz P-1 y P-3;
  - la búsqueda de claves de P-2 y P-4;
  - los checksums y volcados de M-2;
  - la concurrencia C-1 a C-7 y R-6;
  - los cuerpos de N-9;
  - el recorrido con CDP y axe.

  Se ejecutan importando los paquetes del checkout o de la copia de `main`, y se borran al terminar. No se añade ninguna prueba al repositorio. Si una sonda encuentra un defecto sin cobertura, se propone la prueba más barata en el QA Report.

### Pruebas en navegador

- Chrome sin interfaz con CDP, para axe, el teclado, el desbordamiento y las capturas.
- Claude in Chrome, en una pestaña nueva que se cierra al terminar, para revisar lo visual a 360 y 1280 px. Si no responde tras 2 o 3 intentos, lo visual queda con las capturas de CDP; ningún CA depende solo de esa revisión.

### Evidencia requerida

- Las salidas y los códigos de salida de `build:css`, `typecheck`, `lint` y `test`, con los conteos y las duraciones.
- Para F-1 a F-13: filas de conteos, líneas, documentos, movimientos, existencias y CPP, leídas de la base y de la API.
- La tabla de P-1 y P-3 por ruta y rol, y el resultado de P-2 y P-4 (0 claves de costo).
- C-1 a C-7 y R-6 por repetición.
- De M-1 a M-3: conteos, checksums, volcados e `information_schema`.
- Las salidas de `inventory:verify`.
- Los logs de arranque de V-1, V-2 y V-4, y lo observado en V-3.
- Las medidas y el comportamiento de N-9.
- El HTML relevante, las capturas, `scrollWidth`, `activeElement` y axe por pantalla y ancho.
- La búsqueda en los logs (S-1).
- La comparación de R-9.
- La comprobación final de la limpieza.

### Criterios de aprobación

- CA-13 a CA-18, CA-25 (conteo), CA-27 y CA-28 en PASS con evidencia, y DEF-001 corregido.
- P-1 y P-3 sin ninguna ruta abierta de más; P-2 y P-4 sin costos para Cocina.
- C-1 a C-7 y R-6 exactos en las 20 repeticiones, con `inventory:verify` en 0.
- M-1 a M-5 sin pérdida de datos.
- V-1 a V-5 según §6, o con sus diferencias documentadas y aceptadas por el usuario.
- `build:css`, `typecheck`, `lint` y `test` en verde.
- R-9: exactamente el texto autorizado.
- Ningún defecto BLOCKER ni CRITICAL, y los MAJOR decididos por el usuario. Lo que salga de R-Q1 y R-Q2 se clasifica con evidencia, sin presuponerlo.
- Limpieza comprobada:
  - bases `restaurante_test_qa052c_*` borradas, tras confirmar el prefijo (`SHOW DATABASES LIKE 'restaurante\_test%'`);
  - el usuario temporal de MySQL borrado (`mysql.user` en 0 para ese nombre);
  - sin procesos ni puertos ocupados (3101 a 3106, 9301, Chrome sin interfaz y `vitest`);
  - `git worktree list` solo con el checkout, y `git status` con las mismas entradas de antes del QA salvo este ticket;
  - `scratchpad/q052c` borrado, con la copia de `main` y sus `node_modules`, sondas, axe, capturas, logs, perfil de Chrome y contraseñas;
  - las imágenes de Docker de V-6 borradas, si se construyeron;
  - la pestaña de Claude in Chrome cerrada.

### Decisiones que se piden con la aprobación del plan

Las autorizaciones del QA de los PR 1 y 2 no se dan por vigentes: se vuelven a pedir.

1. **Sondas, Chrome sin interfaz y axe-core.**
   - Escribir y ejecutar las sondas en `scratchpad/q052c/`, fuera del repositorio, y borrarlas al terminar.
   - Descargar `axe-core` 4.10.2 con `npm pack` al scratchpad, sin tocar ningún `package.json`, comprobar su sha256 y ejecutarlo por CDP en un Chrome sin interfaz.

   Sin esto, axe se ejecutaría sobre jsdom (sin reglas de color ni de viewport) y CA-27 quedaría parcial.
2. **Imagen anterior (V-6):**
   - **A (recomendada):** solo el código fuente de `main` desde una copia con `git archive`, como en los PR 1 y 2.
   - **A + B:** además, construir en local las imágenes `api` de `main` y de la rama (unos minutos cada una) y borrarlas al terminar.
3. **Usuario temporal de MySQL.** ¿Se autoriza crear y borrar un usuario `qa052c_migrator` con exactamente los permisos del migrador de producción (`SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES`), limitado a las bases `restaurante_test_qa052c_*`? La migración crea 4 FK y necesita `REFERENCES`. Sin él, M-1 y M-2 se ejecutan con el usuario DDL de pruebas y ese permiso queda como revisión estática.
4. **Datos de prueba en el Kardex de la copia.** F, N, P, C, R y V escriben documentos reales (Conteos de hasta 500 líneas, mermas, compras, lotes y reversiones) y conteos, solo en bases `restaurante_test_qa052c_*`, que se borran al terminar. ¿Se autoriza? Sin esto no se pueden ejecutar F, C ni V.
5. **Vuelta atrás con la `api` de `main` (V-2 y V-3).** ¿Se autoriza que la `api` de `main` escriba sobre la copia de QA con conteos en la base: una compra, un ajuste, un lote, una merma de un artículo capturado en el conteo abierto y el intento de revertir un Conteo (se espera 409, sin escribir)?
   - **Recomendado:** sí. Es la única forma de comprobar R-Q8 y la nota de §6.
   - Si no, V-2 y V-3 quedan como revisión estática del código de `main`.
6. **Cuerpos grandes (N-9, R-Q1).** ¿Se autoriza enviar a la `api` y al admin locales cuerpos de hasta unos 1.2 MB (500 diferencias con notas de 400 caracteres, en ASCII y con acentos) para medir qué límite salta? Es solo en local, contra las bases de QA. Sin esto, R-Q1 queda como cálculo estático: unos 230 kB en ASCII, que caben, y unos 430 kB con acentos, por encima de los 256 KiB de la `api`.

**Aprobación (2026-12-03), citas textuales del usuario:**

- **Plan:** "Apruebo el plan de QA".
- **Decisión 1:** "Sí, autorizo (Recomendado)".
- **Decisión 2:** "A: solo código de main (Recomendado)" (sin construir imágenes Docker).
- **Decisión 3:** "Sí, autorizo (Recomendado)". El usuario se borra al terminar y se comprueba el borrado.
- **Decisión 4:** "Sí, autorizo (Recomendado)". Nunca en desarrollo ni en producción; las bases se borran al terminar.
- **Decisión 5:** "Sí, ejecutarlo (Recomendado)".
- **Decisión 6:** "Sí, probarlo (Recomendado)".

NotebookLM: en esta sesión no hay herramientas MCP de `notebooklm`, así que no se consultó. El plan se basa en el ticket, el diff, CodeGraph y las reglas del proyecto.

## QA Report — PR 3

### Ronda

1 (2026-12-03). Rama `feature/REQ-F-052-operacion-diaria-inventario-conteos` sobre `7925545`, cambios sin commit. Bases de QA `restaurante_test_qa052c_{main,fresh,shadow,conc}` en el MySQL 8.4 de pruebas (`127.0.0.1:3307`). La `api` y el admin de la rama y de `main` (copia con `git archive`, decisión 2 A) corrieron con `TZ=UTC` y `BUSINESS_TIMEZONE=America/Mexico_City`. Ninguna base de desarrollo ni de producción se tocó.

### Pruebas ejecutadas

- **T-1.** Desde `restaurante/`, todos con código de salida 0:
  - `build:css`, `typecheck` y `lint` (0 errores y 0 avisos; `check-private-data` revisó 929 archivos);
  - `npm test`: api, 58 archivos y 1299 pruebas; landing-pages, 65 y 922; inventory-manager, 21 y 323.
  - Duración de los archivos tocados: `inventory-counts` (api) 0,03 s, `admin-inventory-kardex-api` 1,11 s, `inventory-counts` (im) 0,44 s, `inventory-kardex-forms` 1,26 s, `inventory` 1,18 s y `prisma-inventory-kardex` 4,58 s. Todos por debajo de 20 s. `migrations-collation` en verde.
- **T-2.** Pruebas nuevas: `api/tests/unit/inventory-counts.test.ts`, `inventory-manager/tests/integration/inventory-counts.test.ts` y el doble `api-double-counts.ts`. Las modificadas son las de navegación del gerente, la ayuda de Cocina, la matriz de Cocina y `prisma-inventory-kardex`. Ninguna lleva `qa-req-f-*` ni `app.callback()`. Las nuevas son funcionales: conteos, permisos y el defecto corregido.
- **M-1.** `migrate deploy` en una base nueva con el usuario temporal `qa052c_migrator`: 11 migraciones y estado al día.
  - Las dos tablas tienen `utf8mb4_es_0900_as_cs`, también en los VARCHAR.
  - Llaves: UNIQUE `open_slot` y `document_id`, PK (`count_id`, `item_id`) y 4 FK con `ON UPDATE CASCADE` y `ON DELETE RESTRICT`.
- **M-2.** Copia cargada con `main`: semilla, usuarios editor, gerente y cocina, umbrales, y documentos de compra, ajuste, devolución, reversión, lotes, merma y consumo.
  - Tras migrar con la rama, de 29 tablas solo cambió `_prisma_migrations` (de 10 a 11).
  - El volcado de `inventory_document` es idéntico y las tablas nuevas están vacías.
  - **M-3:** `migrate diff` dice "No difference detected". **M-5:** `inventory:verify` en 0.
- **F y N (API y admin, con datos reales en la copia):**
  - **F-1.** Abrir da 201 con `Location`; la repetición, 200 con el mismo id; la clave reutilizada con otro cuerpo, 422 `IDEMPOTENCY_KEY_REUSED`.
    - Un segundo conteo da 409 `COUNT_ALREADY_OPEN`, con solo `code`, `message` y `countId`.
    - `open_slot` vale 1 y pasa a NULL al cerrar.
  - **F-2/F-10.** Categoría de 108 artículos: páginas de 50, 50 y 8, ordenadas por nombre y con la existencia de ahora. Las 108 diferencias dan un documento de 108 líneas (total 1080,0000; 554 ms en el admin). El desempate por id es N/A, porque el catálogo rechaza nombres repetidos.
  - **F-3.** Captura:
    - un bulto de 0,4 se guarda como 10 kg;
    - guardar sin cambios conserva la teórica (8 sigue en 8) y un cambio toma la existencia nueva (7);
    - vaciar la cantidad quita la línea y contar 0 es válido.
  - **F-12.** Un artículo que entra en la categoría y uno nuevo aparecen y se capturan. Uno que sale de la categoría después de capturarse se queda en el conteo y se aplica.
  - **F-4/A-3 (sin JS, cliente HTTP como el navegador).** Ciclo completo:
    - abrir: 303 a `captura?ok=created`;
    - 3 páginas con "Guardar y seguir": 303 a `pagina=2`, `pagina=3` y `/revisar`, con 108 líneas capturadas;
    - revisar sin motivos: 422 con 8 `aria-invalid`; corregido, 303 a `/documentos/190?ok=created`;
    - cancelar otro: 303 a `?ok=cancelled` con "Conteo cancelado: no se movió ninguna existencia";
    - un segundo conteo da 409 con "Ir al conteo abierto #N".
  - **F-5.** Conteo #2, documento 35:
    - Tomate de 9 a 7: −2 al CPP 20.
    - Chile +1,5 al CPP vigente 40, que no cambia.
    - Un artículo en −1 pasa a 0 (+1 a 30); otro en −1 queda en −0,5; uno sin CPP, +2 "sin costo".
    - `last_cost` no cambia.
    - Total 100000000173,4900, igual a la suma de los valores sin signo.
    - `occurred_on` es 2026-12-03, la fecha de México con el servidor en UTC.
    - `actor_name` está informado y el detalle lleva `countId`.
  - **F-6.** Sin diferencias: 201 con `documentId` null, el Kardex sin cambios, la repetición en 200 y la pantalla "Sin diferencias: no se generó ningún documento.". Aplicar sin nada capturado da 422.
  - **F-7, F-8 y N-6.** Cancelar no mueve el Kardex y guarda `closed_by`. Sobre un conteo cerrado:
    - en la API, capturar, aplicar y cancelar dan 409 `COUNT_CLOSED`;
    - en el admin, captura, revisión y cancelar llevan al detalle con un 303, y los envíos dan 409 con "No se guardó nada";
    - un campo extra o una acción inválida dan 400.
  - **F-9.** La vista previa de la reversión y la reversión de un Conteo dan 409 `COUNT_NOT_REVERSIBLE`.
  - **F-11/N-9.**
    - La captura 501 da 422 "Un conteo admite hasta 500…" sin guardar nada. Cambiar un artículo por otro funciona.
    - 500 notas ASCII de 400 caracteres (formulario de 229 241 bytes): 303 y documento de 500 líneas en 2672 ms.
    - Los demás tamaños, en DEF-003.
  - **N-1.** Una categoría inexistente, de texto o inactiva, o un campo desconocido, dan 422. Sin CSRF, 403 `CSRF_INVALID`; sin sesión, 401.
  - **N-2.** Cada caso inválido de captura da 422 en su línea sin escribir nada. `pagina` 0 o "abc" da 422, 999 da 200 vacía, y un conteo inexistente, 404.
  - **N-3.** Desbordamiento real (capturar 9999999999 y luego comprar 20): 422 en `lines.0.quantity`, sin escribir nada.
  - **N-4.** Sin motivo: error en cada línea. Un motivo de merma se rechaza. `otro` sin nota, o con solo espacios: error en `note`. Una nota de 401 caracteres se rechaza.
  - **N-5.** Todo da 422, nada se escribe y el conteo sigue abierto.
  - **N-7.** Un artículo capturado que después se inactiva:
    - sale de la hoja y aplicar da 422 en `lines.N.item`;
    - la salida es reactivarlo (ver DEF-001).
  - **N-8.** Un artículo renombrado que pasa al final: el error cae en su línea (`f-lines-2-reason`) y la nota se conserva.
  - **N-10.** Otro origen da 403.
    - Cambio de rol de gerente a Cocina con la revisión abierta: el envío da 303 a `/acceso?…&expirada=1` y el conteo sigue `abierto`.
  - **N-11.** Con la `api` detenida, abrir, capturar, aplicar y cancelar dan 503 "Servicio no disponible". Los checksums de la base no cambian.
- **P-1/P-2 (API, 85 rutas por 4 roles).**
  - Cocina y editor dan 403 `FORBIDDEN_ROLE` en las 7 rutas de conteos; Cocina, 422 en `tipo=conteo`.
  - El diff de la matriz contra la `api` de `main` solo contiene las rutas nuevas de conteos. Cocina sigue abierta solo en sus 20 rutas y el editor, en sus productos y página.
  - 0 claves de costo para Cocina, frente a 1318 del gerente. Checksums del inventario, `product` y `page_version` sin cambios.
- **P-3/P-4 (admin, 53 rutas por 4 roles).**
  - Cocina y editor dan 403 en los 10 GET de conteos, en el documento Conteo 35 y en sus 4 POST con CSRF válido ("Sin permiso"), y los checksums no cambian.
  - Navegación de Cocina: "Recetas, Existencias, Por reordenar, Documentos", sin "Conteos" ni el filtro "Conteo"; el gerente sí los tiene.
  - El HTML de Cocina en 200 tiene 0 coincidencias de `$`, CPP, Valor, Importe, Costo ni cifras de 4 decimales.
  - DEF-001 del PR 2 está corregido: la ayuda de merma y consumo de Cocina dice "Cada línea descuenta la cantidad de las existencias"; la del gerente sigue nombrando el CPP.
- **C-1 a C-7 y R-6** en `_conc` (migración propia), 20 repeticiones cada uno, con 20 de 20 exactas en todos:
  - C-1: conteo con merma en paralelo; existencia 7, movimiento −2 a 20 y `seq` contiguo.
  - C-2: dos aperturas, 201 y 409 con el `countId` correcto y un solo `open_slot`.
  - C-3: la misma clave da 201 y 200 con el mismo id y crea un solo conteo.
  - C-4: aplicar dos veces, 201 y 200 con un solo documento.
  - C-5: aplicar contra cancelar, gana uno de forma coherente (12 aplicados y 8 cancelados).
  - C-6: capturar contra aplicar, coherente (13 con la línea y 7 con 409).
  - C-7: sobrante con compra en paralelo; CPP final 22,9412 en las 20.
  - R-6: compra, ajuste, merma, consumo y lote, con 3 en paralelo y 1 en serie y la misma clave: 201, 200, 200 y 200 con un solo documento.
  - `inventory:verify` en 0 en `_conc` (352 documentos) y en `_main`. Control: al alterar una existencia sale 1 con `existencia_distinta`; al restaurarla, 0.
- **V (vuelta atrás, código fuente de `main`).**
  - V-1: sin la variable, `DATABASE_NEWER_THAN_CODE` (`20261203120300_inventario_conteos`) y salida 1.
  - V-2: con `DATABASE_ALLOW_NEWER_SCHEMA=true` arranca.
    - La lista y el filtro muestran los Conteo, y el detalle del 35 sale sin `countId`.
    - El Kardex de la ficha está bien y revertir el 35 da 409 `COUNT_NOT_REVERSIBLE`, sin crear nada.
    - Compra, ajuste y lote dan 201, y `/conteos` da 404.
    - En el admin de `main`, los documentos se ven y `/inventario/conteos` da 404.
  - V-3: una merma de Tomate, capturado en el conteo abierto #9 (teórica 6, contado 5), da 201 con `main`; la existencia queda en 4 y el conteo sigue abierto.
  - V-4: con la rama otra vez, se captura y se aplica el #9. Tomate da −1 sobre la existencia actual (de 4 a 3), así que la merma intermedia no se pierde (CA-16). El documento 35 enlaza a su conteo, los motivos siguen y `verify` da 0.
  - V-5: lo observado coincide con la nota de `inventario_conteos` de §6 y con el paso de la variable de §6.
  - V-6: solo código fuente (decisión 2 A).
- **A-1 (axe-core 4.10.2).** Se descargó con `npm pack` y su integridad sha512 coincide con la del registro. Se ejecutó por CDP en Chrome 158 sin interfaz, a 360, 768, 1280 y 1440 px.
  - 23 pantallas o estados, 92 combinaciones y 0 violaciones.
  - Estados cubiertos: lista, abrir (normal, 422 y 409), captura (página 1, página 11 y 422), detalle (abierto, aplicado, sin diferencias y cancelado), confirmación de cancelar, revisión (normal y 422 de motivo, de nota y de inactivo), 409 de conteo cerrado, documento Conteo, filtro "Conteo", merma y consumo de Cocina, y el 403 de Cocina.
  - El 409 real de una captura sobre un conteo cerrado, a los 4 anchos: 0 violaciones y el aviso "El conteo ya está cerrado… No se guardó nada.".
- **A-2 (Tab por CDP a 360 px).** El orden es lógico:
  - abrir: alcance y luego "Abrir conteo";
  - captura: cantidad y unidad por fila;
  - revisión: motivo, nota y "Aplicar conteo";
  - cancelar: un solo botón.

  El foco es visible (2 px sólido, rgb(234, 179, 8)) en todos y no hay trampas. Tras un 422 el foco queda en el resumen `role="alert"`.
- **A-4.** Un solo `h1`. Las tablas llevan `caption` y sus `th`, `scope`. Los estados tienen texto y "Conteos" lleva `aria-current`.
- **Responsive.** `scrollWidth` es igual a `clientWidth` en las 92 combinaciones. No hay botones de menos de 44 px. Las capturas a 360 y 1280 no muestran cortes.
- **R-1 a R-4.** El admin con gerente y administrador da 200 en las 53 rutas, salvo las redirecciones y prohibiciones esperadas, que son las mismas que en `main`.
  - Escrituras reales con la rama: lote, merma, consumo y compra, con sus reversiones (200 en la vista previa y 201 en la reversión).
  - Aviso de la cabecera: tras aplicar un conteo que deja Sal en 0, pasa de "2 en Crítico y 1 por reordenar" a "3 en Crítico y 0 por reordenar", y Por reordenar muestra Sal en Crítico.
  - El Kardex de la ficha incluye `conteo`.
- **R-5.** Landings con la `api` de la rama:
  - `/`, `/molotes` y `/birria` dan 200, con su `title`, un `h1` y el enlace `wa.me/<número>?text=…` de cada negocio;
  - hay 6 tarjetas de menú desde la `api`;
  - un jueves, `/` muestra el aviso `data-home-notice="molotes"` y `/molotes` no muestra ninguno;
  - el CSS da 200 y no hay errores en el log.
- **R-6.** La semilla de desarrollo sobre una base nueva y migrada carga 3 proveedores y 7 documentos, y `verify` da 0 (20 artículos, 9 movimientos y 7 documentos).
- **R-7.** El diff no toca el bot ni el webhook, y la suite de `api` está en verde.
- **R-8.** `despliegue.md` §6 coincide con V-1 a V-4, y `arquitectura.md` y `README.md` son coherentes. Única discrepancia: la frase sobre los límites del cuerpo (DEF-003).
- **R-9.** `git diff` contiene exactamente 7 sustituciones: 3 en `CLAUDE.md` y 4 en el agente. Al aplicarlas por programa a `HEAD`:
  - `CLAUDE.md` queda idéntico carácter a carácter;
  - en el agente, la única diferencia es un espacio: el texto literal deja "asignados) , **gerente**" y el aplicado, "asignados), **gerente**" (ver OBS-2).

  No hay ningún otro cambio en `.claude/` salvo este ticket, y ninguno en `.claude/rules/`.
- **S-1.** Los logs de `api`, `inventory-manager` y landing no contienen el marcador `QAMARK` (que sí está en la base), ni los nombres de los artículos, las cantidades, los costos o la contraseña. Solo registran ids, códigos y contadores (`inventory_count_captured` con `countId`, `lines` y `captured`).
- **S-2.** Los 404, 409, 413 y 422 usan `{error}` sin SQL ni trazas, y el 409 de abierto solo añade `countId`.
- **Rendimiento (informativo; mediana de 20).** Las lecturas son de la API salvo que se indique:

  | Petición | Mediana |
  | --- | --- |
  | Hoja de captura | 23,7 ms |
  | Detalle de 500 líneas | 25,2 ms |
  | Documento de 500 líneas | 25,4 ms |
  | Admin: detalle de 500 líneas | 57,0 ms |
  | Admin: captura | 46,9 ms |
  | Admin: lista | 32,0 ms |

  Aplicar 108 diferencias tarda 554 ms y aplicar 500, 2672 ms. En los logs no aparecen errores inesperados.

### Criterios de aceptación

| CA | Resultado | Evidencia |
| --- | --- | --- |
| CA-13 | PASS | F-1, N-1, C-2 y C-3 (20/20) |
| CA-14 | PASS | F-2, F-3, F-12 y N-2 |
| CA-15 | PASS | F-4, N-4, N-5 y N-8 |
| CA-16 | PASS | F-5, C-1 (20/20), C-7 (20/20) y V-4 |
| CA-17 | PASS | F-6 a F-9, N-6, C-4 y C-5 (20/20) |
| CA-18 (conteos) | PASS | P-1 y P-3 |
| CA-19 (DEF-001 y regresión) | PASS | P-2 y P-4 |
| CA-25 (conteo) | PASS | C-1 y C-7 |
| CA-27 | PASS con DEF-001 (MINOR) | A-1 a A-5 y responsive; el enlace roto del resumen solo afecta al error de artículo inactivo |
| CA-28 | PASS | T-1, T-2, R-1 a R-9, M-1 a M-5 y V-1 a V-5 |

### Defectos encontrados

#### DEF-001

- **Severidad:** MINOR.
- **Criterio de aceptación afectado:** CA-27 (A-5) y R-Q2.
- **Descripción:** cuando un artículo capturado se inactiva antes de aplicar, el resumen de errores de la revisión enlaza a `#f-lines-N-item`, pero ningún elemento tiene ese `id`: el error se pinta en el select del motivo. La vista de captura tiene el mismo patrón. El mensaje "El artículo está inactivo." no indica qué hacer, y la interfaz no permite quitar esa línea, porque el artículo ya no sale en la hoja. La API sí lo permite con una cantidad vacía.
- **Pasos para reproducir:**
  1. Capturar Inact QA en un conteo.
  2. Inactivar el artículo.
  3. Aplicar desde "Revisar".
- **Resultado esperado:** el enlace del resumen lleva a un campo existente y el usuario sabe cómo seguir.
- **Resultado actual:** el ancla no existe a ningún ancho (A-1, estado `revisar-422-inactivo`: `brokenSummaryLinks=["#f-lines-0-item"]`). La única salida es reactivar el artículo o cancelar el conteo.
- **Impacto:** caso poco frecuente. Con teclado o lector de pantalla, el enlace no mueve el foco; el error sí se ve junto a la línea.
- **Recomendación:** que el enlace del resumen apunte al control donde se muestra el error, y que el mensaje indique la salida (reactivar el artículo o cancelar el conteo).

#### DEF-002

- **Severidad:** MINOR.
- **Criterio de aceptación afectado:** CA-13 (UX del doble envío; RN-T4-9).
- **Descripción:** si se reenvía "Abrir conteo" (doble clic o recarga del POST), la API responde 200 a la repetición idempotente, pero el cliente `openInventoryCount` (`packages/contracts/admin-client.ts`) solo acepta 201. El admin muestra 503 "Servicio no disponible" (`api_unavailable`, `reason: invalid_response`).
- **Pasos para reproducir:** enviar dos veces el mismo formulario "Abrir conteo" (el mismo `requestId`).
- **Resultado esperado:** la segunda vez lleva a la captura del mismo conteo.
- **Resultado actual:** 503. El conteo sí se creó una sola vez y se ve en la lista. Las demás creaciones idempotentes ya existentes, como los artículos, responden 201 en la repetición, así que esto es nuevo del PR 3.
- **Impacto:** un mensaje de error falso tras un doble envío. Los datos son correctos, y para seguir basta con volver a Conteos.
- **Recomendación:** que el admin trate la repetición idempotente de abrir como éxito.

#### DEF-003

- **Severidad:** MINOR.
- **Criterio de aceptación afectado:** R-Q1 (CA-15 con cuerpos extremos) y R-8 (documentación).
- **Descripción:** el formulario de revisión del admin admite hasta 1 MiB, pero la API de aplicar solo 256 KiB. Un formulario que pasa de unos 262 KiB de JSON y no llega a 1 MiB da 503 "Servicio no disponible" y se pierde lo escrito (500 motivos y notas). El "Implementation Result" dice "límite de 1 MiB del admin y de la API", y no es exacto.
- **Evidencia (N-9):**

  | Caso | Tamaño | Resultado |
  | --- | --- | --- |
  | API, notas con acentos | 420 511 bytes | 413 `PAYLOAD_TOO_LARGE` |
  | Admin, notas mixtas | formulario de 604 241 bytes y JSON de 295 511 | La API da 413 y el admin, 503, y se pierde lo escrito |
  | Admin, notas con acentos | 1 229 241 bytes | 413 "El formulario es demasiado grande." |
  | Admin, 1505 campos | — | 413 |
  | Admin, ASCII | 229 241 bytes | 303 |

  En todos los casos, nada se escribe.
- **Impacto:** solo con cientos de diferencias y notas largas. Se evita con notas más cortas o aplicando por categoría.
- **Recomendación:** alinear los dos límites, o que el admin reconozca el 413 de la API y conserve lo escrito con un aviso; y corregir la frase del ticket.

#### Observaciones

- **OBS-1.** Con `lines: 'x'`, el mensaje de la API es "Envía como máximo 500 líneas.", que no describe el error de tipo.
- **OBS-2 (R-9).** En la cuarta sustitución del agente, aplicada literalmente, quedaría "asignados) , **gerente**". La sesión principal la aplicó sin el espacio previo a la coma. Es la única diferencia con el texto autorizado; la intención no cambia.
- **OBS-3.** Una prueba en A-3 con un guion propio repitió la página 2. Fue un error de la sonda: no usaba el `action` del formulario. Rehecha bien, las 3 páginas avanzan.

### Regresión

T-1 en verde. M-2 y M-3 sin pérdida. P-1 sin cambios frente a `main` fuera de las rutas nuevas. R-1 a R-7 en verde. Idempotencia de `write`/`writeIn` en 20 de 20 por tipo. `verify` en 0 en las tres bases con Kardex.

### Responsive

92 combinaciones (23 estados a 360, 768, 1280 y 1440): sin desbordamiento, sin botones de menos de 44 px y sin cortes en las capturas de 360 y 1280.

### Accesibilidad

axe en 0 en 96 combinaciones, contando el 409 real. Teclado y foco correctos; foco en el resumen tras un 422. Única falla: el ancla de DEF-001.

### UX/UI

`_stich_source_/` no tiene diseños del admin. Las capturas a 360 y 1280 usan los parciales, los colores y los componentes vigentes del admin (cabecera, aviso de reposición, tarjetas de datos, avisos y botones), sin elementos nuevos.

### Performance

Las cifras están en "Pruebas ejecutadas". Son informativas y no hay incumplimientos.

### SEO

No aplica: el admin no es indexable. Las landings no cambian (R-5).

### Pendientes de revisión manual

- **Claude in Chrome:** no se usó. Lo visual quedó con las capturas de CDP a 360 y 1280 px, como prevé el plan; ningún CA depende solo de esa revisión.
- **Imágenes Docker (V-6 B):** no se construyeron (decisión 2 A).

### Limpieza

Hecha y comprobada:

- **Procesos:** se detuvieron las `api` (3102 y 3104), el admin (3103), la landing (3107), la `api` y el admin de `main` (3105 y 3106) y Chrome sin interfaz (9301). Nada escucha en 3101 a 3107, 3152, 3154, 3155 ni 9301, y no quedan procesos `vitest`, de Chrome ni de `q052c`.
- **Bases:** se borraron `restaurante_test_qa052c_{main,fresh,shadow,conc}`. `SHOW DATABASES LIKE 'restaurante\_test%'` está vacío.
- **Usuario de MySQL:** `DROP USER qa052c_migrator`; `mysql.user` tiene 0 filas con ese nombre.
- **Scratchpad:** se borraron `scratchpad/q052c` (sondas, secretos, copia de `main`, axe, perfil de Chrome, capturas y logs) y `status-before.txt`; el scratchpad está vacío.
- **Repositorio:** `git worktree list` muestra solo el checkout. `git status` tiene las mismas 45 entradas que antes del QA; el ticket ya figuraba como modificado.
- **Pestañas:** las de Chrome sin interfaz se cerraron con el proceso, y no se abrieron pestañas de Claude in Chrome.

### Resultado final

QA_APPROVED. Todos los CA del PR 3 pasan con evidencia. No hay defectos BLOCKER, CRITICAL ni MAJOR: quedan DEF-001, DEF-002 y DEF-003 (MINOR) y las observaciones OBS-1 a OBS-3, para que el usuario decida si se corrigen en este PR o como seguimiento.

### Ronda 2 (2026-12-03)

**Decisiones del usuario (citas textuales):**

- DEF-002 y DEF-003: "Corregir en este PR (Recomendado)".
- DEF-001: "Dejar como seguimiento (Recomendado)".
- La edición del agente sin el espacio (OBS-2): "Sí, así está bien (Recomendado)".
- Las correcciones: "Apruebo las correcciones".

**Qué cambió.** Desde la ronda 1, solo se modificaron 7 archivos:

| Archivo | Cambio |
| --- | --- |
| `packages/contracts/admin-client.ts` | `openInventoryCount` acepta `expect: [200, 201]` |
| `api/src/admin/inventory-count-routes.ts` | `COUNT_APPLY_BODY_LIMIT` de 2 MiB solo para aplicar; las demás rutas siguen con `COUNT_BODY_LIMIT` de 256 KiB |
| `inventory-manager/src/controllers/inventory-counts.ts` | Un 413 de la API se pinta como 413 con lo escrito y un aviso |
| `api/tests/integration/admin-inventory-kardex-api.test.ts` | Pruebas ajustadas |
| `inventory-manager/tests/integration/inventory-counts.test.ts` | Pruebas ajustadas |
| `inventory-manager/tests/support/api-double-counts.ts` | Doble ajustado |
| Este ticket | — |

Comprobado con `find -newer` sobre `restaurante/` y `.claude/`. `git status` sigue con 45 entradas.

**Pruebas ejecutadas** (entorno nuevo: base `restaurante_test_qa052c_main` migrada con `qa052c_migrator`, semilla de desarrollo, `api` 3102, admin 3103, `TZ=UTC`):

- **Calidad.** `npm run typecheck` 0 y `npm run lint` 0 (`check-private-data`: 929 archivos). Pruebas de api, 58 archivos y 1299 pruebas; de inventory-manager, 21 y 323, todas en verde. `build:css` y landing-pages no se repiten: el diff no toca CSS, vistas, landings ni `core`.
- **DEF-002 (CA-13), mismo escenario de la ronda 1.** Se envía el mismo formulario "Abrir conteo" (mismo `requestId`):
  - dos veces seguidas: 303 y 303 a `/inventario/conteos/1/captura?ok=created`;
  - dos veces en paralelo, como un doble clic: 303 y 303 a `/inventario/conteos/2/captura?ok=created`;
  - un conteo por cada formulario, 2 en total, y un solo `open_slot`;
  - 0 `api_unavailable` en el log del admin.

  Con un formulario nuevo: 409, `role="alert"` y el enlace "Ir al conteo abierto #2" a `/inventario/conteos/2`. En la API, abrir y repetir con la misma clave da 201 y 200 con el mismo id. **Corregido.**
- **DEF-003 (N-9), mismo escenario.** Categoría de 500 artículos, 500 diferencias por conteo:

  | Caso | Antes | Ahora |
  | --- | --- | --- |
  | API, 424 934 bytes de JSON con acentos (notas de 400 «ñ») | 413 | 201, documento de 500 líneas; las 500 notas se guardan íntegras (`CHAR_LENGTH` 400) |
  | Admin, formulario de 608 664 bytes (JSON de 299 934) | 503 y se perdía lo escrito | 303 a `/inventario/documentos/9?ok=created` en 2557 ms; conteo `aplicado` y 500 notas guardadas |
  | Admin, ~608 KB con una nota de 401 y un motivo vacío | — | 422 con 2 `aria-invalid`, 499 notas y 499 motivos conservados; el conteo sigue abierto |
  | Admin, 1 233 664 bytes | 413 | 413 "No se pudo procesar · El formulario es demasiado grande." |
  | Admin, 1506 campos | 413 | 413 |

  En los dos últimos casos, 0 llamadas a aplicar en el log de la `api`, los checksums no cambian y el conteo sigue abierto. **Corregido.**
- **413 de la API en el admin (API falsa).** Un proxy local reenvía todo a la `api` de la rama salvo `POST …/aplicar`, al que responde 413 `PAYLOAD_TOO_LARGE`. Con el admin en 3106:
  - responde 413 con el aviso `role="alert"`: "La revisión es demasiado grande para enviarla. No se aplicó nada. Acorta las notas y vuelve a aplicar.";
  - conserva el motivo `otro`, la nota "NOTA-QA-R2 conservada" y los otros 499 motivos;
  - el conteo sigue abierto.

  axe-core 4.10.2 (`npm pack`, sha512 igual al del registro) da 0 violaciones a 360, 768, 1280 y 1440 px, con un `h1`, sin desbordamiento y el foco en el aviso. La captura a 360 no muestra cortes.
- **Límites que se conservan (API):**

  | Ruta | Cuerpo | Resultado |
  | --- | --- | --- |
  | Abrir | 307 223 B | 413 `PAYLOAD_TOO_LARGE` |
  | Abrir | 256 023 B | 422 (pasa el límite y falla la validación) |
  | Capturar | 307 219 B | 413 |
  | Capturar | 256 019 B | 422 |
  | Cancelar | 307 208 B | 413 |
  | Aplicar | 2 097 181 B | 413 |
  | Aplicar | 1 945 619 B | 422 |

  Nada se escribe en ninguno de estos casos.
- **Regresión del ciclo en el admin (sin JS).**
  - Abrir: 303. Capturar: 303 a `/revisar`.
  - Revisar sin motivos: 422 con 2 `aria-invalid`. Aplicar: 303 a `/inventario/documentos/10?ok=created`, conteo `aplicado`.
  - El documento enlaza a su conteo y no ofrece "Revertir". Reenviar aplicar lleva al mismo documento.
  - Cancelar otro: 303 a `?ok=cancelled` con "Conteo cancelado: no se movió ninguna existencia". Reenviar cancelar da 409 con "No se guardó nada".
  - `inventory:verify` en 0 (520 artículos, 1011 movimientos y 10 documentos).

**No repetido, y por qué.** El diff de la ronda 2 no toca lo que comprueban estas pruebas, que siguen con el resultado de la ronda 1:

- la migración y el esquema (M);
- la concurrencia (C y R-6);
- la matriz de permisos (P);
- la vuelta atrás (V);
- las landings, el bot y el resto del admin (R-1 a R-5 y R-7);
- la documentación de `restaurante/` (R-8);
- R-9;
- axe de las demás pantallas (A-1);
- los logs (S).

Detalle del alcance del diff:

- El cliente solo cambia los códigos que acepta `openInventoryCount`.
- La `api` solo cambia el límite de aplicar.
- El admin solo añade la rama del 413 de aplicar. Las vistas, `core` y `db` no cambian.

**Defectos.**

- DEF-002 y DEF-003: corregidos.
- DEF-001 (MINOR): queda como seguimiento posterior a T4, por decisión del usuario.
- OBS-1: queda como seguimiento.
- OBS-2: aceptada por el usuario.
- OBS-3: no aplica.
- No hay defectos nuevos.

**Limpieza (comprobada):**

- **Procesos:** se detuvieron la `api` (3102), los admins (3103 y 3106), el proxy (3105) y Chrome sin interfaz (9301). Nada escucha en esos puertos y no quedan procesos `vitest`, de Chrome ni de `q052c`.
- **Base:** se borró `restaurante_test_qa052c_main`. `SHOW DATABASES LIKE 'restaurante\_test%'` está vacío.
- **Usuario de MySQL:** se borró `qa052c_migrator`; quedan 0 filas en `mysql.user`.
- **Scratchpad:** se borró `scratchpad/q052c`, con los secretos, axe, el perfil de Chrome, las capturas y los logs, y el scratchpad está vacío.
- **Repositorio:** `git worktree list` muestra solo el checkout y `git status` tiene 45 entradas.

**Resultado final de la ronda 2:** QA_APPROVED.

## Historial de cambios

### Versión 1 (2026-12-02)

Versión inicial aprobada. Sustituye al borrador v0 (no persistido) e incorpora P-T4-1 a P-T4-4 y PV-T4-1 a PV-T4-7, más las consecuencias derivadas confirmadas con la aprobación.

- 2026-12-02, senior-fullstack: la hoja de ruta v6 queda registrada en REQ-F-049 ("Sí, registrarla"); se actualizan las menciones de ese pendiente en este ticket. Sin cambios en el requisito.
- 2026-12-02, senior-fullstack (T1): revisión técnica contra `main` (`ed2ff79`). Estado `NEEDS_TECHNICAL_CLARIFICATION` con DT-T4-1 a DT-T4-6 (conteo de más de 50 líneas, alcance de Cocina, inactivos, partición en 3 PR verticales, totales de los documentos y costo del lote sin CPP), y un borrador del Technical Action Plan con las opciones recomendadas. Sin cambios en el requisito ni en el código.
- 2026-12-02, senior-fullstack (T1): el usuario responde DT-T4-1 a DT-T4-6, las 6 con la opción recomendada (citas en "Decisiones técnicas del usuario"). El Technical Action Plan pasa a ser el plan final: 3 PR verticales a `main`, migraciones por PR, plan de pruebas y de QA por PR, y las propuestas D-SF-1 a D-SF-7 a confirmar con la aprobación. `.claude/CLAUDE.md` §8, en el PR 3, solo con autorización expresa. Estado `NEEDS_TECHNICAL_PLAN_APPROVAL`. Sin cambios en el código.
- 2026-12-02, senior-fullstack (T2, PR 1): aprobación del plan ("Apruebo el plan"). Rama `feature/REQ-F-052-operacion-diaria-inventario` desde `main` (`ed2ff79`) y ticket movido a `in-progress/`. Implementado el PR 1 (reorden y rol Cocina: migraciones `rol_cocina` e `inventario_reorden`, permisos, umbrales, Por reordenar, aviso, vistas sin costos para Cocina, recetas con 4 decimales y documentación). typecheck, lint y tests en verde; procedimiento de §6 ejecutado en local en los dos sentidos. Documentos para Cocina diferidos al PR 2. Estado `NEEDS_IMPLEMENTATION_APPROVAL`, sin commits.
- 2026-12-02, senior-qa (Q1, PR 1): el usuario aprueba la implementación ("Apruebo la implementación"), con dos decisiones: los documentos para Cocina pasan al PR 2, y las rutas son `/inventario/por-reordenar` en el admin y `/inventario/reorden` en la API. Se escribe el "QA Action Plan — PR 1", con cinco decisiones pedidas: sondas y axe, imagen anterior, usuario migrador, aviso tras un error y cuenta de Cocina. No se ejecutó ninguna prueba. Estado `NEEDS_QA_PLAN_APPROVAL`.
- 2026-12-02, senior-qa (Q2, PR 1, ronda 1): el usuario aprueba el plan ("Apruebo el plan de QA") y las decisiones 1 a 5 (citas en el plan). Se ejecuta el plan completo. Todo pasa salvo CA-22, que queda BLOCKED por REQUIREMENT_AMBIGUITY-1 (el costo unitario del ingrediente y el detalle de la versión no tienen ninguna presentación de costo). Además: DEF-001 (MINOR, `/inventario` lleva a Cocina a "Sin permiso") y DEF-002 (TRIVIAL, textos que mencionan costos a Cocina). La limpieza se comprobó. Estado `NEEDS_USER_DECISION`.
- 2026-12-02, senior-fullstack (T3, PR 1): decisiones del usuario sobre CA-22 ("A: darlo por cumplido (Recomendado)" y "A: sigue sin costos (Recomendado)") registradas. Corregidos DEF-001 (`/inventario` lleva a Cocina a Existencias) y DEF-002 (la introducción de Recetas y el 422 de `estado` no le mencionan costos a Cocina). typecheck, lint y las pruebas de api e inventory-manager en verde. Estado `NEEDS_IMPLEMENTATION_APPROVAL`, sin commits.
- 2026-12-02, senior-qa (Q2, PR 1, ronda 2): el usuario aprueba las correcciones ("Apruebo las correcciones"). DEF-001 y DEF-002 se reprodujeron con el mismo escenario de la ronda 1 y están corregidos. CA-22 se da por cumplido por las decisiones "A" y "A" del usuario. Regresión acotada al diff: `build:css`, `typecheck`, `lint` y las pruebas de api (1286) e inventory-manager (317) en verde, y axe con 0 violaciones en 16 combinaciones. La limpieza se comprobó. Estado `QA_APPROVED`.
- 2026-12-02, senior-fullstack (T4, PR 1): el usuario autoriza el commit y el PR ("Sí, autorizo commit y PR"). Commit `7a3921e`. PR #213 (https://github.com/orvigas/negocio/pull/213), abierto como borrador y marcado como listo cuando terminó su ejecución. CI en `pass`: `calidad`, `docker`, `auditoria`, `pruebas` 1/2 y 2/2, y `verificacion`.
- 2026-12-03, senior-fullstack (T5, PR 1): el usuario mergea el PR #213 (merge `02860bc`, 00:13:22 UTC). El registro de READY_FOR_MERGE (`3363c29`) llegó a la rama después del merge y no entró en `main`; este registro lo sustituye, con la decisión del usuario "(a) PR de documentación aparte (Recomendado)". El ticket sigue en `in-progress/` (`IN_PROGRESS`) hasta el PR 3, y el PR 2 está pendiente.
- 2026-12-02, senior-fullstack (T2, PR 2): el usuario pide el PR 2 ("lanza el PR 2 de T4"). Rama `feature/REQ-F-052-operacion-diaria-inventario-lotes` desde `main` (`6399f56`). Implementados los lotes en dos pasos con confirmación del costo incompleto, la merma y el consumo interno, la reversión de los documentos de T4, la lista y el detalle de T4 para Cocina, la migración `inventario_produccion` y la documentación. build:css, typecheck, lint y `npm test` en verde, y limpieza comprobada. Estado `NEEDS_IMPLEMENTATION_APPROVAL`, sin commits.
- 2026-12-02, senior-qa (Q1, PR 2): el usuario aprueba la implementación ("Apruebo la implementación"), incluidas sus decisiones (tabla 1:1 `inventory_production` y `cost_incomplete` en la cabecera, 422 en `batches`, vista previa como POST con CSRF, reversiones de T4 en la lista de Cocina y las dos pruebas del PR 1 actualizadas). Se escribe el "QA Action Plan — PR 2", con cinco decisiones pedidas: sondas y axe, imagen anterior, usuario migrador temporal, reversión de un lote con la `api` anterior y datos de prueba en las bases de QA. No se ejecutó ninguna prueba. Estado `NEEDS_QA_PLAN_APPROVAL`.
- 2026-12-02, senior-qa (Q2, PR 2, ronda 1): el usuario aprueba el plan ("Apruebo el plan de QA") y las decisiones 1 a 5 (citas en el plan). Se ejecuta el plan completo:
  - todos los CA del PR 2 en PASS;
  - matriz de 141 combinaciones sin discrepancias y 0 claves de costo para Cocina;
  - concurrencia exacta en 40 de 40 repeticiones por escenario;
  - migración sin pérdida;
  - vuelta atrás con la `api` de `main`, que revierte un lote real, y `verify` en 0;
  - axe en 0 en 108 combinaciones;
  - un defecto TRIVIAL (DEF-001, ayuda de merma y consumo que menciona el CPP a Cocina) y 7 observaciones.

  La limpieza se comprobó. Estado `QA_APPROVED`.
- 2026-12-03, senior-fullstack (T4, PR 2): el usuario autoriza el commit y el PR ("Sí, autorizo commit y PR") y deja DEF-001 como seguimiento ("Dejar como seguimiento (Recomendado)"). DEF-001 y OBS-1 quedan como seguimientos del PR 3, y OBS-1 se añade a la nota de §6 de `docs/despliegue.md`. Commit `641ca53` en la rama `feature/REQ-F-052-operacion-diaria-inventario-lotes` y PR #215 (https://github.com/orvigas/negocio/pull/215) a `main`, abierto en borrador y marcado como listo con este registro dentro. Estado `READY_FOR_MERGE`.
- 2026-12-03, senior-fullstack (T2, PR 3): el usuario lanza el PR 3 ("Si" a "¿Borro la rama y lanzo el PR 3?"). Rama `feature/REQ-F-052-operacion-diaria-inventario-conteos` desde `main` (`7925545`). Implementados:
  - los conteos físicos: abrir, capturar de 50 en 50 con la existencia a la vista, revisar con un motivo por diferencia, aplicar como documento Conteo sobre la existencia actual (hasta 500 líneas) y cancelar;
  - la migración `inventario_conteos` (2 tablas, colación fijada a mano);
  - contratos, API y pantallas, con «Conteos» fuera del alcance de Cocina;
  - DEF-001 del PR 2 (OBS-1 ya estaba en §6);
  - la documentación.

  build:css, typecheck, lint y `npm test` en verde, y limpieza comprobada. La edición de `.claude/CLAUDE.md` §8 y de `.claude/agents/senior-fullstack.md` queda propuesta con su texto exacto: el «Te autorizo» llegó reenviado por otro agente y no se tomó como autorización. Estado `NEEDS_IMPLEMENTATION_APPROVAL`, sin commits.
- 2026-12-03, senior-qa (Q1, PR 3): el usuario aprueba la implementación ("Apruebo la implementación"), incluidas las decisiones tomadas al implementar, y autoriza el texto de `.claude/CLAUDE.md` §8 y `.claude/agents/senior-fullstack.md` ("Sí, autorizo ese texto exacto"), que aplicó la sesión principal. Se escribe el "QA Action Plan — PR 3", con:
  - los riesgos R-Q1 a R-Q10, entre ellos que la `api` limita el cuerpo de aplicar a 256 KiB y el admin a 1 MiB, y el artículo capturado que después se inactiva;
  - 6 decisiones pedidas: sondas y axe, imagen anterior, usuario migrador temporal, datos en las bases de QA, escrituras con la `api` de `main` y cuerpos grandes.

  No se ejecutó ninguna prueba. Estado `NEEDS_QA_PLAN_APPROVAL`.
- 2026-12-03, senior-qa (Q2, PR 3, ronda 1): el usuario aprueba el plan ("Apruebo el plan de QA") y las decisiones 1 a 6 (citas en el plan). Se ejecuta el plan completo:
  - todos los CA del PR 3 en PASS;
  - la matriz de la API y del admin sin rutas abiertas de más y 0 claves de costo para Cocina;
  - concurrencia e idempotencia exactas en 20 de 20 repeticiones por escenario;
  - la migración sin pérdida;
  - la vuelta atrás con `main` según §6 y `verify` en 0;
  - axe en 0 en 96 combinaciones;
  - DEF-001 a DEF-003 (MINOR: ancla rota del error de artículo inactivo, 503 al reenviar "Abrir conteo" y límites de cuerpo de 1 MiB frente a 256 KiB) y OBS-1 a OBS-3.

  La limpieza se comprobó. Estado `QA_APPROVED`.
- 2026-12-03, senior-fullstack (T3, PR 3, correcciones de la ronda 1 de QA): decisiones del usuario: DEF-002, "Corregir en este PR (Recomendado)"; DEF-003, "Corregir en este PR (Recomendado)"; DEF-001, "Dejar como seguimiento (Recomendado)"; el texto del agente con el espacio corregido, "Sí, así está bien (Recomendado)" (aplicado por la sesión principal). Corregido DEF-002: el cliente acepta el 200 del reenvío al abrir un conteo. Corregido DEF-003: la API de aplicar admite 2 MiB (`COUNT_APPLY_BODY_LIMIT`), y el admin conserva lo escrito con un aviso ante un 413. Corregida la frase inexacta del ticket. DEF-001 y OBS-1 quedan como seguimientos. Validaciones:
  - `npm run typecheck` en 0 y `npm run lint` en 0;
  - `npm test` en 0: api, 58 archivos y 1299 pruebas; landing-pages, 65 y 922; inventory-manager, 21 y 323. No hay pruebas nuevas, solo ajustes en pruebas existentes; los dos archivos tocados tardan unos 1.3 s.
  - Limpieza comprobada: ninguna base `restaurante_test*`, ningún proceso de Vitest ni servidor, ninguna carpeta `.vitest`, y `git worktree list` solo muestra el checkout.

  Estado `NEEDS_IMPLEMENTATION_APPROVAL`, sin commits.
- 2026-12-03, senior-qa (Q2, PR 3, ronda 2): decisiones del usuario: DEF-002 y DEF-003, "Corregir en este PR (Recomendado)"; DEF-001, "Dejar como seguimiento (Recomendado)"; la edición del agente, "Sí, así está bien (Recomendado)"; y "Apruebo las correcciones". Se hace una revalidación acotada al diff de la ronda 2:
  - DEF-002 y DEF-003 se reproducen con el mismo escenario y están corregidos;
  - el aviso 413 del admin, probado con una API falsa, conserva lo escrito y axe da 0 violaciones a 4 anchos;
  - abrir, capturar y cancelar mantienen los 256 KiB;
  - el ciclo de conteos funciona y `verify` da 0;
  - `typecheck`, `lint` y las pruebas de api (1299) e inventory-manager (323) pasan.

  La limpieza se comprobó. Estado `QA_APPROVED`.
- 2026-12-03, senior-fullstack (T4, PR 3): el usuario autoriza el commit y el PR ("Sí, autorizo commit y PR"). Commit en `feature/REQ-F-052-operacion-diaria-inventario-conteos`, que incluye las ediciones de `.claude/CLAUDE.md` §8 y de `.claude/agents/senior-fullstack.md` que aplicó la sesión principal con la autorización expresa del usuario. PR a `main` abierto en borrador, que se marca como listo con este registro dentro. Seguimientos posteriores a T4: DEF-001 y OBS-1 del PR 3, y OBS-1 del PR 2. Estado `READY_FOR_MERGE`.
- 2026-12-03, senior-fullstack (T4, PR 3): se registra el PR #216 (https://github.com/orvigas/negocio/pull/216), con el commit `74bd233`. Este registro entra en el PR antes de marcarlo como listo; el CI se comprueba después con `gh pr checks`.
- 2026-12-03, senior-fullstack (T5): el usuario confirmó el merge del PR 3 ("continua") y autorizó el cierre con un PR de documentación ("haz todo tú, te autorizo"). PR #213 (merge `02860bc`), #215 (merge `7925545`) y #216 (merge `a5b91ae`, 2026-12-03 16:04:42 UTC), mergeados en `main`; despliegue de `a5b91ae` en `success` (`publish`, `vigente` y `deploy`). Ticket movido a `done/` con estado `DONE`. Seguimientos vigentes: DEF-001 y OBS-1 del PR 3, OBS-1 del PR 2 y los de T3 que siguen abiertos (2, 3, 4, 7 y 8). Se actualizan las referencias del marco de la épica (REQ-F-049).
