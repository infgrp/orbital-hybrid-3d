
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
