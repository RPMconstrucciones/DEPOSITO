# Circuito de herramientas y consumibles — qué se hizo y cómo se usa

Resumen para el equipo de todo lo que se armó alrededor del panel de stock: la trazabilidad de herramientas, consumibles y remitos, y la carga automática de los Excel.

> **Regla de oro del proyecto:** el `panel-stock.html` original **no se tocó** y las hojas **Stock, Movimientos y Firmas Salidas no se tocan ni se borran**. Todo lo nuevo vive en una **copia de prueba** (`panel-stock-prueba.html`) y en hojas nuevas. Si algo sale mal, el panel de siempre sigue funcionando igual.

---

## 1. Qué se hizo (en orden)

1. **Análisis** de la planilla y del script (Google Apps Script) para entender cómo se registran hoy las herramientas.
2. **Propuesta del circuito** (`CIRCUITO-herramientas-propuesta.md`) y **demos** (`demo-circuito-herramientas.html`, `demo-puroerp-referencia.html`) con la idea: todo movimiento lleva **remito, persona y obra**; lo que tiene cada persona **se calcula** sumando y restando movimientos (nunca se edita a mano).
3. **Panel de prueba** (`panel-stock-prueba.html`): copia del panel donde la pestaña *Herramientas* usa el diseño del circuito, con datos reales de las hojas.
4. **Carga del Excel diario BASE DE DATOS** desde el panel (reemplaza la hoja anterior, no se mezcla).
5. **Carga del relevamiento** (hoja `Listado de Equipos y herramient`) y **comparación** contra la base.
6. **Consumibles normalizados** (familia · tipo · medida).
7. **Movimientos del circuito guardados en la planilla** (ya no dependen del navegador).
8. **Última tanda:** aviso tranquilo si falta instalar el script, **consumibles por persona con su remito**, y opción **consumible sí/no**.

Todo está subido a GitHub (`RPMconstrucciones/DEPOSITO`, rama `main`).

---

## 2. Archivos del proyecto

| Archivo | Para qué sirve |
|---|---|
| `panel-stock.html` | **Panel original. No se modifica.** |
| `panel-stock-prueba.html` | Copia con el circuito nuevo. Es lo que se prueba. |
| `script-BaseDatos.gs` | Código nuevo para pegar en el Apps Script de la planilla. |
| `INSTRUCCIONES-base-de-datos.md` | Paso a paso técnico de instalación y uso. |
| `CIRCUITO-herramientas-propuesta.md` | Explicación del circuito (remitos, S/N, codificar, relevamientos). |
| `PLAN-hojas-e-integracion-panel.md` | Qué hojas hay y cuáles se pueden sacar. |
| `demo-*.html` | Demos de diseño, solo de referencia. |

---

## 3. Instalación (una sola vez, en el script de la planilla)

Hacer **primero en una copia de la planilla**. Detalle completo en `INSTRUCCIONES-base-de-datos.md`.

1. Pegar el contenido de `script-BaseDatos.gs` como archivo nuevo en el Apps Script.
2. En el script existente hacer **3 cambios chicos**:
   - **B1** (`doGet`): agregar `if (/^herr-(base|relev|circuito)$/.test(params.action || '')) return base_doGet(params);`
   - **B2** (las dos condiciones de `herr-foto-guardar`): agregar `|| /^(base-subir|relev-subir|circ-guardar)$/.test(data.accion || '')`
   - **B3** (cadena `else if`, después de `herr-importar-responsables` y antes de `rpm-registro-revisar`): agregar `} else if (data.accion === 'base-subir' || data.accion === 'relev-subir' || data.accion === 'circ-guardar') { respuesta = base_despachar_(data, ss);`
3. **Publicar una versión nueva** del web app.
4. Verificar abriendo estas tres direcciones (agregando al final de la URL del script); las tres deben mostrar `"ok":true,"soporta":true`:
   - `?action=herr-base`
   - `?action=herr-relev`
   - `?action=herr-circuito`

> Mientras no se instale, el panel muestra un aviso **gris** "solo en este navegador · falta instalar el guardado en la planilla". No es un error: no envía nada y no insiste. Al instalar, lo detecta solo (a lo sumo en 90 segundos o al recargar).

---

## 4. Uso diario

### 4.1 Subir la BASE DE DATOS (todos los días)
Solapa **Base de datos (Excel)** → elegir el archivo → **Revisar** → **Subir y reemplazar**.
- Queda **una sola** hoja `BASE DE DATOS`. La anterior pasa a una hoja oculta `BASE DE DATOS (anterior)`.
- Las fechas se ven **día/mes/año**.
- Protege contra archivos truncados (si trae mucho menos que la anterior, avisa).
- Hay una opción de **usar solo en este navegador** (sin escribir en la planilla), para probar.

### 4.2 Subir el relevamiento
Solapa **Subir relevamiento** → elegir el Excel → confirmar la **fecha del relevamiento** (se sugiere desde el nombre del archivo, ej. `(6-10-26)` → 06/10/2026) → **Revisar** → **Subir y reemplazar**.
- Esa fecha pasa a ser el "último relevamiento" de cada persona **A CARGO …**. Próximo relevamiento: a los 90 días.
- Se descartan filas basura (las que solo traen el código "-").

### 4.3 Comparar relevamiento vs. base de datos
Gana siempre **la fecha más reciente**. Categorías:
- **OK** (coinciden)
- **La base es más reciente** (alguien devolvió o pasó la herramienta después del relevamiento)
- **El relevamiento es más reciente (revisar la base)**
- **Está a cargo en el relevamiento y no figura en la base**
- **A cargo en la base y no figura en el relevamiento**

Con filtros, buscador y exportación a CSV. También se compara contra el circuito ("Cambió después del relevamiento (esperable)").

### 4.4 Registrar movimientos del circuito
Botón **Otro movimiento (devolución, traslado…)**: entregas (a cargo / para obra / para servicio), devoluciones, consumos, **traslados de una persona a otra**, reparación, baja, relevamientos, obras terminadas, seguimiento.
- El **remito es obligatorio**; si no existe se marca **S/N** y se elige el motivo (después se **regulariza**).
- Una herramienta **sin código** se puede **codificar** después sin perder su remito ni su fecha.
- Nada se edita ni se borra: una corrección es un movimiento nuevo (**Anular**).

### 4.5 Dónde queda guardado
- Hoja **`Movimientos Circuito Herramientas`**: libro que **solo agrega filas** (fecha, tipo, persona, destino, obra, remito, motivo, ítems). La última columna (`JSON`) **no se edita**.
- Hoja **`Circuito Herramientas Datos`**: ajustes del circuito (días de relevamiento, unidades nuevas, siglas).
- El navegador guarda solo una **copia**: si se borra o se entra desde otra PC, los movimientos **se recuperan desde la planilla**.
- Si la planilla no responde, el movimiento queda marcado "sin guardar" y aparece **Reintentar** (también reintenta solo cada 30 s). Ese es el único caso con cartel rojo.
- **Limpiar copia del navegador** borra solo la copia local; lo guardado en la planilla vuelve a aparecer.

### 4.6 Consumibles
Pestaña **Consumibles**:
- **Por persona** (vista por defecto): cada persona con su resumen (ej. *"8 mechas · 2 discos"*) y, por línea, **el remito del que viene**, la obra, la fecha y la antigüedad.
- **Por artículo**: total y quién lo tiene, con el remito de cada uno.
- Los nombres se **normalizan** por familia + tipo + medida: "MECHA WIDIA Nº8", "MECHA WIDIA N°8" y "MECHA WIDIA 8 MM" son **el mismo artículo** (se conserva el nombre original debajo).
- Pinzas, kits, estuches y cargadores **no** son consumibles.
- Los consumibles **no restan del Stock** (todavía no están cargados ahí): solo registran qué se llevó cada persona y qué pasó (consumido o devuelto, aunque sea parcial). Cuando se carguen al stock, se usa la pestaña *Del stock (descuenta)*.

**¿Es consumible o no?**
- Al cargar una salida, las pestañas son *Herramienta con código*, *Herramienta sin código (no consumible)* y *Consumible (se gasta)*; cada ítem agregado tiene un botón **Es consumible / No es consumible**.
- Para corregir algo ya cargado: botón **No es consumible / Es consumible** en la línea. Se guarda como un movimiento más (`RECLASIFICA`), vale para todo el mismo artículo, **no borra nada** y se puede volver a cambiar.

### 4.7 Registrar una entrega (a cargo o para obra)
Botón azul grande **+ Registrar entrega** (arriba del circuito; también está **+ Registrar / entregar** arriba a la derecha). Es solo para **salidas**; el relevamiento tiene su propia pestaña.
1. Completar **quién recibe**, **tipo de entrega** (*Para obra* o *A cargo del personal*), obra (si es para obra), fecha, **Nº de remito** (si no hay, queda S/N para regularizar) y quién hace la carga. Cada dato se pide una sola vez.
2. Armar la lista con **+ Agregar**, tantas veces como haga falta (se pueden mezclar tipos). Hay cuatro tipos de ítem:
   - **Consumible** (pestaña por defecto): descripción, cantidad y unidad (sugiere los nombres ya usados). **No descuenta stock** porque todavía no están cargados al stock; solo queda registrado quién lo tiene, con qué remito y para qué obra.
   - **Herramienta con código**: queda a cargo de la persona.
   - **Herramienta sin código**: se carga por descripción y cantidad (se puede codificar después).
   - **Del stock (descuenta)**: para cuando los consumibles/EPP ya estén cargados en el stock; este sí descuenta.
3. **Registrar entrega** guarda directo cuando son consumibles o herramientas (no tocan el stock). Si hay algún producto **del stock**, el botón dice **Revisar entrega** y muestra lo que sale y cuánto queda → **Confirmar y guardar**. Si quedó algo escrito sin tocar *+ Agregar*, se suma solo.
- Los consumibles y herramientas **no llaman al stock**: solo se registran en el circuito. Cada producto "del stock" se revisa y se guarda con las mismas validaciones de siempre; si uno falla, se avisa cuáles se guardaron y los que faltan quedan en la lista.
- La entrega completa queda como **un movimiento del circuito** (persona, obra, remito) y aparece enseguida en **Por persona** y **Consumibles**.
- El **ingreso de stock** o un producto nuevo se registra desde el enlace al pie de esa ventana.
- Arriba del circuito no se muestran avisos de estado; solo aparece "N movimientos sin guardar en la planilla" (con **Guardar ahora**) si alguno no llegó a guardarse.

---

## 5. Limpieza de hojas viejas (opcional y con respaldo)

La función `base_borrarHojasViejas()` del script **primero hace una copia de toda la planilla** y recién después saca hojas viejas. Hojas **protegidas** (nunca se tocan): Stock, Movimientos, Firmas Salidas, `Listado de Equipos y herramient`, las dos `BASE DE DATOS` y las dos hojas nuevas del circuito. Ver el detalle en la sección 4 de `INSTRUCCIONES-base-de-datos.md`.

---

## 6. Qué está probado y qué no

- **Probado:** la lógica del script con un simulacro de Google Sheets, y el panel completo con un servidor local de prueba usando los datos reales de los Excel (carga, comparaciones, consumibles, traslado + borrar la memoria del navegador y recuperar desde la planilla, fallas de conexión, script sin instalar, renumeración de movimientos viejos).
- **Todavía no probado:** contra la **planilla real de Google**. Por eso: instalar y probar primero en una **copia de la planilla**, y recién después en la real.

## 7. Cómo probar sin riesgo (checklist)

1. Hacer una copia de la planilla e instalar ahí el script (sección 3).
2. Abrir `panel-stock-prueba.html`, iniciar sesión y entrar a **Herramientas**.
3. Subir la BASE DE DATOS → revisar → subir. Verificar que quedó **una** hoja y la anterior oculta.
4. Subir el relevamiento con su fecha y mirar la comparación.
5. Registrar un **traslado** entre dos personas y ver la fila nueva en `Movimientos Circuito Herramientas`.
6. Probar **Limpiar copia del navegador** y recargar: el movimiento tiene que volver.
7. Probar marcar un artículo como **consumible / no consumible**.
8. Si todo está bien, repetir en la planilla real.
