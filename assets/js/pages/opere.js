/* Fișele de operă: lista și pagina fiecărei opere. */
(function () {
  const S = window.Site;
  const C = 'var(--c4)';
  const GEN = { epic: 'Proză', liric: 'Poezie', dramatic: 'Teatru' };
  const GENC = { epic: 'var(--c4)', liric: 'var(--c2)', dramatic: 'var(--c5)' };
  const ORDER = ['povestea-lui-harap-alb', 'moara-cu-noroc', 'ion', 'baltagul', 'ultima-noapte', 'enigma-otiliei', 'morometii',
    'o-scrisoare-pierduta', 'iona', 'luceafarul', 'floare-albastra', 'plumb', 'testament', 'eu-nu-strivesc-corola', 'riga-crypto', 'leoaica-tanara-iubirea'];

  S.opere = function () {
    const all = (window.OPERE || []).slice();
    const rank = (o) => { const i = ORDER.findIndex((k) => o.id === k || o.id.startsWith(k + '-')); return i < 0 ? 99 : i; };
    return all.sort((a, b) => rank(a) - rank(b));
  };
  S.opera = (id) => (window.OPERE || []).find((o) => o.id === id);
  S.known = () => S.store.get('known', {});

  const f = S.fmt;
  const rv = (html) => `<div class="rv">${html}</div>`;

  function listPage() {
    const ops = S.opere();
    const known = S.known();
    const filt = S.store.get('opfilt', 'toate');
    const nKnown = ops.filter((o) => known[o.id]).length;
    return `
      ${S.hero({ mark: S.icon('book'), pts: '', kicker: "Pentru eseu · Subiectul al III-lea", title: "Fișe de operă", lead: "Câte o fișă pentru fiecare autor canonic din programă, scrisă direct pe reperele eseului: încadrarea cu trăsături și dovezi, tema cu secvențe comentate, elementele de construcție cu relevanța lor, personajele și citatele." })}
      <div class="filters">
        <span class="seg-ctl" id="op-filt">${['toate', 'epic', 'liric', 'dramatic'].map((g) => `<button data-f="${g}" aria-pressed="${filt === g}">${g === 'toate' ? 'Toate' : GEN[g]}</button>`).join('')}</span>
        <input type="search" id="op-q" placeholder="Caută titlu, autor, personaj…" aria-label="Caută în fișe">
        <span class="progress-line" style="margin-left:auto"><span><b style="color:var(--ink)">${nKnown}</b> / ${ops.length} știute</span><span class="meter" style="width:120px"><i style="width:${ops.length ? (nKnown / ops.length) * 100 : 0}%;background:var(--ok)"></i></span></span>
      </div>
      <div class="op-grid" id="op-grid">
        ${ops.map((o) => `<a class="op-card" href="#/opera/${o.id}" data-gen="${o.gen}" data-k="${S.esc([o.titlu, o.autor, o.specie, ...(o.personaje || []).map((p) => p.nume)].join(' ').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())}"${filt !== 'toate' && o.gen !== filt ? ' hidden' : ''}>
          ${known[o.id] ? '<span class="done" title="Știu fișa">✓</span>' : ''}
          <span class="g">${GEN[o.gen]}</span>
          <span class="t">${S.esc(o.titlu)}</span>
          <span class="a">${S.esc(o.autor)}${o.an ? ` · ${S.esc(o.an)}` : ''}</span>
          <span class="m"><span class="chip">${S.esc(o.specie.split(/[,(]/)[0].trim())}</span>${window.ESEURI && window.ESEURI[o.id] ? ` <span class="chip ok">${window.ESEURI[o.id].examen ? 'eseu de examen' : 'eseu complet'}</span>` : ''}</span>
        </a>`).join('')}
      </div>
      ${ops.length ? '' : S.callout('info', '<p>Fișele se încarcă din fișierele de date. Dacă vezi mesajul acesta, lipsește un fișier din <code>assets/js/data</code>.</p>')}

      <h2>Cum folosești o fișă</h2>
      <ol class="steps">
        <li><strong>Citește-o o dată întreagă</strong>, cu opera în minte. Fiecare câmp e o frază pe care o poți scrie în eseu.</li>
        <li><strong>Activează „Mod repetiție”.</strong> Explicațiile se ascund; încearcă să le spui tu, apoi atinge-le ca să verifici.</li>
        <li><strong>Construiește eseul</strong> din fișă, pentru tipul de cerință pe care vrei să-l exersezi, și scrie-l de mână, cronometrat.</li>
        <li><strong>Bifează „Știu fișa”</strong> când poți reface toate cele trei repere fără să te uiți.</li>
      </ol>
      ${S.callout('info', '<p>Programa cere studierea a cel puțin unui text din opera fiecărui autor canonic. Dacă la clasă ai studiat alt text al aceluiași autor (de exemplu <em>Flori de mucigai</em> în loc de <em>Testament</em>), structura fișei rămâne aceeași: încadrare, temă și secvențe, elemente de construcție. Titu Maiorescu și E. Lovinescu, ceilalți doi autori canonici, sunt critici; ce trebuie să știi despre ei e pe pagina <a href="#/s3/critici">Eseul</a>.</p>', 'Ai făcut alt text la clasă?')}
    `;
  }

  function trasaturi(list) {
    return (list || []).map((t, i) => `<div class="item"><h4><span class="n">${i + 1}.</span> ${f(t.nume)}</h4>${rv(`<span class="lbl">Dovada din text</span><p class="serif">${f(t.dovada)}</p>`)}</div>`).join('');
  }
  function secvente(list) {
    return (list || []).map((s, i) => `<div class="item"><h4><span class="n">${i + 1}.</span> ${f(s.titlu)}</h4>${s.rezumat ? `<p class="small muted">${f(s.rezumat)}</p>` : ''}${rv(`<span class="lbl">Ce comentezi</span><p class="serif">${f(s.comentariu)}</p>`)}</div>`).join('');
  }
  function elemente(list) {
    return (list || []).map((e) => `<div class="item"><h4>${f(e.nume)}</h4>${rv(`<p class="serif">${f(e.analiza)}</p><span class="lbl">De ce e relevant (aici e al treilea punct)</span><p class="serif">${f(e.relevanta)}</p>`)}</div>`).join('');
  }
  function episoade(list) {
    return (list || []).map((e) => `<div class="item"><h4>${f(e.titlu)}</h4>${rv(`<p class="serif">${f(e.comentariu)}</p>`)}</div>`).join('');
  }

  function partTab(o) {
    const poem = o.gen === 'liric';
    const inc = o.incadrare || {};
    return `
      <div class="reper-h" style="margin-top:8px"><h3>Reperul 1 · Încadrarea</h3><span class="hand">6 p</span></div>
      <div class="item" style="background:var(--accent-soft);border-color:transparent"><span class="lbl" style="margin-top:0">Ce precizezi · 2 p</span><p class="serif" style="margin:4px 0 0">${f(inc.eticheta)}</p></div>
      <p class="small muted">Alegi două trăsături: numirea fiecăreia aduce 1 p, dovada din text încă 1 p.</p>
      ${trasaturi(inc.trasaturi)}

      <div class="reper-h"><h3>Reperul 2 · Tema și ${poem ? 'două imagini / idei poetice' : 'două episoade / secvențe'}</h3><span class="hand">6 p</span></div>
      <div class="item" style="background:var(--accent-soft);border-color:transparent"><span class="lbl" style="margin-top:0">Tema · 2 p</span><p class="serif" style="margin:4px 0 0">${f(o.tema)}</p>${o.viziune ? `<span class="lbl">Viziunea</span><p class="serif" style="margin:4px 0 0">${f(o.viziune)}</p>` : ''}</div>
      <p class="small muted">Alegi două. Fiecare aduce 2 p doar dacă e <strong>comentată</strong>; rezumatul sau simpla numire aduc 1 p.</p>
      ${secvente(o.secvente)}

      <div class="reper-h"><h3>Reperul 3 · Două elemente de ${poem ? 'compoziție și limbaj' : 'structură, compoziție sau limbaj'}</h3><span class="hand">6 p</span></div>
      <p class="small muted">Fiecare element: 3 p cu justificarea relevanței, 2 p fără ea, 1 p dacă e schematic.</p>
      ${o.structura ? `<div class="item"><h4>Structura</h4>${rv(`<p class="serif">${f(o.structura)}</p>`)}</div>` : ''}
      ${o.prozodie ? `<div class="item"><h4>Prozodia</h4>${rv(`<p class="serif">${f(o.prozodie)}</p>`)}</div>` : ''}
      ${elemente(o.elemente)}

      <div class="reper-h"><h3>Introducere și încheiere</h3></div>
      ${o.introducere ? `<div class="item"><h4>Introducere</h4>${rv(`<p class="serif">${f(o.introducere)}</p>`)}</div>` : ''}
      ${o.incheiere ? `<div class="item"><h4>Încheiere</h4>${rv(`<p class="serif">${f(o.incheiere)}</p>`)}</div>` : ''}
    `;
  }

  function persTab(o) {
    return (o.personaje || []).map((p) => `
      <h3 style="margin-top:10px">${f(p.nume)}</h3>
      ${p.tip ? `<p class="muted">${f(p.tip)}</p>` : ''}
      <h4 style="margin-top:14px">Reperul 1 · Statutul personajului</h4>
      <dl class="kv">${['social', 'psihologic', 'moral'].filter((k) => p.statut && p.statut[k]).map((k) => `<dt>Statut ${k}</dt><dd>${rv(`<span class="serif">${f(p.statut[k])}</span>`)}</dd>`).join('')}</dl>
      <h4 style="margin-top:14px">Reperul 2 · O trăsătură, prin două episoade</h4>
      ${(p.trasaturi || []).map((t) => `<div class="card tight"><strong>Trăsătura: ${f(t.trasatura)}</strong>${episoade(t.episoade)}</div>`).join('')}
      <h4 style="margin-top:14px">Reperul 3 · Elemente de construcție a personajului</h4>
      ${elemente(p.constructie)}
      ${p.citate && p.citate.length ? `<h4 style="margin-top:14px">Citate despre ${f(p.nume)}</h4><ul class="quote-list">${p.citate.map((c) => `<li><span class="qt">${f(typeof c === 'string' ? c : c.text)}</span>${c.context ? `<span class="cx">${f(c.context)}</span>` : ''}</li>`).join('')}</ul>` : ''}
      <hr>`).join('');
  }

  function relTab(o) {
    return (o.relatii || []).map((r) => `
      <h3 style="margin-top:10px">${f(r.intre.join(' și '))}</h3>
      <h4 style="margin-top:12px">Reperul 1 · Statutul inițial al personajelor și al relației</h4>
      <div class="item">${rv(`<p class="serif">${f(r.statut_initial)}</p>`)}</div>
      <h4 style="margin-top:12px">Reperul 2 · Scene care ilustrează relația</h4>
      ${episoade(r.scene)}
      <h4 style="margin-top:12px">Reperul 3 · Elemente de construcție</h4>
      ${elemente(r.elemente)}
      ${r.evolutie ? `<h4 style="margin-top:12px">Evoluția relației</h4><div class="item">${rv(`<p class="serif">${f(r.evolutie)}</p>`)}</div>` : ''}
      <hr>`).join('');
  }

  const RLBL = { R1: 'Reperul 1 · Încadrarea', R2: 'Reperul 2 · Tema și imaginile poetice', R3: 'Reperul 3 · Elemente de compoziție și limbaj' };
  function eseuTab(e, id) {
    const words = S.words(e.repere.flatMap((r) => r.p).join(' ').replace(/[{}*]/g, ''));
    const mark = (t) => f(t).replace(/\{\{([^}]+)\}\}/g, '<mark class="corr" title="Corectat față de foaie">$1</mark>');
    const corr = e.corecturi && e.corecturi.length ? S.acc(`Ce am corectat față de foaie <span class="chip">${e.corecturi.length}</span>`,
      `<p class="small muted">Locurile corectate sunt marcate în text. Restul e textul de pe foaie, cu câteva retușuri de punctuație și de tipar.</p>
      <div class="tbl-wrap"><table><tr><th>Pe foaie</th><th>Corect</th><th>De ce</th></tr>${e.corecturi.map(([a, b, c]) => `<tr><td class="serif">${f(a)}</td><td class="serif"><mark class="corr">${f(b)}</mark></td><td class="small">${f(c)}</td></tr>`).join('')}</table></div>
      ${e.observatii && e.observatii.length ? `<ul class="small">${e.observatii.map((x) => `<li>${f(x)}</li>`).join('')}</ul>` : ''}`) : '';
    const head = (r) => `<div class="reper-h"><h3>${RLBL[r.r] || r.r}</h3><span class="hand">6 p</span></div>
        <p class="small muted" style="margin-top:-4px">${S.esc(r.cerinta)}</p>`;
    // fiecare paragraf are cheia lui (data-ak) și butonul de ascultat, dacă există audio
    const play = (k) => (S.audio ? S.audio.btn(id, k) : '');
    const para = (k, x) => `<p data-ak="${id}|${k}">${play(k)}${mark(x)}</p>`;
    const bar = (keys, scope, t) => (S.audio ? S.audio.bar(id, keys, scope, t) : '');
    const allKeys = e.repere.flatMap((r) => r.p.map((_, i) => `${r.r}.${i + 1}`));
    const full = e.repere.map((r) => `${head(r)}<div class="essay">${r.p.map((x, i) => para(`${r.r}.${i + 1}`, x)).join('')}</div>`).join('');
    const learn = { label: 'Învață textul', html: S.learn ? S.learn.html(id) : '' };
    if (!e.examen) {
      const intro = `<p><strong>Eseul complet, pe cele trei repere</strong>, ${e.sursa || 'din materialele de la clasă'}. Are ${words} de cuvinte. Baremul punctează câte două lucruri pe fiecare reper: două trăsături, două imagini, două elemente de compoziție sau de limbaj.</p>`;
      return `${corr}${S.tabs([{ label: 'Eseul complet', html: S.callout('info', intro) + bar(allKeys, 'complet', 'Ascultă tot eseul') + full }, learn])}`;
    }

    // Varianta de examen are textul ei, rescris după eseul de la clasă: fiecare paragraf, cu rândul din barem pe margine.
    // Audio există doar pentru eseul de la clasă, deci aici nu apar butoane de ascultat.
    const ex = e.examen;
    const num = (n) => n.toLocaleString('ro-RO');
    const kw = S.words(ex.repere.flatMap((r) => r.p).join(' ').replace(/[{}*]/g, ''));
    const rw = (ps) => S.words(ps.join(' ').replace(/[{}*]/g, ''));
    const note = (k) => ex.par[k] || ['', ''];
    const exOf = (r) => (ex.repere.find((x) => x.r === r.r) || { p: [] }).p;
    // complet: false = eseul de mai sus e o variantă veche, scurtată de pe o foaie, nu un eseu întreg de la clasă
    const old = e.complet === false ? 'Varianta veche, de pe foaie' : 'Eseul de la clasă';
    const examHtml = `
      ${S.callout('tip', `<p>${f(ex.plan)}</p><ul class="small">${ex.deCe.map((x) => `<li>${f(x)}</li>`).join('')}</ul>
        <p class="small">Are ${num(kw)} de cuvinte (${old.toLowerCase()}: ${num(words)}). Pe margine, cu roșu, e rândul din barem pe care îl bifează fiecare paragraf; cu gri, paragrafele care leagă textul, fără puncte separate. Ca să vezi ce s-a schimbat, deschide „Față în față”.</p>`, 'Cum îl scrii la examen')}
      ${e.repere.map((r) => `${head(r)}<div class="essay annot">${exOf(r).map((x, i) => {
        const [lbl, pt] = note(`${r.r}.${i + 1}`);
        return `<div class="ap"><div class="ap-t"><p>${mark(x)}</p></div><div class="ap-n${pt ? '' : ' free'}">${pt ? `<span class="ap-pt">${pt}</span>` : ''}${S.esc(lbl)}</div></div>`;
      }).join('')}</div>`).join('')}`;

    // Față în față: pe fiecare reper, eseul de la clasă (stânga) lângă varianta de examen (dreapta).
    const sbsHtml = `
      <p class="small muted">Stânga: ${old.toLowerCase()}, ${num(words)} de cuvinte. Dreapta: varianta de examen, ${num(kw)} de cuvinte. Le compari reper cu reper: ce a rămas, ce s-a scos și ce s-a scris altfel.</p>
      <div class="sbs">${e.repere.map((r) => `<section class="sbs-r">
        <div class="reper-h"><h3>${RLBL[r.r] || r.r}</h3><span class="hand">6 p</span></div>
        <div class="sbs-g">
          <div class="sbs-c"><div class="sbs-h"><b>${old}</b><span>${num(rw(r.p))} de cuvinte</span></div>
            <div class="essay">${r.p.map((x) => `<p>${mark(x)}</p>`).join('')}</div></div>
          <div class="sbs-c ex"><div class="sbs-h"><b>Varianta de examen</b><span>${num(rw(exOf(r)))} de cuvinte</span></div>
            <div class="essay">${exOf(r).map((x, i) => {
              const [lbl, pt] = note(`${r.r}.${i + 1}`);
              return `<div class="sbs-n${pt ? '' : ' free'}">${pt ? `<b>${pt}</b> ` : ''}${S.esc(lbl)}</div><p>${mark(x)}</p>`;
            }).join('')}</div></div>
        </div></section>`).join('')}</div>`;

    const intro = `<p><strong>${old}, pe cele trei repere</strong>, ${e.sursa || 'din materialele de la clasă'}. Are ${num(words)} de cuvinte. La examen scrii varianta din primul tab: e mai scurtă și bifează baremul paragraf cu paragraf.</p>`;
    return `${corr}${S.tabs([
      { label: 'Varianta de examen', html: examHtml },
      { label: 'Față în față', html: sbsHtml },
      // complet: false = textul vechi se vede doar în „Față în față”
      ...(e.complet === false ? [] : [{ label: 'Eseul de la clasă', html: S.callout('info', intro) + bar(allKeys, 'complet', 'Ascultă tot eseul') + full }]),
      learn
    ])}`;
  }

  function quotesTab(o) {
    return `<ul class="quote-list">${(o.citate || []).map((c) => `<li><span class="qt">${f(c.text || c)}</span>${c.context ? `<span class="cx">${f(c.context)}</span>` : ''}</li>`).join('')}</ul>`;
  }

  function operaPage(id) {
    const o = S.opera(id);
    if (!o) return `<h1>Fișa nu există</h1><p><a href="#/opere">Înapoi la fișe</a></p>`;
    const known = S.known();
    const recall = S.store.get('recall', false);
    const tabs = [{ label: 'Particularități', html: partTab(o) }];
    const es = window.ESEURI && window.ESEURI[o.id];
    if (es) tabs.push({ label: es.examen ? 'Eseul de examen' : 'Eseul complet', html: eseuTab(es, o.id) });
    if (o.personaje && o.personaje.length) tabs.push({ label: 'Personaje', html: persTab(o) });
    if (o.relatii && o.relatii.length) tabs.push({ label: 'Relații', html: relTab(o) });
    if (o.citate && o.citate.length) tabs.push({ label: 'Citate', html: quotesTab(o) });
    if (o.capcane && o.capcane.length) tabs.push({ label: 'Capcane', html: S.callout('trap', `<ul style="margin:0">${o.capcane.map((c) => `<li>${f(c)}</li>`).join('')}</ul>`) });
    return `
      <a class="back" href="#/opere">${S.icon('back')} Toate fișele</a>
      ${S.hero({ mark: `<span style="color:${GENC[o.gen]}">${o.an || '·'}</span>`, pts: '', kicker: `${GEN[o.gen]} · ${S.esc(o.specie)}`, title: S.esc(o.titlu),
        lead: `${S.esc(o.autor)}${o.aparitie ? ` · ${f(o.aparitie)}` : ''}`,
        facts: (o.categorii || []).slice(0, 6) })}
      <div class="btn-row">
        <button class="btn" id="tg-recall" aria-pressed="${recall}">${S.icon('eye')}<span>Mod repetiție</span></button>
        <button class="btn" id="tg-known" aria-pressed="${!!known[o.id]}">${S.icon('check')}<span>${known[o.id] ? 'Știu fișa' : 'Marchează „Știu fișa”'}</span></button>
        <a class="btn primary" href="#/constructor/${o.id}">Construiește eseul ${S.icon('arrow')}</a>
      </div>
      <div id="fisa" class="${recall ? 'recall' : ''}">${S.tabs(tabs)}</div>
    `;
  }

  S.page({
    id: 'opere', title: 'Fișe de operă',
    nav: { label: 'Fișe de operă', color: C, badge: 'F' },
    render: listPage,
    mount(root) {
      const seg = root.querySelector('#op-filt');
      if (!seg) return;
      const q = root.querySelector('#op-q');
      const apply = () => {
        const g = S.store.get('opfilt', 'toate');
        const words = q.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/\s+/).filter(Boolean);
        root.querySelectorAll('#op-grid .op-card').forEach((c) => { c.hidden = (g !== 'toate' && c.dataset.gen !== g) || !words.every((w) => c.dataset.k.includes(w)); });
      };
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('[data-f]'); if (!b) return;
        S.store.set('opfilt', b.dataset.f);
        seg.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', x === b));
        apply();
      });
      q.addEventListener('input', apply);
    }
  });

  S.page({
    id: 'opera', title: 'Fișă de operă', navAs: 'opere', noPager: true,
    docTitle: (id) => { const o = S.opera(id); return o ? o.titlu : 'Fișă'; },
    render: operaPage,
    mount(root, id) {
      const lb = root.querySelector('[data-learn]');
      if (lb && S.learn) S.learn.mount(lb, window.ESEURI[id]);
      if (S.audio) S.audio.sync();
      // „Față în față” are nevoie de toată lățimea: cât timp e vizibil, pagina renunță la coloana din dreapta.
      const lay = document.getElementById('layout');
      const wide = () => lay.classList.toggle('sbs-on', [...root.querySelectorAll('.sbs')].some((x) => x.offsetParent));
      root.querySelectorAll('[data-tabs]').forEach((t) => t.addEventListener('click', () => setTimeout(wide)));
      const b1 = root.querySelector('#tg-recall'), b2 = root.querySelector('#tg-known');
      if (!b1) return;
      b1.addEventListener('click', () => {
        const on = !S.store.get('recall', false); S.store.set('recall', on);
        root.querySelector('#fisa').classList.toggle('recall', on);
        root.querySelectorAll('.rv.shown').forEach((x) => x.classList.remove('shown'));
        b1.setAttribute('aria-pressed', on);
      });
      b2.addEventListener('click', () => {
        const k = S.known(); k[id] = !k[id]; S.store.set('known', k);
        b2.setAttribute('aria-pressed', !!k[id]); b2.querySelector('span').textContent = k[id] ? 'Știu fișa' : 'Marchează „Știu fișa”';
        if (k[id]) S.toast('Bifat');
      });
    }
  });
})();
