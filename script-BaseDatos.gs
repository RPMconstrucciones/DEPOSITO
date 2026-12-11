/* =====================================================================
   BaseDatos.gs  ·  Circuito de herramientas (parte del script de la planilla)
   ---------------------------------------------------------------------
   HOJAS QUE USA (todas empiezan con "CIRC")
   CIRC Herramientas Stock        código y nombre de cada herramienta (del Listado de equipos + altas)
   CIRC Herramientas Movimientos  un renglón por cosa que pasó: base de datos, relevamiento y panel
   CIRC Stock sin código          herramientas sin código, consumibles y envases (temporal)
   CIRC Personal                  todo el personal
   CIRC Control relevamientos     historial de relevamientos y los plazos
   CIRC Referencia                qué significa cada sigla
   CIRC Stock simulado · CIRC Movimientos simulados   (solo si se prueba una entrega "del stock")

   Los Excel que se suben LLENAN estas hojas: no queda ninguna copia aparte.
   (Más abajo, donde dice "BASE DE DATOS" o "Listado de equipos", es la hoja DE TU EXCEL.)

   QUÉ NO HACE
   - No toca Stock, Movimientos, Firmas Salidas ni ninguna hoja de herramientas existente.

   CÓMO INSTALAR: ver INSTRUCCIONES-base-de-datos.md
   ===================================================================== */

const CIRC_VERSION = 5;                        // el panel exige 5
const BASE_FMT_FECHA = 'dd/MM/yyyy';
const BASE_MIN_PORCENTAJE = 0.7;               // si el archivo nuevo trae menos del 70% de las filas actuales, pide confirmación
const BASE_COLS = [
  'FECHA', 'CODIGO', 'HERRAMIENTA / EQUIPO', 'DETALLE', 'CONDICION', 'CANTIDAD', 'RESPONSABLE', 'OBRA',
  'MOVIMIENTO', 'N° REMITO', 'PRECIO UNITARIO', 'TOTAL $', 'OBSERVACIONES', 'FECHA 2',
  'VERIFICACION EN SITIO', 'ESTADO', 'OBSERVACIONES 2', 'TIPO', 'VERIFICADO', 'FILA EXCEL'
];
const BASE_COLS_FECHA = [0, 12, 13];           // FECHA, OBSERVACIONES (si es una fecha) y FECHA 2
const BASE_COL_MOV = 8, BASE_COL_FECHA = 0, BASE_COL_FILA = 19;

// Hojas que ya no sirven (información vieja o copias). base_borrarHojasViejas() las saca.
const BASE_HOJAS_VIEJAS = [
  'Unidades Herramientas Prueba',
  'Respaldo resp 20261202 115709-0',
  'Movimientos Herramientas',               // nombre viejo; la vigente es "Movimientos Herramientas Nuevos"
  'Revisión Import Herramientas'
];
// Nunca se borran, aunque alguien las agregue a la lista de arriba.
const BASE_HOJAS_PROTEGIDAS = [
  'Stock', 'Movimientos', 'Firmas Salidas',
  'Unidades Herramientas', 'Movimientos Herramientas Nuevos', 'Tenencias sin conteo', 'Stock Herramientas',
  'REF Herramientas', 'Catalogo Siglas Herramientas', 'Catalogo Personal Herramientas',
  'Registro Equipo y Herramientas', 'Listado de Equipos y herramient',
  'CIRC Herramientas Stock', 'CIRC Herramientas Movimientos', 'CIRC Stock sin código', 'CIRC Personal',
  'CIRC Control relevamientos', 'CIRC Referencia', 'CIRC Stock simulado', 'CIRC Movimientos simulados'
];

/* ---------------------------- utilidades ---------------------------- */
function base_norm_(s) {
  return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[º°]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
}
function base_abrirSS_() { return SpreadsheetApp.openById('1PWCKGAQgZfBEWPwqWppsbylLdJLxJe3I6XWrEAhBwQk'); }
function base_resp_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function base_esISO_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
function base_fechaValida_(iso) {
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return false;
  const y = +m[1], mo = +m[2], d = +m[3], f = new Date(Date.UTC(y, mo - 1, d));
  return f.getUTCFullYear() === y && f.getUTCMonth() === mo - 1 && f.getUTCDate() === d;
}
function base_aFecha_(iso, tz) { return Utilities.parseDate(iso, tz, 'yyyy-MM-dd'); }
function base_deFecha_(v, tz) { return Utilities.formatDate(v, tz, 'yyyy-MM-dd'); }

/* Normaliza una fila que llega del panel. Las fechas llegan como 'aaaa-mm-dd'. */
function base_fila_(f, tz, avisos) {
  const out = [];
  for (let c = 0; c < BASE_COLS.length; c++) {
    let v = f[c];
    if (v === undefined || v === null) v = '';
    if (typeof v === 'string') v = v.trim();
    if (BASE_COLS_FECHA.indexOf(c) >= 0 && base_esISO_(v)) {
      if (base_fechaValida_(v)) v = base_aFecha_(v, tz);
      else avisos.push('Fila ' + f[BASE_COL_FILA] + ': fecha inexistente "' + v + '" (se dejó como texto).');
    }
    out.push(v);
  }
  return out;
}
function base_claveFila_(fila, tz) {   // identidad de una fila para comparar versiones (sin el número de fila del Excel)
  return fila.slice(0, BASE_COL_FILA).map(function (v) {
    return v instanceof Date ? base_deFecha_(v, tz) : String(v).trim();
  }).join('|');
}
function base_huella_(filas) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(filas));
  return bytes.map(function (b) { return ('0' + (b < 0 ? b + 256 : b).toString(16)).slice(-2); }).join('');
}

/* ---------------------------- lectura de lo cargado desde la BASE DE DATOS ---------------------------- */
/* sinCorregir = true devuelve lo que decía el Excel (para comparar con una carga nueva). */
function base_leerHoja_(ss, sinCorregir) {
  const lista = mov_leerOrigen_(ss, ORIG_BASE, sinCorregir);
  lista.sort(function (a, b) { return Number(a.datos[BASE_COL_FILA]) - Number(b.datos[BASE_COL_FILA]); });
  return { cab: BASE_COLS, filas: lista.map(function (x) { return x.datos; }), ids: lista.map(function (x) { return x.id; }) };
}
function base_meta_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('BASE_META') || 'null'); } catch (e) { return null; }
}

/* =====================================================================
   GET  action=herr-base   → devuelve la base para el panel
   ===================================================================== */
function base_doGet(params) {
  if (params && params.action === 'herr-relev') return relev_doGet(params);
  if (params && params.action === 'herr-circuito') return circ_doGet(params);
  try {
    const ss = base_abrirSS_();
    const b = base_leerHoja_(ss);
    // "soporta" le avisa al panel que este script ya tiene instalada la carga (un script viejo nunca lo manda)
    return base_resp_({ ok: true, soporta: true, v: CIRC_VERSION, meta: b.filas.length ? base_meta_() : null, cab: b.cab, filas: b.filas, ids: b.ids, corregidas: mov_corregidas_(ss, ORIG_BASE) });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* Un solo punto de entrada para todo lo que escribe el panel. */
function base_despachar_(data, ss) {
  if (data && data.accion === 'relev-subir') return relev_subir(data, ss);
  if (data && data.accion === 'circ-guardar') return circ_guardar(data, ss);
  if (data && data.accion === 'circ-catalogo') return circ_catalogo(data, ss);
  if (data && data.accion === 'circ-resumen') return circ_resumen(data, ss);
  if (data && data.accion === 'circ-corregir') return circ_corregir(data, ss);
  if (data && data.accion === 'circ-reiniciar') return circ_reiniciar(data, ss);
  if (data && /^circ-/.test(data.accion || '')) return base_resp_({ ok: false, error: 'Acción desconocida: ' + data.accion });
  return base_subir(data, ss);
}

/* =====================================================================
   POST accion='base-subir'
     fase 'REVISAR' → valida y compara con lo que hay (NO escribe)
     fase 'APLICAR' → reemplaza la hoja BASE DE DATOS
   ===================================================================== */
function base_subir(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    const tz = ss.getSpreadsheetTimeZone();
    if (!Array.isArray(data.filas) || !data.filas.length) throw new Error('El archivo no trae filas.');
    if (data.filas.length > 20000) throw new Error('El archivo supera las 20.000 filas.');
    const cab = (data.cab || []).map(base_norm_), esperado = BASE_COLS.map(base_norm_);
    if (cab.length !== esperado.length || esperado.some(function (n, i) { return n !== cab[i]; })) {
      throw new Error('Las columnas del archivo no coinciden con las esperadas. Subí el Excel desde la pantalla Herramientas → Base de datos.');
    }

    const avisos = [];
    const nuevas = [];
    data.filas.forEach(function (f) {
      const fila = base_fila_(f, tz, avisos);
      const vacia = fila.slice(0, BASE_COL_FILA).every(function (v) { return String(v).trim() === ''; });
      if (!vacia) nuevas.push(fila);
    });
    if (!nuevas.length) throw new Error('No hay filas con datos.');

    // resumen
    let sinMov = 0, sinFecha = 0, desde = '', hasta = '';
    const porMov = {};
    const hoy = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
    nuevas.forEach(function (f) {
      const mov = base_norm_(f[BASE_COL_MOV]);
      if (!mov) sinMov++; else porMov[mov] = (porMov[mov] || 0) + 1;
      const fe = f[BASE_COL_FECHA];
      if (fe instanceof Date) {
        const iso = base_deFecha_(fe, tz);
        if (!desde || iso < desde) desde = iso;
        if (!hasta || iso > hasta) hasta = iso;
        if (iso > hoy) avisos.push('Fila ' + f[BASE_COL_FILA] + ': fecha futura ' + iso + '.');
      } else sinFecha++;
    });
    if (sinMov) avisos.push(sinMov + ' fila(s) sin MOVIMIENTO (se guardan igual, el panel las ignora).');
    if (sinFecha) avisos.push(sinFecha + ' fila(s) sin FECHA válida.');

    // comparación con la versión actual
    const actual = base_leerHoja_(ss, true).filas.map(function (f) { return base_claveFila_(base_fila_(f, tz, []), tz); });
    const cuenta = {};
    actual.forEach(function (k) { cuenta[k] = (cuenta[k] || 0) + 1; });
    let iguales = 0, agregadas = 0;
    nuevas.forEach(function (f) {
      const k = base_claveFila_(f, tz);
      if (cuenta[k] > 0) { cuenta[k]--; iguales++; } else agregadas++;
    });
    const quitadas = actual.length - iguales;
    const huella = base_huella_(data.filas);

    const resumen = {
      filas: nuevas.length, desde: desde, hasta: hasta, porMovimiento: porMov,
      actuales: actual.length, iguales: iguales, agregadas: agregadas, quitadas: quitadas,
      avisos: avisos.slice(0, 40), totalAvisos: avisos.length, huella: huella
    };

    // protección contra un archivo recortado por error
    const recortado = actual.length > 50 && nuevas.length < actual.length * BASE_MIN_PORCENTAJE;
    if (data.fase !== 'APLICAR') return base_resp_(Object.assign({ ok: true, requiereConfirmar: recortado }, resumen));

    if (data.huella !== huella) throw new Error('Los datos cambiaron desde la revisión. Volvé a revisar el archivo.');
    if (recortado && !data.forzar) {
      return base_resp_(Object.assign({ ok: false, requiereConfirmar: true, error: 'El archivo trae ' + nuevas.length + ' filas y la base actual tiene ' + actual.length + '. Si es correcto, confirmá el reemplazo.' }, resumen));
    }

    const perdidas = base_escribir_(ss, nuevas, tz);
    if (perdidas) { resumen.avisos = [perdidas + ' corrección(es) ya no encontraron su renglón (cambió en el Excel): revisalas.'].concat(resumen.avisos); }
    const meta = {
      archivo: String(data.archivo || ''), subido: new Date().toISOString(), usuario: String(data.tenencia_autor || ''),
      filas: nuevas.length, desde: desde, hasta: hasta, huella: huella
    };
    PropertiesService.getScriptProperties().setProperty('BASE_META', JSON.stringify(meta));
    return base_resp_(Object.assign({ ok: true, aplicado: true, meta: meta }, resumen));
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* Reemplaza SOLO los renglones que vinieron de la BASE DE DATOS. Lo del panel y el relevamiento queda.
   Las correcciones de gerencia se vuelven a aplicar en los renglones que no cambiaron en el Excel. */
function base_escribir_(ss, filas, tz) {
  const actuales = mov_filas_(ss), corr = {};
  actuales.forEach(function (r) {
    if (r[M_ORIGEN] !== ORIG_BASE || !r[M_CJSON]) return;
    const d = mov_json_(r[M_DATOS]);
    if (d) corr[base_claveFila_(base_fila_(d, tz, []), tz)] = { txt: r[M_CORR], json: r[M_CJSON] };
  });
  const veces = {};
  const nuevas = filas.map(function (f) {
    const clave = base_claveFila_(f, tz), h = base_huella_([clave]);
    veces[h] = (veces[h] || 0) + 1;
    const datos = f.map(function (v) { return v instanceof Date ? base_deFecha_(v, tz) : v; });
    const nota = f[12] instanceof Date ? 'CERRADO EL ' + base_deFecha_(f[12], tz).split('-').reverse().join('/') : f[12];
    const fila = mov_fila_({
      fecha: f[0] instanceof Date ? f[0] : '', codigo: f[1], nombre: [f[2], f[3]].filter(function (x) { return String(x).trim() !== ''; }).join(' '),
      mov: f[8], persona: f[6], obra: f[7], cantidad: f[5], remito: f[9], estado: f[15],
      obs: [nota, f[16]].filter(function (x) { return String(x).trim() !== ''; }).join(' · '),
      origen: ORIG_BASE, por: 'EXCEL', id: 'B-' + h + '-' + veces[h], datos: JSON.stringify(datos)
    });
    if (corr[clave]) { mov_ponerCorreccion_(fila, corr[clave].txt, corr[clave].json); delete corr[clave]; }
    return fila;
  });
  mov_reescribir_(ss, mov_orden_(actuales.filter(function (r) { return r[M_ORIGEN] !== ORIG_BASE; }).concat(nuevas)));
  return Object.keys(corr).length;                // correcciones que ya no encontraron su renglón
}

/* =====================================================================
   LIMPIEZA DE HOJAS VIEJAS  (la ejecutás vos desde el editor)
   1) base_verHojasViejas()    → solo muestra qué se borraría. No cambia nada.
   2) base_borrarHojasViejas() → hace una COPIA de toda la planilla en tu Drive,
                                 pide confirmación y recién ahí borra.
   ===================================================================== */
function base_hojasViejasExistentes_(ss) {
  const prot = BASE_HOJAS_PROTEGIDAS.map(base_norm_);
  const out = [];
  BASE_HOJAS_VIEJAS.forEach(function (nombre) {
    const n = base_norm_(nombre);
    if (prot.indexOf(n) >= 0) return;                     // seguridad: jamás una protegida
    ss.getSheets().forEach(function (h) { if (base_norm_(h.getName()) === n) out.push(h); });
  });
  return out;
}
function base_verHojasViejas() {
  const ss = base_abrirSS_(), hs = base_hojasViejasExistentes_(ss);
  if (!hs.length) { Logger.log('No hay hojas viejas para sacar.'); return []; }
  const t = hs.map(function (h) { return '• ' + h.getName() + ' (' + Math.max(0, h.getLastRow() - 1) + ' filas)'; }).join('\n');
  Logger.log('Se sacarían estas hojas:\n' + t + '\n\nNo se borró nada. Para borrarlas ejecutá base_borrarHojasViejas().');
  return hs.map(function (h) { return h.getName(); });
}
function base_borrarHojasViejas() {
  const ss = base_abrirSS_(), hs = base_hojasViejasExistentes_(ss);
  if (!hs.length) { Logger.log('No hay hojas viejas para sacar.'); return; }
  const lista = hs.map(function (h) { return '• ' + h.getName() + ' (' + Math.max(0, h.getLastRow() - 1) + ' filas)'; }).join('\n');
  let ui = null;
  try { ui = SpreadsheetApp.getUi(); } catch (e) { }
  if (!ui) throw new Error('Ejecutá esta función desde el editor de Apps Script de la planilla (necesita mostrar el cuadro de confirmación).');
  const r = ui.alert('Sacar hojas viejas',
    'Primero se hace una COPIA de toda la planilla en tu Drive. Después se borran:\n\n' + lista +
    '\n\nStock, Movimientos y Firmas Salidas NO se tocan. ¿Seguir?', ui.ButtonSet.YES_NO);
  if (r !== ui.Button.YES) { Logger.log('Cancelado. No se borró nada.'); return; }
  const copia = DriveApp.getFileById(ss.getId()).makeCopy('COPIA antes de limpiar hojas viejas · ' + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'dd-MM-yyyy HH-mm'));
  Logger.log('Copia de seguridad: ' + copia.getUrl());
  hs.forEach(function (h) { const n = h.getName(); ss.deleteSheet(h); Logger.log('Borrada: ' + n); });
  ui.alert('Listo', 'Se sacaron ' + hs.length + ' hoja(s).\nCopia de seguridad:\n' + copia.getUrl(), ui.ButtonSet.OK);
}

/* =====================================================================
   RELEVAMIENTO  ·  Excel "Listado de equipos y herramientas"
   ---------------------------------------------------------------------
   Es el relevamiento que se fue haciendo. Cada carga REEMPLAZA sus renglones en
   "CIRC Herramientas Movimientos" y rehace "CIRC Herramientas Stock". No queda copia aparte.
   GET  action=herr-relev     → devuelve el relevamiento al panel
   POST accion='relev-subir'  → fase REVISAR (no escribe) / fase APLICAR (reemplaza la hoja)
   ===================================================================== */
const REL_COLS = [
  'FECHA DE ALTA', 'SIGLA', 'NUM.', 'CODIGO', 'DETALLE', 'CARACTERISTICAS', 'MARCA', 'MODELO', 'N° SERIE',
  'NUEVO / USADO', 'CODIGO ANTERIOR', 'CRÍTICO?', 'ESTADO', 'FECHA DE INICIO DE MTO PREV.', 'LUGAR / PERSONA', 'OBSERVACIONES'
];
const REL_COLS_FECHA = [0, 13];
const REL_COL_CODIGO = 3, REL_COL_ESTADO = 12, REL_COL_LUGAR = 14, REL_COL_FILA = 16;   // la fila 17 (índice 16) es el nº de fila del Excel
const REL_FILA_CAB = 4;                                                                  // encabezados en la fila 4, datos desde la 5
const REL_TITULO = 'DATOS DE EQUIPOS Y HERRAMIENTAS';

function rel_meta_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('REL_META') || 'null'); } catch (e) { return null; }
}
function rel_codigoValido_(c) { c = String(c == null ? '' : c).trim(); return c !== '' && c !== '-' && c !== '—'; }

/* Cada fila = las 16 columnas del Excel (fechas aaaa-mm-dd) + nº de fila. */
function rel_leerHoja_(ss, sinCorregir) {
  const lista = mov_leerOrigen_(ss, ORIG_REL, sinCorregir);
  lista.sort(function (a, b) { return Number(a.datos[REL_COL_FILA]) - Number(b.datos[REL_COL_FILA]); });
  return { cab: REL_COLS, filas: lista.map(function (x) { return x.datos; }), ids: lista.map(function (x) { return x.id; }) };
}

function relev_doGet(params) {
  try {
    const ss = base_abrirSS_(), r = rel_leerHoja_(ss);
    return base_resp_({ ok: true, soporta: true, v: CIRC_VERSION, meta: r.filas.length ? rel_meta_() : null, cab: r.cab, filas: r.filas, ids: r.ids, corregidas: mov_corregidas_(ss, ORIG_REL) });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* Normaliza una fila que llega del panel (fechas aaaa-mm-dd → fecha real). */
function rel_fila_(f, tz, avisos) {
  const out = [];
  for (let c = 0; c < REL_COLS.length; c++) {
    let v = f[c];
    if (v === undefined || v === null) v = '';
    v = String(v).trim();
    if (REL_COLS_FECHA.indexOf(c) >= 0 && base_esISO_(v)) {
      if (base_fechaValida_(v)) v = base_aFecha_(v, tz);
      else avisos.push('Fila ' + f[REL_COL_FILA] + ': fecha inexistente "' + v + '" (se dejó como texto).');
    }
    out.push(v);
  }
  return out;
}
function rel_texto_(v, tz) { return v instanceof Date ? base_deFecha_(v, tz) : String(v == null ? '' : v).trim(); }
function rel_claveFila_(fila, tz) { return fila.map(function (v) { return rel_texto_(v, tz); }).join('|'); }

function relev_subir(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    const tz = ss.getSpreadsheetTimeZone();
    if (!Array.isArray(data.filas) || !data.filas.length) throw new Error('El archivo no trae filas.');
    if (data.filas.length > 20000) throw new Error('El archivo supera las 20.000 filas.');
    const cab = (data.cab || []).map(base_norm_), esperado = REL_COLS.map(base_norm_);
    if (cab.length !== esperado.length || esperado.some(function (n, i) { return n !== cab[i]; })) {
      throw new Error('Las columnas del archivo no coinciden con las esperadas. Subí el Excel desde Herramientas → Subir relevamiento.');
    }
    let fechaRelev = String(data.fechaRelev || '').trim();
    if (fechaRelev && !(base_esISO_(fechaRelev) && base_fechaValida_(fechaRelev))) throw new Error('La fecha del relevamiento no es válida.');

    const avisos = [];
    const nuevas = [];
    data.filas.forEach(function (f) {
      const fila = rel_fila_(f, tz, avisos);
      // filas vacías: el Excel arrastra el "-" de la fórmula del CODIGO; sin ningún otro dato no son una herramienta
      const hayDatos = fila.some(function (v, c) { return c !== REL_COL_CODIGO && String(v).trim() !== ''; });
      if (hayDatos) nuevas.push(fila);
    });
    if (!nuevas.length) throw new Error('No hay filas con datos.');

    // resumen del archivo
    let conCodigo = 0, sinCodigo = 0;
    const porEstado = {}, vistos = {}, repetidos = [], personas = {}, nuevosPorCodigo = {};
    nuevas.forEach(function (f, i) {
      const cod = String(f[REL_COL_CODIGO]).toUpperCase();
      if (rel_codigoValido_(cod)) {
        conCodigo++;
        if (vistos[cod]) { if (repetidos.length < 15) repetidos.push(cod); } else { vistos[cod] = 1; nuevosPorCodigo[cod] = f; }
      } else sinCodigo++;
      const est = base_norm_(f[REL_COL_ESTADO]) || '(SIN ESTADO)';
      porEstado[est] = (porEstado[est] || 0) + 1;
      const m = base_norm_(f[REL_COL_LUGAR]).match(/^A CARGO(?: DE)?\s+(.+)$/);
      if (m) personas[m[1]] = 1;
    });
    if (sinCodigo) avisos.push(sinCodigo + ' fila(s) sin código (o con guión): se guardan igual, el script de importación las avisa.');
    if (repetidos.length) avisos.push('Códigos repetidos en el archivo: ' + repetidos.join(', ') + (repetidos.length >= 15 ? '…' : '') + '. Revisalos en el Excel.');

    // comparación con la hoja vigente (por código)
    const actualFilas = rel_leerHoja_(ss, true).filas;
    const actualPorCodigo = {};
    actualFilas.forEach(function (f) { const c = String(f[REL_COL_CODIGO]).toUpperCase(); if (rel_codigoValido_(c) && !actualPorCodigo[c]) actualPorCodigo[c] = f; });
    let codNuevos = 0, codQuitados = 0, cambioLugar = 0, cambioEstado = 0, sinCambios = 0;
    Object.keys(nuevosPorCodigo).forEach(function (c) {
      const a = actualPorCodigo[c], n = nuevosPorCodigo[c];
      if (!a) { codNuevos++; return; }
      const lugA = base_norm_(a[REL_COL_LUGAR]), lugN = base_norm_(n[REL_COL_LUGAR]);
      const estA = base_norm_(a[REL_COL_ESTADO]), estN = base_norm_(n[REL_COL_ESTADO]);
      if (lugA !== lugN) cambioLugar++;
      if (estA !== estN) cambioEstado++;
      if (lugA === lugN && estA === estN) sinCambios++;
    });
    Object.keys(actualPorCodigo).forEach(function (c) { if (!nuevosPorCodigo[c]) codQuitados++; });
    const huella = base_huella_(data.filas.concat([[fechaRelev]]));

    const resumen = {
      filas: nuevas.length, conCodigo: conCodigo, sinCodigo: sinCodigo, personas: Object.keys(personas).length, porEstado: porEstado,
      actuales: actualFilas.length, codigosNuevos: codNuevos, codigosQuitados: codQuitados, cambioLugar: cambioLugar, cambioEstado: cambioEstado, sinCambios: sinCambios,
      avisos: avisos.slice(0, 40), totalAvisos: avisos.length, huella: huella
    };
    const recortado = actualFilas.length > 50 && nuevas.length < actualFilas.length * BASE_MIN_PORCENTAJE;
    if (data.fase !== 'APLICAR') return base_resp_(Object.assign({ ok: true, requiereConfirmar: recortado }, resumen));

    if (data.huella !== huella) throw new Error('Los datos cambiaron desde la revisión. Volvé a revisar el archivo.');
    if (recortado && !data.forzar) {
      return base_resp_(Object.assign({ ok: false, requiereConfirmar: true, error: 'El archivo trae ' + nuevas.length + ' filas y la hoja actual tiene ' + actualFilas.length + '. Si es correcto, confirmá el reemplazo.' }, resumen));
    }

    relev_escribir_(ss, nuevas, tz, fechaRelev);
    const meta = {
      archivo: String(data.archivo || ''), subido: new Date().toISOString(), usuario: String(data.tenencia_autor || ''),
      filas: nuevas.length, conCodigo: conCodigo, fechaRelev: fechaRelev, huella: huella
    };
    PropertiesService.getScriptProperties().setProperty('REL_META', JSON.stringify(meta));
    return base_resp_(Object.assign({ ok: true, aplicado: true, meta: meta }, resumen));
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* El relevamiento queda como renglones de "Movimientos" (con persona o lugar) y arma "Herramientas Stock". */
function relev_escribir_(ss, filas, tz, fechaRelev) {
  const actuales = mov_filas_(ss), corr = {};
  actuales.forEach(function (r) {
    if (r[M_ORIGEN] !== ORIG_REL || !r[M_CJSON]) return;
    const d = mov_json_(r[M_DATOS]);
    if (d) corr[rel_claveFila_(d.slice(0, REL_COLS.length), tz)] = { txt: r[M_CORR], json: r[M_CJSON] };
  });
  const fecha = fechaRelev ? base_aFecha_(fechaRelev, tz) : '';
  const nuevas = filas.map(function (f, i) {
    const datos = f.map(function (v) { return v instanceof Date ? base_deFecha_(v, tz) : v; });
    const clave = rel_claveFila_(datos, tz);
    const m = String(f[REL_COL_LUGAR]).trim().match(/^a cargo(?: de)?\s+(.+)$/i);
    const fila = mov_fila_({
      fecha: fecha, codigo: rel_codigoValido_(f[REL_COL_CODIGO]) ? f[REL_COL_CODIGO] : '', nombre: [f[4], f[5]].filter(Boolean).join(' '),
      mov: 'RELEVAMIENTO', persona: m ? m[1].toUpperCase() : '', lugar: m ? '' : f[REL_COL_LUGAR], cantidad: 1,
      estado: f[REL_COL_ESTADO], obs: f[15], origen: ORIG_REL, por: 'EXCEL', id: 'R-' + (i + 5), datos: JSON.stringify(datos.concat([i + 5]))
    });
    if (corr[clave]) mov_ponerCorreccion_(fila, corr[clave].txt, corr[clave].json);
    return fila;
  });
  mov_reescribir_(ss, mov_orden_(actuales.filter(function (r) { return r[M_ORIGEN] !== ORIG_REL; }).concat(nuevas)));
  hst_deListado_(ss);
}

/* =====================================================================
   HOJA DE MOVIMIENTOS  ·  "CIRC Herramientas Movimientos"
   Un renglón por cosa que pasó. La llenan la BASE DE DATOS, el relevamiento y el panel.
   Las columnas de la izquierda son para leer. Las tres últimas están ocultas y las usa el panel.
   No se edita a mano: para corregir una herramienta está "Corregir" en el panel (solo gerencia).
   ===================================================================== */
const MOV_HOJA = 'CIRC Herramientas Movimientos';
const MOV_CAB = ['FECHA', 'CODIGO', 'HERRAMIENTA', 'MOVIMIENTO', 'PERSONA', 'PERSONA DESTINO', 'OBRA', 'LUGAR', 'CANTIDAD', 'REMITO',
  'ESTADO', 'OBSERVACIONES', 'LA TIENE AHORA', 'VIENE DE', 'CARGADO POR', 'CORRECCION', 'ID', 'DATOS (no editar)', 'CORREGIDO (no editar)'];
const M_COD = 1, M_NOM = 2, M_PERSONA = 4, M_CANT = 8, M_AHORA = 12, M_ORIGEN = 13, M_CORR = 15, M_ID = 16, M_DATOS = 17, M_CJSON = 18;
const ORIG_BASE = 'BASE DE DATOS', ORIG_REL = 'RELEVAMIENTO', ORIG_PANEL = 'PANEL';
const GERENCIA_EMAIL = 'gerencia@rpm.local';
const MOV_NOMBRE = {
  A_CARGO: 'A CARGO', PARA_OBRA: 'PARA OBRA', PARA_SERVICIO: 'PARA SERVICIO', DEVUELTO: 'DEVUELTO', CONSUMIDO: 'CONSUMIDO',
  TRASLADO: 'TRASPASO', REPARACION: 'A REPARACIÓN', BAJA: 'BAJA', CODIFICA: 'SE LE PUSO CÓDIGO', RECLASIFICA: 'CAMBIO DE TIPO',
  REGULARIZA: 'REMITO REGULARIZADO', ANULA: 'ANULADO', RELEVAMIENTO: 'RELEVAMIENTO', OBRA_FIN: 'OBRA TERMINADA',
  OBRA_REABRE: 'OBRA REABIERTA', SEGUIMIENTO: 'SEGUIMIENTO', NO_LLEVA_CODIGO: 'NO LLEVA CÓDIGO', CAMBIO_NOMBRE: 'CAMBIO DE NOMBRE'
};

function circ_txt_(v, max) { return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, max || 500); }
function mov_json_(t) { try { return t ? JSON.parse(String(t)) : null; } catch (e) { return null; } }
function mov_filas_(ss) {
  const h = ss.getSheetByName(MOV_HOJA);
  return h && h.getLastRow() >= 2 ? h.getRange(2, 1, h.getLastRow() - 1, MOV_CAB.length).getValues() : [];
}
function mov_fila_(o) {
  const t = function (v) { return circ_seguro_(v, 500); };
  const cant = o.cantidad === undefined || o.cantidad === null ? '' : (typeof o.cantidad === 'number' ? o.cantidad : t(o.cantidad));
  return [o.fecha || '', t(o.codigo), t(o.nombre), t(o.mov), t(o.persona), t(o.destino), t(o.obra), t(o.lugar), cant, t(o.remito),
    t(o.estado), t(o.obs), '', o.origen, t(o.por), '', o.id, o.datos || '', ''];
}
function mov_ponerCorreccion_(fila, texto, json) {
  const c = mov_json_(json);
  if (!c) return;
  fila[M_COD] = c.codigo; fila[M_NOM] = c.nombre; fila[M_CORR] = texto; fila[M_CJSON] = json;
}
/* lo que cambia una corrección en el dato que usa el panel */
function mov_aplicarCorr_(origen, datos, c) {
  if (!c) return datos;
  const f = datos.slice();
  if (origen === ORIG_BASE) { f[1] = c.codigo; f[2] = c.nombre; f[3] = ''; }
  if (origen === ORIG_REL) { f[REL_COL_CODIGO] = c.codigo; f[4] = c.nombre; f[5] = ''; }
  return f;
}
/* { ID de renglón: texto de la corrección } */
function mov_corregidas_(ss, origen) {
  const out = {};
  mov_filas_(ss).forEach(function (r) { if (r[M_ORIGEN] === origen && r[M_CORR]) out[String(r[M_ID])] = String(r[M_CORR]); });
  return out;
}
function mov_leerOrigen_(ss, origen, sinCorregir) {
  const out = [];
  mov_filas_(ss).forEach(function (r) {
    if (r[M_ORIGEN] !== origen) return;
    const d = mov_json_(r[M_DATOS]);
    if (!Array.isArray(d)) return;
    out.push({ id: String(r[M_ID]), datos: mov_aplicarCorr_(origen, d, sinCorregir ? null : mov_json_(r[M_CJSON])) });
  });
  return out;
}
/* por fecha (sin fecha primero); a igual fecha se respeta el orden en que venían */
function mov_orden_(filas) {
  return filas.map(function (f, i) { return [f, i, f[0] instanceof Date ? f[0].getTime() : 0]; })
    .sort(function (a, b) { return (a[2] - b[2]) || (a[1] - b[1]); })
    .map(function (p) { return p[0]; });
}
function mov_formato_(h, total) {
  const nc = MOV_CAB.length;
  if (h.getMaxColumns() < nc) h.insertColumnsAfter(h.getMaxColumns(), nc - h.getMaxColumns());
  if (h.getMaxRows() < total + 200) h.insertRowsAfter(h.getMaxRows(), total + 200 - h.getMaxRows());
  // primero el formato (texto) y después los valores: así los códigos y remitos no se convierten en números
  // (la columna CANTIDAD se deja como número)
  h.getRange(2, 1, h.getMaxRows() - 1, M_CANT).setNumberFormat('@');
  h.getRange(2, M_CANT + 2, h.getMaxRows() - 1, nc - M_CANT - 1).setNumberFormat('@');
  h.getRange(2, 1, h.getMaxRows() - 1, 1).setNumberFormat(BASE_FMT_FECHA).setHorizontalAlignment('left');
  h.getRange(1, 1, 1, nc).setValues([MOV_CAB]).setFontWeight('bold').setBackground('#1a1a2e').setFontColor('#ffffff');
  h.setFrozenRows(1);
  try {
    h.setTabColor('#2563eb');
    [90, 100, 320, 130, 190, 150, 170, 150, 80, 90, 90, 220, 110, 120, 150, 260, 120, 120, 120].forEach(function (w, i) { h.setColumnWidth(i + 1, w); });
    h.hideColumns(M_ID + 1, 3);
    h.protect().setWarningOnly(true).setDescription('La escribe el panel: no editar a mano.');
  } catch (e) { /* el formato es cosmético */ }
}
/* Escribe en una hoja temporal y recién al final la intercambia: nunca queda a medias. */
function mov_reescribir_(ss, filas) {
  const TMP = MOV_HOJA + ' (nueva)';
  let tmp = ss.getSheetByName(TMP);
  if (tmp) ss.deleteSheet(tmp);
  tmp = ss.insertSheet(TMP);
  try {
    mov_formato_(tmp, filas.length);
    if (filas.length) tmp.getRange(2, 1, filas.length, MOV_CAB.length).setValues(filas);
    SpreadsheetApp.flush();
  } catch (e) {
    ss.deleteSheet(tmp);       // la hoja vigente queda intacta
    throw e;
  }
  const vieja = ss.getSheetByName(MOV_HOJA);
  if (vieja) ss.deleteSheet(vieja);
  tmp.setName(MOV_HOJA);
  try { tmp.getRange(1, 1, filas.length + 1, MOV_CAB.length).createFilter(); } catch (e) { }
  SpreadsheetApp.flush();
}

/* =====================================================================
   HERRAMIENTAS STOCK  ·  "CIRC Herramientas Stock"
   Solo qué herramientas existen: las del Listado de equipos y las dadas de alta en el panel.
   No se cruza con la base de datos.
   ===================================================================== */
const HST_HOJA = 'CIRC Herramientas Stock';
const HST_CAB = ['CODIGO', 'HERRAMIENTA', 'MARCA / MODELO / SERIE', 'ORIGEN', 'AGREGADO'];
const HST_LISTADO = 'LISTADO', HST_ALTA = 'ALTA DEL PANEL';

function hst_codigo_(c) { return base_norm_(c).replace(/\s+/g, ''); }
function hst_filas_(ss) {
  return circ_filas_(ss.getSheetByName(HST_HOJA), HST_CAB.length).filter(function (r) { return String(r[0]).trim() !== ''; });
}
function hst_escribir_(ss, filas) {
  const h = circ_hojaSimple_(ss, HST_HOJA, HST_CAB, true), antes = h.getLastRow(), total = filas.length + 1;
  if (h.getMaxRows() < total) h.insertRowsAfter(h.getMaxRows(), total - h.getMaxRows());
  h.getRange(2, 1, h.getMaxRows() - 1, 4).setNumberFormat('@');
  h.getRange(2, 5, h.getMaxRows() - 1, 1).setNumberFormat(BASE_FMT_FECHA).setHorizontalAlignment('left');
  if (filas.length) h.getRange(2, 1, filas.length, HST_CAB.length).setValues(filas);
  if (antes > total) h.getRange(total + 1, 1, antes - total, HST_CAB.length).clearContent();
}
/* rehace las que vienen del listado (con las correcciones ya aplicadas); las altas del panel quedan.
   Un código repetido en el Excel aparece las dos veces, para poder verlo. */
function hst_deListado_(ss) {
  const valido = function (v) { return rel_codigoValido_(v); }, ahora = new Date();
  const lista = rel_leerHoja_(ss).filas.filter(function (r) { return valido(r[REL_COL_CODIGO]) && /\d/.test(String(r[REL_COL_CODIGO])); }).map(function (r) {
    return [hst_codigo_(r[REL_COL_CODIGO]), circ_seguro_([r[4], r[5]].filter(Boolean).join(' '), 500),
      circ_seguro_([r[6], r[7], valido(r[8]) ? 'N° ' + r[8] : ''].filter(valido).join(' · '), 300), HST_LISTADO, ahora];
  });
  lista.sort(function (a, b) { return a[0].localeCompare(b[0], 'es', { numeric: true }); });
  hst_escribir_(ss, lista.concat(hst_filas_(ss).filter(function (r) { return r[3] === HST_ALTA; })));
}
/* el panel manda siempre la lista completa de altas */
function hst_guardarAltas_(ss, altas) {
  if (!Array.isArray(altas)) return;
  if (!altas.length && !ss.getSheetByName(HST_HOJA)) return;
  const tz = ss.getSpreadsheetTimeZone();
  const nuevas = altas.filter(function (a) { return a && a.codigo; }).map(function (a) {
    return [circ_seguro_(hst_codigo_(a.codigo), 40), circ_seguro_(a.desc, 500), '', HST_ALTA,
      base_esISO_(a.alta) && base_fechaValida_(a.alta) ? base_aFecha_(a.alta, tz) : new Date()];
  });
  hst_escribir_(ss, hst_filas_(ss).filter(function (r) { return r[3] !== HST_ALTA; }).concat(nuevas));
}
function hst_altas_(ss) {
  const tz = ss.getSpreadsheetTimeZone();
  return hst_filas_(ss).filter(function (r) { return r[3] === HST_ALTA; }).map(function (r) {
    return { codigo: String(r[0]), desc: String(r[1]), estado: 'APTO', alta: r[4] instanceof Date ? base_deFecha_(r[4], tz) : String(r[4]) };
  });
}

/* =====================================================================
   CONTROL DE RELEVAMIENTOS  ·  "CIRC Control relevamientos"
   Columnas A a F: el historial (lo rehace el panel). Columnas H e I: los plazos, que se pueden cambiar a mano.
   ===================================================================== */
const CTR_HOJA = 'CIRC Control relevamientos';
const CTR_CAB = ['FECHA', 'PERSONA', 'RELEVADO POR', 'COSAS A CARGO', 'OBSERVACIONES', 'PRÓXIMO'];
const CTR_PLAZOS = [['relevDias', 'Relevar cada (días)', 90], ['avisoDias', 'Avisar antes (días)', 15], ['seguimientoDias', 'Seguimiento cada (días)', 7]];

function ctr_hoja_(ss) {
  let h = ss.getSheetByName(CTR_HOJA);
  if (h) return h;
  h = circ_hojaSimple_(ss, CTR_HOJA, CTR_CAB, true);
  h.getRange(1, 8, 1, 2).setValues([['PLAZOS (podés cambiar los números)', 'DÍAS']]);
  h.getRange(2, 8, CTR_PLAZOS.length, 2).setValues(CTR_PLAZOS.map(function (p) { return [p[1], p[2]]; }));
  try {
    h.getRange(1, 8, 1, 2).setFontWeight('bold').setBackground('#f59e0b');
    [90, 200, 190, 110, 280, 90, 30, 250, 60].forEach(function (w, i) { h.setColumnWidth(i + 1, w); });
  } catch (e) { }
  return h;
}
function ctr_cfg_(ss) {
  const h = ss.getSheetByName(CTR_HOJA);
  if (!h) return null;
  const out = {};
  h.getRange(2, 9, CTR_PLAZOS.length, 1).getValues().forEach(function (r, i) {
    const n = Math.round(Number(r[0]));
    out[CTR_PLAZOS[i][0]] = n > 0 ? n : CTR_PLAZOS[i][2];
  });
  return out;
}
function ctr_guardarCfg_(ss, cfg) {
  if (!cfg || typeof cfg !== 'object') return;
  const h = ctr_hoja_(ss), actual = ctr_cfg_(ss);
  h.getRange(2, 9, CTR_PLAZOS.length, 1).setValues(CTR_PLAZOS.map(function (p) {
    const n = Math.round(Number(cfg[p[0]]));
    return [n > 0 ? n : actual[p[0]]];
  }));
}

/* =====================================================================
   GUARDAR Y LEER LO DEL PANEL
   GET  action=herr-circuito   → movimientos, ajustes y catálogo
   POST accion='circ-guardar'  → agrega movimientos nuevos (los repetidos, por ID, se ignoran)
   ===================================================================== */
const CIRC_MAX_LOTE = 200;
const CIRC_MAX_JSON = 45000;          // una celda de Sheets admite 50.000 caracteres

function circ_eventos_(ss) {
  const eventos = [], porId = {}, corr = {};
  mov_filas_(ss).forEach(function (r) {
    if (r[M_ORIGEN] !== ORIG_PANEL) return;
    const p = String(r[M_ID]).split('|'), id = p[0], c = mov_json_(r[M_CJSON]);
    if (c) (corr[id] = corr[id] || {})[p[1]] = c;
    const e = mov_json_(r[M_DATOS]);
    if (!id || porId[id] || !e || typeof e !== 'object' || Array.isArray(e)) return;
    e.id = id; porId[id] = e; eventos.push(e);
  });
  Object.keys(corr).forEach(function (id) {
    const e = porId[id];
    if (!e) return;
    Object.keys(corr[id]).forEach(function (i) {
      const it = (e.items || [])[Number(i)], c = corr[id][i];
      if (!it) return;
      if (e.tipo === 'CODIFICA') { it.codigoNuevo = c.codigo; it.descNueva = c.nombre; }
      else { it.codigo = c.codigo; it.key = c.codigo; it.desc = c.nombre; it.itemTipo = 'COD'; }
    });
  });
  return eventos;
}
/* ajustes que el panel necesita, sacados de las hojas donde se ven */
function circ_datos_(ss) {
  const out = {}, cfg = ctr_cfg_(ss);
  if (cfg) out.cfg = cfg;
  if (ss.getSheetByName(HST_HOJA)) out.newUnits = hst_altas_(ss);
  const siglas = {};
  circ_leerCatalogo_(ss).siglas.forEach(function (s) { if (s.origen === 'PANEL') siglas[s.sigla] = s.nombre || s.sigla; });
  if (Object.keys(siglas).length) out.extraSiglas = siglas;
  return out;
}
function circ_doGet(params) {
  try {
    const ss = base_abrirSS_(), eventos = circ_eventos_(ss);
    // "soporta" le avisa al panel que este script ya tiene instalado el guardado de movimientos
    return base_resp_({ ok: true, soporta: true, v: CIRC_VERSION, total: eventos.length, eventos: eventos, datos: circ_datos_(ss), catalogo: circ_leerCatalogo_(ss), reinicio: circ_marcaReinicio_(), corregidas: mov_corregidas_(ss, ORIG_PANEL) });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* Valida un movimiento. Devuelve '' si está bien, o el motivo del rechazo. */
function circ_validar_(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return 'no es un movimiento';
  const id = String(e.id || '').trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9_\-#.:]{2,79}$/.test(id)) return 'ID inválido';
  if (!/^[A-Z_]{2,30}$/.test(String(e.tipo || '').toUpperCase())) return 'tipo inválido';
  if (e.fecha && !(base_esISO_(e.fecha) && base_fechaValida_(e.fecha))) return 'fecha inválida';
  if (e.items !== undefined && !Array.isArray(e.items)) return 'ítems inválidos';
  if ((e.items || []).length > 300) return 'demasiados ítems';
  return '';
}
/* qué pasó con cada herramienta en un relevamiento (columna ESTADO) */
function mov_estadoRelev_(i_) {
  if (i_.res === 'NO_ENC') return 'NO ENCONTRADO';
  if (i_.res === 'DEV') return 'DEVUELTO EN EL RELEVAMIENTO';
  if (i_.res === 'TRAS') return 'SE LO PASÓ A OTRA PERSONA';
  return '';
}
/* un renglón por cada cosa del movimiento; el dato completo va en el primero */
function mov_deEvento_(e, usuario, cuando, tz, json) {
  const tipo = String(e.tipo).toUpperCase();
  const items = (e.items && e.items.length) ? e.items : [null];
  return items.map(function (it, i) {
    const i_ = it || {};
    const codifica = tipo === 'CODIFICA';
    return mov_fila_({
      fecha: e.fecha ? base_aFecha_(e.fecha, tz) : '', codigo: codifica ? i_.codigoNuevo : i_.codigo,
      nombre: codifica ? (i_.descNueva || i_.desc) : i_.desc, mov: MOV_NOMBRE[tipo] || tipo,
      persona: e.persona, destino: e.personaDest || i_.dest || '', obra: e.obra, cantidad: it ? Number(i_.cant) || '' : '',
      remito: e.remSN ? 'S/N' : e.remito, estado: mov_estadoRelev_(i_),
      obs: [e.motivo, e.obs, i_.nota, e.refEv ? 'SOBRE ' + e.refEv : ''].filter(Boolean).join(' · '),
      origen: ORIG_PANEL, por: (e.user && e.user !== 'demo' ? e.user : usuario) + ' · ' + cuando,
      id: String(e.id).trim() + '|' + i, datos: i === 0 ? json : ''
    });
  });
}

function circ_guardar(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    const tz = ss.getSpreadsheetTimeZone();
    const lista = Array.isArray(data.eventos) ? data.eventos : [];
    const datos = (data.datos && typeof data.datos === 'object') ? data.datos : null;
    if (!lista.length && !datos) throw new Error('No hay nada para guardar.');
    if (lista.length > CIRC_MAX_LOTE) throw new Error('Demasiados movimientos en un envío (máximo ' + CIRC_MAX_LOTE + ').');
    // un navegador que quedó con datos de antes del reinicio no puede volver a subirlos
    const marca = circ_marcaReinicio_();
    if (marca && String(data.reinicio || '') !== marca) return base_resp_({ ok: false, reiniciado: true, error: 'La prueba se volvió al inicio: lo de antes se descarta.' });

    const usuario = String(data.tenencia_autor || '');
    const rechazados = [], duplicados = [], filas = [], agregados = [], ahora = new Date();
    const cuando = Utilities.formatDate(ahora, tz, 'dd/MM/yyyy HH:mm');
    const existentes = {};
    if (lista.length) mov_filas_(ss).forEach(function (r) { if (r[M_ORIGEN] === ORIG_PANEL) existentes[String(r[M_ID]).split('|')[0]] = 1; });
    lista.forEach(function (e) {
      const motivo = circ_validar_(e);
      if (motivo) { rechazados.push({ id: String((e && e.id) || ''), motivo: motivo }); return; }
      const id = String(e.id).trim();
      if (existentes[id]) { duplicados.push(id); return; }
      const json = JSON.stringify(e);
      if (json.length > CIRC_MAX_JSON) { rechazados.push({ id: id, motivo: 'movimiento demasiado grande' }); return; }
      existentes[id] = 1;
      agregados.push(e);
      Array.prototype.push.apply(filas, mov_deEvento_(e, usuario, cuando, tz, json));
    });
    if (filas.length) {
      if (!ss.getSheetByName(MOV_HOJA)) mov_reescribir_(ss, []);
      circ_agregarFilas_(ss.getSheetByName(MOV_HOJA), filas);     // solo se agrega al final
      SpreadsheetApp.flush();
      circ_stockSimulado_(ss, agregados, usuario, ahora);
      circ_movSimulado_(ss, agregados, usuario, ahora);
    }

    // los ajustes quedan en las hojas donde se ven: plazos, altas y siglas
    const datosGuardados = [];
    if (datos) {
      if (datos.cfg) { ctr_guardarCfg_(ss, datos.cfg); datosGuardados.push('cfg'); }
      if (datos.newUnits) { hst_guardarAltas_(ss, datos.newUnits); datosGuardados.push('newUnits'); }
      if (datos.extraSiglas) {
        const siglas = Object.keys(datos.extraSiglas).map(function (k) { return { sigla: k, nombre: datos.extraSiglas[k], origen: 'PANEL' }; });
        if (siglas.length) circ_catalogo({ tenencia_autor: usuario, siglas: siglas }, ss);
        datosGuardados.push('extraSiglas');
      }
      SpreadsheetApp.flush();
    }
    return base_resp_({ ok: true, agregados: agregados.length, duplicados: duplicados, rechazados: rechazados, datos: datosGuardados });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* =====================================================================
   CORREGIR UNA HERRAMIENTA (solo gerencia)  ·  POST accion='circ-corregir' { id, codigo, nombre } o { id, quitar:true }
   Le pone a un renglón el código y el nombre de "Herramientas Stock". Se guarda lo que decía antes.
   ===================================================================== */
function circ_corregir(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    const quien = String(data.tenencia_autor || '').toLowerCase();
    if (quien !== GERENCIA_EMAIL) throw new Error('Solo Gerencia puede corregir una herramienta.');
    const h = ss.getSheetByName(MOV_HOJA), filas = mov_filas_(ss), id = String(data.id || '');
    let n = -1;
    filas.forEach(function (r, i) { if (n < 0 && String(r[M_ID]) === id) n = i; });
    if (!id || n < 0) throw new Error('No encontré ese renglón. Actualizá la página y probá de nuevo.');
    const fila = filas[n], origen = fila[M_ORIGEN], previa = mov_json_(fila[M_CJSON]);
    const tz = ss.getSpreadsheetTimeZone();
    const cuando = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy HH:mm');
    const guardar = function (i) { h.getRange(i + 2, 1, 1, MOV_CAB.length).setValues([filas[i]]); };
    const restaurar = function (f, c) { f[M_COD] = c.antes.codigo; f[M_NOM] = c.antes.nombre; f[M_CORR] = ''; f[M_CJSON] = ''; };
    let tocados = 0;

    if (data.quitar) {
      if (!previa) throw new Error('Ese renglón no tiene ninguna corrección.');
      filas.forEach(function (f, i) {
        const c = mov_json_(f[M_CJSON]);
        if (i === n || (c && c.junto === id)) { restaurar(f, c); guardar(i); tocados++; }
      });
    } else {
      const codigo = hst_codigo_(data.codigo);
      const opciones = hst_filas_(ss).filter(function (r) { return hst_codigo_(r[0]) === codigo; });
      if (!codigo || !opciones.length) throw new Error('Ese código no está en "Herramientas Stock".');
      const elegida = opciones.filter(function (r) { return base_norm_(r[1]) === base_norm_(data.nombre); })[0] || opciones[0];
      if (Number(fila[M_CANT]) > 1) throw new Error('Ese renglón tiene cantidad ' + fila[M_CANT] + ': un código es una sola herramienta.');
      const antes = previa ? previa.antes : { codigo: String(fila[M_COD]), nombre: String(fila[M_NOM]) };
      const poner = function (i, junto) {
        const f = filas[i], p = mov_json_(f[M_CJSON]);
        const c = { codigo: codigo, nombre: String(elegida[1]), antes: p ? p.antes : { codigo: String(f[M_COD]), nombre: String(f[M_NOM]) }, por: quien, cuando: cuando };
        if (junto) c.junto = junto;
        mov_ponerCorreccion_(f, 'ANTES: ' + (c.antes.codigo ? c.antes.codigo + ' ' : '') + c.antes.nombre + ' · ' + cuando, JSON.stringify(c));
        guardar(i); tocados++;
      };
      // lo que se registró en el panel sobre esa misma cosa (misma persona) se corrige junto, para que siga encajando
      const persona = circ_clavePersona_(fila[M_PERSONA]);
      const mismo = function (f) { return String(f[M_COD]) === antes.codigo && base_norm_(f[M_NOM]) === base_norm_(antes.nombre) && circ_clavePersona_(f[M_PERSONA]) === persona; };
      if (origen === ORIG_BASE) filas.forEach(function (f, i) { if (i !== n && f[M_ORIGEN] === ORIG_PANEL && mismo(f)) poner(i, id); });
      poner(n, '');
    }
    SpreadsheetApp.flush();
    if (origen === ORIG_REL) hst_deListado_(ss);
    return base_resp_({ ok: true, corregidos: tocados });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* =====================================================================
   PERSONAL y REFERENCIA (siglas)  ·  hojas "CIRC Personal" y "CIRC Referencia"
   Son hojas propias para que más adelante las puedan usar otras partes.
   Solo AGREGA lo que falta. Una sigla se completa si después llega su nombre desde la hoja REF.
   POST accion='circ-catalogo'  { personas: [nombre], siglas: [{sigla, nombre, modo, origen}] }
   ===================================================================== */
const CAT_HOJA_PERSONAL = 'CIRC Personal';
const CAT_HOJA_REF = 'CIRC Referencia';
const CAT_CAB_PERSONAL = ['NOMBRE', 'ORIGEN', 'AGREGADO', 'USUARIO'];
const CAT_CAB_REF = ['SIGLA', 'HERRAMIENTA', 'MODO', 'ORIGEN', 'AGREGADO'];

function circ_hojaSimple_(ss, nombre, cab, crear) {
  let h = ss.getSheetByName(nombre);
  if (h || !crear) return h;
  h = ss.insertSheet(nombre);
  try {
    h.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold').setBackground('#1a1a2e').setFontColor('#ffffff');
    h.setFrozenRows(1);
    h.setTabColor('#2563eb');
  } catch (e) { /* el formato es cosmético */ }
  return h;
}
function circ_filas_(h, n) { return h && h.getLastRow() >= 2 ? h.getRange(2, 1, h.getLastRow() - 1, n).getValues() : []; }
function circ_agregarFilas_(h, filas) {
  if (!filas.length) return;
  const ini = h.getLastRow() + 1;
  if (h.getMaxRows() < ini + filas.length) h.insertRowsAfter(h.getMaxRows(), ini + filas.length - h.getMaxRows() + 100);
  h.getRange(ini, 1, filas.length, filas[0].length).setValues(filas);
}
/* mismo nombre aunque cambie el orden: "PEREZ JUAN" = "JUAN PEREZ" */
function circ_clavePersona_(n) { return base_norm_(n).split(' ').sort().join(' '); }
/* un texto que empieza con = se guardaría como fórmula */
function circ_seguro_(v, max) { return circ_txt_(v, max).replace(/^[=+\-@]+/, ''); }

function circ_leerCatalogo_(ss) {
  const personas = circ_filas_(ss.getSheetByName(CAT_HOJA_PERSONAL), CAT_CAB_PERSONAL.length)
    .map(function (r) { return String(r[0] || '').trim(); }).filter(Boolean);
  const siglas = circ_filas_(ss.getSheetByName(CAT_HOJA_REF), CAT_CAB_REF.length)
    .filter(function (r) { return String(r[0] || '').trim(); })
    .map(function (r) { return { sigla: String(r[0]).trim(), nombre: String(r[1] || '').trim(), modo: String(r[2] || '').trim(), origen: String(r[3] || '').trim() }; });
  return { personas: personas, siglas: siglas };
}

function circ_catalogo(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    const ahora = new Date(), usuario = String(data.tenencia_autor || '');
    const personas = Array.isArray(data.personas) ? data.personas : [];
    const siglas = Array.isArray(data.siglas) ? data.siglas : [];
    if (!personas.length && !siglas.length) throw new Error('No hay nada para agregar.');
    if (personas.length > 2000 || siglas.length > 2000) throw new Error('Demasiados datos en un envío.');
    let np = 0, ns = 0;
    if (personas.length) {
      const h = circ_hojaSimple_(ss, CAT_HOJA_PERSONAL, CAT_CAB_PERSONAL, true), ya = {}, nuevas = [];
      circ_filas_(h, 1).forEach(function (r) { ya[circ_clavePersona_(r[0])] = 1; });
      personas.forEach(function (n) {
        const nombre = circ_seguro_(n, 120).toUpperCase(), k = circ_clavePersona_(nombre);
        if (!k || ya[k]) return;
        ya[k] = 1;
        nuevas.push([nombre, circ_seguro_(data.origen, 60), ahora, usuario]);
      });
      circ_agregarFilas_(h, nuevas);
      np = nuevas.length;
    }
    if (siglas.length) {
      const h = circ_hojaSimple_(ss, CAT_HOJA_REF, CAT_CAB_REF, true), ya = {}, nuevas = [];
      circ_filas_(h, CAT_CAB_REF.length).forEach(function (r, i) { ya[String(r[0]).trim().toUpperCase()] = { fila: i + 2, nombre: String(r[1] || '').trim(), origen: String(r[3] || '') }; });
      siglas.forEach(function (x) {
        const sg = String((x && x.sigla) || '').trim().toUpperCase();
        if (!/^[A-Z]{2,5}$/.test(sg)) return;
        const nombre = circ_seguro_(x.nombre, 150), modo = circ_seguro_(x.modo, 40), origen = circ_seguro_(x.origen, 40);
        const v = ya[sg];
        if (!v) { ya[sg] = { fila: 0, nombre: nombre, origen: origen }; nuevas.push([sg, nombre, modo, origen, ahora]); return; }
        if (v.fila && nombre && (!v.nombre || (origen === 'REF' && v.origen !== 'REF'))) {
          h.getRange(v.fila, 2, 1, 3).setValues([[nombre, modo, origen]]);
          v.nombre = nombre; v.origen = origen;
        }
      });
      circ_agregarFilas_(h, nuevas);
      ns = nuevas.length;
    }
    SpreadsheetApp.flush();
    return base_resp_({ ok: true, personas: np, siglas: ns, catalogo: circ_leerCatalogo_(ss) });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* =====================================================================
   STOCK SIMULADO  ·  hoja "CIRC Stock simulado"
   Lo que el circuito entrega "del stock" se anota ACÁ. No toca las hojas Stock ni Movimientos.
   ===================================================================== */
const SIM_HOJA = 'CIRC Stock simulado';
const SIM_CAB = ['REGISTRADO', 'ID MOVIMIENTO', 'FECHA', 'PERSONA', 'OBRA', 'REMITO', 'ID PRODUCTO', 'PRODUCTO',
  'CANTIDAD', 'UNIDAD', 'STOCK REAL AL CARGAR', 'STOCK SIMULADO', 'USUARIO'];

function circ_stockSimulado_(ss, eventos, usuario, ahora) {
  const hayAlgo = eventos.some(function (e) { return e.tipo === 'ANULA' || (e.items || []).some(function (i) { return i && i.prodId; }); });
  if (!hayAlgo) return;
  const h = circ_hojaSimple_(ss, SIM_HOJA, SIM_CAB, false);
  const previas = circ_filas_(h, SIM_CAB.length), ultimo = {}, filas = [];
  previas.forEach(function (r) { ultimo[String(r[6])] = Number(r[11]); });
  function anotar(id, e, prodId, desc, cant, unidad, real) {
    const antes = ultimo[prodId] !== undefined ? ultimo[prodId] : real;
    const queda = Math.round((antes - cant) * 1000) / 1000;
    ultimo[prodId] = queda;
    filas.push([ahora, id, e.fecha || '', circ_seguro_(e.persona, 120), circ_seguro_(e.obra, 120), circ_seguro_(e.remSN ? 'S/N' : e.remito, 60),
      circ_seguro_(prodId, 60), circ_seguro_(desc, 300), cant, circ_seguro_(unidad, 20), real, queda, circ_seguro_(e.user || usuario, 120)]);
  }
  eventos.forEach(function (e) {
    if (e.tipo === 'ANULA') {   // anular un movimiento devuelve la cantidad simulada
      previas.concat(filas).filter(function (r) { return String(r[1]) === String(e.refEv) && Number(r[8]) > 0; }).forEach(function (r) {
        anotar(String(e.id), e, String(r[6]), 'ANULACIÓN · ' + r[7], -Number(r[8]), r[9], Number(r[10]));
      });
      return;
    }
    (e.items || []).forEach(function (i) {
      const cant = Number(i && i.cant);
      if (!i || !i.prodId || !(cant > 0)) return;
      anotar(String(e.id), e, String(i.prodId), i.desc, cant, i.unidad, Number(i.stockReal) || 0);
    });
  });
  if (!filas.length) return;
  circ_agregarFilas_(circ_hojaSimple_(ss, SIM_HOJA, SIM_CAB, true), filas);
  SpreadsheetApp.flush();
}

/* =====================================================================
   MOVIMIENTOS SIMULADOS  ·  hoja "CIRC Movimientos simulados"
   La fila que se habría escrito en "Movimientos" por cada salida del stock, con las mismas columnas.
   NO toca la hoja Movimientos. Anular la entrega agrega la fila de DEVOLUCIÓN.
   ===================================================================== */
const SIMMOV_HOJA = 'CIRC Movimientos simulados';
const SIMMOV_CAB = ['ID Pedido', 'Fecha', 'Tipo', 'Responsable', 'Obra', 'Zona', 'Familia', 'Marca', 'Descripción', 'Cantidad', 'Unidad',
  'Obs. ítem', 'Obs. generales', 'N° Envío', 'Depósito', 'Estante', 'Columna', 'Fila', 'N° Factura', 'N° Remito'];

function circ_movSimulado_(ss, eventos, usuario, ahora) {
  const hayAlgo = eventos.some(function (e) { return e.tipo === 'ANULA' || (e.items || []).some(function (i) { return i && i.prodId; }); });
  if (!hayAlgo) return;
  const previas = circ_filas_(ss.getSheetByName(SIMMOV_HOJA), SIMMOV_CAB.length), filas = [], num = { SAL: 0, DEV: 0 };
  previas.forEach(function (r) { const m = String(r[0]).match(/^SIM-(SAL|DEV)-(\d+)$/); if (m) num[m[1]] = Math.max(num[m[1]], Number(m[2])); });
  const cuando = Utilities.formatDate(ahora, ss.getSpreadsheetTimeZone(), 'dd/MM/yyyy, HH:mm:ss');
  function id(p) { num[p]++; return 'SIM-' + p + '-' + String(num[p]).padStart(3, '0'); }
  function t(v) { return circ_seguro_(v, 300).toUpperCase(); }
  eventos.forEach(function (e) {
    if (e.tipo === 'ANULA') {
      previas.concat(filas).filter(function (r) { return String(r[13]) === String(e.refEv) && String(r[2]) === 'SALIDA'; }).forEach(function (r) {
        const f = r.slice();
        f[0] = id('DEV'); f[1] = cuando; f[2] = 'DEVOLUCIÓN'; f[12] = 'ANULACIÓN DE ' + r[0]; f[13] = String(e.id);
        filas.push(f);
      });
      return;
    }
    (e.items || []).forEach(function (i) {
      const cant = Number(i && i.cant);
      if (!i || !i.prodId || !(cant > 0)) return;
      const d = i.sim || {};
      const obs = ['ENTREGA ' + (t(d.zona) === 'EPP' ? 'EPP' : 'CONSUMIBLE'), 'REGISTRADO POR: ' + t(e.user || usuario), t(e.obs)].filter(Boolean).join(' | ');
      filas.push([id('SAL'), cuando, 'SALIDA', t(e.persona), e.tipo === 'PARA_OBRA' ? t(e.obra) : 'A CARGO', t(d.zona), t(d.familia), t(d.marca), t(i.desc),
        cant, t(i.unidad), '', obs, String(e.id), t(d.deposito), t(d.estante), t(d.columna), t(d.fila), '', e.remSN ? '' : t(e.remito)]);
    });
  });
  if (!filas.length) return;
  circ_agregarFilas_(circ_hojaSimple_(ss, SIMMOV_HOJA, SIMMOV_CAB, true), filas);
  SpreadsheetApp.flush();
}

/* =====================================================================
   RESUMEN QUE CALCULA EL PANEL  ·  POST accion='circ-resumen'
   { ahora: [ID de renglón], sinCodigo: [...], relevamientos: [[6 columnas]] }
   Marca "LA TIENE AHORA", rehace "Stock sin código" y el historial de relevamientos.
   ===================================================================== */
const SSC_HOJA = 'CIRC Stock sin código';
const SSC_CAB = ['ARTICULO', 'TIPO', 'UNIDAD', 'EN LA CALLE', 'EN DEPOSITO (a mano)', 'SALIO EN PRUEBAS', 'QUEDA', 'NOTAS (a mano)'];

function ssc_escribir_(ss, lista) {
  const h = circ_hojaSimple_(ss, SSC_HOJA, SSC_CAB, true);
  const clave = function (a, u) { return base_norm_(a) + '|' + base_norm_(u); };
  const previas = circ_filas_(h, SSC_CAB.length), mano = {};
  previas.forEach(function (r) { if (String(r[4]) !== '' || String(r[7]) !== '') mano[clave(r[0], r[2])] = r; });
  const num = function (v) { const n = Number(v); return isFinite(n) ? Math.round(n * 1000) / 1000 : 0; };
  const queda = function (dep, salio) { return String(dep) === '' || !isFinite(Number(dep)) ? '' : num(Number(dep) - salio); };
  const filas = lista.map(function (x) {
    const art = circ_seguro_(x.articulo, 300), uni = circ_seguro_(x.unidad, 20), salio = num(x.salio);
    const m = mano[clave(art, uni)];
    if (m) delete mano[clave(art, uni)];
    return [art, circ_seguro_(x.tipo, 40), uni, num(x.calle), m ? m[4] : '', salio, queda(m ? m[4] : '', salio), m ? m[7] : ''];
  });
  // lo que anotaste a mano no se pierde aunque ya no haya nada en la calle
  Object.keys(mano).forEach(function (k) { const r = mano[k]; filas.push([r[0], r[1], r[2], 0, r[4], 0, queda(r[4], 0), r[7]]); });
  filas.sort(function (a, b) { return (String(a[1]) + a[0]).localeCompare(String(b[1]) + b[0], 'es'); });
  const antes = h.getLastRow(), total = filas.length + 1;
  if (h.getMaxRows() < total) h.insertRowsAfter(h.getMaxRows(), total - h.getMaxRows());
  if (filas.length) h.getRange(2, 1, filas.length, SSC_CAB.length).setValues(filas);
  if (antes > total) h.getRange(total + 1, 1, antes - total, SSC_CAB.length).clearContent();
}

function circ_resumen(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    const tz = ss.getSpreadsheetTimeZone();
    const marca = circ_marcaReinicio_();
    if (marca && String(data.reinicio || '') !== marca) return base_resp_({ ok: false, reiniciado: true, error: 'La prueba se volvió al inicio: actualizá la página.' });
    if (!Array.isArray(data.ahora) || !Array.isArray(data.sinCodigo) || !Array.isArray(data.relevamientos)) throw new Error('El resumen llegó incompleto.');
    if (data.ahora.length > 30000 || data.sinCodigo.length > 10000 || data.relevamientos.length > 10000) throw new Error('Demasiadas filas en un envío.');

    const h = ss.getSheetByName(MOV_HOJA);
    let marcados = 0;
    if (h && h.getLastRow() >= 2) {
      const total = h.getLastRow() - 1, si = {};
      data.ahora.forEach(function (x) { si[String(x)] = 1; });
      h.getRange(2, M_AHORA + 1, total, 1).setValues(h.getRange(2, M_ID + 1, total, 1).getValues().map(function (r) {
        if (si[String(r[0])]) { marcados++; return ['SÍ']; }
        return [''];
      }));
    }

    if (data.sinCodigo.length || ss.getSheetByName(SSC_HOJA)) ssc_escribir_(ss, data.sinCodigo);

    const ctr = ctr_hoja_(ss), antes = ctr.getLastRow();
    const filas = data.relevamientos.map(function (f) {
      const fecha = function (v) { return base_esISO_(v) && base_fechaValida_(v) ? base_aFecha_(v, tz) : ''; };
      const cant = f && f[3] !== '' && f[3] != null ? Number(f[3]) || 0 : '';
      return [fecha(f && f[0]), circ_seguro_(f && f[1], 120), circ_seguro_(f && f[2], 120), cant, circ_seguro_(f && f[4], 300), fecha(f && f[5])];
    });
    const total = filas.length + 1;
    if (ctr.getMaxRows() < total) ctr.insertRowsAfter(ctr.getMaxRows(), total - ctr.getMaxRows());
    if (antes > 1) ctr.getRange(2, 1, antes - 1, CTR_CAB.length).clearContent();
    if (filas.length) {
      ctr.getRange(2, 1, filas.length, CTR_CAB.length).setValues(filas);
      ctr.getRange(2, 1, filas.length, 1).setNumberFormat(BASE_FMT_FECHA);
      ctr.getRange(2, 6, filas.length, 1).setNumberFormat(BASE_FMT_FECHA);
    }
    SpreadsheetApp.flush();
    return base_resp_({ ok: true, ahora: marcados, sinCodigo: data.sinCodigo.length, relevamientos: filas.length });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* =====================================================================
   VOLVER AL INICIO (botón temporal para las pruebas)  ·  POST accion='circ-reiniciar'
   Saca los movimientos de prueba, el stock y los movimientos simulados, las altas y las siglas
   creadas en el panel. Quedan: lo cargado de los Excel, las correcciones, el personal y los plazos.
   Lo de prueba se borra de verdad (no quedan copias).
   ===================================================================== */
function circ_marcaReinicio_() { return PropertiesService.getScriptProperties().getProperty('CIRC_REINICIO') || ''; }

function circ_reiniciar(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    if (data.confirmar !== 'REINICIAR') throw new Error('Falta confirmar.');
    // primero la marca: desde acá no se aceptan movimientos de antes
    const marca = String(new Date().getTime());
    PropertiesService.getScriptProperties().setProperty('CIRC_REINICIO', marca);

    const filas = mov_filas_(ss), quedan = filas.filter(function (r) { return r[M_ORIGEN] !== ORIG_PANEL; });
    const quitados = filas.length - quedan.length;
    if (quitados) mov_reescribir_(ss, quedan);
    [SIM_HOJA, SIMMOV_HOJA].forEach(function (nombre) {
      const h = ss.getSheetByName(nombre);
      if (h) ss.deleteSheet(h);
    });
    if (hst_altas_(ss).length) hst_guardarAltas_(ss, []);

    // siglas inventadas en el panel (las que vienen de los Excel quedan)
    let siglas = 0;
    const hr = ss.getSheetByName(CAT_HOJA_REF);
    if (hr) {
      const todas = circ_filas_(hr, CAT_CAB_REF.length), restan = todas.filter(function (r) { return String(r[3]).trim() !== 'PANEL'; });
      siglas = todas.length - restan.length;
      if (siglas) {
        hr.getRange(2, 1, todas.length, CAT_CAB_REF.length).clearContent();
        if (restan.length) hr.getRange(2, 1, restan.length, CAT_CAB_REF.length).setValues(restan);
      }
    }
    SpreadsheetApp.flush();
    return base_resp_({ ok: true, reinicio: marca, quitados: quitados, siglas: siglas });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}
