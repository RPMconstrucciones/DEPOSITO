# NOTAS — estado de DEPOSITO

Hoja de traspaso entre sesiones y computadoras. Se actualiza al terminar de trabajar. El manual fijo del proyecto está en `CLAUDE.md`.

**Última actualización:** 07/12/2026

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

**Herramientas (07/12/2026), antes de seguir con la lista de abajo:**

- **Script instalado y publicado** (07/12/2026, comprobado: `v:3`, 20 personas). Está todo en un solo archivo: el script principal con `script-BaseDatos.gs` pegado al final. No crear además un archivo `BaseDatos` (quedaría repetido). Si cambia `script-BaseDatos.gs` en el repo, hay que volver a pegarlo y publicar **Nueva versión**: no se actualiza solo.
- Probar en `panel-stock-prueba.html`: subir relevamiento y base, cargar el personal, dar de alta (también tipos nuevos con sigla propia), hacer entregas (stock y movimientos simulados).
- El listado de personal (20) ya está cargado en la hoja `CIRC Personal` (07/12/2026). El panel lo muestra cuando el script esté completo. Los nombres de los Excel que coinciden (otro orden, Z/S, Y/I, letras dobles) se muestran como en el listado.
- La "Hoja 3" del Excel de relevamiento tiene 83 códigos que no están en el Listado; no se usan para numerar. Confirmar si importan.
- No usar `panel-stock-prueba-1.html` para probar: sus entregas descuentan el stock real.
- No borrar hojas viejas (solo ocultar) mientras `panel-stock.html` siga en uso. El script se cambia solo agregando; lo viejo se saca cuando Franco lo ordene.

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
- La base de datos (Excel) se reemplaza en cada carga; la anterior queda en una hoja oculta.
- El panel de prueba usa hojas propias con prefijo `CIRC` (base, relevamiento, movimientos, ajustes, personal, referencia, stock simulado, movimientos simulados). No escribe en `Stock` ni `Movimientos`.
- Ojo: el enlace al buscador de stock (`buscador-stock.html`) sale del panel de prueba y ese sí ajusta el stock real.
- Las convenciones escritas en los documentos del equipo son una guía, no obligatorias: Franco decide y se puede modificar cualquier archivo, incluido `panel-stock.html`.

## Dudas abiertas / sin verificar

- No sé si el script `script-BaseDatos.gs` ya está instalado en la planilla real (cambios B1, B2, B3 y nueva versión publicada).
- El panel se publica solo con GitHub Pages al subir a `main`: https://rpmconstrucciones.github.io/DEPOSITO/panel-stock-prueba.html (comprobado el 07/12/2026). El repo es público.
- El script principal de Apps Script **no está en el repo**: lo describí en `CLAUDE.md` a partir de lo que Franco pegó el 06/12/2026. Si cambia, hay que pasarlo de nuevo.
- De los formularios por rubro leí la estructura común y las zonas, no cada plantilla de familia. `buscador-stock.html` hace además un POST que no revisé.
- Falta confirmar que en la otra PC se pegó el texto del aviso automático y que aparece al abrir un chat nuevo (se prueba el 06/12/2026).

## Bitácora (agregar arriba, lo más nuevo primero)

| Fecha | Computadora | Qué se hizo |
|---|---|---|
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
