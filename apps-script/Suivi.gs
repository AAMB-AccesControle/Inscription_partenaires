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
  { fin: true, groupe: 'FORMULAIRE EN LIGNE', titres: ['Humanitaire', 'Remise anticipée', 'Dernière modif.', 'Lien modification', 'Clé formulaire'] }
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
  const k = zone.findIndex(r => r.some(x => String(x).trim().indexOf(SUIVI_MARQUEUR) === 0));
  SUIVI_L = k >= 0 ? { cle: k + 1, groupe: k + 2, entete: k + 3, debut: k + 4 } : { cle: 0, groupe: 1, entete: 2, debut: 3 };
  return SUIVI_L;
}

/* Crée la ligne technique (une seule fois) à partir des titres actuels */
function suivi_creerLigneCles_(sh) {
  if (suivi_disposition_(sh).cle) return false;
  const w = sh.getLastColumn();
  const titres = sh.getRange(2, 1, 1, w).getValues()[0];
  sh.insertRowBefore(1);
  titres[0] = (SUIVI_MARQUEUR + ' ' + String(titres[0]).replace(/\s+/g, ' ')).trim();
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
  const entetes = sh.getRange(SUIVI_L.cle || SUIVI_L.entete, 1, 1, sh.getLastColumn()).getValues()[0]
    .map(h => String(h).replace(SUIVI_MARQUEUR, '').trim());   // la cellule du marqueur peut aussi porter une clé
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
  suivi_uniformiserTitres_(sh, ajoutees);
  suivi_retirerColonnesParticipants_(sh, ajoutees);
  suivi_feuilleParticipants_(sh.getParent());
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
    const ancien = String(sh.getRange(SUIVI_L.cle, col).getValue());
    sh.getRange(SUIVI_L.cle, col).setValue((ancien.indexOf(SUIVI_MARQUEUR) === 0 ? SUIVI_MARQUEUR + ' ' : '') + SUIVI_CLE_ETAT).setFontColor('#9e9e9e').setFontSize(8).setBackground('#eeeeee');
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

/* Titres visibles « Prénom NOM … » → « NOM Prénom … » (les clés techniques ne changent pas) */
function suivi_uniformiserTitres_(sh, ajoutees) {
  suivi_disposition_(sh);
  const rg = sh.getRange(SUIVI_L.entete, 1, 1, sh.getLastColumn()), v = rg.getValues();
  let n = 0;
  v[0] = v[0].map(t => { const u = String(t).replace(/Pr[ée]nom\s+NOM/g, 'NOM Prénom'); if (u !== String(t)) n++; return u !== String(t) ? u : t; });
  if (n) { rg.setValues(v); ajoutees.push(n + ' titre(s) « NOM Prénom »'); }
}

/* Les participants ont leur propre onglet : suppression des blocs « Participant 1…5 » du tableau général */
function suivi_retirerColonnesParticipants_(sh, ajoutees) {
  const cles = [];
  for (let p = 1; p <= 5; p++) cles.push('Prénom NOM <E-mail> P' + p, 'Prénom NOM P' + p, 'n° Tel P' + p);
  cles.push('n° Tel5');
  suivi_retirerColonnes_(sh, cles, 'colonnes participants retirées (onglet Participants)', ajoutees);
  // champ « Autres personnes présentes sur le stand » supprimé du formulaire (déc. 2026)
  suivi_retirerColonnes_(sh, ['Autres participants'], 'colonne « Autres participants » retirée', ajoutees);
}

/* Supprime les colonnes identifiées par leur clé technique (sans effet si déjà absentes) */
function suivi_retirerColonnes_(sh, cles, libelle, ajoutees) {
  const map = suivi_colonnes_(sh);
  const cols = [...new Set(cles.map(k => map[suivi_norm_(k)]).filter(Boolean))].sort((a, b) => b - a);
  if (!cols.length) return;
  // Cellules fusionnées qui touchent ces colonnes : défusionnées, supprimées, puis refusionnées sur ce qui reste
  const cMin = Math.min.apply(null, cols), cMax = Math.max.apply(null, cols);
  const fusions = sh.getRange(1, cMin, sh.getMaxRows(), cMax - cMin + 1).getMergedRanges()
    .map(r => ({ l: r.getRow(), c: r.getColumn(), nl: r.getNumRows(), nc: r.getNumColumns(), v: r.getCell(1, 1).getValue() }));
  sh.getRange(1, cMin, sh.getMaxRows(), cMax - cMin + 1).getMergedRanges().forEach(r => r.breakApart());
  const suppr = new Set(cols);
  let i = 0;
  while (i < cols.length) {                      // suppression par paquets contigus, de droite à gauche
    let j = i;
    while (j + 1 < cols.length && cols[j + 1] === cols[j] - 1) j++;
    sh.deleteColumns(cols[j], cols[i] - cols[j] + 1);
    i = j + 1;
  }
  fusions.forEach(f => {
    const garde = [];
    for (let c = f.c; c < f.c + f.nc; c++) if (!suppr.has(c)) garde.push(c - cols.filter(x => x < c).length);
    if (!garde.length) return;                  // entièrement dans les colonnes supprimées
    const rg = sh.getRange(f.l, garde[0], f.nl, garde.length);
    if (garde.length > 1 || f.nl > 1) { try { rg.merge(); } catch (e) { /* fusion impossible : sans incidence */ } }
    if (f.v !== '' && rg.getCell(1, 1).getValue() === '') rg.getCell(1, 1).setValue(f.v);
  });
  ajoutees.push(cols.length + ' ' + libelle);
}

/* ---------------------------------------------------------------------
   Onglet « Participants » : une ligne par personne, sans limite.
   Lien avec la société : « Clé formulaire » (même clé que le tableau général)
   + « ID participant » = clé-rang. Colonnes ajoutées à la main conservées.
   --------------------------------------------------------------------- */
const PART_NOM_DEFAUT = 'Participants';
const PART_COLONNES = ['Clé formulaire', 'ID participant', "Etat de l'inscription", 'Raison sociale', 'N°', 'NOM Prénom', 'Téléphone', 'Email', 'Dernière modif.'];

function suivi_feuilleParticipants_(ss) {
  const props = PropertiesService.getScriptProperties();
  const gid = Number(props.getProperty('SUIVI_PART_GID') || 0);
  let sh = gid ? ss.getSheets().filter(s => s.getSheetId() === gid)[0] : null;
  if (!sh) sh = ss.getSheetByName(PART_NOM_DEFAUT);
  if (!sh) {
    const principal = suivi_ouvrir_();
    sh = ss.insertSheet(PART_NOM_DEFAUT, principal.getIndex());   // juste après le tableau général
    sh.getRange(1, 1, 1, PART_COLONNES.length).setValues([PART_COLONNES.map(suivi_texte_)])
      .setFontColor('#9e9e9e').setFontSize(8).setBackground('#eeeeee');
    sh.getRange(1, 1).setValue(SUIVI_MARQUEUR + ' ' + PART_COLONNES[0]);
    sh.getRange(2, 1, 1, PART_COLONNES.length).setValues([PART_COLONNES])
      .setFontWeight('bold').setBackground('#0a4c6a').setFontColor('#ffffff').setWrap(true).setVerticalAlignment('middle');
    sh.setFrozenRows(2);
    sh.hideRows(1);
    const larg = [110, 140, 230, 220, 40, 220, 130, 250, 130];
    larg.forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange('A:B').setFontColor('#9e9e9e');
    sh.getRange('I:I').setNumberFormat('dd/MM/yyyy HH:mm');
    try { sh.getRange(1, 1, sh.getMaxRows(), PART_COLONNES.length).createFilter(); } catch (e) { /* filtre facultatif */ }
    try { sh.getRange(1, 1, 1, sh.getMaxColumns()).protect().setDescription('Identifiants techniques (ne pas modifier)').setWarningOnly(true); } catch (e) { /* facultatif */ }
  }
  props.setProperty('SUIVI_PART_GID', String(sh.getSheetId()));
  return sh;
}

function suivi_participants_(principal, mapP, enregistrements) {
  const sh = suivi_feuilleParticipants_(principal.getParent());
  // Carte des colonnes par la ligne technique (1re cellule : marqueur + clé)
  const w = Math.max(sh.getLastColumn(), PART_COLONNES.length);
  const cles = sh.getRange(1, 1, 1, w).getValues()[0].map((x, i) => i === 0 ? String(x).replace(SUIVI_MARQUEUR, '').trim() : x);
  const col = {}; cles.forEach((k, i) => { const n = suivi_norm_(k); if (n && !col[n]) col[n] = i + 1; });
  const C = k => col[suivi_norm_(k)];
  if (!C('Clé formulaire') || !C('ID participant')) throw new Error('Onglet Participants : ligne technique absente');

  const debut = 3, nb = Math.max(0, sh.getLastRow() - debut + 1);
  let lignes = [];
  if (nb) {
    const rg = sh.getRange(debut, 1, nb, w), val = rg.getValues(), fx = rg.getFormulas();
    lignes = val.map((r, i) => r.map((x, j) => fx[i][j] ? fx[i][j] : suivi_texte_(x)));
  }
  const brut = x => String(x == null ? '' : x).replace(/^'/, '').trim();
  // Formule « État » : lit la colonne d'état du tableau général (suit les déplacements/renommages)
  const cEtat = mapP[suivi_norm_(SUIVI_CLE_ETAT)], cCle = mapP[suivi_norm_('Clé formulaire')];
  const nomP = "'" + principal.getName().replace(/'/g, "''") + "'!";
  const sep = suivi_separateur_(principal.getParent());
  const etat = r => (cEtat && cCle)
    ? '=IFERROR(INDEX(' + nomP + suivi_lettre_(cEtat) + ':' + suivi_lettre_(cEtat) + sep + 'MATCH($' + suivi_lettre_(C('Clé formulaire')) + r + sep + nomP + suivi_lettre_(cCle) + ':' + suivi_lettre_(cCle) + sep + '0))' + sep + '"")'
    : '';

  let ajout = 0, maj = 0, retire = 0;
  enregistrements.forEach(d => {
    const token = String(d.token || '').trim();
    if (!token) return;
    const reps = suivi_representants_(d);
    const ids = reps.map((r, i) => token + '-' + String(i + 1).padStart(2, '0'));
    const simpl = x => brut(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
    // Rapprochement des lignes existantes : même email, sinon même nom, sinon même rang
    const dispo = new Set(lignes.map((l, j) => brut(l[C('Clé formulaire') - 1]) === token ? j : -1).filter(j => j >= 0));
    const attribue = reps.map(() => -1);
    const chercher = (i, test) => { if (attribue[i] >= 0) return; for (const j of dispo) if (test(lignes[j])) { attribue[i] = j; dispo.delete(j); return; } };
    reps.forEach((r, i) => { if (r.mail) chercher(i, l => C('Email') && simpl(l[C('Email') - 1]) === simpl(r.mail)); });
    reps.forEach((r, i) => { if (r.nom) chercher(i, l => C('NOM Prénom') && simpl(l[C('NOM Prénom') - 1]) === simpl(r.nom)); });
    reps.forEach((r, i) => chercher(i, l => brut(l[C('ID participant') - 1]) === ids[i]));
    // lignes non rapprochées de cette société = personnes retirées
    const aRetirer = new Set(dispo);
    retire += aRetirer.size;
    const garde = lignes.map((l, j) => !aRetirer.has(j));
    reps.forEach((r, i) => {
      let k = attribue[i];
      if (k < 0) {
        // nouvelle personne : après la dernière ligne de la même société, sinon à la fin
        let pos = -1; lignes.forEach((l, j) => { if (garde[j] && brut(l[C('Clé formulaire') - 1]) === token) pos = j; });
        const vide = new Array(w).fill('');
        if (pos < 0) { lignes.push(vide); garde.push(true); k = lignes.length - 1; }
        else {
          lignes.splice(pos + 1, 0, vide); garde.splice(pos + 1, 0, true); k = pos + 1;
          for (let x = 0; x < attribue.length; x++) if (attribue[x] > pos) attribue[x]++;
        }
        ajout++;
      } else maj++;
      const L = lignes[k];
      const set = (cle, v) => { const c = C(cle); if (c) L[c - 1] = suivi_texte_(v); };
      set('Clé formulaire', token);
      set('ID participant', ids[i]);
      set('Raison sociale', String(d.companyName || '').replace(/\./g, '').replace(/\s+/g, ' ').trim());
      set('N°', i + 1);
      set('NOM Prénom', r.nom);
      set('Téléphone', r.tel ? "'" + r.tel : '');
      set('Email', r.mail);
      set('Dernière modif.', suivi_date_(d.timestamp));
    });
    lignes = lignes.filter((l, j) => garde[j]);
  });
  // formules d'état recalculées pour toutes les lignes (positions à jour)
  if (C("Etat de l'inscription")) lignes.forEach((l, i) => { if (brut(l[C('Clé formulaire') - 1])) l[C("Etat de l'inscription") - 1] = etat(debut + i); });

  if (lignes.length) {
    sh.getRange(debut, 1, lignes.length, w).setValues(lignes);
    suivi_appliquerFormules_(sh, debut, 1, lignes);
  }
  const reste = nb - lignes.length;
  if (reste > 0) sh.getRange(debut + lignes.length, 1, reste, w).clearContent();
  return { ajoutes: ajout, maj: maj, retires: retire, total: lignes.length };
}

/* setValues lit les formules selon la langue du classeur (« ; » en français) :
   on réécrit donc les cellules formules avec setFormulas (syntaxe internationale « , »). */
function suivi_appliquerFormules_(sh, l0, c0, grille) {
  const nc = grille.length ? grille[0].length : 0;
  for (let j = 0; j < nc; j++) {
    let i = 0;
    while (i < grille.length) {
      const f = v => typeof v === 'string' && v.charAt(0) === '=';
      if (!f(grille[i][j])) { i++; continue; }
      let k = i;
      while (k + 1 < grille.length && f(grille[k + 1][j])) k++;
      sh.getRange(l0 + i, c0 + j, k - i + 1, 1).setFormulas(grille.slice(i, k + 1).map(r => [r[j]]));
      i = k + 1;
    }
  }
}

/* Séparateur d'arguments des formules selon la langue du classeur (« ; » en français) */
function suivi_separateur_(ss) {
  const loc = String(ss.getSpreadsheetLocale() || 'en');
  return /^(fr|de|es|it|pt|nl|ru|pl|sv|da|fi|nb|no|cs|tr|el|hu|ro|uk|ca|bg|hr|sk|sl|lt|lv|et|id|vi|af|sr)/i.test(loc) ? ';' : ',';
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

  // Participants : détaillés dans l'onglet « Participants » (une ligne par personne) ; ici le nombre seulement
  c['Nb P'] = suivi_representants_(d).length;
  return c;
}

/* Représentants déclarés dans le formulaire (repName1…, sans limite de nombre) */
function suivi_representants_(d) {
  const reps = [];
  Object.keys(d).forEach(k => {
    const m = /^rep(Name|Email|Phone)(\d+)$/.exec(k);
    if (!m) return;
    const i = Number(m[2]);
    reps[i] = reps[i] || { rang: i, nom: '', mail: '', tel: '' };
    reps[i][{ Name: 'nom', Email: 'mail', Phone: 'tel' }[m[1]]] = String(d[k] == null ? '' : d[k]).trim();
  });
  return reps.filter(r => r && (r.nom || r.mail || r.tel)).sort((a, b) => a.rang - b.rang);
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
  });

  // Écriture par blocs de colonnes contiguës (les colonnes manuelles ne sont jamais réécrites)
  const cols = Object.keys(geres).map(Number).sort((a, b) => a - b);
  let k = 0;
  while (k < cols.length) {
    let fin = k;
    while (fin + 1 < cols.length && cols[fin + 1] === cols[fin] + 1) fin++;
    const c0 = cols[k], n = cols[fin] - c0 + 1;
    const bloc = grille.map(r => r.slice(c0 - 1, c0 - 1 + n));
    sh.getRange(SUIVI_L.debut, c0, nbLig, n).setValues(bloc);
    suivi_appliquerFormules_(sh, SUIVI_L.debut, c0, bloc);
    k = fin + 1;
  }
  let part = null;
  try { part = suivi_participants_(sh, map, enregistrements); }
  catch (err) { Logger.log('⚠️ Onglet Participants non mis à jour : ' + err); }
  return { crees: crees, maj: maj, participants: part };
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
  const msg = r.crees + ' ligne(s) ajoutée(s), ' + r.maj + ' mise(s) à jour dans le tableau de suivi'
    + (r.participants ? ' ; ' + r.participants.total + ' participant(s) dans l\'onglet Participants.' : '.');
  Logger.log(msg);
  try { SpreadsheetApp.getActiveSpreadsheet().toast(msg, 'AAMB Formulaire', 8); } catch (e) { /* éditeur */ }
  return r;
}
