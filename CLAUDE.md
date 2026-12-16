# DEPOSITO — manual del proyecto

Panel web de stock y herramientas del depósito de RPM. Son archivos HTML que hablan con un script de Google Apps Script conectado a una planilla de Google Sheets. No hay build ni dependencias: se abren en el navegador.

Repositorio: `github.com/RPMconstrucciones/DEPOSITO`, rama `main`. Lo editan Franco y ingridpolli, así que **siempre `git pull` antes de empezar**.

## Archivos importantes

| Archivo | Qué es |
|---|---|
| `panel-stock.html` | Panel en uso hoy ("RPM Stock — Panel de Depósitos"). La URL del script está en `CONFIG.WEB_APP_URL`. |
| `panel-stock-prueba.html` | Copia del panel con el **circuito de herramientas y consumibles**. Es donde se prueba lo nuevo. |
| `panel-stock-rediseno.html` | Copia del de prueba con el **rediseño** (pantalla clara/oscura, Herramientas con un solo encabezado y pestañas en grupos). Se trabaja aparte: no pasar sus cambios a otros paneles salvo que Franco lo pida. Ver NOTAS, sección "Rediseño". |
| `script-BaseDatos.gs` | Código nuevo para pegar como archivo aparte en el Apps Script de la planilla. |
| `INSTRUCCIONES-base-de-datos.md` | Paso a paso de instalación del script (cambios B1, B2, B3 y publicar versión). |
| `INSTRUCTIVO-para-el-equipo.md` | Resumen de lo que se hizo y cómo se usa. |
| `CIRCUITO-herramientas-propuesta.md` | Explicación del circuito (remitos, S/N, codificar, relevamientos). |
| `PLAN-hojas-e-integracion-panel.md` | Las 16 hojas de la planilla y cuáles se pueden sacar. |
| `demo-*.html` | Demos de diseño, solo de referencia. |
| `4-*.html`, `5A.html`, `5B-*.html`, `aceites-combustibles.html`, `carteleria.html`, `tapas-luz.html`, `instalacion-electrica.html`, `buscador-stock.html` | Formularios por rubro y buscador (ver "Cómo está armado todo"). |
| *(no está en el repo)* | El **script principal** de Apps Script (doGet/doPost, hojas, herramientas). Se guarda en el repo privado **claude-base**, carpeta `script-deposito/` (una versión por archivo, con fecha y hora; `ESTADO.md` dice cuál está pegada). No se sube a este repo. |
| `panel-antes.html`, `panel-stock copy.html` | Copias viejas del panel (por el nombre). No tocar salvo que se pida. |

## Cómo está armado todo

Descripción hecha el 06/12/2026 leyendo los HTML y el código del script que Franco pegó en el chat (el script no está en el repo). Si el script cambia, pedirle a Franco que lo pegue de nuevo y corregir esta sección.

**Tres piezas:** páginas HTML (navegador) → **un solo** Apps Script publicado como web app → planilla de Google Sheets (más carpetas de Drive para fotos y firmas). Los 15 HTML usan **la misma URL** del script (`CONFIG.appsScriptUrl` en los formularios, `CONFIG.WEB_APP_URL` en el panel, `APPS_SCRIPT_URL` en el buscador). Si se publica una implementación nueva, hay que cambiarla en todos.

### Formularios por rubro (cada uno tiene una zona fija en `CONFIG.zona`)

`4-cables` (Cables) · `4-gabinetes-y-cajas` (Gabinetes y Cajas) · `4-iluminacion` (Artefactos Iluminación) · `4-lamparas` (LÁMPARAS Y FOCOS) · `5A` (INSUMOS Y MATERIAL ELÉCTRICO) · `5B-filtros` (FILTROS Y REPUESTOS) · `5B-ropa-y-epp` (Ropa y EPP) · `aceites-combustibles` (LUBRICANTES Y FLUIDOS) · `instalacion-electrica` y `tapas-luz` (ambos terminan en la zona INSTALACIÓN ELÉCTRICA).

- Todos tienen la misma estructura: `CONFIG` (zona, URL, ubicaciones, responsables, obras), un objeto `counters`/`FAMILIES` con las familias de producto, `REQUIRED`, `UNITS`, `FAM_NAMES`, plantillas por familia (`addItem`), `collectItems` y `submitForm`.
- Una carga puede traer varios productos de varias familias. Se manda por POST (`Content-Type: text/plain`) con `{fecha, tipo_movimiento (ENTRADA/SALIDA/DEVOLUCION), responsable, obra, zona, observaciones, <familia>: [ítems], producto_nuevo?, _txid}`.
- `_txid` evita duplicados: si el navegador reintenta, el script devuelve la misma respuesta sin volver a escribir.
- El borrador se guarda en `localStorage` (`storageKey`). La pantalla de stock del formulario lee `?action=json&zona=...` y se refresca cada 25 s.
- Desde la lista de stock del formulario también se hacen: foto (`actualizar-imagen`, `eliminar-imagen`), ubicación, observación, y el carrito de ajuste rápido (`ajuste-rapido`).
- **Los formularios no tienen login** (no mandan token). Por eso el script está en modo abierto.
- `buscador-stock.html`: lee todo el stock (`?action=json` sin zona). `carteleria.html`: no habla con el script, solo arma e imprime carteles (guarda en `localStorage`).

### Panel (`panel-stock.html`)

- Login con **Firebase** (usuario + `@rpm.local`); manda el token en cada pedido (`token=` en GET, `payload.token` en POST). La clave pública de Firebase ya está en el HTML.
- Pestañas: Stock, Herramientas, Movimientos, Informes (oculta; solo Gerencia), Salidas acumuladas. Se refresca cada 60 s (`POLL_MS`).
- Lee: `json`, `movimientos`, `movimientos-buscar`, `herr-datos`, `ficha-salida`. Escribe: stock (`ajuste-rapido`, `crear-producto`, `actualizar-*`, `ajuste-gerencia`), herramientas (`herr-movimiento`, `herr-cambiar-estado`, `herr-foto-guardar`, `herr-confirmar-fecha`), registro (`reglab-*`, `rpm-registro-*`), tenencias (`rpm-tenencias-*`) y `remito-analizar-ia`.
- `panel-stock-prueba.html` agrega `base-subir`, `relev-subir` y `circ-guardar`, que atiende `script-BaseDatos.gs` (junto con `herr-base`, `herr-relev`, `herr-circuito`).

### Script principal (Apps Script, un proyecto ligado a la planilla)

- **Seguridad:** `AUTH_OBLIGATORIA = false` (modo prueba: acepta pedidos sin login). Cuando todos los HTML tengan login se pasa a `true`. Verifica el token contra Firebase; los roles están en `FB_ROLES`. Solo la cuenta de gerencia puede ajustar stock (`ajuste-gerencia`) y ver Informes. Las claves (`FB_API_KEY`, `GEMINI_API_KEY`) están en las *propiedades del script*, no en el código.
- **Cómo atiende:** `doGet` por `?action=`; `doPost` por `accion` dentro de `doPostConLock_`, con candado global de 30 s (menos `remito-analizar-ia`, que no escribe nada). Todo texto entrante se pasa a **MAYÚSCULAS** (menos fotos, firmas y tokens).
- **Stock y movimientos:** cada línea cargada se agrega a `Movimientos` y actualiza `Stock`. El producto se identifica por zona + familia + marca + descripción; si no existe se crea con ID `PROD-###`. `Stock actual = entradas − salidas + devoluciones + ajustes`. IDs de movimiento: `ING/SAL/DEV/AJU-###`, `ENV-###` (reinicia cada día), `TRD-###`/`TRA-###` (traslados), `HING/HSAL/HDEV-###` (herramientas).
- **Familias:** los diccionarios `FAMILIAS` y `ORDEN_DESCRIPCION` definen cada familia y en qué orden se arma la descripción (campos unidos con ` | `). Una familia nueva va **en los dos** (y en el HTML del formulario). Las columnas están en `DEP_COL_MOV` (20) y `DEP_COL_STOCK` (22): si se agrega una, se cambia ahí.
- **Fotos y firmas:** las fotos de productos se suben a una carpeta de Drive; al borrar van a "Para eliminar" y se limpian a los 14 días (trigger diario). Las firmas de salida van a otra carpeta privada y quedan enlazadas en `Firmas Salidas` (se buscan las columnas por encabezado).
- **Herramientas:** `Unidades Herramientas` tiene una fila por unidad (código `SIGLA-NNN`, ver `HERR_U`). Familia **HERRAMIENTA** (sigla `HER`) se mueve por tipo y cantidad; **EQUIPO** se mueve por código. Estados: APTO, APTO CON OBSERVACIONES, NO APTO, VENCIDO, DADO DE BAJA. `LUGAR / PERSONA = "A CARGO DE <nombre>"` significa que lo tiene esa persona. `Stock Herramientas` se **reescribe entero** cada vez (es derivado, no se edita). El historial va en `Movimientos Herramientas Nuevos`. Catálogos: `REF Herramientas`, `Catalogo Siglas Herramientas`, `Catalogo Personal Herramientas`.
- **Importación del Excel (BASE DE DATOS):** primero **revisa** y devuelve una huella; solo aplica si la huella coincide. Hace un respaldo de la hoja antes (`Respaldo resp ...`, `Respaldo fechas ...`), toma solo movimientos desde 2026, y los códigos repetidos o dudosos van a "pendientes" en vez de adivinarse.
- **Tenencias sin conteo:** hoja `Tenencias sin conteo`, un diario de eventos con el estado completo en JSON (solo agrega filas). Pendientes del relevamiento: `Pendientes Relevamiento`; revisión de importación: `Revisión Import Herramientas`.
- **Remito con IA:** `remito-analizar-ia` manda la foto a Gemini (modelo en `GEMINI_REMITO_MODEL`), valida lo que vuelve y lo devuelve al panel para revisar. No guarda nada.

### Ojo al probar en una copia

El script abre la planilla de **dos maneras**: los `doGet` de stock/movimientos usan la planilla a la que está ligado el script (`getActiveSpreadsheet`), pero `doPost`, las herramientas y el registro la abren por **ID fijo** (`HERR_SS_ID` y otros lugares). Una copia del script sigue escribiendo en la planilla original hasta cambiar **todos** esos IDs (y los de las carpetas de Drive). Antes de probar en una copia, buscar todas las apariciones de `openById`.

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
- Cada cambio en `panel-stock.html` sube la versión que se ve abajo del menú lateral (clase `side-version`) y la de `NOTAS.md`. Formato MAYOR.MENOR.PARCHE: arreglo = parche, función nueva = menor, rediseño grande = mayor.
- No guardar claves ni datos personales en el repo.
