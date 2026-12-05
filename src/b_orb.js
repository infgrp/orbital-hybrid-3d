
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
