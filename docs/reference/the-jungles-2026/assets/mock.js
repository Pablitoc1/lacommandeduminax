/* Aperçu : simule le serveur dans le navigateur, avec des données d'exemple. */
(() => {
const T = (title, sub = '', year = '2026') => ({ title, sub, year });
const SUGG = {
  'm-artiste': ['PLK', 'Gims', 'Ninho', 'Werenoi', 'La Rvfleuze', 'Theodora', 'Bouss', 'Gazo', 'Ino Casablanca', 'Bad Bunny', 'BTS', 'Taylor Swift', 'Charlotte Cardin', 'Angèle', 'Shakira', 'Kanye West'].map(n => T(n, 'Artiste', '')),
  'm-son': [T('The Fate of Ophelia', 'Taylor Swift'), T('Tant pis pour elle', 'Charlotte Cardin'), T('What You Want', 'Angèle & Justice'), T('I Just Might', 'Bruno Mars'), T('Swim', 'BTS'), T('Dai Dai', 'Shakira & Burna Boy'), T('Movin’ to the Sun', 'Hugel'), T('Mourir sur scène', 'Bon Entendeur & Dalida'), T('Le petit pêcheur', 'Manon Lisa'), T('Bring Your Love', 'Madonna & Sabrina Carpenter'), T('Dansons', 'Céline Dion')],
  'm-album': [T('Grand garçon', 'PLK'), T('Le Nord se souvient', 'Gims'), T('M.I.L.S 4', 'Ninho'), T('Mega BBL', 'Theodora'), T('Arirang', 'BTS'), T('Pyramide 2', 'Werenoi'), T('Numéro d’écrou', 'La Rvfleuze'), T('Et si j’échoue ?', 'Bouss')],
  'm-decouverte': [T('Mas que nada', 'Jorge Ben', '1963'), T('By Your Side', 'Sade', '2000'), T('Digital Love', 'Daft Punk', '2001'), T('Pink + White', 'Frank Ocean', '2016'), T('Petit frère', 'IAM', '1997'), T('Water No Get Enemy', 'Fela Kuti', '1975')],
  's-top': ['A Knight of the Seven Kingdoms', 'Heated Rivalry', 'House of the Dragon', 'Euphoria', 'One Piece', 'The Boys', 'Daredevil: Born Again', 'Fallout', 'Bridgerton', 'Slow Horses', 'Silo', 'The Gentlemen', 'Ted Lasso', 'Wonder Man', 'Lanterns', 'Beef'].map(n => T(n, 'Série')),
  's-decouverte': [['The Sopranos', '1999'], ['The Wire', '2002'], ['Breaking Bad', '2008'], ['Better Call Saul', '2015'], ['Mad Men', '2007'], ['Band of Brothers', '2001'], ['Twin Peaks', '1990'], ['Peaky Blinders', '2013'], ['Succession', '2018'], ['Dark', '2017']].map(([n, y]) => T(n, 'Série', y)),
  'a-top': ['Frieren S2', 'Jujutsu Kaisen: Culling Game', 'Oshi no Ko S3', 'Re:Zero S4', 'Witch Hat Atelier', 'Mushoku Tensei S3', 'Hell’s Paradise S2', 'JoJo: Steel Ball Run', 'One Piece', 'Kagurabachi', 'Sakamoto Days'].map(n => T(n, 'Anime')),
  'a-decouverte': [['Monster', '2004'], ['Vinland Saga', '2019'], ['Steins;Gate', '2011'], ['Cowboy Bebop', '1998'], ['Berserk', '1989'], ['Vagabond', '1998'], ['Hunter x Hunter', '2011'], ['Evangelion', '1995'], ['Mob Psycho 100', '2016']].map(([n, y]) => T(n, 'Anime / manga', y)),
  'f-top': ['L’Odyssée', 'Spider-Man: Brand New Day', 'Avengers: Doomsday', 'Dune: Partie Trois', 'Projet Dernière Chance', 'Michael', 'Super Mario Galaxy, le film', 'Marsupilami', 'Toy Story 5', 'Le Diable s’habille en Prada 2', 'Gourou', 'The Mandalorian & Grogu', 'Supergirl', '28 ans plus tard : Le Temple des os', 'Marty Supreme', 'Send Help'].map(n => T(n, 'Film')),
  'f-classique': [['Le Parrain', '1972'], ['Pulp Fiction', '1994'], ['Heat', '1995'], ['Le Bon, la Brute et le Truand', '1966'], ['Les Affranchis', '1990'], ['Seven', '1995'], ['Oldboy', '2003'], ['Le Voyage de Chihiro', '2001'], ['La Haine', '1995'], ['Scarface', '1983'], ['In the Mood for Love', '2000']].map(([n, y]) => T(n, 'Film', y)),
  'l-top': [T('La Prof', 'Freida McFadden'), T('Projet Dernière Chance', 'Andy Weir', '2021'), T('Dune', 'Frank Herbert', '1965'), T('L’Odyssée', 'Homère', ''), T('Le Comte de Monte-Cristo', 'Alexandre Dumas', '1844'), T('Kafka sur le rivage', 'Haruki Murakami', '2002'), T('Le Seigneur des Anneaux', 'J.R.R. Tolkien', '1954'), T('L’Étranger', 'Albert Camus', '1942'), T('One Piece, tome 111', 'Eiichirō Oda')],
  'j-top': ['Grand Theft Auto VI', 'Resident Evil Requiem', '007 First Light', 'Control Resonant', 'Phantom Blade Zero', 'Pragmata', 'Saros', 'Crimson Desert', 'Marvel’s Wolverine', 'The Blood of Dawnwalker', 'Slay the Spire II', 'Forza Horizon 6', 'Pokémon Pokopia'].map(n => T(n, 'Jeu')),
  'j-temps': ['League of Legends', 'EA Sports FC 27', 'Fortnite', 'Arc Raiders', 'Grand Theft Auto VI', 'Call of Duty: Modern Warfare 4', 'Rocket League', 'Valorant'].map(n => T(n, 'Jeu', '')),
  'j-decouverte': [['Clair Obscur: Expedition 33', '2025'], ['Hades II', '2025'], ['Kingdom Come: Deliverance II', '2025'], ['Signalis', '2022'], ['Baldur’s Gate 3', '2023'], ['Outer Wilds', '2019'], ['Hollow Knight: Silksong', '2025'], ['Disco Elysium', '2019']].map(([n, y]) => T(n, 'Jeu', y))
};
SUGG['b-perso'] = [['Frieren', 'Frieren'], ['Fern', 'Frieren'], ['Gojo Satoru', 'Jujutsu Kaisen'], ['Itadori Yuji', 'Jujutsu Kaisen'], ['Ser Duncan le Grand', 'A Knight of the Seven Kingdoms'], ['Monkey D. Luffy', 'One Piece'], ['Taro Sakamoto', 'Sakamoto Days'], ['Homelander', 'The Boys'], ['Lucy MacLean', 'Fallout'], ['Johnny Joestar', 'JoJo: Steel Ball Run']].map(([n, w]) => T(n, w, ''));
SUGG['p-film'] = ['Avengers: Secret Wars', 'The Batman Part II', 'Spider-Man: Beyond the Spider-Verse', 'Shrek 5', 'Star Wars: Starfighter'].map(n => T(n, 'Film', '2027'));
SUGG['p-jeu'] = ['Fable', 'Persona 4 Revival', 'Final Fantasy VII Revelation', 'Wo Long 2', 'Clockwork Revolution', 'The Expanse: Osiris Reborn'].map(n => T(n, 'Jeu', '2027'));
Object.assign(SUGG, { 's-surcotee': SUGG['s-top'], 's-souscotee': SUGG['s-top'], 'm-saoule': SUGG['m-son'], 'f-revu': SUGG['f-top'], 'p-album': SUGG['m-artiste'] });
const SRC = { 'm-saoule': 'track', 'f-revu': 'movie', 'b-perso': 'character', 'p-film': 'movie', 'p-jeu': 'game', 'p-album': 'artist', 'm-artiste': 'artist', 'm-son': 'track', 'm-album': 'album', 'm-decouverte': 'track', 's-top': 'tv', 's-decouverte': 'tv', 's-surcotee': 'tv', 's-souscotee': 'tv', 'a-top': 'anime', 'a-decouverte': 'anime', 'f-top': 'movie', 'f-decu': 'movie', 'f-reco': 'movie', 'f-classique': 'movie', 'l-top': 'book', 'l-decouverte': 'book', 'j-top': 'game', 'j-temps': 'game', 'j-decouverte': 'game' };
const SQ = ['track', 'album', 'artist'];
const PAL = [['#0b3d20', '#27e070'], ['#2b1d0c', '#e9c46a'], ['#1a0f2e', '#b78cff'], ['#2e0f14', '#ff5a66'], ['#0c2433', '#4fc3f7'], ['#22220c', '#d7e85a']];
function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function poster(title, sub, src) {
  const h = hash(title), hue = h % 360, hue2 = (hue + 40 + h % 80) % 360, sq = SQ.includes(src), W = 400, H = sq ? 400 : 600;
  const e = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = title.toUpperCase(), words = T.split(' '), lines = []; let cur = '';
  const max = sq ? 11 : 10;
  words.forEach(w => { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) lines.push(cur);
  const L = lines.slice(0, 4), fs = Math.max(26, Math.min(64, Math.floor((W - 60) / (Math.max(...L.map(l => l.length)) * .82))));
  const y0 = H - (sq ? 120 : 140) - (L.length - 1) * fs * .92;
  const kind = { movie: 'FILM', tv: 'SÉRIE', anime: 'ANIME', track: 'SON', album: 'ALBUM', artist: 'ARTISTE', book: 'LIVRE', game: 'JEU', character: 'PERSO', free: '' }[src] || '';
  const cx = 60 + h % 280, cy = 80 + (h >> 3) % (H / 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="g" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,26%)"/><stop offset=".6" stop-color="hsl(${hue2},45%,9%)"/><stop offset="1" stop-color="#050605"/></linearGradient><radialGradient id="r"><stop offset="0" stop-color="hsl(${hue2},90%,65%)" stop-opacity=".75"/><stop offset="1" stop-color="hsl(${hue2},90%,50%)" stop-opacity="0"/></radialGradient><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0"/></filter></defs><rect width="${W}" height="${H}" fill="url(#g)"/><circle cx="${cx}" cy="${cy}" r="${W * .55}" fill="url(#r)"/><circle cx="${cx}" cy="${cy}" r="${W * .16}" fill="none" stroke="hsl(${hue2},90%,80%)" stroke-opacity=".35" stroke-width="2"/><rect width="${W}" height="${H}" filter="url(#n)"/><text x="28" y="46" font-family="Helvetica Neue,Arial,sans-serif" font-size="15" font-weight="700" letter-spacing="4" fill="#fff" opacity=".75">${kind}</text>${L.map((l, i) => `<text x="26" y="${y0 + i * fs * .92}" font-family="Helvetica Neue,Arial Black,Arial,sans-serif" font-size="${fs}" font-weight="900" letter-spacing="-1.5" fill="#fff">${e(l)}</text>`).join('')}<text x="28" y="${H - 30}" font-family="Helvetica Neue,Arial,sans-serif" font-size="16" fill="#fff" opacity=".6">${e(sub || '')}</text><rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="#fff" stroke-opacity=".12"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function mk(src, t) { const id = norm(t.title + ' ' + t.sub).replace(/ /g, '-'); return { key: src + ':' + id, src, id, title: t.title, sub: t.sub, img: poster(t.title, t.sub, src), prev: '', url: '', year: t.year }; }
// petit extrait synthétisé (WAV) pour que le lecteur marche dans l'aperçu
function synth(seed) {
  const R = 16000, sec = 8, n = R * sec, h = hash(seed), buf = new Uint8Array(44 + n), dv = new DataView(buf.buffer);
  const w = (o, str) => [...str].forEach((c, i) => buf[o + i] = c.charCodeAt(0));
  w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, R, true); dv.setUint32(28, R, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true);
  const root = 196 * Math.pow(2, (h % 7) / 12), prog = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [2, 7, 11]].map(c => c.map(x => root * Math.pow(2, x / 12))), bpm = 96 + h % 30, step = 60 / bpm / 2;
  for (let i = 0; i < n; i++) { const t = i / R, k = Math.floor(t / step), ch = prog[Math.floor(t / (step * 8)) % 4], f = ch[k % 3] * (k % 8 > 5 ? 2 : 1), tt = t - k * step, env = Math.exp(-tt * 6), bass = Math.sin(2 * Math.PI * ch[0] / 2 * t) * .25, kick = (tt < .12 && k % 2 === 0) ? Math.sin(2 * Math.PI * (60 + 90 * Math.exp(-tt * 40)) * tt) * Math.exp(-tt * 18) * .6 : 0, fade = Math.min(1, t * 2, (sec - t) * 2);
    buf[44 + i] = 128 + Math.max(-127, Math.min(127, (Math.sin(2 * Math.PI * f * t) * env * .45 + bass + kick) * 110 * fade)); }
  let b = ''; for (let i = 0; i < buf.length; i += 8192) b += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
  return 'data:audio/wav;base64,' + btoa(b);
}
const ALL = {}; Object.entries(SUGG).forEach(([c, l]) => l.forEach(t => { const it = mk(SRC[c], t); (ALL[it.src] = ALL[it.src] || new Map()).set(it.key, it); }));

// extras for the new steps
const mix = (src, t) => ({ ...mk(src, t) });
const BIL = { 'b-oeuvre': [['movie', T('L’Odyssée', 'Film')], ['game', T('Grand Theft Auto VI', 'Jeu')], ['tv', T('A Knight of the Seven Kingdoms', 'Série')], ['anime', T('Frieren S2', 'Anime')], ['movie', T('Avengers: Doomsday', 'Film')], ['game', T('Resident Evil Requiem', 'Jeu')], ['album', T('Grand garçon', 'PLK')], ['movie', T('Michael', 'Film')]],
  's-fin': [['tv', T('A Knight of the Seven Kingdoms', 'Série')], ['tv', T('The Boys', 'Série')], ['tv', T('Euphoria', 'Série')], ['anime', T('Frieren S2', 'Anime')], ['anime', T('Jujutsu Kaisen: Culling Game', 'Anime')], ['tv', T('Fallout', 'Série')], ['anime', T('Oshi no Ko S3', 'Anime')]],
  'p-serie': [['tv', T('The Last of Us', 'Série', '2027')], ['tv', T('The White Lotus', 'Série', '2027')], ['tv', T('A Knight of the Seven Kingdoms', 'Série', '2027')], ['tv', T('Industry', 'Série', '2027')], ['tv', T('The Pitt', 'Série', '2027')]],
  'p-flop': [['movie', T('Avengers: Secret Wars', 'Film', '2027')], ['movie', T('The Batman Part II', 'Film', '2027')], ['movie', T('Spider-Man: Beyond the Spider-Verse', 'Film', '2027')], ['movie', T('Shrek 5', 'Film', '2027')], ['game', T('The Witcher IV', 'Jeu', '2027')], ['game', T('Fable', 'Jeu', '2027')], ['game', T('God of War Laufey', 'Jeu', '2027')], ['game', T('Final Fantasy VII Revelation', 'Jeu', '2027')]] };
BIL['b-decu'] = BIL['b-oeuvre'];
const sugFor = id => BIL[id] ? BIL[id].map(([s, t]) => mix(s, t)) : (SUGG[id] || []).map(t => mk(SRC[id], t));
const withPrev = it => (['track', 'artist', 'album'].includes(it.src) ? { ...it, prev: 'demo' } : it);
Object.values(BIL).forEach(l => l.forEach(([s, t]) => { const it = mk(s, t); (ALL[s] = ALL[s] || new Map()).set(it.key, it); }));

const K = 'jg-apercu-server';
let D; try { D = JSON.parse(localStorage.getItem(K)); } catch (e) { }
if (!D) D = { people: {}, answers: {} };
const saveD = () => { try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) { } };
const OTH = ['Gorille', 'Randonneur', 'Coureur', 'Chat', 'Parrain'];
function fake(qs) {
  const out = {};
  OTH.forEach((n, k) => { const a = {};
    qs.steps.forEach((s, j) => {
      if (s.type === 'top3' && s.src !== 'free') { const l = sugFor(s.id); if (l.length) { const st = (k * 2 + j) % 3; a[s.id] = [l[(st) % l.length], l[(st + 1 + k % 2) % l.length], l[(st + 3 + k) % l.length]].slice(0, s.max || 3).map(withPrev); } }
      if (s.id === 'c-brainrot') a[s.id] = [['Jordan no no no', 'Le plus dur c’était Van Dijk', 'Skyrim Skeleton'], ['Skyrim Skeleton', 'Kato feat. Jon', 'Jordan no no no']][k % 2].map(t => ({ key: 'free:' + norm(t), src: 'free', id: t, title: t, sub: '', img: poster(t, 'Brainrot', 'free'), prev: '', url: '', year: '' }));
      if (s.type === 'moment') { const N = s.id === 'moment' ? ['Le road trip au Maroc cet été', 'La nuit à refaire le monde sur le toit', 'Le mariage du cousin, danse jusqu’à 5h', 'La victoire au foot à 5 en finale', 'Le premier concert ensemble'] : ['Le chat qui crie dans la cuisine', 'Kato feat. Jon, encore', 'Skyrim Skeleton forever', 'Le gars du métro', 'Jordan no no no'];
        a[s.id] = { note: N[k], media: k % 2 ? null : { type: 'image', url: poster(N[k], ['Gorille', 'Randonneur', 'Coureur', 'Chat', 'Parrain'][k], 'free') } }; if (!a[s.id].media) delete a[s.id].media; }
      if (s.type === 'scale') a[s.id] = [7, 6, 8, 5, 9][k];
      if (s.id === 'mot') a[s.id] = ['Chargé', 'Résilience', 'Transition', 'Grind', 'Chill'][k];
      if (s.id === 'pred') a[s.id] = ['GTA VI meilleur jeu de la décennie', 'Le mariage du Gobelin', 'Le PSG regagne la LDC', 'Nolan aux Oscars', 'Parrain arrive à l’heure une fois'][k];
      if (s.type === 'choice') a[s.id] = s.options[(k + j) % s.options.length];
      if (s.type === 'multi') a[s.id] = [s.options[k % s.options.length], s.options[(k + 2) % s.options.length]];
      if (s.type === 'member') { const m = qs.members[(j + (k < 3 ? 0 : k)) % qs.members.length]; const N = { 'g-mvp': ['Toujours là quand il faut', 'Le voyage de cet été, rien à dire', '', 'Il a tout organisé', ''], 'g-retard': ['45 minutes au resto, record battu', '', '', 'Comme d’hab', ''] }[s.id];
        a[s.id] = N && N[k] ? { m, note: N[k] } : m; }
    });
    out[n] = a; });
  return out;
}
let QS = null;
const ok = o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } });
const realFetch = window.fetch.bind(window);
window.fetch = async (url, opt = {}) => {
  url = String(url);
  if (url.startsWith('questions.json')) { const r = await realFetch(url, opt); QS = await r.clone().json(); return r; }
  if (!url.startsWith('api.php')) return realFetch(url, opt);
  await new Promise(r => setTimeout(r, 150));
  const u = new URL(url, location.href), a = u.searchParams.get('a');
  if (a === 'upload') { const f = opt.body.get('file'), video = f.type.startsWith('video/');
    const url2 = video ? URL.createObjectURL(f) : await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
    return ok({ media: { type: video ? 'video' : 'image', url: url2 } }); }
  const b = opt.body ? JSON.parse(opt.body) : {};
  switch (a) {
    case 'load': return ok({ name: D.people.me || '', answers: D.answers });
    case 'save': if (b.name) D.people.me = b.name; if (b.qid) { if (b.val == null) delete D.answers[b.qid]; else D.answers[b.qid] = b.val; } saveD(); return ok({ ok: true });
    case 'suggest': return ok({ items: sugFor(u.searchParams.get('q')).map(withPrev) });
    case 'search': { const src = u.searchParams.get('src'), q = norm(u.searchParams.get('q') || '');
      const pools = src === 'any' ? ['movie', 'tv', 'game', 'anime', 'album'] : src === 'screen' ? ['tv', 'anime'] : [src];
      const items = pools.flatMap(p => [...(ALL[p] || new Map()).values()]).filter(it => norm(it.title + ' ' + it.sub).includes(q)).slice(0, 12).map(withPrev);
      return ok({ items }); }
    case 'preview': { const src = u.searchParams.get('src'), t = u.searchParams.get('t') || '', ar = u.searchParams.get('ar') || '';
      return ok({ url: synth(t + ar), title: src === 'album' ? 'Titre phare (démo)' : src === 'artist' ? 'Son le plus écouté (démo)' : t, sub: src === 'album' ? t + ' · ' + ar : src === 'artist' ? t : ar }); }
    case 'oembed': return ok({ item: null });
    case 'results': {
      const people = { ...fake(QS) }; if (D.people.me) people[D.people.me] = D.answers;
      const res = QS.steps.map(s => { const list = Object.entries(people).filter(([, a]) => a[s.id] !== undefined).map(([name, a]) => ({ name, val: a[s.id] }));
        const r = { id: s.id, theme: s.theme, t: s.t, type: s.type, src: s.src || '', count: list.length };
        if (s.type === 'top3') { const t = {}; list.forEach(x => x.val.forEach((it, i) => { const k = it.key; t[k] = t[k] || { item: it, points: 0, firsts: 0, by: [] }; t[k].points += 3 - i; if (!i) t[k].firsts++; t[k].by.push(x.name); }));
          r.ranking = Object.values(t).sort((x, y) => y.points - x.points || y.firsts - x.firsts); } else r.answers = list;
        return r; });
      return ok({ people: Object.keys(people), results: res }); }
  }
  return new Response('{"error":"?"}', { status: 404 });
};
document.addEventListener('DOMContentLoaded', () => {
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;right:12px;top:12px;z-index:70;background:rgba(240,199,94,.95);color:#1b1404;border-radius:999px;padding:5px 6px 5px 12px;font:500 13px Jost,system-ui;display:flex;gap:6px;align-items:center';
  bar.innerHTML = 'Aperçu <a href="#admin" style="color:inherit;font-weight:600">Coulisses</a> <button style="border:0;border-radius:999px;padding:3px 10px;background:#1b1404;color:#f0c75e;font:inherit;cursor:pointer">Effacer</button>';
  bar.querySelector('button').onclick = () => { try { ['jg-state', 'jg-admin', K].forEach(k => localStorage.removeItem(k)); } catch (e) { } location.hash = ''; location.reload(); };
  document.body.appendChild(bar);
  const vis = () => { bar.style.display = /^#q-/.test(location.hash) ? 'none' : 'flex'; }; vis(); addEventListener('hashchange', vis);
});
})();
