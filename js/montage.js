/* MONTAGE AUTOMATIQUE : une vidéo ou une voix entre, un projet monté sort.
   Tout se passe sur l'appareil : le fichier n'est envoyé nulle part. */

/* son en mono 16 kHz, le format qu'attend la reconnaissance vocale */
async function mono16(buf){
  const o = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * 16000)), 16000), s = o.createBufferSource(); s.buffer = buf; s.connect(o.destination); s.start(); return (await o.startRendering()).getChannelData(0);
}
/* volume, 50 mesures par seconde, ramené entre 0 et 1 : sert à l'onde affichée */
function enveloppe(m){
  if (m.env) return m.env; const d = m.buf.getChannelData(0), n = Math.round(m.buf.sampleRate / 50), e = new Float32Array(Math.ceil(d.length / n)); let mx = 1e-4;
  for (let i = 0; i < e.length; i++){ let s = 0, k = 0; for (let j = i * n; j < Math.min(d.length, (i + 1) * n); j += 4){ s += d[j] * d[j]; k++; } e[i] = Math.sqrt(s / Math.max(1, k)); if (e[i] > mx) mx = e[i]; }
  for (let i = 0; i < e.length; i++) e[i] = Math.min(1, e[i] / mx); return m.env = e;
}
/* passages parlés : [[début, fin], …] en secondes */
function passages(pcm){
  const n = 480, F = Math.floor(pcm.length / n), r = new Float32Array(F), D = pcm.length / 16000; for (let i = 0; i < F; i++){ let s = 0; for (let j = i * n; j < (i + 1) * n; j++) s += pcm[j] * pcm[j]; r[i] = Math.sqrt(s / n); }
  if (!F) return []; const t = [...r].sort((a, b) => a - b), fond = t[Math.floor(F * .1)], fort = t[Math.floor(F * .95)], seuil = Math.min(Math.max(fond * 2.5, fort * .07), fort * .35), S = [];
  if (fort < .002) return [];
  for (let i = 0; i < F; i++) if (r[i] > seuil){ const a = i * .03, b = a + .03, l = S[S.length - 1]; if (l && a - l[1] < .4) l[1] = b; else S.push([a, b]); }
  return S.filter(x => x[1] - x[0] > .15).map(([a, b]) => [Math.max(0, a - .1), Math.min(D, b + .18)]);
}

/* ---------- reconnaissance vocale (Whisper, dans un fil séparé) ---------- */
const OREILLES = {rapide: ['onnx-community/whisper-base_timestamped', 'Rapide, 77 Mo la première fois'], precis: ['onnx-community/whisper-small_timestamped', 'Précise, 250 Mo la première fois']};
const CODE_OREILLE = `let p, nom, pipeline; /* worker classique + import() : un worker « module » est refusé quand la page est ouverte par double-clic */
self.onmessage = async ({data: d}) => { try {
  if (!pipeline){ const m = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js'); m.env.allowLocalModels = false; pipeline = m.pipeline; }
  if (nom !== d.modele){ const T = {}; p = await pipeline('automatic-speech-recognition', d.modele, {dtype: 'q8', device: 'wasm', progress_callback: x => { if (x.status === 'progress' && /onnx/.test(x.file || '')){ T[x.file] = [x.loaded, x.total]; let a = 0, b = 0; for (const k in T){ a += T[k][0]; b += T[k][1]; } self.postMessage({charge: a / b, mo: b / 1e6}); } }}); nom = d.modele; }
  self.postMessage({ecoute: true}); const r = await p(d.pcm, {language: d.langue, task: 'transcribe', return_timestamps: 'word', chunk_length_s: 30, stride_length_s: 5});
  self.postMessage({fini: r.chunks || []});
} catch (e){ self.postMessage({erreur: String(e && e.message || e)}); } };`;
let oreille = null;
function ecoute(pcm, langue, modele, prog, stop){
  return new Promise((ok, ko) => {
    let vu = false; const fin = (f, x) => { clearInterval(iv); f(x); }, casse = e => { oreille?.terminate(); oreille = null; fin(ko, new Error(e)); };
    const iv = setInterval(() => { if (stop()) casse('stop'); }, 300), t0 = Date.now();
    try { oreille ??= new Worker(URL.createObjectURL(new Blob([CODE_OREILLE], {type: 'text/javascript'}))); } catch { return casse('oreille'); }
    setTimeout(() => { if (!vu) casse('oreille'); }, 45000);
    oreille.onerror = () => casse('oreille');
    oreille.onmessage = ({data: d}) => { vu = true;
      if (d.charge != null) prog(`Chargement de la reconnaissance vocale, ${Math.round(d.charge * 100)} % de ${Math.round(d.mo)} Mo`, d.charge * .4);
      else if (d.ecoute) prog('Écoute et écriture des sous-titres…', .45);
      else if (d.erreur) casse(/fetch|network|import|load/i.test(d.erreur) ? 'oreille' : d.erreur);
      else if (d.fini){ console.info('écoute', Math.round((Date.now() - t0) / 1000) + ' s'); fin(ok, nettoieMots(d.fini, pcm.length / 16000)); } };
    oreille.postMessage({pcm, langue, modele});
  });
}
/* [[début, fin, mot]] ; la ponctuation seule rejoint le mot d'avant, les annotations [Musique] sautent */
function nettoieMots(ch, D){
  const L = []; for (const c of ch){ const t = String(c.text || '').trim(); if (!t || /^[\[(].*[\])]$/.test(t)) continue; let [a, b] = c.timestamp || []; if (a == null) a = L.at(-1)?.[1] ?? 0; if (b == null || b < a) b = Math.min(D, a + .3);
    const l = L.at(-1); if (l && (/^[^\p{L}\p{N}]+$/u.test(t) || /^[’'\-]/.test(t) || (/[’'\-]$/.test(l[2]) && a - l[1] < .3))){ l[2] += /^[?!:;»]/.test(t) ? '\u00a0' + t : t; l[1] = Math.max(l[1], b); } else L.push([a, b, t]); }
  L.forEach(l => { l[2] = l[2].replace(/'/g, '’').replace(/([^\s\u00a0?!])([?!;»]+)$/, '$1\u00a0$2'); }); return L;
}
/* texte collé à la main : réparti sur les passages parlés, au prorata des lettres */
function repartit(texte, S){
  const w = typo(String(texte).trim()).split(/[ \t\r\n]+/).filter(Boolean), tot = w.reduce((n, x) => n + x.length + 2, 0), D = S.reduce((n, s) => n + s[1] - s[0], 0), L = []; let fait = 0;
  const place = x => { for (const [a, b] of S){ if (x <= b - a) return a + x; x -= b - a; } return S.at(-1)[1]; };
  for (const x of w){ const a = place(fait / tot * D + .001); fait += x.length + 2; L.push([a, Math.max(a + .08, place(fait / tot * D)), x]); } return L;
}

/* ---------- découpe ---------- */
function decoupe(S, mots, maxi){
  const P = [];
  for (let [a, b] of S){
    const W = (mots || []).filter(m => m[0] >= a - .05 && m[0] < b);
    while (b - a > maxi * 1.35){
      /* couper de préférence après une ponctuation, sinon entre deux mots */
      const vise = a + maxi, cand = W.filter((m, i) => m[1] > a + maxi * .5 && m[1] < Math.min(a + maxi * 1.35, b - .7) && W[i + 1]).map(m => { const s = W[W.indexOf(m) + 1]; return [(m[1] + s[0]) / 2, Math.abs(m[1] - vise) - (/[.!?…]$/.test(m[2]) ? maxi : /[,;:]$/.test(m[2]) ? maxi * .4 : 0)]; }).sort((x, y) => x[1] - y[1])[0];
      const c = cand ? cand[0] : W.length ? b : vise; if (c >= b - .1) break; P.push([a, c]); a = c;
    }
    P.push([a, b]);
  }
  return P;
}
const RYTHMES = {calme: [7, 'Calme'], normal: [4.2, 'Normal'], rapide: [2.6, 'Rapide']};

/* o : {fichier, images[], titre, nom, role, langue, sous: auto|texte|non, texte, modele, silences, rythme, style, serie} */
async function monteAuto(o, prog, stop){
  prog('Lecture du fichier…', .02); const m = await importe(o.fichier); if (!m.buf) throw new Error('Je n’entends aucun son dans ce fichier.');
  const imgs = []; for (const f of o.images || []){ try { const i = await importe(f); if (i.kind === 'photo') imgs.push(i); } catch {} }
  const D = Math.min(m.buf.duration, m.kind === 'video' ? m.el.duration : 1e9), pcm = await mono16(m.buf); let S = passages(pcm), mots = null, note = ''; if (!S.length) S = [[0, D]];
  if (o.sous === 'texte' && o.texte?.trim()) mots = repartit(o.texte, S);
  else if (o.sous === 'auto'){ try { mots = await ecoute(pcm, o.langue || 'french', (OREILLES[o.modele] || OREILLES.rapide)[0], prog, stop); } catch (e){ if (e.message === 'stop') throw e; console.warn('écoute', e.message); note = e.message === 'oreille' ? 'La reconnaissance vocale est bloquée ici : colle le texte, ou ouvre la page depuis ton ordinateur.' : 'Je n’ai pas réussi à écrire les sous-titres. Colle le texte à la place.'; } }
  if (stop()) throw new Error('stop'); prog('Montage…', .92);
  /* la reconnaissance étire souvent le dernier mot d'une phrase dans le silence */
  if (mots) for (const w of mots){ const s = S.find(s => w[0] >= s[0] - .15 && w[0] < s[1]); if (s) w[1] = Math.max(w[0] + .08, Math.min(w[1], s[1])); }
  if (!o.silences) S = [[0, D]];
  else if (mots) for (const w of mots){ const c = w[0] + .04; if (S.some(s => c >= s[0] && c <= s[1])) continue; const s = S.map(s => [s, Math.min(Math.abs(s[0] - c), Math.abs(s[1] - c))]).sort((a, b) => a[1] - b[1])[0]; if (s[1] < .5){ s[0][0] = Math.min(s[0][0], w[0]); s[0][1] = Math.max(s[0][1], Math.min(w[1], w[0] + .6)); } }
  S = S.map(([a, b]) => [Math.max(0, a), Math.min(D, b)]).filter(([a, b]) => b - a > .2).sort((a, b) => a[0] - b[0]); for (let i = 1; i < S.length; i++) if (S[i][0] < S[i - 1][1]) S[i][0] = S[i - 1][1];
  const plans = decoupe(S.filter(([a, b]) => b - a > .2), mots, RYTHMES[o.rythme]?.[0] || 4.2);
  /* volume de la voix ramené à un niveau régulier */
  let e = 0, n = 0, pic = .01; for (const [a, b] of S) for (let i = Math.floor(a * 16000); i < b * 16000 && i < pcm.length; i += 3){ const v = pcm[i]; e += v * v; n++; if (Math.abs(v) > pic) pic = Math.abs(v); } const vol = clamp(Math.min(.13 / Math.sqrt(e / Math.max(1, n) || 1), .98 / pic), .3, 6);
  const N = plans.length, video = m.kind === 'video', pris = new Set(); /* images d'illustration, jamais sur le premier plan ni deux fois de suite pour une vidéo */
  if (imgs.length) if (video){ const q = Math.min(imgs.length, Math.floor((N - 1) / 2)); for (let i = 0; i < q; i++) pris.add(Math.min(N - 1, 1 + Math.round((i + .5) * (N - 1) / q - .5))); } else for (let i = 1; i < N; i++) pris.add(i);
  const Z = [1, 1.16, 1.06, 1.24]; let k = 0;
  const scenes = plans.map(([a, b], i) => {
    const dur = Math.round((b - a) * 1000) / 1000, W = (mots || []).filter(w => { const c = w[0] + .04; return c >= a && c < b; }).map(w => [Math.max(0, +(w[0] - a).toFixed(3)), Math.min(dur, +(w[1] - a).toFixed(3)), w[2]]);
    const base = {dur, coupe: i > 0, vol: +vol.toFixed(2), voix: W.map(w => w[2]).join(' '), ...(W.length ? {mots: W} : {})};
    if (pris.has(i)) return S1('photo', {...base, media: imgs[k++ % imgs.length].id, audio: m.id, da: a});
    return S1(video ? 'clip' : 'voix', {...base, ...(video ? {media: m.id, debut: a, zoom: Z[i % 4]} : {audio: m.id, da: a})});
  });
  if (o.titre?.trim()) scenes[0].titre = o.titre.trim();
  if (o.nom?.trim()){ const c = scenes.find((s, i) => i && s.type !== 'photo' && s.dur > 2) || scenes.find((s, i) => (i || N === 1 || !o.titre?.trim()) && s.type !== 'photo') || scenes[0]; c.nom = o.nom.trim(); c.role = (o.role || '').trim(); }
  scenes.push(S1('fin')); const P = {...projetVide('actu', o.titre?.replace(/\*/g, '').trim() || (o.nom?.trim() ? 'Montage ' + o.nom.trim() : 'Montage automatique')), modele: 'montage', serie: o.serie || '', style: o.style || 'natif', scenes, sous: true};
  P.legende = legendeVide(o.titre?.replace(/\*/g, '').trim() || '[Accroche]'); prog('Prêt', 1);
  return {P, note, avant: D, apres: plans.reduce((s, x) => s + x[1] - x[0], 0), mots: mots?.length || 0};
}
const S1 = (type, o = {}) => ({type, fond: 'noir', voix: '', dur: 3, ...o});
