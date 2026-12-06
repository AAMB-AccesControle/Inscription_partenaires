/* =====================================================================
   Bons de commande en PDF VECTORIEL (texte sélectionnable, net à tout
   zoom, fichier léger). Dessinés directement avec jsPDF, sans capture
   d'écran. Seul le logo est une image (réduite et compressée).
   ===================================================================== */
(function (root) {
  'use strict';
  const BRAND = [10, 76, 106], GREEN = [74, 139, 56], RED = [192, 57, 43], DARK = [40, 40, 40],
    GREY = [110, 110, 110], LIGHT = [244, 248, 250], LINE = [215, 222, 227], YELLOW = [255, 243, 176];
  const W = 210, H = 297, M = 14, BOTTOM = H - 20;

  /* Les polices standard des PDF ne connaissent que l'alphabet latin
     (accents, €, guillemets…) : on retire émojis et symboles exotiques. */
  const WINANSI_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
  function clean(s) {
    return String(s == null ? '' : s)
      .replace(/[   ]/g, ' ').replace(/→/g, '->').replace(/✓|✔/g, '')
      .split('').filter(c => c.charCodeAt(0) <= 0xff || WINANSI_EXTRA.indexOf(c) >= 0).join('')
      .replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
  }
  function money(n, signed) {
    const neg = n < 0; let v = Math.abs(Math.round(n * 100) / 100);
    const p = v.toFixed(2).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '- ' : (signed && n > 0 ? '+ ' : '')) + p[0] + ',' + p[1] + ' €';
  }
  const dateFr = d => ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();

  let logoPromise = null;
  function loadLogo() {
    if (root.BonDeCommande && root.BonDeCommande.logoDataUrl) return Promise.resolve(root.BonDeCommande.logoDataUrl);
    if (logoPromise) return logoPromise;
    logoPromise = new Promise(resolve => {
      if (typeof Image === 'undefined') return resolve(null);
      const img = new Image();
      img.onload = () => {
        try {
          const w = 420, h = Math.round(img.naturalHeight * w / img.naturalWidth);
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
          resolve({ data: c.toDataURL('image/jpeg', 0.9), ratio: h / w });
        } catch (e) { resolve(null); }
      };
      img.onerror = () => resolve(null);
      img.src = 'logo-aamb.png';
    });
    return logoPromise;
  }

  function newDoc() {
    const J = (root.jspdf && root.jspdf.jsPDF) || root.jsPDF;
    const doc = new J({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    doc.setFont('helvetica', 'normal');
    return doc;
  }
  const color = (doc, c, what) => { if (what === 'fill') doc.setFillColor(c[0], c[1], c[2]); else if (what === 'draw') doc.setDrawColor(c[0], c[1], c[2]); else doc.setTextColor(c[0], c[1], c[2]); };

  function header(doc, ctx, title, logo) {
    const p = ctx.params;
    if (logo) { try { doc.addImage(logo.data, 'JPEG', M, 10, 36, 36 * logo.ratio); } catch (e) { /* logo facultatif */ } }
    color(doc, BRAND); doc.setFont('helvetica', 'bold'); doc.setFontSize(17);
    doc.text(clean(title), W - M, 17, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); color(doc, GREY);
    doc.text(clean(p.nomEvenement), W - M, 23, { align: 'right' });
    doc.text(clean(p.lieuDates), W - M, 27.5, { align: 'right' });
    color(doc, DARK); doc.setFontSize(8.5);
    doc.text(clean('Date : ' + dateFr(ctx.date) + '   |   Référence : ' + (ctx.ref || '-')), W - M, 33, { align: 'right' });
    color(doc, BRAND, 'draw'); doc.setLineWidth(0.6); doc.line(M, 38, W - M, 38);
    return 44;
  }
  function footers(doc, ctx) {
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      color(doc, LINE, 'draw'); doc.setLineWidth(0.2); doc.line(M, H - 13, W - M, H - 13);
      doc.setFontSize(7.5); color(doc, GREY); doc.setFont('helvetica', 'normal');
      doc.text(clean(ctx.params.association), W / 2, H - 9, { align: 'center' });
      doc.text(clean(ctx.params.lieuDates + '  |  ' + ctx.params.emailContact), W / 2, H - 5.5, { align: 'center' });
      doc.text('Page ' + i + ' / ' + n, W - M, H - 5.5, { align: 'right' });
    }
  }

  /* Encadré « client » : identité, responsable, facturation */
  function clientBox(doc, y, items) {
    if (!items.length) return y;
    const colW = (W - 2 * M - 8) / 2, half = Math.ceil(items.length / 2);
    const cols = [items.slice(0, half), items.slice(half)];
    doc.setFontSize(8.5);
    const heights = cols.map(col => col.reduce((h, it) => h + 4 + doc.splitTextToSize(clean(it.display), colW - 4).length * 3.8 + 1.5, 0));
    const boxH = Math.max(heights[0], heights[1]) + 8;
    color(doc, LIGHT, 'fill'); color(doc, LINE, 'draw'); doc.setLineWidth(0.3);
    doc.roundedRect(M, y, W - 2 * M, boxH, 2, 2, 'FD');
    color(doc, BRAND, 'draw'); doc.setLineWidth(1.2); doc.line(M + 0.6, y + 1, M + 0.6, y + boxH - 1);
    cols.forEach((col, ci) => {
      let cy = y + 6; const x = M + 5 + ci * (colW + 8);
      col.forEach(it => {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); color(doc, GREY);
        doc.text(clean(it.label).toUpperCase(), x, cy); cy += 4;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9); color(doc, DARK);
        const lines = doc.splitTextToSize(clean(it.display), colW - 4);
        doc.text(lines, x, cy); cy += lines.length * 3.8 + 1.5;
      });
    });
    return y + boxH + 6;
  }

  /* Tableau générique avec retour à la ligne et saut de page */
  function table(doc, ctx, y, cols, rows, logo, title) {
    const pad = 1.8, lh = 3.7;
    const drawHead = () => {
      color(doc, BRAND, 'fill'); doc.rect(M, y, W - 2 * M, 7, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(255, 255, 255);
      let x = M; cols.forEach(c => { doc.text(c.title, c.align === 'right' ? x + c.w - pad : x + pad, y + 4.8, { align: c.align || 'left' }); x += c.w; });
      y += 7;
    };
    drawHead();
    let zebra = false;
    rows.forEach(r => {
      if (r.group) {
        if (y + 14 > BOTTOM) { doc.addPage(); y = header(doc, ctx, title, logo); drawHead(); }
        color(doc, [228, 238, 224], 'fill'); doc.rect(M, y, W - 2 * M, 6, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); color(doc, GREEN);
        doc.text(clean(r.group), M + pad, y + 4.2); y += 6; zebra = false; return;
      }
      doc.setFontSize(8.5);
      const cells = cols.map((c, i) => { doc.setFont('helvetica', c.bold ? 'bold' : 'normal'); return doc.splitTextToSize(clean(r.cells[i]), c.w - 2 * pad); });
      const h = Math.max.apply(null, cells.map(c => c.length)) * lh + 2 * pad;
      if (y + h > BOTTOM) { doc.addPage(); y = header(doc, ctx, title, logo); drawHead(); }
      if (r.highlight) { color(doc, YELLOW, 'fill'); doc.rect(M, y, W - 2 * M, h, 'F'); }
      else if (zebra) { color(doc, [250, 251, 252], 'fill'); doc.rect(M, y, W - 2 * M, h, 'F'); }
      zebra = !zebra;
      let x = M;
      cols.forEach((c, i) => {
        doc.setFont('helvetica', c.bold ? 'bold' : 'normal');
        color(doc, c.price ? (r.negative && i === cols.length - 1 ? GREEN : RED) : (c.muted ? GREY : DARK));
        doc.text(cells[i], c.align === 'right' ? x + c.w - pad : x + pad, y + pad + 2.7, { align: c.align || 'left' });
        x += c.w;
      });
      color(doc, LINE, 'draw'); doc.setLineWidth(0.15); doc.line(M, y + h, W - M, y + h);
      y += h;
    });
    return y;
  }

  function totalBand(doc, y, label, value, ctx, logo, title) {
    if (y + 12 > BOTTOM) { doc.addPage(); y = header(doc, ctx, title, logo); }
    color(doc, BRAND, 'fill'); doc.roundedRect(M, y + 2, W - 2 * M, 10, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5);
    doc.text(clean(label), M + 4, y + 8.5);
    doc.setFontSize(13); doc.text(clean(value), W - M - 4, y + 8.6, { align: 'right' });
    return y + 16;
  }
  function cachet(doc, y, ctx, logo, title) {
    if (y + 34 > BOTTOM) { doc.addPage(); y = header(doc, ctx, title, logo); }
    doc.setLineDashPattern([1.5, 1.2], 0); color(doc, [150, 150, 150], 'draw'); doc.setLineWidth(0.35);
    doc.rect(M, y + 2, 85, 28); doc.rect(W - M - 85, y + 2, 85, 28);
    doc.setLineDashPattern([], 0);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); color(doc, GREY);
    doc.text('Bon pour accord - date et signature', M + 42.5, y + 7, { align: 'center' });
    doc.text(clean(ctx.params.texteCachet || "Cachet de l'entreprise"), W - M - 42.5, y + 7, { align: 'center' });
    return y + 34;
  }

  function mention(doc, y, ctx, logo, title) {
    const txt = clean(ctx.params.mentionPaiement || '');
    if (!txt) return y;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    const lines = doc.splitTextToSize(txt, W - 2 * M - 8);
    const h = lines.length * 4 + 5;
    if (y + h > BOTTOM) { doc.addPage(); y = header(doc, ctx, title, logo); }
    color(doc, [253, 236, 234], 'fill'); doc.roundedRect(M, y, W - 2 * M, h, 1.5, 1.5, 'F');
    color(doc, RED); doc.text(lines, M + 4, y + 5.2);
    return y + h + 2;
  }

  function clientItems(ctx, lines) {
    const first = lines.length ? lines[0].step : null;
    return lines.filter(l => l.step === first && l.row.bc && l.visible && !l.empty);
  }
  function output(doc) { return doc.output('datauristring'); }

  async function complet(ctx) {
    const logo = await loadLogo();
    const doc = newDoc(), title = 'BON DE COMMANDE';
    let y = header(doc, ctx, title, logo);
    y = clientBox(doc, y, clientItems(ctx, ctx.lines));
    const first = ctx.lines.length ? ctx.lines[0].step : null;
    const rows = []; let group = null;
    ctx.lines.forEach(l => {
      if (l.step === first || !l.row.bc || !l.visible) return;
      if (l.empty && !l.amount) return;
      if (l.step !== group) { group = l.step; rows.push({ group: l.step }); }
      rows.push({ negative: l.amount < 0, cells: [l.label, l.row.type === '9' ? '' : l.display, l.priced ? money(l.amount) : ''] });
    });
    const cols = [{ title: 'Désignation', w: 62, bold: true }, { title: 'Détail', w: W - 2 * M - 62 - 32 }, { title: 'Montant TTC', w: 32, align: 'right', price: true, bold: true }];
    y = table(doc, ctx, y, cols, rows, logo, title);
    y = totalBand(doc, y + 2, 'MONTANT TOTAL TTC', money(ctx.total), ctx, logo, title);
    y = mention(doc, y, ctx, logo, title);
    cachet(doc, y + 2, ctx, logo, title);
    footers(doc, ctx);
    return output(doc);
  }

  async function rectificatif(ctx) {
    const logo = await loadLogo();
    const doc = newDoc(), title = 'BON DE COMMANDE RECTIFICATIF';
    let y = header(doc, ctx, title, logo);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); color(doc, DARK);
    const intro = doc.splitTextToSize(clean('Ce document liste uniquement les corrections apportées le ' + dateFr(ctx.date) +
      ' à votre inscription. Le bon de commande complet, à jour de ces corrections, est joint séparément.'), W - 2 * M);
    doc.text(intro, M, y); y += intro.length * 4 + 3;
    y = clientBox(doc, y, clientItems(ctx, ctx.lines || []));
    const rows = []; let group = null;
    ctx.rows.forEach(r => {
      if (r.step !== group) { group = r.step; rows.push({ group: r.step }); }
      const d = (r.visible ? r.amount : 0) - (r.beforeAmount || 0);
      rows.push({ highlight: false, negative: d < 0, cells: [r.label, r.before || '-', r.visible ? (r.display || '-') : '(supprimé)', d ? money(d, true) : ''] });
    });
    if (!rows.length) rows.push({ cells: ['Aucune correction', '', '', ''] });
    const cols = [{ title: 'Désignation', w: 46, bold: true }, { title: 'Avant', w: 53, muted: true }, { title: 'Après', w: 53, bold: true }, { title: 'Écart TTC', w: W - 2 * M - 152, align: 'right', price: true, bold: true }];
    y = table(doc, ctx, y, cols, rows, logo, title);
    // synthèse
    if (y + 26 > BOTTOM) { doc.addPage(); y = header(doc, ctx, title, logo); }
    const d = ctx.total - ctx.oldTotal;
    y += 8; doc.setFontSize(9.5);
    [['Montant total précédent', money(ctx.oldTotal)], ['Nouveau montant total', money(ctx.total)]].forEach(([a, b]) => {
      doc.setFont('helvetica', 'normal'); color(doc, DARK); doc.text(clean(a), W - M - 40, y, { align: 'right' });
      doc.setFont('helvetica', 'bold'); doc.text(clean(b), W - M - 2, y, { align: 'right' }); y += 5.5;
    });
    y = totalBand(doc, y - 2, d > 0 ? 'SUPPLÉMENT À RÉGLER TTC' : d < 0 ? 'MONTANT À DÉDUIRE TTC' : 'ÉCART TTC', money(d, true), ctx, logo, title);
    cachet(doc, y + 2, ctx, logo, title);
    footers(doc, ctx);
    return output(doc);
  }

  root.BonDeCommande = Object.assign(root.BonDeCommande || {}, { complet, rectificatif, _clean: clean });
})(typeof window !== 'undefined' ? window : globalThis);
