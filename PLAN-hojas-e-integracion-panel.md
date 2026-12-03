# Cómo queda integrado: panel, script y hojas del Excel

> Propuesta. No se modificó ni se borró nada. Base: `DEPOSITO (1).xlsx` (16 hojas), el script que pegaste y `panel-stock.html`.
> Lo vi solo en las copias descargadas: no puedo ver la planilla en línea, ni triggers, ni otros scripts que pudieran usar alguna hoja.

## 1. Las 16 hojas de la planilla, una por una

### A · No se tocan (las que nombraste)
| Hoja | Filas | Qué guarda |
|---|---|---|
| **Stock** | 1.699 | Artículos del depósito |
| **Movimientos** | 3.250 | Entradas, salidas y devoluciones de todo el stock |
| **Firmas Salidas** | 988 | Firma y N° de envío de cada salida |

### B · Herramientas: el script las usa en vivo (se conservan)
| Hoja | Filas | Para qué la usa el script | Cambio para el circuito |
|---|---|---|---|
| Unidades Herramientas | 1.757 | Estado actual de cada unidad. Ya tiene `FECHA ENTREGA`, `OBRA ACTUAL`, `REMITO ACTUAL` | Llenar siempre esas 3 columnas al mover |
| Movimientos Herramientas **Nuevos** | 645 | Libro de movimientos con código; es la que lee el panel (`HERR_HOJA_MOVS`) | Agregar **al final** 2 columnas: `REMITO`, `MOTIVO S/N` |
| Tenencias sin conteo | 932 | Libro de lo sin código y consumibles (solo agrega filas, con JSON) | Acciones nuevas (ver 3) |
| Stock Herramientas | 1.557 | Resumen calculado; el script la reescribe sola | Ninguno |
| REF Herramientas | 66 | Siglas y modo equipo/herramienta | Agregar HER, KHA, CON |
| Catalogo Siglas Herramientas | — | Siglas para codificar | Ninguno |
| Catalogo Personal Herramientas | — | Lista de personas | Ninguno |
| Registro Equipo y Herramientas | 1.545 | Altas de códigos; de ahí sale la numeración | Ninguno |

### C · Info vieja o copias: candidatas a sacar
| Hoja | Evidencia | Decisión |
|---|---|---|
| **Unidades Herramientas Prueba** | Copia de prueba; solo la usa la función `herr_crearHojasPruebaYNormalizar`. 1.529 de 1.757 filas ya difieren de la real | **Sacar** |
| **Respaldo resp 20261202 115709-0** | Copia automática del 02/12 (la crea el script antes de modificar unidades); ninguna función la lee. 580 filas ya difieren de la real | **Sacar** después de validar que Unidades está bien |
| **Movimientos Herramientas** (nombre viejo) | 396 filas de "conciliación" del 02/11 (origen Excel 30.10.26). El script lee "… Nuevos"; solo la nombra un comentario viejo y la función de pruebas. Ninguna fila es idéntica a las de Nuevos y **44 filas tienen códigos que no están en Nuevos** | **Exportar una copia** y después sacar |
| **Revisión Import Herramientas** | 141 avisos de la importación vieja (102 "lugar convertido", 19 "lugar vacío", 12 "código repetido", 6 "lugar no es persona", 1 "estado vacío"). Se vuelve a crear sola al importar | **Sacar** |

### D · Conservar por ahora
| Hoja | Por qué |
|---|---|
| **Listado de Equipos y herramient** (1.812 filas) | Es el relevamiento: 1.696 de 1.812 filas son idénticas al archivo del 6-10-26. El script la lee para completar el catálogo de personas (si está vacío) y para la importación al Registro. Es la base de la carga inicial. **No renombrar** (el nombre está fijo en el script). Se puede archivar cuando termine esa carga |

### E · Que no están hoy, el script las crea si las necesita
`Pendientes Relevamiento`, `Clasificacion Productos`, `Movimientos Traslados`, `Stock Traslados`.

### F · Archivo externo
El Excel **"MAS ACT HERRAMIENTAS Y EQUIPOS PAME"** (BASE DE DATOS) es la fuente de la conciliación (las 932 filas "TENENCIA BASE EXCEL"). Pasa a ser archivo histórico: el circuito reemplaza a la BASE DE DATOS.

**Resultado: 16 hojas → 12.** No hace falta ninguna hoja nueva.

## 2. Cómo sacar las hojas sin riesgo

1. **Hacer una copia de toda la planilla** (Archivo → Hacer una copia) con la fecha en el nombre.
2. En Google Sheets, **buscar en todas las hojas** el nombre de cada hoja a sacar por si alguna fórmula la nombra.
3. **Ocultar** (no borrar) las 4 hojas de C durante 1 o 2 semanas usando el panel normalmente.
4. De "Movimientos Herramientas" (viejo), descargar antes a Excel/CSV las 44 filas con códigos que no están en Nuevos.
5. Si no pasa nada, recién ahí eliminarlas. El historial de versiones de Sheets permite recuperarlas.
6. Si alguien ejecuta a mano `herr_crearHojasPruebaYNormalizar`, esa función fallará sin la hoja vieja: es una función de pruebas, no del panel.

## 3. Cómo queda el circuito dentro de las hojas (sin hojas nuevas)

| Qué | Dónde se guarda |
|---|---|
| Salida / devolución / traslado de algo **con código** | `Movimientos Herramientas Nuevos` (+ columnas REMITO y MOTIVO S/N al final) y se actualiza `Unidades Herramientas` (lugar/persona, fecha entrega, obra actual, remito actual) |
| Salida / devolución / consumo / traslado de algo **sin código** o **consumible** | `Tenencias sin conteo` (acciones nuevas; JSON con persona, obra, remito, cantidad) |
| Codificar lo sin código | Alta en `Registro Equipo y Herramientas` + `Unidades Herramientas`; en `Tenencias sin conteo` queda el evento CODIFICA que une el registro viejo con el código nuevo |
| **Relevamiento** (persona, fecha, resultado por línea) | `Tenencias sin conteo`, acción `RELEVAMIENTO` |
| **Obra terminada / reabierta** | `Tenencias sin conteo`, acciones `OBRA_FIN` / `OBRA_REABRE` (la lista de obras sale del autocompletado; opcional sumar una hoja de obras) |
| **Seguimiento de devolución** | `Tenencias sin conteo`, acción `SEGUIMIENTO` |
| Parámetros (90 días, aviso 15, seguimiento 7) | Constantes del script |
| Remitos históricos | En "Movimientos Herramientas Nuevos" el remito hoy está dentro del texto de observaciones (571 de 645 filas lo nombran): se puede pasar a la columna REMITO con un script de una sola vez |

Todo sigue siendo **solo agregar filas**: nada se edita ni se borra, y las hojas B existentes siguen leyéndose igual (el script lee solo las 16 primeras columnas de Movimientos, así que agregar columnas al final no lo rompe).

## 4. Cómo se integra con el panel (`panel-stock.html`)

El panel ya tiene la pestaña **Herramientas** con tres vistas: *Todas las herramientas*, *Por persona* e *Historial*, y dentro de *Por persona* el panel **"Tenencias sin conteo y artículos sin código"** (con "Vincular").

| Lugar del panel | Qué pasa |
|---|---|
| Herramientas → **Por persona** | Un solo listado con código + sin código + consumibles, con remito, obra y antigüedad. Botones: Devolver, Consumido, Traspasar, Codificar (la opción "Vincular" que ya existe sirve para consumibles cuando se carguen al Stock) |
| Herramientas → **Historial** | Misma vista con columna REMITO y los tipos nuevos |
| Herramientas → **Por obra** (nueva) | Quién tiene qué en cada obra, consumos por obra, "Marcar terminada" |
| Herramientas → **Obras terminadas** (nueva) | Lo que falta devolver, seguimiento por persona y alertas |
| Herramientas → **Relevamientos** (nueva) | A quién le toca cada 90 días, vencidos, no encontradas |
| Pestañas **Stock**, **Movimientos**, **Salidas acumuladas** | Sin cambios |
| Contador en la pestaña Herramientas | Rojo con las alertas |

Punto de contacto con el Stock: un consumible (disco de corte, mechas) se lleva como "A CARGO" sin tocar el Stock. Cuando se cargue como artículo del Stock se hace **Vincular** y desde esa fecha descuenta, sin perder el registro anterior.

Punto de contacto con **Firmas Salidas**: la firma y el N° de envío ya existen para las salidas de depósito. Opcional: usar el mismo flujo de firma para entregas de herramientas y guardar el N° de envío junto al remito. No es necesario para el circuito.

## 5. Orden sugerido para implementarlo sin riesgo

0. **Planilla y script de prueba**: copia de la planilla + copia del script con otra URL, y una copia del panel que apunte a esa URL. Todo se prueba ahí.
1. Columnas REMITO y MOTIVO S/N (al final) en Movimientos Herramientas Nuevos + remito obligatorio.
2. Acciones nuevas en Tenencias sin conteo y vista unificada "Por persona".
3. Vista "Por obra" y marcado de obra terminada + "Obras terminadas".
4. Relevamientos y alertas.
5. Carga inicial desde el relevamiento 6-10-26 (ver `CIRCUITO-herramientas-propuesta.md`, sección 8).
6. Recién después, limpiar las 4 hojas viejas (sección 2).

Cada etapa se puede probar y volver atrás porque no modifica lo existente.

## 6. Qué no pude comprobar
- Triggers del Apps Script, otros proyectos o libros que lean estas hojas.
- Estado actual de la planilla en línea (solo vi lo descargado; el respaldo es del 02/12).
- Si el script que pegaste es el 100 % del que está desplegado.
