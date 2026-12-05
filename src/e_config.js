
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
