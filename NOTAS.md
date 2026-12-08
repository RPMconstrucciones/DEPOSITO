# NOTAS — estado de DEPOSITO

Hoja de traspaso entre sesiones y computadoras. Se actualiza al terminar de trabajar. El manual fijo del proyecto está en `CLAUDE.md`.

**Última actualización:** 08/12/2026

## Pasos de cada día

**Al empezar**
1. Abrir el chat de Claude Code dentro de la carpeta DEPOSITO.
2. Si el aviso dice que faltan cambios de GitHub, decir "bajá los cambios" (o usar Sync en Antigravity). Claude no baja nada sin que se lo confirmen.
3. Escribir: "leé las notas y decime en qué quedamos".

**Al terminar**
1. Escribir "terminamos por hoy".
2. Claude actualiza este archivo (estado, pendientes, bitácora) y pregunta antes de subir.
3. Confirmar el commit y el push. **Si no se sube, la otra PC no ve nada.**
4. Recién ahí cambiar de computadora.

## Dónde estamos

- El circuito de herramientas y consumibles está armado en `panel-stock-prueba.html` (trabajo de ingridpolli, 3 al 5 de diciembre): entrega con varios ítems, remito y obra, consumibles por persona, movimientos guardados en la planilla, carga de BASE DE DATOS y de relevamiento, comparación entre ambos.
- Franco hizo mejoras de vista celular en el panel (2 de diciembre): filas como tarjetas, menú lateral con hamburguesa, columnas fijas en la tabla de stock.
- Último commit en GitHub al 05/12/2026: "Registrar entrega: botón principal en el circuito y guardado directo sin descuento de stock".

## Lo que sigue

**Herramientas (08/12/2026), antes de seguir con la lista de abajo:**

- **Hojas nuevas (v5) publicadas** (comprobado el 08/12/2026): panel subido, script responde `v:5` y las 5 hojas viejas del circuito ya están borradas. Base de datos (2181 filas) y relevamiento del 06/10/2026 (1621 filas) subidos y todas las hojas escritas: 1085 renglones "la tiene ahora", 417 artículos sin código, 54 renglones de relevamientos.
- La primera vez las hojas de control y sin código no se escribieron solas después de subir los Excel (causa no confirmada); se escribieron con "Actualizar la planilla". Después de cada carga, mirar que aparezca "Planilla actualizada".
- Para ordenar en los Excel: hay personas escritas de dos formas (figuran como "nunca relevado" aunque se relevaron) y herramientas con el código escrito dentro del nombre (salen como "sin código"; se pueden arreglar con "Corregir herramienta").
- Vencidos el relevamiento de los dos talleres (herrería y mantenimiento mecánico).
- El script está todo en un solo archivo (el principal con `script-BaseDatos.gs` al final). No crear además un archivo `BaseDatos`. Tener el cambio en GitHub no alcanza: hay que pegarlo y publicar.
- Códigos repetidos en el Excel del listado: GRA-009 y HER-319 a HER-328 (herramientas distintas con el mismo código). Corregir en el Excel.
- La ventana de entrega todavía ofrece también los códigos que solo están en la base de datos.
- La hoja "Stock sin código" es provisoria: la idea es pasar esas cosas al Stock real más adelante. Hoy no se descuenta nada del Stock real.
- La "Hoja 3" del Excel de relevamiento tiene 83 códigos que no están en el Listado; no se usan para numerar. Confirmar si importan.
- No usar `panel-stock-prueba-1.html` para probar: sus entregas descuentan el stock real.
- Hojas viejas ocultas: se pueden borrar `Unidades Herramientas Prueba`, `Respaldo resp …`, `Movimientos Herramientas` (sin "Nuevos") y `Revisión Import Herramientas`. Las otras 9 las usa `panel-stock.html`: no borrarlas. Hacer una copia de la planilla antes de borrar.

Según `PLAN-hojas-e-integracion-panel.md` (sección 5):

1. Probar todo en una copia de la planilla y del script.
2. Columnas `REMITO` y `MOTIVO S/N` en `Movimientos Herramientas Nuevos`.
3. Acciones nuevas en `Tenencias sin conteo` y vista unificada "Por persona".
4. Vistas "Por obra" y "Obras terminadas", y después relevamientos con alertas.
5. Carga inicial desde el relevamiento del 6-10-26.
6. Recién al final, ocultar y después sacar las 4 hojas viejas (16 hojas pasan a 12).

## Decisiones tomadas

- Un movimiento es un remito con varias líneas. El registro solo agrega filas.
- Lo que tiene cada persona se calcula; no se edita a mano.
- Los consumibles no descuentan stock hasta vincularlos a un artículo del Stock.
- Los Excel que se suben no se copian en hojas propias: alimentan las hojas del circuito. Cada carga reemplaza solo su parte.
- Hojas del circuito (v5): `CIRC Herramientas Stock`, `CIRC Herramientas Movimientos`, `CIRC Personal`, `CIRC Referencia`, `CIRC Control relevamientos` (con los plazos a la vista), `CIRC Stock sin código` (provisoria) y, solo si se entrega algo "del stock", `CIRC Stock simulado` y `CIRC Movimientos simulados`. No escribe en `Stock` ni `Movimientos`.
- No se cruzan por código los nombres de la base de datos con los del listado. Quién tiene qué sale de la base de datos más el panel; el relevamiento queda como control.
- Solo la cuenta de gerencia puede corregir qué herramienta es en un renglón; queda guardado lo que decía antes.
- Ojo: el enlace al buscador de stock (`buscador-stock.html`) sale del panel de prueba y ese sí ajusta el stock real.
- Las convenciones escritas en los documentos del equipo son una guía, no obligatorias: Franco decide y se puede modificar cualquier archivo, incluido `panel-stock.html`.

## Dudas abiertas / sin verificar

- El panel se publica solo con GitHub Pages al subir a `main`: https://rpmconstrucciones.github.io/DEPOSITO/panel-stock-prueba.html (comprobado el 07/12/2026). El repo es público.
- El script principal de Apps Script **no está en el repo**: lo describí en `CLAUDE.md` a partir de lo que Franco pegó el 06/12/2026. Si cambia, hay que pasarlo de nuevo.
- De los formularios por rubro leí la estructura común y las zonas, no cada plantilla de familia. `buscador-stock.html` hace además un POST que no revisé.
- Falta confirmar que en la otra PC se pegó el texto del aviso automático y que aparece al abrir un chat nuevo (se prueba el 06/12/2026).

## Bitácora (agregar arriba, lo más nuevo primero)

| Fecha | Computadora | Qué se hizo |
|---|---|---|
| 08/12/2026 | PC principal | **Hojas nuevas (v5)**: pocas hojas y sin copias de los Excel, sin `CIRC Ajustes`, control de relevamientos con plazos editables, stock sin código, y "Corregir herramienta" para gerencia. Probado con el script contra una planilla simulada y el panel con los datos reales (entrega, corrección y deshacer, volver al inicio; Stock real sin cambios). **Falta** publicar el script, subir el panel y volver a cargar los dos Excel. |
| 07/12/2026 | PC principal | Franco pidió **no cruzar** la base de datos con el Listado de equipos: son dos cosas separadas. "Todas las herramientas" y las hojas `CIRC Herramientas` / `detalle` salen solo del relevamiento, más altas y movimientos del panel (1609 en las dos). Se ocultó "Comparar el relevamiento". Sin cambios en el script. Probado en simulación. Relevamiento ya subido a la planilla. **Falta** subir el panel a GitHub y "Actualizar las hojas". Pendiente: 11 códigos repetidos en el Excel (GRA-009, HER-319 a HER-328) y decidir si queda una sola hoja de herramientas. La ventana de entrega todavía ofrece también los códigos que solo están en la base. |
| 07/12/2026 | PC principal | Franco publicó el script **v4**. Comprobado en la planilla real: responde v4, 20 personas, 0 movimientos, base 2181 filas y el Stock se lee bien. **Falta** subir el relevamiento (6-10-26) y "Actualizar las hojas"; hasta entonces no existen `CIRC Herramientas` ni `CIRC Herramientas detalle`. |
| 07/12/2026 | PC principal | Botón temporal "Volver al inicio (prueba)" (script v4, acción `circ-reiniciar`) y arreglo de la numeración de los movimientos simulados. Probado en simulación. Comprobado en la planilla real: sigue publicado el script v3, la base de datos está subida (2181 filas) y el relevamiento **no**. **Falta** pegar `TODO-EN-UNO.gs` y publicar nueva versión, subir el relevamiento y "Actualizar las hojas". |
| 07/12/2026 | PC principal | "Todas las herramientas" cruza por código: nombre del Listado de equipos y ubicación según el dato más nuevo (base o relevamiento). Script v4: hojas `CIRC Herramientas` (sin personas) y `CIRC Herramientas detalle`, que el panel rehace solo. Probado en simulación con los Excel nuevos (1609 herramientas del listado; 35 códigos solo en la base; 63 para revisar). **Falta** pegar `TODO-EN-UNO.gs`, publicar nueva versión y subir el relevamiento. |
| 07/12/2026 | PC principal | Panel de prueba: pestaña "Todas las herramientas" (listado por código con estado y dónde está, búsqueda, filtros y descarga para Excel). Se calcula con relevamiento + base + movimientos; no crea hojas ni cambia el script. Probado en pantalla con los Excel reales (1643 códigos). Franco ocultó las 13 hojas viejas. Falta subir el relevamiento a la planilla. |
| 07/12/2026 | PC principal | Se armó el script en un solo archivo (fuera del repo) y se subieron a GitHub los cambios del día. Falta instalar el módulo y publicar nueva versión. |
| 07/12/2026 | PC principal | Panel de prueba: tipo y código propios con aviso de choques, listado de personal pegable, Excel guardados en el navegador. Script (v3): hoja `CIRC Movimientos simulados`. Probado con simulación y los Excel reales; falta instalar. Sin commit. |
| 07/12/2026 | PC principal | Panel de prueba: pestaña "Personal y códigos" (personal, siglas de `REF.`, alta con código siguiente), entregas "del stock" simuladas y guardados reales bloqueados. Script: hojas nuevas `CIRC`. Probado con simulación y lectura de los Excel reales; falta instalar el script. Sin commit. |
| 07/12/2026 | PC principal | El panel de prueba anterior quedó como `panel-stock-prueba-1.html`. `panel-stock-prueba.html` ahora tiene solo el circuito nuevo: sin "Mov. Herramientas", sin pantallas ni lecturas de las hojas viejas; las herramientas salen del Excel subido (base de datos y relevamiento). Probado en pantalla con datos simulados. Sin commit. |
| 07/12/2026 | PC principal | `carteleria.html`, "Desde listado": lo pegado de Excel se muestra en una tabla editable; por columna se elige grande, chico o no mostrar; se pueden agregar columnas, filas y un renglón fijo. Probado en pantalla; falta probar en impresora. |
| 07/12/2026 | PC principal | `carteleria.html`: pestaña nueva "Desde listado" (se pega un listado y arma carteles sin marco, con guía de corte, ordenados en la hoja). Probado en pantalla y en PDF; falta probar en impresora. |
| 06/12/2026 | PC principal | Se agregó a `CLAUDE.md` la sección "Cómo está armado todo" (formularios, panel, script y advertencia para probar en una copia) y a estas notas los pasos de empezar y terminar. Sin commit todavía. |
| 05/12/2026 | PC principal | Se bajaron los 25 commits pendientes de GitHub (repo al día). Se crearon `CLAUDE.md` y `NOTAS.md`. |
