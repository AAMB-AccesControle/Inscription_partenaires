/* =====================================================================
   Suivi.gs — Report automatique des inscriptions dans le tableau de suivi
   « Récapitulatif JTB 2027 » (feuille « Retours des Convention  2027 »).

   - À chaque inscription ou modification, la ligne du partenaire est créée
     ou mise à jour (repérée par la colonne « Clé formulaire »).
   - Seules les colonnes alimentées par le formulaire sont écrites :
     N° Stand, N° ordre, Questions reçues, Placement, Trésorerie (si saisie à la
     main), Remarque… restent intactes.
   - Menu « AAMB Formulaire » → « Resynchroniser le tableau de suivi » : refait
     toutes les lignes à partir de « Feuille 1 ».

   Pour une autre édition : changer SUIVI_ID_DEFAUT / SUIVI_FEUILLE_DEFAUT, ou
   renseigner les propriétés du script SUIVI_ID et SUIVI_FEUILLE.
   ===================================================================== */

const SUIVI_ID_DEFAUT = '1MW1HzBl027UGr59wONRgYjOn7iZ-6miXNLXReVQ9MFM';
const SUIVI_FEUILLE_DEFAUT = 'Retours des Convention  2027';
const SUIVI_FEUILLE_GID = 695851677;   // identifiant interne de l'onglet : il ne change pas quand on le renomme
/* Ligne technique masquée (tout en haut) : un identifiant fixe par colonne.
   Le script ne lit QUE cette ligne : les titres visibles peuvent être renommés librement.
   Sans elle (ancien tableau), il se repère sur les titres de la ligne 2 et la crée au 1er passage. */
const SUIVI_MARQUEUR = '§CLÉS';
let SUIVI_L = { cle: 0, groupe: 1, entete: 2, debut: 3 };   // mis à jour par suivi_disposition_()

/* Colonnes ajoutées au tableau d'origine : [groupe (ligne 1), intitulés…, placées après l'intitulé]  */
const SUIVI_AJOUTS = [
  { apres: 'n° Tel F', groupe: 'Contact journées', titres: ['Prénom NOM <E-mail> CJ', 'n° Tel CJ'] },
  { avant: 'Mercredi R', groupe: 'Repas Midi\n(inclus)', titres: ['Mercredi I', 'Jeudi I'], total: true },
  { apres: 'A payer G', groupe: 'Végétaliens', titres: ['Mercredi V', 'Jeudi V', 'Terroir V', 'Gala V'], total: true },
  { fin: true, groupe: 'FORMULAIRE EN LIGNE', titres: ['Autres participants', 'Humanitaire', 'Remise anticipée', 'Dernière modif.', 'Lien modification', 'Clé formulaire'] }
];

/* Colonne « État de l'inscription » : liste déroulante ; « 1 - … » posé automatiquement
   à la création de la ligne par le formulaire (jamais modifié ensuite par le script). */
const SUIVI_CLE_ETAT = "Etat de l'inscription";
const SUIVI_ETATS = [
  ['1 - Inscription en ligne', '#fde2e1'],
  ['2 - Bon de commande signé et retourné', '#fff2cc'],
  ['3 - Inscription transmise au trésorier', '#dbe8fb'],
  ['4 - Facture payée partiellement', '#e6dcf5'],
  ['5 - Facture payée entièrement', '#d9ead3']
];

function suivi_config_() {
  const p = PropertiesService.getScriptProperties();
  return { id: p.getProperty('SUIVI_ID') || SUIVI_ID_DEFAUT, feuille: p.getProperty('SUIVI_FEUILLE') || SUIVI_FEUILLE_DEFAUT,
           gid: Number(p.getProperty('SUIVI_GID') || SUIVI_FEUILLE_GID) };
}

function suivi_norm_(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }
function suivi_num_(v) { const n = parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.\-]/g, '')); return isNaN(n) ? 0 : n; }
function suivi_oui_(v) { return /^oui/i.test(String(v || '').trim()) ? 1 : 0; }
function suivi_tel_(v) { const s = String(v == null ? '' : v).trim(); return s ? "'" + s : ''; }
function suivi_personne_(nom, email) {
  nom = String(nom || '').trim(); email = String(email || '').trim();
  if (!nom && !email) return '';
  return email ? (nom + ' <' + email + '>').trim() : nom;
}

/* Feuille de suivi + carte des colonnes (intitulé normalisé → n° de colonne) */
function suivi_ouvrir_() {
  const c = suivi_config_();
  const ss = SpreadsheetApp.openById(c.id);
  // 1) par identifiant d'onglet (résiste au renommage), 2) par nom
  const sh = ss.getSheets().filter(s => s.getSheetId() === c.gid)[0] || ss.getSheetByName(c.feuille);
  if (!sh) throw new Error('Onglet du tableau de suivi introuvable (gid ' + c.gid + ' / « ' + c.feuille + ' »)');
  return sh;
}

function suivi_disposition_(sh) {
  const zone = sh.getRange(1, 1, 4, Math.min(15, sh.getLastColumn())).getValues();
  const k = zone.findIndex(r => r.some(x => String(x).trim() === SUIVI_MARQUEUR));
  SUIVI_L = k >= 0 ? { cle: k + 1, groupe: k + 2, entete: k + 3, debut: k + 4 } : { cle: 0, groupe: 1, entete: 2, debut: 3 };
  return SUIVI_L;
}

/* Crée la ligne technique (une seule fois) à partir des titres actuels */
function suivi_creerLigneCles_(sh) {
  if (suivi_disposition_(sh).cle) return false;
  const w = sh.getLastColumn();
  const titres = sh.getRange(2, 1, 1, w).getValues()[0];
  sh.insertRowBefore(1);
  titres[0] = SUIVI_MARQUEUR;
  sh.getRange(1, 1, 1, w).setValues([titres.map(t => suivi_texte_(String(t).replace(/\s+/g, ' ').trim()))])
    .setFontColor('#9e9e9e').setFontSize(8).setFontWeight('normal').setBackground('#eeeeee').setWrap(false);
  try { sh.setFrozenRows(3); } catch (e) { /* figeage impossible (cellules fusionnées) : sans effet sur la synchro */ }
  sh.hideRows(1);
  try {
    const pr = sh.getRange(1, 1, 1, sh.getMaxColumns()).protect();
    pr.setDescription('Identifiants techniques du formulaire (ne pas modifier)').setWarningOnly(true);
  } catch (e) { /* protection facultative */ }
  suivi_disposition_(sh);
  return true;
}

function suivi_colonnes_(sh) {
  suivi_disposition_(sh);
  const entetes = sh.getRange(SUIVI_L.cle || SUIVI_L.entete, 1, 1, sh.getLastColumn()).getValues()[0];
  const map = {};
  entetes.forEach((h, i) => { const k = suivi_norm_(h); if (k && !map[k]) map[k] = i + 1; });
  return map;
}

/* Ligne « Totaux » (dans l'une des premières colonnes) : les données s'arrêtent 2 lignes au-dessus */
function suivi_ligneTotaux_(sh) {
  const b = sh.getRange(1, 1, sh.getLastRow(), Math.min(8, sh.getLastColumn())).getValues();
  for (let i = SUIVI_L.debut; i < b.length; i++) if (b[i].some(x => /^totaux?$/i.test(String(x).trim()))) return i + 1;
  return 0;
}

/* ---------------------------------------------------------------------
   Mise en place (une fois) : ajoute les colonnes manquantes, idempotent
   --------------------------------------------------------------------- */
function suivi_preparer() {
  const sh = suivi_ouvrir_();
  const ajoutees = [];
  if (suivi_creerLigneCles_(sh)) ajoutees.push('ligne technique masquée');
  SUIVI_AJOUTS.forEach(a => {
    let map = suivi_colonnes_(sh);
    if (map[suivi_norm_(a.titres[0])]) return;               // déjà en place
    const ref = a.fin ? sh.getLastColumn() : map[suivi_norm_(a.apres || a.avant)];
    if (!ref) throw new Error('Colonne de référence introuvable : ' + (a.apres || a.avant));
    const n = a.titres.length;
    let col;
    if (a.apres || a.fin) { sh.insertColumnsAfter(ref, n); col = ref + 1; } else { sh.insertColumnsBefore(ref, n); col = ref; }
    const g = sh.getRange(SUIVI_L.groupe, col, 1, n);
    try { g.breakApart(); } catch (e) { /* rien à défusionner */ }
    g.clearContent();
    sh.getRange(SUIVI_L.groupe, col).setValue(a.groupe);
    if (n > 1) g.merge();
    g.setHorizontalAlignment('center').setFontWeight('bold').setWrap(true);
    sh.getRange(SUIVI_L.entete, col, 1, n).setValues([a.titres]).setFontWeight('bold').setWrap(true).setHorizontalAlignment('center');
    if (SUIVI_L.cle) sh.getRange(SUIVI_L.cle, col, 1, n).setValues([a.titres]).setFontColor('#9e9e9e').setFontSize(8).setFontWeight('normal').setBackground('#eeeeee');
    const tot = suivi_ligneTotaux_(sh);
    if (tot) {
      const last = tot - 2;
      const f = a.titres.map((t, i) => {
        if (!a.total) return '';
        const L = suivi_lettre_(col + i);
        return '=SUM(' + L + SUIVI_L.debut + ':' + L + last + ')';
      });
      sh.getRange(tot, col, 1, n).setValues([f]);
    }
    ajoutees.push(a.groupe.replace(/\n/g, ' ') + ' (' + n + ')');
  });
  suivi_preparerEtat_(sh, ajoutees);
  // Colonnes techniques de fin : lien en largeur raisonnable, clé discrète
  const map = suivi_colonnes_(sh);
  if (map[suivi_norm_('Clé formulaire')]) sh.getRange(1, map[suivi_norm_('Clé formulaire')], sh.getMaxRows(), 1).setFontColor('#9e9e9e');
  if (map[suivi_norm_('Remise anticipée')]) sh.getRange(SUIVI_L.debut, map[suivi_norm_('Remise anticipée')], 200, 1).setNumberFormat('#,##0 "€"');
  if (map[suivi_norm_('Dernière modif.')]) sh.getRange(SUIVI_L.debut, map[suivi_norm_('Dernière modif.')], 200, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  Logger.log(ajoutees.length ? 'Colonnes ajoutées : ' + ajoutees.join(', ') : 'Colonnes déjà en place');
  return ajoutees;
}

function suivi_preparerEtat_(sh, ajoutees) {
  let map = suivi_colonnes_(sh);
  let col = map[suivi_norm_(SUIVI_CLE_ETAT)];
  if (!col && SUIVI_L.cle) {
    // colonne ajoutée à la main : repérée par son titre (« État… ») et identifiée dans la ligne technique
    const t = sh.getRange(SUIVI_L.entete, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => suivi_norm_(x).normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    const g = sh.getRange(SUIVI_L.groupe, 1, 1, sh.getLastColumn()).getValues()[0]
      .map(x => suivi_norm_(x).normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    let i = t.findIndex(x => /^etat/.test(x));
    if (i < 0) i = g.findIndex(x => /^etat/.test(x));
    if (i < 0) return;
    col = i + 1;
    sh.getRange(SUIVI_L.cle, col).setValue(SUIVI_CLE_ETAT).setFontColor('#9e9e9e').setFontSize(8).setBackground('#eeeeee');
    ajoutees.push("clé « État de l'inscription »");
  }
  if (!col) return;
  const tot = suivi_ligneTotaux_(sh);
  const fin = tot ? tot - 2 : SUIVI_L.debut + 99;
  const zone = sh.getRange(SUIVI_L.debut, col, fin - SUIVI_L.debut + 1, 1);
  zone.setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(SUIVI_ETATS.map(e => e[0]), true).setAllowInvalid(false)
    .setHelpText("Choisir l'état d'avancement de l'inscription").build());
  // Couleur selon l'état (on remplace seulement nos propres règles sur cette colonne)
  const regles = sh.getConditionalFormatRules().filter(r => !r.getRanges().some(rg => rg.getColumn() === col && rg.getNumColumns() === 1));
  SUIVI_ETATS.forEach(e => regles.push(SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(e[0]).setBackground(e[1]).setRanges([zone]).build()));
  sh.setConditionalFormatRules(regles);
}

function suivi_lettre_(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

/* ---------------------------------------------------------------------
   Traduction d'une inscription (clé → valeur, comme dans « Feuille 1 »)
   en cellules du tableau de suivi (intitulé → valeur)
   --------------------------------------------------------------------- */
function suivi_cellules_(d, P, ligne) {
  const v = k => (d[k] == null ? '' : d[k]);
  const avecAutre = (k, ko) => { const a = String(v(k)).trim(), b = String(v(ko)).trim(); return b ? (a ? a + ' : ' : '') + b : a; };
  const stands = suivi_num_((String(v('boothSpaces')).match(/\d+/) || [0])[0]);
  const montantDocs = suivi_oui_(v('adDocuments')) ? (stands > 0 ? (P.prixDocsAvecStand || 250) : (suivi_num_(P.prixDocsSansStand) || 500)) : 0;
  const montant = (o, m) => suivi_oui_(v(o)) ? suivi_num_(v(m)) : 0;
  const montage = String(v('setupTime')).toLowerCase();
  const remise = String(v('prizeDistribution')).toLowerCase();

  const c = {
    'Raison sociale': String(v('companyName')).replace(/\./g, '').replace(/\s+/g, ' ').trim(),
    'Domaine': avecAutre('quality', 'qualityOther'),
    'Secteur': avecAutre('sector', 'sectorOther'),
    'Prénom NOM <E-mail> RD': suivi_personne_(v('decisionMakerName'), v('decisionMakerEmail')),
    'n° Tel RD': suivi_tel_(v('decisionMakerPhone')),
    'Adresse de facturation': v('billingAddress'),
    'Prénom NOM <E-mail> F': suivi_personne_(v('billingContactName'), v('billingContactEmail')),
    'n° Tel F': suivi_tel_(v('billingContactPhone')),
    'Prénom NOM <E-mail> CJ': suivi_personne_(v('dayContactName'), v('dayContactEmail')),
    'n° Tel CJ': suivi_tel_(v('dayContactPhone')),
    '3m': stands,
    'Amont Oui : 1 Non : 0': suivi_oui_(v('delivery')),
    'Mardi M': /mardi/.test(montage) ? 1 : 0,
    'Mercredi M': /mercredi/.test(montage) ? 1 : 0,
    'Nb B': suivi_num_(v('badges')),
    'Coktail': montant('cocktailParticipation', 'cocktailAmount'),
    'Pause': montant('pauseParticipation', 'pauseAmount'),
    'Terroir1': montant('terroirParticipation', 'terroirAmount'),
    'Gala': montant('galaParticipation', 'galaAmount'),
    'Etudiants': montant('studentFeesParticipation', 'studentFeesAmount'),
    'Mercredi I': suivi_num_(v('wedIncludedMeals')),
    'Jeudi I': suivi_num_(v('thuIncludedMeals')),
    'Mercredi R': suivi_num_(v('lunchWednesday')),
    'Jeudi R': suivi_num_(v('lunchThursday')),
    'Terroir2': suivi_num_(v('terroirDinner')),
    'Gratuit': suivi_num_(v('galaFreeEntries')),
    'A payer G': suivi_num_(v('galaExtraEntries')),
    'Mercredi V': suivi_num_(v('wedVegan')),
    'Jeudi V': suivi_num_(v('thuVegan')),
    'Terroir V': suivi_num_(v('terroirVegan')),
    'Gala V': suivi_num_(v('galaVegan')),
    'Avec stand = 250 sans stand = 500': montantDocs,
    'Sacoches': suivi_oui_(v('provideBags')),
    'Blocs-Notes': suivi_oui_(v('provideNotepads')),
    'Stylos': suivi_oui_(v('providePens')),
    'Q/R 1': suivi_oui_(v('knowledgeQuestions')),
    'Nb de lots': suivi_oui_(v('providePrize')),
    'valeur approx': suivi_oui_(v('providePrize')) ? suivi_num_(v('prizeValue')) : 0,
    'Particip. Financière': montant('prizeParticipation', 'prizeParticipationAmount'),
    'Non = 0 Oui = 1': suivi_oui_(v('standGame')),
    'Jeu = 1 Gala = 2': /gala/.test(remise) ? 2 : (/pause|jeu/.test(remise) ? 1 : ''),
    'Non = 0 Oui = 119': suivi_oui_(v('workshopInterest')),
    'Théme': v('workshopTheme'),
    'Montant calculé': suivi_num_(v('montantTotal')),
    'Date Enregistrement': suivi_date_(v('dateInscription') || v('timestamp')),
    'Humanitaire': suivi_humanitaire_(v('companyName'), P) ? 'Oui' : '',
    'Remise anticipée': suivi_num_(v('remiseAnticipee')),
    'Dernière modif.': suivi_date_(v('timestamp')),
    'Lien modification': v('token') ? FORM_URL + '?token=' + encodeURIComponent(v('token')) : '',
    'Clé formulaire': v('token')
  };

  // Participants : 5 colonnes dans le tableau, les suivants vont dans « Autres participants »
  const reps = [];
  for (let i = 1; i <= 20; i++) {
    const nom = String(v('repName' + i)).trim(), mail = String(v('repEmail' + i)).trim(), tel = String(v('repPhone' + i)).trim();
    if (nom || mail || tel) reps.push({ nom: nom, mail: mail, tel: tel });
  }
  const telP = ['n° Tel P1', 'n° Tel P2', 'n° Tel5', 'n° Tel P4', 'n° Tel P5'];
  for (let i = 0; i < 5; i++) {
    const r = reps[i] || {};
    c['Prénom NOM <E-mail> P' + (i + 1)] = suivi_personne_(r.nom, r.mail);
    c[telP[i]] = suivi_tel_(r.tel);
  }
  c['Nb P'] = reps.length;
  const autres = reps.slice(5).map(r => suivi_personne_(r.nom, r.mail) + (r.tel ? ' ' + r.tel : ''));
  if (String(v('otherPeople')).trim()) autres.push(String(v('otherPeople')).trim());
  c['Autres participants'] = autres.join('\n');
  return c;
}

/* Texte forcé (apostrophe) : évite qu'un téléphone perde son 0 ou qu'un texte devienne formule/date */
function suivi_texte_(x) {
  if (typeof x !== 'string' || x === '' || x.charAt(0) === "'") return x;
  return "'" + x;
}

function suivi_date_(v) {
  if (!v) return '';
  if (v instanceof Date) return v;
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d;
}

function suivi_humanitaire_(nom, P) {
  const n = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const soc = ' ' + n(nom) + ' ';
  return String(P.orgsHumanitaires || '').split(/[;\n]+/).map(n).filter(Boolean).some(o => soc.indexOf(' ' + o + ' ') >= 0);
}

/* Paramètres utiles (feuille Paramètres + prix de l'option « Oui » de adDocuments) */
function suivi_parametres_() {
  const P = {};
  try {
    const sp = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Paramètres');
    if (sp && sp.getLastRow() > 1) sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(r => { if (r[2]) P[String(r[2]).trim()] = r[1]; });
  } catch (e) { /* valeurs par défaut */ }
  try {
    const cfg = cfg_lireConfiguration_();
    const ad = (cfg.rows || []).filter(r => r.id === 'adDocuments')[0];
    const oui = ad && (ad.options || []).filter(o => /^oui/i.test(o.label))[0];
    if (oui && oui.price) P.prixDocsAvecStand = oui.price;
  } catch (e) { /* 250 par défaut */ }
  return P;
}

/* ---------------------------------------------------------------------
   Écriture : enregistrements = [{ clé: valeur }] (une ligne de Feuille 1 chacun)
   --------------------------------------------------------------------- */
function suivi_ecrire_(enregistrements) {
  if (!enregistrements.length) return { crees: 0, maj: 0 };
  const sh = suivi_ouvrir_();
  const P = suivi_parametres_();
  let map = suivi_colonnes_(sh);
  const colCle = map[suivi_norm_('Clé formulaire')];
  if (!colCle) throw new Error('Tableau de suivi non préparé : lancer suivi_preparer()');
  const colSoc = map[suivi_norm_('Raison sociale')];

  let tot = suivi_ligneTotaux_(sh);
  let derniere = tot ? tot - 2 : Math.max(sh.getLastRow(), SUIVI_L.debut);
  const nbCol = sh.getLastColumn();
  let nbLig = derniere - SUIVI_L.debut + 1;

  const lire = () => {
    const rg = sh.getRange(SUIVI_L.debut, 1, nbLig, nbCol);
    const val = rg.getValues(), fx = rg.getFormulas();
    return val.map((r, i) => r.map((x, j) => fx[i][j] ? fx[i][j] : suivi_texte_(x)));
  };
  let grille = lire();

  // Colonnes écrites par le formulaire (+ formules « Prénom NOM P1…P5 » conservées)
  const geres = {};
  let crees = 0, maj = 0;
  enregistrements.forEach(d => {
    const token = String(d.token || '').trim();
    if (!token) return;
    const brut = x => String(x == null ? '' : x).replace(/^'/, '').trim();
    let i = grille.findIndex(r => brut(r[colCle - 1]) === token);
    if (i < 0) {
      i = grille.findIndex(r => !brut(r[colSoc - 1]) && !brut(r[colCle - 1]));
      if (i < 0) {                                   // tableau plein : une ligne de plus dans la zone des totaux
        sh.insertRowsBefore(derniere, 1);
        derniere++; nbLig++;
        grille.splice(grille.length - 1, 0, new Array(nbCol).fill(''));
        i = grille.length - 2;
      }
      crees++;
    } else maj++;
    const ligne = SUIVI_L.debut + i;
    const cellules = suivi_cellules_(d, P, ligne);
    const colEtat = map[suivi_norm_(SUIVI_CLE_ETAT)];
    if (colEtat && !String(grille[i][colEtat - 1]).replace(/^'/, '').trim()) cellules[SUIVI_CLE_ETAT] = SUIVI_ETATS[0][0];
    Object.keys(cellules).forEach(t => {
      const col = map[suivi_norm_(t)];
      if (!col) return;
      grille[i][col - 1] = suivi_texte_(cellules[t]);
      geres[col] = true;
    });
    // Noms des participants : formule du tableau d'origine (texte avant « < »)
    for (let p = 1; p <= 5; p++) {
      const cs = map[suivi_norm_('Prénom NOM <E-mail> P' + p)], cn = map[suivi_norm_('Prénom NOM P' + p)];
      if (cs && cn) {
        const L = suivi_lettre_(cs);
        grille[i][cn - 1] = '=IFERROR(LEFT(' + L + ligne + ',SEARCH("<",' + L + ligne + ')-1),' + L + ligne + ')';
        geres[cn] = true;
      }
    }
  });

  // Écriture par blocs de colonnes contiguës (les colonnes manuelles ne sont jamais réécrites)
  const cols = Object.keys(geres).map(Number).sort((a, b) => a - b);
  let k = 0;
  while (k < cols.length) {
    let fin = k;
    while (fin + 1 < cols.length && cols[fin + 1] === cols[fin] + 1) fin++;
    const c0 = cols[k], n = cols[fin] - c0 + 1;
    sh.getRange(SUIVI_L.debut, c0, nbLig, n).setValues(grille.map(r => r.slice(c0 - 1, c0 - 1 + n)));
    k = fin + 1;
  }
  return { crees: crees, maj: maj };
}

/* Lignes de Feuille 1 → objets { clé: valeur } */
function suivi_lireReponses_(token) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sh || sh.getLastRow() < 2) return [];
  const data = sh.getDataRange().getValues();
  const h = data[0].map(x => String(x).trim());
  const iTok = h.indexOf('token');
  return data.slice(1)
    .filter(r => iTok >= 0 && String(r[iTok]).trim() && (!token || String(r[iTok]).trim() === token))
    .map(r => { const o = {}; h.forEach((k, j) => { if (k) o[k] = r[j]; }); return o; });
}

/* Appelé par doPost après chaque inscription / modification */
function suivi_synchroniserJeton_(token) {
  try {
    const r = suivi_ecrire_(suivi_lireReponses_(token));
    Logger.log('📋 Tableau de suivi : ' + JSON.stringify(r));
  } catch (err) {
    Logger.log('⚠️ Tableau de suivi non mis à jour : ' + err);
  }
}

/* Menu : refait toutes les lignes */
function suivi_resynchroniserTout() {
  suivi_preparer();
  const r = suivi_ecrire_(suivi_lireReponses_());
  const msg = r.crees + ' ligne(s) ajoutée(s), ' + r.maj + ' mise(s) à jour dans le tableau de suivi.';
  Logger.log(msg);
  try { SpreadsheetApp.getActiveSpreadsheet().toast(msg, 'AAMB Formulaire', 8); } catch (e) { /* éditeur */ }
  return r;
}
