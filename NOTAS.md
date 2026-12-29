# NOTAS — estado de DEPOSITO

Hoja de traspaso entre sesiones y computadoras. Se actualiza al terminar de trabajar. El manual fijo del proyecto está en `CLAUDE.md`.

**Última actualización:** 29/12/2026

**Versión del panel (`panel-stock.html`): v1.10.0** — se ve abajo del menú lateral, debajo de "Cerrar sesión". Si ahí dice otra versión, falta actualizar. Reglas: formato MAYOR.MENOR.PARCHE; arreglo chico = sube PARCHE (1.1.0 → 1.1.1); función nueva = sube MENOR y vuelve a 0 el parche (1.1.0); rediseño grande = sube MAYOR (2.0.0). Se cambia en el HTML (clase `side-version`) y acá, en el mismo commit.

## Contexto para pegar en un chat nuevo (16/12/2026)

> Estamos ordenando los **accesorios de cañería de electricidad** del depósito (conectores, uniones, curvas, pipetas). Ya está hecho:
> - Script de Apps Script actualizado y pegado (`claude-base/script-deposito/ACTUALIZACION_2026-12-16_0012.gs`). La familia se llama `ACCESORIO DE CAÑERÍA DE ELECTRICIDAD` en Stock y Movimientos.
> - Formulario `instalacion-electrica.html`: conectores con "Completo (con tuerca)" / "Incompleto (sin tuerca)"; color obligatorio (Blanco, Gris, Negro, Otro, No especificado → `COLOR NO ESPECIFICADO`).
> - Todos los conectores ya dicen COMPLETO o INCOMPLETO en Stock y Movimientos (los incompletos nuevos son PROD-1444 a 1450, más el 1087).
> - Cambios en la planilla: con la acción `actualizar-datos` del script (cambia Stock y sus movimientos juntos), producto por producto, comparando antes y después. Observaciones de Movimientos: con la conexión a Google Sheets.
>
> Falta (también en el planificador, nota del 16/12 y pendientes "[Panel de stock]"):
> 1. Controles de stock: 0999 y 0997 listos (17/12). Falta el ajuste del PROD-1041 a 13 (lo hace Franco en el panel).
> 2. ~~Color de la pipeta PROD-1044~~ hecho 17/12 (GRIS).
> 3. Revisar qué stock está "atrás" de cada producto y después armar un checklist de todos.
> 4. Revisar en todos los formularios cómo queda "no especificado" (marca, color…).
> 5. Franco va a pasar más productos para revisar. Antes de tocar la planilla: mostrar cómo quedan en Stock y qué movimientos cambian, y esperar su OK.

## Controles de stock de cañería (17/12/2026, PC INSPIRON)

- PROD-0999 (unión 1" Genrod): Franco hizo el ajuste en el panel (91 → 92). Hecho.
- PROD-0997 (unión 7/8" Sica): contado 393, Stock 393. Está bien.
- PROD-1041 (curva PVC 2" Sica): Franco hizo el ajuste en el panel, de 30 a 13 (17/12 03:02). Hecho y verificado.
- **URGENTE — PROD-1004 (unión PVC 2" (50 MM) gris Tubelectric):** Stock dice 27 (una sola entrada, ING-598 del 26/09, obs "ATRÁS"; nunca tuvo salidas). El 10/12 Franco no las encontró, pero esta semana le pareció verlas en la bolsa: no sabe si no las vio o si las volvieron a poner. **No ajustar a 0 hasta contarlas.** Pendiente en el planificador (por el buzón, límite 18/12).
- Con esto quedan cerrados los controles de stock del planificador (`smcrxbd2` y `ffilb02w` marcados hechos por el buzón). Lo próximo: Franco va a pasar una lista de materiales para verificar.
- PROD-1044 (pipeta Percan-Plast 1 1/4"): ahora dice `PIPETA | PVC | 1 1/4" (32 MM) | GRIS` en Stock y en Movimientos (fila 1549, ING-608), con `actualizar-datos`. Hecho y verificado; stock sigue en 2.
- **Productos de 40 y 50 mm** (Franco no recordaba si había dicho que faltaba alguno; no quedó escrito en ningún lado). Hoy en Stock: conectores completos 40 mm Sica 30 (1022), Genrod 10 (1023), sin marca 3 (1024); conector incompleto 40 mm sin marca 5 (1444); conectores completos 50 mm Sica 30 (1026), Genrod 2 (1027), sin marca 12 (1025); curvas 40 mm Sica 36 (1038), Genrod 27 (1039); curvas 50 mm Tubelectric 27 (1040), Sica 30 (1041, en realidad 13); uniones 40 mm Genrod 17 (1003); uniones 50 mm Sica 30 (1005), Tubelectric 27 (1004). No hay unión 40 mm Sica ni curva 50 mm Genrod. **Ojo:** muchos tienen justo 30 o 27, como la curva 1041 que estaba mal: conviene contarlos también (1022, 1026, 1005, 1004, 1040, 1039).

## N.º de remito opcional en las salidas de materiales (29/12/2026, PC principal)

- Pedido de Franco: poder anotar el número de remito al sacar (o cargar) materiales, para la trazabilidad. **No es obligatorio.**
- Los 10 formularios por rubro (`4-*`, `5A`, `5B-*`, `aceites-combustibles`, `instalacion-electrica`, `tapas-luz`): campo "N.º de remito (opcional)" arriba de Observaciones (se guarda en el borrador) y también en la ventana del carrito rápido. `panel-stock.html`: se agregó al ajuste de un solo producto (la carga de varios ya lo tenía). Panel v1.4.0.
- Se manda como `nro_remito`. Si es solo un número se completa con ceros (`45` → `000045`; `R45` → `R-000045`), igual que en el panel.
- **El script no se tocó:** ya guardaba `nro_remito` en la columna "N° Remito" (T) de Movimientos, también en la versión pegada (17/12). Si el remito queda vacío, no cambia nada.
- Probado en el navegador con envíos falsos (no se escribió en la planilla): formulario 5A y carrito de tapas-luz. Falta una carga real y ver la columna en Movimientos.

## Bolsas usadas (29/12/2026, PC INSPIRON)

- Pedido de Franco: cargar bolsas empezadas sin poner kilos. `panel-stock.html` v1.10.0: en los productos en bolsa (`esPorBolsa`: dicen BOLSA o empiezan con cemento, cal, yeso, hercal, arena, pegamento o pastina; no baldes) hay un botón "Usadas: N" al lado de "Movimientos".
- Las usadas son **otro producto**: mismo nombre + ` | BOLSA USADA`, contadas por unidad. Para entregarlas se usa ese producto, como cualquier otro.
- La ventana pregunta qué pasó: "Se abrió una cerrada" (SALIDA de la cerrada con "PASA A BOLSA USADA" y después ENTRADA de la usada) o "Ya estaba usada o volvió de obra" (solo ENTRADA de la usada). Opcional: casi llena, mitad o poca; queda en las observaciones del movimiento.
- Son dos envíos (`ajuste-rapido` y `crear-producto`). Si falla el segundo, la ventana avisa y "Reintentar" manda solo ese. El script no se tocó.
- Se sacó el "+½" de la v1.6.0: con esto las bolsas van siempre en enteros.
- La cerrada que pasa a usada cuenta como salida: aparece en Salidas acumuladas con obra DEPOSITO.
- En la planilla, una usada en 0 dice REPONER (fórmula de Stock); en el panel dice OK.
- Probado con envíos simulados. Falta una carga real.

## Movimientos de un producto desde Stock general (29/12/2026, PC INSPIRON)

- `panel-stock.html` v1.9.0: botón chico "Movimientos" al lado del ID, en cada fila de Stock general (no en herramientas). Abre una ventana con stock, entradas y salidas, los últimos 10 movimientos (el más nuevo arriba) y "Ver todos". En las salidas, "Ver ficha" abre la ficha con firma. Lo ven todas las cuentas; solo lee. El script no se tocó.
- Junta lo ya cargado con `movimientos-buscar` (una palabra del nombre) y une cada renglón con su producto con `getMovProductInfo` (`hpFiltrar`).
- Si lo listado no suma igual que las entradas y salidas de Stock, la ventana lo avisa. Con los datos reales del 29/12 (solo lectura): 1163 de 1342 productos dan justo; de los 179 restantes, 134 no tienen ninguna entrada en Movimientos (probable carga inicial hecha directo en Stock).
- Probado en el navegador (compu y celular). Falta probarlo con la sesión real.

## Carga sin cantidad y tapas de luz (28/12/2026, PC INSPIRON)

- **Script** `ACTUALIZACION_2026-12-28_0939.gs` (claude-base, `script-deposito/`): **pegado y publicado** (29/12). Incluye el del 22/12. Después se pegó el del 29/12 11:19 (control de salidas), que lo incluye.
- **`tapas-luz.html`** (subido 29/12): antes no enviaba nada, porque el script no conocía estas familias. Ahora:
  - Tapas: fijas solo Configuración y Marca. Bastidor, corriente, voltaje, tipo, uso, color, línea/modelo y otro dato se agregan con "+" y se sacan con "✕ Sacar". Arriba se ve cómo queda el nombre: `TAPA DE LUZ | 3 MÓDULOS CIEGOS | MARCA TAAD | CON BASTIDOR | …`. La marca va en el nombre (así lo pidió Franco) y también en su columna: si se corrige, cambiarla en los dos lados.
  - "Cantidad a confirmar": solo en ENTRADA, en todas las familias del formulario. Movimientos guarda `PENDIENTE` y Stock no suma.
  - Antes de enviar pregunta al script si es el nuevo (`?action=carga-estado`); si no lo es, avisa y no manda nada.
  - Las otras familias guardan "COLOR NO ESPECIFICADO", "MATERIAL NO ESPECIFICADO", etc.
- **`panel-stock-prueba.html`** (subido 29/12): botón "Falta cantidad (N)" solo para Gerencia, con Confirmar y Modificar datos. El panel de prueba **no guarda** (sigue bloqueado): se confirma desde el panel oficial.
- **`panel-stock.html`** (v1.8.0, 29/12, pedido de Franco): mismo botón "Falta cantidad (N)" arriba de la tabla de Stock, solo para la cuenta de Gerencia ("Personal stock") y solo si hay algo pendiente. En Movimientos y en el historial de salidas esos renglones dicen "A confirmar" en vez de 0. Probado en el navegador con datos y envíos simulados.
- Al confirmar cambian solo la cantidad del renglón en Movimientos y las entradas y el stock en Stock. Las fechas no se tocan.
- Probado con planilla simulada y con envíos interceptados en el navegador. **No probado** con la planilla real ni con el login de Gerencia.
- Sin averiguar: PROD-1305 (filtro de aire Volvo) tiene 1 devolución en Movimientos (DEV-032, 01/12) y 0 en Stock.

## Asistente del stock: solo en `panel-stock-rediseno.html` (22/12/2026)

- Botón flotante "Asistente". Se escribe o se **dicta** una lista ("5 cintas aisladoras blancas, 10 metros de cable 35 rojo") y va buscando y **seleccionando** en la tabla, con la cantidad cargada. "Hacer movimiento" abre el movimiento en lote con esas cantidades. **No guarda nada solo** y en el rediseño los movimientos siguen bloqueados.
- Elige solo si hay **un** producto que coincide. Si hay varios, o se parece pero no es igual, muestra opciones. Avisa "Hay X: faltan Y".
- Preguntas: dónde está / cuánto hay, qué está sin stock, para cuánto alcanza (salidas de los últimos 90 días, no descuenta devoluciones). También "sacá las cintas" y "borrá todo".
- Funciona **sin IA**: lo entiende el código de la página (`AsisLogica`, entre las marcas `ASISTENTE DEL STOCK`). El dictado es el del navegador (Chrome o Edge): el audio lo procesa el navegador por internet.
- Refuerzo opcional con Gemini para frases que no entiende: necesita pegar `ACTUALIZACION_2026-12-22_1144.gs` (claude-base, `script-deposito/`). Manda solo el texto del pedido, exige usuario y no escribe en la planilla. **Sin probar con Gemini real.** Falta ver si esa cuenta es gratis o paga.
- Probado con el stock real (solo lectura) y con dictado simulado. **Falta probar con voz real.**

## Barra lateral igual al rediseño en los otros paneles (22/12/2026)

- `panel-stock.html`, `panel-stock-prueba.html` y `panel-stock-prueba-1.html`: flechita redonda, cartelito con el nombre al pasar el mouse con la barra achicada, usuario abajo, y **"Diseños" pasó de arriba a abajo** en la barra (siguen los 9). Solo la barra: nada más del rediseño.
- Más adelante Franco quiere dejar solo dos diseños, uno claro y uno oscuro. El diseño elegido no se recuerda al volver a entrar (como antes).
- En los dos de prueba, el cartel "PRUEBA" pasó arriba a la derecha porque tapaba el pie de la barra.

## Observaciones: nota del producto (17/12/2026, PC INSPIRON)

- **Cómo queda** (decidido con Franco):
  - Stock col. O = **NOTA DEL PRODUCTO** (fija). Se llena con la obs. del ítem **solo al crear el producto** (formulario o "Nuevo producto" del panel). Después solo cambia con el lápiz del panel. Los movimientos ya no la pisan. Lo que había en la col. O se dejó como estaba.
  - Stock col. V = **OBS. ÚLTIMO MOVIMIENTO**: `ÍTEM: … | ENVÍO: …` con lo que traiga el último movimiento (vacía si no trae). El ajuste de Gerencia sigue escribiendo ahí el texto del ajuste.
  - Movimientos col. L (obs. del ítem) y col. M (obs. general del envío): igual que antes, quedan para siempre en su renglón.
- **Antes** (script hasta `ACTUALIZACION_2026-12-16_0012.gs`): la obs. del ítem del formulario pisaba la col. O; la col. V guardaba solo la obs. general (si traía).
- **Hecho:**
  - Script nuevo `claude-base/script-deposito/ACTUALIZACION_2026-12-17_0423.gs` (función `dep_resumenObsMov_`; cambios en `dep_actualizarStock`, `ajusteRapidoStockOpcionB` y `crearProductoNuevo`; títulos nuevos para hojas nuevas). Sintaxis revisada. **Falta pegarlo** en Apps Script.
  - Los 4 paneles (`panel-stock.html` → **v1.2.0**, `panel-stock-prueba.html`, `panel-stock-prueba-1.html`, `panel-stock-rediseno.html`): "Observaciones" → **"Nota"** / **"Sin notas"** en la tabla de Stock, en la ficha (lápiz: "Nota del producto") y en "Nuevo producto"; la pestaña Movimientos muestra también la obs. general como "Envío: …" (si es distinta de la del ítem) y el buscador de Movimientos la incluye. Probado en el navegador con datos de ejemplo en los 4 (sin errores).
  - PROD-1018: nota puesta "ALGUNOS PINTADOS DE BORDÓ" (con `actualizar-observacion`, verificado).
- Datos útiles: 1018 tenía "PINTADOS DE BORDÓ" solo en Movimientos fila 1506 (ING-603, en 23 de las 71). "ATRÁS" hoy (17/12 04:40): en la nota solo lo tiene el **1039** (curva Genrod 1 1/2"). El 16/12 lo tenían también 1004, 1005 y 1040 (ver sección del 16/12), y hoy sus notas están **vacías** sin ningún movimiento nuevo en el medio: el script no las borró; probablemente se sacaron con el lápiz del panel (a confirmar con Franco). En Movimientos siguen con "ATRÁS": 1004 fila 1484, 1005 fila 1485. El 1003 sí tenía "ATRÁS": Franco lo sacó a propósito el 16/12 (y Claude lo borró de Movimientos fila 1483).
- Los formularios no se tocaron: siguen mostrando la col. O como "Observaciones" y la V como "Observación del envío".
- **Frente / atrás:** Franco va a escribirlo en la nota de cada producto (con el lápiz). Propuesta de formato: `[UBIC: FRENTE Y ATRÁS]` o `[UBIC: SOLO ATRÁS]`; sin etiqueta = solo al frente. Sin cantidades.
- **Subido y pegado (17/12):** paneles subidos (commit `2f41424`, v1.2.0); Franco pegó el script `ACTUALIZACION_2026-12-17_0423.gs` y cambió los títulos de las columnas O y V.
- **Control de conectores (17/12, dictado por Franco):** los **28 conectores coinciden** con Stock (1008–1027, 1087, 1444–1450). Todos en 4/1/6/B. Notas: 1011 "PINTADOS DE BORDÓ", 1018 "ALGUNOS PINTADOS DE BORDÓ", 1019 "MARCA SICA - LÍNEA ELECTROSYSTEM (GRABADO EN PIEZA).", 1087 "INCOMPLETO" (sobra: ya lo dice la descripción). PROD-1014 (Genrod 7/8" completo) está en 0.
- **Conectores de 20 mm (17/12):** PROD-1010 (sin marca, 288) pasó de COMPLETO a `CONECTOR | INCOMPLETO (SIN TUERCA) | PVC | 3/4" (20 MM) | GRIS` en Stock y Movimientos (filas 1492 y 1496, ING-601), con `actualizar-datos`. Verificado. Notas que puso Franco (coinciden con lo que dictó): 1009 Sica sin nota (solo al frente); 1010 sin marca incompletos `[UBIC: SOLO ATRÁS]`; 1011 Tubelectric completos `[UBIC: FRENTE Y ATRÁS]` (atrás: bolsas de 1000 + 1000 + 500 + 500 + 500 = 3500, o sea ~81 al frente si el total de 3581 está bien; la nota vieja "PINTADOS DE BORDÓ" ya no va: Franco decidió dejarla así); 1012 Genrod `[UBIC: SOLO ATRÁS]` (bolsa de 460); 1447 Tubelectric incompletos `[UBIC: SOLO ATRÁS]` (740).
- **Control de curvas (17/12, dictado por Franco):** las **15 curvas coinciden** con Stock (1006, 1028–1041; "Ohms Plus" = HOMEPLAST 1036). Todas en **4/1/7/B**. Falta **contar** la 1040 (Tubelectric 2", Stock 27: Franco no la confirmó). Nota vieja: 1039 (Genrod 1 1/2") dice "ATRÁS" (formato viejo; pasar a `[UBIC: …]`). 1034 (Genrod 1") en 0.
- **Curvas de 20 mm, frente y atrás (17/12):** notas bien puestas por Franco: 1006 Tubelectric, 1028 sin marca y 1029 Sica `[UBIC: FRENTE Y ATRÁS]`; 1030 Genrod sin nota (solo al frente). Cantidades que dictó: Sica 100 + 72 = 172 (= Stock ✅); Genrod 26 al frente (= Stock ✅); Tubelectric 158 + "como 300" + 639 = ~1097 vs Stock 1225 (faltan ~128); sin marca 36 + "unas 100" = ~136 vs Stock 376 (faltan ~240). Las cajas de atrás fueron estimadas. **Decidido por Franco:** el Stock está bien (Tubelectric: 2 bolsas más de 64 = 128 → 1225 justo; sin marca: la caja grande tendría ~240). No se ajusta.
- **Curvas de 22 y 40 mm (17/12):** notas bien puestas por Franco. 1031 Sica 22 mm `[UBIC: FRENTE Y ATRÁS]` (200 atrás, ~140 adelante, total 340); 1032 Genrod 22 mm sin nota (65, solo adelante); 1038 Sica 40 mm sin nota (36, solo adelante); 1039 Genrod 40 mm `[UBIC: SOLO ATRÁS]` (27).
- **Control de uniones (17/12, dictado por Franco):** las **15 uniones coinciden** con Stock (0992–1005 y 1443 Tubelectric 1" con 1, cargada el 16/12 ING-925). Todas en 4/1/6/B, sin notas. 1004 (Tubelectric 2", 27) sigue siendo el urgente a contar (entrada dice "ATRÁS"): el 27 que dictó Franco es lo anotado de un día, **no un conteo nuevo**.
- **Conector Tubelectric completo 22 mm cargado (17/12 05:38):** no existía. Claude lo mandó igual que el formulario de instalación eléctrica (entrada, responsable FRANCO, obra DEPÓSITO, 1 UN, ubicación 4/1/6/B). Quedó **PROD-1451** `CONECTOR | COMPLETO (CON TUERCA) | PVC | 7/8" (22,22 MM) | GRIS`, stock 1, ING-927 / ENV-009.
- **Otra vez se perdió el renglón de Movimientos:** el script respondió ok y sumó al Stock, pero ING-927 **no quedó en Movimientos** (la hoja terminaba en AJU-137, fila 2552). Es lo mismo que los filtros del 11/12, y esta vez nadie tocó la planilla a mano: **descarta el borrado a mano**. Claude lo agregó directo en la fila 2553 (verificado: se lee bien en el panel).
- **Causa encontrada (17/12, con pruebas):** el renglón se pierde cuando la hoja Movimientos tiene **puesto el filtro** que oculta ENTRADA, SALIDA y DEVOLUCIÓN. Prueba 1, sin filtro: entrada de prueba (pipeta "PRUEBA CLAUDE") → llegó a Stock y a Movimientos. Prueba 2, con el mismo filtro puesto otra vez: Stock sí, pero **Movimientos no** (ING-929 no quedó en ningún lado de la planilla). Es decir, `appendRow` del script no guarda la fila si el filtro de la Tabla_2 la oculta. Esto explica también los filtros del 11/12 (no fue un borrado a mano). Las pruebas se borraron (PROD-1452/1453 en Stock, ING-928 en Movimientos) y el filtro quedó sacado. Se gastaron los números ENV-010 y ENV-011 (quedan salteados).
- Soluciones posibles: (1) **no usar el filtro común** en Movimientos; para mirar solo los ajustes, usar **Datos → Crear vista de filtro** (no toca la hoja para los demás ni para el script); (2) cambiar el script para que escriba la fila en un lugar fijo (`getRange(...).setValues`) en vez de `appendRow`, y que **controle después** que la fila quedó (si no, que la vuelva a escribir o avise); hay que probarlo con el filtro puesto; (3) que el script saque el filtro antes de escribir (Franco lo pierde cada vez).

**Arreglo del renglón perdido (17/12) — HECHO Y PROBADO**

- Franco eligió cambiar el script. Hecho: `claude-base/script-deposito/ACTUALIZACION_2026-12-17_0550.gs` (sobre la 04:23). Cambia los 4 `appendRow` de Movimientos del depósito (formularios: ítems y producto no listado; alta de producto nuevo con stock inicial, dos lugares) por `dep_agregarFilaMov_`: escribe con setValues en la fila siguiente, controla que quedó; si no, saca el filtro y reintenta; si igual falla, corta con error (no suma al Stock). Los traslados y la carga por carrito (ya usaba setValues) no se tocaron.
- **Pegada por Franco (17/12 05:50).** Prueba con el filtro puesto (oculta ENTRADA/SALIDA/DEVOLUCIÓN): una entrada por cada formulario (4-cables, 4-gabinetes-y-cajas, 4-iluminacion, 4-lamparas, 5A, 5B-filtros, 5B-ropa-y-epp, aceites-combustibles, instalacion-electrica con un producto no listado, tapas-luz), más "Nuevo producto" del panel con stock inicial y una salida rápida (carrito). **Los 13 renglones quedaron en Movimientos y los 12 productos en Stock.** El filtro siguió puesto: el script escribió directo, sin tener que sacarlo. Todo lo de prueba se borró (PROD-1452 a 1463, ING-928 a 938, SAL-713) y el filtro quedó sacado. Se saltearon números de envío (ENV-012 a 023).
- No probado: ajuste de Gerencia (necesita el login; ya escribía con setValues).

**EPP para Paso de Jama (cargado el 17/12 con fechas 14/12 y 16/12)**

- Salidas cargadas por Claude con la salida rápida (responsable FRANCO, obra "<PERSONA> - PASO DE JAMA", obs. general "ENTREGADO EL … (CARGADO EL 17/12/2026)"); después se cambió la fecha (col. B de Movimientos, filas 2554–2563):
  - 14/12: SAL-713 SAAVEDRA LUIS (guante vaqueta 1409, anteojo transparente UCU 0673, mentonera 0676); SAL-714 QUISPE SALVADOR (lo mismo); SAL-715 MAMANI FRANKLYN (anteojo y mentonera).
  - 16/12: SAL-716 TAPIA SEBASTIAN y SAL-717 SAIQUITA ANCELMO (anteojo transparente cada uno).
  - Stock después: guante vaqueta 1409 = 6 (está en UN, no en pares), mentoneras 0676 = 0. En Stock la "fecha último mov." quedó 17/12 (la del momento de carga).
  - **Corrección 17/12 (pedido de Franco): los anteojos entregados eran oscuros, no transparentes.** Después Franco aclaró: solo los del 14/12 (Saavedra, Quispe, Mamani) eran oscuros; Tapia y Saiquita (16/12) llevaron transparentes. Quedó así: SAL-713/714/715 → UCU "ANTEOJOS | NEGRO | NUEVO" (**PROD-1410**, el otro alta del 2/12, 5B/2; Movimientos filas 2555, 2558, 2560, descripción y ubicación cambiadas a mano); SAL-716/717 → transparente 0673. Stock: 1410 = **2** (entró 5, salieron 3), 0673 = **3** (salidas 65). Existe además PROD-0674 UCU "ANTEOJOS | OSCURO" (stock 0, ajustado el 1/12): son el mismo tipo con dos nombres.
- Barbijos UCU 232R N95 (foto de Franco): en Stock el único N95 es **PROD-1092** "MASCARILLA DESCARTABLE N95", marca PREMIUM (nombre de la compra a Carmoto: "Mascarilla descartable 232R N95 Premium con válvula"), stock 0: entraron 60 el 03/10 (ING-683) y salieron las 60 a Purmamarca/Cruz José (SAL-358). Franco contó ~4 y dice que se llevaron 3 (habría habido 7 sin cargar).
  - **18/12: hecho.** Franco ajustó PROD-1092 a 7 con Gerencia (AJU-138). Claude cargó las 3 salidas desde Ver stock de `5B-ropa-y-epp.html` (carrito, producto exacto): SAL-737 SAAVEDRA LUIS, SAL-738 QUISPE SALVADOR, SAL-739 MAMANI FRANKLYN (1 c/u, "- PASO DE JAMA", obs. "ENTREGADO EL 14/12/2026 (CARGADO EL 18/12/2026)"); fecha col. B cambiada a 14/12 12:03-12:05 (filas 2587-2589). Stock N95 = **4**. Después (pedido de Franco) PROD-1092 pasó a marca **UCU** y descripción "MASCARILLA DESCARTABLE N95 | 232R CON VÁLVULA", en Stock y en sus 7 renglones de Movimientos (ING-683, SAL-358, AJU-138, SAL-737/738/739, DEV-038).
- **Devolución 18/12 (DEV-038, filas 2590-2592):** Saavedra Luis devuelve 1 N95, 1 mentonera (0676) y 1 anteojo oscuro (1410). Stock después: N95 = **5**, mentoneras = **1**, anteojos oscuros 1410 = **3**, transparentes 0673 = **3**.
- **Guantes licrados Ferrawyy (PROD-0655), 18/12:** SAL-740 TAPIA SEBASTIAN, SAL-741 SAIQUITA ANCELMO, SAL-742 MALDONADO DIEGO, SAL-743 MAMANI FRANKLYN (1 par c/u, fecha de hoy como pidió Franco, obs. "ENTREGADO EL MIERCOLES 16/12/2026 (CARGADO EL 18/12/2026)"; en obra solo el nombre). Stock 0655: 27 → **23**.
- Protectores auditivos en Stock: 0808 Quantum nuevo (4), 0675 sin marca usado (2), 0668 Libus usado de copa (2). Franco va a mandar fotos para saber cuál es cuál.

## Esperando respuesta

- **Bolsas usadas (29/12, PC INSPIRON):** `panel-stock.html` v1.10.0 está terminado y probado con datos simulados, sin subir. Pregunta: "¿Subo el panel oficial con las bolsas usadas a GitHub?"





- Anteojos: "¿Juntamos PROD-1410 (NEGRO) con PROD-0674 (OSCURO), o le cambio el nombre a 1410 para que diga OSCURO?"
- Protectores auditivos: falta que Franco mande las fotos y diga a quién y cuántos salen el 16/12.

**Filtros sin renglón en Movimientos (11/12) — resuelto el 17/12: era el filtro de la hoja (ver arriba)**

- Qué se hacía: buscar por qué 3 entradas de filtros del 11/12 (11:30 y 11:43) quedaron sumadas en Stock pero sin renglón en Movimientos (ya se agregaron a mano: ING-916 e ING-917).
- Conclusión: el script (`procesarDeposito`) escribe **primero** en Movimientos y **después** en Stock, así que los renglones se escribieron y **desaparecieron después** (SAL-701 de las 11:34 quedó justo debajo del ajuste de las 11:14). Ninguna función del script borra renglones de Movimientos: lo más probable es un borrado a mano en la planilla. Falta confirmarlo en Historial de versiones (11:30 a 11:45) y en Ejecuciones de Apps Script.
- Soluciones propuestas: (1) proteger la hoja Movimientos para que solo el dueño del script pueda editarla; (2) en `5B-filtros.html` (y los otros formularios) dejar de enviar "a ciegas" (`no-cors`) y mostrar el error si el script falla; (3) un control que compare Stock con Movimientos y avise diferencias.
- Nada cambiado todavía.
- Pregunta sin contestar: "¿Por cuál solución empezamos?"

**Conectores y familia de cañería (16/12/2026)**
- **Subido** (`instalacion-electrica.html`): la pregunta "Tuerca" pasó a **"¿Completo o incompleto?"** con "Completo (con tuerca)" / "Incompleto (sin tuerca)" (solo conectores). La sección se llama "Accesorios de cañería de electricidad". **Color obligatorio** en toda la cañería: Blanco, Gris, Negro, Otro (se escribe) o "No especificado (no tiene o no se sabe)", que se guarda como `COLOR NO ESPECIFICADO`. `tapas-luz.html` tiene restos del mismo código pero no carga cañería: no se tocó.
- Script principal: guardado en **claude-base, carpeta `script-deposito/`** (privado). La versión `ACTUALIZACION_2026-12-16_0012.gs` (hecha sobre `COPIA-GUARDADA_2026-12-16_0011.gs`, que es lo que estaba en Apps Script) cambia la familia a `ACCESORIO DE CAÑERÍA DE ELECTRICIDAD`. Ya está pegada en Apps Script (estado en `script-deposito/ESTADO.md`, se avisa al abrir cada chat).
- **Hecho 16/12/2026:** los 53 productos de Stock y los 113 renglones de Movimientos pasaron de `ACCESORIO DE CAÑERÍA` a `ACCESORIO DE CAÑERÍA DE ELECTRICIDAD` (con `actualizar-datos` del script, producto por producto). Verificado: no queda ninguno con el nombre viejo y no cambió nada más (solo PROD-1003 perdió en Stock la "última observación" ATRAS, que se recalculó con su último movimiento; la observación sigue en Movimientos fila 1483).
- PROD-1022 (SICA), 1023 (GENROD) y 1024 (SIN MARCA), conector PVC 1 1/2" gris, eran **ejemplos** de cómo se haría el cambio (Franco va a pasar la lista real de productos a revisar). Son completos y pasarían a `CONECTOR | COMPLETO (CON TUERCA) | PVC | 1 1/2" (40 MM) | GRIS` (columnas C y E en Stock; G e I en Movimientos). Stock filas 981, 982, 983. Movimientos: 1512 (1022), 1513 y 1514 (1023), 1515 (1024), todos del ingreso ING-604 del 28/09/2026. Todavía no se cambió nada en la planilla.
- Colores: conectores gris, blanco y negro; pipetas gris (Percan Plast) y negra (caño pilar). PROD-1044 (PERCAN-PLAST, `PIPETA | PVC | 1 1/4" (32 MM)`, sin color, stock 2) — Stock fila 1003, Movimientos fila 1549 (ING-608, 28/09/2026, entrada 2, PAMELA). Falta ver el color y corregirlo (anotado en el planificador el 16/12). Las otras pipetas: PROD-1042 (7/8", gris, stock 1242) y PROD-1043 (1", gris, stock 16). El color obligatorio del formulario vale para todos los tipos de cañería (pipetas también).
- Pendiente (en el cerebro): revisar en todos los formularios cómo queda "no especificado" (marca, color, etc.) para que diga de qué es.
- 16/12/2026: Franco **ya pegó** la actualización en Apps Script. Desde ahora lo nuevo de cañería se guarda con familia `ACCESORIO DE CAÑERÍA DE ELECTRICIDAD`.
- PROD-1044 con color quedaría `PIPETA | PVC | 1 1/4" (32 MM) | GRIS` (o `| NEGRO`), marca PERCAN-PLAST. Anotado en el planificador como nota del 16/12 y como pendiente.
- Comparado el 16/12: el formulario arma los nombres igual que los guardados para **pipetas** (1042, 1043; 1044 solo le falta el color), **uniones** (ej. 1003 `UNIÓN | PVC | 1 1/2" (40 MM) | GRIS`) y **curvas**, con las marcas de la lista (Percan-Plast, Genrod, Sica, Tubelectric, Sin marca). Ojo: HOMEPLAST (1036) no está en la lista (habría que elegir Otro y escribirla igual). Los **conectores** viejos (1008 a 1027) no dicen completo/incompleto, así que una carga nueva desde el formulario crea otro producto: hay que revisarlos. Raros: PROD-1016 `CONECTOR | CON MARCA | …` y PROD-1087 `CONECTOR | SIN TUERCA | …` (formato viejo).
- Observación "ATRÁS": Franco la sacó del Stock desde el panel en las uniones de 32 (Genrod, Tubelectric) y 40 (Genrod). Claude la borró en Movimientos (columna L, filas 1481, 1482 y 1483) el 16/12. Siguen con "ATRÁS" en Stock: PROD-1004, 1005, 1039, 1040 (y en sus movimientos). Pendiente en el planificador (nota y pendiente): revisar qué stock está atrás de cada producto; después de analizar todos, Franco pide un checklist.
- **Controles de stock a realizar (al final)**, anotado en el planificador (nota y pendiente): 1) PROD-0999 unión PVC 1" (25 MM) gris Genrod: Franco contó 92, Stock dice 91. 2) PROD-0997 unión PVC 7/8" gris Sica: ajustada hoy de 386 a 393 (+7), controlar que haya 393. 3) PROD-1041 curva PVC 2" (50 MM) gris Sica: ver cuántas hay; Stock dice 30 pero en Movimientos hay 2 entradas de 30 del 28/09 (fila 1532 ING-606 "ATRÁS" y fila 1546 ING-607 "DUPLICADO"). Franco cree que el duplicado ya lo sacó del Stock (capaz decía 60 y lo pasó a 30): contar y confirmar.
- Lista de productos con AJUSTE (16/12): 112 productos, 118 ajustes, todos de GERENCIA, entre el 25/11 y el 11/12 (58 insumos eléctricos, 48 ropa y EPP, 4 instalación eléctrica, 2 filtros). Archivo en claude-base `archivos/productos-con-ajustes_2026-12-16.csv` (no se sube). Ajustes de cañería (7, al 16/12 06:11): 0993 (+10), 0997 (+7), 0998 (−10), 1000 (+1), 1006 (−349), 1028 (−9), 1029 (+1); archivo `archivos/ajustes-caneria_2026-12-16.csv` en claude-base. En PROD-1006 la observación del ajuste dice "corregido 1224, diferencia −350" pero el ajuste fue de −349 y el Stock queda en 1225: Franco confirmó que lo correcto es −349 (Stock 1225); el texto del ajuste se corrigió a "STOCK CORREGIDO: 1225 | DIFERENCIA: -349" en Movimientos fila 2474 (columnas L y M) y en Stock fila 965 (columna V) el 16/12.
- **Hecho 16/12/2026:** 13 conectores pasaron a `CONECTOR | COMPLETO (CON TUERCA) | PVC | …` en Stock y en sus 23 movimientos (a pedido de Franco, con `actualizar-datos`): 1009, 1010, 1012, 1014, 1017, 1019, 1020, 1021, 1022, 1023, 1025, 1026, 1027. Verificado: no cambió nada más.
- Conectores sin tocar (no estaban en la lista de Franco): 1008, 1011, 1013, 1015, 1018, 1024 (`CONECTOR | PVC | …`), 1016 (`CONECTOR | CON MARCA | …`). PROD-1087 (Genrod 7/8") pasó a `CONECTOR | INCOMPLETO (SIN TUERCA) | …` en Stock y Movimientos fila 1596 (16/12, con OK de Franco).
- **Hecho 16/12/2026 (07:10 en adelante):** Franco cargó desde el formulario los incompletos nuevos: PROD-1444 (sin marca 1 1/2", 5), 1445 (sin marca 1", 3), 1446 (Genrod 1", 1), 1447 (Tubelectric 3/4", 740), 1448 (Tubelectric 5/8", 15), 1449 (Sica 7/8", 5), 1450 (sin marca 7/8", 4). Claude pasó a `COMPLETO (CON TUERCA)` los 7 viejos que quedaban: 1008 (1441), 1011 (4331), 1013 (257), 1015 (4), 1016 (36, antes decía "CON MARCA"), 1018 (35), 1024 (8), con sus 22 movimientos. Ya no queda ningún conector sin completo/incompleto. Verificado: no cambió nada más.

## Stock al instante después de un ajuste (17/12/2026)

- Antes: al editar la ficha (descripción, marca, familia) la tabla cambiaba al toque, pero al mover stock el panel esperaba que el script guardara y **después volvía a bajar todo el stock** (dos esperas). En el ajuste de Gerencia el número no se redibujaba hasta la recarga de cada 60 s o "Actualizar".
- Ahora (a pedido de Franco, en los 4 paneles: `panel-stock.html` **v1.1.5**, `panel-stock-prueba.html`, `panel-stock-prueba-1.html`, `panel-stock-rediseno.html`): apenas el script confirma que guardó, se cambia en pantalla el stock, las entradas/salidas/devoluciones y el estado OK/Reponer, y se redibuja la tabla y los recuadros. Después baja la planilla igual para confirmar. Vale para: ajuste de un producto, ajuste en lote, "Descontar desde foto" y ajuste de Gerencia. Funciones nuevas: `aplicarMovimientoLocal`, `refrescarStockEnPantalla`, `estadoSegunStock` (arriba de `cargarTodo`).
- No se muestra nada antes de que el script confirme (si falla, la tabla no cambia). "+ Registrar / entregar" no se tocó: ya vuelve a bajar todo al guardar.
- Probado en el navegador de Claude con productos de ejemplo y el guardado simulado (no tocó la planilla): salida, devolución y entrada se ven al instante en los 4. **Falta probarlo con un ajuste real.**

## Familia cortada en la tabla de Stock (17/12/2026)

- En la pestaña Stock la columna FAMILIA se cortaba en compu ("ACCESORIO DE CAÑERÍA DE ELEC…"): la etiqueta `.fam-badge` iba en un solo renglón (`white-space: nowrap`) y la celda cortaba lo que sobraba. En celular ya bajaba de renglón.
- Arreglado en los 4 paneles (`panel-stock.html` **v1.1.4**, `panel-stock-prueba.html`, `panel-stock-prueba-1.html`, `panel-stock-rediseno.html`), a pedido de Franco: una regla `#stockTable td:nth-child(3) .fam-badge{white-space:normal;…}` debajo de la de `.fam-badge`. Si el nombre no entra, baja a un segundo renglón; el ancho de las columnas no cambia.
- Probado en el navegador de Claude con una fila de ejemplo armada a mano (sin login, no toca la planilla): en los 4 queda en dos renglones, sin cortar. **Falta verlo con datos reales** después de entrar.

## Hora en 24 horas (15/12/2026)

Problema: en Movimientos se mezclaban horas. Los **formularios** ya mandaban la hora en 24 h, pero el **panel** guardaba con hora de 12: los ajustes rápidos (`ajuste-rapido`, una línea o varias) quedaban como "2:07:00 p. m." o, según el navegador, "02:07:00" sin decir si era de tarde; las herramientas (`fechaTool`) igual. Por eso un movimiento de las 14:07 aparecía antes que uno de las 9:00.

Arreglado en los 4 paneles (`panel-stock.html` v1.1.3, `panel-stock-prueba.html`, `panel-stock-prueba-1.html`, `panel-stock-rediseno.html`):
- Todo lo que se guarda o se muestra usa 24 h (`hourCycle: 'h23'`): ajustes rápidos, herramientas, informes, "Actualizado hh:mm" y el Excel exportado.
- Los movimientos viejos que dicen "a. m." / "p. m." se muestran y se ordenan en 24 h (función `horaA24`, usada en `formatearFechaMov`, `fechaAOrden` y `parseFechaTool`). **Los viejos guardados sin a. m./p. m. no se pueden corregir solos**: no se sabe si "02:07" era de mañana o de tarde.
- Formularios por rubro, buscador y `script-BaseDatos.gs` ya estaban en 24 h: no se tocaron. No se tocaron las copias viejas (`panel-antes`, `panel-stock copy`).
- Probado con un script que usa las funciones del panel (horas de mañana, tarde, mediodía y medianoche). **Falta probar con datos reales** en el navegador. Si el script principal (el que no está en el repo) arma alguna fecha con `hh` en vez de `HH`, eso queda por revisar.

## Rediseño: `panel-stock-rediseno.html` (15/12/2026)

Franco pidió arreglar lo del análisis **en un archivo aparte**. Es una copia de `panel-stock-prueba.html` (ese no se tocó) con estos cambios. Usa las mismas hojas CIRC y la misma copia del navegador que el de prueba: lo que se registre en uno aparece en el otro.
- **General:** solo dos diseños, **pantalla oscura / clara** (un botón; se recuerda en ese navegador). Antes había un selector con 9. Fuera el vidrio, los brillos y las luces de fondo. Textos de al menos 12 px y con buen contraste (títulos de tablas, etiquetas, ingreso). Un solo botón destacado arriba: "Registrar / entregar". Hay marco al usar el teclado y se respeta "reducir movimiento". El cartel de prueba va arriba al centro (en el celular, a la derecha) y no tapa botones.
- **Herramientas:** queda un solo encabezado (se oculta el de afuera) y la pantalla ocupa todo el alto, sin scroll doble. Los botones son "+ Registrar entrega", "Devolución u otro movimiento" y un menú **Más**: Cómo funciona, Actualizar, Exportar CSV y, separados en rojo, "Volver al inicio" y "Limpiar la copia". Las pestañas van en 4 grupos: **Día a día** (Resumen, Por persona, Por obra, Por codificar, Relevamientos), **Registros** (Historial, Remitos, Consumibles, Obras terminadas, Herramientas), **Configuración** (Personal y códigos, Base de datos, Subir relevamiento, Corregir) y **Ayuda** (Cómo funciona).
- **Resumen:** arriba, "Para atender", solo con lo que tiene algo. Si no hay nada, dice "Todo al día". Los totales van en una línea y los ceros ya no salen en rojo. Las inconsistencias se leen en castellano ("PEREZ JUAN: se registró la vuelta de 7 … que no figuraban a su cargo") y tienen el botón "Ir a Historial".
- **Anular / Cargar remito / Obra terminada:** abren una ventana propia que muestra qué se toca. Anular tiene motivos para elegir y su botón es rojo. Quedan con la ventanita del navegador solo "Sigla nueva" y "Relevamiento inicial".
- **Entrega:** se agregó **Para servicio** (pide servicio o cliente). Si no hay remito, pide el **motivo** (antes ponía uno fijo). "Carga hecha por" se completa con el usuario que inició sesión. Los movimientos guardan ese usuario (antes decía `demo`).
- **Sin códigos internos a la vista:** el EV-… solo aparece al pasar el mouse. Los mensajes para el programador ("versión del script (5)") ahora dicen "Avisale a Franco".
- Probado en el navegador con datos de ejemplo, en una copia fuera del repo y sin conexión a la planilla: compu y celular, oscuro y claro, entrega para servicio sin remito, anular con motivo e inconsistencia. El detector de Impeccable bajó de 85 a 10 avisos; los que quedan son falsos (imágenes que se cargan después, colores que se cambian al abrir). **Falta probarlo con usuario y datos reales.**
- Ojo: el cartel dice "no cambia Stock ni Movimientos" (viene del de prueba), pero "Nuevo producto" y "Descontar desde foto" del Stock general sí escriben en la planilla real, igual que en el de prueba.

## Análisis de diseño del panel de prueba (Impeccable, 15/12/2026)

Puntaje 18 de 40 ("aceptable, hace falta mejorar"). Fue sin iniciar sesión: sin datos reales. Lo más importante:
1. **Herramientas tiene dos encabezados y dos botones de registrar** (el de afuera "+ Registrar / entregar" y el de adentro "+ Registrar entrega"). En el celular ocupan toda la primera pantalla.
2. **13 pestañas mezcladas** (las del día a día con las de configuración). Propuesta: tres grupos: Hoy / Registros / Configuración.
3. **"Volver al inicio (prueba)" y "Limpiar copia del navegador"** están al lado de Registrar entrega y borran datos. Llevarlos a un menú aparte.
4. **La ayuda "Cómo funciona el circuito" (`vCircuito`) no se puede abrir**: falta en `TABS` (línea ~9350).
5. **Textos que casi no se leen**: los títulos de "Usuario / Contraseña" del ingreso, los títulos de las tablas y las letras chicas (9 a 10,5 px) en gris oscuro sobre fondo oscuro.
6. **El Resumen** tiene 11 recuadros con números rojos aunque sean 0. La barra roja "Inconsistencias" muestra códigos EV-… sin decir qué hacer.
7. **Anular y Regularizar usan la ventanita del navegador (`prompt`)**, sin mostrar qué se anula.
8. **La ventana de entrega no coincide con el circuito**: solo da Para obra / A cargo (falta Para servicio) y deja el remito vacío sin pedir el motivo. Además pide el nombre de quien carga en cada entrega.
9. **En el celular**: hay scroll adentro de otro scroll, botones chicos, y el cartel PRUEBA tapa botones.

## Minicargadoras 1 a 5: qué falta (12/12/2026)

- Hecho: en `5B-filtros.html` están las 5 por separado y se sacó "MINI CAT" de la lista. El script no cambia.
- Más adelante (Franco dijo "aún no", 12/12): poner con guion los códigos de los botones de la Nº1, Nº2 y Nº3, como se cargaron en la Nº1 (P-555680, 1R-0734, LF-654, P-164378, 1G-8878). Hoy los botones están sin guion: si se tocan, se crea un producto repetido.
- Revisado el 12/12: lo que se carga en las minicargadoras no se suma a los "MINI CAT" viejos (ninguna de las 52 opciones coincide). Al borrar los viejos, no tocar PROD-1426 a 1431, que son los nuevos.
- Falta (lo decide Franco, más adelante): borrar del Stock los productos "MINI CAT" (PROD-0163 a 0176). Antes de borrarlos, cargar esas cantidades en las minicargadoras nuevas, que arrancan en cero.
- Acoples 1938334 y 1938335: la planilla de Drive los pone en la Nº1 ("SOLO PARA LA 1") y en la Nº3; quedaron en las dos. El Stock los da como compatibles con 1-2-3.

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

## Resumen de Herramientas: qué significa cada recuadro (09/12/2026)

Cada recuadro del Resumen tiene ahora una línea chica que lo explica. Esto es lo que cuenta cada uno:

| Recuadro | Qué cuenta |
|---|---|
| Personas con herramientas | Personas que tienen algo a cargo sin devolver |
| Obras con herramientas | Obras donde hay algo sin devolver |
| Renglones sin devolver (antes "Líneas a cargo") | Un **renglón** es una cosa entregada en un remito que todavía no volvió. Una entrega de 3 cosas son 3 renglones. Un renglón puede tener más de 1 unidad (ej. 2 destornilladores). Incluye herramientas, consumibles y cosas sin código. Al tocarlo lleva a "Por persona" |
| Consumibles en poder | Consumibles entregados que todavía no se dieron por gastados ni devueltos |
| Herramientas por codificar (antes "Sin código") | Herramientas afuera que no tienen código y todavía no se decidió qué hacer. Cuenta **unidades**, no renglones |
| Remitos S/N a regularizar | Entregas hechas sin número de remito |
| Más de 45 días fuera | Renglones sin devolver desde hace más de 45 días |
| Obras terminadas con herramientas | Obras marcadas como terminadas que todavía tienen cosas sin devolver |
| Relevamientos vencidos | Personas a las que ya pasaron más de 90 días desde el último relevamiento, **o a las que nunca se les hizo** (por eso da un número alto). El 90 se cambia en `CIRC Control relevamientos` |
| Relevamientos por vencer | Personas a las que **faltan 15 días o menos** para que se cumplan los 90. El 15 también se cambia en esa hoja |
| No encontradas | Cosas que en el último control en el lugar (columnas VERIFICACION EN SITIO / FECHA 2 de la base de datos, o un relevamiento hecho en el panel) figuran como "no encontradas". Hay que verificarlas: en la pestaña Relevamientos se marcan "Apareció / devolvió" o "Dar de baja". Un relevamiento posterior donde sí estén las saca de la lista |

Cambios de nombre pedidos por Franco: "material" pasó a "herramientas" (personas, obras y obras terminadas) y la pestaña "Sin código" ahora se llama **Por codificar**.

## Herramientas por codificar: cómo funciona (09/12/2026)

Problema: "Sin código" parecía algo incompleto, y no había forma de decir que una herramienta puede quedar sin código.

Ahora, en la pestaña **Por codificar**, cada renglón tiene:
- **Codificar**: se le pone el código (como antes). Baja 1 del número pendiente.
- **No lleva código**: se decide que no necesita código. Deja de contar como pendiente, sigue a cargo de la persona (se puede devolver igual) y pasa a la lista de abajo "Marcadas no lleva código".
- **Volver a pedir código** (en esa lista de abajo): deshace la decisión.
- Es consumible, Devolver, Consumido, Traspasar: como antes.

Cuando se decidió todo, el recuadro marca 0. La decisión es por renglón (una persona y una herramienta) y queda en el historial como "Se decidió: no lleva código"; también se puede anular desde Historial. En la hoja de movimientos aparece como `NO_LLEVA_CODIGO`.

Pendiente opcional: poner una etiqueta más linda en la hoja (hoy dice `NO_LLEVA_CODIGO`) cambiando `MOV_NOMBRE` en `script-BaseDatos.gs`; obligaría a pegar y publicar el script de nuevo. La hoja `CIRC Stock sin código` sigue juntando en un mismo tipo a las herramientas por codificar y a las que no llevan código.

## Duda de Franco: consumibles, accesorios y herramientas (09/12/2026)

La duda: cómo nombrar y separar lo que se entrega junto con las herramientas (discos, mechas, hojas de sierra, cintas) sin mezclarlo con todos los consumibles del stock general. Algunas cosas pueden volver usadas (un disco poco usado) y otras se gastan.

Franco consultó a otro chat, que propuso: llamar a esa parte "Accesorios e insumos asociados", distinguir cuatro tipos (herramienta, accesorio reutilizable, insumo de reposición y material general como la cinta aisladora) y, en cada entrega, marcar **entregado / devuelto utilizable / consumido / dañado**.

Opinión (con el contexto del panel):
- La idea de fondo es buena: lo importante no es el nombre del producto sino **cómo vuelve**. Eso el panel ya lo resuelve: **Devolver** (aunque sea una parte) = devuelto utilizable, **Consumido** = se gastó, **Baja** = dañado o perdido. No hace falta agregar estados nuevos.
- No conviene vincular cada insumo a una herramienta compatible: exige mantener una lista de qué sirve para qué y es mucho trabajo para el beneficio. Se puede evaluar más adelante.
- La cinta aisladora y todo lo que esté cargado en el **Stock real** no debe vivir en esta pestaña: se entrega con la opción **"Del stock"** (hoy simulada) y descuenta de ahí. La pestaña Consumibles queda solo para lo que todavía no está en el Stock. Por eso la hoja `CIRC Stock sin código` es el paso previo: sirve para cargar esas cosas al Stock real.
- Para que no se mezcle: la pestaña Consumibles ya agrupa por familia (discos, mechas, etc.). Falta decidir el nombre (¿"Consumibles" o "Consumibles y accesorios"?) cuando Franco pase lo que tiene pensado sobre consumibles.
- **Pendiente:** Franco va a pasar más material sobre consumibles.

## Metros de bobinas (11/12/2026)

En `panel-stock.html` (v1.1.0) y en `4-cables.html`, todo lo que es bobina (dice BOBINA en la descripción, familia o unidad) tiene dos campos **opcionales**: **marca al inicio** y **marca al final** (el número de metros marcado en el cable). Se ve la diferencia.

- **No hay columnas nuevas:** se guarda dentro de la **observación del producto** (la misma columna de siempre, acción `actualizar-observacion`) con la forma `[MTS BOBINA: INICIO 500 / FINAL 320]`. Al mostrarla, el panel y el formulario la sacan del texto y la ponen en su propia línea "📏 Bobina: …". No hay que tocar el script.
- **Panel:** en "Editar ficha" del producto (lápiz), recuadro "Metros de la bobina". En la tabla de stock, debajo de Observaciones.
- **Formulario de cables:** en la lista de stock, "(Editar)" de la observación y el botón **↕ Movimiento** muestran los dos campos. Al registrar el movimiento, si cambiaron los metros quedan en la observación del envío (historial, ej. `[PROD-0811 MTS BOBINA: INICIO 480 / FINAL 200]`) y se actualiza la observación del producto.
- **No se puso en la carga por familia** (el formulario largo con las listas): ahí la observación de cada renglón pasa a ser parte del nombre del producto, y los metros cambiarían el producto cada vez.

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
| 29/12/2026 | PC INSPIRON | Panel v1.10.0: bolsas usadas (cemento, cal, yeso, arena…) contadas aparte, sin kilos. Reemplaza al "+½". Sin subir. |
| 29/12/2026 | PC INSPIRON | Panel v1.9.0: botón "Movimientos" en cada producto de Stock general, con los últimos movimientos y el historial completo. Subido. |
| 29/12/2026 | PC INSPIRON | "Falta cantidad" en el panel oficial (v1.8.0): Gerencia completa las entradas cargadas sin cantidad. Ver "Carga sin cantidad y tapas de luz". Subido. Falta probar con una tapa real. |
| 29/12/2026 | PC principal | Script `ACTUALIZACION_2026-12-29_1119.gs` (en claude-base): toda SALIDA (formularios, carrito y panel) se rechaza si saca más de lo que hay o si el producto no está en Stock; antes solo en Lubricantes. **Pegada y publicada el 29/12** según Franco (incluye la del 28/12); falta probarla con una salida real. Probada con planilla simulada. |
| 29/12/2026 | PC principal | Pedido de Franco: una SALIDA no puede sacar más de lo que hay. Panel v1.7.0: ventana de un producto y carga de varios muestran "No hay suficiente stock: hay X, querés sacar Y" y no envían. Los 10 formularios: el carrito rápido no deja agregar más de lo que hay (cuenta lo que ya está en el carrito). **Falta:** la carga normal de los formularios (sin carrito) y el script, que todavía acepta una salida mayor al stock (el control de verdad iría en el script). Probado en copias con envíos falsos. Sin commit. |
| 29/12/2026 | PC principal | Medias bolsas (v1.6.0, pedido de Franco): en los productos que dicen BOLSA (descripción o unidad, `esPorBolsa`) la cantidad acepta 0,5 y hay un botón "+½" (`sumarMediaBolsa`), en la ventana de un producto y en la carga de varios. Los demás productos siguen con enteros. El script ya aceptaba decimales; una bolsa empezada que queda en el depósito se corrige con el ajuste de stock (ya aceptaba decimales). Probado en una copia con envío falso (mandó 1,5). Sin commit. |
| 29/12/2026 | PC principal | Pedido de Franco (v1.5.1): donde el panel mostraba "Gerencia" ahora dice "Personal stock": usuario de la barra, título del ajuste de stock y avisos de Informes. La cuenta `gerencia@rpm.local` se muestra como "PERSONAL STOCK" en tablas, fichas, herramientas e informe PDF (`nombreVisible`, dentro de `escapeHtml` y `escTool`). En la planilla y en los permisos sigue igual (la cuenta es la misma). Sin commit. |
| 29/12/2026 | PC principal | Ficha de Salidas acumuladas (v1.5.0): recuadros "Devuelto" y "Ajustes de stock" (solo si hay) y tabla "Devoluciones y ajustes" (fecha, movimiento, cantidad con signo, quién lo cargó, motivo). Así cierra la cuenta (ej. ARENA GRUESA PROD-1370: 39 + 5 devueltas + 1 ajuste − 44 = 1). El total de ajustes sale de Stock (stock − entradas + salidas − devoluciones); la cantidad de cada ajuste, de "DIFERENCIA:". En lubricantes van solo los recuadros. Probado en una copia con los movimientos reales de la arena gruesa, sin sesión ni planilla. Sin commit. |
| 29/12/2026 | PC principal | Arreglo (v1.4.2): la ficha de la arena decía stock 24 con la planilla en 14. El arreglo de v1.4.1 tomaba el producto de la lista interna que lo encuentra (`rebuildMovementProductIndexes`), que solo se rehacía si cambiaba algo de la tabla; tras descontar una salida en pantalla quedaba apuntando a una copia vieja. Ahora la ficha busca el producto por código en el Stock recién leído y la lista se rehace en cada lectura. No probado en pantalla (pide sesión). Sin commit. |
| 29/12/2026 | PC principal | Arreglo (v1.4.1): la ficha de Salidas acumuladas de productos con "S/ MARCA" (ej. ARENA FINA X BOLSA, PROD-1388) decía "Ingresó 0" y "Stock actual: No disponible". El grupo guardaba la marca como "—" y la comparaba con "S/ MARCA" de la planilla. Ahora toma el producto desde sus movimientos y trata "—", "S/ MARCA", "SIN MARCA" y "NO ESPECIFICADO" como lo mismo. Los datos estaban bien (ING-878, 18/11, 6 UN). No probado en pantalla (pide sesión). Sin commit. |
| 29/12/2026 | PC principal | N.º de remito opcional en las salidas: campo nuevo en los 10 formularios (formulario y carrito rápido) y en el ajuste de un producto del panel (v1.4.0). El script ya lo guardaba en "N° Remito" de Movimientos. Probado con envíos falsos; falta una carga real. Sin commit. |
| 20/12/2026 | PC principal | Solo `panel-stock-rediseno.html` (pedido de Franco): (1) **cartelito con el nombre** al pasar el mouse por la barra achicada (`#sideTip`; la flechita y la llave luna/sol lo muestran siempre). (2) **Usuario** abajo en la barra: Depósito o Gerencia, según quién inició sesión (`mostrarUsuarioBarra`; si se crea otro usuario, muestra su nombre). (3) El cartel "Rediseño de prueba" ya no pisa los botones de arriba. (4) **Flechita redonda** en el borde derecho de la barra, en lugar del botón ancho debajo del logo; responde también un poco alrededor del círculo. Está fuera de la barra en el código (`.side.contraida + .side-toggle`): si cambia el ancho de la barra, cambiar también su `left`. Con la barra achicada, el lugar del título "Espacios de trabajo" se cierra y los íconos suben (antes quedaba un hueco). Probado con la sesión de Gerencia y los 1.338 productos reales, sin cambiar datos; compu (clara y oscura) y celular. Subido. |
| 20/12/2026 | PC principal | Solo `panel-stock-rediseno.html` (idea de un video que pasó Franco): el cambio **pantalla clara / oscura** es ahora una llave luna/sol abajo en la barra lateral (con la barra achicada se ve solo el modo activo) y la pantalla nueva se abre en un círculo que crece desde la llave. Se sacó el botón de arriba. Si el navegador no puede o se pidió menos movimiento, cambia directo. Arreglo: en Herramientas algunos colores quedaban con el modo anterior. Otras ideas del video, sin hacer: cartelito con el nombre al pasar por los íconos con la barra achicada, flechita redonda en el borde, numerito de avisos y usuario abajo. Subido. |
| 22/12/2026 | PC principal | **v1.3.0** `panel-stock.html` y los dos de prueba (pedido de Franco): barra lateral como la del rediseño (flechita redonda, cartelitos, usuario) y "Diseños" abajo en la barra. `panel-stock-rediseno.html`: asistente que busca y selecciona lo escrito o dictado. |
| 23/12/2026 | INSPIRON | `carteleria.html`: pestaña nueva **"Obras (hoja entera)"**. Se escribe un nombre de obra por renglón y sale una hoja A4 por cada uno, con la letra más grande que entra (se parte sola en renglones; con ` / ` se corta a mano). Opciones: todo junto en una hoja, tamaño, orientación, marco, color, renglón chico abajo, copias. Probado en pantalla y en PDF; falta probar en impresora. |
| 20/12/2026 | PC principal | **v1.2.5** `panel-stock.html`, `panel-stock-prueba.html` y `panel-stock-prueba-1.html` (pedido de Franco, "en todos los paneles"): se pasó lo hecho hoy en el rediseño (ver los renglones de abajo): logo chico cuadrado con la barra achicada, barra lateral sin tirones, filas de Stock como grilla, cambio de pestañas más rápido y ventanas sin desenfoque de fondo. Cada panel conserva sus diseños de color y lo suyo. Probado con 1.300 productos de ejemplo (pestañas, búsqueda, columnas alineadas, celular en el oficial), sin datos reales. Las copias viejas no se tocaron. Subido. |
| 20/12/2026 | PC principal | `panel-stock-rediseno.html` (pedido de Franco, la barra lateral seguía trabándose): (1) en compu cada fila de Stock es una **grilla** con las mismas columnas que el encabezado, así el navegador trabaja solo con las filas visibles (siguen estando todas). **Si se cambia un ancho de columna, cambiarlo en dos lugares:** `grid-template-columns` de `#stockBody` y el `colgroup` de `stickyStockTable`. (2) Barra y contenido cambian de ancho juntos, en 0,24 s; en Herramientas el contenido se acomoda una vez y se desliza. Medido con 1.300 productos de ejemplo: el primer cuadro del movimiento pasó de 142 a ~4,5 ms, los demás de ~30 a ~4,5 ms. Probado en compu y celular, sin datos reales. Los otros paneles no se tocaron. Subido. |
| 20/12/2026 | PC principal | `panel-stock-rediseno.html` (pedido de Franco): **más fluido**. (1) La barra se abre y cierra en un solo movimiento de 0,2 s: logo, flechita y contenido van juntos y los íconos no cambian de lugar. El ancho ya no es una variable en `body` (obligaba a revisar toda la tabla) y la clase de la barra achicada es `.contraida`, en la propia barra. (2) El logo chico queda en un recuadro **cuadrado** (46x46). (3) Al cambiar de pestaña, Stock se esconde sin desarmarse (`panel-oculto`). (4) Ordenar los productos reutiliza las cuentas; el orden da igual que antes. (5) Las ventanas ya no desenfocan el fondo. Medido con 1.300 productos de ejemplo: flechita de ~150 a ~39 ms, volver a Stock de ~550 a ~32 ms. Probado en compu (clara y oscura) y celular, sin datos reales. Los otros paneles no se tocaron. Subido. |
| 20/12/2026 | PC principal | `panel-stock-rediseno.html` (pedido de Franco): con la barra lateral achicada se ve el **logo chico de RPM** (el dibujo que pasó Franco) en vez del texto "RPM". Mismo recuadro, alto y colores que el logo grande; celeste en pantalla oscura y azul oscuro en clara. La imagen va dentro del archivo (`--logo-mini`). Probado en el navegador en clara y oscura, sin iniciar sesión. Los otros paneles no se tocaron. Subido. |
| 18/12/2026 | PC de Ingrid (DESKTOP-R2DDT7B) | **v1.2.4** `panel-stock.html` (pedido de Franco): el **N.º de remito** se completa solo con ceros a 6 cifras al salir del campo: 428 → **000428**, R-428 → R-000428. Vale en todos los campos de remito del panel (lote, descontar desde foto, herramientas, confirmar fecha, tenencias). Lo que no es solo un número (ej. 0033-00220198-R) o ya tiene 6 cifras o más queda igual. Los remitos ya cargados en la planilla no se cambian. Probado en el navegador. Subido. |
| 18/12/2026 | PC de Ingrid (DESKTOP-R2DDT7B) | **v1.2.3** `panel-stock.html` (pedido de Franco, "que no se pierda información"): "Imprimir historial" → **Ingreso al depósito**: la columna es **N.º de remito / factura** y muestra los dos números con su nombre ("Remito …" y "Factura …"); si no hay ninguno, S/N. Un número terminado en **-R** se muestra como remito aunque se haya cargado en factura (ej. cemento del 18/12: 0033-00220198-R es el remito del Corralón El Mercado; su factura es 0043-00005861-A, que no se cargó). La planilla no cambia. Subido. |
| 18/12/2026 | PC de Ingrid (DESKTOP-R2DDT7B) | **v1.2.2** `panel-stock.html` (pedido de Franco): en la **Salida** de "Ajustar stock" (un producto) y del **Movimiento en lote** se pide **Personal que retira** (obligatorio, con la lista de nombres conocidos para elegir; en Entrada y Devolución no aparece). "Responsable" ahora dice "Nombre de quien entrega". Se guarda sin cambiar el script: al principio de las Observaciones generales como `RETIRA NOMBRE - observación` (y también va como `firmante`, que el script usa solo si hay firma). El historial impreso lo lee en "A quién se entrega" / "Retiró" (`interpretarSalidaHist` reconoce ese formato; las notas viejas se leen igual que antes). "Descontar desde foto" ya pedía quién retira: no se tocó. Probado en el navegador con productos de ejemplo y el guardado simulado (no tocó la planilla). Subido. |
| 18/12/2026 | PC de Ingrid (DESKTOP-R2DDT7B) | **v1.2.1** `panel-stock.html` (pedido de Franco): "Imprimir historial" de Salidas acumuladas muestra las salidas en este orden: **Fecha, Entregó** (Fernando, Pamela), **A quién se entrega** (con "Retiró: …" debajo si lo retiró otro), **Obra / destino** (con el detalle chico, ej. "para cielo raso garita de sereno"), **Cantidad** y **N.º de remito**. Arriba sigue la tabla **Ingreso al depósito**, ahora con **N.º de factura** (en vez de remito) y la columna Observaciones solo si alguna tiene. Los datos se cargaron a mano y el nombre está a veces en Obra ("ALMONA-PEREZ PEDRO"), en Responsable ("RETIRA VALERIO PERO ES PARA CARLOS ARRIETA OBRA JOSÉ DE LA IGLESIA") o en la observación ("RETIRA VALERIO SERGIO"): `interpretarSalidaHist` los separa solo para imprimir, con la lista de personal de Herramientas, los nombres escritos después de RETIRA/PARA y nombres de pila comunes (`HIST_NOMBRES`). La planilla no cambia. La columna **Firma** sale solo si alguna salida tiene firma, y en la ficha de una salida ya no aparece "Sin firma registrada". Lubricantes sigue con sus columnas. Probado con las salidas reales de cemento, guantes, caños y uniones (solo lectura). |
| 15/12/2026 | PC principal | Hora en 24 h en los 4 paneles (ajustes rápidos y herramientas guardaban con hora de 12); lo viejo con a. m./p. m. se muestra y ordena bien. `panel-stock.html` v1.1.3. Subido. |
| 15/12/2026 | PC principal | **`panel-stock-rediseno.html`** (nuevo): rediseño del panel general y de Herramientas según el análisis de Impeccable (ver sección "Rediseño"). Probado con datos de ejemplo. Subido. Se borró la carpeta `.impeccable` que había dejado el análisis. |
| 15/12/2026 | PC principal | Se revisó la búsqueda: `panel-stock-prueba.html` ya tiene la búsqueda por medida del oficial (el código es igual); a `panel-stock-prueba-1.html` le falta. Análisis de diseño del panel de prueba con Impeccable (ver sección "Análisis de diseño…"). No se cambió código. |
| 12/12/2026 | INSPIRON | Planilla (pedido de Franco): PROD-1432 y PROD-1433 (minicargadora Nº1) pasaron de "FILTRO DE ACEITE DE MOTOR 1°/2°" a "FILTRO DE AIRE MOTOR 1°/2°" y de familia FILTRO DE ACEITE a FILTRO DE AIRE, en Stock y en Movimientos (ING-921). Cantidades sin cambios. Ojo: las otras máquinas tienen 52 productos como "FILTRO DE AIRE"; si se agrega "motor" a todas, renombrarlos también. |
| 12/12/2026 | INSPIRON | `5B-filtros.html`: en las 5 minicargadoras los filtros de aire son "Filtro de aire motor 1°" y "2°" (como en el Excel de filtros); en la Nº1, Nº2 y Nº3 se volvió a un solo "Filtro de aceite de motor" (el 1° y 2° era para los de aire). Las demás máquinas siguen con "Filtro de aire". |
| 12/12/2026 | INSPIRON | `5B-filtros.html`: en las minicargadoras Nº1, Nº2 y Nº3, "Filtro de aceite de motor" se separó en 1° y 2° (pedido de Franco). El stock viejo no se renombra: Franco lo va a eliminar. El script no cambia. |
| 12/12/2026 | INSPIRON | `5B-filtros.html`: en las minicargadoras Nº1, Nº2 y Nº3, "Filtro aceite hidráulico sellado" ahora es "Filtro aceite hidráulico 1°" (pedido de Franco). El script no cambia. |
| 12/12/2026 | INSPIRON | `5B-filtros.html` (pedido de Franco): se sacó el campo **Compatibilidad** y el **código es libre** en todas las máquinas; los códigos registrados de la marca aparecen como botones. Hay 15 productos del Stock con la compatibilidad en el nombre (RETRO CAT 416, VOLQUETES 1317, CAMIÓN 1317): la lista `COMPAT_EN_STOCK` se la sigue agregando sola para no crear repetidos. Si se les cambia el nombre en el Stock, borrarlos de esa lista. El script no cambia. |
| 12/12/2026 | INSPIRON | **v1.1.2** `panel-stock.html`: se unió la v1.0.4 de la PC principal (historial impreso más simple en lubricantes) con la v1.1.1 publicada. |
| 12/12/2026 | INSPIRON | **v1.1.1** `panel-stock.html`: se unieron la v1.1.0 (metros de bobinas) y la v1.0.3 (historial impreso). `4-cables.html` queda con los metros de bobinas. Solo chocaba el número de versión. |
| 12/12/2026 | PC principal | **v1.0.4** `panel-stock.html`: historial impreso más simple en **Lubricantes y Fluidos** (pedido de Franco): título solo con tipo y código (GRASA — GRA-01), el ingreso va en el cuadrito (cantidad, "Stock inicial" y fecha) sin tabla, y no se imprimen las observaciones de las salidas. Los otros depósitos siguen con la tabla de ingreso. |
| 12/12/2026 | PC principal | **v1.0.3** `panel-stock.html`: al imprimir (historial y ficha) ya no sale el código SAL. El historial tiene dos tablas iguales: **Ingreso al depósito** (fecha, estado nuevo/usado, presentación del envase, cantidad que ingresó de verdad, observaciones; ej. GRA-01: USADO, envase de 180 KG, ingresaron 12 KG) y **Salidas del depósito**. Letra más grande en papel. Debajo de quien retira va la observación de la salida. Las salidas ahora salen ordenadas por fecha. |
| 12/12/2026 | PC principal | **v1.0.2** `panel-stock.html`: "Imprimir historial" muestra solicitante, quién retira, kilometraje y equipo en **todo** Lubricantes y Fluidos (antes solo si el nombre decía aceite; faltaban grasas y refrigerante). El título de la hoja ahora es el tipo de producto y el nombre (ej. GRASA — GRA-01 \| MULTIS EP 2), para todos los depósitos. Probado con las salidas reales, solo lectura. |
| 12/12/2026 | PC principal | `aceites-combustibles.html`: en las salidas el **kilometraje / horómetro es obligatorio** (un número o NO TIENE); si hay grasa, también quién la lleva y para qué máquina. |
| 12/12/2026 | PC principal | **Script publicado (versión 193, misma URL)**: `guardarFirmaSalida_` guarda el kilometraje en `Firmas Salidas` y la ficha ya lee los datos guardados en mayúsculas. Se completaron los kilometrajes viejos que estaban en Movimientos. Falta confirmarlo con una salida real. |
| 12/12/2026 | INSPIRON | `5B-filtros.html`: agregadas las 5 minicargadoras por separado (nombre = MINICARGADORA + modelo + número), con filtros según la planilla de Drive. Se sacó "MINI CAT" de la lista (su stock se borra más adelante). Probadas las 42 combinaciones de filtro y marca en el formulario, sin enviar nada. El script no cambia. |
| 11/12/2026 | INSPIRON | `5B-filtros.html`: **"Filtro de gasoil 2° y 3°" separado en dos ítems** ("Filtro de gasoil 2°" y "Filtro de gasoil 3°", con las mismas marcas y códigos) en Cargadora CAT 938H, Retro 320 CAT y Rodillo Compactador CAT (este decía "2°-3°"). El script no cambia: los productos nuevos se crean solos. Ojo: en Stock ya existe **PROD-0194** (CARGADORA CAT 938H \| FILTRO DE GASOIL 2° Y 3°, CAT 2998-229, stock 1), que queda aparte de los nuevos; Franco se encarga de él. |
| 11/12/2026 | INSPIRON | **Planilla, hoja Movimientos (filas 2486 a 2488)**: se agregaron a mano 3 entradas de filtros que estaban sumadas en Stock pero sin registro: ING-916 / ENV-006 (11:30, PROD-1421 Volvo 1 y PROD-1422 Volvo 2, TURBO TB 167I, 1 c/u) e ING-917 / ENV-008 (11:43, PROD-1423 Retro 320, CPT 670X, 2). Mismo formato que las demás (hora exacta en minutos; los segundos se desconocen). Stock no se tocó. Causa no confirmada: el formulario de filtros envía sin esperar respuesta (`no-cors`) y dice "registrada" aunque algo falle. |
| 11/12/2026 | INSPIRON | **v1.1.0** `panel-stock.html` y `4-cables.html`: metros de **inicio y final** en las bobinas (opcionales), guardados en la observación del producto, sin columnas nuevas (ver "Metros de bobinas"). Probado en el navegador con el stock real de cables y el guardado bloqueado (no se escribió nada en la planilla). Sin commit. |
| 11/12/2026 | INSPIRON | `panel-stock-prueba.html`: **Por persona** sin la columna de botones por renglón (los movimientos se hacen eligiendo con la casilla). En la columna Código, discretos: "Codificar · No lleva" (o "deshacer" si no lleva). Al final de cada renglón un **✎** que abre "Editar": cambiar el nombre (movimiento nuevo **CAMBIO_NOMBRE**, guarda lo que decía antes; no se puede en las que tienen código, su nombre viene del listado) y pasar a consumible / herramienta. **Por obra** igual que Por persona (etiquetas que filtran, buscador, casillas, columna Persona); si se eligen cosas de varias personas avisa que se haga de a una. Botón **🖨 Imprimir** en cada persona y cada obra: hoja con código, ítem, cantidad, remito, desde, columna de control y firmas. **Relevamientos**: al agregar algo encontrado ya no vuelve al principio de la ventana (tampoco en la de movimientos). Script: nombres legibles para NO_LLEVA_CODIGO y CAMBIO_NOMBRE (cambio solo de texto; el archivo para pegar en `claude-base/archivos/` ya lo tiene). Probado con datos de prueba. Sin commit. |
| 11/12/2026 | INSPIRON | **Script** (`script-BaseDatos.gs`, función `mov_deEvento_` + nueva `mov_estadoRelev_`): en `CIRC Herramientas Movimientos` la columna ESTADO ahora dice NO ENCONTRADO / DEVUELTO EN EL RELEVAMIENTO / SE LO PASÓ A OTRA PERSONA según corresponda; PERSONA DESTINO muestra a quién se lo pasó; OBSERVACIONES suma el **detalle de cada herramienta** en su propio renglón. No cambia CIRC_VERSION (sigue 5). Script completo listo para pegar en `claude-base/archivos/script-completo-11-12-2026.txt` (no se sube). **Falta que Franco lo pegue y publique nueva versión.** Panel: el detalle es ahora un "✎ detalle" discreto en cada renglón (también en "Lo tiene") y se guarda por herramienta (`nota`), no repetido en todo el movimiento. Probado con datos de prueba. Sin commit. |
| 11/12/2026 | INSPIRON | `panel-stock-prueba.html`, **Relevamientos**: buscador "persona o lugar" (busca por partes, ej. "Ru José") y botones Todos / Personas / Lugares; la tabla tiene líneas verticales. Un nombre es **lugar** si empieza con TALLER, DEPÓSITO, PAÑOL, OBRADOR, OBRA, OFICINA, GALPÓN, SECTOR, CAMIONETA, etc. (lista `LUGAR_RX`); lo demás es persona. **Relevar ahora**: opción nueva "Se lo pasó a otra persona" (pide a quién; se guarda como TRASPASO con remito S/N y motivo "traspaso detectado en relevamiento") y campo **Detalle** en cada renglón que no es "Lo tiene" (va a Observaciones). "Encontró algo que no figuraba": se elige **qué es** (sin código, consumible o con código por sigla) y muestra el **código que le toca** (uno por unidad); queda a cargo con la fecha del relevamiento, remito S/N y motivo "encontrado en relevamiento (no figuraba)". Sin cambios en el script. **Ojo en la planilla:** el script pone "NO ENCONTRADO" en la columna ESTADO para todo renglón del relevamiento que no sea "lo tiene" (también devueltos y traspasados); ya pasaba antes con los devueltos. Arreglado después (ver fila de arriba). Probado en el navegador con datos de prueba. Sin commit. |
| 11/12/2026 | INSPIRON | `panel-stock-prueba.html`, **Por persona** (segunda tanda): (1) si una herramienta "por codificar" tiene un código escrito en el nombre, la columna Código muestra un **! amarillo**; al tocarlo se abre "Confirmar el código": propone el código (ej. HER-116), avisa si existe en el listado o si ya lo tiene otra persona, deja corregir el nombre sin el código y con **Listo** pasa a "con código". Se guarda como movimiento CODIFICA ("SE LE PUSO CÓDIGO") en `CIRC Herramientas Movimientos`; el Excel no se toca. A diferencia de "Codificar", **no** crea un código nuevo. (2) **Casillas** para elegir varios renglones (columna "Movimientos" con los botones), un **buscador** chico por nombre o código (las marcas no se pierden al buscar otra cosa) y una barra "N seleccionados" con Devolver / Consumido / Traspasar / A reparar. (3) La ventana de movimiento muestra **solo lo elegido** (botón "Ver todo lo que tiene a cargo"), Observaciones arriba, Cancelar y Guardar siempre visibles abajo y, en Devolver, el campo **"Lo trae otra persona"**: queda en Observaciones como "LO TRAJO …" y en el dato del movimiento (`trae`). **No hace falta cambiar el script ni agregar columnas**: el script guarda el movimiento completo en la columna oculta DATOS y las observaciones en OBSERVACIONES. Probado en el navegador con datos de prueba. Sin commit. |
| 11/12/2026 | INSPIRON | `panel-stock-prueba.html`, Herramientas → **Por persona** rearmada: columnas Código · Ítem (etiqueta arriba y nombre completo abajo) · Cant. · Destino ("General" en vez de "a cargo general / Salida a cargo") · Remito (S/N con un **!** que al tocarlo dice el motivo) · Antigüedad (días y fecha), con líneas verticales entre columnas. Las etiquetas de cada persona (con código, por codificar, no llevan código, consumibles, +45 días, remito S/N) ahora son **filtros**: al tocar una se ven solo esos renglones; al tocarla de nuevo, todo. Si una herramienta "por codificar" tiene el código escrito en el nombre (ej. HER-112 en "CINTA METRICA X 5 MTS UYUSTOOLS HER-112"), aparece en la columna Código con la marca "en el nombre": igual hay que corregirlo en el Excel. Solo cambia el panel, no el script. Probado en el navegador con datos de prueba. Sin commit. |
| 11/12/2026 | INSPIRON | `panel-stock-prueba.html`: se pasó la búsqueda por medida del panel oficial (v1.0.1), igual que allá: en la tabla de stock y en "Salidas acumuladas" los que coinciden igual van primero y después los más parecidos. Probado en el navegador con datos de prueba: ordena igual que `panel-stock.html`. `panel-stock-prueba-1.html` no se tocó (Franco pidió solo el de prueba). Sin commit. |
| 09/12/2026 | PC principal | **v1.0.1** de `panel-stock.html`: la búsqueda de medidas (ej. 3x35/16) ahora ordena primero los que coinciden igual y después los más parecidos, sin sacar resultados (antes salían cables que no eran). Se agregó el número de versión abajo del menú lateral y las reglas para subirlo. Probado con descripciones reales en un script aparte; falta verlo en el panel con todos los datos. |
| 09/12/2026 | PC principal | Resumen del circuito más claro: "material" pasó a "herramientas", cada recuadro tiene su explicación (cuándo vence un relevamiento, qué son las no encontradas) y la pestaña "Sin código" pasó a **Por codificar** con el botón **No lleva código** (y deshacer). Probado en simulación con los datos reales. Solo cambia el panel: no hay que tocar el script. Explicaciones y la duda de consumibles anotadas arriba. |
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
