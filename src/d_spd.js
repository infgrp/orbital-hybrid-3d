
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
