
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
