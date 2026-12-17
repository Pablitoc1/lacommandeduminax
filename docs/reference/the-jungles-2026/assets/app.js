/* The Jungles 2026 — parcours de vote */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = u => /^(https:\/\/|data:image\/)/i.test(u || '') ? u : '';
const SQ = ['track', 'album', 'artist'];
const med = u => /^(uploads\/[a-f0-9]{24}\.\w{3,4}|data:image\/|blob:)/.test(u || '') ? u : '';
const mv = v => (v && typeof v === 'object' && !Array.isArray(v)) ? v.m : v; // réponse « membre » : prénom seul ou {m, note, media}
const MAX = s => s.max || 3;
let LY = {}; // résultats 2025
const ICON = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  play: '<svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>',
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  pause: '<svg viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z" fill="currentColor"/></svg>'
};

const TROPHY = '<svg class="trophy" viewBox="0 0 120 260" aria-hidden="true"><defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#8a6a1c"/><stop offset=".35" stop-color="#ffe9a3"/><stop offset=".6" stop-color="#d9a93a"/><stop offset="1" stop-color="#6b4f12"/></linearGradient><linearGradient id="tb" x1="0" x2="1"><stop offset="0" stop-color="#0d3a1f"/><stop offset=".5" stop-color="#2ae073"/><stop offset="1" stop-color="#0a2a17"/></linearGradient></defs><circle cx="60" cy="34" r="17" fill="url(#tg)"/><path d="M46 52c-10 4-14 18-12 34l6 30c2 10 4 20 4 34v40h32v-40c0-14 2-24 4-34l6-30c2-16-2-30-12-34z" fill="url(#tg)"/><path d="M40 86c-8-2-12 6-10 14l6 4M80 86c8-2 12 6 10 14l-6 4" stroke="url(#tg)" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="34" y="190" width="52" height="14" rx="3" fill="url(#tg)"/><rect x="24" y="204" width="72" height="44" rx="5" fill="url(#tb)"/><rect x="24" y="204" width="72" height="5" fill="#7dffb2" opacity=".5"/></svg>';
const LEAF = (cls) => `<svg class="leaf ${cls}" viewBox="0 0 300 420" aria-hidden="true"><defs><linearGradient id="lg${cls}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f9a52"/><stop offset="1" stop-color="#03180b"/></linearGradient></defs><g fill="url(#lg${cls})">${Array.from({ length: 9 }, (_, i) => `<path transform="translate(150 ${400 - i * 40}) rotate(${(i % 2 ? 1 : -1) * (58 - i * 3)})" d="M0 0C30-18 90-22 140-4C90 14 30 14 0 0Z"/>`).join('')}</g><path d="M150 410C150 300 160 180 150 20" stroke="#0b3d20" stroke-width="5" fill="none"/></svg>`;
let Q = null, STEPS = [];
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
let DEV = store.get('jg-device', '');
if (!DEV) { DEV = (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12)); store.set('jg-device', DEV); }
const ST = store.get('jg-state', { name: '', answers: {}, i: 0 });
if (!ST || typeof ST !== 'object' || !ST.answers || typeof ST.answers !== 'object' || Array.isArray(ST.answers)) Object.assign(ST, { answers: {} }); if (!Number.isInteger(ST.i) || ST.i < 0) ST.i = 0;
const persist = () => store.set('jg-state', ST);

/* ---------- api ---------- */
async function api(a, params = {}, body) {
  const u = 'api.php?a=' + a + '&' + new URLSearchParams(params);
  const r = await fetch(u, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Jungles': '1' }, body: JSON.stringify(body) } : {});
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (!r.ok) throw new Error(j.error || 'Erreur ' + r.status);
  return j;
}
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
const timers = {};
function saveAns(id, val) {
  if (val === undefined || val === null || val === '' || (Array.isArray(val) && !val.length)) delete ST.answers[id]; else ST.answers[id] = val;
  persist();
  clearTimeout(timers[id]);
  timers[id] = setTimeout(() => api('save', {}, { device: DEV, qid: id, val: ST.answers[id] ?? null }).catch(() => toast('Pas de connexion : on réessaiera')), 500);
}

/* ---------- audio : chaque extrait vient de l'œuvre elle-même ---------- */
const audio = new Audio(); let playing = ''; const PV = new Map();
audio.addEventListener('ended', () => setPlaying(''));
audio.addEventListener('timeupdate', () => { const f = $('#np i'); if (f && audio.duration) f.style.width = (audio.currentTime / audio.duration * 100) + '%'; });
function setPlaying(k) {
  playing = k; document.querySelectorAll('.play').forEach(b => { const on = b.dataset.play === k; b.classList.toggle('on', on); b.innerHTML = on ? ICON.pause : ICON.play; });
  if (!k) { const n = $('#np'); if (n) { n.classList.remove('on'); setTimeout(() => !playing && n.remove(), 300); } }
}
function nowPlaying(it, p) {
  let n = $('#np'); if (!n) { n = document.createElement('button'); n.id = 'np'; n.setAttribute('aria-label', 'Arrêter l’extrait'); document.body.appendChild(n); }
  const u = img(it.img);
  n.innerHTML = `<span class="np-c">${u ? `<img src="${esc(u)}" alt="">` : ''}<b class="eq"><s></s><s></s><s></s></b></span><span class="np-t"><b>${esc(p.title || it.title)}</b><small>${esc(p.sub || it.sub || '')}</small></span><span class="np-x">${ICON.pause}</span><i></i>`;
  n.onclick = stopAudio; requestAnimationFrame(() => n.classList.add('on'));
}
async function play(it) {
  if (playing === it.key) return stopAudio();
  let p = PV.get(it.key);
  if (!p) {
    if (/^(https:|data:audio)/.test(it.prev || '')) p = { url: it.prev, title: it.title, sub: it.sub };
    else { try { p = await api('preview', { src: it.src, id: it.id, t: it.title, ar: it.sub }); } catch (e) { p = { url: '' }; } }
    if (p.url) PV.set(it.key, p);
  }
  if (!/^(https:|data:audio)/.test(p.url || '')) return toast('Pas d’extrait pour celui-là');
  audio.src = p.url; audio.volume = .85;
  try { await audio.play(); setPlaying(it.key); nowPlaying(it, p); } catch (e) { toast('Lecture bloquée'); }
}
function stopAudio() { audio.pause(); setPlaying(''); }

/* ---------- items ---------- */
const REG = new Map();
const reg = it => (REG.set(it.key, it), it.key);
function cover(it) {
  const u = img(it.img);
  return u ? `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="typo">${esc(it.title)}</span>`;
}
document.addEventListener('error', e => {
  const im = e.target; if (im.tagName !== 'IMG') return;
  if (im.src.includes('library_600x900')) { im.src = im.src.replace('library_600x900.jpg', 'header.jpg'); return; }
  const k = im.closest('[data-pick],[data-slot]'); const key = k && (k.dataset.pick || k.dataset.key); const it = key && REG.get(key);
  im.outerHTML = `<span class="typo">${esc(it ? it.title : '')}</span>`;
}, true);

/* ---------- boot & routing ---------- */
async function boot() {
  try { Q = await fetch('questions.json', { cache: 'no-cache' }).then(r => r.json()); }
  catch (e) { $('#app').innerHTML = '<div class="intro"><p>Impossible de charger le site.</p></div>'; return; }
  STEPS = Q.steps;
  try { LY = await fetch('lastyear.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}); } catch (e) { LY = {}; }
  api('load', { device: DEV }).then(r => {
    let changed = false;
    if (!ST.name && r.name) { ST.name = r.name; changed = true; }
    for (const [k, v] of Object.entries(r.answers || {})) if (ST.answers[k] === undefined) { ST.answers[k] = v; changed = true; }
    if (changed) { persist(); route(); }
  }).catch(() => { });
  addEventListener('hashchange', route);
  route();
}
function route() { try { route0(); } catch (e) { oops(e); } }
// filet de sécurité : jamais d'écran vide, même avec d'anciennes réponses gardées sur l'appareil
function oops(e) {
  console.error('OOPS', e && e.stack);
  $('#app').innerHTML = `<section class="intro"><div class="intro-in"><div class="logo"><b style="font-size:clamp(44px,9vw,90px)">Oups</b></div><p class="hint">L'affichage a coincé.</p><div class="row" style="display:flex;gap:10px;justify-content:center;margin-top:20px"><button class="btn gold" data-retry>Reprendre</button><button class="btn" data-reset>Tout recommencer</button></div></div></section>`;
}
function route0() {
  stopAudio();
  const h = location.hash.slice(1);
  if (h === 'admin') return vAdmin();
  if (!ST.name) return vIntro();
  if (h === 'fin') return vEnd();
  const m = /^q-(.+)$/.exec(h);
  const i = m ? STEPS.findIndex(s => s.id === m[1]) : -1;
  if (i >= 0) ST.i = i; else if (h !== '') return go(ST.i);
  if (!(ST.i >= 0 && ST.i < STEPS.length)) { ST.i = Math.min(firstOpen(), STEPS.length - 1); persist(); return go(ST.i); } // ancienne position hors de la liste
  persist();
  vStep();
}
function go(i) { if (i >= STEPS.length) location.hash = 'fin'; else location.hash = 'q-' + STEPS[Math.max(0, i)].id; }
function firstOpen() { const i = STEPS.findIndex(s => ST.answers[s.id] === undefined); return i < 0 ? STEPS.length : i; }

/* ---------- intro ---------- */
function vIntro() {
  setBackdrop('');
  $('#app').innerHTML = `<section class="intro">${LEAF('l1')}${LEAF('l2')}<div class="beams" aria-hidden="true"><i></i><i></i></div><div class="intro-in">
    ${TROPHY}
    <div class="logo"><s>Oscars</s><b>The Jungles</b><i>2e édition · 2026</i></div>
    <form class="namebox" id="namef"><input name="n" placeholder="Ton prénom" maxlength="40" autocomplete="given-name" required aria-label="Ton prénom"><button class="go" aria-label="Entrer">${ICON.arrow}</button></form>
  </div></section>`;
  setTimeout(() => $('#namef input').focus(), 50);
}

/* ---------- step ---------- */
const SUG = {}, SR = {};
function vStep() {
  const s = STEPS[ST.i], n = ST.i + 1, sq = SQ.includes(s.src) ? ' sq' : '';
  const themeSteps = STEPS.filter(x => x.theme === s.theme), ti = themeSteps.indexOf(s) + 1;
  let body = '';
  if (s.type === 'top3') {
    body = `<div class="podium${sq}${MAX(s) === 1 ? ' solo' : ''}" id="podium">${podium(s)}</div>
      <div class="search">${ICON.search}<input id="q" type="search" autocomplete="off" placeholder="${s.src === 'free' ? 'Tape un nom ou colle un lien' : 'Rechercher'}" value="${esc(SR[s.id]?.q || '')}" aria-label="Rechercher"></div>
      <div id="results">${results(s)}</div>`;
  } else if (s.type === 'scale') {
    const v = ST.answers[s.id];
    body = `<div class="bignum">${v ? esc(v) + '<span style="font-size:.4em;color:var(--mute)">/10</span>' : ''}</div><div class="scale">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `<button class="${v === k ? 'on' : ''}" data-val="${k}">${k}</button>`).join('')}</div>`;
  } else if (s.type === 'word') {
    body = `<div class="word"><input id="word" maxlength="140" value="${esc(ST.answers[s.id] || '')}" placeholder="…" aria-label="${esc(s.t)}"></div>`;
  } else if (s.type === 'choice' || s.type === 'multi') {
    const v = ST.answers[s.id], on = o => s.type === 'multi' ? (v || []).includes(o) : v === o;
    body = `<div class="pills">${s.options.map(o => `<button class="pill ${on(o) ? 'on' : ''}" data-val="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  } else if (s.type === 'member') {
    const v = mv(ST.answers[s.id]);
    body = `<div class="members">${Q.members.map(m => `<button class="member ${v === m ? 'on' : ''}" data-val="${esc(m)}"><i>${esc(m[0])}</i>${esc(m)}</button>`).join('')}</div>`;
  } else if (s.type === 'moment') {
    const x = ST.answers[s.id] || {}, m = x.media && med(x.media.url) ? x.media : null;
    body = `<div class="moment">${m ? `<div class="mprev">${m.type === 'video' ? `<video src="${esc(m.url)}" controls playsinline loop></video>` : `<img src="${esc(m.url)}" alt="">`}<button class="mx" data-unmedia aria-label="Retirer">✕</button></div>`
      : `<label class="drop">${ICON.cam}<b>Importer une photo ou une vidéo</b><small>Depuis ta galerie</small><input type="file" id="media" accept="image/*,video/*" hidden></label>`}
      <textarea id="note" rows="3" maxlength="800" placeholder="${s.id === 'moment' ? 'Raconte en quelques mots…' : 'Son nom, un lien ou quelques mots…'}">${esc(x.note || '')}</textarea></div>`;
  }
  const has = ST.answers[s.id] !== undefined;
  $('#app').innerHTML = `<section class="step">
    ${progress(s)}
    <p class="kick">${esc(s.theme)}</p><h1>${esc(s.t)}</h1>${s.hint ? `<p class="hint">${esc(s.hint)}</p>` : ''}${Array.isArray(LY[s.id]) ? `<p class="ly"><b>2025</b>${LY[s.id].slice(0, 4).map(x => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
    ${body}
  </section>
  <nav class="nav">${ST.i > 0 ? `<button class="back" data-nav="-1" aria-label="Précédent">${ICON.back}</button>` : ''}
    <button class="next ${has ? '' : 'ghost'}" data-nav="1" id="next">${ST.i === STEPS.length - 1 ? 'Terminer' : has ? 'Suivant' : 'Passer'} ${ICON.arrow}</button></nav>`;
  if (s.type === 'top3' && s.src !== 'free' && !SUG[s.id]) loadSug(s);
  const prevS = STEPS[lastI];
  ST.seenT = ST.seenT || [];
  if (viaNav && ST.i > lastI && (!prevS || prevS.theme !== s.theme) && !ST.seenT.includes(s.theme)) interstitial(s);
  if (!ST.seenT.includes(s.theme)) { ST.seenT.push(s.theme); persist(); }
  viaNav = false;
  lastI = ST.i;
  ambient();
  if (s.type === 'word') setTimeout(() => $('#word')?.focus(), 60);
  bindDrag();
}
function themes() { const t = []; STEPS.forEach((s, i) => { let x = t.find(y => y.name === s.theme); if (!x) t.push(x = { name: s.theme, steps: [] }); x.steps.push(i); }); return t; }
const TI = { // une icône par catégorie
  'Ton année': '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  'Musique': '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  'Séries': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 2l4 4 4-4M8 21h8"/>',
  'Anime & manga': '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 8l1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.4-2.5 1.4.5-2.8-2-2 2.8-.4z"/>',
  'Cinéma': '<path d="M3 10h18v10H3z"/><path d="M3 10l1.5-5.5 17 4.5L21 10M8 5.5l2 4.5M13.5 7l2 3"/>',
  'Jeux vidéo': '<path d="M6 8h12a4 4 0 0 1 3.9 4.9l-1 4A3 3 0 0 1 15.6 18l-1.6-2h-4l-1.6 2a3 3 0 0 1-5.3-1.1l-1-4A4 4 0 0 1 6 8z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r=".8"/><circle cx="17.5" cy="13.5" r=".8"/>',
  'Culture & internet': '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13v2"/><path d="M9 8h6M9 11h4"/>',
  'Ton moment': '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
  'Top 2026': '<path d="M8 3h8v6a4 4 0 0 1-8 0z"/><path d="M8 5H5a3 3 0 0 0 3 4M16 5h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
  'Et 2027 ?': '<circle cx="12" cy="10" r="7"/><path d="M7 20h10M9 17l-1 3M15 17l1 3"/><path d="M9 8.5a3.5 3.5 0 0 1 3-2.4"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${TI[n] || '<circle cx="12" cy="12" r="4"/>'}</svg>`;
function progress(s) {
  // Une icône par catégorie : faite (verte, cochée), en cours (dorée, avec son nom), à venir (éteinte).
  const T = themes(), k = T.findIndex(t => t.name === s.theme), t = T[k], pos = t.steps.indexOf(ST.i) + 1;
  const answered = i => ST.answers[STEPS[i].id] !== undefined;
  return `<div class="bar"><div class="trail" role="navigation" aria-label="Catégories">${T.map((x, j) => { const n = x.steps.filter(answered).length, cur = j === k, done = n === x.steps.length;
      const miss = x.steps.length - n, seen = (ST.seenT || []).includes(x.name) || j < k, go1 = x.steps.find(i => !answered(i)) ?? x.steps[0];
      return `<button class="stop${cur ? ' cur' : done ? ' done' : seen || n ? ' seen' : ''}" style="--p:${cur ? pos / x.steps.length : 0}" data-goto="${seen && !cur ? go1 : x.steps[0]}" title="${esc(x.name)}${seen && miss ? ` · ${miss} sans réponse` : ''}" aria-label="${esc(x.name)}${cur ? ' (en cours)' : done ? ' (fait)' : seen && miss ? `, ${miss} sans réponse` : ''}"><span class="ic">${ico(x.name)}</span>${done && !cur ? '<span class="ck"></span>' : seen && !cur && miss ? `<span class="miss">${miss}</span>` : ''}</button>`; }).join('<i class="link"></i>')}</div>
    <div class="bar-c"><b>${esc(s.theme)}</b>${t.steps.length > 1 ? `<span class="pips">${t.steps.map(i => `<button class="pip${answered(i) ? ' a' : ''}${i === ST.i ? ' here' : ''}" data-goto="${i}" aria-label="${esc(STEPS[i].t)}${answered(i) ? '' : ' (sans réponse)'}" title="${esc(STEPS[i].t)}"></button>`).join('')}</span>` : ''}</div></div>`;
}
function refreshProgress() { const b = $('.bar'); if (b) b.outerHTML = progress(STEPS[ST.i]); }
function setBackdrop(u) {
  let bd = $('#bd'); if (!bd) { bd = document.createElement('div'); bd.id = 'bd'; document.body.prepend(bd); }
  u = img(u);
  if (bd.dataset.u === u) return; bd.dataset.u = u;
  bd.classList.remove('on');
  if (u) setTimeout(() => { bd.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; bd.classList.add('on'); }, 160);
}
function ambient() { const s = STEPS[ST.i]; if (!s || s.type !== 'top3') return setBackdrop(''); const v = ST.answers[s.id]; setBackdrop((v && v[0] && v[0].img) || ((SUG[s.id] || [])[0] || {}).img || ''); }
let lastI = -1, viaNav = false;
function interstitial(s) {
  const T = themes(), t = T.find(x => x.name === s.theme), k = T.indexOf(t) + 1;
  const d = document.createElement('div'); d.className = 'inter';
  d.innerHTML = `<div class="inter-in"><span class="inter-ic">${ico(s.theme)}</span><span class="ik">Catégorie ${k} sur ${T.length}</span><b>${esc(s.theme)}</b><span class="il"></span><span class="iq">${t.steps.length} question${t.steps.length > 1 ? 's' : ''}</span></div>`;
  document.body.appendChild(d);
  const end = () => { d.classList.add('out'); setTimeout(() => d.remove(), 450); };
  d.onclick = end; setTimeout(end, 1500);
}
function refreshNext() { refreshProgress(); const s = STEPS[ST.i], b = $('#next'); if (!b) return; const has = ST.answers[s.id] !== undefined; b.classList.toggle('ghost', !has); b.innerHTML = `${ST.i === STEPS.length - 1 ? 'Terminer' : has ? 'Suivant' : 'Passer'} ${ICON.arrow}`; }

function podium(s) {
  const v = ST.answers[s.id] || [];
  return [0, 1, 2].slice(0, MAX(s)).map(i => { const it = v[i];
    const ped = `<div class="ped"><span>${i + 1}</span></div>`;
    if (!it) return `<div class="pw p${i + 1}"><div class="slot" data-slot="${i}"><span class="n">${i + 1}</span></div>${ped}</div>`;
    reg(it);
    return `<div class="pw p${i + 1}"><div class="slot full" data-slot="${i}" data-key="${esc(it.key)}">${cover(it)}<span class="x" aria-hidden="true">✕</span></div><div class="cap">${esc(it.title)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</div>${ped}</div>`;
  }).join('');
}
function results(s) {
  const sq = SQ.includes(s.src) ? ' sq' : '';
  const v = ST.answers[s.id] || [], rank = k => v.findIndex(x => x.key === k) + 1;
  const sr = SR[s.id];
  let items, label;
  if (s.src === 'free') {
    const q = (sr?.q || '').trim();
    if (!q) return `<p class="empty" style="margin-top:18px"></p>`;
    const it = sr.items?.[0] || freeItem(q);
    reg(it);
    return `<div class="glabel">Appuie pour ajouter</div><div class="grid"><button class="tile" data-pick="${esc(it.key)}"><span class="im">${cover(it)}</span><span class="t">${esc(it.title)}</span><span class="s">${esc(it.sub)}</span></button></div>`;
  }
  if (sr && sr.q.trim()) { items = sr.items || []; label = sr.loading && !items.length ? 'Recherche…' : 'Résultats'; }
  else { items = SUG[s.id] || []; label = SUG[s.id] ? 'Les plus gros succès' : 'Chargement…'; }
  const grid = items.map(it => { reg(it); const r = rank(it.key);
    return `<button class="tile${r ? ' on' : ''}" data-pick="${esc(it.key)}" ${r ? `data-rank="${r}"` : ''}><span class="im" ${r ? `data-rank="${r}"` : ''}>${cover(it)}${it.prev ? `<span class="play" role="button" aria-label="Écouter" data-play="${esc(it.key)}">${playing === it.key ? ICON.pause : ICON.play}</span>` : ''}</span><span class="t">${esc(it.title)}</span><span class="s">${esc([it.sub, it.year].filter(Boolean).join(' · '))}</span></button>`; }).join('');
  const none = sr && sr.q.trim() && !sr.loading && !items.length;
  const custom = sr && sr.q.trim() && !sr.loading ? (() => { const it = freeItem(sr.q.trim()); reg(it); return `<button class="tile" data-pick="${esc(it.key)}"><span class="addfree">+ Ajouter « ${esc(sr.q.trim())} »</span></button>`; })() : '';
  return `<div class="glabel">${label}</div>${none ? '' : ''}<div class="grid${sq}">${grid}${custom}</div>`;
}
function freeItem(q) {
  const yt = /(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/.exec(q);
  const isUrl = /^https:\/\//i.test(q);
  let host = ''; try { host = isUrl ? new URL(q).hostname.replace(/^www\./, '') : ''; } catch (e) { }
  return { key: 'free:' + q.toLowerCase(), src: 'free', id: q, title: isUrl ? (yt ? 'Vidéo YouTube' : host) : q, sub: isUrl ? host : '', img: yt ? `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg` : '', prev: '', url: isUrl ? q : '', year: '' };
}
async function loadSug(s) {
  SUG[s.id] = null;
  try { SUG[s.id] = (await api('suggest', { q: s.id })).items; } catch (e) { SUG[s.id] = []; }
  if (STEPS[ST.i] === s) { $('#results') && ($('#results').innerHTML = results(s)); ambient(); }
}
function onSearch(s, q) {
  SR[s.id] = { q, items: SR[s.id]?.items || [], loading: true };
  clearTimeout(timers.search);
  if (s.src === 'free') {
    SR[s.id] = { q, items: [], loading: false };
    $('#results').innerHTML = results(s);
    if (/^https:\/\//.test(q.trim())) timers.search = setTimeout(async () => { try { const r = await api('oembed', { url: q.trim() }); if (r.item && SR[s.id]?.q === q) { SR[s.id].items = [r.item]; $('#results').innerHTML = results(s); } } catch (e) { } }, 300);
    return;
  }
  if (!q.trim()) { delete SR[s.id]; $('#results').innerHTML = results(s); return; }
  $('#results').innerHTML = results(s);
  timers.search = setTimeout(async () => {
    let items = [];
    try { items = (await api('search', { src: s.src, q: q.trim() })).items; } catch (e) { }
    if (SR[s.id]?.q !== q) return;
    SR[s.id] = { q, items, loading: false };
    if (STEPS[ST.i] === s) $('#results').innerHTML = results(s);
  }, 350);
}
function pick(key) {
  const s = STEPS[ST.i], it = REG.get(key); if (!it) return;
  const v = [...(ST.answers[s.id] || [])];
  const i = v.findIndex(x => x.key === key);
  if (i >= 0) v.splice(i, 1);
  else if (MAX(s) === 1) v.splice(0, 1, it);
  else if (v.length >= MAX(s)) return toast('Ton top 3 est plein : retire-en un');
  else v.push(it);
  saveAns(s.id, v);
  if (s.src === 'free' && i < 0) { delete SR[s.id]; $('#q').value = ''; }
  $('#podium').innerHTML = podium(s); $('#results').innerHTML = results(s); refreshNext(); ambient();
  if (i < 0) { const sl = $(`#podium .slot[data-slot="${v.length - 1}"]`); sl && sl.classList.add('pop'); }
}

/* drag to reorder the podium (souris et doigt) */
function bindDrag() {
  const pod = $('#podium'); if (!pod) return;
  let src = null, sx = 0, sy = 0, moved = false;
  pod.onpointerdown = e => { const sl = e.target.closest('.slot.full'); if (!sl) return; src = sl; sx = e.clientX; sy = e.clientY; moved = false; sl.setPointerCapture(e.pointerId); };
  pod.onpointermove = e => { if (!src) return; const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 8) { moved = true; src.classList.add('drag'); }
    if (moved) { src.style.transform = `translate(${dx}px,${dy}px) scale(1.05)`; pod.querySelectorAll('.slot').forEach(x => x.classList.toggle('over', x !== src && hit(x, e))); } };
  pod.onpointerup = e => { if (!src) return; const s = STEPS[ST.i], from = +src.dataset.slot;
    if (!moved) { const v = [...ST.answers[s.id]]; v.splice(from, 1); saveAns(s.id, v); }
    else { const tgt = [...pod.querySelectorAll('.slot')].find(x => x !== src && hit(x, e));
      if (tgt) { const to = +tgt.dataset.slot, v = [...ST.answers[s.id]]; const [m] = v.splice(from, 1); v.splice(Math.min(to, v.length), 0, m); saveAns(s.id, v); } }
    src = null; pod.innerHTML = podium(s); $('#results').innerHTML = results(s); refreshNext(); ambient(); };
  pod.onpointercancel = () => { if (!src) return; src = null; pod.innerHTML = podium(STEPS[ST.i]); };
  pod.ondragstart = e => e.preventDefault();
  const hit = (el, e) => { const r = el.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
}

/* ---------- end ---------- */
function vEnd() {
  setBackdrop(''); lastI = -1;
  const done = STEPS.filter(s => ST.answers[s.id] !== undefined).length, left = STEPS.length - done, first = STEPS.findIndex(s => ST.answers[s.id] === undefined);
  $('#app').innerHTML = `<section class="step end"><div class="logo"><s>Oscars</s></div>
    <h1>Merci ${esc(ST.name)}.</h1><p class="hint">${done}/${STEPS.length} réponses · rendez-vous à la cérémonie</p>
    ${left ? `<button class="todo-go" data-goto="${first}"><b>${left}</b> question${left > 1 ? 's' : ''} sans réponse<span>Y aller ${ICON.arrow}</span></button>` : ''}
    ${themes().map(t => `<h2 class="rh">${esc(t.name)}</h2><div class="recap">${t.steps.map(i => { const s = STEPS[i], v = ST.answers[s.id]; let inner;
      if (s.type === 'top3') inner = `<div class="mini${SQ.includes(s.src) ? ' sq' : ''}${MAX(s) === 1 ? ' one' : ''}">${[0, 1, 2].slice(0, MAX(s)).map(k => { const it = (v || [])[k]; const u = it && img(it.img); return `<span style="${u ? `background-image:url('${esc(u)}')` : ''}" title="${esc(it ? it.title : '')}">${it && !u ? `<em>${esc(it.title)}</em>` : ''}</span>`; }).join('')}</div>`;
      else if (s.type === 'moment') { const m = v && v.media && med(v.media.url) ? v.media : null; inner = v === undefined ? '<div class="val">—</div>' : `<div class="mom">${m && m.type === 'image' ? `<span style="background-image:url('${esc(m.url)}')"></span>` : m ? '<span class="vid">▶</span>' : ''}<em>${esc(v.note || '')}</em></div>`; }
      else inner = `<div class="val">${v === undefined ? '—' : esc(Array.isArray(v) ? v.join(', ') : mv(v))}</div>`;
      return `<button class="rc${v === undefined ? ' todo' : ''}" data-goto="${i}"><b>${esc(s.t)}</b>${inner}</button>`; }).join('')}</div>`).join('')}</section>`;
}

/* ---------- admin ---------- */
let R = null;
async function vAdmin() {
  setBackdrop('');
  const key = store.get('jg-admin', '');
  if (!key) { $('#app').innerHTML = `<section class="intro"><div><div class="logo"><b style="font-size:clamp(48px,9vw,96px)">Coulisses</b></div><form class="namebox" id="keyf"><input name="k" type="password" placeholder="Clé organisateur" aria-label="Clé organisateur" required><button class="go">${ICON.arrow}</button></form></div></section>`; return; }
  $('#app').innerHTML = '<section class="adm"><p class="hint">Chargement…</p></section>';
  try { R = await api('results', { key }); } catch (e) { store.set('jg-admin', ''); toast(e.message); return vAdmin(); }
  const ranking = r => r.ranking.slice(0, 5).map((x, i) => `<div class="rk">${img(x.item.img) ? `<img src="${esc(x.item.img)}" alt="" referrerpolicy="no-referrer">` : '<span class="ph"></span>'}<div><b>${i + 1}. ${esc(x.item.title)}</b><small>${esc(x.by.join(', '))}</small></div><em>${x.points} pts</em></div>`).join('');
  const other = r => { const c = {}; r.answers.forEach(a => [].concat(mv(a.val)).forEach(v => c[v] = (c[v] || 0) + 1));
    return r.type === 'word' || r.type === 'scale' ? r.answers.map(a => `<div class="rk" style="grid-template-columns:1fr auto"><b>${esc(a.name)}</b><em>${esc(a.val)}</em></div>`).join('') : Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="rk" style="grid-template-columns:1fr auto"><b>${esc(k)}</b><em>${n}</em></div>`).join(''); };
  $('#app').innerHTML = `<section class="adm"><h1>Coulisses</h1><p class="hint">${R.people.length} participant${R.people.length > 1 ? 's' : ''} : ${esc(R.people.join(', ') || 'personne pour l’instant')}</p>
    <div class="row"><button class="btn gold" data-ceremony>Lancer la cérémonie</button><button class="btn" data-logoutadm>Quitter</button></div>
    ${R.results.map(r => `<div class="res"><h3>${esc(r.t)}<small>${esc(r.theme)} · ${r.count} réponse${r.count > 1 ? 's' : ''}</small></h3>${r.count ? (r.type === 'top3' ? ranking(r) : r.type === 'moment' ? wall(r.answers) : other(r)) : ''}</div>`).join('')}</section>`;
}

/* ---------- ceremony ---------- */
let slides = [], si = 0, rev = 0;
function startShow() {
  slides = [{ t: 'title' }]; let theme = '';
  for (const r of R.results) {
    if (!r.count) continue;
    if (r.theme !== theme) { theme = r.theme;
      if (theme === 'Et 2027 ?' && LY._predictions) slides.push({ t: 'preds' });
      if (r.type === 'top3' || theme !== 'Ton année') slides.push({ t: 'theme', name: theme }); }
    slides.push({ t: r.type === 'top3' ? 'top3' : 'q', r });
  }
  slides.push({ t: 'end' });
  si = 0; rev = 0;
  const d = document.createElement('div'); d.className = 'show'; d.id = 'show';
  d.innerHTML = `<div class="stage" id="stage"></div><div class="ctrl"><button data-sh="prev">←</button><span id="sic"></span><button data-sh="exit">Quitter</button><button data-sh="next">→</button></div>`;
  document.body.appendChild(d);
  d.requestFullscreen?.().catch(() => { });
  draw();
}
function bars(rows) { const m = Math.max(1, ...rows.map(r => r[1])); return `<div class="bars">${rows.map(([l, n]) => `<div class="br"><div><span style="width:${n / m * 100}%"></span><em>${esc(l)}</em></div><b>${n}</b></div>`).join('')}</div>`; }
function draw() {
  const s = slides[si], st = $('#stage'), sh = $('#show'); stopAudio(); stopConfetti();
  $('#sic').textContent = `${si + 1} / ${slides.length}`;
  sh.classList.remove('sq');
  if (s.t === 'title') st.innerHTML = `<div class="intro-in">${TROPHY}<div class="logo"><s>Oscars</s><b>The Jungles</b><i>2e édition · 2026</i></div></div>`;
  else if (s.t === 'theme') st.innerHTML = `<div><p class="k">Catégorie</p><h2 style="font-size:clamp(60px,11vw,160px)">${esc(s.name)}</h2></div>`;
  else if (s.t === 'preds') st.innerHTML = `<div style="width:100%"><p class="k">L'an dernier</p><h2>${esc(LY._predictions.t)}</h2><p class="k" style="margin-top:2vh">Qui avait vu juste ?</p><div class="pgrid">${LY._predictions.items.map((x, i) => `<span style="animation-delay:${i * .12}s">${esc(x)}</span>`).join('')}</div></div>`;
  else if (s.t === 'end') st.innerHTML = `<div><h2 style="font-size:clamp(50px,8vw,120px)">Rendez-vous en 2027</h2></div>`;
  else if (s.t === 'q') {
    const r = s.r, A = r.answers; let h = `<div style="width:100%"><p class="k">${esc(r.theme)}</p><h2>${esc(r.t)}</h2>${lyLine(r.id)}`;
    if (r.type === 'scale') { const avg = A.reduce((a, x) => a + Number(x.val), 0) / A.length; h += `<div class="huge">${avg.toFixed(1).replace('.', ',')}<span style="font-size:.35em;color:var(--mute)">/10</span></div>${bars(A.map(x => [x.name, Number(x.val)]))}`; }
    else if (r.id === 'mot') h += `<div class="cloud">${A.map((x, i) => `<span style="font-size:${30 + (i * 37 % 5) * 14}px">${esc(x.val)}</span>`).join('')}</div>`;
    else if (r.type === 'moment') h += wall(A);
    else if (r.type === 'word') h += `<div class="quotes">${A.map(x => `<p style="margin:0"><b>${esc(x.name)}</b> · ${esc(x.val)}</p>`).join('')}</div>`;
    else { const c = {}; A.forEach(a => [].concat(mv(a.val)).forEach(v => c[v] = (c[v] || 0) + 1)); h += `<div style="display:grid;justify-items:center">${bars(Object.entries(c).sort((a, b) => b[1] - a[1]))}</div>`;
    }
    st.innerHTML = h + '</div>';
  } else {
    const r = s.r, top = r.ranking.slice(0, 5), podium = top.slice(0, 3);
    if (SQ.includes(r.src)) sh.classList.add('sq');
    const order = [...top].sort((a, b) => a.item.title.localeCompare(b.item.title));
    st.innerHTML = `<div style="width:100%"><p class="k">${esc(r.theme)}</p><h2>${esc(r.t)}</h2>${lyLine(r.id)}
      <div class="noms">${order.map(x => { const p = podium.indexOf(x) + 1; reg(x.item); const shown = p && rev >= 4 - p; const out = rev >= 3 && !p;
        return `<div class="nm ${shown ? 'r' + p : ''} ${out ? 'out' : ''}"><div class="p">${cover(x.item)}${shown ? `<span class="medal" style="background:var(--${['gold', 'silver', 'bronze'][p - 1]})">${p}</span>` : ''}</div><b>${esc(x.item.title)}</b>${shown ? `<span class="pts">${x.points} pts</span>` : ''}</div>`; }).join('')}</div></div>`;
    if (rev >= 3) { const tok = si; setTimeout(() => { if (si !== tok || rev < 3 || !$('#show')) return; confetti(); if (podium[0].item.prev) play(podium[0].item); }, 350); }
  }
}
function wall(A) {
  return `<div class="wall">${A.map(a => { const v = a.val || {}, m = v.media && med(v.media.url) ? v.media : null;
    return `<figure>${m ? (m.type === 'video' ? `<video src="${esc(m.url)}" controls playsinline preload="metadata"></video>` : `<img src="${esc(m.url)}" alt="">`) : ''}<figcaption><b>${esc(a.name)}</b>${v.note ? `<span>${esc(v.note)}</span>` : ''}</figcaption></figure>`; }).join('')}</div>`;
}
function lyLine(id) { return Array.isArray(LY[id]) ? `<p class="lyc">L'an dernier : ${esc(LY[id].slice(0, 3).join(' · '))}</p>` : ''; }
function maxRev() { const s = slides[si]; return s.t === 'top3' ? Math.min(3, s.r.ranking.length) : 0; }
function next() { if (rev < maxRev()) { rev++; if (slides[si].r.ranking.length < 3 && rev === maxRev()) rev = 3; return draw(); } if (si < slides.length - 1) { si++; rev = 0; draw(); } }
function prev() { if (rev > 0) { rev = 0; return draw(); } if (si > 0) { si--; rev = 0; draw(); } }
function exitShow() { stopAudio(); stopConfetti(); $('#show')?.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); }
let raf = 0;
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); $('#show').appendChild(cv);
  const W = cv.width = innerWidth, H = cv.height = innerHeight, c = cv.getContext('2d'), col = ['#2ae073', '#f0c75e', '#ffffff', '#15a552'];
  const P = Array.from({ length: 200 }, () => ({ x: W / 2 + (Math.random() - .5) * 240, y: H * .5, vx: (Math.random() - .5) * 20, vy: -Math.random() * 22 - 6, r: Math.random() * 7 + 4, c: col[Math.random() * 4 | 0], a: Math.random() * 6 }));
  let t = 0; const f = () => { c.clearRect(0, 0, W, H); P.forEach(p => { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += .2; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); c.restore(); }); if (++t < 220) raf = requestAnimationFrame(f); else cv.remove(); };
  f();
}
function stopConfetti() { cancelAnimationFrame(raf); document.querySelectorAll('#show canvas').forEach(c => c.remove()); }

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-play]'); if (!t) return;
  const d = t.dataset;
  if (d.play) { e.preventDefault(); e.stopPropagation(); const it = REG.get(d.play); if (it) play(it); return; }
  if (d.pick) return pick(d.pick);
  if (d.nav) { viaNav = Number(d.nav) > 0; const s = STEPS[ST.i]; if (s.type === 'word') saveAns(s.id, ($('#word')?.value || '').trim()); return go(ST.i + Number(d.nav)); }
  if (d.goto) return go(Number(d.goto));
  if (d.val !== undefined) {
    const s = STEPS[ST.i]; let v = s.type === 'scale' ? Number(d.val) : d.val;
    if (s.type === 'multi') { const a = [...(ST.answers[s.id] || [])]; const i = a.indexOf(v); i >= 0 ? a.splice(i, 1) : a.push(v); saveAns(s.id, a); vStep(); return; }
    if (mv(ST.answers[s.id]) === v) { saveAns(s.id, undefined); return vStep(); }
    saveAns(s.id, v); vStep();
    setTimeout(() => { if (STEPS[ST.i] === s) { viaNav = true; go(ST.i + 1); } }, 420);
    return;
  }
  if (d.unmedia !== undefined) { const s = STEPS[ST.i], v = { ...ST.answers[s.id] }; delete v.media; saveAns(s.id, v.note ? v : undefined); return vStep(); }
  if (d.retry !== undefined) { location.hash = ''; return location.reload(); }
  if (d.reset !== undefined) { try { localStorage.removeItem('jg-state'); } catch (err) { } location.hash = ''; return location.reload(); }
  if (d.ceremony !== undefined) return startShow();
  if (d.logoutadm !== undefined) { store.set('jg-admin', ''); location.hash = ''; return; }
  if (d.sh) return ({ prev, next, exit: exitShow })[d.sh]();
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') onSearch(STEPS[ST.i], e.target.value);
  if (e.target.id === 'word') { const s = STEPS[ST.i]; saveAns(s.id, e.target.value.trim()); refreshNext(); }
  if (e.target.id === 'note') { const s = STEPS[ST.i], v = { ...(ST.answers[s.id] || {}) }, n = e.target.value.trim();
    if (n) v.note = n; else delete v.note; saveAns(s.id, v.note || v.media ? v : undefined); refreshNext(); }
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'media' || !e.target.files[0]) return;
  const s = STEPS[ST.i], f = e.target.files[0], lab = e.target.closest('.drop');
  if (f.size > 60 * 1024 * 1024) return toast('Vidéo trop lourde (60 Mo max)');
  lab.classList.add('busy'); lab.querySelector('b').textContent = 'Envoi…';
  try {
    const file = f.type.startsWith('image/') && f.type !== 'image/gif' ? await shrink(f) : f;
    const fd = new FormData(); fd.append('file', file, file.name || 'media');
    const r = await fetch('api.php?a=upload&device=' + encodeURIComponent(DEV), { method: 'POST', headers: { 'X-Jungles': '1' }, body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.media) throw new Error(j.error || 'Envoi raté');
    if (STEPS[ST.i] !== s) return;
    saveAns(s.id, { ...(ST.answers[s.id] || {}), media: j.media }); vStep();
  } catch (err) { toast(err.message || 'Envoi raté'); lab.classList.remove('busy'); lab.querySelector('b').textContent = 'Importer une photo ou une vidéo'; }
});
// photo réduite à 1600 px avant l'envoi : plus rapide sur téléphone
function shrink(f) {
  return new Promise(res => { const u = URL.createObjectURL(f), im = new Image();
    im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => res(b ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : f), 'image/jpeg', .85); };
    im.onerror = () => { URL.revokeObjectURL(u); res(f); }; im.src = u; });
}
document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'namef') {
    const n = new FormData(e.target).get('n').trim(); if (!n) return;
    ST.name = n; persist();
    api('save', {}, { device: DEV, name: n }).catch(() => { });
    go(firstOpen());
  }
  if (e.target.id === 'keyf') { store.set('jg-admin', new FormData(e.target).get('k')); vAdmin(); }
});
document.addEventListener('keydown', e => {
  if ($('#show')) {
    if (['ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Escape') exitShow();
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'q') {
    const s = STEPS[ST.i], first = $('#results [data-pick]'); if (first) { e.preventDefault(); pick(first.dataset.pick); }
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'word') { e.preventDefault(); $('#next')?.click(); }
});

addEventListener('error', e => { if (e.error) setTimeout(() => { if (!$('#app')?.children.length) oops(e.error); }, 2000); });
boot().catch(oops);
})();
