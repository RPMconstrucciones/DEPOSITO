# Base de datos (Excel) → planilla → panel · instrucciones

Archivos de esta entrega
- `script-BaseDatos.gs` → archivo nuevo para el Apps Script de la planilla (no reemplaza nada).
- `panel-stock-prueba.html` → panel de prueba con la solapa **Herramientas → Base de datos (Excel)**.
- `panel-stock.html` → el panel que funciona hoy. **No se tocó.**

## 0. Hojas propias del panel de prueba (desde la versión 5 del script, 08/12/2026)

El panel de prueba escribe **solo** en estas hojas. Se crean solas cuando hacen falta. **Nunca cambia `Stock` ni `Movimientos`.**

| Hoja | Qué guarda |
|---|---|
| `CIRC Herramientas Stock` | Código y nombre de cada herramienta (del Listado de equipos y de las altas del panel), con marca/modelo/serie |
| `CIRC Herramientas Movimientos` | Todo lo que pasó, una fila por movimiento: base de datos, relevamiento y panel. La columna `VIENE DE` dice de dónde sale y `LA TIENE AHORA` marca lo que sigue afuera |
| `CIRC Control relevamientos` | Historial de relevamientos. A la derecha, los plazos (se pueden cambiar los números) |
| `CIRC Stock sin código` | Provisoria: herramientas sin código, consumibles y baldes. Las columnas "(a mano)" se respetan |
| `CIRC Personal` | Personal |
| `CIRC Referencia` | Siglas y a qué herramienta corresponden |
| `CIRC Stock simulado` | Solo si se entrega algo "del stock": es ficticio |
| `CIRC Movimientos simulados` | La fila que se habría escrito en `Movimientos` |

- Los nombres quedan como están escritos en cada Excel: no se cruzan por código.
- El panel **no lee lo que se escriba a mano** en `CIRC Herramientas Movimientos`. Para arreglar qué herramienta es: pestaña **Corregir herramienta** (solo gerencia).
- Las columnas ocultas "(no editar)" las usa el script: no tocarlas.
- **Volver al inicio (prueba)**: borra, sin copias, lo cargado desde el panel (movimientos, simulados, altas y siglas propias). Quedan los Excel subidos, las correcciones, el personal y los plazos.
- Las hojas de la versión anterior (`CIRC Base de datos`, `CIRC Relevamiento`, `CIRC Herramientas`, `CIRC Herramientas detalle`, `CIRC Ajustes`) ya no se usan: se pueden borrar. Después de publicar la versión 5 hay que **subir de nuevo los dos Excel**.

El panel de prueba rechaza cualquier otro guardado (ingreso de stock, producto nuevo, ajustes, fotos).

## 1. Qué hace

1. Desde el panel subís el Excel **HERRAMIENTAS Y EQUIPOS PAME** (hoja `BASE DE DATOS`).
2. El panel lo lee, lo revisa y se lo manda al script.
3. El script pasa esas filas a `CIRC Herramientas Movimientos` (`VIENE DE` = BASE DE DATOS). Cada carga **reemplaza** las de la carga anterior.
4. El panel las lee y calcula quién tiene qué (con remito, obra y fechas).
5. Todas las fechas de la hoja quedan como fecha real y se ven **dd/mm/aaaa**.

Cómo se interpreta tu Excel (igual que lo hace hoy el script con `rpm_excelActivo`): cada fila es un episodio de entrega y `MOVIMIENTO` dice cómo está hoy.
- `A CARGO`, `PARA OBRA`, `PARA SERVICIO`, `ENTREGADO`, `DEVOLUCION INCOMPLETA` → **sigue afuera**.
- `DEVUELTO`, `CONSUMIDO`, `BAJA`, `REPARACIÓN` → cerrado (la fecha de devolución es la que está en `OBSERVACIONES`).
- `CANCELADO` o sin movimiento → se ignora.
- `VERIFICACION EN SITIO` + `FECHA 2` → se toma como relevamiento de esa persona (EN SITIO = lo tiene; NO ENCONTRADO EN SITIO = a verificar).

Con tu archivo `MAS ACT HERRAMIENTAS Y EQUIPOS PAME (3).xlsx`: 2.152 filas, movimientos del 17/10/2023 al 03/12/2026, **1.069 líneas a cargo de 46 personas**, sin inconsistencias. Las 110 celdas `#REF!` de `TOTAL $` se ignoran (no son movimientos).

## 2. Instalar el script (una sola vez, ~5 minutos)

**Antes de empezar:** Archivo → Hacer una copia de la planilla. Estos pasos solo agregan; no borran nada.

Apps Script junta todos sus archivos en uno solo, así que `script-BaseDatos.gs` puede ir de cualquiera de las dos formas (una sola, no las dos). Tenerlo en GitHub no alcanza: mientras no esté pegado en Apps Script no hace nada.

1. En el editor de Apps Script: **+** (al lado de "Archivos") → **Secuencia de comandos** → nombre `BaseDatos` → pegar todo `script-BaseDatos.gs`. O, si no se encuentra el **+**, pegar todo `script-BaseDatos.gs` al final del script principal.
2. En el script principal, 4 agregados:

**1) En `doGet`**, debajo de la línea de `herr-datos`:
```js
  if (/^herr-(base|relev|circuito)$/.test(params.action || '')) return base_doGet(params);
```
**2) En `doPostConLock_`**, en las dos condiciones de `herr-foto-guardar` (permiso de escritura y autor), sumar:
```js
|| /^(base-subir|relev-subir|circ-[a-z]+)$/.test(data.accion || '')
```
**3) Que no pase a mayúsculas lo del circuito** (rompería las referencias entre movimientos):
```js
    if (!/^(base-subir|relev-subir|circ-[a-z]+)$/.test(data.accion || '')) data = sanitizarPayloadMayusculas(data);
```
**4) En la cadena de `else if`**, antes de `rpm-registro-revisar` (si queda después del `else` final, se tomaría como un movimiento de stock):
```js
    } else if (/^(base-subir|relev-subir|circ-[a-z]+)$/.test(data.accion || '')) {
      respuesta = base_despachar_(data, ss);
```
3. Implementar → **Administrar implementaciones** → lápiz ✏️ → Versión: **Nueva versión** → Implementar. La URL no cambia.
4. Comprobar: `TU_URL_DEL_SCRIPT?action=herr-circuito` tiene que mostrar `"ok":true,"soporta":true,"v":5`.

## 3. Usarlo cada día
Panel de prueba → **Herramientas → Base de datos (Excel)** → elegir el archivo → **Revisar archivo** → mirar el resumen (filas, nuevas, que ya no están, avisos) → **Subir y reemplazar la base**.
- Si el archivo trae mucho menos que lo que hay (menos del 70 %), pide una confirmación extra, por si se subió uno incompleto.
- Si algo falla a mitad de la carga, la base vigente **queda intacta** (se escribe primero en una hoja temporal y recién al final se intercambia).
- "Guardar solo en este navegador" carga el archivo sin subirlo a la planilla. Queda guardado en ese navegador (no se ve desde otra PC) hasta que se suba.

## 3 bis. Relevamiento (hoja "Listado de Equipos y herramient")

El Excel **Listado de equipos y herramientas** es el relevamiento que se fue haciendo. Se sube igual que la base de datos, desde **Herramientas → Subir relevamiento**.

1. Elegí el archivo → **Revisar archivo**. El panel lo lee (hoja `Listado de Equipos y herramient`), sugiere la **fecha del relevamiento** desde el nombre del archivo (`(6-10-26)` → 06/10/2026; la podés corregir) y, si el script está instalado, muestra cuántos códigos son nuevos, cuántos ya no están y cuántos **cambiaron de lugar o de persona** contra lo que hay hoy.
2. **Subir y reemplazar el relevamiento**: se pasan las filas a `CIRC Herramientas Movimientos` y se actualiza `CIRC Herramientas Stock`. La hoja vieja `Listado de Equipos y herramient` no se toca.
3. Qué hace el circuito con eso:
   - Cada persona que figura **A CARGO …** en `LUGAR / PERSONA` queda con ese relevamiento como su **último relevamiento** (fecha del paso 1). Con 06/10/2026 y los 90 días, el próximo les vence el **04/01/2027**.
   - No se compara por código contra la base de datos: el relevamiento queda como control.

Detalles que cuida la carga:
- `FECHA DE ALTA` y `FECHA DE INICIO DE MTO PREV.` quedan como fecha real `dd/mm/aaaa`. `NUM.` y `N° SERIE` quedan como texto (no se pierde el `001`).
- Las filas que solo traen el `-` de la fórmula del código (el Excel la arrastra hasta la fila 1816) **no se suben**: no son herramientas.
- Avisa los **códigos repetidos** dentro del archivo (en la copia de prueba aparecieron, por ejemplo, `HER-319` a `HER-328` y `GRA-009` en el Excel viejo).
- Si el archivo trae mucho menos que la hoja actual (menos del 70 %) pide confirmación extra.
- Si algo falla a mitad de la carga, lo vigente queda intacto (se escribe primero en una hoja temporal).

## 3 ter. Movimientos del circuito (libro en la planilla)

Lo que se registra en el circuito de herramientas (entregas, **traslados de una persona a otra**, devoluciones, consumos, relevamientos, obras terminadas, seguimientos, anulaciones) ya **no depende del navegador**: queda guardado en la planilla.

- **Hoja `CIRC Herramientas Movimientos`**: lo registrado en el panel queda con `VIENE DE` = PANEL. Una corrección es un movimiento nuevo (`ANULA`). No toca `Movimientos Herramientas Nuevos` ni ninguna hoja que use el circuito que funciona.
- Los plazos están en `CIRC Control relevamientos`.
- Cómo funciona en el panel:
  - Al registrar un movimiento se manda a la planilla en unos segundos. Arriba, junto a "Datos: …", se ve **"Movimientos guardados en la planilla ✓ (cantidad)"**.
  - El navegador guarda solo una **copia**. Si se borra (o se entra desde otra computadora), al abrir el panel los movimientos se **recuperan desde la planilla**.
  - Si la planilla no responde, el movimiento queda en el navegador marcado **"sin guardar"**, con un botón **Reintentar**, y el panel vuelve a intentar solo cada 30 segundos.
  - Si el script todavía no tiene la instalación, el panel muestra un aviso gris **"solo en este navegador · falta instalar el guardado"**, no envía nada y **no insiste** (no aparece el cartel rojo). Cuando se instale, el panel lo detecta solo (a lo sumo en 90 segundos o al recargar) y sube lo pendiente. El cartel rojo con **Reintentar** queda solo para errores reales (la planilla no responde o falta permiso).
  - Cada movimiento lleva un número propio que no se repite entre navegadores. Los movimientos viejos (`EV-0001`…) que ya tuvieras en un navegador se renumeran una sola vez (con un sufijo) y se suben solos a la planilla.
  - Los movimientos que cargan otras personas se ven al recargar o a los 90 segundos.
- **Consumibles: sí o no.** Al registrar una salida, las pestañas dicen "Herramienta con código", "Herramienta sin código (no consumible)" y "Consumible (se gasta)", y cada ítem agregado tiene un botón **Es consumible / No es consumible**. En la pestaña **Consumibles** (y en cada línea de Por persona) el botón **No es consumible / Es consumible** corrige lo ya cargado. El cambio se guarda como un movimiento más (`RECLASIFICA`) en la misma hoja, **no borra ni modifica nada** y vale para todas las líneas del mismo artículo; se puede volver a cambiar cuando se quiera.
- La pestaña **Consumibles** se ve **por persona**: cada una con lo que tiene ("8 mechas · 2 discos"), el **remito** de donde viene cada línea, la obra y la fecha. También hay vista **por artículo** (con el remito de cada persona).
- Hace falta un usuario con **permiso de escritura** (igual que para subir la base de datos).
- El botón **Limpiar copia del navegador** borra solo la copia local: lo guardado en la planilla no se borra y vuelve a aparecer. Si había movimientos "sin guardar", avisa antes de limpiar.

## 4. Hojas viejas

Por ahora **no borrar nada**: se ocultan. No ejecutar `base_borrarHojasViejas` hasta que el circuito nuevo esté comprobado y Franco lo pida.

## 5. Fechas
- `CIRC Herramientas Movimientos`: las fechas quedan como fecha real.
- Panel: todo se muestra día/mes/año, y los cuadros que piden una fecha la piden como `21/11/2026`.
- Fechas inexistentes (por ejemplo `31/09/26`, que está en la fila 901 de tu Excel) no se inventan: se dejan como texto y se avisan en la revisión para que las corrijas en el Excel.
- Las demás hojas (`Unidades Herramientas`, `Movimientos Herramientas Nuevos`, etc.) **no se reformatearon** a propósito: el script las lee como texto `aaaa-mm-dd` para sus cálculos y cambiarles el formato podría romper la lectura. El panel igual las muestra día/mes/año.

## 6. Qué se probó y qué no (08/12/2026)
- Script contra una planilla simulada: las hojas del circuito, correcciones y volver al inicio; `Stock`, `Movimientos` y las hojas viejas quedan igual.
- Panel y script juntos con copias de los datos reales: entrega de prueba, corregir y deshacer, volver al inicio.
- **No probado** contra la planilla real de Google ni con el login real. La subida de los Excel desde la pantalla no se volvió a probar con el archivo.

## 7. Siguiente paso posible
Que la carga sea **sin subir el archivo a mano**: una carpeta de Drive donde dejás el Excel y un disparador diario del script que lo tome solo. Se puede sumar sobre esta misma base.
