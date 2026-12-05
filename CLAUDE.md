# DEPOSITO — manual del proyecto

Panel web de stock y herramientas del depósito de RPM. Son archivos HTML que hablan con un script de Google Apps Script conectado a una planilla de Google Sheets. No hay build ni dependencias: se abren en el navegador.

Repositorio: `github.com/RPMconstrucciones/DEPOSITO`, rama `main`. Lo editan Franco y ingridpolli, así que **siempre `git pull` antes de empezar**.

## Archivos importantes

| Archivo | Qué es |
|---|---|
| `panel-stock.html` | Panel en uso hoy ("RPM Stock — Panel de Depósitos"). La URL del script está en `CONFIG.WEB_APP_URL`. |
| `panel-stock-prueba.html` | Copia del panel con el **circuito de herramientas y consumibles**. Es donde se prueba lo nuevo. |
| `script-BaseDatos.gs` | Código nuevo para pegar como archivo aparte en el Apps Script de la planilla. |
| `INSTRUCCIONES-base-de-datos.md` | Paso a paso de instalación del script (cambios B1, B2, B3 y publicar versión). |
| `INSTRUCTIVO-para-el-equipo.md` | Resumen de lo que se hizo y cómo se usa. |
| `CIRCUITO-herramientas-propuesta.md` | Explicación del circuito (remitos, S/N, codificar, relevamientos). |
| `PLAN-hojas-e-integracion-panel.md` | Las 16 hojas de la planilla y cuáles se pueden sacar. |
| `demo-*.html` | Demos de diseño, solo de referencia. |
| `4-*.html`, `5A.html`, `5B-*.html`, `aceites-combustibles.html`, `carteleria.html`, `tapas-luz.html`, `instalacion-electrica.html`, `buscador-stock.html` | Páginas por rubro y buscador (no documentadas en detalle). |
| `panel-antes.html`, `panel-stock copy.html` | Copias viejas del panel (por el nombre). No tocar salvo que se pida. |

## Convenciones del equipo (son una guía, no obligatorias)

Son acuerdos que quedaron escritos en los documentos del equipo. Quien decide es Franco: si pide algo distinto, se hace lo que pide, incluso modificar `panel-stock.html`.

- Lo nuevo del circuito se desarrolló en `panel-stock-prueba.html`. `panel-stock.html` es el panel en uso y se puede modificar cuando Franco lo pida; conviene probar antes de subir.
- Las hojas **Stock, Movimientos y Firmas Salidas** no se tocan ni se borran.
- El registro del circuito **solo agrega filas**. Nada se edita ni se borra: una corrección es un movimiento nuevo (Anular). La columna `JSON` no se edita.
- **Remito obligatorio** en entregas, devoluciones, consumos y traslados. Si no hay, se marca `S/N` con un motivo y se regulariza después.
- Lo que tiene cada persona u obra se **calcula** sumando y restando movimientos, nunca se guarda a mano.
- Los consumibles **no descuentan stock** hasta que se cargan como artículo del Stock y se vinculan.
- Cada carga de BASE DE DATOS **reemplaza** la anterior; no se mezclan.
- Todo cambio en la planilla o el script se prueba **primero en una copia** de la planilla.

## Cómo trabajar con Claude en este repo

- Hablar en español.
- Si Franco pide algo que contradice una convención de este archivo, se hace lo que él pide.
- No hacer `git pull`, `commit`, `push` ni borrar archivos sin confirmación explícita.
- Los mensajes de commit son cortos y en español, describiendo el cambio.
- Antes de empezar, leer `NOTAS.md` para saber el estado actual.
- Al terminar una sesión, actualizar `NOTAS.md` (estado, decisiones, pendientes y una línea en la bitácora con fecha y computadora).
- No guardar claves ni datos personales en el repo.
