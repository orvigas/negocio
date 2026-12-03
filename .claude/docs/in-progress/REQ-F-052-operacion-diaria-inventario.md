# REQ-F-052 — T4 de la épica de inventario: producción por lotes, mermas, consumo interno, conteos físicos, mínimo y punto de reorden con alertas, y rol Cocina/Producción

## Estado

IN_PROGRESS

PR 1 (reorden y rol Cocina) mergeado. El usuario mergeó el PR #213 (https://github.com/orvigas/negocio/pull/213) en `main` con el merge `02860bc` (2026-12-03 00:13:22 UTC). La cabeza del PR era el commit `7a3921e`, con el CI en `pass`: `calidad`, `docker`, `auditoria`, `pruebas (1/2)`, `pruebas (2/2)`, `verificacion` y `cambios`.

El ticket sigue en `in-progress/` hasta el merge del PR 3. El PR 2 (lotes, mermas y consumo interno) está pendiente de que el usuario lo pida, y saldrá de `main` actualizado con el sufijo `-lotes`. Technical Action Plan aprobado por el usuario el 2026-12-02 ("Apruebo el plan"), con D-SF-1 a D-SF-7.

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
