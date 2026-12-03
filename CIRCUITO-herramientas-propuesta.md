# Circuito propuesto: herramientas, consumibles y remitos

> Es una **propuesta**. No se modificó el script, las hojas, ni `panel-stock.html`.
> Para probar la idea: abrir `demo-circuito-herramientas.html` (datos de ejemplo, se guarda solo en el navegador).

## 1. Qué muestran tus datos hoy

Excel "MAS ACT HERRAMIENTAS…" → hoja **BASE DE DATOS** (2.084 movimientos útiles, oct-2023 en adelante):

| Dato | Resultado | Lectura |
|---|---|---|
| Movimientos | DEVUELTO 1.013 · A CARGO 791 · PARA OBRA 240 · otros (BAJA, CONSUMIDO, REPARACIÓN, PARA SERVICIO…) ~40 | El Excel ya funciona como un libro de entregas y devoluciones |
| Remito | Numérico 1.485 · **S/N 579 (28 %)** · vacío 20 | Más de 1 de cada 4 movimientos no tiene remito: es el principal hueco de trazabilidad |
| Con código / sin código | **882 con código · 1.202 sin código** (58 % sin código) | Lo sin código es la mayoría: no se puede ignorar |
| Obra informada | Vacía en 1.151 de 2.084 | En "A CARGO" casi nunca hay obra (15 de 791) |
| Cantidad > 1 | 245 filas (máx. 63) | Hay consumibles y lotes mezclados con herramientas |
| Personas / obras | 60 personas · 69 "obras" | Las obras están escritas de varias formas (`CORTE EJESA`, `CORTE EJESA/MORENO`, `CORTE EJESA -MORENO`…) |
| Sin código más repetidos | pala, escalera, tenaza, balde, cinta métrica, mecha, arnés, amoladora, rotomartillo | Hay equipos caros sin código (amoladora, rotomartillo, sierra circular) |

Libro DEPOSITO (sistema actual):

- **Unidades Herramientas** (1.757 unidades con código): ya tiene `OBRA ACTUAL`, `REMITO ACTUAL`, `FECHA ENTREGA`. Solo 412 tienen remito actual y 66 obra actual.
- **Movimientos Herramientas** (396 líneas): tiene SALIDA/DEVOLUCION, responsable y obra, pero **no tiene columna de remito**. Ahí se pierde la trazabilidad.
- **Tenencias sin conteo** (932 registros): ya guarda lo sin código y consumibles con `remito`, `obra`, `estado` (A CARGO / DEVUELTO / CONSUMIDO) y `grupo`. Es la base correcta; hoy viene solo de la conciliación del Excel (acción `TENENCIA BASE EXCEL`) y no tiene flujo de carga diaria.

## 2. Brechas respecto de lo que pedís

| Necesidad | Hoy | Brecha |
|---|---|---|
| Remito en **todo** movimiento | Falta en Movimientos Herramientas; 28 % S/N en el Excel | Remito obligatorio, o S/N con motivo y pendiente de regularizar |
| Movimientos: devolución, consumido, servicio, a cargo | El script maneja salida/devolución de unidades con código | Faltan consumido, traslado entre personas, y todo lo anterior para lo **sin código** |
| Ver por persona y por obra | Solo por persona (LUGAR/PERSONA) | Falta la vista por obra y operar desde ahí |
| Con código y sin código | Dos circuitos separados | Un solo circuito; codificar después sin perder historia |
| Consumibles sin stock | Se pueden guardar en Tenencias, sin flujo | Registro de lo que se llevan → consumido en obra o devuelto (parcial) |

## 3. Modelo propuesto (una sola idea)

**Un movimiento = un remito con varias líneas.** El registro **solo se agrega** (nunca se edita ni se borra). Lo que cada persona u obra *tiene* no se guarda: se **calcula** sumando salidas y restando cierres.

```
SALIDA  (A CARGO / PARA OBRA / PARA SERVICIO)      → abre una línea de tenencia
   │   persona + obra/destino + remito + fecha + ítem + cantidad
   ▼
LÍNEA DE TENENCIA (visible por persona y por obra, con antigüedad)
   │
   ├─ DEVUELTO         total o parcial, con su remito
   ├─ CONSUMIDO EN OBRA  total o parcial (consumibles y descartables)
   ├─ TRASLADO         cierra en A y abre en B, mismo ítem
   ├─ A REPARACIÓN / BAJA
   └─ CODIFICAR        (solo sin código) pasa a tener código y conserva remito + fecha de origen
```

### Tres tipos de ítem, mismo flujo

| Tipo | Cómo se identifica | Cantidad | Stock |
|---|---|---|---|
| **Con código** | `AMO-003` (existe en Unidades Herramientas) | 1 | Cambia LUGAR/PERSONA de la unidad (como hoy) |
| **Sin código** | Descripción (`PALA CORAZON`) | N | No toca stock. Se puede codificar cuando se quiera, o nunca |
| **Consumible** | Descripción + unidad (`DISCO DE CORTE 115 MM`, UN) | N, parcial | **No descuenta stock** hasta que se cargue el artículo; después se vincula |

### Reglas de trazabilidad

1. **Remito obligatorio** en salida, devolución, consumo y traslado. Para consumo se propone por defecto el remito de la salida original (editable).
2. **S/N permitido solo con motivo** (remito en papel pendiente, entrega urgente, devolución sin remito, heredada, otro). Queda en rojo y en una lista de **pendientes de regularizar**; al cargar el número real se agrega un movimiento `REGULARIZA`, sin perder el original.
3. **Obra obligatoria** en PARA OBRA, PARA SERVICIO y CONSUMIDO; opcional en A CARGO. Usar lista de obras (autocompletado) para terminar con las 5 formas de escribir `CORTE EJESA`.
4. **Un código no puede salir dos veces**: si `AMO-001` figura a cargo de alguien, el sistema pide devolución o traslado primero.
5. **Cantidades parciales**: no se puede devolver ni consumir más de lo pendiente (4 de 10 discos devueltos, 6 quedan a cargo).
6. **Corrección = Anular + recargar.** Nada se borra; lo anulado queda tachado con motivo.
7. **Codificar** crea el código (sigla + próximo número, usando REF Herramientas), da de alta la unidad y deja la línea con el **remito y fecha de salida originales** y la marca "antes sin código".

### Vistas

- **Por persona**: qué tiene, con remito, obra y días afuera; botones Devolver / Consumido / Traspasar / Codificar; "Devolver varios".
- **Por obra**: quién tiene qué en cada obra, más lo consumido en esa obra; "Enviar a esta obra" y "Cerrar / devolver".
- **Consumibles**: totales en poder por artículo y por persona.
- **Sin código**: lista con botón Codificar.
- **Remitos**: buscar por número y ver cada línea con su estado (cerrado / pendiente X de Y) y los remitos que la cerraron.
- **Historial**: todos los movimientos, filtro, anular, exportar CSV compatible con la BASE DE DATOS.

## 4. Cómo encaja en lo que ya tenés (cambios mínimos cuando se decida implementar)

No hace falta rehacer nada. Se reutiliza lo existente:

| Pieza actual | Uso en el circuito | Cambio necesario |
|---|---|---|
| `Tenencias sin conteo` (log versionado con JSON) | Pasa a ser el **libro de movimientos** de lo sin código y consumibles | Agregar acciones: SALIDA, DEVOLUCION, CONSUMO, TRASLADO, CODIFICA, REGULARIZA, ANULA; campo `personaDest`, `lineaOrigen` |
| `Movimientos Herramientas` | Libro de lo codificado | **Agregar columna REMITO** (+ `S/N motivo`) |
| `Unidades Herramientas` | Estado actual de cada unidad | Ya tiene OBRA ACTUAL / REMITO ACTUAL / FECHA ENTREGA: llenarlas siempre al mover |
| `herr_procesarMovimiento` | Salida/devolución con código | Recibir `remito`, `obra`, validar obligatoriedad |
| `rpm_tenPost / rpm_tenLeer / rpm_tenValidar` | API de tenencias | Extender validación; calcular tenencias como en `analizar()` del demo |
| `REF Herramientas` | Siglas para codificar | Reutilizar |
| Foto de remito + OCR (Gemini) | Pre-cargar número y líneas | Opcional, conecta natural con "Nº de remito" |

Los cálculos (qué tiene cada persona/obra) conviene hacerlos **al leer** a partir del log, igual que `analizar()` en el demo; así nunca quedan desfasados.

## 5. Plan sugerido por etapas

1. **Remito en Movimientos Herramientas** + obligatoriedad con S/N con motivo (cierra el 28 % de huecos hacia adelante).
2. **Libro unificado** de salidas/cierres para sin código y consumibles sobre `Tenencias sin conteo` (consumido / devuelto parcial).
3. **Vistas por persona y por obra** en el panel.
4. **Codificación posterior** y **traslado**.
5. **Limpieza de datos**: normalizar obras y regularizar los S/N históricos (lista de pendientes).
6. **Vincular consumibles a stock** cuando se carguen los artículos (descuento retroactivo desde la fecha de alta).

## 6. Riesgos / decisiones a tomar

- Definir si la **devolución exige remito propio** o alcanza con el de salida (el demo exige uno, por defecto el de salida).
- **Lista oficial de obras** (hoy hay 69 nombres para menos obras reales).
- ¿Quién puede **anular**? (propuesta: solo encargado de depósito).
- Los **S/N históricos** (579) quedan como "heredados"; no conviene bloquear nada retroactivamente.
- Los consumibles sin stock cargado no se pueden controlar contra existencias: el registro es declarativo hasta vincularlos.

---

# Ampliación: relevamiento al personal, alertas y obras terminadas

> También probable en `demo-circuito-herramientas.html` (pestañas **Relevamientos**, **Obras terminadas** y **Relevamiento Excel**).

## 7. Qué muestra el relevamiento (Listado de equipos y herramientas 6-10-26)

| Dato | Resultado |
|---|---|
| Filas | 1.812 |
| Codificación | **HER-001 … HER-1324** (sigla genérica para herramientas manuales, numeración corrida) 1.334 filas · siglas específicas (AMO, TAL, ROT, APA, CAN…) · **KHA-001-01** para piezas de un kit |
| Sin codificar | 194 filas con "-" / "NO ESTÁ CODIFICADO" |
| Códigos que el sistema no tiene | 64 (altas del 21/11: HER-1276 a 1324, APA-007/008/009, AMO-019, CAR-003, etc.) |
| Lugar de la herramienta | ~960 depósito · ~537 a cargo de una persona · 81 taller · 25 que no son persona (obra, "prestado", "mantenimiento 28/10/26") · **209 vacíos** |
| Contra la hoja Unidades Herramientas | 1.395 coinciden · **160 con lugar distinto** · 9 con estado distinto (HER-066 a 071 NO APTO vs APTO; BAJA vs DADO DE BAJA) |
| Observaciones con movimientos escondidos | "Devolvió X durante el relevamiento", "Pasar de Pérez Darío a Castillo", "PARA SERVICIO" |
| REF. | Frecuencia de mantenimiento por sigla (30, 90, 120, 360 días) |

Cifras de lugares calculadas normalizando mayúsculas, tildes y nombres contra el catálogo de personal; son una estimación, no un cruce manual.

## 8. Cómo se integra al circuito

1. **Normalizar** el campo LUGAR / PERSONA: hoy mezcla persona, obra y estado en un solo texto. En el circuito se separan: persona, obra/destino y ubicación (depósito / taller).
2. **Alta de los 64 códigos** nuevos en Unidades Herramientas; la sigla **HER** queda como genérica y la próxima será **HER-1325** (el demo ya tiene 4 dígitos).
3. **Carga inicial como movimientos**: cada herramienta que el relevamiento ubica en una persona y el sistema no tenía igual se registra como `A CARGO` con remito S/N y motivo *CARGA INICIAL DESDE RELEVAMIENTO 06/10/26*. Las 1.395 que coinciden no se tocan.
4. **Conflictos** (160): lista para el encargado, a resolver con devolución, salida o traslado con su remito.
5. **Sin código** (194): quedan como ítems sin código hasta que se las codifique (botón *Codificar*).
6. **Reloj de 90 días**: la fecha del relevamiento (06/10/2026) es el primer relevamiento de cada persona con material; el próximo vence el **04/01/2027**.
7. Las observaciones que son movimientos (devolución durante el relevamiento, traspaso, para servicio) pasan a ser movimientos reales.

## 9. Relevamiento cada 90 días (alerta de a quién le toca)

- Cada persona con material a cargo tiene su **fecha de último relevamiento** y la **próxima = último + 90 días** (parámetro configurable).
- Estados: **Vencido** · **Nunca relevado** · **Por vencer** (aviso 15 días antes, configurable) · **Al día**.
- Pestaña **Relevamientos**: lista ordenada por urgencia con filtros y botón *Relevar ahora*.
- Al relevar, por cada línea se marca: **la tiene** · **no la encontró** · **la devolvió ahora** (genera la devolución con su remito, o S/N con motivo "devolución durante relevamiento").
- Se puede registrar **lo que aparece y no figuraba** (A CARGO con remito S/N, motivo "detectado en relevamiento"), y ofrece **codificar** lo que siga sin código.
- Lo **no encontrado** queda como alerta *a verificar* con dos salidas: apareció/devolvió o dar de baja.
- El relevamiento es un registro más del historial (no mueve material) y se puede anular.

## 10. Obras terminadas y seguimiento de devoluciones

- En **Por obra** se marca la obra como **terminada** (con fecha de fin); se puede **reabrir**.
- Pestaña **Obras terminadas**: para cada obra terminada, todo lo que sigue a cargo del personal, agrupado por persona, con el seguimiento de cada una.
- Ejemplo del demo: **JOSE DE LA IGLESIA** terminó hace 10 días; Pérez Darío y Tolaba Saúl todavía tienen 8 líneas.
- Por persona y obra: **Dar seguimiento** (avisado · se comprometió a devolver el día X · sin respuesta · pasa a otra obra · resuelto, con nota), **Devolver todo** (devolución con remito, ya con todas las líneas marcadas) y **Pasar a otra obra** (cambio de obra de la misma persona, conservando remito y fecha de origen).
- **Alertas**: compromiso vencido, sin respuesta, o sin contacto en 7 días (configurable) mientras queden líneas sin devolver.
- Todo aparece también en el **Resumen** como lista de alertas urgentes y avisos.

## 11. Extensión posible (no incluida en el demo)

- **Mantenimiento por frecuencia**: la hoja REF. del relevamiento ya trae frecuencias por sigla (mensual, trimestral, semestral, anual); usando la fecha de inicio de mantenimiento preventivo se pueden generar las mismas alertas "le toca revisión".
- Aviso por mail o WhatsApp al encargado cuando una obra se marca como terminada.

## 12. Qué cambia en el script cuando se implemente

| Pieza | Cambio |
|---|---|
| `Tenencias sin conteo` | Aceptar las acciones nuevas: `RELEVAMIENTO`, `OBRA_FIN`, `OBRA_REABRE`, `SEGUIMIENTO` (todas solo agregan filas) |
| Hoja de obras | Lista oficial de obras; el estado (activa / terminada) sale del último evento |
| Parámetros | Días entre relevamientos (90), aviso previo (15), días entre seguimientos (7) |
| Panel | Pestañas Relevamientos y Obras terminadas, más alertas en el resumen |
| REF Herramientas | Agregar la sigla HER (genérica), KHA (kit) y CON |
