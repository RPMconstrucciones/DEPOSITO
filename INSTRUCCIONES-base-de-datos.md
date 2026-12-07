# Base de datos (Excel) → planilla → panel · instrucciones

Archivos de esta entrega
- `script-BaseDatos.gs` → archivo nuevo para el Apps Script de la planilla (no reemplaza nada).
- `panel-stock-prueba.html` → panel de prueba con la solapa **Herramientas → Base de datos (Excel)**.
- `panel-stock.html` → el panel que funciona hoy. **No se tocó.**

## 0. Hojas propias del panel de prueba (desde el 07/12/2026)

El panel de prueba escribe **solo** en estas hojas. Se crean solas la primera vez que hacen falta. **Nunca cambia `Stock` ni `Movimientos`.**

| Hoja | Qué guarda |
|---|---|
| `CIRC Base de datos` | El último Excel de base de datos subido (la versión previa queda oculta como "(anterior)") |
| `CIRC Relevamiento` | El último Excel de relevamiento subido (ídem) |
| `CIRC Movimientos` | Lo que se registra en el circuito (solo agrega filas) |
| `CIRC Ajustes` | Días de relevamiento, herramientas dadas de alta y siglas propias |
| `CIRC Personal` | Personal (de los Excel, de los movimientos o cargado a mano) |
| `CIRC Referencia` | Siglas y a qué herramienta corresponden (hoja `REF.` del relevamiento) |
| `CIRC Stock simulado` | Lo entregado "del stock" desde el circuito: es ficticio |
| `CIRC Movimientos simulados` | La fila que se habría escrito en `Movimientos` (mismas columnas); anular agrega la devolución |
| `CIRC Herramientas` | Solo qué herramientas existen: código, tipo, nombre, características, marca, modelo y serie. Sin personas. Sale del Listado de equipos más las altas del panel |
| `CIRC Herramientas detalle` | Lo mismo más estado, dónde está, persona, obra, fecha, de dónde sale el dato y qué revisar. Gana el dato más nuevo entre base de datos y relevamiento |

Las dos últimas (desde la versión 4 del script) se **reemplazan enteras** desde el panel: lo que se escriba a mano en ellas se pierde.

**Botón "Volver al inicio (prueba)"** (temporal, versión 4): saca los movimientos del circuito, el stock y los movimientos simulados, las altas y las siglas creadas en el panel. No toca base de datos, relevamiento, personal ni hojas reales. Lo que saca queda en hojas ocultas "(antes de reiniciar)" (solo la última vez).

El panel de prueba rechaza cualquier otro guardado (ingreso de stock, producto nuevo, ajustes, fotos).

## 1. Qué hace

1. Desde el panel subís el Excel **HERRAMIENTAS Y EQUIPOS PAME** (hoja `BASE DE DATOS`).
2. El panel lo lee, lo revisa y se lo manda al script.
3. El script deja **una sola hoja `CIRC Base de datos`**. Cada carga **reemplaza** a la anterior.
4. El panel lee esa hoja y calcula quién tiene qué (con remito, obra y fechas).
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
4. Comprobar: `TU_URL_DEL_SCRIPT?action=herr-circuito` tiene que mostrar `"ok":true,"soporta":true,"v":4`.

## 3. Usarlo cada día
Panel de prueba → **Herramientas → Base de datos (Excel)** → elegir el archivo → **Revisar archivo** → mirar el resumen (filas, nuevas, que ya no están, avisos) → **Subir y reemplazar la base**.
- Si el archivo trae mucho menos que lo que hay (menos del 70 %), pide una confirmación extra, por si se subió uno incompleto.
- Si algo falla a mitad de la carga, la base vigente **queda intacta** (se escribe primero en una hoja temporal y recién al final se intercambia).
- "Guardar solo en este navegador" carga el archivo sin subirlo a la planilla. Queda guardado en ese navegador (no se ve desde otra PC) hasta que se suba.

## 3 bis. Relevamiento (hoja "Listado de Equipos y herramient")

El Excel **Listado de equipos y herramientas** es el relevamiento que se fue haciendo. Se sube igual que la base de datos, desde **Herramientas → Subir relevamiento**.

1. Elegí el archivo → **Revisar archivo**. El panel lo lee (hoja `Listado de Equipos y herramient`), sugiere la **fecha del relevamiento** desde el nombre del archivo (`(6-10-26)` → 06/10/2026; la podés corregir) y, si el script está instalado, muestra cuántos códigos son nuevos, cuántos ya no están y cuántos **cambiaron de lugar o de persona** contra la hoja que hay hoy.
2. **Subir y reemplazar el relevamiento**: se escribe la hoja `CIRC Relevamiento`. La anterior queda **oculta** como `CIRC Relevamiento (anterior)`. La hoja vieja `Listado de Equipos y herramient` no se toca.
3. Qué hace el circuito con eso:
   - Cada persona que figura **A CARGO …** en `LUGAR / PERSONA` queda con ese relevamiento como su **último relevamiento** (fecha del paso 1). Con 06/10/2026 y los 90 días, el próximo les vence el **04/01/2027**.
   - La solapa tiene dos comparaciones (se elige arriba):
     - **Contra la base de datos (gana la fecha más reciente)**: para cada herramienta con código del relevamiento se busca su **movimiento más reciente en la base** (entrega, devolución o verificación en sitio) y se lo compara con la fecha del relevamiento.
       - La base tiene un movimiento **posterior** al relevamiento → **vale la base** (por ejemplo, el relevamiento la encontró con una persona y la base dice que la devolvió después).
       - El relevamiento es **más nuevo** que el último movimiento de la base → hay que **revisar la base** (la persona la tiene y la base la da por devuelta, o el relevamiento la ubica en otro lugar y la base la sigue teniendo a cargo).
       - Está a cargo en el relevamiento y **no figura en la base**, o está a cargo en la base y **no figura en el relevamiento**.
       - Cada fila dice qué dice el relevamiento, qué dice la base con su fecha y qué vale. Se puede filtrar, buscar y **descargar en CSV**.
     - **Contra el circuito**: lo mismo pero contra lo que calcula el panel, sea cual sea el origen elegido.

Detalles que cuida la carga:
- La hoja `CIRC Relevamiento` queda con título en la fila 2, encabezados en la fila 4, columnas B a Q y datos desde la fila 5.
- `FECHA DE ALTA` y `FECHA DE INICIO DE MTO PREV.` quedan como fecha real `dd/mm/aaaa`. `NUM.` y `N° SERIE` quedan como texto (no se pierde el `001`).
- Las filas que solo traen el `-` de la fórmula del código (el Excel la arrastra hasta la fila 1816) **no se suben**: no son herramientas.
- Avisa los **códigos repetidos** dentro del archivo (en la copia de prueba aparecieron, por ejemplo, `HER-319` a `HER-328` y `GRA-009` en el Excel viejo).
- Si el archivo trae mucho menos que la hoja actual (menos del 70 %) pide confirmación extra.
- Si algo falla a mitad de la carga, la hoja vigente queda intacta (se escribe primero en una hoja temporal).

## 3 ter. Movimientos del circuito (libro en la planilla)

Lo que se registra en el circuito de herramientas (entregas, **traslados de una persona a otra**, devoluciones, consumos, relevamientos, obras terminadas, seguimientos, anulaciones) ya **no depende del navegador**: queda guardado en la planilla.

- **Hoja `CIRC Movimientos`** (se crea sola la primera vez que se guarda un movimiento). Es un **libro**: solo **agrega** filas, nunca modifica ni borra. Cada fila trae fecha, tipo, persona, persona destino, obra, remito, motivo, observaciones, usuario y los ítems, para poder leerla en la planilla. La última columna (`JSON`) es la que usa el panel para reconstruir todo: **no se edita**. Una corrección es un movimiento nuevo (`ANULA`), como ya hacía el circuito.
- **Hoja `CIRC Ajustes`**: los ajustes del circuito (cada cuántos días se releva, unidades que se codificaron nuevas, siglas). Guarda la última versión.
- Es una hoja **nueva**: no toca `Movimientos Herramientas Nuevos` ni ninguna hoja que ya use el circuito que funciona. Las dos hojas nuevas tienen aviso de "no editar" (protección solo con advertencia).
- Cómo funciona en el panel:
  - Al registrar un movimiento se manda a la planilla en unos segundos. Arriba, junto a "Datos: …", se ve **"Movimientos guardados en la planilla ✓ (cantidad)"**.
  - El navegador guarda solo una **copia**. Si se borra (o se entra desde otra computadora), al abrir el panel los movimientos se **recuperan desde la planilla**.
  - Si la planilla no responde, el movimiento queda en el navegador marcado **"sin guardar"**, con un botón **Reintentar**, y el panel vuelve a intentar solo cada 30 segundos.
  - Si el script todavía no tiene la instalación, el panel muestra un aviso gris **"solo en este navegador · falta instalar el guardado"**, no envía nada y **no insiste** (no aparece el cartel rojo). Cuando se instale, el panel lo detecta solo (a lo sumo en 90 segundos o al recargar) y sube lo pendiente. El cartel rojo con **Reintentar** queda solo para errores reales (la planilla no responde o falta permiso).
  - Cada movimiento lleva un número propio que no se repite entre navegadores. Los movimientos viejos (`EV-0001`…) que ya tuvieras en un navegador se renumeran una sola vez (con un sufijo) y se suben solos a la planilla.
  - Los movimientos que cargan otras personas se ven al recargar o a los 90 segundos.
- **Consumibles: sí o no.** Al registrar una salida, las pestañas dicen "Herramienta con código", "Herramienta sin código (no consumible)" y "Consumible (se gasta)", y cada ítem agregado tiene un botón **Es consumible / No es consumible**. En la pestaña **Consumibles** (y en cada línea de Por persona) el botón **No es consumible / Es consumible** corrige lo ya cargado. El cambio se guarda como un movimiento más (`RECLASIFICA`) en la hoja del libro, **no borra ni modifica nada** y vale para todas las líneas del mismo artículo; se puede volver a cambiar cuando se quiera.
- La pestaña **Consumibles** se ve **por persona**: cada una con lo que tiene ("8 mechas · 2 discos"), el **remito** de donde viene cada línea, la obra y la fecha. También hay vista **por artículo** (con el remito de cada persona).
- Hace falta un usuario con **permiso de escritura** (igual que para subir la base de datos).
- El botón **Limpiar copia del navegador** borra solo la copia local: lo guardado en la planilla no se borra y vuelve a aparecer. Si había movimientos "sin guardar", avisa antes de limpiar.

## 4. Hojas viejas

Por ahora **no borrar nada**: se ocultan. No ejecutar `base_borrarHojasViejas` hasta que el circuito nuevo esté comprobado y Franco lo pida.

## 5. Fechas
- `CIRC Base de datos`: fecha real con formato `dd/MM/yyyy` (columnas FECHA, FECHA 2 y OBSERVACIONES cuando es una fecha).
- Panel: todo se muestra día/mes/año, y los cuadros que piden una fecha la piden como `21/11/2026`.
- Fechas inexistentes (por ejemplo `31/09/26`, que está en la fila 901 de tu Excel) no se inventan: se dejan como texto y se avisan en la revisión para que las corrijas en el Excel.
- Las demás hojas (`Unidades Herramientas`, `Movimientos Herramientas Nuevos`, etc.) **no se reformatearon** a propósito: el script las lee como texto `aaaa-mm-dd` para sus cálculos y cambiarles el formato podría romper la lectura. El panel igual las muestra día/mes/año.

## 6. Qué se probó y qué no (07/12/2026)
- Script contra una planilla simulada: hojas `CIRC`, personal sin repetir, stock simulado y anulación; `Stock`, `Movimientos` y las hojas viejas quedan igual.
- Panel con datos simulados: alta de herramienta, persona y sigla; entrega "del stock"; guardados bloqueados.
- Lectores del panel con los Excel reales (PAME y relevamiento del 6-10-26).
- **No probado** contra la planilla real de Google ni con el login real.

## 7. Siguiente paso posible
Que la carga sea **sin subir el archivo a mano**: una carpeta de Drive donde dejás el Excel y un disparador diario del script que lo tome solo. Se puede sumar sobre esta misma base.
