/* DÉTOURAGE : sépare une personne ou un monument de son fond, sur l'appareil. Même méthode que NorStudio photo. */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const SEG = {p:null};
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
function loadSeg(){
  return SEG.p ||= Promise.race([(async () => {
    const m = await import(MP + '/vision_bundle.mjs'), fs = await m.FilesetResolver.forVisionTasks(MP + '/wasm');
    return m.ImageSegmenter.createFromOptions(fs, {baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite'}, runningMode:'IMAGE', outputConfidenceMasks:true, outputCategoryMask:false});
  })(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 25000))]).catch(e => { console.info('Détourage des personnes indisponible ici', e?.message || e); return null; });
}
const boxBlur = (a, w, h, r) => {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < h; y++){ let s = 0, n = 0; for (let x = -r; x < w; x++){ if (x + r < w){ s += a[y * w + x + r]; n++; } if (x - r - 1 >= 0){ s -= a[y * w + x - r - 1]; n--; } if (x >= 0) t[y * w + x] = s / n; } }
  for (let x = 0; x < w; x++){ let s = 0, n = 0; for (let y = -r; y < h; y++){ if (y + r < h){ s += t[(y + r) * w + x]; n++; } if (y - r - 1 >= 0){ s -= t[(y - r - 1) * w + x]; n--; } if (y >= 0) o[y * w + x] = s / n; } }
  return o;
};
/* guided filter: the rough mask follows the real edges of the photo (hair, shoulders, roofs) */
function guided(I, p, w, h, r, eps){
  const mul = (a, b) => a.map((v, i) => v * b[i]), mI = boxBlur(I, w, h, r), mp = boxBlur(p, w, h, r), cIp = boxBlur(mul(I, p), w, h, r), cII = boxBlur(mul(I, I), w, h, r);
  const a = new Float32Array(I.length), b = new Float32Array(I.length);
  for (let i = 0; i < I.length; i++){ a[i] = (cIp[i] - mI[i] * mp[i]) / (cII[i] - mI[i] * mI[i] + eps); b[i] = mp[i] - a[i] * mI[i]; }
  const ma = boxBlur(a, w, h, r), mb = boxBlur(b, w, h, r); return I.map((v, i) => ma[i] * v + mb[i]);
}
async function personMask(src, w, h){
  const seg = await loadSeg(); if (!seg) return null;
  const run = (sx, sy, sw, sh) => {
    const c = mk(512, 512); c.getContext('2d').drawImage(src, sx, sy, sw, sh, 0, 0, 512, 512);
    const r = seg.segment(c), m = r.confidenceMasks[r.confidenceMasks.length - 1], d = Float32Array.from(m.getAsFloat32Array()), o = {d, w:m.width, h:m.height}; r.close?.(); return o;
  };
  const at = (m, x, y) => { const fx = clamp(x * m.w - .5, 0, m.w - 1), fy = clamp(y * m.h - .5, 0, m.h - 1), x0 = fx | 0, y0 = fy | 0, x1 = Math.min(m.w - 1, x0 + 1), y1 = Math.min(m.h - 1, y0 + 1), u = fx - x0, v = fy - y0; return (m.d[y0 * m.w + x0] * (1 - u) + m.d[y0 * m.w + x1] * u) * (1 - v) + (m.d[y1 * m.w + x0] * (1 - u) + m.d[y1 * m.w + x1] * u) * v; };
  let m = run(0, 0, src.width, src.height), X = [0, 0, 1, 1];
  /* second look, closer, around the people found */
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.d[y * m.w + x] > .5){ x0 = Math.min(x0, x / m.w); x1 = Math.max(x1, (x + 1) / m.w); y0 = Math.min(y0, y / m.h); y1 = Math.max(y1, (y + 1) / m.h); }
  if (x1 <= x0) return null;
  const px = (x1 - x0) * .12, py = (y1 - y0) * .12; x0 = Math.max(0, x0 - px); x1 = Math.min(1, x1 + px); y0 = Math.max(0, y0 - py); y1 = Math.min(1, y1 + py);
  if ((x1 - x0) * (y1 - y0) < .75){ X = [x0, y0, x1, y1]; m = run(x0 * src.width, y0 * src.height, (x1 - x0) * src.width, (y1 - y0) * src.height); }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const u = ((x + .5) / w - X[0]) / (X[2] - X[0]), v = ((y + .5) / h - X[1]) / (X[3] - X[1]); if (u >= 0 && u <= 1 && v >= 0 && v <= 1) out[y * w + x] = at(m, u, v); }
  return out;
}
/* sky or plain backdrop: spreads from the top and the upper sides over neighbouring pixels of nearly the same colour */
function plainMask(d, w, h){
  const N = w * h, bg = new Uint8Array(N), q = new Int32Array(N); let a = 0, b = 0;
  const seeds = []; for (let x = 0; x < w; x++) seeds.push(x); for (let y = 0; y < h * .45; y++) seeds.push(y * w, y * w + w - 1);
  const ch = [0, 1, 2].map(k => seeds.map(i => d[i * 4 + k]).sort((x, y) => x - y)[seeds.length >> 1]);
  const dist = (i, r, g, l) => Math.abs(d[i * 4] - r) + Math.abs(d[i * 4 + 1] - g) + Math.abs(d[i * 4 + 2] - l);
  for (const i of seeds) if (!bg[i] && dist(i, ...ch) < 110){ bg[i] = 1; q[b++] = i; }
  let topOk = 0; for (let x = 0; x < w; x++) topOk += bg[x]; if (topOk < w * .55) return null;
  while (a < b){
    const i = q[a++], x = i % w, r = d[i * 4], g = d[i * 4 + 1], l = d[i * 4 + 2];
    for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && !bg[j] && dist(j, r, g, l) < 20 && dist(j, ...ch) < 170){ bg[j] = 1; q[b++] = j; }
  }
  const part = b / N; if (part < .12 || part > .9) return null;
  /* openings (arches, between two pillars): areas whose colours are common in the backdrop and rare next to it */
  const bin = i => (d[i * 4] >> 4) << 8 | (d[i * 4 + 1] >> 4) << 4 | d[i * 4 + 2] >> 4, inB = new Float32Array(4096), outB = new Float32Array(4096);
  for (let i = 0; i < N; i++) (bg[i] ? inB : outB)[bin(i)]++;
  const near = (A, k) => { let t = 0; const R = k >> 8, G = k >> 4 & 15, L = k & 15; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let z = -1; z < 2; z++){ const x = R + u, y = G + v, q = L + z; if (x >= 0 && x < 16 && y >= 0 && y < 16 && q >= 0 && q < 16) t += A[x << 8 | y << 4 | q]; } return t; };
  const like = new Uint8Array(4096); for (let k = 0; k < 4096; k++) if (outB[k]){ const n = near(inB, k), o = near(outB, k); if (n > b * .004 && n > o * 1.1) like[k] = 1; }
  const seen = new Uint8Array(N);
  for (let s0 = 0; s0 < N; s0++) if (!bg[s0] && !seen[s0] && like[bin(s0)]){
    let u = 0, z = 0; q[z++] = s0; seen[s0] = 1;
    while (u < z){ const i = q[u++], x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && !bg[j] && !seen[j] && like[bin(j)]){ seen[j] = 1; q[z++] = j; } }
    if (z > N * .0004) for (let k = 0; k < z; k++) bg[q[k]] = 1;
  }
  return Float32Array.from(bg, v => 1 - v);
}
async function makeCut(img, mode){
  const iw = img.naturalWidth, ih = img.naturalHeight, k = Math.min(1, 1800 / Math.max(iw, ih)), full = mk(iw * k, ih * k), fx = full.getContext('2d', {willReadFrequently:true});
  fx.drawImage(img, 0, 0, full.width, full.height);
  const s = Math.min(1, 720 / Math.max(iw, ih)), sm = mk(iw * s, ih * s), w = sm.width, h = sm.height, sx = sm.getContext('2d', {willReadFrequently:true});
  sx.drawImage(img, 0, 0, w, h); const d = sx.getImageData(0, 0, w, h).data, N = w * h;
  let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 30) clear++;
  let mask = null, kind = '';
  if (clear > N * .04){ kind = 'png'; mask = new Float32Array(N); for (let i = 0; i < N; i++) mask[i] = d[i * 4 + 3] / 255; }
  const I = new Float32Array(N); for (let i = 0; i < N; i++) I[i] = (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 255;
  const share = m => m.reduce((a, v) => a + (v > .5), 0) / N;
  if (!mask && mode !== 'fond'){ const m = await personMask(full, w, h).catch(() => null); if (m){ const c = share(m); if (c > (mode === 'perso' ? .01 : .06) && c < .92){ kind = 'perso'; mask = guided(I, m, w, h, 5, .0008); } } }
  if (!mask && mode !== 'perso'){ const m = plainMask(d, w, h); if (m){ kind = 'fond'; mask = guided(I, m, w, h, 3, .0004); } }
  if (!mask) return null;
  const mc = mk(w, h), mx = mc.getContext('2d'), md = mx.createImageData(w, h); let x0 = w, y0 = h, x1 = 0, y1 = 0; const cols = new Int32Array(w), rows = new Int32Array(h);
  for (let i = 0; i < N; i++){ let a = clamp((mask[i] - .25) / .5, 0, 1); a = a * a * (3 - 2 * a); md.data[i * 4 + 3] = a * 255; if (a > .5){ cols[i % w]++; rows[i / w | 0]++; } }
  /* frame of the subject: stray specks do not count */
  for (let x = 0; x < w; x++) if (cols[x] > h * .02){ x0 = Math.min(x0, x); x1 = x; } for (let y = 0; y < h; y++) if (rows[y] > w * .008){ y0 = Math.min(y0, y); y1 = y; }
  if (x1 - x0 < w * .06 || y1 - y0 < h * .06) return null;
  mx.putImageData(md, 0, 0);
  return {mask:mc, kind, box:{x:x0 / w, y:y0 / h, w:(x1 - x0 + 1) / w, h:(y1 - y0 + 1) / h}};
}
