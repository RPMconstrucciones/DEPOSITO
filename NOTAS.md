# NOTAS — estado de DEPOSITO

Hoja de traspaso entre sesiones y computadoras. Se actualiza al terminar de trabajar. El manual fijo del proyecto está en `CLAUDE.md`.

**Última actualización:** 05/12/2026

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

## Dudas abiertas / sin verificar

- No sé si el script `script-BaseDatos.gs` ya está instalado en la planilla real (cambios B1, B2, B3 y nueva versión publicada).
- `INSTRUCTIVO-para-el-equipo.md` dice que `panel-stock.html` no se modifica, pero el historial muestra cambios en ese archivo (Franco el 02/12 y varios commits de ingridpolli). Aclarar cuál es la regla vigente.
- No está documentado cómo se publica o se abre el panel (local, GitHub Pages u otro).
- Las páginas por rubro (`4-*.html`, `5A.html`, etc.) no están descriptas.

## Bitácora (agregar arriba, lo más nuevo primero)

| Fecha | Computadora | Qué se hizo |
|---|---|---|
| 05/12/2026 | PC principal | Se bajaron los 25 commits pendientes de GitHub (repo al día). Se crearon `CLAUDE.md` y `NOTAS.md`. |
