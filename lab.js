// ═════════════════════════ 오비탈과 혼성 오비탈 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 1; camera.upperRadiusLimit = 170;
let WT = 0;   // 멈춰 있어도 흐르는 시계

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const fx = (x, d = 2) => x.toFixed(d).replace("-", "−");
let TRASH = [];
const keep = (x) => { TRASH.push(x); return x; };
function sweep() { TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function metal(hex, e = 0.1) { const m = keep(new B.StandardMaterial("mt", scene)); m.diffuseColor = C3.FromHexString(hex); m.emissiveColor = C3.FromHexString(hex).scale(e); m.specularColor = new C3(0.85, 0.85, 0.85); m.specularPower = 48; m._base = C3.FromHexString(hex); m._e = e; return m; }
function ball(d, pos, mat, info, seg = 20) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
// 화면이 좁으면(가로/세로 비가 ref 보다 작으면) 카메라를 뒤로 물려 옆으로 긴 배치가 잘리지 않게
function fitR(r, ref = 1.5) { const a = engine.getRenderWidth() / Math.max(1, engine.getRenderHeight()); return r * Math.max(1, ref / a); }
// 860~1100 px 폭에서는 위쪽 설명(cap)이 넓어져 계기판(meter)과 겹친다: 계기판을 아래로
{ const st = document.createElement("style"); st.textContent = "@media (min-width: 861px) and (max-width: 1100px) { #meter { top: auto; bottom: 140px; } }"; document.head.appendChild(st); }
function setGlow() { if (glow) { glow.intensity = 0.55; } }
const wire = (path, r, mat, info) => tube(path, () => r, mat, info, 10);
function orient(m, dir) { m.rotationQuaternion = upTo(dir, new B.Quaternion()); return m; }   // 메시의 위(+y)를 dir 쪽으로
function texPlane(w, h, pw, ph, pos, info) {   // 글씨·눈금을 그리는 판(DynamicTexture)
  const dt = keep(new B.DynamicTexture("dt", { width: pw, height: ph }, scene, true)); dt.hasAlpha = true;
  const mat = keep(new B.StandardMaterial("dtm", scene)); mat.diffuseTexture = dt; mat.useAlphaFromDiffuseTexture = true; mat.emissiveColor = C3.White(); mat.disableLighting = true; mat.backFaceCulling = false;
  const m = B.MeshBuilder.CreatePlane("tp", { width: w, height: h }, scene); m.material = mat; m.position.copyFrom(pos);
  if (info) m.metadata = { info }; else m.isPickable = false; if (glow) glow.addExcludedMesh(m);
  m.g = dt.getContext(); m.dt = dt; m.W = pw; m.H = ph; return m;
}
// 점 구름: 더해지며 빛나는 둥근 점
B.Effect.ShadersStore.ptsVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color;
uniform mat4 worldViewProjection; uniform float ps, size, alpha;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = clamp(size * ps / gl_Position.w, 1.5, 40.0); vC = vec4(color.rgb, color.a * alpha); }`;
B.Effect.ShadersStore.ptsFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
function pts(pos, col, size, alpha = 1, upd = false) {
  const n = pos.length / 3, m = new B.Mesh("pts", scene), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  m.setVerticesData(B.VertexBuffer.PositionKind, pos, upd); m.setVerticesData(B.VertexBuffer.ColorKind, col, upd, 4); m.setIndices(idx);
  const mat = new B.ShaderMaterial("ptsM", scene, "pts", { attributes: ["position", "color"], uniforms: ["worldViewProjection", "ps", "size", "alpha"], needAlphaBlending: true });
  mat.pointsCloud = true; mat.alphaMode = B.Engine.ALPHA_ADD; mat.backFaceCulling = false; mat.disableDepthWrite = true;
  mat.setFloat("size", size); mat.setFloat("alpha", alpha); mat.setFloat("ps", 500);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
  if (glow) glow.addExcludedMesh(m);
  m.P = pos; m.C = col; m.N = n; m.mat2 = mat;
  m.setN = (k) => { k = Math.max(1, Math.min(n, k | 0)); if (k === m.k) return; m.k = k; m.subMeshes = []; new B.SubMesh(0, 0, k, 0, k, m); };   // 점 그리기는 verticesCount 만큼(drawArrays)
  m.upd = (c) => { m.updateVerticesData(B.VertexBuffer.PositionKind, m.P); if (c !== false) m.updateVerticesData(B.VertexBuffer.ColorKind, m.C); };
  return m;
}
function stars() {   // 먼 별빛 배경
  const N = 2200, P = new Float32Array(N * 3), C = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), c = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); C.set([c[0], c[1], c[2], 0.3 + 0.6 * hsh(i, 4) ** 3], i * 4);
  }
  return pts(P, C, 1.3, 0.8);
}

// ═════════════════════════ 오비탈 계산(수소 닮은 원자의 파동 함수) ═════════════════════════
// 길이 단위는 보어 반지름 a₀(0.529 Å). 화학 좌표 (x, y, z) 는 화면에서 (x 오른쪽, z 위, y 안쪽) 이다.
const C = { pos: "#ff9a3c", neg: "#3d8bff", nuc: "#ff5a5a", e: "#7fe7ff", ax: "#8fa3bf", lp: "#c77dff", H: "#e9eef7", Cc: "#4a5466",
  sh: ["#ff8a8a", "#7cc4ff", "#7be3a4", "#ffc94a"] };   // 껍질 K, L, M, N
const A0 = 0.529;   // Å
const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800];
function lag(k, a, x) { if (k === 0) return 1; let L0 = 1, L1 = 1 + a - x; for (let i = 1; i < k; i++) { const L2 = ((2 * i + 1 + a - x) * L1 - (i + a) * L0) / (i + 1); L0 = L1; L1 = L2; } return L1; }
const RN = {};
function Rnl(n, l) {   // 지름 방향 함수 R(r) (Z = 1, 규격화)
  const key = n * 10 + l; if (RN[key]) return RN[key];
  const N = Math.sqrt(Math.pow(2 / n, 3) * FACT[n - l - 1] / (2 * n * FACT[n + l])), k = n - l - 1, a = 2 * l + 1;
  const f = (r) => { const p = (2 * r) / n; return N * Math.exp(-p / 2) * Math.pow(p, l) * lag(k, a, p); };
  const M = 16384, RM = 64, dr = RM / M, T = new Float32Array(M + 2); for (let i = 0; i <= M + 1; i++) T[i] = f(i * dr);
  return (RN[key] = (r) => { const u = r / dr; if (u >= M) return 0; const i = u | 0, t = u - i; return T[i] + (T[i + 1] - T[i]) * t; });
}
const YC = { s: 0.2820948, p: 0.4886025, d1: 1.0925484, d0: 0.3153916, d2: 0.5462742 };
function Ylm(k, x, y, z, r) {   // 실수 구면 조화 함수
  if (k === "s") return YC.s; if (r < 1e-9) return 0; const ir = 1 / r, ir2 = ir * ir;
  switch (k) {
    case "x": return YC.p * x * ir; case "y": return YC.p * y * ir; case "z": return YC.p * z * ir;
    case "z2": return YC.d0 * (3 * z * z - r * r) * ir2; case "xz": return YC.d1 * x * z * ir2; case "yz": return YC.d1 * y * z * ir2;
    case "xy": return YC.d1 * x * y * ir2; case "x2y2": return YC.d2 * (x * x - y * y) * ir2;
  }
  return 0;
}
const YMAX2 = { s: YC.s ** 2, x: YC.p ** 2, y: YC.p ** 2, z: YC.p ** 2, z2: (2 * YC.d0) ** 2, xz: (YC.d1 / 2) ** 2, yz: (YC.d1 / 2) ** 2, xy: (YC.d1 / 2) ** 2, x2y2: YC.d2 ** 2 };
const LK = { s: 0, x: 1, y: 1, z: 1, z2: 2, xz: 2, yz: 2, xy: 2, x2y2: 2 };
const SUBN = ["s", "p", "d", "f"];
const KTEX = { s: "", x: "_x", y: "_y", z: "_z", z2: "_{z^2}", xz: "_{xz}", yz: "_{yz}", xy: "_{xy}", x2y2: "_{x^2-y^2}" };
const oname = (n, k) => `${n}${SUBN[LK[k]]}${KTEX[k]}`;   // KaTeX 이름 (예: 3d_{xy})
const otxt = (n, k) => `${n}${SUBN[LK[k]]}` + ({ s: "", x: "x", y: "y", z: "z", z2: "z²", xz: "xz", yz: "yz", xy: "xy", x2y2: "x²−y²" })[k];
// 항 하나: { n, k, Z, c, at:[x,y,z] } 또는 방향 p 오비탈 { k:"pd", d:[dx,dy,dz] }. s2: 바깥쪽이 (+)가 되게 부호를 뒤집은 2s
function termFn(T) {
  const Z = T.Z || 1, z15 = Math.pow(Z, 1.5) * (T.c ?? 1), at = T.at || [0, 0, 0], ax = at[0], ay = at[1], az = at[2];
  if (T.k === "pd") { const R = Rnl(T.n || 2, 1), d = T.d; return (x, y, z) => { x -= ax; y -= ay; z -= az; const r = Math.sqrt(x * x + y * y + z * z); return r < 1e-9 ? 0 : (z15 * R(Z * r) * YC.p * (x * d[0] + y * d[1] + z * d[2])) / r; }; }
  const R = Rnl(T.n, T.sto ? 1 : LK[T.k]), sg = T.neg ? -1 : 1, k = T.k;   // sto: 슬레이터형 2s (r·e^(−Zr/2), 지름 마디 없음) — 지름 함수가 2p 와 같다
  return (x, y, z) => { x -= ax; y -= ay; z -= az; const r = Math.sqrt(x * x + y * y + z * z); return sg * z15 * R(Z * r) * Ylm(k, x, y, z, r); };
}
function fieldFn(terms) { const fs = terms.map(termFn), m = fs.length; return (x, y, z) => { let s = 0; for (let i = 0; i < m; i++) s += fs[i](x, y, z); return s; }; }
// 혼성 오비탈 = √(s 몫)·2s + √(p 몫)·2p(방향 d)
// 2s 는 슬레이터형(유효 핵전하 Z 와 짝을 이루는 모형): 교과서의 눈물방울 모양 로브가 나온다
const hyb = (fs, d, Z = 1, at = [0, 0, 0], c = 1) => [{ n: 2, k: "s", sto: true, Z, at, c: c * Math.sqrt(fs) }, { k: "pd", d, Z, at, c: c * Math.sqrt(1 - fs) }];
// 오비탈의 크기: 지름 방향 확률이 99.8%가 되는 거리
const EXT = {};
function extOf(n, l) { const key = n * 10 + l; if (EXT[key]) return EXT[key]; const R = Rnl(n, l); let s = 0; const dr = 0.02, f = []; for (let r = 0; r < 90; r += dr) { s += r * r * R(r) ** 2 * dr; f.push(s); } let i = 0; while (f[i] < 0.998 * s) i++; return (EXT[key] = i * dr); }
function radCDF(n, l) {   // 지름 방향 누적 분포(뽑기용)
  const key = "c" + (n * 10 + l); if (EXT[key]) return EXT[key];
  const R = Rnl(n, l), rm = extOf(n, l) * 1.25, M = 3000, dr = rm / M, F = new Float64Array(M + 1); let s = 0;
  for (let i = 1; i <= M; i++) { const r = i * dr; s += r * r * R(r) ** 2 * dr; F[i] = s; } for (let i = 0; i <= M; i++) F[i] /= s;
  return (EXT[key] = { F, dr, M });
}
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const SMP = {};
function sampleOrb(n, k, cnt, sd = 1) {   // |ψ|² 를 따르는 점(정확한 뽑기): 화학 좌표와 부호
  const key = `${n}${k}|${cnt}|${sd}`; if (SMP[key]) return SMP[key];
  const l = LK[k], cd = radCDF(n, l), R = Rnl(n, l), rnd2 = mulberry(9001 + sd * 7919 + n * 131 + l * 17 + k.length * 5), P = new Float32Array(cnt * 3), S = new Int8Array(cnt), ym = YMAX2[k] * 1.02;
  for (let i = 0; i < cnt; i++) {
    const u = rnd2(); let lo = 0, hi = cd.M; while (hi - lo > 1) { const md = (lo + hi) >> 1; if (cd.F[md] < u) lo = md; else hi = md; }
    const r = (lo + (u - cd.F[lo]) / Math.max(1e-12, cd.F[hi] - cd.F[lo])) * cd.dr;
    let x, y, z, Y; do { z = 2 * rnd2() - 1; const a = 2 * Math.PI * rnd2(), q = Math.sqrt(1 - z * z); x = q * Math.cos(a); y = q * Math.sin(a); Y = Ylm(k, x, y, z, 1); } while (rnd2() * ym > Y * Y);
    P[i * 3] = x * r; P[i * 3 + 1] = y * r; P[i * 3 + 2] = z * r; S[i] = R(r) * Y >= 0 ? 1 : -1;
  }
  return (SMP[key] = { P, S });
}
// ───────── 등위면(마칭 사면체): 확률 90%를 감싸는 면 ─────────
const TET = [[0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6], [0, 5, 1, 6]];
const CO = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
function grid(fn, ext, N) {
  const F = new Float32Array(N * N * N), h = (2 * ext) / (N - 1); let g = 0;
  for (let k = 0; k < N; k++) { const z = -ext + k * h; for (let j = 0; j < N; j++) { const y = -ext + j * h; for (let i = 0; i < N; i++) F[g++] = fn(-ext + i * h, y, z); } }
  return { F, N, ext, h };
}
function levelOf(G, frac) {   // |ψ| 가 큰 곳부터 확률을 모아 frac 이 되는 |ψ| (히스토그램)
  const F = G.F, NB = 4096, h = new Float64Array(NB); let mx = 0, tot = 0; for (let i = 0; i < F.length; i++) { const a = Math.abs(F[i]); if (a > mx) mx = a; }
  for (let i = 0; i < F.length; i++) { const a = Math.abs(F[i]), b = Math.min(NB - 1, (Math.sqrt(a / mx) * NB) | 0); h[b] += a * a; tot += a * a; }
  let s = 0; for (let b = NB - 1; b >= 0; b--) { s += h[b]; if (s >= frac * tot) return mx * (b / NB) ** 2; } return 0;
}
function march(G, lvl, sgn, cut) {   // sgn·ψ > lvl 인 영역의 겉면
  const { F, N, ext, h } = G, NN = N * N * N, N2 = N * N, P = [], Nr = [], I = [], vm = new Map();
  const gr = (g, o) => { const i = g % N, j = ((g / N) | 0) % N, k = (g / N2) | 0;
    const fx = (F[g + (i < N - 1 ? 1 : 0)] - F[g - (i > 0 ? 1 : 0)]), fy = (F[g + (j < N - 1 ? N : 0)] - F[g - (j > 0 ? N : 0)]), fz = (F[g + (k < N - 1 ? N2 : 0)] - F[g - (k > 0 ? N2 : 0)]);
    o[0] = -sgn * fx; o[1] = -sgn * fy; o[2] = -sgn * fz; };
  const ga = [0, 0, 0], gb = [0, 0, 0];
  const vert = (a, b, va, vb) => {
    const key = a < b ? a * NN + b : b * NN + a; let v = vm.get(key); if (v !== undefined) return v;
    const t = va / (va - vb), ia = a % N, ja = ((a / N) | 0) % N, ka = (a / N2) | 0, ib = b % N, jb = ((b / N) | 0) % N, kb = (b / N2) | 0;
    const x = -ext + h * (ia + (ib - ia) * t), y = -ext + h * (ja + (jb - ja) * t), z = -ext + h * (ka + (kb - ka) * t);
    gr(a, ga); gr(b, gb); let nx = ga[0] + (gb[0] - ga[0]) * t, ny = ga[1] + (gb[1] - ga[1]) * t, nz = ga[2] + (gb[2] - ga[2]) * t; const L = Math.hypot(nx, ny, nz) || 1;
    P.push(x, z, y); Nr.push(nx / L, nz / L, ny / L); v = P.length / 3 - 1; vm.set(key, v); return v;
  };
  const tri = (a, b, c) => {
    const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, wx = P[c * 3] - ax, wy = P[c * 3 + 1] - ay, wz = P[c * 3 + 2] - az;
    const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx;
    if (cut) { const mx = (ax + P[b * 3] + P[c * 3]) / 3, my = (az + P[b * 3 + 2] + P[c * 3 + 2]) / 3; if (cut(mx, my)) return; }   // 화학 x, y
    const sx = Nr[a * 3] + Nr[b * 3] + Nr[c * 3], sy = Nr[a * 3 + 1] + Nr[b * 3 + 1] + Nr[c * 3 + 1], sz = Nr[a * 3 + 2] + Nr[b * 3 + 2] + Nr[c * 3 + 2];
    if (cx * sx + cy * sy + cz * sz > 0) I.push(a, c, b); else I.push(a, b, c);
  };
  const gi = new Int32Array(8), vv = new Float32Array(8);
  for (let k = 0; k < N - 1; k++) for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    let nin = 0;
    for (let c = 0; c < 8; c++) { const g = (k + CO[c][2]) * N2 + (j + CO[c][1]) * N + i + CO[c][0]; gi[c] = g; vv[c] = sgn * F[g] - lvl; if (vv[c] > 0) nin++; }
    if (nin === 0 || nin === 8) continue;
    for (const t of TET) {
      const ins = [], out = []; for (const c of t) (vv[c] > 0 ? ins : out).push(c);
      if (ins.length === 0 || ins.length === 4) continue;
      const V = (p, q) => vert(gi[p], gi[q], vv[p], vv[q]);
      if (ins.length === 1) tri(V(ins[0], out[0]), V(ins[0], out[1]), V(ins[0], out[2]));
      else if (ins.length === 3) tri(V(out[0], ins[0]), V(out[0], ins[1]), V(out[0], ins[2]));
      else { const a = V(ins[0], out[0]), b = V(ins[0], out[1]), c2 = V(ins[1], out[1]), d = V(ins[1], out[0]); tri(a, b, c2); tri(a, c2, d); }
    }
  }
  return { p: new Float32Array(P), n: new Float32Array(Nr), i: new Uint32Array(I) };
}
function gridSample(G, cnt, sd = 1) {   // 격자의 |ψ|² 를 따라 점 뽑기
  const { F, N, ext, h } = G, M = F.length, cum = new Float64Array(M); let s = 0; for (let i = 0; i < M; i++) { s += F[i] * F[i]; cum[i] = s; }
  const r = mulberry(4242 + sd), P = new Float32Array(cnt * 3), S = new Int8Array(cnt);
  for (let q = 0; q < cnt; q++) { const u = r() * s; let lo = 0, hi = M - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (cum[md] < u) lo = md + 1; else hi = md; }
    const i = lo % N, j = ((lo / N) | 0) % N, k = (lo / (N * N)) | 0; P[q * 3] = -ext + (i + r() - 0.5) * h; P[q * 3 + 1] = -ext + (j + r() - 0.5) * h; P[q * 3 + 2] = -ext + (k + r() - 0.5) * h; S[q] = F[lo] >= 0 ? 1 : -1; }
  return { P, S };
}
const ISO = {};
// key 로 기억: { pos, neg, lvl, smp }. o = { terms | n,k , ext, N, frac, lvl, cut, cutName, samples }
function isoGet(key, o) {
  if (ISO[key]) return ISO[key];
  const terms = o.terms || [{ n: o.n, k: o.k }], ext = o.ext || extOf(o.n, LK[o.k]) * 0.8, N = o.N || 56;
  const G = grid(fieldFn(terms), ext, N), lvl = o.lvl ?? levelOf(G, o.frac ?? 0.9);
  const r = { lvl, ext, pos: march(G, lvl, 1, o.cut), neg: march(G, lvl, -1, o.cut) };
  if (o.samples) r.smp = gridSample(G, o.samples, o.sd || 1);
  return (ISO[key] = r);
}
// 미리 계산할 일감(한 프레임에 하나씩)
const JOBS = [];
scene.onBeforeRenderObservable.add(() => { const t0 = performance.now(); while (JOBS.length && performance.now() - t0 < 25) { const [k, o] = JOBS.shift(); isoGet(k, o); } });
const prefetch = (k, o) => { if (!ISO[k]) JOBS.push([k, o]); };
const CUTS = { wedge: (x, y) => x > 0 && y < 0, half: (x, y) => y < 0 };
// ───────── 그리기 ─────────
function lobeMat(hex, alpha = 0.78, two = false) {
  const m = keep(new B.StandardMaterial("lb", scene)), c = C3.FromHexString(hex);
  m.diffuseColor = c; m.emissiveColor = c.scale(0.16); m.specularColor = new C3(0.6, 0.6, 0.6); m.specularPower = 60; m.alpha = alpha;
  m.backFaceCulling = !two; m.twoSidedLighting = two;
  const ef = new B.FresnelParameters(); ef.bias = 0.05; ef.power = 2.4; ef.leftColor = c.scale(0.9).add(new C3(0.25, 0.25, 0.25)); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  return m;
}
const lmat = (hex, alpha, two) => lobeMat(hex, alpha, two);
function geoMesh(geo, mat, info, parent) {
  const m = new B.Mesh("iso", scene); if (geo.i.length) { const vd = new B.VertexData(); vd.positions = geo.p; vd.indices = geo.i; vd.normals = geo.n; vd.applyToMesh(m); }
  m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; if (parent) m.parent = parent; noGlow(m); return m;
}
// 오비탈 하나(두 위상)를 node 아래에 그린다
function orbNode(key, o, sc = 1, pos = v3(0, 0, 0), opt = {}) {
  const R = isoGet(key, o), node = new B.TransformNode("on", scene); node.position.copyFrom(pos); node.scaling.setAll(sc);
  const two = !!o.cut, a = opt.alpha ?? (two ? 1 : 0.8);
  node.pm = geoMesh(R.pos, lmat(opt.pc || C.pos, a, two), opt.info, node); node.nm = geoMesh(R.neg, lmat(opt.nc || C.neg, a, two), opt.info, node);
  node.R = R; node.vis = (v) => { node.pm.setEnabled(v); node.nm.setEnabled(v); };
  node.fade = (k) => { node.pm.visibility = k; node.nm.visibility = k; node.vis(k > 0.01); };
  return node;
}
// 점 구름(위상 색): s = { P, S } 화학 좌표 → 화면
function cloudMesh(s, sc, pos, size = 0.1, alpha = 0.55, pc = C.pos, nc = C.neg) {
  const n = s.S.length, P = new Float32Array(n * 3), Cc = new Float32Array(n * 4), a = rgbOf(pc), b = rgbOf(nc);
  for (let i = 0; i < n; i++) { P[i * 3] = pos.x + s.P[i * 3] * sc; P[i * 3 + 1] = pos.y + s.P[i * 3 + 2] * sc; P[i * 3 + 2] = pos.z + s.P[i * 3 + 1] * sc; const c = s.S[i] > 0 ? a : b; Cc.set([c[0], c[1], c[2], 1], i * 4); }
  return pts(P, Cc, size, alpha);
}
function axes3(at, L, tags = true, r = 0.035) {   // 화학 x, y, z 축
  const m = emat(C.ax, 0.8), out = [];
  [[v3(L, 0, 0), "x"], [v3(0, 0, L), "y"], [v3(0, L, 0), "z"]].forEach(([d, n]) => { out.push(wire([at.subtract(d), at.add(d)], r, m)); if (tags) out.push(tag(n, at.add(d.scale(1.08)), "dim ax")); });
  return out;
}
const nucleus = (pos, d = 0.35, info) => ball(d, pos, emat(C.nuc), info || INFO.nucleus);
// 지름 방향 분포 P(r) = r² R²
const Prad = (n, l) => { const R = Rnl(n, l); return (r) => r * r * R(r) ** 2; };
function nodesOf(n, l) { const R = Rnl(n, l), out = []; let prev = R(0.01); for (let r = 0.02; r < extOf(n, l); r += 0.01) { const v = R(r); if (v * prev < 0) out.push(r); prev = v; } return out; }

// ═════════════════════════ ① 보어 모형에서 오비탈로 ═════════════════════════
const N1 = {}, SC1 = 2.2, NPT1 = 30000;
const ST_1 = [
  { n: "보어 모형: 정해진 궤도", t0: 0, d: H`1913년 보어는 수소 원자의 전자가 원자핵 둘레의 <b>정해진 원 궤도</b>를 돈다고 보았다. 가장 안쪽 궤도의 반지름은 $a_0 = 0.53$ Å(보어 반지름)이다. 이 모형은 수소의 선 스펙트럼을 설명했지만, 전자가 여러 개인 원자는 설명하지 못했다.` },
  { n: "전자의 위치를 찍어 보면", t0: 8, d: H`전자의 위치를 여러 번 잰다고 해 보자. 잴 때마다 전자는 <b>다른 곳</b>에서 발견된다. 원 궤도 위에 있지도 않다. 한 번 잰 위치를 점 하나로 찍는다.` },
  { n: "확률 구름", t0: 18, d: H`점을 수만 개 찍으면 구름처럼 보인다. 점이 빽빽한 곳은 전자를 발견할 <b>확률이 큰 곳</b>이다. 전자가 어디에 있을지는 확률로만 말할 수 있다 — 이 확률 분포가 <b>오비탈</b>이다.` },
  { n: "90% 경계면", t0: 26, d: H`구름에는 뚜렷한 끝이 없다. 그래서 전자를 발견할 확률이 <b>90%</b>가 되는 곳까지 면을 그려 오비탈의 모양을 나타낸다. 1s 오비탈의 경계면은 반지름 약 $2.6\,a_0$ 의 공이다.` },
  { n: "가장 찾기 쉬운 거리", t0: 34, d: H`점 하나하나는 원자핵 가까이에 가장 빽빽하다. 그러나 반지름이 $r$ 인 얇은 껍질 전체로 세면, 껍질의 넓이 $4\pi r^2$ 때문에 <b>$r = a_0$ 에서 가장 많다</b>. 보어 궤도의 반지름이 바로 전자를 가장 찾기 쉬운 거리였다.` }];
const CAM_1 = [[v3(0, 0, 0), 20, -Math.PI / 2 - 0.25, 1.15], [v3(0, 0, 0), 22, -Math.PI / 2 - 0.35, 1.2], [v3(0, 0, 0), 26, -Math.PI / 2 - 0.5, 1.15], [v3(0, 0, 0), 25, -Math.PI / 2 - 0.3, 1.2], [v3(0, 0, 0), 22, -Math.PI / 2 - 0.2, 1.3]];
const nShown = (t) => (t < 8 ? 0 : t < 18 ? Math.max(1, Math.round(0.75 * (t - 8) ** 2.6)) : t < 24 ? Math.round(300 * Math.pow(100, (t - 18) / 6)) : NPT1);
const ringTilt = (a, r) => v3(r * Math.cos(a), r * Math.sin(a) * 0.32, r * Math.sin(a) * 0.95);
function buildCloud() {
  sweep(); setGlow(); for (const k in N1) delete N1[k];
  nucleus(v3(0, 0, 0), 0.4);
  // 정확한 1s 뽑기: r 은 감마 분포, 방향은 고르게
  const rg = mulberry(77), P = new Float32Array(NPT1 * 3), Cc = new Float32Array(NPT1 * 4); N1.r = new Float32Array(NPT1);
  for (let i = 0; i < NPT1; i++) { const r = -0.5 * Math.log(rg() * rg() * rg() + 1e-12), z = 2 * rg() - 1, a = 2 * Math.PI * rg(), q = Math.sqrt(1 - z * z); N1.r[i] = r;
    P.set([q * Math.cos(a) * r * SC1, z * r * SC1, q * Math.sin(a) * r * SC1], i * 3); Cc.set([0.5, 0.9, 1, 1], i * 4); }
  N1.cl = pts(P, Cc, 0.12, 0.6, true); N1.cl.setN(1); N1.cl.setEnabled(false); N1.hl = -1;
  // 보어 궤도와 전자
  const path = []; for (let i = 0; i <= 120; i++) path.push(ringTilt((i / 120) * 2 * Math.PI, SC1));
  N1.ring = wire(path, 0.05, emat("#ffb347"), INFO.bohr);
  N1.e = ball(0.42, v3(SC1, 0, 0), emat(C.e), INFO.electron);
  N1.b90 = orbNode("1s", { n: 1, k: "s" }, SC1, v3(0, 0, 0), { pc: "#7fe7ff", alpha: 0.28, info: INFO.b90 });
  N1.sh = ball(2 * SC1, v3(0, 0, 0), lobeMat("#ffd24a", 0.18), INFO.shell, 48); noGlow(N1.sh);
  tag("원자핵", v3(0, -0.9, 0), "dim");
  tag(H`보어 궤도 $r = a_0$`, win(0, 8, () => ringTilt(0.6, SC1).add(v3(0, 1.1, 0))), "hot");
  tag("잴 때마다 다른 곳", win(9, 18, () => N1.e.position.add(v3(0, 0.9, 0))), "hot");
  tag("90% 경계면", win(27, 34, () => v3(0, 2.7 * SC1, 0)), "hot");
  tag(H`$r = a_0$ 인 껍질에 점이 가장 많다`, win(35, 44, () => v3(0, SC1 + 0.8, 0)), "hot");
  tag(H`핵 가까이가 가장 빽빽하다`, win(38.5, 44, () => v3(-3.8, -2.6, 0)), "dim");
}
function updCloud(t, dt) {
  WT += dt;
  const n = Math.min(NPT1, nShown(t)), st = stageIdx(t);
  N1.cl.setEnabled(n > 0); N1.cl.setN(n); N1.n = n;
  N1.cl.mat2.setFloat("size", n < 400 ? 0.22 : n < 3000 ? 0.16 : 0.12); N1.cl.mat2.setFloat("alpha", n < 400 ? 0.9 : n < 3000 ? 0.7 : 0.55);
  const hl = st === 4 ? 1 : 0; if (hl !== N1.hl) { N1.hl = hl; const Cc = N1.cl.C; for (let i = 0; i < NPT1; i++) { const r = N1.r[i], on = hl && Math.abs(r - 1) < 0.1; Cc.set(on ? [1, 0.85, 0.3, 1] : hl ? [0.3, 0.55, 0.75, 1] : [0.5, 0.9, 1, 1], i * 4); } N1.cl.upd(); }
  // 전자: 궤도(①) → 마지막으로 찍힌 점(②)
  N1.e.setEnabled(t < 18);
  if (t < 8) N1.e.position.copyFrom(ringTilt(WT * 1.8, SC1));
  else if (n > 0) { const P = N1.cl.P, i = n - 1; N1.e.position.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); }
  N1.ring.setEnabled(t < 10 || t >= 34); N1.ring.visibility = t < 10 ? 1 - smooth(8, 10, t) : smooth(34, 35, t);
  N1.b90.fade(t >= 26 && t < 34 ? smooth(26, 28, t) : 0);
  N1.sh.setEnabled(t >= 34); N1.sh.visibility = smooth(34, 36, t);
}
function graphCloud(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 78, Bm = Hh - 64, F = "'Noto Sans KR', sans-serif";
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 5, 0, 0.62, [[0, "0"], [1, "a₀"], [2, "2a₀"], [3, "3a₀"], [4, "4a₀"], [5, "5a₀"]], [[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6"]], "핵에서의 거리 r  (a₀ = 0.53 Å)", null);
  const Pr = (r) => 4 * r * r * Math.exp(-2 * r);
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5";
  if (i === 0) {
    g.fillText("보어 모형: 전자는 언제나 r = a₀", 14, 26);
    g.fillStyle = "#ffb347"; g.fillRect(A.X(1) - 4, T + 6, 8, Bm - T - 6);
    g.font = `15px ${F}`; g.fillText("이 거리에만 있다", A.X(1) + 12, T + 30); return;
  }
  g.fillText(i >= 2 ? "거리 r 에서 전자를 발견할 확률" : "찍은 점들의 거리 (막대)", 14, 26);
  if (i >= 3) { g.fillStyle = "rgba(127,231,255,.12)"; g.beginPath(); g.moveTo(A.X(0), A.Y(0)); for (let r = 0; r <= 2.66; r += 0.02) g.lineTo(A.X(r), A.Y(Pr(r))); g.lineTo(A.X(2.66), A.Y(0)); g.fill(); g.fillStyle = "#7fe7ff"; g.font = `15px ${F}`; g.fillText("← 여기까지 90%", A.X(2.66) + 4, A.Y(0.2)); }
  const n = N1.n || 0, nb = 40, dr = 5 / nb, hb = new Float32Array(nb); for (let k = 0; k < n; k++) { const b = (N1.r[k] / dr) | 0; if (b < nb) hb[b]++; }
  g.fillStyle = "rgba(127,231,255,.55)"; for (let b = 0; b < nb; b++) { const v = n ? hb[b] / (n * dr) : 0; g.fillRect(A.X(b * dr) + 1, A.Y(Math.min(0.62, v)), A.X(dr) - A.X(0) - 2, A.Y(0) - A.Y(Math.min(0.62, v))); }
  if (i >= 2) curve(g, Pr, 0, 5, A.X, A.Y, "#ffd24a", 3.5, 200);
  if (i >= 4) { g.setLineDash([7, 6]); curve(g, (r) => 0.6 * Math.exp(-2 * r), 0, 5, A.X, A.Y, "#ff8a8a", 2.5, 200); g.strokeStyle = "#ffb347"; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(1), T); g.lineTo(A.X(1), Bm); g.stroke(); g.setLineDash([]); }
  g.font = `15px ${F}`;
  if (i >= 2) { g.fillStyle = "#ffd24a"; g.fillText("━ 이론: 4πr²|ψ|²", 14, 52); }
  if (i >= 4) { g.fillStyle = "#ff8a8a"; g.fillText("┅ |ψ|² (한 점의 확률 밀도, 크기 맞춤)", 170, 52); g.fillStyle = "#ffb347"; g.fillText("보어 반지름", A.X(1) + 6, T + 14); }
  else { g.fillStyle = "rgba(127,231,255,.9)"; g.fillText(`■ 찍은 점 ${n.toLocaleString()}개`, i >= 2 ? 200 : 14, i >= 2 ? 52 : 52); }
}

// ═════════════════════════ ② s·p·d 오비탈 ═════════════════════════
const NS = { sel: null, cut: true, cloud: true, slice: false };
const PK = ["x", "y", "z"], DK = ["z2", "xz", "yz", "xy", "x2y2"];
const ST_2 = [
  { n: "s 오비탈: 공 모양", t0: 0, d: H`$l = 0$ 인 <b>s 오비탈</b>은 공 모양이다. 주양자수 $n$ 이 클수록 크다(1s, 2s, 3s). 한쪽을 잘라 보면 2s, 3s 는 속에 껍질이 겹겹이 있다 — 주황과 파랑은 파동 함수 $\psi$ 의 부호(위상)이다.` },
  { n: "마디: 전자가 없는 면", t0: 8, d: H`3s 오비탈을 반으로 자른 면의 밝기가 전자를 발견할 확률이다. 어두운 고리는 $\psi = 0$ 인 <b>구형 마디</b>로, 전자를 발견할 확률이 0이다. ns 오비탈에는 구형 마디가 $n-1$ 개 있다.` },
  { n: "p 오비탈: 아령 모양 3개", t0: 17, d: H`$l = 1$ 인 <b>p 오비탈</b>은 아령 모양이고 $n \ge 2$ 부터 있다. 방향이 다른 $p_x, p_y, p_z$ 세 개가 있으며 에너지가 같다. 원자핵을 지나는 <b>마디면</b>(평면)이 하나 있어, 두 로브의 부호가 반대이다.` },
  { n: "d 오비탈: 다섯 개", t0: 26, d: H`$l = 2$ 인 <b>d 오비탈</b>은 $n \ge 3$ 부터 있고 다섯 개이다. 네 잎 클로버 모양이 넷, 도넛을 두른 아령 모양($d_{z^2}$)이 하나이다. 마디면(또는 원뿔 마디)이 2개 있다.` },
  { n: "양자수와 오비탈의 수", t0: 35, d: H`주양자수 $n$ 인 껍질에는 $l = 0, 1, \dots, n-1$ 의 오비탈이 있고, 각각 $m_l$ 값이 $2l+1$ 개이다. 그래서 오비탈은 $n^2$ 개, 전자는 최대 $2n^2$ 개 들어간다(K 2, L 8, M 18). 여기서는 크기를 맞춰 줄였다.` }];
const CAM_2 = [[v3(-3, 0, 0), 26, -Math.PI / 2 + 0.32, 1.15], [v3(0, 0, 0), 24, -Math.PI / 2 + 0.78, 1.12], [v3(0, 0, 0), 30, -Math.PI / 2 - 0.5, 1.0], [v3(0, 0, 0), 40, -Math.PI / 2 - 0.25, 0.9], [v3(0, -1.2, 0), 46, -Math.PI / 2 - 0.12, 1.32]];
const MAIN2 = [[3, "s"], [3, "s"], [2, "x"], [3, "z2"], [3, "xy"]];
const okey = (n, k, cut) => `${n}${k}${cut ? "|" + cut : ""}`;
const oopt = (n, k, cut) => ({ n, k, cut: cut ? CUTS[cut] : null });
const orbInfo = (n, k) => { const l = LK[k]; return H`<b>$${oname(n, k)}$ 오비탈</b> — $n = ${n}$, $l = ${l}$ (${SUBN[l]}). 구형 마디 $${n - l - 1}$ 개, 마디면 $${l}$ 개. 면은 전자를 발견할 확률이 90%인 경계이고, 주황·파랑은 파동 함수 $\psi$ 의 부호(+, −)이다. 전하의 부호가 아니다.`; };
function densSlice(n, k, E, sc, pos, res = 256) {   // 화학 xz 평면(y = 0): 밝기 = r²|ψ|² (그 거리에서 발견할 확률, 지름 방향 분포 그래프와 같은 양)
  const m = texPlane(2 * E * sc, 2 * E * sc, res, res, pos, INFO.slice), g = m.g, img = g.createImageData(res, res), f = fieldFn([{ n, k }]), V = new Float32Array(res * res), Wr = new Float32Array(res * res); let mx = 0;
  for (let v = 0; v < res; v++) for (let u = 0; u < res; u++) { const x = ((u + 0.5) / res - 0.5) * 2 * E, z = (0.5 - (v + 0.5) / res) * 2 * E, p = f(x, 0, z), w = (x * x + z * z) * p * p; V[v * res + u] = p; Wr[v * res + u] = w; mx = Math.max(mx, w); }
  const a = rgbOf(C.pos), b = rgbOf(C.neg);
  for (let q = 0; q < res * res; q++) { const p = V[q], I = Math.pow(Wr[q] / (mx || 1), 0.45), c = p >= 0 ? a : b; img.data.set([255 * Math.min(1, c[0] * I + 0.25 * I * I), 255 * Math.min(1, c[1] * I + 0.25 * I * I), 255 * Math.min(1, c[2] * I + 0.25 * I * I), 255 * Math.min(1, I * 1.15)], q * 4); }
  g.putImageData(img, 0, 0); m.dt.update(); m.material.alpha = 1; m.renderingGroupId = 1; return m;   // 잘린 오비탈 면 위에 언제나 보이게
}
function nodePlane(nrm, at, s) { const m = B.MeshBuilder.CreatePlane("np", { size: s }, scene); m.position.copyFrom(at); m.material = emat("#cfe3ff", 0.1); m.isPickable = false; noGlow(m); if (nrm === "x") m.rotation.y = Math.PI / 2; if (nrm === "z") m.rotation.x = Math.PI / 2; return m; }
function grp2(id, fill) { const root = new B.TransformNode("g2", scene); root.setEnabled(false); const g = { root, id }; const on = () => NS.cur === g.id && root.isEnabled(); fill(g, root, on); return g; }
function lay2(i) {
  if (i === 0) return grp2("s0", (g, root, on) => {
    [[1, -11], [2, -6.6], [3, 1.6]].forEach(([n, x]) => { const nd = orbNode(okey(n, "s", "wedge"), oopt(n, "s", "wedge"), 0.22, v3(x, 0, 0), { info: orbInfo(n, "s") }); nd.parent = root; tag(H`$${n}s$`, () => (on() ? v3(x, -(n === 1 ? 1.4 : n === 2 ? 2.8 : 5.4), 0) : null), "val"); });
  });
  if (i === 1) return grp2("s1", (g, root, on) => {
    const E = extOf(3, 0) * 0.8, sc = 0.3; const nd = orbNode(okey(3, "s", "half"), oopt(3, "s", "half"), sc, v3(0, 0, 0), { info: orbInfo(3, "s"), alpha: 1 }); nd.parent = root;
    const sl = densSlice(3, "s", E, sc, v3(0, 0, -0.02)); sl.parent = root;
    nodesOf(3, 0).forEach((r, j) => tag(`구형 마디 ${j + 1}`, () => (on() ? v3(-r * sc * 0.71, -r * sc * 0.71, -0.1) : null), "hot"));
    tag("핵", () => (on() ? v3(0.6, 0.5, -0.1) : null), "dim");
  });
  if (i === 2) return grp2("p", (g, root, on) => {
    PK.forEach((k, j) => { const x = -9 + 9 * j, nd = orbNode(okey(2, k), oopt(2, k), 0.32, v3(x, 0, 0), { info: orbInfo(2, k) }); nd.parent = root;
      nodePlane(k === "x" ? "x" : k === "y" ? "y" : "z", v3(x, 0, 0), 6.2).parent = root;
      axes3(v3(x, 0, 0), 3.6, false, 0.025).forEach((m) => (m.parent = root));
      tag(H`$2p_${k}$`, () => (on() ? v3(x, -4.3, 0) : null), "val"); });
    tag("마디면", () => (on() ? v3(-9, 3.4, 0) : null), "dim");
    axisTags(root, on, v3(-14.6, -3, 0), 1.6);
  });
  if (i === 3) return grp2("d", (g, root, on) => {
    DK.forEach((k, j) => { const x = -16 + 8 * j, nd = orbNode(okey(3, k), oopt(3, k), 0.18, v3(x, 0, 0), { info: orbInfo(3, k) }); nd.parent = root;
      axes3(v3(x, 0, 0), 3.4, false, 0.022).forEach((m) => (m.parent = root));
      tag(H`$3d${KTEX[k]}$`, () => (on() ? v3(x, -4.4, 0) : null), "val"); });
    axisTags(root, on, v3(-21, -3, 0), 1.6);
  });
  if (i === 4) return grp2("all", (g, root, on) => {
    const rows = [[1, ["s"]], [2, ["s", ...PK]], [3, ["s", ...PK, ...DK]]];
    rows.forEach(([n, ks], r) => { const y = 7 - 7 * r; ks.forEach((k, j) => { const x = -16 + 4 * j, R0 = extOf(n, LK[k]) * 0.8, nd = orbNode(okey(n, k), oopt(n, k), 2.1 / R0 * 1.25, v3(x, y, 0), { info: orbInfo(n, k) }); nd.parent = root; });
      tag(`n = ${n}  (${"KLM"[r]} 껍질) · 오비탈 ${n * n}개 · 전자 ${2 * n * n}개`, () => (on() ? v3(-16 + 2 * (ks.length - 1), y - 2.9, 0) : null), "val"); });
    [["s", -16], ["p", -8], ["d", 8]].forEach(([s, x]) => tag(`${s} (l = ${"spd".indexOf(s)})`, () => (on() ? v3(x, 10.2, 0) : null), "hot"));
  });
}
function axisTags(root, on, at, L) {   // 작은 축 그림과 이름
  axes3(at, L, false, 0.03).forEach((m) => (m.parent = root));
  [[v3(L, 0, 0), "x", 1.25], [v3(0, 0, L), "y", 1.6], [v3(0, L, 0), "z", 1.3]].forEach(([d, n, k]) => tag(n, () => (on() ? at.add(d.scale(k)) : null), "dim"));   // y 는 화면 안쪽이라 z 와 겹치지 않게 더 멀리
}
function selGroup(n, k) {
  const l = LK[k], cut = NS.slice ? "half" : NS.cut && (n - l - 1 > 0) ? "wedge" : null, id = `sel${n}${k}${cut}${NS.cloud}`;
  if (NS.g[id]) return NS.g[id];
  return (NS.g[id] = grp2(id, (g, root, on) => {
    const E = extOf(n, l) * 0.8, sc = 8 / E; const nd = orbNode(okey(n, k, cut), oopt(n, k, cut), sc, v3(0, 0, 0), { info: orbInfo(n, k), alpha: cut ? 1 : NS.cloud ? 0.5 : 0.82 }); nd.parent = root;
    if (NS.cloud && !cut) cloudMesh(sampleOrb(n, k, 14000, 2), sc, v3(0, 0, 0), 0.09, 0.5).parent = root;
    if (NS.slice) densSlice(n, k, E, sc, v3(0, 0, -0.02)).parent = root;
    axisTags(root, on, v3(0, 0, 0), 8.6);
    tag(H`$${oname(n, k)}$`, () => (on() ? v3(0, -8.6, 0) : null), "hot");
  }));
}
function buildSpd() { sweep(); setGlow(); NS.g = {}; NS.cur = null; NS.sel = null;   // 단계 순서대로 미리 계산
  [1, 2, 3].forEach((n) => prefetch(okey(n, "s", "wedge"), oopt(n, "s", "wedge"))); prefetch(okey(3, "s", "half"), oopt(3, "s", "half"));
  [...PK.map((k) => [2, k]), ...DK.map((k) => [3, k]), [1, "s"], [2, "s"], [3, "s"], ...PK.map((k) => [3, k])].forEach(([n, k]) => prefetch(okey(n, k), oopt(n, k))); }
function show2(id, mk) { if (NS.cur === id) return; if (NS.cur && NS.g[NS.cur]) NS.g[NS.cur].root.setEnabled(false); const g = NS.g[id] || (NS.g[id] = mk()); g.root.setEnabled(true); NS.cur = id; }
function updSpd(t, dt) {
  WT += dt;
  if (NS.sel) { const g = selGroup(NS.sel[0], NS.sel[1]); if (NS.cur !== g.id) { if (NS.cur && NS.g[NS.cur]) NS.g[NS.cur].root.setEnabled(false); g.root.setEnabled(true); NS.cur = g.id; } }
  else { const i = stageIdx(t); show2("st" + i, () => { const g = lay2(i); g.id = "st" + i; return g; }); }
}
function curves2(i) {
  if (NS.sel) { const [n, k] = NS.sel, l = LK[k]; return [[n, l, "#ffd24a", `${n}${SUBN[l]}`]]; }
  return [[[1, 0, "#ff8a8a", "1s"], [2, 0, "#7cc4ff", "2s"], [3, 0, "#7be3a4", "3s"]], [[3, 0, "#7be3a4", "3s"]], [[2, 1, "#ffd24a", "2p"], [2, 0, "#7cc4ff", "2s"]], [[3, 2, "#ffd24a", "3d"], [3, 1, "#c77dff", "3p"], [3, 0, "#7be3a4", "3s"]], [[3, 0, "#7be3a4", "3s"], [3, 1, "#c77dff", "3p"], [3, 2, "#ffd24a", "3d"]]][i];
}
function graphSpd(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 82, Bm = Hh - 64, F = "'Noto Sans KR', sans-serif", cs = curves2(i);
  const xm = Math.max(...cs.map(([n, l]) => [6, 16, 28, 42][n - 1])), fs = cs.map(([n, l]) => Prad(n, l)); let ym = 0; fs.forEach((f) => { for (let r = 0; r < xm; r += xm / 300) ym = Math.max(ym, f(r)); }); ym *= 1.12;
  const xt = []; const st = xm <= 6 ? 1 : xm <= 30 ? 5 : 10; for (let x = 0; x <= xm + 1e-6; x += st) xt.push([x, x === 0 ? "0" : `${x}a₀`]);
  const A = axes(g, W, Hh, L, R, T, Bm, 0, xm, 0, ym, xt, [[0, "0"]], "핵에서의 거리 r", null);
  cs.forEach(([n, l, col], j) => { g.setLineDash(i === 2 && j === 1 ? [7, 6] : []); curve(g, fs[j], 0, xm, A.X, A.Y, col, j === 0 ? 4 : 3, 300); g.setLineDash([]);
    if (j === 0 || i === 0) nodesOf(n, l).forEach((r) => { g.fillStyle = col; g.beginPath(); g.arc(A.X(r), A.Y(0), 6, 0, 2 * Math.PI); g.fill(); }); });
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("지름 방향 분포: 거리 r 에서 발견할 확률", 14, 26);
  g.font = `15px ${F}`; let x = 14; cs.forEach(([n, l, col, nm]) => { g.fillStyle = col; g.fillText(`━ ${nm}`, x, 52); x += 70; }); g.fillStyle = "#9fb0c6"; g.fillText("● 마디(확률 0)", x + 10, 52);
}
function selText() {
  if (!NS.sel) return "오비탈 단추를 누르면 그 오비탈만 크게 본다. 단계를 누르면 돌아간다.";
  const [n, k] = NS.sel, l = LK[k];
  return H`$n = ${n}$ (${"KLMN"[n - 1]} 껍질), $l = ${l}$ (${SUBN[l]} 오비탈), ${l ? H`$m_l$ 은 $-${l}$ 부터 $${l}$ 까지 $${2 * l + 1}$ 개 중 하나` : H`$m_l = 0$ 하나뿐`} → <b>$${oname(n, k)}$</b><br>구형 마디 $n-l-1 = ${n - l - 1}$ 개 · 마디면 $l = ${l}$ 개 · 마디 모두 $n-1 = ${n - 1}$ 개`;
}
function bindSpd() {
  $("panel").querySelectorAll("#stages button").forEach((b) => { const f = b.onclick; b.onclick = () => { NS.sel = null; selSync(); f(); }; });
  $("panel").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { const [n, k] = b.dataset.o.split(","); NS.sel = [+n, k]; setPlay(false); selSync(); lastT = -1; camTo(v3(0, 0, 0), 30, -Math.PI / 2 + (NS.cut && !NS.slice && +n - LK[k] - 1 > 0 ? 0.55 : -0.3), NS.slice ? 1.45 : 1.2); }));
  [["cutB", "cut"], ["cloudB", "cloud"], ["sliceB", "slice"]].forEach(([id, key]) => ($(id).onclick = () => { NS[key] = !NS[key]; selSync(); lastT = -1; }));
  selSync();
}
function selSync() {
  if (!$("oSel")) return;
  $("panel").querySelectorAll("[data-o]").forEach((b) => b.classList.toggle("on", !!NS.sel && b.dataset.o === NS.sel.join(",")));
  [["cutB", "cut"], ["cloudB", "cloud"], ["sliceB", "slice"]].forEach(([id, key]) => $(id).classList.toggle("on", NS[key]));
  $("oSel").innerHTML = selText();
}

// ═════════════════════════ ③ 전자 배치 ═════════════════════════
const EL = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr".split(" ");
const KN = "수소 헬륨 리튬 베릴륨 붕소 탄소 질소 산소 플루오린 네온 나트륨 마그네슘 알루미늄 규소 인 황 염소 아르곤 칼륨 칼슘 스칸듐 타이타늄 바나듐 크로뮴 망가니즈 철 코발트 니켈 구리 아연 갈륨 저마늄 비소 셀레늄 브로민 크립톤".split(" ");
const SUB = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1]];   // 쌓음 순서
const GRP = [0, 1, 1, 2, 2, 4, 3, 4], GN_ = [1, 2, 3, 3, 4];
const DKH = ["xy", "xz", "yz", "x2y2", "z2"];
const NE = { pick: null };
function counts(Z, exc) {
  const c = new Array(8).fill(0); let left = Z;
  for (let i = 0; i < 8 && left > 0; i++) { const cap = 2 * (2 * SUB[i][1] + 1), k = Math.min(cap, left); c[i] = k; left -= k; }
  if (Z === 24) { c[5] = 1; c[6] = 5; } if (Z === 29) { c[5] = 1; c[6] = 10; }
  if (exc && Z === 6) { c[1] = 1; c[2] = 3; }
  return c;
}
const boxes = (c) => c.map((k, i) => { const m = 2 * SUB[i][1] + 1; return Array.from({ length: m }, (_, j) => [j < Math.min(k, m), j < k - m]); });
const unpaired = (bx) => bx.flat().filter(([u, d]) => u && !d).length;
const SUP = (k) => String(k).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]).join("");
function cfgStr(Z, c) {
  const ord = [0, 1, 2, 3, 4, 6, 5, 7]; let core = "", from = 0;   // n 순서로 쓴다
  if (Z > 18) { core = "[Ar] "; from = 5; } else if (Z > 10) { core = "[Ne] "; from = 3; }
  return core + ord.filter((i) => ord.indexOf(i) >= from && c[i] > 0).map((i) => `${SUB[i][0]}${SUBN[SUB[i][1]]}${SUP(c[i])}`).join(" ");
}
function zeff(Z, c, i) {   // 슬레이터 규칙
  const g = GRP[i], n = GN_[g], l = SUB[i][1]; let S = 0;
  for (let q = 0; q < 8; q++) { if (!c[q]) continue; const gq = GRP[q], cnt = c[q] - (q === i ? 1 : 0);
    if (gq === g || (g === 4 && gq === 4)) S += cnt * (g === 0 ? 0.3 : 0.35);
    else if (gq < g || (g === 4 && gq === 3)) { if (l === 2) S += cnt; else S += cnt * (GN_[gq] === n - 1 ? 0.85 : GN_[gq] < n - 1 ? 1 : 0); } }
  return Z - S;
}
const ST_3 = [
  { n: "쌓음 원리: 낮은 에너지부터", t0: 0, d: H`전자는 <b>에너지가 낮은 오비탈부터</b> 채워진다(쌓음 원리). 칸 하나가 오비탈 하나, 화살표 하나가 전자 하나이다. 수소부터 네온까지 전자를 하나씩 넣어 보자.` },
  { n: "파울리 배타 원리", t0: 14, d: H`오비탈 하나에는 전자가 <b>최대 2개</b>, 그것도 스핀이 반대(↑↓)일 때만 들어간다(파울리 배타 원리). 그래서 리튬의 세 번째 전자는 1s 에 못 들어가고 2s 로 간다.` },
  { n: "훈트 규칙: 홀전자를 최대로", t0: 22, d: H`에너지가 같은 오비탈(2p 세 칸)에는 전자가 <b>먼저 한 칸에 하나씩</b> 같은 스핀으로 들어간다(훈트 규칙). 짝을 짓지 않은 전자가 <b>홀전자</b>이다. 탄소 2개, 질소 3개, 산소 2개.` },
  { n: "4s 가 3d 보다 먼저", t0: 32, d: H`전자가 많은 원자에서는 4s 오비탈의 에너지가 3d 보다 조금 낮아서 <b>4s 가 먼저</b> 채워진다(칼륨, 칼슘). 크로뮴($3d^5 4s^1$)과 구리($3d^{10} 4s^1$)는 반쯤 찬·꽉 찬 3d 가 안정해서 예외이다.` },
  { n: "바닥 상태와 들뜬 상태", t0: 46, d: H`규칙대로 채운 가장 안정한 배치가 <b>바닥 상태</b>이다. 에너지를 받아 전자가 높은 오비탈로 옮겨 가면 <b>들뜬 상태</b>가 된다(탄소 $1s^2 2s^1 2p^3$). 쌓음 원리·훈트 규칙을 어기면 들뜬 상태이지만, 파울리 원리를 어긴 배치는 있을 수 없다.` }];
const CAM_3 = [[v3(0, 0, 0), 22, -Math.PI / 2 - 0.3, 1.2], [v3(0, 0, 0), 20, -Math.PI / 2 - 0.2, 1.22], [v3(0, 0, 0), 21, -Math.PI / 2 - 0.4, 1.15], [v3(0, 0, 0), 24, -Math.PI / 2 - 0.25, 1.2], [v3(0, 0, 0), 21, -Math.PI / 2 - 0.35, 1.2]];
function st3(t) {
  if (NE.pick) return { Z: NE.pick, exc: false, k: 1 };
  const fr = (a, d) => clamp((t - a) / d);
  if (t < 14) { const u = Math.max(0, (t - 0.5) / 1.35); return { Z: Math.min(10, 1 + Math.floor(u)), exc: false, k: Math.min(1, (u % 1) / 0.5) }; }
  if (t < 22) return t < 19 ? { Z: 2, exc: false, k: 1, rej: t >= 16 && t < 19 ? fr(16, 2.5) : -1 } : { Z: 3, exc: false, k: fr(19, 0.6) };
  if (t < 32) { const Z = t < 24 ? 5 : t < 27 ? 6 : t < 30 ? 7 : 8, t0 = [22, 24, 27, 30][Z - 5]; return { Z, exc: false, k: fr(t0, 0.6), hund: Z === 6 && t >= 24.6 }; }
  if (t < 46) { let a = 32; for (let Z = 11; Z <= 30; Z++) { const d = HOLD3[Z] || 0.5; if (t < a + d || Z === 30) return { Z, exc: false, k: fr(a, Math.min(0.4, d * 0.6)) }; a += d; } }
  return { Z: 6, exc: t >= 50, k: t >= 50 ? fr(50, 1.5) : 1, ex2: true };
}
const HOLD3 = { 19: 1.1, 20: 1.1, 24: 1.9, 29: 1.9 };   // 칼륨·칼슘·크로뮴·구리는 오래 보여 준다(합 13.6 s)
const MAXE = 36, PER = 800;
function buildCfg() {
  sweep(); setGlow(); NE.key = ""; NE.pick = null;
  NE.nuc = ball(0.5, v3(0, 0, 0), emat(C.nuc), INFO.nucleus);
  NE.cl = pts(new Float32Array(MAXE * PER * 3), new Float32Array(MAXE * PER * 4), 0.11, 0.6, true); NE.cl.setN(1);
  NE.tg = tag("", v3(0, -7.4, 0), "hot");
  tag("원자핵", v3(0, -0.9, 0), "dim");
}
function fillCloud(Z, exc, newest) {
  const c = counts(Z, exc), bx = boxes(c); let mr = 0; const zf = c.map((k, i) => (k ? zeff(Z, c, i) : 1));
  c.forEach((k, i) => { if (k) { const [n, l] = SUB[i]; mr = Math.max(mr, (3 * n * n - l * (l + 1)) / (2 * zf[i])); } });
  const S = 7.2 / mr, P = NE.cl.P, Cc = NE.cl.C; let q = 0;
  bx.forEach((row, i) => row.forEach(([u, d], j) => [u, d].forEach((on, s) => {
    if (!on) return; const [n, l] = SUB[i], key = l === 0 ? "s" : l === 1 ? PK[j] : DKH[j], sm = sampleOrb(n, key, PER, 1 + s), f = S / zf[i], col = rgbOf(C.sh[n - 1]), hot = newest && newest[0] === i && newest[1] === j && newest[2] === s;
    for (let p = 0; p < PER; p++, q++) { P[q * 3] = sm.P[p * 3] * f; P[q * 3 + 1] = sm.P[p * 3 + 2] * f; P[q * 3 + 2] = sm.P[p * 3 + 1] * f; const cc = hot ? [1, 1, 0.75] : col; Cc.set([cc[0], cc[1], cc[2], hot ? 1 : 0.8], q * 4); }
  })));
  NE.cl.setN(q); NE.cl.upd(); NE.nuc.scaling.setAll(0.6 + 0.6 * Math.sqrt(Z / 36));
}
function newestOf(Z, exc) {   // 마지막으로 들어간(또는 옮겨 간) 전자
  const a = boxes(counts(Z, exc)), b = exc ? boxes(counts(Z, false)) : Z > 1 ? boxes(counts(Z - 1, false)) : null;
  for (let i = 7; i >= 0; i--) for (let j = 0; j < a[i].length; j++) for (let s = 1; s >= 0; s--) if (a[i][j][s] && !(b && b[i][j][s])) return [i, j, s];
  return null;
}
function updCfg(t, dt) {
  WT += dt; const s = st3(t), key = s.Z + "|" + s.exc;
  if (key !== NE.key) { NE.key = key; NE.nw = newestOf(s.Z, s.exc); fillCloud(s.Z, s.exc, NE.nw); NE.tg.el.innerHTML = `<sub>${s.Z}</sub>${EL[s.Z - 1]} ${KN[s.Z - 1]}${s.exc ? " (들뜬 상태)" : ""}`; elSync(); }
  NE.cl.mat2.setFloat("alpha", 0.5 + 0.1 * Math.sin(WT * 2));
}
const LVY = [418, 360, 322, 262, 226, 172, 148, 98], BW = 30;
const boxX = (i, j) => { const l = SUB[i][1]; return (l === 0 ? 104 : l === 1 ? 184 : 330) + j * (BW + 2); };
function arrow2(g, x, y, up, col, dy = 0) { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2.4; const x0 = x + (up ? 9 : 21), y0 = y + 26 + dy, y1 = y + 4 + dy; g.beginPath(); if (up) { g.moveTo(x0, y0); g.lineTo(x0, y1 + 4); } else { g.moveTo(x0, y1); g.lineTo(x0, y0 - 4); } g.stroke(); g.beginPath(); if (up) { g.moveTo(x0 - 5, y1 + 7); g.lineTo(x0 + 5, y1 + 7); g.lineTo(x0, y1); } else { g.moveTo(x0 - 5, y0 - 7); g.lineTo(x0 + 5, y0 - 7); g.lineTo(x0, y0); } g.fill(); }
function graphCfg(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const F = "'Noto Sans KR', sans-serif", s = st3(t), c = counts(s.Z, s.exc), bx = boxes(c), nw = NE.nw;
  g.strokeStyle = "#7c8ea4"; g.fillStyle = "#7c8ea4"; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 450); g.lineTo(26, 92); g.stroke(); g.beginPath(); g.moveTo(20, 100); g.lineTo(32, 100); g.lineTo(26, 86); g.fill();
  g.save(); g.translate(16, 300); g.rotate(-Math.PI / 2); g.font = `14px ${F}`; g.fillText("에너지", 0, 0); g.restore();
  SUB.forEach(([n, l], q) => { const y = LVY[q], m = 2 * l + 1, act = c[q] > 0 || (q > 0 && c[q - 1] > 0);
    g.font = `16px ${F}`; g.fillStyle = act ? "#dfe8f5" : "#56657a"; g.textAlign = "right"; g.fillText(`${n}${SUBN[l]}`, boxX(q, 0) - 8, y + 21); g.textAlign = "left";
    for (let j = 0; j < m; j++) { const x = boxX(q, j); g.strokeStyle = act ? "#9fb0c6" : "#3a4658"; g.lineWidth = 1.5; g.strokeRect(x, y, BW, BW);
      [0, 1].forEach((sp) => { if (!bx[q][j][sp]) return; const hot = nw && nw[0] === q && nw[1] === j && nw[2] === sp; arrow2(g, x, y, sp === 0, hot ? "#ffd24a" : C.sh[n - 1], hot ? -46 * (1 - smooth(0, 1, s.k)) : 0); }); } });
  // 파울리: 1s 에 세 번째 전자를 넣으려 하면
  if (s.rej >= 0 && s.rej !== undefined) { const x = boxX(0, 0) + BW + 8, y = LVY[0] - 30 * (1 - smooth(0, 0.4, s.rej)); arrow2(g, x, y, true, "#ff6a5a"); if (s.rej > 0.4) { g.strokeStyle = "#ff6a5a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + 28, y + 28); g.moveTo(x + 28, y + 2); g.lineTo(x + 2, y + 28); g.stroke(); g.font = `14px ${F}`; g.fillStyle = "#ff8a7a"; g.fillText("이미 ↑↓ — 들어갈 수 없다", x + 36, y + 20); } }
  // 훈트 규칙을 어긴 배치(비교)
  if (s.hund) { const y = LVY[2]; g.font = `13px ${F}`; g.fillStyle = "#ff8a7a"; g.fillText("✕ 이렇게는 안 된다", 330, y - 8); for (let j = 0; j < 3; j++) { g.strokeStyle = "#5a4650"; g.strokeRect(330 + j * 32, y, BW, BW); } arrow2(g, 330, y, true, "#ff8a7a"); arrow2(g, 330, y, false, "#ff8a7a"); }
  if (s.ex2 && s.exc) { g.font = `14px ${F}`; g.fillStyle = "#ffd24a"; g.fillText("2s 전자 하나가 2p 로 (승위)", 250, LVY[1] + 22); }
  const up = unpaired(bx);
  g.font = `22px ${F}`; g.fillStyle = "#fff"; g.fillText(`${EL[s.Z - 1]} ${KN[s.Z - 1]}`, 14, 30); g.font = `17px ${F}`; g.fillStyle = "#ffd24a"; g.fillText(cfgStr(s.Z, c), 14, 58);
  g.font = `15px ${F}`; g.fillStyle = "#9fb0c6"; g.fillText(`전자 ${s.Z}개 · 홀전자 ${up}개${s.exc ? " · 들뜬 상태" : " · 바닥 상태"}`, 14, 80);
  if (s.Z === 24 || s.Z === 29) { g.fillStyle = "#ff8a7a"; g.fillText(s.Z === 24 ? "예외: 3d⁵ 4s¹ (반쯤 찬 3d)" : "예외: 3d¹⁰ 4s¹ (꽉 찬 3d)", 290, 80); }
}
function bindCfg() {
  $("panel").querySelectorAll("#stages button").forEach((b) => { const f = b.onclick; b.onclick = () => { NE.pick = null; f(); elSync(); }; });
  $("panel").querySelectorAll("[data-z]").forEach((b) => (b.onclick = () => { NE.pick = +b.dataset.z; setPlay(false); lastT = -1; }));
}
function elSync() { const Z = st3(TL.t).Z; $("panel").querySelectorAll("[data-z]").forEach((b) => b.classList.toggle("on", +b.dataset.z === Z)); }

// ═════════════════════════ ④ 혼성 오비탈 (심화) ═════════════════════════
const NH = {}, ZC = 3.25, SC4 = 1.45;   // 탄소 2s·2p 의 유효 핵전하(슬레이터 규칙)
const EXT4 = (l) => (extOf(2, l) * 0.8) / ZC;
const HY = { sp3: 0.25, sp2: 1 / 3, sp: 0.5 };
const ckey = (k) => "c2" + k, copt = (k) => ({ terms: [{ n: 2, k, Z: ZC, neg: k === "s" }], ext: EXT4(LK[k]), N: 56 });
const bdir = (d) => { const v = v3(d[0], d[2], d[1]); return v.normalize(); };   // 화학 → 화면
const sph = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
const TETRA = [[0, 0, 1], ...[0, 1, 2].map((k) => sph(Math.acos(-1 / 3), (k * 2 * Math.PI) / 3 + Math.PI / 6))];
const NH3D = [[0, 0, 1], ...[0, 1, 2].map((k) => sph(Math.acos(-0.372), (k * 2 * Math.PI) / 3 + Math.PI / 6))];
const H2OD = [[Math.sin(0.912), 0, -Math.cos(0.912)], [-Math.sin(0.912), 0, -Math.cos(0.912)], [0, Math.sin(0.995), Math.cos(0.995)], [0, -Math.sin(0.995), Math.cos(0.995)]];
const ST_4 = [
  { n: "탄소의 수수께끼", t0: 0, d: H`탄소의 바닥 상태는 $1s^2 2s^2 2p^2$ 로 홀전자가 <b>2개</b>뿐이다. 그런데 메테인($\mathrm{CH_4}$)에서 탄소는 수소 <b>4개</b>와 결합하고, 네 결합의 길이와 세기가 모두 같으며 결합각은 109.5°이다. 2s 오비탈 하나와 2p 오비탈 셋으로는 설명할 수 없다.` },
  { n: "승위: 2s 전자 하나가 2p 로", t0: 8, d: H`2s 전자 하나가 비어 있는 2p 오비탈로 올라가면(<b>승위</b>) 홀전자가 4개가 된다. 에너지가 조금 들지만, 결합을 2개 더 만들어 얻는 에너지가 훨씬 크다.` },
  { n: "sp³ 혼성: 정사면체", t0: 15, d: H`2s 와 2p 세 개가 섞여 똑같은 오비탈 <b>네 개</b>가 된다(혼성). 섞인 오비탈은 한쪽 로브가 크고 반대쪽이 작다 — 2s 와 2p 의 파동 함수를 더할 때 한쪽은 보강되고 반대쪽은 상쇄되기 때문이다. 네 오비탈은 서로 가장 멀리 떨어진 정사면체 방향(109.5°)을 향한다.` },
  { n: "sp² 혼성: 평면 삼각형", t0: 28, d: H`2s 와 2p 두 개가 섞이면 <b>sp² 오비탈 3개</b>가 한 평면에서 120° 를 이룬다. 섞이지 않은 2p 오비탈 하나가 평면에 수직으로 남는다. 에텐($\mathrm{C_2H_4}$)의 탄소, $\mathrm{BF_3}$ 의 붕소가 이렇다.` },
  { n: "sp 혼성: 직선", t0: 37, d: H`2s 와 2p 하나가 섞이면 <b>sp 오비탈 2개</b>가 반대 방향(180°)을 향한다. 2p 오비탈 두 개가 서로 수직으로 남는다. 에타인($\mathrm{C_2H_2}$)의 탄소, $\mathrm{BeCl_2}$ 의 베릴륨이 이렇다.` },
  { n: "비공유 전자쌍: NH₃, H₂O", t0: 45, d: H`질소와 산소도 sp³ 혼성 오비탈을 쓴다고 보면, 결합하지 않은 오비탈에는 <b>비공유 전자쌍</b>(보라)이 들어간다. 비공유 전자쌍이 결합을 더 세게 밀어 결합각이 $\mathrm{NH_3}$ 107°, $\mathrm{H_2O}$ 104.5° 로 109.5° 보다 작다.` }];
const CAM_4 = [[v3(0, 0, 0), 30, -Math.PI / 2 - 0.25, 1.22], [v3(0, 0, 0), 30, -Math.PI / 2 - 0.25, 1.22], [v3(0, 0.3, 0), 12.5, -Math.PI / 2 + 0.5, 1.3], [v3(0, 0, 0), 12.5, -Math.PI / 2 - 0.3, 0.6], [v3(0, 0, 0), 12.5, -Math.PI / 2 - 0.25, 1.3], [v3(0, 0, 0), 12.5, -Math.PI / 2 + 0.5, 1.3]];
const HC = ["#ff9a3c", "#ffd24a", "#ff6f61", "#ffc2e0"];   // 혼성 오비탈마다 따뜻한 색 하나씩(모두 ψ > 0 쪽)
// 혼성 오비탈의 모양: 파동 함수의 각도 부분 A(θ) = √f·Y₀₀ + √(1−f)·Y₁₀ 의 제곱(방향에 따른 확률)을 반지름으로 그린 면.
// 실제 |ψ| 경계면은 뭉툭한 돔이라 네 로브가 깊이 겹쳐 한 덩어리로 보인다 — 교과서의 혼성 오비탈 그림이 바로 이 방향 그림이다.
const PL = 1.8;   // 큰 로브 끝까지의 길이(a₀): 수소(2.06 a₀)가 로브 끝에 닿는다
function polarShape(a, b, sgn) {   // A(θ) ∝ a + √3·b·cosθ, 축은 +y
  const q = Math.sqrt(3) * b, mx = Math.max(Math.abs(a + q), Math.abs(a - q)), A = (th) => a + q * Math.cos(th);
  let t0 = 0, t1 = Math.PI; const th0 = Math.abs(a) < q ? Math.acos(-a / q) : null;   // A = 0 인 원뿔 마디
  if (sgn > 0) { if (A(0) <= 0) return null; if (th0 !== null) t1 = th0; } else { if (th0 === null) return null; t0 = th0; }
  const out = []; for (let i = 0; i <= 72; i++) { const th = t0 + ((t1 - t0) * i) / 72, v = Math.max(0, sgn * A(th)), r = PL * (v / mx) ** 2; out.push(new B.Vector3(r * Math.sin(th), r * Math.cos(th), 0)); }
  out[0].x = 0; out[72].x = 0; return out;
}
function pmat(hex, alpha) { const k = hex + alpha; return NH.mats[k] || (NH.mats[k] = lobeMat(hex, alpha, true)); }
function polarNode(a, b, pc, nc, info, alpha = 1) {
  const node = new B.TransformNode("pn", scene); node.scaling.setAll(SC4);
  const mk = (sgn, hex) => { const sh = polarShape(a, b, sgn); if (!sh) return null; const m = B.MeshBuilder.CreateLathe("pl", { shape: sh, tessellation: 48 }, scene); m.material = pmat(hex, alpha); m.parent = node; if (info) m.metadata = { info }; else m.isPickable = false; noGlow(m); return m; };
  node.pm = mk(1, pc); node.nm = mk(-1, nc); const all = [node.pm, node.nm].filter(Boolean);
  node.fade = (k) => all.forEach((m) => { m.visibility = k; m.setEnabled(k > 0.01); });
  return node;
}
function leftP(k, r) { const nd = polarNode(0, 1, "#ffc98a", "#8fb8ff", INFO.c2p, 0.45); nd.rotationQuaternion = upTo(bdir(k === "z" ? [0, 0, 1] : [0, 1, 0]), new B.Quaternion()); nd.parent = r; }
function hNode(f, d, pc, info) { const nd = polarNode(Math.sqrt(f), Math.sqrt(1 - f), pc, C.neg, info); nd.rotationQuaternion = upTo(bdir(d), new B.Quaternion()); return nd; }
function grp4(fill) { const root = new B.TransformNode("g4", scene); root.setEnabled(false); fill(root); return root; }
function atomH(d, dist, root, col = C.H) { const p = bdir(d).scale(dist * SC4); const b = ball(0.62, p, M(col, { e: 0.25, s: 0.5 }), INFO.hatom); b.parent = root; return b; }
function buildHyb() {
  sweep(); setGlow(); for (const k in NH) delete NH[k];
  NH.mats = {};
  NH.c = ball(0.5, v3(0, 0, 0), M(C.Cc, { e: 0.3, s: 0.5 }), INFO.catom);
  // 원래 오비탈: 2s, 2px, 2py, 2pz
  NH.row = grp4((root) => { [["s", -10.5], ["x", -3.5], ["y", 3.5], ["z", 10.5]].forEach(([k, x]) => { const nd = orbNode(ckey(k), copt(k), 1.05, v3(x, 0, 0), { info: k === "s" ? INFO.c2s : INFO.c2p }); nd.parent = root; ball(0.3, v3(x, 0, 0), M(C.Cc, { e: 0.3 })).parent = root; }); });
  NH.rowT = [["s", -10.5], ["x", -3.5], ["y", 3.5], ["z", 10.5]].map(([k, x]) => tag(H`$2${k === "s" ? "s" : "p_" + k}$`, () => (TL.t < 15.6 ? v3(x, -4.6, 0) : null), "val"));
  NH.g = {};
  ["x", "y", "z"].forEach((k) => prefetch(ckey(k), copt(k)));
  tag("2s + 2p 세 개 → sp³", win(15.5, 21, () => v3(0, 6.4, 0)), "hot");
  tag("큰 로브 (+)", win(17.5, 21, () => v3(2.4, 2.3, 0)), "dim"); tag("작은 로브 (−)", win(17.5, 21, () => v3(1.8, -1.1, 0)), "dim");
  tag("109.5°", win(22, 28, () => bdir([TETRA[1][0] + TETRA[2][0], TETRA[1][1] + TETRA[2][1], TETRA[1][2] + TETRA[2][2]]).scale(2.2)), "hot");
  tag("120°", win(29, 37, () => bdir([-0.5, 0.25, 0]).scale(2.6)), "hot"); tag("남은 2p (π 결합에 쓰인다)", win(29, 37, () => v3(0, 2.9, 0)), "val");
  tag("180°", win(38, 45, () => v3(0, -1.2, 0)), "hot"); tag("남은 2p 두 개", win(38, 45, () => v3(0, 3.0, 0)), "val");
  tag("비공유 전자쌍", win(45.5, 56, () => v3(0.4, 3.1, 0)), "val");
  tag("107°", win(46, 50, () => v3(0, -2.9, -1.2)), "hot"); tag("104.5°", win(50.5, 56, () => v3(0, -3.0, 0)), "hot");
  NH.atomT = tag("", () => v3(-3.6, -0.6, 0), "dim");   // 로브·각도 이름과 겹치지 않게 옆에
}
function g4(id) {
  if (NH.g[id]) return NH.g[id];
  const mk = (fill) => (NH.g[id] = grp4(fill));
  if (id === "sp3") return mk((r) => { TETRA.forEach((d, j) => (hNode(0.25, d, HC[j], INFO.sp3).parent = r)); TETRA.forEach((d) => atomH(d, 2.06, r)); });
  if (id === "sp2") return mk((r) => { [Math.PI / 2, (7 * Math.PI) / 6, (11 * Math.PI) / 6].forEach((p, j) => (hNode(1 / 3, [Math.cos(p), Math.sin(p), 0], HC[j], INFO.sp2).parent = r)); leftP("z", r); });
  if (id === "sp") return mk((r) => { [[1, 0, 0], [-1, 0, 0]].forEach((d, j) => (hNode(0.5, d, HC[j], INFO.sp).parent = r)); ["y", "z"].forEach((k) => leftP(k, r)); });
  if (id === "nh3") return mk((r) => { NH3D.forEach((d, j) => (hNode(0.25, d, j ? HC[j] : C.lp, j ? INFO.sp3 : INFO.lp).parent = r)); NH3D.slice(1).forEach((d) => atomH(d, 1.91, r)); });
  if (id === "h2o") return mk((r) => { H2OD.forEach((d, j) => (hNode(0.25, d, j < 2 ? HC[j] : C.lp, j < 2 ? INFO.sp3 : INFO.lp).parent = r)); H2OD.slice(0, 2).forEach((d) => atomH(d, 1.81, r)); });
}
function updHyb(t, dt) {
  WT += dt;
  NH.row.setEnabled(t < 16); NH.row.getChildMeshes().forEach((m) => (m.visibility = 1 - smooth(15, 16, t)));
  // 섞이는 모습: 2s → sp³
  // 섞는 비율: θ = 0 (순수 2s) → θ = 60° (cos²θ = 1/4: sp³). 모양이 이어서 바뀐다
  const k = t >= 15 && t < 21 ? Math.round(smooth(15.6, 20, t) * 60) : -1;
  if (k !== NH.k) { if (NH.mfNode) NH.mfNode.dispose(); NH.mfNode = null; NH.k = k;
    if (k >= 0) { const th = (Math.PI / 3) * (k / 60); NH.mfNode = polarNode(Math.cos(th), Math.sin(th), HC[0], C.neg, INFO.sp3); } }
  const id = t < 21 ? null : t < 28 ? "sp3" : t < 37 ? "sp2" : t < 45 ? "sp" : t < 50 ? "nh3" : "h2o";
  if (id !== NH.id) { if (NH.id) g4(NH.id).setEnabled(false); if (id) g4(id).setEnabled(true); NH.id = id;
    const at = id === "nh3" ? ["#6f8cff", "N 질소"] : id === "h2o" ? ["#ff6a6a", "O 산소"] : [C.Cc, "C 탄소"]; NH.c.material = M(at[0], { e: 0.3, s: 0.5 }); NH.atomT.el.textContent = t < 16 ? "" : "가운데: " + at[1]; }
  if (id === "sp3") NH.g.sp3.getChildMeshes().forEach((m) => { if (m.name === "b") m.setEnabled(t > 23); });
  if (id) NH.g[id].rotation.y = 0.12 * Math.sin(WT * 0.4);
}
function graphHyb(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const F = "'Noto Sans KR', sans-serif", Y2s = 330, Y2p = 220, YH = 262;
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("에너지와 전자 배치", 14, 26);
  g.strokeStyle = "#7c8ea4"; g.fillStyle = "#7c8ea4"; g.lineWidth = 2; g.beginPath(); g.moveTo(22, 420); g.lineTo(22, 110); g.stroke(); g.beginPath(); g.moveTo(16, 118); g.lineTo(28, 118); g.lineTo(22, 104); g.fill();
  const bxs = (x, y, n, el, lab, col = "#9fb0c6", lpj = []) => { for (let j = 0; j < n; j++) { const bx = x + j * 32; g.strokeStyle = col; g.lineWidth = 1.5; g.strokeRect(bx, y, 30, 30); const e = el[j] || 0; if (e >= 1) arrow2(g, bx, y, true, lpj.includes(j) ? C.lp : "#ffd24a"); if (e >= 2) arrow2(g, bx, y, false, lpj.includes(j) ? C.lp : "#ffd24a"); } g.font = `14px ${F}`; g.fillStyle = "#9fb0c6"; g.textAlign = "center"; g.fillText(lab, x + (n * 32) / 2, y + 48); g.textAlign = "left"; };
  const col = (x, title, items) => { g.font = `16px ${F}`; g.fillStyle = "#dfe8f5"; g.textAlign = "center"; g.fillText(title, x + 48, 92); g.textAlign = "left"; items.forEach((a) => bxs(x, ...a)); };
  const prom = i === 1 ? smooth(9, 11.5, t) : i >= 1 ? 1 : 0;
  const ground = [[Y2s, 1, [2], "2s"], [Y2p, 3, [1, 1, 0], "2p"]];
  if (i <= 2) {
    col(40, "바닥 상태", ground);
    if (i >= 1) { col(190, "들뜬 상태", [[Y2s, 1, [prom > 0.5 ? 1 : 2], "2s"], [Y2p, 3, [1, 1, prom > 0.5 ? 1 : 0], "2p"]]); g.strokeStyle = "#ffd24a"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(222, Y2s); g.quadraticCurveTo(250, 270, 290, Y2p + 32); g.stroke(); g.setLineDash([]); g.font = `14px ${F}`; g.fillStyle = "#ffd24a"; g.fillText("승위", 250, 300); }
    if (i >= 2) col(345, "sp³ 혼성", [[YH, 4, [1, 1, 1, 1], "sp³ × 4 (같은 에너지)", C.pos]]);
    g.font = `14px ${F}`; g.fillStyle = "#9fb0c6"; g.fillText(i === 0 ? "홀전자 2개 → 결합 2개?" : i === 1 ? "홀전자 4개, 그러나 2s 와 2p 는 다르다" : "s 성질 25% · p 성질 75%", 40, 455);
    return;
  }
  const H = i === 3 ? [[YH + 6, 3, [1, 1, 1], "sp² × 3", C.pos], [Y2p - 20, 1, [1], "2p"]] : i === 4 ? [[YH + 10, 2, [1, 1], "sp × 2", C.pos], [Y2p - 20, 2, [1, 1], "2p × 2"]] : null;
  if (H) { col(40, "들뜬 상태", [[Y2s, 1, [1], "2s"], [Y2p, 3, [1, 1, 1], "2p"]]); col(270, i === 3 ? "sp² 혼성" : "sp 혼성", H); g.font = `14px ${F}`; g.fillStyle = "#9fb0c6"; g.fillText(i === 3 ? "s 성질 33% · 결합각 120°" : "s 성질 50% · 결합각 180°", 40, 455); return; }
  const n3 = t < 50; col(40, n3 ? "N: 2s² 2p³" : "O: 2s² 2p⁴", [[Y2s, 1, [2], "2s"], [Y2p, 3, n3 ? [1, 1, 1] : [2, 1, 1], "2p"]]);
  col(270, "sp³ 혼성", [[YH, 4, n3 ? [2, 1, 1, 1] : [2, 2, 1, 1], "sp³ × 4", C.pos, n3 ? [0] : [0, 1]]]);
  g.font = `14px ${F}`; g.fillStyle = C.lp; g.fillText(n3 ? "보라: 비공유 전자쌍 1개 → 결합 3개" : "보라: 비공유 전자쌍 2개 → 결합 2개", 40, 455);
}

// ═════════════════════════ ⑤ 시그마 결합과 파이 결합 (심화) ═════════════════════════
const NB = { g: {} }, SC5 = 1.5;
const HD = [8, 6, 4.6, 3.6, 2.8, 2.1, 1.4];   // H₂ 핵 사이 거리(a₀)
const h2opt = (d, lvl) => ({ frac: 0.68, terms: [{ n: 1, k: "s", Z: 1.24, at: [-d / 2, 0, 0] }, { n: 1, k: "s", Z: 1.24, at: [d / 2, 0, 0] }], ext: Math.max(5, d / 2 + 3.6), N: 60, lvl });
const sCH = (f, dist = 2.06) => ({ terms: [...hyb(f, [0, 0, 1], ZC), { n: 1, k: "s", Z: 1.2, at: [0, 0, dist], c: 0.85 }], ext: 4.6, N: 56 });
const RING = [0, 1, 2, 3, 4, 5].map((i) => [2.63 * Math.cos((i * Math.PI) / 3), 2.63 * Math.sin((i * Math.PI) / 3), 0]);
const B5 = {
  hf: { terms: [{ n: 2, k: "x", Z: 5.2, c: 0.62 }, { n: 1, k: "s", Z: 1.0, at: [1.73, 0, 0], c: 0.8 }], ext: 4.8, N: 60 },
  ch3: sCH(0.25), ch2: sCH(1 / 3), ch1: sCH(0.5, 2.0),
  cc2: { terms: [...hyb(1 / 3, [1, 0, 0], ZC, [-1.265, 0, 0]), ...hyb(1 / 3, [-1, 0, 0], ZC, [1.265, 0, 0])], ext: 4.6, N: 60 },
  pi2: { terms: [{ n: 2, k: "z", Z: ZC, at: [-1.265, 0, 0] }, { n: 2, k: "z", Z: ZC, at: [1.265, 0, 0] }], ext: 4.6, N: 60 },
  cc1: { terms: [...hyb(0.5, [1, 0, 0], ZC, [-1.135, 0, 0]), ...hyb(0.5, [-1, 0, 0], ZC, [1.135, 0, 0])], ext: 4.6, N: 60 },
  piy: { terms: [{ n: 2, k: "y", Z: ZC, at: [-1.135, 0, 0] }, { n: 2, k: "y", Z: ZC, at: [1.135, 0, 0] }], ext: 4.6, N: 60 },
  piz: { terms: [{ n: 2, k: "z", Z: ZC, at: [-1.135, 0, 0] }, { n: 2, k: "z", Z: ZC, at: [1.135, 0, 0] }], ext: 4.6, N: 60 },
  bz: { terms: RING.map((at) => ({ n: 2, k: "z", Z: ZC, at })), ext: 6.4, N: 66 },
  pz: { terms: [{ n: 2, k: "z", Z: ZC }], ext: 4.4, N: 56 },
};
const B5F = { ch3: 0.5, ch2: 0.5, ch1: 0.5, cc2: 0.55, cc1: 0.55 };   // σ(C–H, C–C)는 로브가 여럿 모여 있어 더 안쪽 면이라야 하나하나 보인다
for (const k in B5) B5[k].frac = B5F[k] ?? 0.68;   // 교과서 그림처럼 날씬한 로브: 68% 면
const PIP = "#ff6fb5", PIN = "#9be15d";   // π 의 두 위상(σ 의 주황·파랑과 구별)
const ST_5 = [
  { n: "H₂: 1s 와 1s 의 정면 겹침", t0: 0, d: H`수소 원자 두 개가 다가가면 1s 오비탈이 <b>정면으로 겹친다</b>. 두 파동 함수가 더해져 원자핵 사이에 전자가 모이고, 이 전자가 두 원자핵을 함께 끌어당긴다. 결합 축을 따라 겹치는 결합이 <b>시그마(σ) 결합</b>이다.` },
  { n: "HF: 1s 와 2p 의 σ 결합", t0: 10, d: H`플루오린의 2p 오비탈 하나가 수소의 1s 와 축을 따라 겹쳐 σ 결합을 만든다. 같은 부호(주황)끼리 겹친 두 핵 사이가 크게 부푼다. 플루오린은 전기 음성도가 커서 공유 전자쌍이 플루오린 쪽으로 치우친다(극성 공유 결합).` },
  { n: "CH₄: sp³ 와 1s 의 σ 결합", t0: 18, d: H`탄소의 sp³ 혼성 오비탈 네 개가 수소 네 개의 1s 와 각각 σ 결합을 이룬다. 네 결합은 모양과 세기가 같고 정사면체로 뻗는다.` },
  { n: "C₂H₄: σ 결합 + π 결합", t0: 26, d: H`에텐의 두 탄소는 sp² 끼리 σ 결합(축 위)을 하고, 남은 2p 오비탈이 <b>나란히 옆으로 겹쳐</b> 축의 위아래에 <b>파이(π) 결합</b>을 만든다. 한쪽을 돌리면 p 오비탈이 어긋나 π 결합이 끊어진다 — 그래서 이중 결합은 자유롭게 회전하지 못한다.` },
  { n: "C₂H₂: σ 결합 + π 결합 2개", t0: 38, d: H`에타인의 삼중 결합은 sp 끼리의 σ 결합 하나와, 서로 수직인 π 결합 둘로 되어 있다. 두 π 결합이 합쳐지면 축을 둘러싼 원통 모양이 된다. 결합이 많을수록 짧고 강하다.` },
  { n: "벤젠: 고리 전체에 퍼진 π 전자", t0: 46, d: H`벤젠의 탄소 6개는 모두 sp² 이고, 남은 2p 오비탈 6개가 이웃과 고루 겹친다. π 전자는 한 결합에 묶이지 않고 고리 위아래 전체에 <b>퍼져 있다(비편재화)</b>. 그래서 여섯 C–C 결합의 길이가 모두 139 pm 로 같다.` }];
const CAM_5 = [[v3(0, 0, 0), 26, -Math.PI / 2 - 0.2, 1.25], [v3(1.2, 0, 0), 18, -Math.PI / 2 - 0.35, 1.2], [v3(0, 0, 0), 20, -Math.PI / 2 - 0.45, 1.2], [v3(0, 0, 0), 22, -Math.PI / 2 - 0.55, 1.12], [v3(0, 0, 0), 22, -Math.PI / 2 - 0.5, 1.15], [v3(0, 0, 0), 24, -Math.PI / 2 - 0.3, 0.85]];
const BP = (a) => v3(a[0] * SC5, a[2] * SC5, a[1] * SC5);   // 화학 a₀ → 화면
function oN(key, o, pos = [0, 0, 0], d, opt = {}) { const nd = orbNode(key, o, SC5, BP(pos), opt); if (d) nd.rotationQuaternion = upTo(bdir(d), new B.Quaternion()); return nd; }
const atomB = (p, col, d, info, root) => { const b = ball(d, BP(p), M(col, { e: 0.28, s: 0.5 }), info); b.parent = root; return b; };
const stick = (a, b, root) => { const w = wire([BP(a), BP(b)], 0.09, M("#8f98bd", { e: 0.2 })); w.parent = root; return w; };
function grp5(id, fill) { if (NB.g[id]) return NB.g[id]; const root = new B.TransformNode("g5", scene); root.setEnabled(false); NB.g[id] = root; fill(root); return root; }
function chGroup(f, key, cAt, dirs, root, dist = 2.06) { dirs.forEach((d) => { const nd = oN(key, B5[key], cAt, d, { info: INFO.sigma, alpha: 0.72 }); nd.parent = root; const n = Math.hypot(...d); atomB([cAt[0] + (d[0] / n) * dist, cAt[1] + (d[1] / n) * dist, cAt[2] + (d[2] / n) * dist], C.H, 0.5, INFO.hatom, root); }); }
function lay5(i) {
  if (i === 0) return grp5("h2", (r) => { NB.hA = atomB([0, 0, 0], C.H, 0.45, INFO.hatom, r); NB.hB = atomB([0, 0, 0], C.H, 0.45, INFO.hatom, r); NB.h2f = []; });
  if (i === 1) return grp5("hf", (r) => { oN("hf", B5.hf, [0, 0, 0], null, { info: INFO.sigma, alpha: 0.75 }).parent = r; atomB([0, 0, 0], "#9be36a", 0.6, INFO.fatom, r); atomB([1.73, 0, 0], C.H, 0.45, INFO.hatom, r); });
  if (i === 2) return grp5("ch4", (r) => { atomB([0, 0, 0], C.Cc, 0.55, INFO.catom, r); chGroup(0.25, "ch3", [0, 0, 0], TETRA, r); });
  if (i === 3) return grp5("c2h4", (r) => {
    const A = [-1.265, 0, 0], Bc = [1.265, 0, 0];
    oN("cc2", B5.cc2, [0, 0, 0], null, { info: INFO.sigma, alpha: 0.72 }).parent = r; NB.pi2 = oN("pi2", B5.pi2, [0, 0, 0], null, { info: INFO.pi, alpha: 0.6, pc: PIP, nc: PIN }); NB.pi2.parent = r;
    atomB(A, C.Cc, 0.55, INFO.catom, r); chGroup(1 / 3, "ch2", A, [[-0.5, 0.866, 0], [-0.5, -0.866, 0]], r);
    NB.pA = oN("pz", B5.pz, A, null, { info: INFO.c2p, alpha: 0.6, pc: PIP, nc: PIN }); NB.pA.parent = r;
    const piv = new B.TransformNode("piv", scene); piv.parent = r; piv.position.copyFrom(BP(Bc)); NB.piv = piv;
    const sub = new B.TransformNode("sub", scene); sub.parent = piv; sub.position.copyFrom(BP(Bc).scale(-1));
    atomB(Bc, C.Cc, 0.55, INFO.catom, sub); chGroup(1 / 3, "ch2", Bc, [[0.5, 0.866, 0], [0.5, -0.866, 0]], sub);
    NB.pB = oN("pz", B5.pz, Bc, null, { info: INFO.c2p, alpha: 0.6, pc: PIP, nc: PIN }); NB.pB.parent = sub;
  });
  if (i === 4) return grp5("c2h2", (r) => {
    const A = [-1.135, 0, 0], Bc = [1.135, 0, 0];
    oN("cc1", B5.cc1, [0, 0, 0], null, { info: INFO.sigma, alpha: 0.72 }).parent = r;
    ["piy", "piz"].forEach((k) => (oN(k, B5[k], [0, 0, 0], null, { info: INFO.pi, alpha: 0.55, pc: PIP, nc: PIN }).parent = r));
    atomB(A, C.Cc, 0.55, INFO.catom, r); atomB(Bc, C.Cc, 0.55, INFO.catom, r); chGroup(0.5, "ch1", A, [[-1, 0, 0]], r, 2.0); chGroup(0.5, "ch1", Bc, [[1, 0, 0]], r, 2.0);
  });
  if (i === 5) return grp5("bz", (r) => {
    RING.forEach((p, j) => { const q = RING[(j + 1) % 6], h = [p[0] * 1.78, p[1] * 1.78, 0]; stick(p, q, r); stick(p, h, r); atomB(p, C.Cc, 0.5, INFO.catom, r); atomB(h, C.H, 0.42, INFO.hatom, r); });
    NB.bp = RING.map((p) => { const nd = oN("pz", B5.pz, p, null, { info: INFO.c2p, alpha: 0.6, pc: PIP, nc: PIN }); nd.parent = r; return nd; });
    NB.bz = oN("bz", B5.bz, [0, 0, 0], null, { info: INFO.ring, alpha: 0.6, pc: PIP, nc: PIN }); NB.bz.parent = r;
  });
}
function buildBond() {
  sweep(); setGlow(); NB.g = {}; NB.cur = -1; NB.hk = -1;
  NB.lv = isoGet("h2_" + HD[HD.length - 1], h2opt(HD[HD.length - 1])).lvl;
  HD.forEach((d) => prefetch("h2_" + d, h2opt(d, NB.lv))); ["hf", "ch3", "ch2", "cc2", "pi2", "cc1", "piy", "piz", "ch1", "bz"].forEach((k) => prefetch(k, B5[k])); 
  tag("σ 결합: 핵 사이에 전자가 모인다", win(6.5, 10, () => v3(0, 3.6, 0)), "hot");
  tag("F", win(10, 18, () => v3(-0.6, -1.1, 0)), "val"); tag("H", win(10, 18, () => BP([1.73, 0, 0]).add(v3(0.4, -1.0, 0))), "val"); tag("σ 결합", win(11, 18, () => BP([1.0, 0, 0]).add(v3(0, 2.4, 0))), "hot");
  tag("σ 결합 4개", win(19, 26, () => v3(0, 5.0, 0)), "hot");
  tag("π 결합 (위)", win(26.5, 30.5, () => v3(0, 3.8, 0)), "hot"); tag("σ 결합 (축)", win(26.5, 30.5, () => v3(0, -1.0, -1.4)), "val");
  NB.tw = tag("", () => (TL.t >= 30 && TL.t < 38 ? v3(0, 4.6, 0) : null), "hot");
  tag("π 결합 2개", win(39, 46, () => v3(0, 4.0, 0)), "hot"); tag("σ 결합", win(39, 46, () => v3(0, -0.9, -1.4)), "val");
  tag("p 오비탈 6개", win(46.5, 50, () => v3(0, 4.8, 0)), "hot"); tag("고리 위아래에 퍼진 π 전자", win(51, 56, () => v3(0, 4.6, 0)), "hot");
}
const twist = (t) => (t < 30 ? 0 : t < 34 ? smooth(30, 34, t) : t < 36 ? 1 : 1 - smooth(36, 38, t)) * (Math.PI / 2);
const h2d = (t) => lerp(HD[0], HD[HD.length - 1], smooth(0.5, 6.5, t));
function updBond(t, dt) {
  WT += dt; const i = stageIdx(t);
  if (i !== NB.cur) { if (NB.cur >= 0 && NB.g[["h2", "hf", "ch4", "c2h4", "c2h2", "bz"][NB.cur]]) NB.g[["h2", "hf", "ch4", "c2h4", "c2h2", "bz"][NB.cur]].setEnabled(false); lay5(i).setEnabled(true); NB.cur = i; }
  if (i === 0) {
    const d = h2d(t); let k = 0; for (let j = 0; j < HD.length; j++) if (Math.abs(HD[j] - d) < Math.abs(HD[k] - d)) k = j;
    if (k !== NB.hk) { if (NB.h2n) NB.h2n.dispose(); NB.h2n = oN("h2_" + HD[k], h2opt(HD[k], NB.lv), [0, 0, 0], null, { info: INFO.sigma, alpha: 0.72 }); NB.h2n.parent = NB.g.h2; NB.hk = k; }
    NB.hA.position.copyFrom(BP([-HD[k] / 2, 0, 0])); NB.hB.position.copyFrom(BP([HD[k] / 2, 0, 0]));
  }
  if (i === 3) { const th = twist(t); NB.piv.rotation.x = th; const c2 = Math.cos(th) ** 2; NB.pi2.fade(th < 0.02 ? 1 : c2 * 0.9); NB.pA.fade(th > 0.02 ? 1 - c2 * 0.6 : 0); NB.pB.fade(th > 0.02 ? 1 - c2 * 0.6 : 0); NB.tw.el.textContent = `돌린 각 ${Math.round((th * 180) / Math.PI)}° — ${th > 1.3 ? "p 오비탈이 수직: π 결합이 끊어졌다" : th > 0.05 ? "p 오비탈이 어긋난다" : "π 결합이 다시 생긴다"}`; }
  if (i === 5) { const k = smooth(49.5, 51.5, t); NB.bp.forEach((n) => n.fade(1 - k)); NB.bz.fade(k); NB.g.bz.rotation.y = 0.15 * WT; }
  else if (NB.g[["h2", "hf", "ch4", "c2h4", "c2h2", "bz"][i]] && i !== 3) NB.g[["h2", "hf", "ch4", "c2h4", "c2h2", "bz"][i]].rotation.y = i === 0 ? 0 : 0.15 * Math.sin(WT * 0.4);
}
const BONDS = [["H–H", 1, 74, 436, [0]], ["H–F", 1, 92, 567, [1]], ["C–H", 1, 109, 413, [2]], ["C–C", 1, 154, 348, [4]], ["C=C", 2, 134, 614, [3, 4]], ["C≡C", 3, 120, 839, [4]], ["벤젠 C–C", 1.5, 139, 518, [5]]];
function graphBond(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const F = "'Noto Sans KR', sans-serif", L = 70, R = W - 16, T = 78, Bm = Hh - 64;
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5";
  if (i === 0) {
    g.fillText("H₂ 의 퍼텐셜 에너지", 14, 26);
    const De = 436, a = 1.94, re = 74, E = (r) => De * ((1 - Math.exp((-a * (r - re)) / 100)) ** 2 - 1);
    const A = axes(g, W, Hh, L, R, T, Bm, 30, 450, -480, 250, [[74, "74"], [200, "200"], [300, "300"], [400, "400 pm"]], [[-436, "−436"], [0, "0"], [200, "200"]], "핵 사이 거리", null);
    curve(g, (r) => Math.min(250, E(r)), 40, 450, A.X, A.Y, "#7fe7ff", 3.5, 300);
    const r = h2d(t) * 52.9; g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(r), A.Y(Math.min(250, E(r))), 7, 0, 2 * Math.PI); g.fill();
    g.setLineDash([6, 5]); g.strokeStyle = "#ffd24a"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(A.X(74), T); g.lineTo(A.X(74), Bm); g.stroke(); g.setLineDash([]);
    g.font = `15px ${F}`; g.fillStyle = "#ffd24a"; g.fillText("결합 길이 74 pm · 결합 에너지 436 kJ/mol", 14, 52); g.fillStyle = "#9fb0c6"; g.fillText("에너지 (kJ/mol)", R - 130, T + 4); return;
  }
  if (i === 3) {
    g.fillText("C=C 를 비틀 때 드는 에너지", 14, 26);
    const A = axes(g, W, Hh, L, R, T, Bm, 0, 90, 0, 300, [[0, "0°"], [30, "30°"], [60, "60°"], [90, "90°"]], [[0, "0"], [100, "100"], [200, "200"], [300, "300"]], "돌린 각", null);
    curve(g, (x) => 264 * Math.sin((x * Math.PI) / 180) ** 2, 0, 90, A.X, A.Y, "#ffc94a", 3.5, 200);
    const th = (twist(t) * 180) / Math.PI; g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(th), A.Y(264 * Math.sin((th * Math.PI) / 180) ** 2), 7, 0, 2 * Math.PI); g.fill();
    g.font = `15px ${F}`; g.fillStyle = "#ffc94a"; g.fillText("π 결합이 끊어지는 데 약 264 kJ/mol", 14, 52); g.fillStyle = "#9fb0c6"; g.fillText("kJ/mol", L + 10, T + 4); return;
  }
  g.fillText("결합의 길이와 세기", 14, 26); g.font = `14px ${F}`; g.fillStyle = "#9fb0c6"; g.fillText("막대: 결합 에너지(kJ/mol) · 오른쪽: 결합 길이", 14, 50);
  const x0 = 120, xw = 260, rowH = 46;
  BONDS.forEach(([nm, ord, len, E, st], j) => { const y = 86 + j * rowH, on = st.includes(i);
    g.fillStyle = on ? "rgba(127,231,255,.12)" : "transparent"; g.fillRect(8, y - 6, W - 16, rowH - 6);
    g.font = `${on ? "bold " : ""}17px ${F}`; g.fillStyle = on ? "#fff" : "#9fb0c6"; g.fillText(nm, 16, y + 22);
    g.fillStyle = on ? "#ffd24a" : "rgba(255,210,74,.35)"; g.fillRect(x0, y + 6, (E / 900) * xw, 20); g.font = `14px ${F}`; g.fillStyle = on ? "#fff" : "#9fb0c6"; g.fillText(String(E), x0 + (E / 900) * xw + 6, y + 21); g.fillText(`${len} pm`, W - 70, y + 21); });
}

// ═════════════════════════ 설명(누른 것) ═════════════════════════
const INFO = {
  nucleus: H`<b>원자핵</b> — 양성자와 중성자가 모인 곳. 원자 지름의 약 10만분의 1밖에 안 되어, 실제 크기로는 점으로도 보이지 않는다.`,
  electron: H`<b>전자</b> — 보어 모형에서는 정해진 궤도를 도는 알갱이였다. 양자 역학에서는 위치를 재기 전까지 어디에 있는지 확률로만 말할 수 있다.`,
  bohr: H`<b>보어 궤도</b> — 수소의 가장 안쪽 궤도, 반지름 $a_0 = 0.529$ Å. 보어 모형은 수소의 선 스펙트럼을 맞혔지만 전자가 왜 그 궤도에만 있는지는 설명하지 못했다.`,
  b90: H`<b>90% 경계면</b> — 이 공 안에서 전자를 발견할 확률이 90%이다. 1s 오비탈은 반지름 약 $2.6\,a_0 = 1.4$ Å.`,
  shell: H`<b>반지름 $a_0$ 인 껍질</b> — 노란 점은 핵에서 거리가 $a_0$ 근처인 점이다. 같은 두께의 껍질 가운데 이 껍질에 점이 가장 많다.`,
  slice: H`<b>자른 면의 밝기</b> — 핵에서 거리 $r$ 인 곳에서 전자를 발견할 확률($r^2|\psi|^2$, 오른쪽 지름 방향 분포와 같은 양)이 클수록 밝다. 색은 파동 함수의 부호, 어두운 고리는 마디($\psi = 0$)이다.`,
  hatom: H`<b>수소 원자핵</b> — 실제 원자핵은 훨씬 작다. 결합 길이를 보이려고 공으로 그렸다.`,
  catom: H`<b>탄소 원자핵</b> — 1s 전자 2개는 원자핵에 아주 가까이 있어 그리지 않았다. 결합에 쓰이는 것은 바깥 2s·2p 전자 4개(원자가 전자)이다.`,
  fatom: H`<b>플루오린 원자핵</b> — 플루오린은 전기 음성도가 가장 큰 원소(4.0)이다.`,
  c2s: H`<b>탄소의 2s 오비탈</b> — 공 모양. 바깥 껍질 안쪽에 작은 구형 마디가 있다.`,
  c2p: H`<b>2p 오비탈</b> — 아령 모양. 혼성에 쓰이지 않고 남은 p 오비탈은 옆으로 겹쳐 π 결합을 만든다.`,
  sp3: H`<b>sp³ 혼성 오비탈</b> — $\tfrac12\,\psi_{2s} + \tfrac{\sqrt3}{2}\,\psi_{2p}$. s 성질 25%, p 성질 75%. 큰 로브가 결합하는 쪽을 향한다.`,
  sp2: H`<b>sp² 혼성 오비탈</b> — $\tfrac{1}{\sqrt3}\,\psi_{2s} + \sqrt{\tfrac23}\,\psi_{2p}$. s 성질 33%. 세 개가 한 평면에서 120°.`,
  sp: H`<b>sp 혼성 오비탈</b> — $\tfrac{1}{\sqrt2}\,(\psi_{2s} \pm \psi_{2p})$. s 성질 50%. 두 개가 180°.`,
  lp: H`<b>비공유 전자쌍이 든 오비탈</b> — 결합하지 않는 전자 2개가 들어 있다. 원자핵 하나에만 끌려 결합 전자쌍보다 넓게 퍼지고, 결합을 더 세게 밀어낸다.`,
  sigma: H`<b>σ 결합</b> — 두 오비탈이 결합 축을 따라 정면으로 겹친 결합. 축을 중심으로 돌려도 겹침이 변하지 않는다. 모든 단일 결합은 σ 결합이다.`,
  pi: H`<b>π 결합</b> — 나란한 p 오비탈이 옆으로 겹친 결합. 결합 축의 위아래(앞뒤)에 전자가 있고, 축 위에는 마디면이 있다. 이중 결합 = σ + π, 삼중 결합 = σ + π + π.`,
  ring: H`<b>벤젠의 π 전자 고리</b> — p 오비탈 6개가 모두 같은 부호로 겹친 가장 낮은 에너지의 π 분자 오비탈. 전자 6개가 고리 전체에 퍼져 있다.`,
};

// ═════════════════════════ 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const ADV = `<p class="adv">심화 — 고등학교 교육과정 밖(대학 일반화학) 내용입니다.</p>`;
const phaseLg = lg([[C.pos, "ψ > 0"], [C.neg, "ψ < 0"]]);
const obtn = (n, k) => `<button type="button" data-o="${n},${k}">${otxt(n, k)}</button>`;
const TABS = {
  cloud: { name: "① 보어 모형에서 오비탈로", unit: "s", build: buildCloud, update: updCloud, dur: 44, stages: ST_1, cam: CAM_1[0], onStage: (i) => camTo(...CAM_1[i]), graph: graphCloud,
    ui: (t, i) => hlRows("ctab", i, (s) => s),
    meter: (t) => (t < 8 ? ["궤도 반지름", "0.53 Å"] : ["찍은 전자의 위치", `${(N1.n || 0).toLocaleString()}개`]),
    panel: () => `<section class="card"><h2>보어 모형에서 오비탈로</h2>
      <p>수소 원자의 전자 하나가 어디에 있는지 살펴본다. 보어 모형의 <b>궤도</b>는 양자 역학에서 <b>오비탈</b>(전자를 발견할 확률 분포)로 바뀌었다.</p>${lg([["#7fe7ff", "전자의 위치(점)"], ["#ffb347", "보어 궤도"], [C.nuc, "원자핵"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>보어 모형과 현대 원자 모형</h3><table class="cmp" id="ctab"><tr><th></th><th>보어 모형 (1913)</th><th>현대 원자 모형 (1926~)</th></tr>
        <tr data-s="0"><td>전자의 위치</td><td>정해진 원 궤도 위</td><td>확률로만 알 수 있다</td></tr>
        <tr data-s="2"><td>그림</td><td>궤도(선)</td><td>오비탈(전자 구름)</td></tr>
        <tr data-s="3"><td>크기</td><td>궤도 반지름</td><td>90% 경계면</td></tr>
        <tr data-s="4"><td>$a_0$ 의 뜻</td><td>궤도 반지름</td><td>전자를 가장 찾기 쉬운 거리</td></tr></table></section>
      ${eqCard("식", [[H`\psi_{1s}(r) = \frac{1}{\sqrt{\pi a_0^3}}\, e^{-r/a_0}`, "수소 1s 오비탈의 파동 함수"], [H`|\psi|^2 = \text{그 점 근처에서 전자를 발견할 확률 밀도}`, "보른의 확률 해석"], [H`P(r) = 4\pi r^2 |\psi|^2`, "거리 r 인 얇은 껍질 전체에서 발견할 확률 — r = a₀ 에서 가장 크다"], [H`a_0 = 0.529\ \text{Å} = 52.9\ \text{pm}`, "보어 반지름"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("슈뢰딩거 방정식 (1926)", "슈뢰딩거는 전자를 파동으로 보고 파동 함수 ψ 를 구하는 방정식을 세웠다. 수소 원자에 대해 풀면 에너지 준위가 보어 모형과 같게 나오고, 오비탈의 모양까지 저절로 나온다(1933 노벨상).")}
        ${fact("보른의 확률 해석 (1926)", "보른은 파동 함수의 제곱 |ψ|² 이 전자를 발견할 확률을 나타낸다고 해석했다. 아인슈타인은 ‘신은 주사위 놀이를 하지 않는다’며 반대했지만, 지금까지 모든 실험이 이 해석과 맞는다(1954 노벨상).")}
        ${fact("하이젠베르크의 불확정성 원리 (1927)", "전자의 위치와 운동량을 동시에 정확히 알 수는 없다. 위치를 정확히 잴수록 운동량은 흐려진다. 그래서 전자가 정해진 궤도를 따라 돈다고 말할 수 없다.")}
        ${fact("‘오비탈’이라는 이름", "1932년 멀리켄이 ‘궤도(orbit)와 비슷한 것’이라는 뜻으로 orbital 이라 불렀다. 우리말로는 ‘궤도 함수’라고도 한다.")}
        ${fact("이 탭의 점은 어떻게 찍었나", "1s 오비탈의 확률 분포를 그대로 따르도록 컴퓨터로 위치 30,000개를 뽑았다. 거리 r 은 확률 4r²e^(−2r) 을 따르고 방향은 고르다.")}
      </section>
      ${selCard}` },
  spd: { name: "② s·p·d 오비탈", unit: "s", build: buildSpd, update: updSpd, dur: 44, stages: ST_2, cam: CAM_2[0], onStage: (i) => { if (!NS.sel) { const c = CAM_2[i]; camTo(c[0], fitR(c[1], i === 1 ? 1.2 : 1.6), c[2], c[3]); } }, graph: graphSpd, bind: bindSpd,
    ui: (t, i) => hlRows("qtab", NS.sel ? -1 : i, (s) => s),
    meter: (t) => { if (!NS.sel && stageIdx(t) === 4) return ["n = 3", "오비탈 9개 · 전자 18개"]; const [n, k] = NS.sel || MAIN2[stageIdx(t)], l = LK[k]; return [otxt(n, k), `마디 ${n - 1}개 (구형 ${n - l - 1} · 면 ${l})`]; },
    panel: () => `<section class="card"><h2>s·p·d 오비탈</h2>
      <p>오비탈은 세 양자수로 정해진다. <b>주양자수</b> $n$ 은 크기와 에너지, <b>방위 양자수</b> $l$ 은 모양, <b>자기 양자수</b> $m_l$ 은 방향을 정한다. 면은 확률 90%의 경계이다.</p>${phaseLg}</section>
      <section class="card"><h3>오비탈 고르기</h3>
        <div class="man"><span style="min-width:22px">s</span>${[1, 2, 3, 4].map((n) => obtn(n, "s")).join("")}</div>
        <div class="man"><span style="min-width:22px">p</span>${[2, 3].map((n) => PK.map((k) => obtn(n, k)).join("")).join("")}</div>
        <div class="man"><span style="min-width:22px">d</span>${DK.map((k) => obtn(3, k)).join("")}</div>
        <div class="man"><button type="button" id="cutB">반으로 잘라 보기</button><button type="button" id="cloudB">점 구름</button><button type="button" id="sliceB">단면의 확률 밀도</button></div>
        <div id="oSel" class="eq" style="font-size:13.5px;line-height:1.8"></div></section>
      <section class="card"><h3>지름 방향 분포</h3><canvas id="graph" class="gr" width="500" height="400"></canvas><p style="font-size:12.5px">거리 r 인 얇은 껍질에서 전자를 발견할 확률 $r^2 R(r)^2$. 같은 n 에서는 s 가 핵 가까이까지 파고든다.</p></section>
      ${stagesCard()}
      <section class="card"><h3>양자수</h3><table class="cmp" id="qtab"><tr><th>양자수</th><th>값</th><th>정하는 것</th></tr>
        <tr data-s="0"><td>주양자수 $n$</td><td>1, 2, 3, …</td><td>크기, 에너지 (전자 껍질 K, L, M, …)</td></tr>
        <tr data-s="2"><td>방위 양자수 $l$</td><td>0, 1, …, $n-1$</td><td>모양: $l$ = 0 s, 1 p, 2 d, 3 f</td></tr>
        <tr data-s="3"><td>자기 양자수 $m_l$</td><td>$-l, \\dots, 0, \\dots, +l$</td><td>방향 → 오비탈 $2l+1$ 개</td></tr>
        <tr data-s="4"><td>스핀 자기 양자수 $m_s$</td><td>$+\\tfrac12,\\ -\\tfrac12$</td><td>오비탈 하나에 전자 2개</td></tr></table></section>
      <section class="card"><h3>전자 껍질과 오비탈의 수</h3><table class="cmp pt"><tr><th>껍질</th><th>$n$</th><th>오비탈</th><th>오비탈 수 $n^2$</th><th>최대 전자 수 $2n^2$</th></tr>
        <tr><td>K</td><td>1</td><td>1s</td><td>1</td><td>2</td></tr><tr><td>L</td><td>2</td><td>2s 2p</td><td>1 + 3 = 4</td><td>8</td></tr><tr><td>M</td><td>3</td><td>3s 3p 3d</td><td>1 + 3 + 5 = 9</td><td>18</td></tr><tr><td>N</td><td>4</td><td>4s 4p 4d 4f</td><td>16</td><td>32</td></tr></table></section>
      <section class="card"><h3>관련된 사실</h3>
        ${fact("s, p, d, f 라는 이름", "원자의 선 스펙트럼에서 선의 모양을 부르던 sharp(날카로운), principal(주된), diffuse(퍼진), fundamental(기본) 의 첫 글자이다.")}
        ${fact("마디의 수", "오비탈의 마디는 모두 $n-1$ 개이다. 그중 $l$ 개는 원자핵을 지나는 면(또는 원뿔)이고, 나머지 $n-l-1$ 개는 공 모양이다. 마디가 많을수록 에너지가 높다 — 줄의 정상파와 같다.")}
        ${fact("$p_x, p_y, p_z$ 와 $m_l$", "$m_l = 0$ 은 $p_z$ 이다. $m_l = \\pm1$ 인 두 오비탈은 복소수 파동 함수라서, 이 둘을 더하고 빼 실수로 만든 것이 $p_x, p_y$ 이다. 그래서 $p_x$ 를 $m_l = 1$ 이라고 짝지을 수는 없다.")}
        ${fact("수소에서는 2s 와 2p 의 에너지가 같다", "전자가 하나뿐인 수소에서는 에너지가 $n$ 으로만 정해진다($E_n = -13.6/n^2$ eV). 전자가 여럿이면 s 가 핵 가까이 파고들어 p 보다, p 가 d 보다 에너지가 낮아진다.")}
        ${fact("이 탭의 면은 어떻게 그렸나", "수소 원자의 파동 함수를 3차원 격자(약 18만 점)에서 계산하고, 확률이 큰 곳부터 90%를 모으는 $|\\psi|$ 값의 등위면을 마칭 사면체 방법으로 그렸다.")}
      </section>
      ${selCard}` },
  config: { name: "③ 전자 배치", unit: "s", build: buildCfg, update: updCfg, dur: 56, stages: ST_3, cam: CAM_3[0], onStage: (i) => camTo(...CAM_3[i]), graph: graphCfg, bind: bindCfg,
    ui: (t, i) => hlRows("rtab", NE.pick ? -1 : i, (s) => s),
    meter: (t) => { const s = st3(t); return ["홀전자", `${unpaired(boxes(counts(s.Z, s.exc)))}개`]; },
    panel: () => `<section class="card"><h2>전자 배치</h2>
      <p>전자가 여럿인 원자에서 전자가 오비탈에 들어가는 규칙을 본다. 오른쪽 그림의 칸이 오비탈, 화살표가 전자(스핀 ↑, ↓)이다. 3D 화면은 전자 하나마다 800개의 점으로 찍은 전자 구름이다(껍질 사이의 크기 비는 슬레이터 규칙의 유효 핵전하로 계산하고, 가장 바깥 껍질이 화면에 맞도록 원소마다 확대·축소했다).</p>${lg([[C.sh[0], "K 껍질 (n=1)"], [C.sh[1], "L (n=2)"], [C.sh[2], "M (n=3)"], [C.sh[3], "N (n=4)"], ["#ffd24a", "방금 들어간 전자"]])}</section>
      <section class="card"><h3>원소 고르기</h3><div class="man el">${EL.map((s, i) => `<button type="button" data-z="${i + 1}">${s}${i === 23 || i === 28 ? "*" : ""}</button>`).join("")}</div><p style="font-size:12px;color:var(--dim)">* 쌓음 원리의 예외</p></section>
      <section class="card"><h3>오비탈의 에너지와 전자</h3><canvas id="graph" class="gr" width="500" height="470"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>세 가지 규칙</h3><table class="cmp" id="rtab"><tr><th>규칙</th><th>내용</th><th>어기면</th></tr>
        <tr data-s="0"><td>쌓음 원리</td><td>에너지가 낮은 오비탈부터 채운다</td><td>들뜬 상태</td></tr>
        <tr data-s="1"><td>파울리 배타 원리</td><td>오비탈 하나에 전자 2개, 스핀은 반대</td><td>있을 수 없다</td></tr>
        <tr data-s="2"><td>훈트 규칙</td><td>같은 에너지의 오비탈에는 홀전자가 많게</td><td>들뜬 상태</td></tr></table></section>
      ${eqCard("채우는 순서", [[H`1s < 2s < 2p < 3s < 3p < 4s < 3d < 4p`, "전자가 여럿인 원자의 오비탈 에너지 순서 ($n + l$ 이 작은 것부터, 같으면 $n$ 이 작은 것부터)"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("파울리 배타 원리 (1925)", "파울리는 한 원자 안에서 네 양자수 $n, l, m_l, m_s$ 가 모두 같은 전자는 둘일 수 없다고 했다. 그래서 오비탈 하나에는 스핀이 반대인 전자 2개까지만 들어간다(1945 노벨상).")}
        ${fact("훈트 규칙 (1927)", "훈트는 원자의 스펙트럼을 분석해, 에너지가 같은 오비탈에서는 전자가 될 수 있는 한 따로따로, 같은 스핀으로 들어간다는 것을 찾았다. 같은 오비탈에 두 전자가 있으면 서로 밀어내는 에너지가 커지기 때문이다.")}
        ${fact("주기율표와 전자 배치", "주기율표의 1·2족은 s, 13~18족은 p, 3~12족은 d 오비탈이 채워지는 원소들이다(s·p·d 구역). 같은 족 원소는 원자가 전자의 배치가 같아서 성질이 비슷하다.")}
        ${fact("산소는 자석에 붙는다", "산소 분자는 홀전자 2개를 가져 액체 산소를 자석 사이에 부으면 달라붙는다. 홀전자가 있는 물질은 자석에 끌리는 성질(상자성)을 띤다.")}
        ${fact("4s 전자가 먼저 나간다", "철이 이온이 될 때는 3d 보다 4s 전자가 먼저 떨어진다($\\mathrm{Fe^{2+}}$: $[\\mathrm{Ar}]\\,3d^6$). 채울 때는 4s 가 먼저지만, 채워진 뒤에는 4s 의 에너지가 3d 보다 높아지기 때문이다.")}
      </section>
      ${selCard}` },
  hyb: { name: "④ 혼성 오비탈 (심화)", unit: "s", build: buildHyb, update: updHyb, dur: 56, stages: ST_4, cam: CAM_4[0], onStage: (i) => camTo(...CAM_4[i]), graph: graphHyb,
    ui: (t, i) => hlRows("htab", i, (s) => s),
    meter: (t) => ["결합각", ["—", "—", "109.5°", "120°", "180°", t < 50 ? "107°" : "104.5°"][stageIdx(t)]],
    panel: () => `<section class="card"><h2>혼성 오비탈</h2>${ADV}
      <p>1931년 폴링은 원자가 결합할 때 2s 와 2p 오비탈이 섞여 새 오비탈(<b>혼성 오비탈</b>)을 만든다고 설명했다. 혼성 오비탈은 2s 와 2p 를 섞은 파동 함수의 <b>방향에 따른 크기</b>(각도 부분의 제곱)를 반지름으로 그린 교과서식 방향 그림이다(실제 경계면은 이보다 뭉툭해 로브끼리 많이 겹친다). 혼성 오비탈은 하나마다 다른 따뜻한 색으로 칠했다(큰 로브는 모두 ψ > 0).</p>${lg([[C.pos, "ψ > 0"], [C.neg, "ψ < 0"], [C.lp, "비공유 전자쌍"], [C.H, "수소"]])}</section>
      <section class="card"><h3>에너지 그림</h3><canvas id="graph" class="gr" width="500" height="470"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>혼성 오비탈의 종류</h3><table class="cmp" id="htab"><tr><th>혼성</th><th>섞인 오비탈</th><th>모양 · 결합각</th><th>예</th></tr>
        <tr data-s="2"><td>sp³</td><td>s 1 + p 3 → 4개</td><td>정사면체 109.5°</td><td>$\\mathrm{CH_4}$, 다이아몬드</td></tr>
        <tr data-s="3"><td>sp²</td><td>s 1 + p 2 → 3개</td><td>평면 삼각형 120°</td><td>$\\mathrm{BF_3}$, $\\mathrm{C_2H_4}$, 흑연</td></tr>
        <tr data-s="4"><td>sp</td><td>s 1 + p 1 → 2개</td><td>직선 180°</td><td>$\\mathrm{BeCl_2}$, $\\mathrm{C_2H_2}$, $\\mathrm{CO_2}$</td></tr>
        <tr data-s="5"><td>sp³ (비공유쌍)</td><td>s 1 + p 3 → 4개</td><td>삼각뿔 107° · 굽은형 104.5°</td><td>$\\mathrm{NH_3}$, $\\mathrm{H_2O}$</td></tr></table></section>
      ${eqCard("식", [[H`\psi_{sp^3} = \tfrac12\,\psi_{2s} + \tfrac{\sqrt3}{2}\,\psi_{2p}`, "s 성질 25%: 계수의 제곱 1/4"], [H`\psi_{sp^2} = \tfrac{1}{\sqrt3}\,\psi_{2s} + \sqrt{\tfrac23}\,\psi_{2p}`, "s 성질 33%"], [H`\psi_{sp} = \tfrac{1}{\sqrt2}\,(\psi_{2s} \pm \psi_{2p})`, "s 성질 50%"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("폴링의 혼성 오비탈 (1931)", "폴링은 메테인의 네 결합이 똑같은 까닭을 혼성 오비탈로 설명했다. 화학 결합 연구로 1954년 노벨 화학상을, 핵실험 반대 운동으로 1962년 노벨 평화상을 받았다.")}
        ${fact("혼성과 전자쌍 반발 이론", "고등학교에서 배우는 전자쌍 반발 이론(VSEPR)은 전자쌍끼리 멀리 떨어지려 한다는 생각으로 분자 모양을 맞힌다. 혼성 오비탈은 그 모양을 오비탈로 다시 설명한 것이다: 전자쌍 4개 ↔ sp³, 3개 ↔ sp², 2개 ↔ sp.")}
        ${fact("혼성은 하나의 모형이다", "원자가 결합 전에 정말 혼성 오비탈을 만들었다가 결합하는 것은 아니다. 분자 전체의 파동 함수를 원자의 오비탈로 이해하기 쉽게 나눈 방법이다. 분자 오비탈 이론은 같은 분자를 다른 방법으로 설명한다.")}
        ${fact("s 성질이 클수록", "s 성질이 큰 혼성 오비탈일수록 전자가 원자핵 가까이 있다. 그래서 C–H 결합은 sp(에타인) < sp²(에텐) < sp³(메테인) 순서로 길고, 에타인의 수소는 산처럼 떨어져 나가기 쉽다.")}
      </section>
      ${selCard}` },
  bond: { name: "⑤ σ 결합과 π 결합 (심화)", unit: "s", build: buildBond, update: updBond, dur: 56, stages: ST_5, cam: CAM_5[0], onStage: (i) => camTo(...CAM_5[i]), graph: graphBond,
    ui: (t, i) => hlRows("btab", i, (s) => s),
    meter: (t) => ["결합", ["σ 1", "σ 1", "σ 4", "σ 5 + π 1", "σ 3 + π 2", "σ 12 + π 고리"][stageIdx(t)]],
    panel: () => `<section class="card"><h2>σ 결합과 π 결합</h2>${ADV}
      <p>공유 결합은 두 원자의 오비탈이 <b>겹쳐서</b> 생긴다. 겹치는 방향에 따라 σ 결합과 π 결합으로 나눈다. 면은 두 원자의 오비탈을 더한 파동 함수(결합 오비탈)의 50~70% 경계이다(90% 면보다 안쪽이라 모양이 또렷하다).</p>${lg([[C.pos, "σ: ψ > 0"], [C.neg, "σ: ψ < 0"], [PIP, "π: ψ > 0"], [PIN, "π: ψ < 0"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="430"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>σ 결합과 π 결합</h3><table class="cmp" id="btab"><tr><th></th><th>σ 결합</th><th>π 결합</th></tr>
        <tr data-s="0"><td>겹치는 방향</td><td>결합 축을 따라 정면으로</td><td>나란한 p 오비탈이 옆으로</td></tr>
        <tr data-s="1"><td>전자가 있는 곳</td><td>두 원자핵 사이, 축 위</td><td>축의 위아래(앞뒤)</td></tr>
        <tr data-s="3"><td>회전</td><td>자유롭게 돈다</td><td>돌리면 끊어진다</td></tr>
        <tr data-s="4"><td>세기</td><td>겹침이 커서 강하다</td><td>겹침이 작아 약하다</td></tr>
        <tr data-s="5"><td>결합 수</td><td>단일·이중·삼중 결합에 1개</td><td>이중 결합 1개, 삼중 결합 2개</td></tr></table></section>
      ${eqCard("식", [[H`\psi_{\text{결합}} = \psi_A + \psi_B`, "두 원자의 오비탈을 더하면 원자핵 사이에서 보강된다 (원자 오비탈의 선형 결합)"], [H`\text{결합 차수} = \frac{\text{결합 전자} - \text{반결합 전자}}{2}`, "단일 1, 이중 2, 삼중 3, 벤젠의 C–C 1.5"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("왜 원자핵 사이의 전자가 결합을 만들까", "원자핵 사이에 모인 전자는 두 원자핵을 동시에 끌어당겨 두 원자핵을 붙잡아 둔다. 너무 가까워지면 원자핵끼리의 반발이 커져, 에너지가 가장 낮은 거리가 결합 길이가 된다.")}
        ${fact("반결합 오비탈", "두 오비탈을 빼서 합쳐도($\\psi_A - \\psi_B$) 오비탈이 생긴다. 원자핵 사이에 마디면이 생겨 에너지가 높고, 여기에 전자가 들어가면 결합이 약해진다. 헬륨 원자 둘이 분자를 만들지 못하는 까닭이다.")}
        ${fact("시스–트랜스 이성질체", "이중 결합은 돌 수 없으므로, 이중 결합 양쪽에 붙은 원자들의 배열이 다른 분자(시스형, 트랜스형)가 따로 존재한다. 눈의 망막에서는 빛을 받은 레티날이 시스형에서 트랜스형으로 바뀌며 시각 신호가 시작된다.")}
        ${fact("케쿨레의 꿈 (1865)", "케쿨레는 뱀이 제 꼬리를 무는 꿈을 꾸고 벤젠이 고리 모양이라는 생각을 떠올렸다고 한다. 단일·이중 결합이 번갈아 있다고 보았지만, 실제로는 여섯 결합이 모두 같다 — π 전자가 고리 전체에 퍼져 있기 때문이다.")}
        ${fact("흑연과 그래핀", "흑연의 탄소는 sp² 로 벌집 모양 평면을 이루고, 남은 p 오비탈의 π 전자가 평면 전체에 퍼져 있다. 그래서 흑연은 탄소인데도 전기가 통한다. 한 층만 떼어 낸 그래핀으로 2010년 노벨 물리학상이 수여되었다.")}
      </section>
      ${selCard}` },
};
