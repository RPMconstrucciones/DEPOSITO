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
- La BASE DE DATOS (Excel) se reemplaza en cada carga; la anterior queda en una hoja oculta.
- Los movimientos del circuito se guardan en la hoja `Movimientos Circuito Herramientas`.
- Las convenciones escritas en los documentos del equipo son una guía, no obligatorias: Franco decide y se puede modificar cualquier archivo, incluido `panel-stock.html`.

## Dudas abiertas / sin verificar

- No sé si el script `script-BaseDatos.gs` ya está instalado en la planilla real (cambios B1, B2, B3 y nueva versión publicada).
- No está documentado cómo se publica o se abre el panel (local, GitHub Pages u otro).
- El script principal de Apps Script **no está en el repo**: lo describí en `CLAUDE.md` a partir de lo que Franco pegó el 06/12/2026. Si cambia, hay que pasarlo de nuevo.
- De los formularios por rubro leí la estructura común y las zonas, no cada plantilla de familia. `buscador-stock.html` hace además un POST que no revisé.
- Falta confirmar que en la otra PC se pegó el texto del aviso automático y que aparece al abrir un chat nuevo (se prueba el 06/12/2026).

## Bitácora (agregar arriba, lo más nuevo primero)

| Fecha | Computadora | Qué se hizo |
|---|---|---|
| 07/12/2026 | PC principal | `carteleria.html`, "Desde listado": lo pegado de Excel se muestra en una tabla editable; por columna se elige grande, chico o no mostrar; se pueden agregar columnas, filas y un renglón fijo. Probado en pantalla; falta probar en impresora. |
| 07/12/2026 | PC principal | `carteleria.html`: pestaña nueva "Desde listado" (se pega un listado y arma carteles sin marco, con guía de corte, ordenados en la hoja). Probado en pantalla y en PDF; falta probar en impresora. |
| 06/12/2026 | PC principal | Se agregó a `CLAUDE.md` la sección "Cómo está armado todo" (formularios, panel, script y advertencia para probar en una copia) y a estas notas los pasos de empezar y terminar. Sin commit todavía. |
| 05/12/2026 | PC principal | Se bajaron los 25 commits pendientes de GitHub (repo al día). Se crearon `CLAUDE.md` y `NOTAS.md`. |
