/* =====================================================================
   Configuration.gs  -  Questions et tarifs du formulaire partenaire
   ---------------------------------------------------------------------
   À ajouter comme NOUVEAU fichier dans le projet Apps Script, à côté
   de Code.gs (Fichiers > + > Script > nommer « Configuration »).
   Ce fichier ne modifie rien de l'existant : il ajoute
     - les feuilles « Configuration », « Paramètres » et « Aide » ;
     - le menu « AAMB Formulaire » dans le Google Sheet ;
     - la lecture rapide (avec cache) de la configuration par le site.
   ===================================================================== */

var CFG_SHEET = 'Configuration';
var CFG_PARAMS_SHEET = 'Paramètres';
var CFG_HELP_SHEET = 'Aide';
var CFG_CACHE_KEY = 'config_formulaire_v1';
var CFG_NB_PROPOSITIONS = 25;

var CFG_TYPES = [
  'A - Nouvelle étape (page)', 'B - Titre de bloc', 'C - Texte d\'information', 'D - Sous-titre', 'E - Colonne (côte à côte)', 'F - Paragraphe (texte à lire)',
  '1 - Champ libre', '2 - Texte long', '3 - Email', '4 - Téléphone', '5 - Nombre',
  '6 - Menu déroulant', '7 - Choix unique (boutons)', '8 - Cases à cocher',
  '9 - Montant libre (€)', '10 - Quantité payante', '11 - Liste de personnes'
];
var CFG_HEADERS = ['Question / Titre', 'Type de réponse', 'Obligatoire', 'Prix unitaire (€)', 'Quantité max',
  'Texte d\'aide (sous la question)', 'Visible seulement si la question…', '…a pour réponse',
  'Libellé court (récap et bon de commande)', 'Sur le bon de commande', 'Identifiant (ne pas modifier)'];
var CFG_COL = { q: 1, type: 2, req: 3, price: 4, max: 5, info: 6, condId: 7, condVal: 8, short: 9, bc: 10, id: 11, opt: 12 };

var CFG_PARAMS = [
  ['titre', 'Titre affiché en haut du formulaire'],
  ['sousTitre', 'Sous-titre du formulaire'],
  ['nomEvenement', 'Nom de l\'événement (bon de commande)'],
  ['lieuDates', 'Lieu et dates (bon de commande)'],
  ['adresseLieu', 'Adresse du lieu (affichée en haut du formulaire)'],
  ['association', 'Nom de l\'association (pied du bon de commande)'],
  ['emailContact', 'Email de contact affiché'],
  ['emailCopie', 'Email(s) en copie des inscriptions (plusieurs : séparer par des virgules)'],
  ['repasInclusMercredi', 'Repas inclus par emplacement - mercredi midi'],
  ['repasInclusJeudi', 'Repas inclus par emplacement - jeudi midi'],
  ['galaInclus', 'Soirées de gala incluses par emplacement'],
  ['prixDocsSansStand', 'Documents publicitaires : prix SANS emplacement (€)'],
  ['orgsHumanitaires', 'Organisations humanitaires au tarif préférentiel (séparer par des points-virgules)'],
  ['prixStandHumanitaire', 'Tarif préférentiel humanitaire : prix du 1er emplacement (€)'],
  ['remiseAnticipee', 'Remise pour inscription anticipée (€) - 0 = pas de remise'],
  ['dateLimiteRemise', 'Remise accordée pour une inscription AVANT le (date)'],
  ['libelleRemise', 'Libellé de la remise (récap et bon de commande)'],
  ['mentionPaiement', 'Mention de paiement (bon de commande et email)'],
  ['texteCachet', 'Texte de la case cachet (bon de commande)'],
  ['piecesJointes', 'Documents joints à l\'email (fichiers PDF déposés sur GitHub, séparés par des virgules)'],
  ['imageLieu', 'Photo du lieu en haut du formulaire et de l\'email (fichier image déposé sur GitHub, vide = pas de photo)']
];

/* Questions actuelles du formulaire (copie de config-defaut.js) :
   utilisées UNE SEULE FOIS pour remplir la feuille « Configuration ». */
var CFG_DEFAUT = __DEFAUT__;

/* ---------------------------------------------------------------------
   Lecture par le site : appelée par doGet(e) quand e.parameter.action == 'config'
   --------------------------------------------------------------------- */
function cfg_reponseConfig() {
  var json = cfg_lireConfigurationJSON_();
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function cfg_lireConfigurationJSON_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get(CFG_CACHE_KEY);
  if (cached) return cached;
  var cfg;
  try { cfg = cfg_lireConfiguration_(); }
  catch (err) { return JSON.stringify({ error: 'Configuration illisible : ' + err.message }); }
  var json = JSON.stringify(cfg);
  if (json.length < 95000) cache.put(CFG_CACHE_KEY, json, 600); // 10 min ; vidé à chaque modification
  return json;
}

function cfg_lireConfiguration_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  if (!sh || sh.getLastRow() < 2) return { error: 'Feuille Configuration vide', rows: [] };
  var lastCol = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, lastCol).getValues();
  var rows = [], usedIds = {}, newIds = [];
  data.forEach(function (r, i) {
    var q = String(r[CFG_COL.q - 1]).trim();
    var typeLabel = String(r[CFG_COL.type - 1]).trim();
    if (!q && !typeLabel) return;
    var code = typeLabel.split(' - ')[0].trim().toUpperCase();
    var row = { q: q, type: code === 'D' ? 'C' : code };
    if (code === 'D') row.style = 'titre';
    var aide = String(r[CFG_COL.info - 1] || '').trim();
    if (aide) row.info = aide;   // A et B : contenu de la bulle « ? »
    if (/^(1[01]?|[2-9])$/.test(code)) {
      var id = String(r[CFG_COL.id - 1]).trim();
      if (!id) { id = cfg_slug_(q); newIds.push({ line: i + 2, id: id }); }
      var base = id, n = 2; while (usedIds[id]) id = base + n++;
      if (id !== base) newIds.push({ line: i + 2, id: id });
      usedIds[id] = true;
      row.id = id;
      row.req = /^oui$/i.test(String(r[CFG_COL.req - 1]).trim());
      row.price = cfg_nombre_(r[CFG_COL.price - 1]);
      var mx = r[CFG_COL.max - 1]; if (mx !== '' && mx !== null) row.max = Math.round(cfg_nombre_(mx));
      row.info = String(r[CFG_COL.info - 1] || '').trim();
      row.condId = String(r[CFG_COL.condId - 1] || '').trim();
      row.condVal = String(r[CFG_COL.condVal - 1] || '').trim();
      row.short = String(r[CFG_COL.short - 1] || '').trim();
      row.bc = /^oui$/i.test(String(r[CFG_COL.bc - 1]).trim());
      row.options = [];
      for (var k = 0; k < CFG_NB_PROPOSITIONS; k++) {
        var lab = r[CFG_COL.opt - 1 + 2 * k], pr = r[CFG_COL.opt + 2 * k];
        if (lab !== '' && lab !== null) row.options.push({ label: cfg_texteOption_(lab), price: cfg_nombre_(pr) });
      }
    }
    rows.push(row);
  });
  // Identifiants manquants : écrits une fois dans la feuille pour rester stables
  if (newIds.length) {
    newIds.forEach(function (x) { sh.getRange(x.line, CFG_COL.id).setValue(x.id); });
  }
  var params = {};
  var sp = ss.getSheetByName(CFG_PARAMS_SHEET);
  if (sp && sp.getLastRow() > 1) {
    sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(function (p) {
      var key = String(p[2]).trim(); if (!key) return;
      params[key] = typeof p[1] === 'number' ? p[1]
        : (p[1] instanceof Date ? Utilities.formatDate(p[1], Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(p[1]));
    });
  }
  var cfg = { params: params, rows: rows };
  cfg.version = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(cfg))).slice(0, 12);
  return cfg;
}

function cfg_nombre_(v) {
  if (typeof v === 'number') return v;
  var s = String(v === null || v === undefined ? '' : v).replace(/[\s €]/g, '').replace(',', '.');
  var n = parseFloat(s); return isFinite(n) ? n : 0;
}
function cfg_texteOption_(v) {
  // une date ou un nombre saisi dans une proposition reste lisible
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'dd/MM/yyyy');
  return String(v).trim();
}
function cfg_slug_(s) {
  var t = String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim().split(' ').slice(0, 5);
  return t.map(function (w, i) { return i ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase(); }).join('') || 'question';
}

/* ---------------------------------------------------------------------
   Menu dans le Google Sheet
   --------------------------------------------------------------------- */
function cfg_ajouterMenu() {
  SpreadsheetApp.getUi().createMenu('AAMB Formulaire')
    .addItem('✅ Vérifier la configuration', 'cfg_verifier')
    .addItem('🔄 Publier les modifications maintenant', 'cfg_viderCache')
    .addItem('➕ Ajouter les paramètres manquants', 'cfg_completerParametres')
    .addSeparator()
    .addItem('⚙️ Initialiser la configuration (1re fois uniquement)', 'cfg_initialiser')
    .addSeparator()
    .addItem('📋 Resynchroniser le tableau de suivi', 'suivi_resynchroniserTout')
    .addItem('✔️ Valider les participants (sociétés à l\'état 2 et plus)', 'suivi_validerParticipants')
    .addSeparator()
    .addItem('🗄️ Archiver les réponses (nouvelle édition)', 'cfg_archiverReponses')
    .addToUi();
}

/* Nouvelle édition : copie « Feuille 1 » et « Historique » en archive,
   puis vide « Feuille 1 ». Les colonnes se recréent au premier envoi. */
function cfg_archiverReponses() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Feuille 1');
  if (!sh) { ui.alert('Feuille « Feuille 1 » introuvable.'); return; }
  var rep = ui.alert('Archiver les réponses ?', 'Une copie de « Feuille 1 » (et de « Historique ») sera créée, puis « Feuille 1 » sera vidée pour la nouvelle édition. Continuer ?', ui.ButtonSet.YES_NO);
  if (rep !== ui.Button.YES) return;
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm');
  sh.copyTo(ss).setName('Réponses archivées ' + stamp);
  var h = ss.getSheetByName('Historique');
  if (h) h.setName('Historique archivé ' + stamp);
  sh.clear();
  sh.getRange(1, 1, 1, 2).setValues([['token', 'timestamp']]).setFontWeight('bold');
  ui.alert('✅ Réponses archivées dans « Réponses archivées ' + stamp + ' ». « Feuille 1 » est prête pour la nouvelle édition.');
}

function cfg_viderCache() {
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  SpreadsheetApp.getActiveSpreadsheet().toast('Les modifications sont en ligne : le formulaire les affichera au prochain chargement.', 'AAMB Formulaire', 5);
}

/* Déclencheur installé par cfg_initialiser : toute modification des
   feuilles Configuration / Paramètres est publiée immédiatement. */
function cfg_surModification(e) {
  try {
    var name = e && e.range ? e.range.getSheet().getName() : '';
    if (name === CFG_SHEET || name === CFG_PARAMS_SHEET) CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  } catch (err) { /* ignore */ }
}

function cfg_verifier() {
  var ui = SpreadsheetApp.getUi();
  var cfg; try { cfg = cfg_lireConfiguration_(); } catch (err) { ui.alert('Erreur de lecture : ' + err.message); return; }
  var pb = [], ids = {};
  if (!cfg.rows.length) pb.push('La feuille Configuration est vide : utilisez « Initialiser la configuration ».');
  cfg.rows.forEach(function (r) { if (r.id) ids[r.id] = r; });
  if (cfg.rows.length && cfg.rows[0].type !== 'A') pb.push('La première ligne devrait être de type « A - Nouvelle étape (page) ».');
  cfg.rows.forEach(function (r, i) {
    var where = 'Ligne ' + (i + 2) + ' (« ' + (r.q || '').slice(0, 40) + ' ») : ';
    if (!/^([ABCEF]|1[01]?|[2-9])$/.test(r.type)) pb.push(where + 'type de réponse inconnu.');
    if (!r.q && r.type !== 'C' && r.type !== 'E') pb.push(where + 'la question est vide.');
    if (/^[678]$/.test(r.type) && (!r.options || !r.options.length)) pb.push(where + 'aucune proposition de réponse (colonnes L et suivantes).');
    if (r.type === '10' && !r.price) pb.push(where + 'quantité payante sans prix unitaire (colonne D).');
    if (r.condId && !ids[r.condId]) pb.push(where + 'la condition renvoie à un identifiant inexistant : ' + r.condId);
    if (r.condId && ids[r.condId] && ids[r.condId].options && ids[r.condId].options.length &&
      !ids[r.condId].options.some(function (o) { return o.label.toLowerCase() === String(r.condVal).toLowerCase(); }))
      pb.push(where + 'la réponse attendue « ' + r.condVal + ' » ne fait pas partie des propositions de ' + r.condId + '.');
  });
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  ui.alert(pb.length ? 'Points à corriger :\n\n• ' + pb.join('\n• ') : '✅ Configuration correcte. Elle est en ligne.');
}

/* ---------------------------------------------------------------------
   Initialisation (à lancer une seule fois, depuis le menu)
   --------------------------------------------------------------------- */
function cfg_initialiser() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ui = SpreadsheetApp.getUi();
  var sh = ss.getSheetByName(CFG_SHEET);
  var remplacerParams = false;
  if (sh && sh.getLastRow() > 1) {
    var rep = ui.alert('La feuille « Configuration » contient déjà des questions.',
      'Voulez-vous la REMPLACER par les questions d\'origine du formulaire ? (une copie de l\'actuelle sera conservée)', ui.ButtonSet.YES_NO);
    if (rep !== ui.Button.YES) return;
    var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm');
    sh.copyTo(ss).setName(CFG_SHEET + ' (copie ' + stamp + ')');
    var spOld = ss.getSheetByName(CFG_PARAMS_SHEET);
    if (spOld) { spOld.copyTo(ss).setName(CFG_PARAMS_SHEET + ' (copie ' + stamp + ')'); remplacerParams = true; }
    // les anciennes listes déroulantes sont retirées AVANT d'écrire (sinon un nouveau type serait refusé)
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).clearDataValidations();
    sh.clear(); sh.clearConditionalFormatRules();
  }
  if (!sh) sh = ss.insertSheet(CFG_SHEET, 0);

  var nbCols = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  if (sh.getMaxColumns() < nbCols) sh.insertColumnsAfter(sh.getMaxColumns(), nbCols - sh.getMaxColumns());
  var headers = CFG_HEADERS.slice();
  for (var k = 1; k <= CFG_NB_PROPOSITIONS; k++) headers.push('Proposition ' + k, 'Prix ' + k + ' (€)');
  sh.getRange(1, 1, 1, nbCols).setValues([headers]);

  var typeLabel = {}; CFG_TYPES.forEach(function (t) { typeLabel[t.split(' - ')[0]] = t; });
  var values = CFG_DEFAUT.rows.map(function (r) {
    var line = new Array(nbCols).fill('');
    var code = r.type === 'C' && r.style === 'titre' ? 'D' : r.type;
    line[CFG_COL.q - 1] = r.q;
    line[CFG_COL.type - 1] = typeLabel[code] || code;
    line[CFG_COL.info - 1] = r.info || '';
    if (r.id) {
      line[CFG_COL.req - 1] = r.req ? 'Oui' : 'Non';
      line[CFG_COL.price - 1] = r.price || '';
      line[CFG_COL.max - 1] = r.max || '';
      line[CFG_COL.info - 1] = r.info || '';
      line[CFG_COL.condId - 1] = r.condId || '';
      line[CFG_COL.condVal - 1] = r.condVal || '';
      line[CFG_COL.short - 1] = r.short || '';
      line[CFG_COL.bc - 1] = r.bc ? 'Oui' : 'Non';
      line[CFG_COL.id - 1] = r.id;
      (r.options || []).forEach(function (o, i) {
        line[CFG_COL.opt - 1 + 2 * i] = o.label;
        line[CFG_COL.opt + 2 * i] = o.price ? o.price : '';
      });
    }
    return line;
  });
  // Les propositions « 0 », « 1 »… restent du texte
  sh.getRange(2, CFG_COL.opt, 500, nbCols - CFG_COL.opt + 1).setNumberFormat('@');
  for (var c = 0; c < CFG_NB_PROPOSITIONS; c++) sh.getRange(2, CFG_COL.opt + 1 + 2 * c, 500, 1).setNumberFormat('#,##0.00 €');
  sh.getRange(2, 1, values.length, nbCols).setValues(values);
  cfg_miseEnForme_(sh, nbCols);
  cfg_creerParametres_(ss, remplacerParams);
  cfg_creerAide_(ss);

  // Publication automatique à chaque modification
  var existe = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'cfg_surModification'; });
  if (!existe) ScriptApp.newTrigger('cfg_surModification').forSpreadsheet(ss).onEdit().create();
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  ss.setActiveSheet(sh);
  ui.alert('✅ Configuration créée à partir des questions actuelles du formulaire.\n\nToute modification dans les feuilles « Configuration » et « Paramètres » sera prise en compte par le formulaire en ligne. La feuille « Aide » explique chaque colonne.');
}

function cfg_miseEnForme_(sh, nbCols) {
  var maxRows = Math.max(sh.getMaxRows(), 300);
  if (sh.getMaxRows() < maxRows) sh.insertRowsAfter(sh.getMaxRows(), maxRows - sh.getMaxRows());
  sh.setFrozenRows(1); sh.setFrozenColumns(2);
  sh.getRange(1, 1, 1, nbCols).setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold').setWrap(true).setVerticalAlignment('middle');
  sh.getRange(1, CFG_COL.opt, 1, nbCols - CFG_COL.opt + 1).setBackground('#2e5b70');
  sh.getRange(1, CFG_COL.id).setBackground('#7f8c8d');
  sh.setRowHeight(1, 46);
  sh.setColumnWidth(1, 380); sh.setColumnWidth(2, 190); sh.setColumnWidths(3, 3, 95);
  sh.setColumnWidth(6, 220); sh.setColumnWidth(7, 170); sh.setColumnWidth(8, 110); sh.setColumnWidth(9, 200);
  sh.setColumnWidth(10, 105); sh.setColumnWidth(11, 170);
  for (var k = 0; k < CFG_NB_PROPOSITIONS; k++) { sh.setColumnWidth(CFG_COL.opt + 2 * k, 210); sh.setColumnWidth(CFG_COL.opt + 1 + 2 * k, 85); }
  var body = sh.getRange(2, 1, maxRows - 1, nbCols);
  body.setVerticalAlignment('middle').setWrap(true);
  // textes d'aide longs : lignes compactes (texte complet visible en cliquant sur la cellule)
  sh.getRange(2, CFG_COL.info, maxRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.getRange(2, CFG_COL.price, maxRows - 1, 1).setNumberFormat('#,##0.00 €');
  sh.getRange(2, CFG_COL.max, maxRows - 1, 1).setNumberFormat('0');
  sh.getRange(2, CFG_COL.id, maxRows - 1, 1).setFontColor('#7f8c8d').setFontFamily('Consolas');

  var v = SpreadsheetApp.newDataValidation();
  sh.getRange(2, CFG_COL.type, maxRows - 1, 1).setDataValidation(v.requireValueInList(CFG_TYPES, true).setAllowInvalid(false).build());
  var ouiNon = SpreadsheetApp.newDataValidation().requireValueInList(['Oui', 'Non'], true).build();
  sh.getRange(2, CFG_COL.req, maxRows - 1, 1).setDataValidation(ouiNon);
  sh.getRange(2, CFG_COL.bc, maxRows - 1, 1).setDataValidation(ouiNon);
  var nombre = SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(false).setHelpText('Indiquez un nombre (ex. 36 ou 36,50)').build();
  sh.getRange(2, CFG_COL.price, maxRows - 1, 1).setDataValidation(nombre);
  sh.getRange(2, CFG_COL.max, maxRows - 1, 1).setDataValidation(nombre);
  for (var c = 0; c < CFG_NB_PROPOSITIONS; c++) sh.getRange(2, CFG_COL.opt + 1 + 2 * c, maxRows - 1, 1).setDataValidation(nombre);
  var idRange = sh.getRange(2, CFG_COL.id, maxRows - 1, 1);
  sh.getRange(2, CFG_COL.condId, maxRows - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(idRange, true).setAllowInvalid(true).build());

  cfg_appliquerCouleurs(sh);

  var notes = {
    1: 'Le texte de la question tel qu\'il s\'affiche. Pour les lignes A, B, C, D : le titre ou le texte.',
    2: 'Choisissez dans la liste. Changer le type change l\'affichage dans le formulaire.',
    4: 'Pour « 10 - Quantité payante » : prix d\'une unité. Saisir un nombre (36 ou 36,50).',
    5: 'Nombre maximum proposé (menus 0, 1, 2…). Vide = saisie libre.',
    7: 'Facultatif. Identifiant de la question qui conditionne l\'affichage (ex. cocktailParticipation).',
    8: 'Réponse qui fait apparaître la question (ex. Oui).',
    9: 'Texte utilisé dans le récapitulatif et le bon de commande. Vide = la question complète.',
    10: 'Oui = la ligne apparaît sur le bon de commande PDF (si elle a une réponse).',
    11: 'Rempli automatiquement. NE PAS MODIFIER : il relie la question à sa colonne dans la feuille des réponses.'
  };
  Object.keys(notes).forEach(function (c) { sh.getRange(1, +c).setNote(notes[c]); });
  sh.getRange(1, CFG_COL.opt).setNote('Une proposition par colonne. Le prix associé (colonne suivante) est ajouté au total si cette réponse est choisie. Laisser vide si gratuit.');
  try {
    var prot = sh.getRange(2, CFG_COL.id, maxRows - 1, 1).protect().setDescription('Identifiants techniques');
    prot.setWarningOnly(true);
  } catch (err) { /* ignore */ }
}

/* Couleurs des lignes selon le type (étape, bloc, information).
   Le séparateur des formules dépend de la langue du Google Sheet. */
function cfg_compacterTextes() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  sh.getRange(2, CFG_COL.info, sh.getMaxRows() - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.autoResizeRows(2, sh.getMaxRows() - 1);
}

function cfg_appliquerCouleurs(sh) {
  sh = sh || SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var loc = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetLocale() || 'en';
  var sep = /^(en|ja|zh|ko|he|th|hi|ms|fil)/.test(loc) ? ',' : ';';
  var range = sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), sh.getMaxColumns());
  var rule = function (formula, bg, fc, bold) {
    var b = SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula.replace(/,/g, sep)).setBackground(bg).setRanges([range]);
    if (fc) b.setFontColor(fc);
    if (bold) b.setBold(true);
    return b.build();
  };
  sh.setConditionalFormatRules([
    rule('=LEFT($B2,2)="A "', '#0a4c6a', '#ffffff', true),
    rule('=LEFT($B2,2)="B "', '#d6e6ee', '#0a4c6a', true),
    rule('=OR(LEFT($B2,2)="C ",LEFT($B2,2)="D ")', '#fff8e1', '#6d5200', false),
    rule('=LEFT($B2,2)="E "', '#eaf5e6', '#2c5520', true)
  ]);
}

/* Ajout ponctuel (déc. 2026) : mention « destinataire de l'email » dans le bloc
   Contact référent (texte d'information inséré sous le titre + bulle « ? »). */
/* Nombre maximum de représentants saisissables dans le formulaire (ligne id « rep ») */
function cfg_maxParticipants(n) {
  n = Number(n) || 30;
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues();
  var i = ids.findIndex(function (r) { return String(r[0]).trim() === 'rep'; });
  if (i < 0) throw new Error('Ligne « rep » (Représentants) introuvable dans Configuration');
  sh.getRange(i + 2, CFG_COL.max).setValue(n);
  cfg_viderCache();
  Logger.log('Représentants : maximum ' + n + ' (ligne ' + (i + 2) + ')');
}

function cfg_ajoutMentionContact() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  var data = sh.getRange(2, 1, sh.getLastRow() - 1, CFG_COL.id).getValues();
  var i = data.findIndex(function (r) { return String(r[0]).trim() === 'Contact référent pour les journées' && /^B/.test(String(r[1])); });
  if (i < 0) throw new Error('Titre « Contact référent pour les journées » introuvable');
  var ligne = i + 2;
  var titre = CFG_DEFAUT.rows.filter(function (r) { return r.type === 'B' && r.q === 'Contact référent pour les journées'; })[0];
  var idx = CFG_DEFAUT.rows.indexOf(titre), mention = CFG_DEFAUT.rows[idx + 1];
  sh.getRange(ligne, CFG_COL.info).setValue(titre.info);
  var suivante = data[i + 1] ? String(data[i + 1][0]) : '';
  if (suivante.indexOf('IMPORTANT') < 0) {
    sh.insertRowsAfter(ligne, 1);
    var typeC = CFG_TYPES.filter(function (t) { return t.indexOf('C - ') === 0; })[0];
    sh.getRange(ligne + 1, 1, 1, 2).setValues([[mention.q, typeC]]);
  }
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
}

/* Ajoute un fichier à la liste « piecesJointes » de la feuille Paramètres (sans doublon) */
function cfg_ajouterPieceJointe_(nom) {
  var sp = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_PARAMS_SHEET);
  var v = sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues();
  for (var i = 0; i < v.length; i++) {
    if (String(v[i][2]).trim() !== 'piecesJointes') continue;
    var liste = String(v[i][1]).split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(String);
    if (liste.indexOf(nom) >= 0) { Logger.log(nom + ' : déjà dans les pièces jointes'); return; }
    liste.push(nom);
    sp.getRange(i + 2, 2).setValue(liste.join(', '));
    CacheService.getScriptCache().remove(CFG_CACHE_KEY);
    Logger.log('Pièces jointes : ' + liste.join(', '));
    return;
  }
  throw new Error('Paramètre « piecesJointes » introuvable dans Paramètres');
}

/* Déc. 2026 : RIB de l'AAMB joint à chaque email de confirmation */
function cfg_ajoutRIB() { cfg_ajouterPieceJointe_('RIB_AAMB_CM.pdf'); }

/* Supprime de la feuille Configuration la ligne d'une question (par son identifiant) */
function cfg_supprimerQuestion_(id) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  var i = ids.indexOf(id);
  if (i < 0) { Logger.log('Question « ' + id + ' » déjà absente'); return false; }
  sh.deleteRow(i + 2);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log('Question « ' + id + ' » supprimée (ligne ' + (i + 2) + ')');
  return true;
}

/* Déc. 2026 : le champ « Autres personnes présentes sur le stand » ne sert plus */
function cfg_retirerAutresPersonnes() { cfg_supprimerQuestion_('otherPeople'); }

/* Uniformise « Prénom NOM » → « NOM Prénom » dans les questions et textes d'aide */
function cfg_uniformiserNoms() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var n = 0;
  [CFG_COL.q, CFG_COL.info].forEach(function (c) {
    var rg = sh.getRange(2, c, sh.getLastRow() - 1, 1), v = rg.getValues();
    v.forEach(function (r) { var t = String(r[0]); var u = t.replace(/Pr[ée]nom\s+(et\s+)?NOM/g, 'NOM Prénom').replace(/NOM\s+et\s+Pr[ée]nom/g, 'NOM Prénom'); if (u !== t) { r[0] = u; n++; } });
    rg.setValues(v);
  });
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log('NOM Prénom : ' + n + ' texte(s) modifié(s)');
}

/* Remet les textes du bloc « Droit à l'image » (titre, encadré, case) à ceux du code */
function cfg_majDroitImage() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  var i = ids.indexOf('droitImage');
  if (i < 0) { cfg_ajoutDroitImage(); return; }
  var ligne = i + 2;
  var j = CFG_DEFAUT.rows.map(function (r) { return r.id; }).indexOf('droitImage');
  var b = CFG_DEFAUT.rows[j - 2], c = CFG_DEFAUT.rows[j - 1], k = CFG_DEFAUT.rows[j];
  sh.getRange(ligne - 2, CFG_COL.info).setValue(b.info || '');
  sh.getRange(ligne - 1, CFG_COL.q).setValue(c.q);
  sh.getRange(ligne, CFG_COL.opt).setValue(k.options[0].label);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log("Droit à l'image : textes mis à jour (lignes " + (ligne - 2) + ' à ' + ligne + ')');
}

/* Ajout ponctuel (déc. 2026) : bloc « Droit à l'image (RGPD) » avec case obligatoire,
   inséré juste après la case « reglementAccepte ». Sans effet s'il existe déjà. */
function cfg_ajoutDroitImage() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  if (ids.indexOf('droitImage') >= 0) { Logger.log("Droit à l'image : déjà présent"); return; }
  var apres = ids.indexOf('reglementAccepte');
  if (apres < 0) throw new Error('Ligne reglementAccepte introuvable');
  var ligneApres = apres + 2;
  var i0 = CFG_DEFAUT.rows.map(function (r) { return r.id; }).indexOf('droitImage');
  var nouvelles = CFG_DEFAUT.rows.slice(i0 - 2, i0 + 1);           // titre B, texte C, case à cocher
  var nbCols = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  var typeLabel = {}; CFG_TYPES.forEach(function (t) { typeLabel[t.split(' - ')[0]] = t; });
  var values = nouvelles.map(function (r) {
    var line = new Array(nbCols).fill('');
    line[CFG_COL.q - 1] = r.q; line[CFG_COL.type - 1] = typeLabel[r.type] || r.type; line[CFG_COL.info - 1] = r.info || '';
    if (r.id) { line[CFG_COL.req - 1] = r.req ? 'Oui' : 'Non'; line[CFG_COL.short - 1] = r.short || ''; line[CFG_COL.bc - 1] = r.bc ? 'Oui' : 'Non'; line[CFG_COL.id - 1] = r.id; }
    (r.options || []).forEach(function (o, k) { line[CFG_COL.opt - 1 + k * 2] = o.label; if (o.price) line[CFG_COL.opt + k * 2] = o.price; });
    return line;
  });
  sh.insertRowsAfter(ligneApres, values.length);
  sh.getRange(ligneApres + 1, 1, values.length, nbCols).setValues(values);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  Logger.log("Droit à l'image : " + values.length + ' lignes ajoutées après la ligne ' + ligneApres);
}

/* Ajout ponctuel (déc. 2026) : bloc « Contact référent pour les journées »
   inséré juste après la ligne decisionMakerEmail, sans toucher au reste. */
function cfg_ajoutContactJournees() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CFG_SHEET);
  var ids = sh.getRange(2, CFG_COL.id, sh.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); });
  if (ids.indexOf('dayContactName') >= 0) { try { ss.toast('Le bloc Contact référent existe déjà.', 'AAMB Formulaire', 5); } catch (e) {} return; }
  var apres = ids.indexOf('decisionMakerEmail');
  if (apres < 0) throw new Error('Ligne decisionMakerEmail introuvable');
  var ligneApres = apres + 2;
  var nouvelles = CFG_DEFAUT.rows.filter(function (r) { return r.id === 'dayContactName' || r.id === 'dayContactPhone' || r.id === 'dayContactEmail' || (r.type === 'B' && r.q === 'Contact référent pour les journées'); });
  var nbCols = CFG_COL.opt - 1 + CFG_NB_PROPOSITIONS * 2;
  var typeLabel = {}; CFG_TYPES.forEach(function (t) { typeLabel[t.split(' - ')[0]] = t; });
  var values = nouvelles.map(function (r) {
    var line = new Array(nbCols).fill('');
    line[CFG_COL.q - 1] = r.q; line[CFG_COL.type - 1] = typeLabel[r.type] || r.type; line[CFG_COL.info - 1] = r.info || '';
    if (r.id) { line[CFG_COL.req - 1] = r.req ? 'Oui' : 'Non'; line[CFG_COL.short - 1] = r.short || ''; line[CFG_COL.bc - 1] = r.bc ? 'Oui' : 'Non'; line[CFG_COL.id - 1] = r.id; }
    return line;
  });
  sh.insertRowsAfter(ligneApres, values.length);
  sh.getRange(ligneApres + 1, 1, values.length, nbCols).setValues(values);
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  try { ss.toast(values.length + ' lignes ajoutées après la ligne ' + ligneApres + '.', 'AAMB Formulaire', 5); } catch (e) {}
}

/* Ajoute à la feuille Paramètres les lignes nouvelles, sans toucher aux valeurs existantes */
function cfg_completerParametres() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sp = ss.getSheetByName(CFG_PARAMS_SHEET);
  if (!sp) { cfg_creerParametres_(ss, false); return; }
  var cles = sp.getLastRow() > 1 ? sp.getRange(2, 3, sp.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  var ajout = CFG_PARAMS.filter(function (p) { return cles.indexOf(p[0]) < 0; })
    .map(function (p) { return [p[1], CFG_DEFAUT.params[p[0]] !== undefined ? CFG_DEFAUT.params[p[0]] : '', p[0]]; });
  if (ajout.length) {
    var start = sp.getLastRow() + 1;
    sp.getRange(start, 2, ajout.length, 1).setNumberFormat('@');
    sp.getRange(start, 1, ajout.length, 3).setValues(ajout);
    sp.getRange(start, 3, ajout.length, 1).setFontColor('#7f8c8d').setFontFamily('Consolas');
  }
  CacheService.getScriptCache().remove(CFG_CACHE_KEY);
  try { ss.toast(ajout.length ? ajout.length + ' paramètre(s) ajouté(s) : ' + ajout.map(function (a) { return a[0]; }).join(', ') : 'Aucun paramètre manquant.', 'AAMB Formulaire', 6); } catch (e) { /* exécution depuis l\'éditeur */ }
}

function cfg_creerParametres_(ss, remplacer) {
  var sp = ss.getSheetByName(CFG_PARAMS_SHEET);
  if (!sp) sp = ss.insertSheet(CFG_PARAMS_SHEET, 1);
  var existants = {};
  if (!remplacer && sp.getLastRow() > 1) sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(function (r) { if (r[2]) existants[r[2]] = r[1]; });
  sp.clear();
  sp.getRange(1, 1, 1, 3).setValues([['Paramètre', 'Valeur', 'Clé (ne pas modifier)']])
    .setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold');
  var rows = CFG_PARAMS.map(function (p) { return [p[1], existants[p[0]] !== undefined ? existants[p[0]] : CFG_DEFAUT.params[p[0]], p[0]]; });
  sp.getRange(2, 2, rows.length, 1).setNumberFormat('@');   // la date limite reste lisible (2027-05-01)
  sp.getRange(2, 1, rows.length, 3).setValues(rows);
  sp.setColumnWidth(1, 380); sp.setColumnWidth(2, 420); sp.setColumnWidth(3, 170);
  sp.getRange(2, 3, rows.length, 1).setFontColor('#7f8c8d').setFontFamily('Consolas');
  sp.getRange(2, 2, rows.length, 1).setWrap(true);
  sp.setFrozenRows(1);
}

function cfg_creerAide_(ss) {
  var sa = ss.getSheetByName(CFG_HELP_SHEET);
  if (!sa) sa = ss.insertSheet(CFG_HELP_SHEET, 2);
  sa.clear();
  var t = [
    ['MODE D\'EMPLOI - Modifier le formulaire sans toucher au code', ''],
    ['', ''],
    ['Principe', 'Chaque ligne de la feuille « Configuration » est un élément du formulaire, dans l\'ordre d\'affichage. Pour déplacer une question : couper la ligne entière et l\'insérer ailleurs. Les modifications sont en ligne immédiatement (au plus tard 10 minutes ; menu AAMB Formulaire > Publier pour forcer).'],
    ['Après chaque modification', 'Menu AAMB Formulaire > Vérifier la configuration : signale les oublis (proposition manquante, prix absent…).'],
    ['', ''],
    ['TYPES DE LIGNES', ''],
    ['A - Nouvelle étape (page)', 'Commence une nouvelle page du formulaire. Le texte devient le titre de la page et de l\'étape.'],
    ['B - Titre de bloc', 'Commence un encadré dans la page, avec ce titre.'],
    ['C - Texte d\'information', 'Affiche un encadré jaune d\'information (pas de réponse).'],
    ['D - Sous-titre', 'Affiche un petit titre en gras (pas de réponse).'],
    ['F - Paragraphe (texte à lire)', 'Texte simple à lire (règlement, informations). Une ligne vide = nouveau paragraphe ; une ligne commençant par « - » = liste à puces ; « MOT : » en début de ligne s\'affiche en gras. Une étape (A) ne contenant que des paragraphes forme une page de lecture.'],
    ['E - Colonne (côte à côte)', 'Commence une colonne dans le bloc : les questions qui suivent s\'affichent dans cette colonne, à côté de la colonne précédente (ex. mercredi à gauche, jeudi à droite). Le texte devient le titre de la colonne. Le bloc suivant (B) termine les colonnes.'],
    ['1 - Champ libre', 'Texte court (nom, ville…).'],
    ['2 - Texte long', 'Texte sur plusieurs lignes (adresse…).'],
    ['3 - Email / 4 - Téléphone', 'Comme un champ libre, avec contrôle du format pour l\'email.'],
    ['5 - Nombre', 'Un nombre non facturé. Si « Quantité max » est rempli : menu 0, 1, 2… jusqu\'au maximum.'],
    ['6 - Menu déroulant', 'Liste de choix (une seule réponse). Propositions en colonnes L, N, P… ; prix éventuel juste à droite de chaque proposition.'],
    ['7 - Choix unique (boutons)', 'Comme le menu déroulant, mais avec des boutons (idéal pour Oui / Non).'],
    ['8 - Cases à cocher', 'Plusieurs réponses possibles. Chaque case cochée ajoute son prix éventuel.'],
    ['9 - Montant libre (€)', 'La personne saisit un montant, ajouté au total (participations financières).'],
    ['10 - Quantité payante', 'Menu 0 à « Quantité max » ; montant = quantité × « Prix unitaire ».'],
    ['11 - Liste de personnes', 'Bloc « NOM / Téléphone / Email » répétable. « Quantité max » = nombre de personnes maximum.'],
    ['', ''],
    ['COLONNES', ''],
    ['Bulle « ? »', 'Sur une ligne A (étape) ou B (bloc), le texte de la colonne « Texte d\'aide » s\'affiche dans une bulle quand on clique sur le « ? » à droite du titre. Mêmes règles de mise en forme que les paragraphes.'],
    ['Obligatoire', 'Oui = impossible de passer à l\'étape suivante sans répondre.'],
    ['Prix', 'Toujours un nombre (36 ou 36,50), sans écrire « € ». Le format euro s\'affiche tout seul. Les prix servent au total affiché, au récapitulatif et aux bons de commande.'],
    ['Visible seulement si…', 'Permet d\'afficher une question seulement selon une réponse précédente. Ex. : « Quel montant ? » visible si cocktailParticipation a pour réponse Oui.'],
    ['Libellé court', 'Texte court utilisé dans le récapitulatif et le bon de commande.'],
    ['Sur le bon de commande', 'Oui = la ligne figure sur le PDF quand elle a une réponse. Les lignes de la 1re étape marquées Oui forment l\'encadré client.'],
    ['Identifiant', 'Créé automatiquement pour une nouvelle question. Ne jamais le modifier : il relie la question à sa colonne dans la feuille des réponses.'],
    ['', ''],
    ['RÈGLES PARTICULIÈRES', '(gérées par le code, à ne pas renommer)'],
    ['boothSpaces', 'Nombre d\'emplacements = premier nombre écrit dans la proposition choisie (« 2 emplacements… » = 2). Il détermine les repas et soirées inclus (feuille Paramètres).'],
    ['wedIncludedMeals / thuIncludedMeals / galaFreeEntries', 'Maximum = nombre d\'emplacements × valeur de la feuille Paramètres.'],
    ['adDocuments', 'Sans emplacement, le prix de la réponse payante est remplacé par « Documents publicitaires : prix SANS emplacement » (Paramètres).'],
    ['Tarif humanitaire', 'Feuille Paramètres : si le nom de la société contient l\'une des organisations listées (majuscules, accents et apostrophes ignorés), le 1er emplacement est facturé au tarif préférentiel, les suivants au tarif normal, sans remise anticipée. Vider la liste pour supprimer ce tarif.'],
    ['Remise anticipée', 'Feuille Paramètres : si la date de PREMIÈRE inscription est antérieure à la date limite, la remise est déduite du total (jamais plus que le total). Mettre 0 pour la supprimer.'],
    ['', ''],
    ['Nouvelle édition', 'Menu AAMB Formulaire > Archiver les réponses : copie les réponses dans une feuille d\'archive et vide « Feuille 1 ».'],
    ['Attention', 'Supprimer une question ne supprime pas sa colonne dans la feuille des réponses (les anciennes réponses sont conservées). Une nouvelle question crée automatiquement sa colonne au premier envoi.']
  ];
  sa.getRange(1, 1, t.length, 2).setValues(t).setWrap(true).setVerticalAlignment('top');
  sa.setColumnWidth(1, 300); sa.setColumnWidth(2, 720);
  sa.getRange(1, 1).setFontSize(14).setFontWeight('bold').setFontColor('#0a4c6a');
  t.map(function (l, i) { return /^[A-ZÈÉ ]{6,}$/.test(l[0]) ? i + 1 : 0; }).filter(Boolean).forEach(function (r) { sa.getRange(r, 1, 1, 2).setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold'); });
  sa.getRange(3, 1, t.length - 2, 1).setFontWeight('bold');
}
