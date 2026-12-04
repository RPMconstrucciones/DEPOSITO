# Base de datos (Excel) → planilla → panel · instrucciones

Archivos de esta entrega
- `script-BaseDatos.gs` → archivo nuevo para el Apps Script de la planilla (no reemplaza nada).
- `panel-stock-prueba.html` → panel de prueba con la solapa **Herramientas → Base de datos (Excel)**.
- `panel-stock.html` → el panel que funciona hoy. **No se tocó.**

## 1. Qué hace

1. Desde el panel subís el Excel **HERRAMIENTAS Y EQUIPOS PAME** (hoja `BASE DE DATOS`).
2. El panel lo lee, lo revisa y se lo manda al script.
3. El script deja **una sola hoja `BASE DE DATOS`** en la planilla. Cada carga **reemplaza** a la anterior: no se acumulan ni se mezclan.
   La versión previa queda en una hoja **oculta** `BASE DE DATOS (anterior)` por si hay que volver atrás.
4. El panel lee esa hoja y calcula quién tiene qué (con remito, obra y fechas). En la solapa podés elegir si el circuito usa **la base subida** o **las hojas de siempre**.
5. Todas las fechas de la hoja quedan como fecha real y se ven **dd/mm/aaaa**. En el panel también.

Cómo se interpreta tu Excel (igual que lo hace hoy el script con `rpm_excelActivo`): cada fila es un episodio de entrega y `MOVIMIENTO` dice cómo está hoy.
- `A CARGO`, `PARA OBRA`, `PARA SERVICIO`, `ENTREGADO`, `DEVOLUCION INCOMPLETA` → **sigue afuera**.
- `DEVUELTO`, `CONSUMIDO`, `BAJA`, `REPARACIÓN` → cerrado (la fecha de devolución es la que está en `OBSERVACIONES`).
- `CANCELADO` o sin movimiento → se ignora.
- `VERIFICACION EN SITIO` + `FECHA 2` → se toma como relevamiento de esa persona (EN SITIO = lo tiene; NO ENCONTRADO EN SITIO = a verificar).

Con tu archivo `MAS ACT HERRAMIENTAS Y EQUIPOS PAME (3).xlsx`: 2.152 filas, movimientos del 17/10/2023 al 03/12/2026, **1.069 líneas a cargo de 46 personas**, sin inconsistencias. Las 110 celdas `#REF!` de `TOTAL $` se ignoran (no son movimientos).

## 2. Instalar el script (una sola vez, ~5 minutos)

**Antes de empezar:** Archivo → Hacer una copia de la planilla. (Es solo por precaución; estos pasos no borran nada.)

### Paso A · Agregar el archivo
En el editor de Apps Script de la planilla: **+** → **Secuencia de comandos** → nombre `BaseDatos` → pegar todo el contenido de `script-BaseDatos.gs`.

### Paso B · Tres cambios en tu script actual

**B1. En `doGet`**, justo debajo de la línea `herr-datos`:
```js
  if (params.action === 'herr-datos') return herr_doGet(params);
  if (/^herr-(base|relev|circuito)$/.test(params.action || '')) return base_doGet(params);      // ← agregar esta línea
```

**B2. En `doPostConLock_`**, en las dos líneas de `herr-foto-guardar` (son las que piden usuario con permiso de escritura):
```js
    if (data.accion === 'herr-foto-guardar' || data.accion === 'herr-confirmar-fecha' || /^(base-subir|relev-subir|circ-guardar)$/.test(data.accion || '') || /^rpm-(registro|tenencias|excel)-/.test(data.accion || '')) {
      const authFoto = autenticar_(data.token);
      if (!authFoto.ok || authFoto.rol === 'lectura') return jsonResp({ok:false,error:'Ingresá con un usuario con permiso de escritura para guardar fotos o registros.'});
      if (/^rpm-(tenencias|excel)-/.test(data.accion || '') || /^(base-subir|relev-subir|circ-guardar)$/.test(data.accion || '')) data.tenencia_autor=authFoto.email;
    }
```
(solo se agregó `|| /^(base-subir|relev-subir|circ-guardar)$/.test(data.accion || '')` en esas dos condiciones: cubre la carga de la base de datos, la del relevamiento **y** el guardado de movimientos del circuito.)

**B3. En la cadena de `else if` de `doPostConLock_`**, justo después de la rama `herr-importar-responsables` y **antes** de `rpm-registro-revisar`:
```js
    } else if (data.accion === 'herr-importar-responsables') {
      respuesta = rpm_excelPeriodoEjecutar(data, ss, herr_importarResponsables);
    } else if (data.accion === 'base-subir' || data.accion === 'relev-subir' || data.accion === 'circ-guardar') {   // ← agregar estas dos líneas
      respuesta = base_despachar_(data, ss);
    } else if (data.accion === 'rpm-registro-revisar' || data.accion === 'rpm-registro-guardar') {
```
> Si ya habías hecho estos 3 cambios con una versión anterior de estas instrucciones, solo tenés que **reemplazar esas tres líneas** por las de acá (agregan `herr-circuito` y `circ-guardar`).

> Importante: si `base-subir` / `relev-subir` / `circ-guardar` no quedan **antes** del `else` final, el script los trataría como un movimiento de stock (`procesarDeposito`). Por eso el panel, antes de enviar nada, pregunta con `?action=herr-base` (`?action=herr-relev` para el relevamiento y `?action=herr-circuito` para los movimientos) si el script ya tiene la carga instalada, y si no la tiene **no manda el archivo**.

### Paso C · Publicar la nueva versión
Implementar → **Administrar implementaciones** → lápiz ✏️ → Versión: **Nueva versión** → Implementar. La URL no cambia. Si Google pide permisos, aceptalos.

### Paso D · Comprobar
Abrí en el navegador estas tres direcciones. Las tres tienen que mostrar un JSON con `"ok":true,"soporta":true`:
- `TU_URL_DEL_SCRIPT?action=herr-base`
- `TU_URL_DEL_SCRIPT?action=herr-relev`
- `TU_URL_DEL_SCRIPT?action=herr-circuito`

## 3. Usarlo cada día
Panel de prueba → **Herramientas → Base de datos (Excel)** → elegir el archivo → **Revisar archivo** → mirar el resumen (filas, nuevas, que ya no están, avisos) → **Subir y reemplazar la base**.
- Si el archivo trae mucho menos que lo que hay (menos del 70 %), pide una confirmación extra, por si se subió uno incompleto.
- Si algo falla a mitad de la carga, la base vigente **queda intacta** (se escribe primero en una hoja temporal y recién al final se intercambia).
- "Probar solo en este navegador" carga el archivo sin subirlo a la planilla: sirve para ver cómo queda antes de instalar el script.

## 3 bis. Relevamiento (hoja "Listado de Equipos y herramient")

El Excel **Listado de equipos y herramientas** es el relevamiento que se fue haciendo. Se sube igual que la base de datos, desde **Herramientas → Subir relevamiento**.

1. Elegí el archivo → **Revisar archivo**. El panel lo lee (hoja `Listado de Equipos y herramient`), sugiere la **fecha del relevamiento** desde el nombre del archivo (`(6-10-26)` → 06/10/2026; la podés corregir) y, si el script está instalado, muestra cuántos códigos son nuevos, cuántos ya no están y cuántos **cambiaron de lugar o de persona** contra la hoja que hay hoy.
2. **Subir y reemplazar el relevamiento**: la hoja `Listado de Equipos y herramient` de la planilla se reemplaza por la versión nueva. La anterior queda **oculta** como `Listado de Equipos y herramient (anterior)`.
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
- La hoja queda con **el mismo diseño de siempre** (título en la fila 2, encabezados en la fila 4, columnas B a Q, datos desde la fila 5), así que `herr_importar_` y la importación de reglab siguen leyéndola sin cambios.
- `FECHA DE ALTA` y `FECHA DE INICIO DE MTO PREV.` quedan como fecha real `dd/mm/aaaa`. `NUM.` y `N° SERIE` quedan como texto (no se pierde el `001`).
- Las filas que solo traen el `-` de la fórmula del código (el Excel la arrastra hasta la fila 1816) **no se suben**: no son herramientas.
- Avisa los **códigos repetidos** dentro del archivo (en la copia de prueba aparecieron, por ejemplo, `HER-319` a `HER-328` y `GRA-009` en el Excel viejo).
- Si el archivo trae mucho menos que la hoja actual (menos del 70 %) pide confirmación extra.
- Si algo falla a mitad de la carga, la hoja vigente queda intacta (se escribe primero en una hoja temporal).

> Ojo: si alguna fórmula de otra hoja apunta a `Listado de Equipos y herramient`, al renombrar la hoja vieja Google Sheets puede hacer que esa fórmula siga a la hoja "(anterior)". El script no tiene ninguna, pero las fórmulas que haya escritas directamente en la planilla no las puedo ver: revisalo en la copia antes de la primera carga real. Lo mismo vale para `BASE DE DATOS`.

## 3 ter. Movimientos del circuito (libro en la planilla)

Lo que se registra en el circuito de herramientas (entregas, **traslados de una persona a otra**, devoluciones, consumos, relevamientos, obras terminadas, seguimientos, anulaciones) ya **no depende del navegador**: queda guardado en la planilla.

- **Hoja `Movimientos Circuito Herramientas`** (se crea sola la primera vez que se guarda un movimiento). Es un **libro**: solo **agrega** filas, nunca modifica ni borra. Cada fila trae fecha, tipo, persona, persona destino, obra, remito, motivo, observaciones, usuario y los ítems, para poder leerla en la planilla. La última columna (`JSON`) es la que usa el panel para reconstruir todo: **no se edita**. Una corrección es un movimiento nuevo (`ANULA`), como ya hacía el circuito.
- **Hoja `Circuito Herramientas Datos`**: los ajustes del circuito (cada cuántos días se releva, unidades que se codificaron nuevas, siglas). Guarda la última versión.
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
- Todo el texto se guarda en **mayúsculas**, como el resto del sistema (lo hace el script al recibir el pedido).

## 4. Sacar las hojas viejas (con copia de seguridad)

En el editor de Apps Script, ejecutá en este orden:
1. `base_verHojasViejas` → solo **muestra** qué se sacaría (mirá el registro de ejecución). No cambia nada.
2. `base_borrarHojasViejas` → hace una **copia completa de la planilla en tu Drive**, muestra la lista y pide confirmación. Recién ahí borra.

Hojas que saca: `Unidades Herramientas Prueba`, `Respaldo resp 20261202 115709-0`, `Movimientos Herramientas` (el nombre viejo), `Revisión Import Herramientas`.

Nunca toca (están protegidas en el código): `Stock`, `Movimientos`, `Firmas Salidas`, `Unidades Herramientas`, `Movimientos Herramientas Nuevos`, `Tenencias sin conteo`, `Stock Herramientas`, `REF Herramientas`, `Catalogo Siglas Herramientas`, `Catalogo Personal Herramientas`, `Registro Equipo y Herramientas`, `Listado de Equipos y herramient`, las dos hojas `BASE DE DATOS` y las dos hojas nuevas del circuito (`Movimientos Circuito Herramientas` y `Circuito Herramientas Datos`).

> Antes de borrar, tené en cuenta que en `Movimientos Herramientas` (la vieja) había 44 filas con códigos que no están en `…Nuevos`. La copia que hace la función las conserva.

## 5. Fechas
- `BASE DE DATOS`: fecha real con formato `dd/MM/yyyy` (columnas FECHA, FECHA 2 y OBSERVACIONES cuando es una fecha).
- Panel: todo se muestra día/mes/año, y los cuadros que piden una fecha la piden como `21/11/2026`.
- Fechas inexistentes (por ejemplo `31/09/26`, que está en la fila 901 de tu Excel) no se inventan: se dejan como texto y se avisan en la revisión para que las corrijas en el Excel.
- Las demás hojas (`Unidades Herramientas`, `Movimientos Herramientas Nuevos`, etc.) **no se reformatearon** a propósito: el script las lee como texto `aaaa-mm-dd` para sus cálculos y cambiarles el formato podría romper la lectura. El panel igual las muestra día/mes/año.

## 6. Qué probé y qué no
Probé:
- La lógica del script con un simulacro de Google Sheets y tu Excel real: validación, reemplazo con hoja temporal, hoja anterior oculta, comparación (nuevas / que ya no están), protección contra archivos recortados, fechas inexistentes, encabezados incorrectos, archivo vacío.
- El panel: lectura de tu `.xlsx` (2.152 filas en 0,3 s), revisión, subida, recarga, cambio de origen, todas las pantallas sin fechas en formato `aaaa-mm-dd`.
- Movimientos del circuito: la lógica del script con un simulacro de Google Sheets (se crea la hoja, solo agrega filas, ignora los repetidos por número, rechaza los inválidos, lotes de hasta 200, 1.400 movimientos seguidos, ajustes). En el panel: registrar un traslado, **borrar la memoria del navegador y recargar** (el movimiento vuelve desde la planilla y la herramienta sigue con la persona nueva), falla de conexión con reintento, script sin instalar (no envía nada) y renumeración de movimientos viejos. Siempre con un simulacro, no contra tu planilla real.
- Relevamiento: la lógica del script con un simulacro de Google Sheets (hoja vieja → reemplazo → hoja "(anterior)" oculta, fechas reales, `001` como texto, lectura compatible con `reglab` desde la fila 5 / columnas B–Q) y el panel con tu `Listado de equipos y herramientas (6-10-26).xlsx` (1.234 ítems con código, 9 personas a cargo): el relevamiento del 06/10/2026 les deja el próximo para el 04/01/2027 y la comparación contra el circuito muestra las diferencias. Con un script viejo el panel no envía nada.

**No probé** contra tu planilla real de Google ni con el login real: no tengo acceso. Por eso los pasos de instalación terminan con una comprobación (`?action=herr-base`) y la primera carga conviene hacerla con la copia de la planilla.

## 7. Siguiente paso posible
Que la carga sea **sin subir el archivo a mano**: una carpeta de Drive donde dejás el Excel y un disparador diario del script que lo tome solo. Se puede sumar sobre esta misma base.
