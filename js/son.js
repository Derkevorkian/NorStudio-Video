/* BANDE-SON créée par l'application : percussions et basse calculées sur l'appareil, calées sur les coupes de la vidéo.
   Aucun enregistrement extérieur, donc aucun droit d'auteur à demander. 120 battements par minute, comme le style Choc. */
const BANDES = {tension: 'Tension (actu, dénonciation)', marche: 'Marche (mobilisation)', grave: 'Grave (mémoire)'};
let SON = null; /* dernière bande-son calculée, gardée tant que les coupes ne changent pas */
function bandeSon(P){ const k = JSON.stringify([P.bande, P.scenes.map(s => [+s.dur, s.type, s.fond])]); if (SON?.k !== k){ const b = composeSon(P); SON = {k, b}; b.catch(() => { SON = null; }); } return SON.b; }
async function composeSon(P){
  const D = duree(P), R = 48000, o = new OfflineAudioContext(2, Math.ceil(D * R) + 1, R), out = o.createDynamicsCompressor(), g0 = o.createGain(); out.threshold.value = -14; out.ratio.value = 5; out.attack.value = .004; out.release.value = .12; g0.gain.value = .8; out.connect(g0).connect(o.destination);
  let z = 4242; const r = () => (z = z * 16807 % 2147483647) / 2147483647 * 2 - 1, br = o.createBuffer(1, R * 2, R), bd = br.getChannelData(0); for (let i = 0; i < bd.length; i++) bd[i] = r();
  const env = (t, v, d, a = .003) => { const g = o.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); g.connect(out); return g; };
  const ton = (t, f1, f2, d, v, type = 'sine', glisse = .08) => { if (t >= D) return; const s = o.createOscillator(); s.type = type; s.frequency.setValueAtTime(f1, t); s.frequency.exponentialRampToValueAtTime(f2, t + glisse); s.connect(env(t, v, d)); s.start(t); s.stop(t + d + .1); };
  const bruit = (t, d, v, type, f, q = .8, f2) => { if (t >= D || t < 0) return; const s = o.createBufferSource(), b = o.createBiquadFilter(); s.buffer = br; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; s.connect(b); return [s, b, t, d, v]; };
  const sec = (...a) => { const n = bruit(...a); if (n){ n[1].connect(env(n[2], n[4], n[3])); n[0].start(n[2], (n[2] * 7) % 1.5); n[0].stop(n[2] + n[3] + .1); } };
  const monte = (t, d, v) => { const n = bruit(t, d, v, 'bandpass', 300, 1.4, 6000); if (!n) return; const g = o.createGain(); g.gain.setValueAtTime(.0008, t); g.gain.exponentialRampToValueAtTime(v, t + d * .97); g.gain.linearRampToValueAtTime(0, t + d); n[1].connect(g); g.connect(out); n[0].start(t); n[0].stop(t + d); };
  const filtre = (t, f, d, v, type, coupe) => { if (t >= D) return; const s = o.createOscillator(), b = o.createBiquadFilter(); s.type = type; s.frequency.value = f; b.type = 'lowpass'; b.frequency.setValueAtTime(coupe, t); b.frequency.exponentialRampToValueAtTime(Math.max(120, coupe * .25), t + d); s.connect(b); b.connect(env(t, v, d, .008)); s.start(t); s.stop(t + d + .1); };
  const grosse = (t, v = 1) => { ton(t, 170, 46, .3, .95 * v); sec(t, .03, .35 * v, 'highpass', 2500); }, peau = (t, f, v) => { ton(t, f * 1.7, f, .34, .7 * v, 'sine', .05); sec(t, .06, .22 * v, 'bandpass', f * 6, 1); }, claque = (t, v = 1) => { sec(t, .16, .5 * v, 'bandpass', 1700, .9); sec(t + .012, .1, .3 * v, 'bandpass', 2600, 1); }, char = (t, v) => sec(t, .035, .16 * v, 'highpass', 8000);
  const choc = (t, v = 1) => { ton(t, 110, 32, 1.1, .95 * v, 'sine', .25); sec(t, .5, .4 * v, 'lowpass', 900); sec(t, .1, .25 * v, 'highpass', 3000); };
  /* où tombent les coupes, et où la vidéo respire */
  const C = []; let a = 0; for (const s of P.scenes){ C.push({a, b: a + +s.dur, s}); a += +s.dur; } const en = t => C.find(x => t < x.b - .001) || C.at(-1), fin = C.at(-1).a, genre = BANDES[P.bande] ? P.bande : 'tension', T = .5;
  C.forEach((x, i) => { choc(x.a, i && x.s.type !== 'chiffre' && x.s.fond === 'noir' ? .62 : 1); if (i){ const w = Math.min(.45, (x.a - C[i - 1].a) * .4); sec(x.a - w * .6, w * .6, .12, 'bandpass', 900, 1, 4200); } if (x.s.type === 'chiffre' || x.s.fond === 'jaune') monte(Math.max(0, x.a - 1), Math.min(1, x.a), .34); });
  const RE = 73.42, N = [0, 0, 3, 0, 1, 0, -2, 0], M1 = [12, 15, 13, 12, 7, 8, 7, 3], hz = n => RE * 2 ** (n / 12);
  for (let k = 0, t = 0; t < Math.min(D, fin + .01); k++, t = k * T / 2){ /* doubles pas : quatre par seconde */
    const x = en(t), i = C.indexOf(x), jaune = x.s.fond === 'jaune', q = k % 4, m = Math.floor(k / 8) % N.length, plein = i > 0;
    if (genre === 'grave'){ if (k % 8 === 0){ peau(t, 58, .8); peau(t + .24, 52, .45); } if (k % 16 === 0){ filtre(t, hz(N[m]), 3.9, .2, 'sawtooth', 420); filtre(t, hz(N[m] + 7), 3.9, .12, 'triangle', 700); } if (k % 8 === 4) filtre(t, hz(M1[m] + 12), 1.8, .16, 'triangle', 1800); continue; }
    if (jaune){ if (q === 0) filtre(t, hz(N[m]), .4, .25, 'sawtooth', 500); char(t, .6); continue; } /* respiration avant la revendication */
    if (genre === 'marche'){ if (k % 2 === 0) grosse(t, plein ? .85 : .5); if (plein){ if (q === 2) claque(t, .8); if (k % 8 > 4){ sec(t, .07, .22, 'bandpass', 2100, .8); sec(t + .125, .06, .16, 'bandpass', 2100, .8); } if (k % 8 === 7) peau(t, 95, .8); if (k % 16 === 0) [0, 7, 12, 15].forEach(n => filtre(t, hz(N[m] + n + 12), .8, .1, 'sawtooth', 1500)); } filtre(t, hz(N[m]), .2, .26, 'sawtooth', 620); continue; }
    if (k % 2 === 0) grosse(t, plein ? .95 : .45); char(t, k % 2 ? 1 : .5); if (plein){ char(t + T / 4, .45); if (q === 2) claque(t, .75); if (k % 8 === 7) peau(t, 82, .9); if (k % 16 === 13){ peau(t, 110, .7); peau(t + .125, 95, .7); } filtre(t, hz(M1[(k + m) % 8] + 12), .17, .075, 'square', 2400); }
    filtre(t, hz(N[m]), .2, .34, 'sawtooth', plein ? 900 : 450); filtre(t, hz(N[m] + 12), .12, .1, 'square', 1500);
  }
  choc(fin, 1.1); filtre(fin, hz(0), 2.2, .3, 'sawtooth', 700); const b = await o.startRendering(); let e = 0; const d0 = b.getChannelData(0); for (let i = 0; i < d0.length; i += 7) e += d0[i] * d0[i]; const g = .2 / Math.sqrt(e / (d0.length / 7) || 1);
  for (let ch = 0; ch < 2; ch++){ const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * g) * .92; } return b; /* niveau régulier, sommets arrondis : jamais de saturation */
}
