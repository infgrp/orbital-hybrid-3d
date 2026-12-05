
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
