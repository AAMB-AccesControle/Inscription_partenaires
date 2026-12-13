/* =====================================================================
   AAMB - Formulaire d'inscription partenaire  -  moteur v1.0
   Le formulaire est entièrement construit à partir de la configuration
   (Google Sheet « Configuration » + « Paramètres », ou CONFIG_DEFAUT).
   ===================================================================== */
'use strict';

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxrBpkvroCmgWB-bK0Kt6ZEeNgTUjVcVZMyH8OtTCDsrXIw8PJhrfCgoZWkMoJZ7aM/exec';
const APP_VERSION = '1.7';
const CONFIG_CACHE_KEY = 'aamb_partenaire_config_v1';
const CONFIG_TIMEOUT_MS = 8000;

/* Anciennes colonnes « une case = une colonne » (v0.93) : lecture des
   anciens enregistrements et envoi en double pour compatibilité. */
const LEGACY_CHECKBOX = {
  quality: { autre: 'Autre', distributeur: 'Distributeur', fabricant: 'Fabricant/Constructeur', maintenance: 'Maintenance & Contrôle', service: 'Service' },
  sector: { accessoires: 'Accessoires/Câbles/Consommables/Etiquetage', appareils: 'Appareils de mesures', batterie: 'Batterie', bras: 'Bras/Table opératoire/Scialytique', desinfection: 'Désinfection/Stérilisation', endoscopie: 'Endoscopie', exploration: 'Exploration fonctionnelle', humanitaire: 'Humanitaire', imagerie: 'Imagerie Médicale', instrumentation: 'Instrumentation de chirurgie', laboratoire: 'Laboratoire', maintenances: 'Maintenances', metrologie: 'Métrologie', monitorage: 'Monitorage', odontologie: 'Odontologie', optique: 'Optique/lampes', perfusion: 'Perfusion', rechauffement: 'Réchauffement patient', ventilation: 'Ventilation', autres: 'Autres' }
};

/* ---------- état ---------- */
const S = {
  config: null,        // { version, params, rows }
  steps: [],           // [{ title, items: [...] }]
  questions: {},       // id -> row
  current: 0,          // index de l'étape affichée (steps.length = récap)
  editToken: null,
  original: null,      // valeurs enregistrées (mode modification)
  originalLines: null
};

/* ---------- utilitaires ---------- */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cssId = s => String(s).replace(/[^A-Za-z0-9_-]/g, '_');

function parseAmount(v) {
  if (v === null || v === undefined) return 0;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const s = String(v).replace(/\s| | |€/g, '').replace(',', '.');
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}
function formatPrice(n) {
  const neg = n < 0; n = Math.abs(Math.round(n * 100) / 100);
  const parts = n.toFixed(2).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '- ' : '') + parts[0] + ',' + parts[1] + ' € TTC';
}
function slugify(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim()
    .split(' ').slice(0, 5).map((w, i) => i ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join('') || 'q';
}
function generateToken() {
  if (window.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* ignore */ } }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}
function storageGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function storageSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

/* ---------- configuration ---------- */
function normalizeConfig(cfg) {
  const rows = (cfg.rows || []).map(r => Object.assign({}, r, {
    type: String(r.type || '').trim(),
    options: (r.options || []).filter(o => o && String(o.label).trim() !== '').map(o => ({ label: String(o.label).trim(), price: parseAmount(o.price) })),
    price: parseAmount(r.price),
    max: r.max === '' || r.max == null ? null : parseInt(r.max, 10),
    req: r.req === true || /^oui$/i.test(String(r.req || '')),
    bc: r.bc === true || /^oui$/i.test(String(r.bc || ''))
  }));
  const used = {};
  rows.forEach(r => {
    if (!/^(1[01]?|[2-9])$/.test(r.type)) return;
    if (!r.id) r.id = slugify(r.q);
    let id = r.id, n = 2;
    while (used[id]) id = r.id + n++;
    r.id = id; used[id] = true;
  });
  return { version: cfg.version || '', params: Object.assign({}, window.CONFIG_DEFAUT.params, cfg.params || {}), rows };
}

function buildModel() {
  S.steps = []; S.questions = {};
  let step = null, block = null;
  S.config.rows.forEach(r => {
    if (r.type === 'A') { step = { title: r.q, info: r.info || '', blocks: [] }; S.steps.push(step); block = null; return; }
    if (!step) { step = { title: 'Informations', blocks: [] }; S.steps.push(step); }
    if (r.type === 'B' || !block) { block = { title: r.type === 'B' ? r.q : '', info: r.type === 'B' ? (r.info || '') : '', items: [] }; step.blocks.push(block); if (r.type === 'B') return; }
    r.stepTitle = step.title; r.blockTitle = block.title;
    block.items.push(r);
    if (r.id) S.questions[r.id] = r;
  });
}

function fetchWithTimeout(url, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(url, { cache: 'no-store' }).then(r => { clearTimeout(t); resolve(r); }, e => { clearTimeout(t); reject(e); });
  });
}
async function fetchRemoteConfig() {
  const res = await fetchWithTimeout(SCRIPT_URL + '?action=config', CONFIG_TIMEOUT_MS);
  const json = await res.json();
  if (!json || !Array.isArray(json.rows) || !json.rows.length) throw new Error(json && json.error ? json.error : 'configuration vide');
  return json;
}

/* ---------- règles spéciales (identifiants réservés) ---------- */
function boothCount(values) {
  const v = values.boothSpaces;
  if (v === undefined || v === '') return -1;
  const m = String(v).match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}
function dynamicMax(row, values) {
  const p = S.config.params, b = Math.max(0, boothCount(values));
  if (row.id === 'wedIncludedMeals') return b * parseAmount(p.repasInclusMercredi);
  if (row.id === 'thuIncludedMeals') return b * parseAmount(p.repasInclusJeudi);
  if (row.id === 'galaFreeEntries') return b * parseAmount(p.galaInclus);
  return row.max;
}
function optionPrice(row, opt, values) {
  if (row.id === 'adDocuments' && opt.price > 0 && boothCount(values) === 0) return parseAmount(S.config.params.prixDocsSansStand);
  // Organisation humanitaire : seul le PREMIER emplacement est au tarif préférentiel,
  // les suivants restent au tarif normal (ex. 2 emplacements = 300 € + 1 900 €).
  if (row.id === 'boothSpaces' && opt.price > 0 && estHumanitaire(values)) {
    const n = Math.max(1, (String(opt.label).match(/\d+/) || [1])[0] * 1);
    return opt.price - opt.price / n + parseAmount(S.config.params.prixStandHumanitaire);
  }
  return opt.price;
}
/* Tarif préférentiel : le nom de la société contient l'une des organisations
   listées dans Paramètres (sans tenir compte des majuscules, accents, apostrophes). */
const normNom = s => ' ' + String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
function estHumanitaire(values) {
  const p = S.config.params;
  if (!p.orgsHumanitaires || !parseAmount(p.prixStandHumanitaire)) return false;
  const nom = normNom(values.companyName);
  if (nom.trim() === '') return false;
  return String(p.orgsHumanitaires).split(/[;\n]+/).map(normNom).filter(o => o.trim()).some(o => nom.includes(o));
}

/* ---------- valeurs ---------- */
function isVisible(row, values) {
  if (!row.condId) return true;
  const target = S.questions[row.condId];
  if (target && !isVisible(target, values)) return false;
  const v = values[row.condId];
  const expected = String(row.condVal || '').trim().toLowerCase();
  if (target && target.type === '8') return parseChoices(target, v).map(s => s.toLowerCase()).includes(expected);
  return String(v == null ? '' : v).trim().toLowerCase() === expected;
}

/* Cases cochées enregistrées sous la forme « A, B, C ». Un libellé peut
   lui-même contenir une virgule : on reconnaît donc les libellés connus. */
function parseChoices(row, raw) {
  let rest = ', ' + String(raw || '').trim() + ', ';
  const found = [];
  (row.options || []).slice().sort((a, b) => b.label.length - a.label.length).forEach(o => {
    const token = ', ' + o.label + ', ';
    const i = rest.indexOf(token);
    if (i >= 0) { found.push(o.label); rest = rest.slice(0, i) + ', ' + rest.slice(i + token.length); }
  });
  // valeurs inconnues (option supprimée depuis) : conservées telles quelles
  rest.split(',').map(s => s.trim()).filter(Boolean).forEach(s => found.push(s));
  const order = (row.options || []).map(o => o.label);
  return found.sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999));
}

function readValues() {
  const values = {};
  Object.values(S.questions).forEach(row => {
    const id = row.id, t = row.type;
    if (t === '7') { const c = $(`input[name="${id}"]:checked`); values[id] = c ? c.value : ''; }
    else if (t === '8') { values[id] = $$(`input[data-group="${id}"]:checked`).map(c => c.value).join(', '); }
    else if (t === '11') {
      $$(`#persons_${cssId(id)} .person-group`).forEach((g, i) => {
        const n = i + 1;
        values[id + 'Name' + n] = $('.p-name', g).value.trim();
        values[id + 'Phone' + n] = $('.p-phone', g).value.trim();
        values[id + 'Email' + n] = $('.p-email', g).value.trim();
      });
    } else { const el = $(`[name="${id}"]`); values[id] = el ? String(el.value).trim() : ''; }
  });
  return values;
}

function personsOf(row, values) {
  const list = [];
  for (let i = 1; i <= (row.max || 10); i++) {
    const n = values[row.id + 'Name' + i] || '', p = values[row.id + 'Phone' + i] || '', e = values[row.id + 'Email' + i] || '';
    if (n || p || e) list.push({ n, p, e });
  }
  return list;
}

/* Calcule toutes les lignes (affichage, montant) : source unique pour
   le total en direct, le récapitulatif et les bons de commande. */
function computeLines(values) {
  const lines = [];
  S.config.rows.forEach(row => {
    if (!row.id) return;
    const visible = isVisible(row, values);
    let display = '', amount = 0, empty = true;
    if (visible) {
      const raw = values[row.id];
      switch (row.type) {
        case '6': case '7': {
          const opt = row.options.find(o => o.label === raw);
          display = raw || ''; empty = !raw;
          if (opt) amount = optionPrice(row, opt, values);
          if (opt && row.id === 'boothSpaces' && opt.price > 0 && estHumanitaire(values)) display += ' (tarif organisation humanitaire)';
          break;
        }
        case '8': {
          const chosen = parseChoices(row, raw);
          display = chosen.join(', '); empty = !chosen.length;
          chosen.forEach(l => { const o = row.options.find(x => x.label === l); if (o) amount += o.price; });
          break;
        }
        case '9': {
          const a = parseAmount(raw); amount = a; empty = !raw || a === 0;
          display = raw ? formatPrice(a) : '';
          break;
        }
        case '10': {
          const q = parseInt(raw, 10) || 0; amount = q * row.price; empty = q === 0;
          display = q ? q + ' × ' + formatPrice(row.price).replace(' TTC', '') : '0';
          break;
        }
        case '5': {
          const q = parseInt(raw, 10) || 0; empty = q === 0; display = String(q);
          break;
        }
        case '11': {
          const list = personsOf(row, values); empty = !list.length;
          display = list.map(x => [x.n, x.p, x.e].filter(Boolean).join(' - ')).join(' ; ');
          break;
        }
        default: display = raw || ''; empty = !raw;
      }
    }
    lines.push({ id: row.id, row, visible, display, amount, empty,
      label: row.short || row.q, step: row.stepTitle, block: row.blockTitle,
      priced: row.type === '9' || row.type === '10' || (['6', '7', '8'].includes(row.type) && (row.options.some(o => o.price > 0) || row.id === 'adDocuments')) });
  });
  // Remise pour inscription anticipée (feuille Paramètres)
  const p = S.config.params, remise = parseAmount(p.remiseAnticipee), limite = parseDate(p.dateLimiteRemise);
  const sousTotal = totalOf(lines);
  // pas de remise anticipée en plus du tarif préférentiel humanitaire
  if (remise > 0 && limite && sousTotal > 0 && !estHumanitaire(values) && (S.inscriptionDate || new Date()) < limite) {
    const label = p.libelleRemise || 'Remise inscription anticipée';
    lines.push({ id: 'remiseAnticipee', row: { type: 'R', bc: true, q: label, short: label, options: [] }, visible: true,
      display: 'Inscription avant le ' + formatDateFr(limite), amount: -Math.min(remise, sousTotal), empty: false,
      label, step: '🎁 Remise', block: '', priced: true });
  }
  return lines;
}
function parseDate(v) {
  if (!v) return null;
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) { const d = new Date(s); if (!isNaN(d)) return d; }   // date et heure complètes
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  const d = new Date(s); return isNaN(d) ? null : d;
}
const formatDateFr = d => ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
const DYNAMIC_MAX_IDS = ['wedIncludedMeals', 'thuIncludedMeals', 'galaFreeEntries'];
const usesSelect = row => row.type === '10' || (row.type === '5' && (row.max != null || DYNAMIC_MAX_IDS.includes(row.id)));
const totalOf = lines => lines.reduce((s, l) => s + (l.visible ? l.amount : 0), 0);

/* ---------- rendu ---------- */
function renderAll(keepValues) {
  const values = keepValues || null;
  buildModel();
  const p = S.config.params;
  document.title = 'Formulaire Partenaire - ' + p.titre;
  $('#evtTitle').textContent = p.titre;
  $('#evtSubtitle').textContent = p.sousTitre;
  $('#evtPlace').textContent = [p.lieuDates, p.adresseLieu].filter(Boolean).join(' — ');
  // Photo du lieu (paramètre imageLieu : fichier déposé sur GitHub) — masquée si absente ou introuvable
  const venue = $('#venue'), img = $('#venueImg'), fic = String(p.imageLieu || '').trim();
  if (venue && img && /^[\w.\- ]+\.(jpe?g|png|webp)$/i.test(fic)) {
    img.onerror = () => { venue.hidden = true; };
    img.onload = () => { venue.hidden = false; };
    img.alt = 'Lieu du congrès' + (p.adresseLieu ? ' : ' + p.adresseLieu : '');
    $('#venueCaption').textContent = p.lieuDates || p.adresseLieu || '';
    if (img.getAttribute('src') !== fic) img.src = fic;
  } else if (venue) venue.hidden = true;
  $('#footerContact').innerHTML = 'Une question ? <a href="mailto:' + esc(p.emailContact) + '">' + esc(p.emailContact) + '</a>';

  const host = $('#steps');
  host.innerHTML = '';
  S.steps.forEach((step, si) => {
    const sec = document.createElement('section');
    sec.className = 'section'; sec.dataset.step = si;
    sec.innerHTML = `<h2 class="section-title">${esc(step.title)}${helpButton(step.info)}</h2>`;
    step.blocks.forEach(block => {
      const box = document.createElement('div');
      box.className = 'sub-section';
      if (block.title || block.info) box.innerHTML = `<div class="sub-section-title">${esc(block.title)}${helpButton(block.info)}</div>`;
      let grid = null;
      let cols = null, col = null;
      block.items.forEach(row => {
        if (row.type === 'E') {   // « E - Colonne » : les questions suivantes s'affichent côte à côte
          if (!cols) { cols = document.createElement('div'); cols.className = 'columns'; box.appendChild(cols); }
          col = document.createElement('div'); col.className = 'column';
          if (row.q) col.innerHTML = `<div class="column-title">${esc(row.q)}</div>`;
          cols.appendChild(col); grid = null;
          return;
        }
        const el = renderRow(row);
        if (!el) return;
        if (col) { col.appendChild(el); return; }
        const inline = ['1', '3', '4', '5'].includes(row.type) && !row.info;
        if (inline) {
          if (!grid) { grid = document.createElement('div'); grid.className = 'inline-fields'; box.appendChild(grid); }
          grid.appendChild(el);
        } else { grid = null; box.appendChild(el); }
      });
      sec.appendChild(box);
    });
    sec.appendChild(navButtons(si));
    host.appendChild(sec);
  });
  const recap = document.createElement('section');
  recap.className = 'section'; recap.dataset.step = S.steps.length; recap.id = 'recapSection';
  recap.innerHTML = `<h2 class="section-title">📊 Récapitulatif de votre inscription</h2>
    <div id="editBanner" class="edit-banner" hidden></div>
    <div id="recapBody"></div>
    <div class="recap-total"><span>MONTANT TOTAL TTC</span><span id="recapTotal">0,00 € TTC</span></div>
    <div id="recapDelta" class="recap-delta" hidden></div>
    <div class="buttons"><button type="button" class="btn-secondary" data-nav="prev">← Retour pour modifier</button>
    <button type="button" class="btn-primary" id="submitBtn">${S.editToken ? '✓ Enregistrer les modifications' : '✓ Valider et envoyer'}</button></div>`;
  host.appendChild(recap);
  renderStepper();
  if (values) writeValues(values);
  refresh();
  showStep(Math.min(S.current, S.steps.length), true);
}

function navButtons(si) {
  const d = document.createElement('div');
  d.className = 'buttons';
  const prev = si > 0 ? `<button type="button" class="btn-secondary" data-nav="prev">← ${esc(stripEmoji(S.steps[si - 1].title))}</button>` : '<span></span>';
  const nextTitle = si + 1 < S.steps.length ? stripEmoji(S.steps[si + 1].title) : 'Récapitulatif';
  d.innerHTML = prev + `<button type="button" class="btn-primary" data-nav="next">Continuer : ${esc(nextTitle)} →</button>`;
  return d;
}
/* Bouton « ? » : affiche le texte de la convention dans une bulle */
function helpButton(text) {
  if (!text) return '';
  return `<span class="help-wrap"><button type="button" class="help-btn" aria-label="Informations" aria-expanded="false">?</button><span class="help-bubble" role="tooltip" hidden>${richText(text)}</span></span>`;
}
/* Texte simple -> HTML lisible : paragraphes, listes « - », MAJUSCULES: en gras */
function richText(t) {
  const blocks = String(t || '').replace(/\r/g, '').split(/\n\s*\n/);
  return blocks.map(b => {
    const lines = b.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return '';
    // regroupe les lignes en paragraphes et listes à puces successifs
    let html = '', para = [], list = [];
    const flushP = () => { if (para.length) html += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; };
    const flushL = () => { if (list.length) html += '<ul>' + list.map(l => '<li>' + inline(l) + '</li>').join('') + '</ul>'; list = []; };
    lines.forEach(l => { if (/^[-•]\s/.test(l)) { flushP(); list.push(l.replace(/^[-•]\s*/, '')); } else { flushL(); para.push(l); } });
    flushP(); flushL();
    return html;
  }).join('');
}
function inline(s) {
  return esc(s).replace(/^([A-ZÀ-Ý0-9'’ \/&-]{3,}\s?:)/, '<strong>$1</strong>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}
function closeBubbles(except) {
  $$('.help-bubble').forEach(b => { if (b !== except) { b.hidden = true; b.parentElement.classList.remove('open'); const btn = b.previousElementSibling; if (btn) btn.setAttribute('aria-expanded', 'false'); } });
}
function stripEmoji(s) { return String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2139}\u{FE0F}\u{200D}]/gu, '').trim(); }

function renderRow(row) {
  const t = row.type;
  const wrap = document.createElement('div');
  wrap.className = 'form-group';
  if (row.id) { wrap.dataset.q = row.id; }
  if (row.condId) wrap.dataset.cond = '1';
  const help = row.info ? `<div class="help">${esc(row.info).replace(/\n/g, '<br>')}</div>` : '';
  const label = text => `<label class="q-label${row.req ? ' required' : ''}" ${row.id ? `for="f_${cssId(row.id)}"` : ''}>${esc(text)}</label>`;
  const priceTag = `<span class="price-display" data-price-for="${esc(row.id || '')}"></span>`;
  const id = row.id, fid = 'f_' + cssId(id || '');
  switch (t) {
    case 'F':
      wrap.className = 'reading';
      wrap.innerHTML = richText(row.q);
      return wrap;
    case 'C':
      wrap.className = row.style === 'titre' ? 'info-title' : 'price-info';
      wrap.innerHTML = esc(row.q).replace(/\n/g, '<br>');
      return wrap;
    case '1': case '3': case '4':
      wrap.innerHTML = label(row.q) + `<input id="${fid}" type="${t === '3' ? 'email' : t === '4' ? 'tel' : 'text'}" name="${esc(id)}" autocomplete="off">` + help;
      return wrap;
    case '2':
      wrap.innerHTML = label(row.q) + `<textarea id="${fid}" name="${esc(id)}" rows="3"></textarea>` + help;
      return wrap;
    case '5': case '10': {
      if (!usesSelect(row)) {
        wrap.innerHTML = label(row.q) + `<input id="${fid}" type="number" min="0" step="1" inputmode="numeric" name="${esc(id)}" value="0">` + help;
        return wrap;
      }
      const unit = t === '10' ? ` <span class="unit-price">(${esc(formatPrice(row.price))} l'unité)</span>` : '';
      wrap.innerHTML = `<label class="q-label${row.req ? ' required' : ''}" for="${fid}">${esc(row.q)}${unit}</label>` +
        `<div class="field-with-price"><select id="${fid}" name="${esc(id)}" data-numeric="1"></select>${t === '10' ? priceTag : ''}</div>` + help;
      return wrap;
    }
    case '6': {
      const opts = row.options.map(o => `<option value="${esc(o.label)}">${esc(o.label)}</option>`).join('');
      wrap.innerHTML = label(row.q) + `<div class="field-with-price"><select id="${fid}" name="${esc(id)}"><option value="">Sélectionnez...</option>${opts}</select>${priceTag}</div>` +
        `<div class="booth-info" data-booth-info="${esc(id)}" hidden></div>` + help;
      return wrap;
    }
    case '7': case '8': {
      const isRadio = t === '7';
      const items = row.options.map((o, i) => `<label class="choice-item"><input type="${isRadio ? 'radio' : 'checkbox'}" ${isRadio ? `name="${esc(id)}"` : `data-group="${esc(id)}"`} value="${esc(o.label)}" id="${fid}_${i}"><span>${esc(o.label)}</span><span class="opt-price" data-opt-price="${esc(id)}|${i}"></span></label>`).join('');
      wrap.innerHTML = `<div class="q-label${row.req ? ' required' : ''}">${esc(row.q)}</div><div class="choice-group ${isRadio ? 'is-radio' : 'is-checkbox'}" role="${isRadio ? 'radiogroup' : 'group'}">${items}</div>${priceTag}` + help;
      return wrap;
    }
    case '9':
      wrap.innerHTML = label(row.q) + `<div class="field-with-price"><div class="amount-input"><input id="${fid}" type="text" inputmode="decimal" name="${esc(id)}" placeholder="0,00" autocomplete="off"><span>€ TTC</span></div>${priceTag}</div>` + help;
      return wrap;
    case '11':
      wrap.innerHTML = `<div id="persons_${cssId(id)}" class="persons" data-max="${row.max || 10}"></div><button type="button" class="btn-add-person" data-add-person="${esc(id)}">+ Ajouter une personne</button>` + help;
      setTimeout(() => { if (!$(`#persons_${cssId(id)} .person-group`)) addPerson(id); }, 0);
      return wrap;
    default:
      return null;
  }
}

function addPerson(id, data) {
  const box = $(`#persons_${cssId(id)}`);
  if (!box) return;
  const max = parseInt(box.dataset.max, 10) || 10;
  const n = $$('.person-group', box).length;
  if (n >= max) { toast('Maximum ' + max + ' personnes.'); return; }
  const g = document.createElement('div');
  g.className = 'person-group';
  g.innerHTML = `<div class="person-title"><span class="person-number">Personne ${n + 1}</span><button type="button" class="btn-remove-person" title="Supprimer cette personne" aria-label="Supprimer">✕</button></div>
    <div class="inline-fields">
      <div class="form-group"><label>NOM et Prénom</label><input type="text" class="p-name" autocomplete="off"></div>
      <div class="form-group"><label>Téléphone</label><input type="tel" class="p-phone" autocomplete="off"></div>
      <div class="form-group"><label>Adresse email</label><input type="email" class="p-email" autocomplete="off"></div>
    </div>`;
  if (data) { $('.p-name', g).value = data.n || ''; $('.p-phone', g).value = data.p || ''; $('.p-email', g).value = data.e || ''; }
  box.appendChild(g);
}
function removePerson(btn) {
  const box = btn.closest('.persons');
  const groups = $$('.person-group', box);
  if (groups.length <= 1) { $$('input', groups[0]).forEach(i => { i.value = ''; }); }
  else btn.closest('.person-group').remove();
  $$('.person-group', box).forEach((g, i) => { $('.person-number', g).textContent = 'Personne ' + (i + 1); });
  refresh();
}

function fillNumericSelect(sel, max, current) {
  const m = Math.max(0, isFinite(max) && max !== null ? max : 10);
  if (sel.options.length !== m + 1) {
    sel.innerHTML = '';
    for (let i = 0; i <= m; i++) { const o = document.createElement('option'); o.value = i; o.textContent = i; sel.appendChild(o); }
  }
  const c = Math.min(parseInt(current, 10) || 0, m);
  sel.value = String(c);
}

function writeValues(values) {
  Object.values(S.questions).forEach(row => {
    const id = row.id, v = values[id];
    if (row.type === '11') {
      const box = $(`#persons_${cssId(id)}`); if (!box) return;
      box.innerHTML = '';
      const list = personsOf(row, values);
      (list.length ? list : [null]).forEach(p => addPerson(id, p));
      return;
    }
    if (v === undefined || v === null) return;
    if (row.type === '7') { $$(`input[name="${id}"]`).forEach(r => { r.checked = r.value === String(v); }); }
    else if (row.type === '8') {
      const chosen = parseChoices(row, v);
      $$(`input[data-group="${id}"]`).forEach(c => { c.checked = chosen.includes(c.value); });
    } else {
      const el = $(`[name="${id}"]`); if (!el) return;
      if (el.dataset.numeric) fillNumericSelect(el, Math.max(parseInt(v, 10) || 0, el.options.length - 1), v);
      else if (row.type === '9' && /^-?\d+(\.\d+)?$/.test(String(v))) el.value = String(v).replace('.', ',');
      else el.value = el.type === 'number' && v === '' ? '0' : String(v);
    }
  });
}

/* Met à jour tout ce qui dépend des réponses (visibilité, menus dépendants,
   prix affichés, total en direct). Appelée à chaque saisie. */
function refresh() {
  let values = readValues();
  Object.values(S.questions).forEach(row => {
    if (usesSelect(row)) {
      const sel = $(`[name="${row.id}"]`); if (!sel) return;
      const max = dynamicMax(row, values);
      fillNumericSelect(sel, max == null ? 10 : max, sel.value);
    }
  });
  values = readValues();
  const lines = computeLines(values);
  const byId = {}; lines.forEach(l => { byId[l.id] = l; });
  $$('[data-q]').forEach(el => {
    const l = byId[el.dataset.q]; if (!l) return;
    el.hidden = !l.visible;
  });
  $$('[data-price-for]').forEach(el => {
    const l = byId[el.dataset.priceFor];
    el.textContent = l && l.visible && l.priced && (l.amount || !l.empty) ? '+ ' + formatPrice(l.amount) : '';
  });
  $$('[data-opt-price]').forEach(el => {
    const [qid, i] = el.dataset.optPrice.split('|');
    const row = S.questions[qid]; const o = row && row.options[+i];
    const pr = o ? optionPrice(row, o, values) : 0;
    el.textContent = pr > 0 ? formatPrice(pr) : '';
  });
  const b = boothCount(values);
  $$('[data-booth-info]').forEach(el => {
    if (el.dataset.boothInfo !== 'boothSpaces' || b < 0) { el.hidden = true; return; }
    const p = S.config.params;
    el.hidden = false;
    if (b === 0) { el.className = 'booth-info warn'; el.textContent = 'Aucun repas ni soirée de gala inclus avec cette réservation.'; }
    else if (estHumanitaire(values)) {
      const w = b * parseAmount(p.repasInclusMercredi), j = b * parseAmount(p.repasInclusJeudi), g = b * parseAmount(p.galaInclus);
      el.className = 'booth-info ok';
      el.innerHTML = `💚 <strong>Tarif préférentiel organisation humanitaire</strong> : ${esc(formatPrice(parseAmount(p.prixStandHumanitaire)))} pour le premier emplacement${b > 1 ? ', les suivants au tarif normal' : ''} (non cumulable avec la remise d'inscription anticipée).<br>✅ Inclus : <strong>${w} repas le mercredi</strong>, <strong>${j} repas le jeudi</strong> et <strong>${g} soirée${g > 1 ? 's' : ''} de gala</strong>.`;
    }
    else {
      const w = b * parseAmount(p.repasInclusMercredi), j = b * parseAmount(p.repasInclusJeudi), g = b * parseAmount(p.galaInclus);
      el.className = 'booth-info ok';
      el.innerHTML = `✅ Inclus avec votre réservation : <strong>${w} repas de midi le mercredi</strong>, <strong>${j} repas de midi le jeudi</strong> et <strong>${g} soirée${g > 1 ? 's' : ''} de gala</strong>.`;
    }
  });
  const total = totalOf(lines);
  $('#liveTotalValue').textContent = formatPrice(total);
  $('#liveTotal').hidden = total === 0 && !S.editToken;
  return { values, lines, total };
}

/* ---------- navigation ---------- */
function renderStepper() {
  const names = S.steps.map(s => stripEmoji(s.title)).concat(['Récapitulatif']);
  $('#stepper').innerHTML = names.map((n, i) => `<li data-goto="${i}"><span class="dot">${i + 1}</span><span class="name">${esc(n)}</span></li>`).join('');
}
function showStep(i, silent) {
  S.current = i;
  $$('#steps .section').forEach(s => s.classList.toggle('active', +s.dataset.step === i));
  $$('#stepper li').forEach((li, k) => { li.classList.toggle('done', k < i); li.classList.toggle('active', k === i); });
  $('#progressBar').style.width = ((i + 1) / (S.steps.length + 1) * 100) + '%';
  if (i === S.steps.length) fillRecap();
  if (!silent) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep(i) {
  const values = readValues();
  const errors = [];
  const sec = $(`#steps .section[data-step="${i}"]`);
  $$('.has-error', sec).forEach(e => e.classList.remove('has-error'));
  $$('.error-msg', sec).forEach(e => e.remove());
  S.steps[i].blocks.forEach(b => b.items.forEach(row => {
    if (!row.id || !isVisible(row, values)) return;
    const v = values[row.id];
    let msg = '';
    if (row.req) {
      if (row.type === '9' ? (v === '' || v === undefined) : row.type === '5' || row.type === '10' ? false : !v) msg = row.type === '8' ? (row.options.length === 1 ? 'Cochez cette case pour continuer.' : 'Cochez au moins une case.') : 'Ce champ est obligatoire.';
    }
    if (!msg && v && row.type === '3' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Adresse email invalide.';
    if (!msg && v && row.type === '9' && !/^[\d\s.,€]+$/.test(v)) msg = 'Indiquez un montant en chiffres (ex. 500 ou 1 250,50).';
    if (!msg && row.type === '11') {
      const bad = $$(`#persons_${cssId(row.id)} .p-email`).find(e => e.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value));
      if (bad) msg = 'Une adresse email de représentant est invalide.';
    }
    if (msg) {
      const g = $(`[data-q="${row.id}"]`, sec);
      if (g) { g.classList.add('has-error'); const m = document.createElement('div'); m.className = 'error-msg'; m.textContent = msg; g.appendChild(m); }
      errors.push(g);
    }
  }));
  if (errors.length) {
    toast(errors.length === 1 ? 'Un champ est à compléter.' : errors.length + ' champs sont à compléter.');
    if (errors[0]) errors[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }
  return true;
}

let toastTimer = null;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}

/* ---------- récapitulatif + différences ---------- */
function diffLines(oldLines, newLines) {
  const old = {}; (oldLines || []).forEach(l => { old[l.id] = l; });
  return newLines.map(l => {
    const o = old[l.id];
    const before = o && o.visible ? o.display : '';
    const after = l.visible ? l.display : '';
    const beforeAmt = o && o.visible ? o.amount : 0, afterAmt = l.visible ? l.amount : 0;
    return Object.assign({}, l, { before, beforeAmount: beforeAmt, changed: S.original ? (norm(before) !== norm(after) || beforeAmt !== afterAmt) : false });
  });
}
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();

function fillRecap() {
  const { lines, total } = refresh();
  const rows = diffLines(S.originalLines, lines);
  const changed = rows.filter(r => r.changed);
  let html = '', step = null, block = null;
  rows.forEach(r => {
    if (!r.visible && !r.changed) return;
    if (r.step !== step) { if (step !== null) html += '</div>'; step = r.step; block = null; html += `<div class="recap-section"><h3>${esc(r.step)}</h3>`; }
    if (r.block !== block) { block = r.block; if (block) html += `<div class="recap-block">${esc(block)}</div>`; }
    const val = r.visible ? (r.display || '-') : '(supprimé)';
    const before = r.changed ? `<span class="recap-before">Avant : ${esc(r.before || '-')}${r.beforeAmount ? ' (' + esc(formatPrice(r.beforeAmount)) + ')' : ''}</span>` : '';
    const amt = r.priced && r.visible ? `<span class="recap-amount">${esc(formatPrice(r.amount))}</span>` : '';
    html += `<div class="recap-item${r.changed ? ' changed' : ''}"><span class="recap-label">${esc(r.label)}</span><span class="recap-value">${esc(val)}${before}</span>${amt}</div>`;
  });
  if (step !== null) html += '</div>';
  $('#recapBody').innerHTML = html;
  $('#recapTotal').textContent = formatPrice(total);
  const banner = $('#editBanner'), delta = $('#recapDelta');
  if (S.original) {
    banner.hidden = false;
    banner.innerHTML = changed.length
      ? `✏️ <strong>Mode modification</strong> : ${changed.length} correction${changed.length > 1 ? 's' : ''} surlignée${changed.length > 1 ? 's' : ''} en jaune. À la validation, vous recevrez un bon rectificatif (corrections seules) et le bon de commande complet mis à jour.`
      : '✏️ <strong>Mode modification</strong> : aucune correction pour l\'instant.';
    const oldTotal = totalOf(S.originalLines);
    const d = total - oldTotal;
    delta.hidden = d === 0;
    delta.textContent = d ? `Montant précédent : ${formatPrice(oldTotal)}  •  Écart : ${d > 0 ? '+ ' : ''}${formatPrice(d)}` : '';
  }
  return { lines, rows, changed, total };
}

/* ---------- envoi ---------- */
function buildPayload(values, lines, total) {
  const data = {};
  Object.keys(values).forEach(k => { data[k] = values[k]; });
  // Les réponses masquées (condition non remplie) sont envoyées vides
  lines.forEach(l => { if (!l.visible) { if (l.row.type === '11') return; data[l.id] = ''; } });
  // Montants normalisés (nombres) pour le Google Sheet
  lines.forEach(l => { if (l.row.type === '9' && l.visible && data[l.id] !== '') data[l.id] = parseAmount(data[l.id]); });
  const remise = lines.find(l => l.id === 'remiseAnticipee');
  data.remiseAnticipee = remise ? -remise.amount : 0;
  data.dateInscription = (S.inscriptionDate || new Date()).toISOString();
  data.montantTotal = Math.round(total * 100) / 100;
  data.configVersion = S.config.version || '';
  data.appVersion = APP_VERSION;
  return data;
}

async function submitForm() {
  const btn = $('#submitBtn');
  const original = btn.textContent;
  btn.disabled = true;
  try {
    const { lines, rows, changed, total } = fillRecap();
    if (S.original && !changed.length) {
      if (!confirm('Aucune correction n\'a été détectée. Voulez-vous quand même renvoyer le formulaire ?')) { btn.disabled = false; return; }
    }
    btn.textContent = 'Génération du bon de commande...';
    const values = readValues();
    const data = buildPayload(values, lines, total);
    data.timestamp = new Date().toISOString();
    data.token = S.editToken || generateToken();
    data.action = S.editToken ? 'update' : 'create';
    const ctx = { params: S.config.params, values, ref: data.token, date: new Date() };
    let pdf = null, pdfCorr = null;
    try { pdf = await window.BonDeCommande.complet(Object.assign({}, ctx, { lines, total })); }
    catch (e) { console.error('PDF', e); }
    if (S.original) {
      try { pdfCorr = await window.BonDeCommande.rectificatif(Object.assign({}, ctx, { rows: changed, lines, total, oldTotal: totalOf(S.originalLines) })); }
      catch (e) { console.error('PDF rectificatif', e); }
      data.corrections = changed.map(c => c.label + ' : ' + (c.before || '-') + ' → ' + (c.visible ? c.display || '-' : '(supprimé)')).join('\n');
      data.montantPrecedent = Math.round(totalOf(S.originalLines) * 100) / 100;
    }
    if (pdf) { data.pdfBase64 = pdf; data.pdfFileName = 'Bon_de_commande_' + fileSafe(values.companyName) + '.pdf'; }
    if (pdfCorr) { data.pdfCorrectionBase64 = pdfCorr; data.pdfCorrectionFileName = 'Bon_de_commande_rectificatif_' + fileSafe(values.companyName) + '.pdf'; }
    // Récapitulatif prêt à afficher dans l'email (mêmes calculs que le bon de commande)
    data.recap = rows.filter(r => (r.visible && !r.empty) || r.changed).map(r => ({
      e: stripEmoji(r.step), b: r.block, l: r.label, v: r.visible ? r.display : '(supprimé)',
      m: r.priced && r.visible ? Math.round(r.amount * 100) / 100 : null, c: !!r.changed, a: r.changed ? r.before : ''
    }));
    data.params = { titre: S.config.params.titre, nomEvenement: S.config.params.nomEvenement, lieuDates: S.config.params.lieuDates, emailContact: S.config.params.emailContact, mentionPaiement: S.config.params.mentionPaiement || '', imageLieu: S.config.params.imageLieu || '', adresseLieu: S.config.params.adresseLieu || '' };
    btn.textContent = 'Envoi en cours...';
    await sendToScript(data);
    try { window.localStorage.removeItem('aamb_partenaire_brouillon'); } catch (e) { /* ignore */ }
    $('#steps').hidden = true; $('#stepper').hidden = true; $('.progress-bar').hidden = true; $('#liveTotal').hidden = true;
    $('#successMessage').hidden = false;
    $('#successMessage p.detail').textContent = S.original
      ? 'Vos corrections ont été enregistrées. Vous allez recevoir par email le bon rectificatif et le bon de commande complet mis à jour.'
      : 'Les informations de votre société ont été pré-enregistrées avec succès. Vous allez recevoir votre bon de commande par email.';
    window.scrollTo(0, 0);
  } catch (err) {
    console.error(err);
    alert('L\'envoi n\'a pas abouti. Vérifiez votre connexion puis réessayez.\nSi le problème persiste, écrivez à ' + S.config.params.emailContact + '.');
    btn.textContent = original; btn.disabled = false;
  }
}
const fileSafe = s => (String(s || 'societe').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'societe').slice(0, 60);

/* Envoi « text/plain » : pas de requête préalable CORS, ce qui passe la
   plupart des proxys d'entreprise. On essaie de lire la réponse du script ;
   si le navigateur l'interdit, on renvoie en mode « no-cors » (comme la v0.93). */
async function sendToScript(data) {
  const body = JSON.stringify(data);
  try {
    const res = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, redirect: 'follow' });
    const txt = await res.text();
    let json = null; try { json = JSON.parse(txt); } catch (e) { /* réponse non JSON */ }
    if (json && json.success === false) throw new Error(json.error || 'Refusé par le serveur');
    return json;
  } catch (e) {
    if (e && e.message && /Refusé|serveur/.test(e.message)) throw e;
    await fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body });
    return null;
  }
}

/* ---------- chargement d'un enregistrement (lien « Modifier ») ---------- */
function upgradeLegacy(data) {
  Object.keys(LEGACY_CHECKBOX).forEach(g => {
    if (data[g]) return;
    const chosen = Object.keys(LEGACY_CHECKBOX[g]).filter(k => String(data[g + '_' + k] || '').toLowerCase() === 'oui').map(k => LEGACY_CHECKBOX[g][k]);
    if (chosen.length) data[g] = chosen.join(', ');
  });
  return data;
}
async function loadRecord(token) {
  const overlay = $('#loadingOverlay'), err = $('#loadingError');
  overlay.classList.add('active');
  try {
    const res = await fetchWithTimeout(SCRIPT_URL + '?token=' + encodeURIComponent(token), 20000);
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    upgradeLegacy(data);
    Object.keys(data).forEach(k => { if (typeof data[k] === 'number') data[k] = String(data[k]); });
    S.editToken = token;
    // La remise anticipée dépend de la date de la PREMIÈRE inscription
    S.inscriptionDate = parseDate(data.dateInscription) || parseDate(data.timestamp) || null;
    renderAll(data);
    S.original = readValues();
    S.originalLines = computeLines(S.original);
    $('#modeBadge').hidden = false;
    overlay.classList.remove('active');
  } catch (e) {
    err.textContent = '❌ ' + (e.message === 'timeout' ? 'Le serveur met trop de temps à répondre.' : e.message || 'Erreur lors du chargement des données.');
    err.hidden = false;
    setTimeout(() => overlay.classList.remove('active'), 4000);
  }
}

/* ---------- brouillon local (en cas de fermeture accidentelle) ---------- */
let draftTimer = null;
function saveDraft() {
  if (S.editToken) return;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => storageSet('aamb_partenaire_brouillon', JSON.stringify(readValues())), 600);
}

/* ---------- démarrage ---------- */
async function start() {
  const token = new URLSearchParams(location.search).get('token');
  // 1. affichage immédiat : dernière configuration connue, sinon celle par défaut
  let cached = null;
  try { cached = JSON.parse(storageGet(CONFIG_CACHE_KEY) || 'null'); } catch (e) { cached = null; }
  S.config = normalizeConfig(cached || window.CONFIG_DEFAUT);
  S.editToken = token;
  if (token) $('#loadingOverlay').classList.add('active');
  renderAll();
  if (!token) {
    let draft = null; try { draft = JSON.parse(storageGet('aamb_partenaire_brouillon') || 'null'); } catch (e) { draft = null; }
    if (draft && Object.values(draft).some(v => v && v !== '0')) {
      writeValues(draft); refresh();
      toast('Votre saisie précédente a été restaurée.');
    }
  }
  // 2. configuration à jour depuis le Google Sheet
  try {
    const remote = await fetchRemoteConfig();
    storageSet(CONFIG_CACHE_KEY, JSON.stringify(remote));
    if (!cached || JSON.stringify(cached) !== JSON.stringify(remote)) {
      const keep = token ? null : readValues();
      S.config = normalizeConfig(remote);
      if (!token) renderAll(keep);
    }
  } catch (e) {
    console.warn('Configuration en ligne indisponible, utilisation de la copie locale :', e.message);
  }
  // 3. lien de modification
  if (token) await loadRecord(token);
}

/* délégation d'événements : un seul écouteur pour tout le formulaire */
document.addEventListener('click', e => {
  const t = e.target;
  const hb = t.closest('.help-btn');
  if (hb) { const bub = hb.nextElementSibling; const open = bub.hidden; closeBubbles(bub); bub.hidden = !open; hb.setAttribute('aria-expanded', String(open)); hb.parentElement.classList.toggle('open', open); e.preventDefault(); return; }
  if (!t.closest('.help-bubble')) closeBubbles();
  const nav = t.closest('[data-nav]');
  if (nav) {
    if (nav.dataset.nav === 'next') { if (validateStep(S.current)) showStep(S.current + 1); }
    else showStep(S.current - 1);
    return;
  }
  const add = t.closest('[data-add-person]'); if (add) { addPerson(add.dataset.addPerson); return; }
  const rm = t.closest('.btn-remove-person'); if (rm) { removePerson(rm); return; }
  const go = t.closest('#stepper li');
  if (go) { const i = +go.dataset.goto; if (i < S.current) showStep(i); else if (i === S.current + 1 && validateStep(S.current)) showStep(i); return; }
  if (t.id === 'submitBtn') submitForm();
});
document.addEventListener('input', e => { if (e.target.closest('#partnerForm')) { const g = e.target.closest('.has-error'); if (g) { g.classList.remove('has-error'); const m = $('.error-msg', g); if (m) m.remove(); } refresh(); saveDraft(); } });
document.addEventListener('change', e => { if (e.target.closest('#partnerForm')) { refresh(); saveDraft(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeBubbles(); });
document.addEventListener('DOMContentLoaded', start);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
