# REQ-F-052 — T4 de la épica de inventario: producción por lotes, mermas, consumo interno, conteos físicos, mínimo y punto de reorden con alertas, y rol Cocina/Producción

## Estado

APPROVED

Siguiente paso: revisión técnica (senior-fullstack, T1). La hoja de ruta v6 ya está registrada en REQ-F-049 (autorizado por el usuario con "Sí, registrarla").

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

## Historial de cambios

### Versión 1 (2026-12-02)

Versión inicial aprobada. Sustituye al borrador v0 (no persistido) e incorpora P-T4-1 a P-T4-4 y PV-T4-1 a PV-T4-7, más las consecuencias derivadas confirmadas con la aprobación.

- 2026-12-02, senior-fullstack: la hoja de ruta v6 queda registrada en REQ-F-049 ("Sí, registrarla"); se actualizan las menciones de ese pendiente en este ticket. Sin cambios en el requisito.
