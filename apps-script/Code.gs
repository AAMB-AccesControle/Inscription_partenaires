/* =====================================================================
   Code.gs  -  Formulaire partenaire AAMB  (v1.0)
   ---------------------------------------------------------------------
   Remplace entièrement l'ancien Code.gs. Fonctionne avec Configuration.gs.
   Nouveautés :
     - les colonnes de « Feuille 1 » sont lues par leur titre (ligne 1) :
       une nouvelle question crée sa colonne automatiquement ;
     - les numéros de téléphone gardent leur 0 initial ;
     - l'email est construit à partir du récapitulatif calculé par le
       formulaire (plus de prix écrits en dur ici) ;
     - en modification : corrections surlignées dans l'email, 2 PDF joints,
       et une ligne dans la feuille « Historique ».
   ===================================================================== */

const SHEET_NAME = "Feuille 1";
const HISTORY_SHEET = "Historique";
// Adresse(s) en copie : lue(s) dans la feuille « Paramètres » (ligne emailCopie).
// Celle-ci ne sert que si la feuille ne donne aucune adresse.
const EMAIL_COPIE_DEFAUT = "jtb.partenaire@aamb.asso.fr";
const FORM_URL = "https://aamb-accescontrole.github.io/Inscription_partenaires/";
const LOGO_URL = FORM_URL + "logo-aamb.png";

// Données envoyées par le formulaire qui ne vont PAS dans la feuille des réponses
const NON_STOCKE = ['pdfBase64', 'pdfCorrectionBase64', 'pdfFileName', 'pdfCorrectionFileName',
  'action', 'recap', 'corrections', 'montantPrecedent', 'params'];

/* ---------------------------------------------------------------------
   Menu du Google Sheet
   --------------------------------------------------------------------- */
function onOpen() {
  cfg_ajouterMenu();
}

/* ---------------------------------------------------------------------
   Réception du formulaire
   --------------------------------------------------------------------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return jsonOut_({ success: false, error: "Serveur occupé, merci de réessayer." });
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const rowIndex = enregistrer_(sheet, data);
    SpreadsheetApp.flush();
    suivi_synchroniserJeton_(data.token);   // tableau de suivi (Suivi.gs) — n'empêche jamais l'inscription
    lock.releaseLock();
    if (data.action === 'update') historiser_(data);
    sendConfirmationEmail(data);
    return jsonOut_({ success: true, token: data.token, row: rowIndex });
  } catch (err) {
    Logger.log("❌ ERREUR doPost : " + err.toString());
    return jsonOut_({ success: false, error: err.toString() });
  } finally {
    try { lock.releaseLock(); } catch (x) { /* déjà libéré */ }
  }
}

/* Écrit les réponses en se basant sur les titres de colonnes (ligne 1). */
function enregistrer_(sheet, data) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  let headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  if (!headers[0]) headers = [];

  // 1. Nouvelles clés -> nouvelles colonnes, ajoutées à droite
  // (comparaison sans tenir compte des majuscules : « Token » = « token »)
  const lower = headers.map(h => h.toLowerCase());
  const keys = Object.keys(data).filter(k => NON_STOCKE.indexOf(k) < 0);
  const missing = keys.filter(k => lower.indexOf(k.toLowerCase()) < 0);
  if (missing.length) {
    const start = headers.length + 1;
    if (sheet.getMaxColumns() < headers.length + missing.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length + missing.length - sheet.getMaxColumns());
    sheet.getRange(1, start, 1, missing.length).setValues([missing]).setFontWeight('bold');
    headers = headers.concat(missing);
  }

  // 2. Ligne à écrire : nouvelle ou existante (modification)
  let rowIndex = -1;
  const tIdx = headers.map(h => h.toLowerCase()).indexOf('token');
  const tokenCol = tIdx >= 0 ? tIdx + 1 : 1;   // à défaut : colonne A, comme l'ancien script
  if (data.action === 'update' && data.token && sheet.getLastRow() > 1) {
    const tokens = sheet.getRange(2, tokenCol, sheet.getLastRow() - 1, 1).getValues().map(r => String(r[0]));
    const i = tokens.indexOf(String(data.token));
    if (i >= 0) rowIndex = i + 2;
  }
  const isNew = rowIndex < 0;
  if (isNew) rowIndex = sheet.getLastRow() + 1;
  const existing = isNew ? [] : sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];

  // Colonnes « gérées » par le formulaire : vidées si absentes (ex. personne supprimée).
  // Les colonnes ajoutées à la main (ex. « Payé », « Facture n° ») sont conservées.
  const gere = h => /^rep(Name|Phone|Email)\d+$/.test(h) || /^(quality|sector)_/.test(h);

  const byLower = {};
  Object.keys(data).forEach(k => { if (NON_STOCKE.indexOf(k) < 0) byLower[k.toLowerCase()] = k; });
  const row = [], textCells = [];
  headers.forEach((h, i) => {
    let v;
    const k = byLower[h.toLowerCase()];
    if (k !== undefined) v = valeurCellule_(k, data[k]);
    else if (!isNew && !gere(h)) v = existing[i];
    else v = '';
    if (typeof v === 'string' && v !== '') textCells.push(colLetter_(i + 1) + rowIndex);
    row.push(v === undefined || v === null ? '' : v);
  });
  if (textCells.length) sheet.getRangeList(textCells).setNumberFormat('@'); // garde « 06… » et « 1/2 » tels quels
  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([row]);
  return rowIndex;
}

/* Nombres -> nombres (sommes possibles dans le Sheet) ; le reste -> texte */
function valeurCellule_(key, v) {
  if (typeof v === 'number') return v;
  if (v === true) return 'Oui';
  if (v === false || v === undefined || v === null) return '';
  const s = String(v);
  if (key === 'timestamp') { const d = new Date(s); return isNaN(d) ? s : d; }
  if (/^(0|[1-9]\d{0,6})$/.test(s)) return Number(s);   // quantités (0, 4, 12…) mais pas « 0612… »
  // « +33 6… » ou « =… » seraient pris pour une formule (#ERROR!) : l'apostrophe force le texte
  if (/^[=+\-@]/.test(s)) return "'" + s;
  return s;
}
function colLetter_(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
function jsonOut_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* Journal des modifications */
function historiser_(data) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let h = ss.getSheetByName(HISTORY_SHEET);
    if (!h) {
      h = ss.insertSheet(HISTORY_SHEET);
      h.getRange(1, 1, 1, 7).setValues([['Date', 'Référence', 'Société', 'Corrections', 'Montant précédent', 'Nouveau montant', 'Écart']])
        .setBackground('#0a4c6a').setFontColor('#ffffff').setFontWeight('bold');
      h.setFrozenRows(1); h.setColumnWidth(4, 520);
      h.getRange('E:G').setNumberFormat('#,##0.00 €');
    }
    const avant = Number(data.montantPrecedent) || 0, apres = Number(data.montantTotal) || 0;
    h.appendRow([new Date(), data.token, data.companyName || '', data.corrections || '(aucune)', avant, apres, apres - avant]);
  } catch (err) { Logger.log('Historique : ' + err); }
}

/* ---------------------------------------------------------------------
   Lecture : configuration du formulaire, ou une inscription (lien Modifier)
   --------------------------------------------------------------------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'config') return cfg_reponseConfig();
  const token = p.token;
  if (!token) return jsonOut_({ error: "Token manquant" });
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(String);
  const tokenCol = Math.max(headers.map(h => h.toLowerCase()).indexOf('token'), 0);
  const rowIndex = data.findIndex((row, i) => i > 0 && String(row[tokenCol]) === String(token));
  if (rowIndex === -1) return jsonOut_({ error: "Formulaire introuvable" });
  const result = {};
  headers.forEach((header, index) => {
    if (!header) return;
    const v = data[rowIndex][index];
    result[header] = v instanceof Date ? v.toISOString() : (v === undefined || v === null ? '' : v);
  });
  return jsonOut_(result);
}

/* ---------------------------------------------------------------------
   Email de confirmation
   --------------------------------------------------------------------- */
function sendConfirmationEmail(data) {
  try {
    // Destinataire : le contact référent pour les journées (à défaut, le responsable décisionnel)
    const recipient = String(data.dayContactEmail || data.decisionMakerEmail || '').trim();
    if (!recipient) return "ERREUR: Pas d'email";
    const isUpdate = data.action === 'update';
    const P = Object.assign({ titre: 'AAMB', nomEvenement: 'AAMB', lieuDates: '', emailContact: 'jtb.partenaire@aamb.asso.fr' }, data.params || {});
    const contact = P.emailContact;
    const editLink = FORM_URL + "?token=" + encodeURIComponent(data.token);
    const esc = s => String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const fmt = n => { const neg = n < 0; const p = Math.abs(Math.round(n * 100) / 100).toFixed(2).split('.'); return (neg ? '- ' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ',' + p[1] + ' € TTC'; };

    const subject = (isUpdate ? "AAMB - Formulaire PARTENAIRE modifié - " : "AAMB - Formulaire PARTENAIRE Pré-enregistré - ") + (data.companyName || '');
    const recap = Array.isArray(data.recap) ? data.recap : [];
    const nbCorr = recap.filter(r => r.c).length;

    // Récapitulatif groupé par étape
    let blocs = '', etape = null, rows = '';
    const flush = () => { if (etape !== null) blocs += sectionHtml_(etape, rows); rows = ''; };
    recap.forEach(r => {
      if (r.e !== etape) { flush(); etape = r.e; }
      const bg = r.c ? 'background:#fff3b0;' : '';
      const avant = r.c ? '<br><span style="font-weight:normal;font-size:12px;color:#7a6a1f;text-decoration:line-through;">Avant : ' + esc(r.a || '-') + '</span>' : '';
      rows += '<tr>' +
        '<td style="padding:7px 8px;color:#555;font-size:14px;border-bottom:1px solid #eee;' + bg + '">' + esc(r.l) + '</td>' +
        '<td style="padding:7px 8px;font-size:14px;font-weight:600;color:#0a4c6a;border-bottom:1px solid #eee;' + bg + '">' + esc(r.v || '-').replace(/\n/g, '<br>') + avant + '</td>' +
        '<td style="padding:7px 8px;font-size:14px;font-weight:bold;color:#c0392b;text-align:right;white-space:nowrap;border-bottom:1px solid #eee;' + bg + '">' + (r.m === null || r.m === undefined ? '' : fmt(r.m)) + '</td>' +
        '</tr>';
    });
    flush();
    if (!recap.length) blocs = '<p>Le détail de votre inscription figure dans le bon de commande joint.</p>';

    const total = Number(data.montantTotal) || 0;
    const ecart = total - (Number(data.montantPrecedent) || 0);
    const bandeau = isUpdate
      ? '<div style="background:#fff8d6;border:2px solid #f5c400;border-radius:10px;padding:18px;margin:0 0 22px 0;color:#5d4a00;font-size:15px;">' +
        '<strong>✏️ Votre inscription a été modifiée.</strong><br>' + (nbCorr ? nbCorr + ' correction' + (nbCorr > 1 ? 's' : '') + ' (surlignée' + (nbCorr > 1 ? 's' : '') + ' en jaune ci-dessous).' : 'Aucune correction détectée.') +
        '<br><br>Deux documents sont joints :<br>• le <strong>bon de commande rectificatif</strong> (corrections seules) ;<br>• le <strong>bon de commande complet</strong> mis à jour.' +
        (ecart ? '<br><br>Écart par rapport au montant précédent : <strong>' + (ecart > 0 ? '+ ' : '') + fmt(ecart) + '</strong>' : '') + '</div>'
      : '';

    const photo = imageLieu_(P.imageLieu);
    const htmlBody =
      '<div style="font-family:Arial,sans-serif;max-width:800px;margin:0 auto;background:#f2f5f7;padding:20px;">' +
        '<div style="text-align:center;margin-bottom:16px;"><img src="' + LOGO_URL + '" alt="AAMB" style="max-width:150px;height:auto;"></div>' +
        (photo ? '<div style="border-radius:10px 10px 0 0;overflow:hidden;line-height:0;"><img src="cid:lieu" alt="' + esc(P.adresseLieu || 'Lieu du congrès') + '" width="800" style="display:block;width:100%;max-width:800px;height:auto;border:0;"></div>' : '') +
        '<div style="background:#0a4c6a;padding:28px;border-radius:' + (photo ? '0' : '10px 10px 0 0') + ';text-align:center;">' +
          '<h1 style="color:#fff;margin:0;font-size:24px;">' + (isUpdate ? '✏️ Inscription partenaire modifiée' : '✓ Formulaire Partenaire Pré-enregistré') + '</h1>' +
          '<p style="color:rgba(255,255,255,.9);margin:10px 0 0;font-size:15px;">' + esc(P.titre) + ' — ' + esc(data.companyName || '') + '</p>' +
        '</div>' +
        '<div style="background:#fff;padding:28px;border-radius:0 0 10px 10px;">' +
          bandeau +
          '<div style="background:#fdecea;border:3px solid #c0392b;border-radius:10px;padding:18px;margin:0 0 22px 0;text-align:center;">' +
            '<p style="color:#c0392b;font-size:19px;font-weight:bold;margin:0 0 10px;">⚠️ INSCRIPTION NON DÉFINITIVE</p>' +
            '<p style="color:#c0392b;font-size:16px;font-weight:bold;margin:0;line-height:1.5;">Pour valider définitivement votre DEMANDE D\'INSCRIPTION, retournez-nous le<br>' +
            '<strong>BON DE COMMANDE PDF CI-JOINT' + (isUpdate ? ' (VERSION COMPLÈTE MISE À JOUR)' : '') + ', SIGNÉ ET CACHETÉ</strong>, à l\'adresse :<br>' +
            '<a href="mailto:' + esc(contact) + '" style="color:#c0392b;font-size:18px;">' + esc(contact) + '</a></p>' +
          '</div>' +
          (P.mentionPaiement ? '<div style="background:#fff8e1;border:1px solid #f5d76e;border-radius:8px;padding:14px 16px;margin:0 0 22px 0;color:#6d5200;font-size:15px;font-weight:600;text-align:center;">💶 ' + esc(P.mentionPaiement) + '</div>' : '') +
          '<div style="text-align:center;margin:0 0 26px;padding:22px;background:#eaf3f7;border-radius:8px;border:2px solid #0a4c6a;">' +
            '<p style="margin:0 0 14px;color:#0a4c6a;font-size:16px;font-weight:600;">Vous souhaitez modifier vos réponses ?</p>' +
            '<a href="' + editLink + '" style="background:#0a4c6a;color:#fff;padding:13px 28px;text-decoration:none;border-radius:8px;font-weight:600;display:inline-block;font-size:16px;">✏️ Modifier mon formulaire</a>' +
          '</div>' +
          blocs +
          '<table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#0a4c6a;border-radius:8px;margin-top:22px;"><tr>' +
            '<td style="padding:18px 20px;color:#fff;font-size:17px;font-weight:600;">MONTANT TOTAL TTC</td>' +
            '<td style="padding:18px 20px;color:#fff;font-size:24px;font-weight:bold;text-align:right;">' + fmt(total) + '</td></tr></table>' +
          '<div style="margin-top:28px;padding-top:18px;border-top:2px solid #e0e0e0;text-align:center;color:#666;font-size:13px;">' +
            '<p style="margin:4px 0;"><strong>' + esc(P.nomEvenement) + '</strong></p><p style="margin:4px 0;">' + esc(P.lieuDates) + '</p>' +
            '<p style="margin:4px 0;">Email : <a href="mailto:' + esc(contact) + '" style="color:#0a4c6a;">' + esc(contact) + '</a></p>' +
          '</div>' +
        '</div>' +
      '</div>';

    const attachments = [];
    const societe = String(data.companyName || 'Partenaire').replace(/[\\/:*?"<>|]+/g, ' ').trim();
    const ajouterPdf = (b64, nom) => {
      if (!b64) return;
      if (b64.length > 15000000) { Logger.log("⚠️ PDF ignoré : trop lourd"); return; }
      try { attachments.push(base64ToBlob(b64, 'application/pdf', nom)); } catch (err) { Logger.log("❌ PDF : " + err); }
    };
    // Le rectificatif en premier : c'est la nouveauté du message
    ajouterPdf(data.pdfCorrectionBase64, 'Bon_de_commande_RECTIFICATIF_' + societe + '.pdf');
    ajouterPdf(data.pdfBase64, (isUpdate ? 'Bon_de_commande_COMPLET_' : 'Bon_de_Commande_') + societe + '.pdf');
    // Documents fixes (étiquettes colis…) hébergés à côté du formulaire sur GitHub Pages
    piecesJointesFixes_().forEach(b => attachments.push(b));

    const mail = { to: recipient, cc: emailCopie_(), replyTo: contact, subject: subject, htmlBody: htmlBody, attachments: attachments, name: P.titre || "AAMB" };
    if (photo) mail.inlineImages = { lieu: photo };
    envoyerMail_(mail, contact);
    Logger.log("✅ Email envoyé à " + recipient + " (" + attachments.length + " PJ)");
    return "OK";
  } catch (err) {
    Logger.log("❌ ERREUR CRITIQUE ENVOI MAIL : " + err.toString());
    try { MailApp.sendEmail(emailCopie_(), "⚠️ AAMB formulaire : email non envoyé", "Inscription " + (data.companyName || '') + " (" + data.token + ") enregistrée, mais l'email a échoué : " + err); } catch (x) { /* ignore */ }
    return "ERREUR: " + err.toString();
  }
}

function sectionHtml_(title, rowsHtml) {
  return '<div style="background:#f8fafb;padding:16px 18px;border-radius:8px;margin-bottom:16px;border:1px solid #e2e8ec;">' +
    '<h2 style="color:#0a4c6a;margin:0 0 8px;border-bottom:2px solid #4a8b38;padding-bottom:8px;font-size:17px;">' + String(title).replace(/</g, '&lt;') + '</h2>' +
    '<table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">' + rowsHtml + '</table></div>';
}

/* Adresse(s) en copie des emails : feuille Paramètres (emailCopie, sinon emailContact).
   Plusieurs adresses possibles, séparées par des virgules. */
/* Envoi avec l'adresse de l'AAMB comme expéditeur (ex. jtb.partenaire@aamb.asso.fr) si elle est
   déclarée dans Gmail (« Envoyer des e-mails en tant que ») sur le compte qui exécute le script.
   Sinon : envoi classique depuis ce compte (le nom affiché et l'adresse de réponse restent ceux de l'AAMB). */
function envoyerMail_(mail, expediteur) {
  expediteur = String(expediteur || '').trim().toLowerCase();
  try {
    if (expediteur && expediteur !== String(Session.getEffectiveUser().getEmail()).toLowerCase()) {
      const alias = GmailApp.getAliases().map(a => String(a).toLowerCase());
      if (alias.indexOf(expediteur) >= 0) {
        const opt = { htmlBody: mail.htmlBody, cc: mail.cc, replyTo: mail.replyTo, name: mail.name, attachments: mail.attachments, from: expediteur };
        if (mail.inlineImages) opt.inlineImages = mail.inlineImages;
        GmailApp.sendEmail(mail.to, mail.subject, 'Voir la version HTML de ce message.', opt);
        return 'alias';
      }
      Logger.log('ℹ️ ' + expediteur + " n'est pas déclarée en « Envoyer en tant que » : envoi depuis le compte du script.");
    }
  } catch (err) { Logger.log('⚠️ Envoi via alias impossible (' + err + ') : envoi classique.'); }
  MailApp.sendEmail(mail);
  return 'compte';
}

/* À lancer depuis l'éditeur : autorise l'envoi Gmail et indique les adresses d'expédition disponibles */
function testExpediteur() {
  const moi = Session.getEffectiveUser().getEmail();
  const alias = GmailApp.getAliases();
  Logger.log('Compte du script : ' + moi);
  Logger.log('Adresses « Envoyer en tant que » : ' + (alias.length ? alias.join(', ') : 'aucune'));
}

function emailCopie_() {
  try {
    const sp = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Paramètres');
    if (sp && sp.getLastRow() > 1) {
      const vals = {};
      sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(r => { if (r[2]) vals[String(r[2]).trim()] = String(r[1]).trim(); });
      const v = vals.emailCopie || vals.emailContact;
      if (v && /@/.test(v)) return v.replace(/[;\s]+/g, ',').replace(/,+/g, ',').replace(/^,|,$/g, '');
    }
  } catch (err) { Logger.log('emailCopie : ' + err); }
  return EMAIL_COPIE_DEFAUT;
}

/* Documents joints à chaque email : feuille Paramètres (piecesJointes), noms de fichiers
   séparés par des virgules, déposés à la racine du dépôt GitHub (servis par GitHub Pages).
   Seuls des noms de fichiers simples sont acceptés (pas de chemin ni d'adresse externe). */
const PJ_BASE_URL = 'https://aamb-accescontrole.github.io/Inscription_partenaires/';
const PJ_DEFAUT = 'etiquette_insertions_sacoches_lots.pdf, etiquette_stand.pdf, RIB_AAMB_CM.pdf';

/* Photo du lieu intégrée au mail (pièce « inline », pas d'image externe à télécharger).
   Nom de fichier simple uniquement, lu sur GitHub Pages ; null si absente. */
function imageLieu_(nom) {
  nom = String(nom || '').trim();
  if (!/^[\w.\- ]+\.(jpe?g|png|webp)$/i.test(nom) || nom.indexOf('..') >= 0) return null;
  try {
    const rep = UrlFetchApp.fetch(PJ_BASE_URL + encodeURIComponent(nom), { muteHttpExceptions: true, followRedirects: true });
    if (rep.getResponseCode() !== 200) { Logger.log('⚠️ Photo du lieu introuvable : ' + nom); return null; }
    return rep.getBlob().setName(nom);
  } catch (err) { Logger.log('❌ Photo du lieu : ' + err); return null; }
}

function piecesJointesFixes_() {
  let liste = PJ_DEFAUT;
  try {
    const sp = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Paramètres');
    if (sp && sp.getLastRow() > 1) {
      sp.getRange(2, 1, sp.getLastRow() - 1, 3).getValues().forEach(r => { if (String(r[2]).trim() === 'piecesJointes') liste = String(r[1]); });
    }
  } catch (err) { Logger.log('piecesJointes : ' + err); }
  const noms = liste.split(/[,;\n]+/).map(n => n.trim()).filter(n => /^[\w.\- ]+\.pdf$/i.test(n) && n.indexOf('..') < 0);
  if (!noms.length) return [];
  const cache = CacheService.getScriptCache();
  const blobs = [];
  noms.forEach(nom => {
    try {
      const cle = 'pj_' + nom;
      const enCache = cache.get(cle);
      if (enCache) { blobs.push(Utilities.newBlob(Utilities.base64Decode(enCache), 'application/pdf', nom)); return; }
      const rep = UrlFetchApp.fetch(PJ_BASE_URL + encodeURIComponent(nom), { muteHttpExceptions: true, followRedirects: true });
      if (rep.getResponseCode() !== 200) { Logger.log('⚠️ PJ introuvable (' + rep.getResponseCode() + ') : ' + nom); return; }
      const blob = rep.getBlob().setName(nom).setContentType('application/pdf');
      blobs.push(blob);
      const b64 = Utilities.base64Encode(blob.getBytes());
      if (b64.length < 95000) cache.put(cle, b64, 21600); // le cache n'accepte que ~100 Ko par entrée
    } catch (err) { Logger.log('❌ PJ ' + nom + ' : ' + err); }
  });
  return blobs;
}

function base64ToBlob(base64Data, contentType, fileName) {
  const base64String = base64Data.indexOf(',') >= 0 ? base64Data.split(',')[1] : base64Data;
  return Utilities.newBlob(Utilities.base64Decode(base64String), contentType, fileName);
}

function testEnvoiMail() {
  MailApp.sendEmail(emailCopie_(), "Test autorisation AAMB", "✅ L'autorisation MailApp fonctionne.");
}
