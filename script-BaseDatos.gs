/* =====================================================================
   BaseDatos.gs  ·  Carga de la "BASE DE DATOS" (Excel) a la planilla
   ---------------------------------------------------------------------
   QUÉ HACE
   - Recibe desde el panel el Excel "HERRAMIENTAS Y EQUIPOS PAME" (hoja BASE DE DATOS).
   - Deja UNA sola hoja "BASE DE DATOS" en la planilla, siempre con la última versión.
     Cada carga REEMPLAZA a la anterior (no se mezclan ni se acumulan).
     La versión previa queda en una hoja oculta "BASE DE DATOS (anterior)" por si hay que volver atrás.
   - Todas las fechas se guardan como fecha real y se muestran DÍA/MES/AÑO (dd/mm/aaaa).
   - Devuelve la base al panel (action=herr-base) para que calcule quién tiene qué.
   - base_borrarHojasViejas(): saca las hojas viejas (con copia de seguridad antes).

   HOJAS QUE USA (todas nuevas, empiezan con "CIRC" para no chocar con las que ya existen)
   CIRC Base de datos · CIRC Relevamiento · CIRC Movimientos · CIRC Ajustes
   CIRC Personal · CIRC Referencia · CIRC Stock simulado
   (Más abajo, donde dice "BASE DE DATOS" o "Listado de equipos", es la hoja DE TU EXCEL.)

   QUÉ NO HACE
   - No toca Stock, Movimientos, Firmas Salidas ni ninguna hoja de herramientas existente.
   - No borra nada por sí solo: la limpieza de hojas viejas es una función aparte que ejecutás vos.

   CÓMO INSTALAR: ver INSTRUCCIONES-base-de-datos.md (son 3 líneas a agregar en doGet / doPost).
   ===================================================================== */

const BASE_HOJA = 'CIRC Base de datos';
const BASE_HOJA_ANTERIOR = 'CIRC Base de datos (anterior)';
const CIRC_VERSION = 4;                        // el panel exige 3 para guardar y 4 para armar las hojas de herramientas
const BASE_FMT_FECHA = 'dd/MM/yyyy';
const BASE_GUARDAR_ANTERIOR = true;            // deja la versión previa oculta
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
  BASE_HOJA, BASE_HOJA_ANTERIOR,
  'CIRC Relevamiento', 'CIRC Relevamiento (anterior)', 'CIRC Movimientos', 'CIRC Ajustes',
  'CIRC Personal', 'CIRC Referencia', 'CIRC Stock simulado', 'CIRC Movimientos simulados',
  'CIRC Herramientas', 'CIRC Herramientas detalle'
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

/* ---------------------------- lectura de la hoja actual ---------------------------- */
function base_leerHoja_(ss) {
  const hoja = ss.getSheetByName(BASE_HOJA);
  if (!hoja || hoja.getLastRow() < 2) return { cab: BASE_COLS, filas: [] };
  const tz = ss.getSpreadsheetTimeZone();
  const vals = hoja.getRange(2, 1, hoja.getLastRow() - 1, BASE_COLS.length).getValues();
  const filas = vals.map(function (r) {
    return r.map(function (v) {
      if (v instanceof Date) return isNaN(v.getTime()) ? '' : base_deFecha_(v, tz);
      return v;
    });
  }).filter(function (r) { return r.some(function (v) { return String(v).trim() !== ''; }); });
  return { cab: BASE_COLS, filas: filas };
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
    return base_resp_({ ok: true, soporta: true, v: CIRC_VERSION, meta: base_meta_(), cab: b.cab, filas: b.filas });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

/* Un solo punto de entrada para las dos cargas (base de datos y relevamiento). */
function base_despachar_(data, ss) {
  if (data && data.accion === 'relev-subir') return relev_subir(data, ss);
  if (data && data.accion === 'circ-guardar') return circ_guardar(data, ss);
  if (data && data.accion === 'circ-catalogo') return circ_catalogo(data, ss);
  if (data && data.accion === 'circ-listado') return circ_listado(data, ss);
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
    const actual = base_leerHoja_(ss).filas.map(function (f) { return base_claveFila_(base_fila_(f, tz, []), tz); });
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

    base_escribir_(ss, nuevas, tz);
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

/* Escribe en una hoja temporal y recién al final la intercambia: nunca queda una base a medias. */
function base_escribir_(ss, filas, tz) {
  const TMP = BASE_HOJA + ' (nueva)';
  let tmp = ss.getSheetByName(TMP);
  if (tmp) ss.deleteSheet(tmp);
  tmp = ss.insertSheet(TMP);
  try {
    const nc = BASE_COLS.length;
    if (tmp.getMaxColumns() < nc) tmp.insertColumnsAfter(tmp.getMaxColumns(), nc - tmp.getMaxColumns());
    if (tmp.getMaxRows() < filas.length + 1) tmp.insertRowsAfter(tmp.getMaxRows(), filas.length + 1 - tmp.getMaxRows());
    tmp.getRange(1, 1, 1, nc).setValues([BASE_COLS]).setFontWeight('bold').setBackground('#1a1a2e').setFontColor('#ffffff');
    tmp.getRange(2, 1, filas.length, nc).setValues(filas);
    BASE_COLS_FECHA.forEach(function (c) { tmp.getRange(2, c + 1, filas.length, 1).setNumberFormat(BASE_FMT_FECHA).setHorizontalAlignment('left'); });
    tmp.getRange(2, BASE_COL_FILA + 1, filas.length, 1).setNumberFormat('0');
    tmp.setFrozenRows(1);
    tmp.getRange(1, 1, filas.length + 1, nc).createFilter();
    SpreadsheetApp.flush();
  } catch (e) {
    ss.deleteSheet(tmp);       // la base vigente queda intacta
    throw e;
  }
  // intercambio
  const vieja = ss.getSheetByName(BASE_HOJA);
  if (vieja) {
    const ant = ss.getSheetByName(BASE_HOJA_ANTERIOR);
    if (BASE_GUARDAR_ANTERIOR) {
      if (ant) ss.deleteSheet(ant);
      vieja.setName(BASE_HOJA_ANTERIOR);
      vieja.hideSheet();
    } else {
      if (ant) ss.deleteSheet(ant);
      ss.deleteSheet(vieja);
    }
  }
  tmp.setName(BASE_HOJA);
  SpreadsheetApp.flush();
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
   RELEVAMIENTO  ·  hoja "Listado de Equipos y herramient"
   ---------------------------------------------------------------------
   Es el relevamiento que se fue haciendo (Excel "Listado de equipos y herramientas").
   Se sube igual que la base de datos: cada carga REEMPLAZA la hoja (la anterior queda oculta).
   Se respeta el diseño que ya lee el resto del script (herr_importar_ y reglab):
     - encabezados en la fila 4, columnas B a Q, datos desde la fila 5
     - FECHA DE ALTA y FECHA DE INICIO DE MTO PREV. como fecha real dd/mm/aaaa
     - NUM. y N° SERIE como texto (para no perder los ceros: 001)
   GET  action=herr-relev     → devuelve el relevamiento al panel
   POST accion='relev-subir'  → fase REVISAR (no escribe) / fase APLICAR (reemplaza la hoja)
   ===================================================================== */
const REL_HOJA = 'CIRC Relevamiento';
const REL_HOJA_ANTERIOR = 'CIRC Relevamiento (anterior)';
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

/* Hoja vigente: SOLO la de nombre exacto. Nunca otra parecida. */
function rel_hoja_(ss) { return ss.getSheetByName(REL_HOJA); }

/* Lee la hoja vigente: cada fila = 16 columnas (fechas aaaa-mm-dd, el resto como se ve) + nº de fila de la hoja. */
function rel_leerHoja_(ss) {
  const hoja = rel_hoja_(ss);
  if (!hoja || hoja.getLastRow() < 2) return { cab: REL_COLS, filas: [] };
  const tz = ss.getSpreadsheetTimeZone();
  const rg = hoja.getDataRange(), vals = rg.getValues(), disp = rg.getDisplayValues();
  let hdr = -1, mapa = {};
  for (let i = 0; i < Math.min(vals.length, 15) && hdr < 0; i++) {
    const m = {};
    vals[i].forEach(function (v, j) { const k = base_norm_(v); if (k && m[k] === undefined) m[k] = j; });
    if (m['CODIGO'] !== undefined && m['SIGLA'] !== undefined) { hdr = i; mapa = m; }
  }
  if (hdr < 0) return { cab: REL_COLS, filas: [] };
  const idx = REL_COLS.map(function (n) { const j = mapa[base_norm_(n)]; return j === undefined ? -1 : j; });
  const filas = [];
  for (let i = hdr + 1; i < vals.length; i++) {
    const f = idx.map(function (j, c) {
      if (j < 0) return '';
      const v = vals[i][j];
      if (v instanceof Date) return isNaN(v.getTime()) ? '' : base_deFecha_(v, tz);
      return String(disp[i][j] == null ? '' : disp[i][j]).trim();
    });
    if (f.every(function (v) { return v === ''; })) continue;
    f.push(i + 1);
    filas.push(f);
  }
  return { cab: REL_COLS, filas: filas };
}

function relev_doGet(params) {
  try {
    const ss = base_abrirSS_(), r = rel_leerHoja_(ss);
    return base_resp_({ ok: true, soporta: true, v: CIRC_VERSION, meta: rel_meta_(), cab: r.cab, filas: r.filas });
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
    const actualFilas = rel_leerHoja_(ss).filas;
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

    relev_escribir_(ss, nuevas);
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

/* Hoja temporal → intercambio. Deja el mismo diseño que ya tenía el listado (título, encabezados en la fila 4, datos desde la 5). */
function relev_escribir_(ss, filas) {
  const TMP = REL_HOJA + ' (nueva)';
  let tmp = ss.getSheetByName(TMP);
  if (tmp) ss.deleteSheet(tmp);
  tmp = ss.insertSheet(TMP);
  try {
    const nc = REL_COLS.length, ini = REL_FILA_CAB + 1;
    if (tmp.getMaxColumns() < nc + 1) tmp.insertColumnsAfter(tmp.getMaxColumns(), nc + 1 - tmp.getMaxColumns());
    if (tmp.getMaxRows() < REL_FILA_CAB + filas.length) tmp.insertRowsAfter(tmp.getMaxRows(), REL_FILA_CAB + filas.length - tmp.getMaxRows());
    tmp.getRange(2, 5).setValue(REL_TITULO).setFontWeight('bold');
    tmp.getRange(REL_FILA_CAB, 2, 1, nc).setValues([REL_COLS]).setFontWeight('bold').setBackground('#1a1a2e').setFontColor('#ffffff');
    // primero el formato (texto para todo menos las fechas), después los valores: así 001 no pasa a 1
    REL_COLS.forEach(function (n, c) {
      const rg = tmp.getRange(ini, c + 2, filas.length, 1);
      if (REL_COLS_FECHA.indexOf(c) >= 0) rg.setNumberFormat(BASE_FMT_FECHA).setHorizontalAlignment('left');
      else rg.setNumberFormat('@');
    });
    tmp.getRange(ini, 2, filas.length, nc).setValues(filas);
    tmp.setFrozenRows(REL_FILA_CAB);
    SpreadsheetApp.flush();
  } catch (e) {
    ss.deleteSheet(tmp);       // la hoja vigente queda intacta
    throw e;
  }
  const vieja = ss.getSheetByName(REL_HOJA);
  if (vieja) {
    const ant = ss.getSheetByName(REL_HOJA_ANTERIOR);
    if (ant) ss.deleteSheet(ant);
    vieja.setName(REL_HOJA_ANTERIOR);
    vieja.hideSheet();
  }
  tmp.setName(REL_HOJA);
  SpreadsheetApp.flush();
}

/* =====================================================================
   CIRCUITO · MOVIMIENTOS  ·  hoja "Movimientos Circuito Herramientas"
   ---------------------------------------------------------------------
   Para que lo que se registra en el circuito de herramientas (entregas, traslados de una
   persona a otra, devoluciones, consumos, relevamientos, obras terminadas, seguimientos…)
   NO dependa del navegador: cada movimiento queda guardado en la planilla.
   - Es una hoja NUEVA. No toca "Movimientos Herramientas Nuevos" ni ninguna hoja existente.
   - Solo AGREGA filas (libro de movimientos). Nunca modifica ni borra filas.
     Una corrección es un movimiento nuevo (ANULA), como ya hace el circuito.
   - Cada fila tiene columnas para leer (fecha, tipo, persona, obra, remito, ítems…) y la
     columna JSON, que es la que usa el panel para reconstruir todo. No editar el JSON.
   - Los ajustes del circuito (días del relevamiento, unidades nuevas, siglas) quedan en
     "Circuito Herramientas Datos".
   GET  action=herr-circuito   → devuelve movimientos y ajustes
   POST accion='circ-guardar'  → agrega movimientos nuevos (los repetidos, por ID, se ignoran)
   ===================================================================== */
const CIRC_HOJA = 'CIRC Movimientos';
const CIRC_HOJA_DATOS = 'CIRC Ajustes';
const CIRC_CAB = ['ID', 'REGISTRADO', 'FECHA', 'TIPO', 'PERSONA', 'PERSONA DESTINO', 'OBRA', 'REMITO', 'MOTIVO',
  'OBSERVACIONES', 'USUARIO', 'ÍTEMS', 'REF. MOVIMIENTO', 'JSON (no editar)'];
const CIRC_CAB_DATOS = ['CLAVE', 'VALOR (JSON)', 'ACTUALIZADO', 'USUARIO'];
const CIRC_CLAVES_DATOS = ['cfg', 'newUnits', 'extraSiglas'];
const CIRC_MAX_LOTE = 200;
const CIRC_MAX_JSON = 45000;          // una celda de Sheets admite 50.000 caracteres

function circ_hoja_(ss, crear) {
  let h = ss.getSheetByName(CIRC_HOJA);
  if (h || !crear) return h;
  h = ss.insertSheet(CIRC_HOJA);
  try {
    h.getRange(1, 1, 1, CIRC_CAB.length).setValues([CIRC_CAB]).setFontWeight('bold').setBackground('#1a1a2e').setFontColor('#ffffff');
    h.setFrozenRows(1);
    h.getRange(2, 1, h.getMaxRows() - 1, 1).setNumberFormat('@');
    h.getRange(2, 2, h.getMaxRows() - 1, 1).setNumberFormat('dd/MM/yyyy HH:mm');
    h.getRange(2, 3, h.getMaxRows() - 1, 1).setNumberFormat(BASE_FMT_FECHA).setHorizontalAlignment('left');
    [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].forEach(function (c) { h.getRange(2, c, h.getMaxRows() - 1, 1).setNumberFormat('@'); });
    [260, 150, 100, 130, 180, 180, 160, 120, 220, 260, 190, 380, 220, 120].forEach(function (w, i) { h.setColumnWidth(i + 1, w); });
    h.setTabColor('#2563eb');
  } catch (e) { /* el formato es cosmético */ }
  try { h.protect().setWarningOnly(true).setDescription('Libro de movimientos del circuito: solo lo escribe el panel.'); } catch (e) { }
  return h;
}
function circ_hojaDatos_(ss, crear) {
  let h = ss.getSheetByName(CIRC_HOJA_DATOS);
  if (h || !crear) return h;
  h = ss.insertSheet(CIRC_HOJA_DATOS);
  try {
    h.getRange(1, 1, 1, CIRC_CAB_DATOS.length).setValues([CIRC_CAB_DATOS]).setFontWeight('bold').setBackground('#1a1a2e').setFontColor('#ffffff');
    h.setFrozenRows(1);
    h.getRange(2, 1, h.getMaxRows() - 1, 2).setNumberFormat('@');
    h.setTabColor('#2563eb');
  } catch (e) { }
  try { h.protect().setWarningOnly(true).setDescription('Ajustes del circuito: solo los escribe el panel.'); } catch (e) { }
  return h;
}
function circ_datos_(ss) {
  const h = circ_hojaDatos_(ss, false), out = {};
  if (!h || h.getLastRow() < 2) return out;
  h.getRange(2, 1, h.getLastRow() - 1, 2).getValues().forEach(function (r) {
    const k = String(r[0] || '').trim();
    if (CIRC_CLAVES_DATOS.indexOf(k) < 0) return;
    try { out[k] = JSON.parse(String(r[1] || 'null')); } catch (e) { }
  });
  return out;
}

function circ_doGet(params) {
  try {
    const ss = base_abrirSS_(), h = circ_hoja_(ss, false), eventos = [];
    if (h && h.getLastRow() >= 2) {
      const vals = h.getRange(2, 1, h.getLastRow() - 1, CIRC_CAB.length).getValues();
      const vistos = {};
      vals.forEach(function (r) {
        const id = String(r[0] || '').trim();
        if (!id || vistos[id]) return;
        try {
          const e = JSON.parse(String(r[CIRC_CAB.length - 1] || ''));
          if (e && typeof e === 'object' && !Array.isArray(e)) { e.id = id; vistos[id] = 1; eventos.push(e); }
        } catch (err) { /* fila con el JSON dañado: se ignora, el resto sigue */ }
      });
    }
    // "soporta" le avisa al panel que este script ya tiene instalado el guardado de movimientos
    return base_resp_({ ok: true, soporta: true, v: CIRC_VERSION, total: eventos.length, eventos: eventos, datos: circ_datos_(ss), catalogo: circ_leerCatalogo_(ss), reinicio: circ_marcaReinicio_() });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}

function circ_resumenItems_(items) {
  return (Array.isArray(items) ? items : []).map(function (i) {
    return (String(i.codigo || i.desc || i.key || '?')) + (i.cant && i.cant !== 1 ? ' x' + i.cant : '') + (i.res && i.res !== 'OK' ? ' [' + i.res + ']' : '');
  }).join('; ').slice(0, 2000);
}
function circ_txt_(v, max) { return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, max || 500); }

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
    let hoja = null, existentes = {};
    if (lista.length) {
      hoja = circ_hoja_(ss, true);
      if (hoja.getLastRow() >= 2) hoja.getRange(2, 1, hoja.getLastRow() - 1, 1).getValues().forEach(function (r) { existentes[String(r[0]).trim()] = 1; });
    }
    lista.forEach(function (e) {
      const motivo = circ_validar_(e);
      if (motivo) { rechazados.push({ id: String((e && e.id) || ''), motivo: motivo }); return; }
      const id = String(e.id).trim();
      if (existentes[id]) { duplicados.push(id); return; }
      const json = JSON.stringify(e);
      if (json.length > CIRC_MAX_JSON) { rechazados.push({ id: id, motivo: 'movimiento demasiado grande' }); return; }
      existentes[id] = 1;
      agregados.push(e);
      filas.push([
        id, ahora, e.fecha ? base_aFecha_(e.fecha, tz) : '', circ_txt_(e.tipo, 40).toUpperCase(),
        circ_txt_(e.persona, 120), circ_txt_(e.personaDest, 120), circ_txt_(e.obra, 120),
        circ_txt_(e.remSN ? 'S/N' : e.remito, 60), circ_txt_(e.motivo, 200), circ_txt_(e.obs, 500),
        circ_txt_(e.user || usuario, 120), circ_resumenItems_(e.items), circ_txt_(e.refEv, 80), json
      ]);
    });
    if (filas.length) {
      const nc = CIRC_CAB.length, ini = hoja.getLastRow() + 1;
      if (hoja.getMaxRows() < ini + filas.length) hoja.insertRowsAfter(hoja.getMaxRows(), ini + filas.length - hoja.getMaxRows() + 200);
      hoja.getRange(ini, 1, filas.length, nc).setValues(filas);   // solo se agrega al final
      SpreadsheetApp.flush();
    }

    if (agregados.length) {
      circ_stockSimulado_(ss, agregados, usuario, ahora);
      circ_movSimulado_(ss, agregados, usuario, ahora);
    }

    // ajustes (días de relevamiento, unidades nuevas, siglas): se guarda la última versión
    let datosGuardados = [];
    if (datos) {
      const hd = circ_hojaDatos_(ss, true);
      const filasD = hd.getLastRow() >= 2 ? hd.getRange(2, 1, hd.getLastRow() - 1, 1).getValues() : [];
      Object.keys(datos).forEach(function (k) {
        if (CIRC_CLAVES_DATOS.indexOf(k) < 0) return;
        const json = JSON.stringify(datos[k]);
        if (json.length > CIRC_MAX_JSON) return;
        let fila = -1;
        filasD.forEach(function (r, i) { if (String(r[0]).trim() === k) fila = i + 2; });
        if (fila < 0) fila = hd.getLastRow() + 1;
        hd.getRange(fila, 1, 1, 4).setValues([[k, json, ahora, usuario]]);
        datosGuardados.push(k);
      });
      SpreadsheetApp.flush();
    }
    return base_resp_({ ok: true, agregados: filas.length, duplicados: duplicados, rechazados: rechazados, datos: datosGuardados });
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
   LISTADO DE HERRAMIENTAS  ·  hojas "CIRC Herramientas" y "CIRC Herramientas detalle"
   La primera dice solo qué herramientas existen (sin personas). La segunda agrega estado y dónde está.
   El panel calcula el listado (Listado de equipos + base de datos + movimientos) y acá se REEMPLAZAN
   las dos hojas enteras: lo que se escriba a mano en ellas se pierde en la próxima actualización.
   POST accion='circ-listado'  { catalogo: [[7 columnas]], detalle: [[15 columnas]], confirmar? }
   ===================================================================== */
const LIST_HOJA = 'CIRC Herramientas';
const LIST_HOJA_DET = 'CIRC Herramientas detalle';
const LIST_CAB = ['CODIGO', 'TIPO', 'HERRAMIENTA', 'CARACTERISTICAS', 'MARCA', 'MODELO', 'N° SERIE'];
const LIST_CAB_DET = LIST_CAB.concat(['ESTADO', 'DONDE ESTA', 'PERSONA', 'OBRA', 'FECHA', 'SEGUN', 'ORIGEN DEL CODIGO', 'REVISAR']);

function circ_listado(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    const preparar = function (filas, n) {
      if (!Array.isArray(filas)) throw new Error('Falta el listado.');
      if (filas.length > 10000) throw new Error('Demasiadas filas en un envío.');
      return filas.map(function (f) {
        const out = [];
        for (let c = 0; c < n; c++) out.push(circ_seguro_(f && f[c], 300));
        return out;
      }).filter(function (f) { return f[0]; });
    };
    const cat = preparar(data.catalogo, LIST_CAB.length), det = preparar(data.detalle, LIST_CAB_DET.length);
    if (!cat.length || !det.length) throw new Error('El listado llegó vacío: no se cambió nada.');
    const actual = ss.getSheetByName(LIST_HOJA), hay = actual ? Math.max(0, actual.getLastRow() - 1) : 0;
    if (!data.confirmar && hay && cat.length < hay * BASE_MIN_PORCENTAJE) {
      return base_resp_({ ok: false, requiereConfirmar: true, error: 'El listado nuevo trae bastantes menos herramientas que la hoja actual (' + cat.length + ' contra ' + hay + '). No se cambió nada.' });
    }
    circ_escribirListado_(ss, LIST_HOJA, LIST_CAB, cat);
    circ_escribirListado_(ss, LIST_HOJA_DET, LIST_CAB_DET, det);
    SpreadsheetApp.flush();
    return base_resp_({ ok: true, catalogo: cat.length, detalle: det.length });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}
/* Primero escribe lo nuevo encima y recién después limpia lo que sobra: la hoja nunca queda vacía. */
function circ_escribirListado_(ss, nombre, cab, filas) {
  const h = circ_hojaSimple_(ss, nombre, cab, true), total = filas.length + 1;
  const antes = h.getLastRow();
  if (h.getMaxRows() < total) h.insertRowsAfter(h.getMaxRows(), total - h.getMaxRows());
  if (h.getMaxColumns() < cab.length) h.insertColumnsAfter(h.getMaxColumns(), cab.length - h.getMaxColumns());
  const r = h.getRange(1, 1, total, cab.length);
  r.setNumberFormat('@');                       // los códigos y números de serie quedan como texto
  r.setValues([cab].concat(filas));
  if (antes > total) h.getRange(total + 1, 1, antes - total, cab.length).clearContent();
}

/* =====================================================================
   VOLVER AL INICIO (botón temporal para las pruebas)  ·  POST accion='circ-reiniciar'
   Saca los movimientos de prueba, el stock y los movimientos simulados, las altas y
   los códigos creados en el panel. NO toca la base de datos, el relevamiento, el
   personal ni ninguna hoja real. Lo que saca queda en hojas ocultas "(antes de reiniciar)".
   ===================================================================== */
const REINI_SUFIJO = ' (antes de reiniciar)';
function circ_marcaReinicio_() { return PropertiesService.getScriptProperties().getProperty('CIRC_REINICIO') || ''; }

function circ_reiniciar(data, ss) {
  try {
    ss = ss || base_abrirSS_();
    if (data.confirmar !== 'REINICIAR') throw new Error('Falta confirmar.');
    const usuario = String(data.tenencia_autor || ''), ahora = new Date(), vaciadas = [];
    // primero la marca: desde acá no se aceptan movimientos de antes
    const marca = String(ahora.getTime());
    PropertiesService.getScriptProperties().setProperty('CIRC_REINICIO', marca);

    // estas tres hojas se guardan aparte (ocultas) y se vuelven a crear solas con el próximo movimiento
    [CIRC_HOJA, SIM_HOJA, SIMMOV_HOJA].forEach(function (nombre) {
      const h = ss.getSheetByName(nombre);
      if (!h || h.getLastRow() < 2) return;
      const vieja = ss.getSheetByName(nombre + REINI_SUFIJO);
      if (vieja) ss.deleteSheet(vieja);
      h.setName(nombre + REINI_SUFIJO);
      h.hideSheet();
      vaciadas.push(nombre);
    });

    // altas y códigos propios (los días de relevamiento quedan como estaban)
    const hd = ss.getSheetByName(CIRC_HOJA_DATOS);
    if (hd && hd.getLastRow() >= 2) {
      const copia = [];
      hd.getRange(2, 1, hd.getLastRow() - 1, 2).getValues().forEach(function (r, i) {
        const k = String(r[0]).trim(), vacio = k === 'newUnits' ? '[]' : k === 'extraSiglas' ? '{}' : '';
        if (!vacio || String(r[1]) === vacio) return;
        copia.push([k, String(r[1]), ahora, usuario]);
        hd.getRange(i + 2, 1, 1, 4).setValues([[k, vacio, ahora, usuario]]);
      });
      if (copia.length) {
        const vieja = ss.getSheetByName(CIRC_HOJA_DATOS + REINI_SUFIJO);
        if (vieja) ss.deleteSheet(vieja);
        const h = circ_hojaSimple_(ss, CIRC_HOJA_DATOS + REINI_SUFIJO, CIRC_CAB_DATOS, true);
        circ_agregarFilas_(h, copia);
        h.hideSheet();
      }
    }

    // siglas inventadas en el panel (las que vienen de los Excel quedan)
    let siglas = 0;
    const hr = ss.getSheetByName(CAT_HOJA_REF);
    if (hr) {
      const filas = circ_filas_(hr, CAT_CAB_REF.length), quedan = filas.filter(function (r) { return String(r[3]).trim() !== 'PANEL'; });
      siglas = filas.length - quedan.length;
      if (siglas) {
        hr.getRange(2, 1, filas.length, CAT_CAB_REF.length).clearContent();
        if (quedan.length) hr.getRange(2, 1, quedan.length, CAT_CAB_REF.length).setValues(quedan);
      }
    }
    SpreadsheetApp.flush();
    return base_resp_({ ok: true, reinicio: marca, vaciadas: vaciadas, siglas: siglas });
  } catch (e) {
    return base_resp_({ ok: false, error: e.message });
  }
}
