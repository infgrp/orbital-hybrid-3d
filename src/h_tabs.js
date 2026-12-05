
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
