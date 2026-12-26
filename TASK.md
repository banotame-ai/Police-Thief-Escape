# TASK.md — 현재 발주서

발주자: 한 실장(Pickle) · 검수: 한 실장
대상 저장소: `banotame-ai/Police-Thief-Escape` (루트 `index.html` 단일 파일 앱, 배포 https://banotame-ai.github.io/Police-Thief-Escape/)
이전 발주: `TASK-004-done.md` (TASK 004 — 기본 조작 ✥ 십자 방향키 D-pad + 조이스틱 옵션 토글, 완료·머지됨 `f988a48`)

---

## TASK 005 — ✥ D-pad 조작감 개선(톡=정확히 한 칸·길게=연속) + 🕹️ 조이스틱 감도 설정(낮음/보통/높음) + 🌺 무궁화 패턴 다양화 & 🚩 깃발길 기믹·함정 + 🧟 좀비 피하기 신규 모드 (SW v2-8)

### 왜 · 최종 결정 (보스 지시가 시간 순으로 바뀌었다 — **12-26 12:24 지시가 최종**)
1. 12-25 23:18 — 조이스틱 감도가 별로 → "화살표로 표시해 주는 게 좋겠다" → TASK 004에서 D-pad 기본.
2. 12-26 12:20 — 아빠: "경찰과 도둑에서 화살표를 다시 조이스틱 형태로 바꾸자. 조이스틱, 그 민감도 설정 좀 잘해 봐 봐." (조이스틱 기본 복귀 + 감도 설정)
3. **12-26 12:24 긴급 정정(최종)** — "조이스틱으로 한 칸씩 움직이기 어렵다"는 실사용 피드백으로 **기본은 `dpad`(십자 방향키)로 확정**.
   - **기본값 `dpad` 유지** — 조이스틱 기본 복귀는 취소. **저장값 마이그레이션 없음**(기존 저장의 `opt.pad`를 바꾸지 않는다).
   - **D-pad 개선**: 한 번 톡 누르면 **정확히 한 칸**, 길게 누르면 **부드럽게 연속 이동**. 대각선 슬라이드·호루라기 멀티터치 유지.
   - **조이스틱**은 설정 토글로 선택 유지 + **감도 `낮음 / 보통 / 높음`** 옵션(조이스틱 선택 시 사용).
4. 같은 시각 추가 요구(유지): ① 🌺 무궁화 꽃이 피었습니다 **패턴 다양화** ② 🚩 **깃발까지 가는 길 기믹·함정** ③ 신규 모드 🧟 **좀비 피하기**.

### 기준 상태 (main `f988a48` — 이 상태에서 작업)
- 기준 커밋: **`f988a48`** (merge claude/task-5fc9667, TASK 004 머지, SW v2-7). 작업 시작 시 `git log --oneline -1` 확인.
- `sw.js` 10행 `CACHE_NAME = 'police-thief-v2-7'` → 이번에 **`police-thief-v2-8`**.
- `index.html` 1,809행. (아래 줄 번호는 `f988a48` 실측 — 작업 후 달라지므로 **id·함수명**으로 찾는다.)
- 이전 발주서는 `TASK-004-done.md`로 보존돼 있다.

#### 지금 D-pad·조이스틱이 이렇게 생겼다 (실측 + 불편 원인)
**D-pad (기본)** — CSS 131~143행, HTML 337행, JS 1449~1500행:
- `#pad.dpad` 194×194, `#dpad` 3×3 그리드 62px 버튼 4개(`#dU/#dL/#dR/#dD`, `data-dir`, 간격 4px, 가운데 장식 `.dc`).
- `DPAD={ptrs:new Map(),order:[],ext:6,btns}`. 버튼 `pointerdown` → `dpadHit(clientX,clientY)`(버튼 rect를 6px 확장해 **겹치는 방향 모두**) → `dpadSet` → `dpadApply` → **`setDir(주, 보조)`** → `pickStep`/`stepPlayer`. `pointermove`에서 `dpadHit` 재판정(이웃 버튼으로 끌기·안쪽 모서리 대각선), `pointerup/cancel/lostpointercapture` → `dpadRelease`.
- **불편 원인 ① 톡 한 번이 2칸이 될 수 있다**: `setDir(d,d2)`(1452행)는 방향이 바뀔 때마다 `input.buf={d,t:G.time}`를 남긴다. 톡 누름 → `input.dir=d` → 타일 경계에서 1칸 출발(0.263초) → 손을 떼도(`input.dir=null`) `input.buf`가 아직 0.35초 안이라 **도착한 순간 `pickStep`이 버퍼로 2번째 칸을 또 간다**. `clearPad()`(1451행)는 `input.buf`를 지우지 않는다.
- **불편 원인 ② 버튼 가장자리 톡 = 대각선**: `pointerdown`에서도 `dpadHit` 6px 확장 영역을 검사해 인접 버튼과 겹치면 두 방향(대각)이 잡힌다 — 누르려던 버튼 가장자리를 톡 치면 대각선이 된다.
- **불편 원인 ③ 손 뗀 뒤 한 칸 더**: 길게 누르다 떼도 `input.buf`가 마지막 방향 변경 때 남아, 마지막 칸 도착 후 0.35초 안이면 한 칸을 더 간다.
- 이동 엔진 `pickStep`(1046~1058)·`stepPlayer`(1059~1072): 타일 단위 등속 `3.8칸/초`(`shoes` 6.5, `hunt` boost ×1.5), 대각선 보조·코너 슬립·되돌아서기·입력 버퍼(0.35초) 포함. **판정 로직은 이번에도 바꾸지 않는다**(아래 D의 속도 훅 한 줄만 예외).

**조이스틱 (옵션 `opt.pad==='stick'`)** — 1449~1463행:
- 고정 원형 베이스 `#pad.stick` 186px(left:10, bottom:14+sab), `PAD={pid:null,dead:.15,knob:.44}` — R=93px, 데드존 15%(13.95px), 노브 최대 이동 52.1px, 노브 80px(누르면 86px).
- `at(e)`: 베이스 중앙 기준 dx,dy → `dist < R*.15`면 정지, 아니면 **8방향 스냅**(`min/max ≥ tan(π/8)=22.5°`면 대각) → `setDir(h/l/u/d, 보조)`. **기울기 세기는 방향 외에 아무 영향이 없다**.
- 같은 `setDir`를 쓰므로 **버퍼 2칸 문제가 똑같이 있다**. 22.5° 경계를 손가락이 오갈 때마다 주 방향이 바뀌고 `input.buf`가 계속 새로 채워진다.
- pointerdown은 `#pad`(186px 원) 안에서만 잡힌다. `PAD.pid` 하나만 추적(멀티터치 분리는 되어 있음), `pointermove`/`up`/`cancel`/`lostpointercapture`.
- `clearPad()`: `PAD.pid=null; input.dir2=null; #pad.on 제거; stickTo(0,0); DPAD 전부 비움`.

**🌺 무궁화(🎡 놀이터)** — 1539~1637행: `MUGUNGHWA` 22×7 단일 직선 트랙(3행 통로, x=1 `P` → x=20 `E` 🚩, 덤불 `L` 3개). `MUG={chantMin:1.5,chantMax:4,warn:.4,look:1.2,grace:.25,dadLook:1.5,dadCool:1,back:3,safe:1,coin:{3:20,2:15,1:10}}`, `MUG_TXT`. `mugGo(ph)`로 `chant→warn→look→chant`(아빠 술래 `dad`은 `#mugLook` 누름으로 `warn→look→cool→chant`), `mugTick`·`mugCatch`·`mugWin`·`mugPress`·`mugFace`·`mugLayout`·`drawMug`. **패턴은 한 가지 리듬뿐**.
- 폰 390×844에서 `mugLayout` 타일 `mts` = floor((390−8)/22) = **17px** — 지금 22열이라 기믹 아이콘을 그리기엔 너무 작다(아래 D).

**모드 진입**: 로비 `.lobby-btns` 360~367행 — `#tStart`(플레이)·`#tHunt`(도둑 잡기)·`#tMaze`(물음표 미로)·`#tStk`·`#tPlay`(놀이터)·`#tShop`·`#tHelp`·`#tCont`. 핸들러 1427~1434행. `showHuntMenu`(1167)·`showMazeMenu`(1172). 미로 엔진 `MAZES`(1108)·`genMaze`(1109~1121)·`initCops`(1014)·`updCop`(1088)·`updMazeCop`(1126)·`copMove`(1075)·`bfs`/`pathTo`(964~968)·`canWalk`(972)·`copPass`(971)·`tileAt`·`drawMini`(1174). `update()` 1211~1234, `draw()` 1638~, `G` 생성 `startLevel` 980~1013.

### 건드리면 안 되는 것 (회귀 0)
- `/*LEVELS*/`~`/*END*/` 18단계 데이터 한 글자(411~694행), 경찰 수치, `COIN_BY_STAR`, `FIRST_BONUS`, `SKIN_DEFS`, `SHOP_TOOL_PRICES`, `ITEMS` 5종, `TASKS` 9종, `MUGUNGHWA`의 기존 동작 규칙(걸림·3칸 후퇴·별·코인), `STICKERS` 24장·`grantSticker`·`stkCount`, `BGM`, `DEAD_MSG`, `SLIP_TIME`.
- `whistle()`·`actPress()`·`#act` pointerdown·`setActFace()`·`#act` 120×86·Space 키. `#act`는 `#pad` 밖 형제 — 멀티터치 분리 구조 유지.
- `setDir(d,d2)`의 기존 의미(`input.dir/dir2/buf/tDown`), `pickStep()`·`stepPlayer()`의 판정 로직, `OPP`, `DIRS`, `STAT`, 키보드 `KEYMAP`/`held`/`keyDir`/keydown·keyup, `blur`·`visibilitychange` 해제.
- `SAVE` 12필드와 `ext` 기존 키(`v, stk, cnt, mg, opt.bgm, opt.pad`) 이름·의미, `snapshot()` 이어하기, `exportSave`/`importSave`. **`opt.pad` 기본 `'dpad'`, 값 이름 `'dpad' | 'stick'` 그대로**(`'stick'` 유지 — 기존 저장·테스트 호환). 새 키는 기본값 병합으로만 더한다.
- `sw.js` 로직(설치·HTML network-first 3초 타임아웃·폴백·오프라인 카드·`cache.addAll` 미사용) — **`CACHE_NAME`만 `police-thief-v2-8`**.
- 아이콘·매니페스트·`lobby-hero.jpg`·`📲 앱 설치` 흐름. `tests/verify-task001~004.js`는 수정하지 않는다(새 `tests/verify-task005.js`를 만든다).

---

### 무엇을

## A. ✥ D-pad 조작감 개선 — **톡 = 정확히 한 칸, 길게 = 부드럽게 연속** (기본 `dpad` 유지)

**목표:** 6세가 톡 누르면 딱 한 칸, 꾹 누르면 끊김 없이 쭉. 누르려던 버튼 가장자리를 톡 쳐도 대각선이 되지 않게.

1. **기본값·마이그레이션 없음**: `extDefaults()`의 `pad:'dpad'`, `normExt()`의 정리 규칙 그대로. 기존 저장값을 바꾸지 않는다. `#pad.dpad`/`#dpad` 62px 버튼 4개·`.press`·`vibrate(8)` 유지.
2. **pointerdown = 누른 버튼 하나만**: 버튼 `pointerdown`에서는 `dpadHit`(6px 확장)을 쓰지 않고 **그 버튼의 `data-dir` 하나만** 활성화한다(인접 버튼과 겹치는 가장자리여도 대각선이 되지 않음). `dpadHit` 재판정은 `pointermove`에서만(이웃으로 끌기·안쪽 모서리 대각선·가운데 정지는 기존 그대로 → `dpadSet(pid, dpadHit(...))`).
3. **버퍼를 D-pad이 직접 관리**: `setDir`가 남기는 `input.buf`에 기대지 않는다. `setDir(d, d2, noBuf)` 같은 선택 인자나 호출 직후 `input.buf=null`로 D-pad이 세우는 방향은 버퍼를 남기지 않게 한다(키보드 `keyDir()`→`setDir(d,d2)`의 기존 버퍼 동작은 그대로).
4. **톡 = 정확히 한 칸 (release 시점 판정)** — `DPAD`에 pointerId별 누름 기록(예: `press: Map<pid,{tx,ty,moved?}>` 또는 `DPAD.tap`):
   - pointerdown 때 현재 `G.p.tx, G.p.ty`를 저장.
   - `pointerup/pointercancel/lostpointercapture`에서, 그 누름 동안 **새 칸이 출발했는지**(`G.p.tx!==rec.tx || G.p.ty!==rec.ty`) 판정:
     - **이미 출발함** → 그 칸만 가고 정지. `input.buf=null`로 **추가 칸 없음**.
     - **아직 출발 전**(예: 칸 사이 이동 중에 톡 → release가 도착보다 빠름) → **딱 한 칸만 가는 1회성 버퍼** `input.buf={d, t:G.time}`를 남긴다(0.35초). `pickStep`이 `input.dir`이 null일 때 이 버퍼로 한 번만 출발하고 스스로 소비(`input.buf=null`)하므로 정확히 1칸.
   - 길게 누르기: 누른 동안 `input.dir` 유지 → 도착 즉시 다음 칸(연속). 떼는 순간 위 규칙으로 **그 칸 완주 후 정지**(버퍼로 한 칸 더 없음).
   - 톡 두 번 = 2칸(두 번째 톡의 버퍼/방향으로 다음 칸). 막힌 방향 톡 = 기존 `pickStep`의 코너 슬립·대각 보조 그대로(못 가는 게 정상인 경우 있음).
   - 두 손가락 동시(직각 두 버튼 = 대각선), 한 손가락으로 이웃 버튼으로 끌기(방향 전환), 다른 손가락 `#act`(호루라기) — 기존 동작 유지. `#act`의 pointerId·다른 손가락은 절대 건드리지 않는다.
5. **안전 해제·정리**: `clearPad()`(이름 유지, 호출처 `die`·`mazeCaught`·`openTask`·`startDance`·`mugCatch`·`blur` 그대로)와 `applyPadMode()`·`blur`·`visibilitychange(hidden)`에서 DPAD 포인터·`.press`·누름 기록·**1회성 버퍼까지** 비운다(다음 판·다음 모드로 잔상·버퍼가 새지 않게).
6. **부드러운 연속 이동 확인**: 길게 누르는 동안 타일 경계에서 멈칫·방향 깜빡임 없이 다음 칸을 즉시 이어 간다(기존 `stepPlayer` 연속 동작 유지). 별도 홀드 임계(딜레이)를 두지 않는다 — 누르는 즉시 첫 칸이 출발한다.

**완료 기준 A**
- 서 있는 자리에서 각 방향(↑↓←→) 톡(눌렀다 60~120ms 뒤 뗌) → **정확히 1칸** 이동 후 `input.dir===null`, `input.buf===null`, 0.8초 더 기다려도 추가 이동 0(칸 좌표 diff = 1칸).
- 0.6초 길게 누르기 → 연속 ≥2칸(≈2.2칸), 뗀 뒤 그 칸 완주하고 **추가 1칸 없음**(0.8초 관찰 후 `input.buf===null`, 이동 0).
- 칸 사이 이동 중 톡 → 도착 후 정확히 1칸.
- 버튼 가장자리(6px 확장이 이웃과 겹치는 지점) 톡 → 대각선 아님, 그 버튼 방향 **1칸**.
- 두 손가락 대각선(↑+→ 등)·모서리 슬라이드 대각선·`#act` 동시 멀티터치(호루라기 `G.wcd===8` + 이동 계속)·`clearPad()` 뒤 잔상 0 — 전부 이전과 동일.
- 키보드 방향키/WASD 버퍼(0.35초 톡 기억) 동작 회귀 0.

---

## B. 🕹️ 조이스틱 — 설정 토글 유지 + 감도 `낮음 / 보통 / 높음` (`SAVE.ext.opt.joySens`)

기본은 여전히 `dpad`. `opt.pad==='stick'`일 때만 동작한다. 이동 속도·판정은 엔진 등속(3.8칸/초) 그대로 — **새 아날로그 이동 속도는 만들지 않는다.**

1. **감도 3단계 `JOY_SENS`** (상수 표로 두고 `PAD`가 참조):

   | 단계 | `dead`(데드존, R 비율) | `gamma`(응답 곡선) | `diag`(대각 보조 임계 `min/max`) |
   |---|---|---|---|
   | `low` 🐢 낮음 | .14 | 1.5 | .56 |
   | `normal` 🙂 보통(기본) | .12 | 1.0 | .44 |
   | `high` 🐇 높음 | .10 | .65 | .34 |

   - `m = clamp((dist/R − dead) / (1 − dead), 0, 1)`; `eff = m^gamma`. 데드존을 벗어나면 **즉시** 방향 출력(살짝만 밀어도 바로 반응).
   - **방향 판정(8방향 스냅 제거)**: 주 방향 = 더 큰 축 성분(`h='r'|'l'`, `v='d'|'u'`), 22.5° 스냅 없음. 보조(대각) = `min(|dx|,|dy|)/max(|dx|,|dy|) ≥ diag`일 때만 `setDir(주, 보조)` — 엔진은 기존처럼 주 방향이 막혔을 때만 보조를 쓴다. 감도가 높을수록 대각 보조가 빨리 열리고(`diag` 작음), 낮을수록 곧게 간다.
   - `PAD.dead`는 현재 감도 `dead` 값으로 갱신하고 `PAD.gamma`·`PAD.diag`를 더한다. `PAD.pid`·`PAD.knob=.44`·`PAD.dead` 필드 이름 유지.
   - **노브 클램핑**: 기존 `dist → R*(1−knob)`(52.1px) 그대로, 손가락 방향으로 이동.
   - **시각 피드백**: `#pad`에 `--joy-mag`(0~1, eff)와 `data-dir`(활성 주 방향, 없으면 `''`)를 반영해 ① 밀린 방향 강조(베이스 링 글로우 또는 가장자리 방향 화살표 4개 중 활성 강조) ② eff가 클수록 링·노브 글로우가 밝아짐 ③ 데드존 안이면 중립. 방향·세기가 색과 모양으로 보이게.
   - **손 떼기 = 즉시 정지**: `pointerup`/`pointercancel`/`lostpointercapture` → `clearPad()` + **`input.buf=null`** → 그 칸 완주 후 정지(버퍼로 한 칸 더 없음). 키보드가 눌려 있으면 기존처럼 `held.length?keyDir():input.dir=null`.
   - **넓은 히트존(반고정 유지)**: 베이스는 고정 186px 그대로 두되, `#pad.stick` 둘레에 보이지 않는 여유 히트 패딩(±24px 정도, 예: `::after` 또는 투명 레이어)을 둬 왼손 아래 코너 쪽에서 살짝 빗나간 터치도 잡히게. **`#act`·`#items`·`#mugLook`·상단 HUD·모달 버튼은 절대 가로채지 않는다**(겹치는 영역은 버튼이 우선). 좌표 기준(중심)은 베이스 중앙 그대로.
   - 멀티터치: `PAD.pid` 첫 포인터만 추적, 다른 손가락·`#act` pointerId 무시(기존 그대로).
2. **감도 설정 UI** — `❓ 놀이 방법` 모달 `.help-tools`(설정 영역, `#bgmTgl`·`#padTgl`·`#bkBtn` 옆)에 **`#joySens` 3버튼**(`#jsLow` `#jsNormal` `#jsHigh`, 라벨 예: `🐢 낮음` / `🙂 보통` / `🐇 높음`, 각 높이 ≥44px, `aria-pressed`, `btn()` 헬퍼, 현재 값 강조)과 작은 캡션 `🕹️ 조이스틱 감도(조이스틱에서 사용)`. 누르면 즉시 `SAVE.ext.opt.joySens` 저장(`writeSave`)·`PAD` 갱신·라벨/`aria-pressed` 갱신·`SFX.tick()`. dpad 상태에서도 보인다. HUD에는 두지 않는다.
3. **저장**: `extDefaults()` → `opt:{bgm:true,pad:'dpad',joySens:'normal'}`. `normExt()` → `e.opt.joySens = ['low','normal','high'].includes(e.opt.joySens) ? e.opt.joySens : 'normal'` (옛 저장·잘못된 값 → `'normal'`, `pad` 정리 규칙은 그대로). `applyPadMode()`/`setPadMode()`가 감도도 `PAD`에 반영.
4. **`window.__game` 추가**: `JOY_SENS`, `getJoySens()`, `setJoySens(s)`(`'low'|'normal'|'high'` 외 무시, 저장+즉시 반영). 기존 `PAD`·`stickTo`·`setPadMode`·`getPadMode`·`applyPadMode`·`DPAD` 이름 유지.
5. `#padTgl` 라벨(`🎮 조작: ✥ 방향키` ↔ `🎮 조작: 🕹️ 조이스틱`)·동작·놀이 방법 첫 줄 문구 그대로.

**완료 기준 B**
- 새 저장 → `opt={bgm:true,pad:'dpad',joySens:'normal'}`. 옛 저장(`opt:{bgm:true}` / `{bgm:true,pad:'stick'}` / `joySens:'???'`) → `pad` 유지(`'dpad'`/`'stick'`), `joySens:'normal'`, 12필드 diff 0.
- stick 모드: 같은 좌표 드래그로 감도 3단계 차이 — (a) 작은 기울기 dist=.09R: `normal`(dead .12)·`low`(.14)는 정지(`input.dir===null`), `high`(.10)는 반응. (b) 대각 근처 ratio≈.38: `normal`·`high`는 `input.dir2` 있음, `low`(.56)는 주 방향만. (c) `PAD.dead` = .14/.12/.10, `PAD.gamma`/`PAD.diag`도 표와 일치.
- 22.5° 경계(예: 오른쪽에서 20° 위)에서 8방향 스냅 없이 주 방향 `r`·보조 없음, 45° 이상에서 `dir2` 보조.
- 노브 최대 이동 52.1px(클램프), `--joy-mag`·`data-dir` 변화(방향·세기 시각 피드백), 손 떼면 knob `transform` 초기·`input.dir===null`·`input.buf===null`·그 칸 완주 후 추가 이동 0.
- 넓은 히트존: 베이스 밖(예: 왼쪽 아래 코너에서 20px 바깥) 터치로도 `PAD.pid` 잡힘; `#act`·`#items` 터치는 조이스틱을 잡지 않음. `#act` 동시 멀티터치(호루라기 `G.wcd===8` + 방향 유지).
- `#joySens` 3버튼 높이 ≥44px, 클릭 → localStorage 저장·새로고침 유지·`aria-pressed`/라벨 갱신. `setJoySens('???')` 무시.

---

## C. 🌺 무궁화 꽃이 피었습니다 — 패턴 다양화 + 난이도

**목표:** 한 가지 리듬뿐이라 단조롭다. **정속·느리게·기습·페이크·2연속 짧은 턴** 등을 섞어 6세도 예고(술래 고개·색·소리)를 보고 눈치채고 반응하게.

1. **패턴 데이터 `MUG_PATTERNS`** (최소 5종, 각 `{icon, label, cue, chant:[min,max], warn, look, ...}`):
   - `steady` 정속 — chant 1.8~3.0초 → warn .4 → look 1.2 (기존 리듬)
   - `slow` 느리게(늘여 부르기) — chant 3.6~5.0초(글자 하나씩 천천히), warn .6 → look 1.3
   - `fast` 기습 — chant 1.0~1.5초 → warn .22 → look 1.0 (시작할 때 ⚡ 배지·예고음)
   - `fake` 페이크 — chant 중간(55~70%)에 **돌아보는 척** `fake` phase .35초(술래 고개만 살짝 + 주황 `😜 가짜야!` + 낮은 '뿌-뿅' 소리. **이때 움직여도 안 걸림**) → 남은 chant → warn → look. 진짜 `look`(빨강)과 색·소리·글씨가 확실히 다르게.
   - `double` 2연속 짧은 턴 — chant 1.6~2.4 → warn → look → **짧은 2차 chant .7~1.0초**(글자 빠르게) → warn .3 → look 한 번 더.
   - (선택) `pause` 멈칫 — chant 중간 .5초 정지(글자·소리 멈춤, 술래 `❓` 갸웃) 후 이어 부르기 → warn → look.
   - `mugGo`/`mugTick`/`mugFace`/`drawMug`가 현재 패턴(`G.mug.pattern`)의 타이밍을 읽게 한다. `MUG_TXT` 글자 진행 로직은 기존 유지(패턴의 chant 길이에 맞춰 진행).
2. **언제 어떤 패턴이 나오나** — `G.mug.cycle`(돌아봄 횟수):
   - **첫 cycle은 항상 `steady`**(워밍업). 같은 패턴 3연속 금지. 2번째 cycle부터 가중 랜덤.
   - **난이도 3단계** — 놀이터 카드에 `🐣 쉬움 / 🙂 보통 / 🔥 도전` 버튼(`#mgEasy/#mgNormal/#mgHard`, 높이 ≥44px, `aria-pressed`), `SAVE.ext.mg.diff`(`easy|normal|hard`, 기본 `normal`)에 저장·새로고침 유지.
     - `easy`: {steady, slow} 위주 → cycle 3부터 `fake` 가끔. `fast`·`double` 없음.
     - `normal`: {steady, slow, fake} + cycle 2~ `fast`, cycle 3~ `double`.
     - `hard`: 5종 전부, 전반부터 `fast`·`double`, 대기 약간 짧게.
   - 깃발에 가까울수록(남은 거리 ≤ 40%) `fast`·`double` 가중치 ↑.
   - `startMugunghwa(dad, opts)` — `opts` 생략 가능. `opts={diff:'easy'|'normal'|'hard', pattern:'steady'|...}`로 테스트용 강제 허용(없으면 저장된 `diff`, 패턴은 규칙대로 선택). 아빠가 술래(`dad`)일 때는 기존 수동 조작(`#mugLook` → warn→look→cool→chant) 유지(패턴은 경찰 술래에만).
   - `G.mug`에 `pattern`, `cycle`, `diff` 보관. `G.mug.log` 각 전이 `{ph, pattern, d, at}`(기존 필드 유지 + pattern). `G.mug.nextPattern` 같은 예고 값도 보관(디버그·검증용).
3. **시각·소리 예고**: 패턴 배지(`icon`+`label`, 예: `🐢 느긋` / `⚡ 기습!` / `😜 가짜!` / `✌️ 두 번!` / `⏸️ 멈칫`)를 구호 글씨 위·옆에 표시. `warn`은 기존 `❗ ❗ ❗`(노랑), `look`은 `👀 멈춰!`(빨강)·붉은 화면 톤, `fake`는 주황 `😜 가짜야!`. `SFX`에 무궁화 패턴 cue 효과음 3~4개 추가(`mugFast`·`mugFake`·`mugDouble`·`mugSlow` 등, WebAudio 비프만 — 외부 음원 금지). `SFX.mugStep`·`MUG_TXT` 유지.
4. **보호**: `mugCatch`(3칸 후퇴·1초 무적 `G.safe`), 덤불 안전, 하트 불변, `mugWin`(별 = 걸린 횟수 0→3·≤2→2·그 외 1, 코인 `MUG.coin` 그대로), `mugPress`(아빠), `#mugLook` 위치·동작, 기존 `MUG` 상수 이름 전부 유지(확장만).

**완료 기준 C**
- 패턴 5종을 각각 강제(`startMugunghwa(false,{pattern:'fast'})` 등)로 실행 → phase 전이·실측 타이밍이 표와 일치(±0.15초): `slow` chant ≥3.6초·`fast` ≤1.5초·`double`은 look 2회·`fake`는 `fake` phase 중 이동해도 `caught` 0이고 이어지는 진짜 `look`에서 이동하면 걸림.
- 난이도·규칙: `__game.mugTick(dt)`를 직접 호출해 가속한 시뮬레이션에서 각 난이도 8 cycle 이상 — 첫 cycle `steady`, 같은 패턴 3연속 0, `easy`에 `fast`/`double` 0, `normal` cycle 2~ `fast`·cycle 3~ `double` 등장, `hard` 5종 모두 등장(시드 고정 가능하면 시드 옵션 허용).
- 놀이터 카드 난이도 3버튼 ≥44px·클릭 저장·새로고침 유지. `G.mug.pattern/cycle/diff/log[].pattern` 존재.
- 경찰 술래·아빠 술래 모두 클리어(깃발)·별·코인·`ext.mg` 기록 정상, 콘솔 에러 0.

---

## D. 🚩 깃발까지 가는 길 — 기믹·함정 (무궁화 코스)

**목표:** 출발~깃발 동선에 단순 직선 달리기 말고 재미있는 기믹과 함정. 6세가 좌절하지 않게 **명확한 시각 표시(색·아이콘·예고 애니메이션)와 우회·대처 방법**을 반드시 둔다.

1. **코스 맵 개편**: 지금 22×7(폰에서 타일 17px) → 기믹이 보이도록 맵 크기를 조정한다(예: 16×9~18×9). 제약: 폰 390×844에서 `mugLayout` 타일 **≥20px**, 태블릿 1024×768 가로에서 코스 전체가 화면 안, `#pad`·`#right`·`#mugLook`·상단 구호 글씨와 겹침 0, 가로 스크롤 0. `MUGUNGHWA.map`은 기존 문자(`# . P E L`)만 사용(LEVELS 밖이라 안전)하고, 기믹은 **같은 크기의 별도 문자열 배열**(예: `MUG_GIMMICK`, 문자 `M` 진흙 · `R` 낙엽딸랑 · `G` 바리케이드 · `C` 콘 · `B` 부스터 · `S` 방패 · `X` 박스 엄폐물 · 나머지 `.`)로 두고 `startMugunghwa`에서 `G.mug.gim` 셀 배열로 파싱한다. **시작점 둘레 2칸·깃발 앞 2칸은 안전지대(기믹 없음)**. 모든 기믹 구간에 우회로가 있고, 시작→깃발 도달이 항상 가능해야 한다.
2. **함정**
   - **`M` 진흙탕(끈적 존)** — 밟고 지나는 동안 이동 속도 **×0.55**(무궁화에서만). 갈색 물웅덩이·거품, 위에 있으면 `🟤 끈적끈적!`. 1~2칸 폭 패치 2곳, 우회 가능.
   - **`R` 낙엽·딸랑이 존** — 이 칸에 **발을 디딜 때마다** `🔔` 소리 + 화면 위 **👂 소리 게이지**(0~100) **+25**(초당 −8 자연 감소). 게이지 100 → 술래가 **깜짝 훔쳐보기**(예고 `❗ 훔쳐본다!` .3초 → look .8초) 후 게이지 0·3초 쿨다운. 노란 낙엽🍂+🔔 반짝, 밟으면 칸 흔들림. `chant/fake` 중에만 게이지 변동(look 중 제외). 우회로 존재.
   - **`G` 여닫는 바리케이드** — 보이는 주기(예: 열림 2.6초 ↔ 닫힘 1.8초)로 여닫힘. 닫히기 .6초 전부터 깜빡·빨간 `🚧` 경고, 남은 시간이 링/게이지로 보임. **닫힘 동안 못 지나감**(열림에 통과). 우회로 또는 기다리기.
   - **`C` 움직이는 콘** — 정해진 2~3칸 구간을 왕복(≈1.2칸/초)하는 주황 콘. 콘이 있는 칸은 통과 불가(밀림·걸림 페널티 없음 — 안전한 장애물). 이동 경로는 점선으로 표시.
   - **`X` 박스 엄폐물** — 덤불(`L`)과 같은 **안전 칸**(서 있으면 look 중에도 안 걸림). 기존 덤불 `L` 유지 + 박스 1~2개 추가.
3. **도움 기믹**
   - **`B` 부스터 패드** — 밟으면 `⚡` 1.5초 이동 속도 **×1.55**(무궁화에서만). 초록·하늘 화살표 ⏩ 깜빡임, `⏩ 슝!` + 효과음.
   - **`S` 방패 아이템** — 코스에 1개. 밟으면 **5초 방패**(둘레 반투명 파란 링 + 🛡️). 방패 중 look에 움직여 걸려도 **3칸 후퇴 없이 방패만 소모**(`caught` 증가 안 함) + `🛡️ 방패가 막아 줬어!`. 시간이 다 되면 소멸.
4. **속도 훅 (유일하게 허용되는 엔진 수정)**: `stepPlayer(dt)`의 `let sp=(G.fx.shoes>0?6.5:3.8)*dt; if(G.hunt&&G.boost>0)sp*=1.5;` **바로 뒤에 한 줄** `if(G.speedMul&&G.speedMul!==1)sp*=G.speedMul;` 추가. `G.speedMul`은 무궁화에서만 `mugSpeedMul()`로 매 프레임 계산(진흙 ×0.55, 부스터 활성 중 ×1.55 — 겹치면 곱). 다른 모드에서는 항상 1/미설정 → 이동 판정·속도 변화 0. `pickStep`·나머지 `stepPlayer`는 한 글자도 바꾸지 않는다.
5. **렌더·HUD**: `drawMug`가 기믹 타일·동적 상태(바리케이드 열림/닫힘·콘 위치·소리 게이지 바·방패 링·부스터 잔상·엄폐 안전 표시)를 그린다. `mugLayout`은 새 맵 크기로 계산(폰·태블릿 실측). 걸린 횟수 표시 유지. `MUG` 상수 유지·확장(새 수치 상수 추가).

**완료 기준 D**
- 레이아웃: 폰 390×844 타일 ≥20px·코스 전체 화면 안·`#pad`/`#mugLook`/구호 글씨 겹침 0, 태블릿 1024×768 가로 동일, 가로 스크롤 0. 시작 2칸·깃발 앞 2칸 기믹 0.
- 진흙: 같은 거리 통과 시간이 일반 칸보다 김(실측 배율 0.55±0.05). 부스터: 밟으면 1.5초 동안 속도 ↑(실측 ≈1.55), 끝나면 원래 속도.
- 낙엽: 밟을 때마다 게이지 +25·소리, 100에서 깜짝 look(예고→look .8초) 후 게이지 0·쿨다운, 시간 경과로 −8/초 감소.
- 바리케이드: 닫힘 중 진입 불가·열림 중 통과, 주기·닫힘 .6초 전 경고 표시(시간 실측). 콘: 콘 칸 통과 불가·왕복 이동(위치 실측).
- 방패: 획득 후 look 중 이동해 걸림 → 후퇴 0·`caught` 불변·방패 소모·토스트, 5초 후 소멸. 박스 엄폐(`X`) 안에서 look 중 이동해도 안 걸림. 덤불(`L`) 규칙 유지.
- 시작→깃발 도달 가능(실주행 또는 경로 BFS), 클리어·별·코인 정상. 콘솔 에러 0.

---

## E. 🧟 좀비 피하기 — 신규 모드

**목표:** 플레이어(도둑)가 **느리지만 수많은 좀비 경찰**과 **평소처럼 순찰·추격하는 일반 경찰** 사이에서 살아남는다. **일반 경찰이 좀비 경찰과 충돌하면 물려서 좀비로 변한다** — 플레이어가 일반 경찰을 좀비 쪽으로 유인해 따돌리는 게 핵심 재미. 6세도 무섭지 않은 **귀엽고 코믹한 카툰 톤**(유혈·공포 표현 0).

1. **진입**: 로비 `.lobby-btns`에 버튼 추가 — `<button class="lbtn zombie" id="tZombie"><span class="ic">🧟</span><b>좀비 피하기</b><small>좀비 경찰을 피해!</small></button>` (기존 그리드에 1개 추가, 스타일은 `.lbtn` 계열 — 민트/초록 계열). 폰 390 로비 가로 넘침 0·스크롤 정상. 누르면 `showZombieMenu()` 모달: 미로 난이도 3개(작은/보통/큰 미로 — 기존 `MAZES` 재사용, 각 버튼 `#zb0/#zb1/#zb2`, 높이 ≥44px, 최고 별 표시) + 해요체 규칙 안내(`🧟 느린 좀비 경찰이 계속 쫓아와요! 👮 일반 경찰은 좀비를 보면 물려서 좀비가 돼요 — 경찰을 좀비 쪽으로 유인해요! ⏱ 목표 시간 동안 살아남으면 이겨요!`).
2. **판 구성 `startZombie(k, opts)`** (`opts` 선택: `{need}` 테스트용 목표 시간 덮어쓰기, `{seed}` 선택):
   - 미로: `genMaze(MAZES[k])` 재사용, `theme:'maze'`, `maze:true`, `zombie:true`, `hunt:false`, `L.ex=L.ey=-1`(E→'.'), `L.name='좀비 피하기 · '+M.name`.
   - **목표 생존 시간**: 작은 45초 / 보통 60초 / 큰 75초. `G.zombie={t:0, need, diff:k, zombieCount, normalCount, infected:0, hits:0, score:0, over:false}`.
   - **좀비 경찰(느림·다수)**: 초기 **5 / 6 / 8마리** — 시작점에서 거리 ≥6인 먼 칸에 스폰. 속도 **`ZOMBIE.speed = 0.9`칸/초**(플레이어 3.8의 1/4 수준 — 충분히 피할 수 있음). **계속 플레이어 추격**: 0.35초마다 `pathTo(c.tx,c.ty,p.tx,p.ty,copPass)` 재계산 후 `copMove`. `c.zombie=true`, `c.kind='zombie'`.
   - **일반 경찰**: **2 / 3 / 4명**(기존 경찰 AI 그대로 — `initCops` 기본 순찰·시야·경고 미터·총알 → `hit()` 하트 −1). `c.zombie=false`.
   - **연쇄 감염(핵심)**: 매 프레임(또는 0.05초 간격) 모든 좀비×일반 경찰 쌍을 검사해 **거리 < 0.6타일**이면 그 일반 경찰이 좀비로 변한다:
     - `c.zombie=true`·속도 0.9·추격 AI 전환·`c.freeze=0`·경로 초기화. 새 좀비를 추가 스폰하지 않는다(최대 = 초기 좀비 + 일반 경찰 수, 중복 감염 0).
     - 말풍선 `cBub(c,'😱')` + 토스트 `앗! 좀비가 됐다! 🧟` + 초록 펑 파티클(`burst(...,['💚','✨','🧟'])`) + 코믹 효과음 `SFX.infect` + `G.zombie.infected++`, HUD 갱신. 코믹 톤(무서운 화면 흔들림·붉은 화면 없음).
   - **플레이어 = 도둑**(기존 도둑 스프라이트·스킨). **좀비 접촉**(거리 < .55타일, `G.safe<=0`, `G.hurt<=0`) → 하트 −1 + `G.safe=2` + 물어간 좀비 `c.freeze=2` + `😱 물렸다!` 토스트·가벼운 흔들림·`SFX.hit()`. `G.zombie.hits++`. 하트 0 → 실패(`die()`와 같은 모달 흐름 — `DEAD_MSG` 문구에 좀비 모드용 `🔁 한 번 더`(startZombie(k))·`🏠 홈` 버튼). **일반 경찰 총알**도 기존 `hit()`로 하트 −1(기존 그대로). `G.safe>0` 동안은 접촉 무시.
   - **승리**: `G.zombie.t >= need` → `zombieWin()`: `G.state='win'`, `SFX.win()`, `startDance()`, 별 = 남은 하트(3/2/1) → `awardCoins('zombie', k, stars)`, `SAVE.ext.zombie.best[k]=Math.max(...)`, `plays++`, `writeSave()`, 결과 모달 `🧟 좀비를 따돌렸다!` — `걸린 시간(X초) · 감염된 경찰 N명 · 점수 P` + 별 + `coinRewardEl` + `🔁 한 번 더`(startZombie(k))·`🏠 홈`. 점수 = `Math.round(t)*2 + infected*30 + hp*50`(표시용).
   - **재시작 초기화**: `startZombie(k)`가 `G`를 새로 만들어 좀비·감염·타이머·파티클·`G.safe`·`G.hurt`·하트 3·`input.dir/buf=null`·`clearPad()`를 모두 초기화. `doSave()`는 좀비 모드에서 저장 없음 토스트(도둑 잡기·무궁화처럼). `SAVE.cur` 안 건드림.
3. **AI·렌더**
   - `updCop(c,dt)` 맨 앞에 `if(G.zombie) return updZombieCop(c,dt);`(기존 `G.hunt`/`G.maze` 분기보다 먼저). `updZombieCop`: 좀비는 추격(느림·`copMove`), 일반은 기존 일반 경찰 로직 그대로(순찰·`canSee`·미터·`shoot`·`hit`) + 좀비와 충돌 감염 검사. `update()`에 `if(G.zombie){ G.zombie.t+=dt; … HUD 0.2초 스로틀; if(G.zombie.t>=need) zombieWin(); }` 추가. 좀비가 플레이어를 잡는 접촉 판정도 `updZombieCop`에서.
   - **좀비 외형(코믹 카툰)**: 경찰 스프라이트 `rows`를 **민트·연두 좀비 팔레트**(피부 `#a8f0b8`/`#7fd99a`, 유니폼 민트, 모자 살짝 찢김)로 바꾼 별도 캐시(`SPR.zombie` 등)와 **두 팔을 앞으로 뻗은 귀여운 포즈**(그리기에서 팔 두 줄 또는 별도 프레임). **어기적거림**(좌우 기울임 `sin(bob*3)*.12`, 살짝 홀짝 hop), 가끔 머리 위 `🧟`/`💚`. 유혈·공포 표현 0.
   - **미니맵 `drawMini`**: 좀비 모드에서 좀비=초록 점, 일반 경찰=노랑 점(기존 hunt 노랑과 구분).
   - **HUD**: `#hud` 클래스 `maze`+`zombie` — `#mis/#mcount/#mbar/#mlist`에 ① `⏱ 생존 00:23 / 01:00`(진행 바 = 생존 시간) ② `🧟 좀비 6 · 👮 일반 2` ③ `⭐ 점수 480` ④ `❤️❤️❤️`. `#lvname`=`🧟 좀비 피하기 · 보통 미로`. `#act`는 `#hud.maze` 규칙으로 숨김, `#bBright`는 좀비 모드에서도 숨김, `#items` 도구 줄은 보임(도구 5종 사용 가능 — `useItem`의 바나나 금지는 `hunt`·`mug`만이라 그대로 동작). `updateHUD()`에 zombie 분기.
   - `mazeTick`은 기존 그대로(`G.L.ex=-1`이라 출구 힌트 없음). `snapshot`(이어하기) 대상 아님.
   - **성능**: 좀비 12 + 일반 4 + 총알에서도 60fps. `update(1/60)+draw()` JS 시간 실측(헤드리스 평균 프레임 JS ≤ 4ms, rAF 간격 중앙값 ≤ 20ms)을 REPORT에.
4. **`window.__game` 추가**: `startZombie`, `showZombieMenu`, `ZOMBIE`(상수: speed·초기 수·need 등), `zombieWin`. `G.zombie` 상태 접근. 기존 이름 전부 유지.
5. **저장**: `SAVE.ext.zombie = {best:[0,0,0], plays:0}` — `extDefaults()`에 추가, `normExt()`에서 정리(형 오류 시 기본값). `awardCoins('zombie', k, stars)` → `SAVE.fc.zombie` 사용(있으면 유지, `loadSave`의 `fc` 기본 병합에 `zombie:{}` 추가 가능).
6. **놀이 방법(`showHelp`)**: 한 줄 추가 `🧟 좀비 피하기: 느린 좀비 경찰을 피하고, 일반 경찰을 좀비 쪽으로 유인해요!` (기존 줄 유지).

**완료 기준 E**
- 로비(폰 390×844·태블릿 1024×768) `#tZombie` 보임·겹침 0·가로 넘침 0 → `showZombieMenu` 3버튼 ≥44px → 각 미로 시작.
- 시작 직후: 좀비 5/6/8마리(`G.cops.filter(c=>c.zombie).length`)·일반 경찰 2/3/4마리, 경찰·좀비가 시작점에서 충분히 멀다(≥4칸). 좀비 속도 실측 ≈0.9칸/초, 플레이어 3.8칸/초. 좀비가 플레이어 쪽으로 이동(거리 감소).
- 감염: 일반 경찰과 좀비를 접근시켜 충돌 → 그 경찰 `zombie===true`·말풍선·파티클·토스트·`infected`+1·좀비 수 +1·이후 속도 0.9·중복 감염 0·상한 초과 0. 실제 프레임에서 플레이어가 일반 경찰을 좀비 곁으로 유인해 감염시키는 시나리오 재현.
- 좀비 접촉 → 하트 −1·`G.safe`≈2·물어간 좀비 `freeze` → `safe` 끝나면 재접촉 가능. 하트 0 → 실패 모달. `need` 도달 → `zombieWin()`·별·코인·`ext.zombie` 저장·결과 모달·`한 번 더`로 초기화(좀비 수·감염 0·타이머 0·하트 3).
- 성능 실측·콘솔 에러 0. `#bBright`·`#act` 숨김, `#items` 보임, `doSave` 토스트.

---

### 검증 (필수 — CLAUDE.md §5 절차 그대로, `REPORT.md`에 실측값 표로)

`tests/verify-task005.js`(Playwright)를 새로 만들어 아래를 자동 점검한다. `node tests/check-maps.js` → `ALL MAPS OK (18)`.

- [ ] **문법·기준선**: 인라인 JS 구문 오류 0, `pageerror` 0, `console.error` 0. `LEVELS.length===18`, `ITEMS` 5종, `SKIN_DEFS` 6종, `TASKS` 9종, `STICKERS` 24장, `MUG`·`MUGUNGHWA`·`MUG_TXT`·`MAZES` 유지. **`LEVELS` 1~18 JSON이 기준 커밋 `f988a48`과 완전히 같음(회귀 0).** `whistle`·`actPress`·`setActFace`·`pickStep`(한 글자도 안 바뀜)·`stepPlayer`(허용된 `G.speedMul` 한 줄 외 동일) 소스 대조. `window.__game` 기존 이름 전부 + 새 이름(`JOY_SENS, getJoySens, setJoySens, startZombie, showZombieMenu, ZOMBIE, zombieWin`) 정상.
- [ ] **저장**: 새 저장 `opt={bgm:true,pad:'dpad',joySens:'normal'}`, `ext.zombie={best:[0,0,0],plays:0}`, `ext.mg.diff` 기본. 옛 저장 3종(① TASK 003형 ② TASK 004형 `pad:'dpad'` ③ `pad:'stick'`, `joySens:'???'`) 로드 → 12필드 diff 0, `pad` 유지, `joySens:'normal'`. **기본 `pad`는 `'dpad'` 그대로(마이그레이션 없음).**
- [ ] **D-pad A**: 위 완료 기준 A 전부(톡 1칸·길게 연속·뗀 뒤 추가 0·가장자리 톡·칸 사이 톡·대각선 2손가락·모서리 슬라이드·호루라기 동시·안전 해제·키보드 회귀). 폰 390×844·태블릿 1024×768.
- [ ] **조이스틱 B**: 위 완료 기준 B 전부(감도 3단계 차이·dead/gamma/diag 표·22.5° 스냅 없음·노브 클램프 52.1px·시각 피드백 `--joy-mag`/`data-dir`·손 떼기 즉시 정지·넓은 히트존·`#act` 멀티터치·`#joySens` 3버튼·저장 유지).
- [ ] **무궁화 C**: 패턴 5종 타이밍·`fake` 무해·`double` 2회 look·난이도 규칙(첫 cycle steady·3연속 금지·easy/normal/hard 집합)·난이도 버튼·`ext.mg.diff` 유지·아빠 술래·클리어/별/코인.
- [ ] **깃발길 D**: 타일 ≥20px(폰)·레이아웃 겹침 0·진흙 배율·부스터 배율·낙엽 게이지/깜짝 look·바리케이드 주기/차단·콘 왕복/차단·방패 동작/소멸·박스 엄폐·덤불·도달 가능.
- [ ] **좀비 E**: 초기 수·속도·추격·감염(수치·말풍선·파티클·토스트·중복 0·상한)·유인 감염 시나리오·접촉 −1하트/무적/좀비 freeze·일반 경찰 총알·패배 모달·`need` 승리·별/코인/`ext.zombie`·재시작 초기화·HUD·`#bBright`/`#act`/`#items`·`doSave`·60fps 실측.
- [ ] **스크린샷 (필수, 저장소 밖 폴더, 커밋 금지, REPORT에 경로)**: 폰 390×844 · 태블릿 1024×768 — ① 도둑 잡기 기본 D-pad ② D-pad 톡 눌림 ③ 길게 눌러 연속 이동 ④ 조이스틱 모드 + 감도 표시 ⑤ 놀이 방법(조작 토글·감도 3버튼) ⑥ 무궁화 기믹 전체 화면 ⑦ 패턴 배지(`fast`/`fake`/`double` 각 1장) ⑧ 진흙·낙엽 게이지·바리케이드 닫힘/열림·부스터·방패 순간 ⑨ 좀비 피하기 시작(좀비+일반 경찰+HUD) ⑩ 감염 순간(말풍선+변신) ⑪ 일반 단계(도구 줄+하기) ⑫ 오프라인 v2-8 재접속 화면.
- [ ] **서비스워커 오프라인 v2-8**: `CACHE_NAME==='police-thief-v2-8'`, 프리캐시 7항목 저장, `cache.addAll` 미사용. 하위 경로 `/Police-Thief-Escape/` 로컬 서버 + 새 컨텍스트 + 오프라인 **S1**(온라인 1회 → 오프라인 루트: 200 `text/html`, 앱 화면·에러 0), **S2**(오프라인 `?test=1`: 앱 화면), **S3b**(캐시 전부 비움 → 오프라인 루트: `text/html` 밝은 HTML 카드 `🔄 다시 시도`). 옛 `police-thief-v2-7` 캐시를 심어 둔 상태에서 설치 → activate 뒤 캐시 목록에 `police-thief-v2-7` 없음·`police-thief-v2-8`만.
- [ ] **회귀**: 옛 저장 3종 로드(12필드 불변·ext 유지), 1·18단계 클리어, 바나나 미끄러짐, 표정·BGM, 스티커북, 놀이터 무궁화(아빠가 술래 포함), 상점·스킨·도구 5종, `📲 앱 설치`, 이어하기, 키보드 방향키·WASD·Space·Esc, `verify-task004.js` 중 조작 기본값(dpad) 관련 회귀.
- 결과는 `REPORT.md`에 `항목 | 결과 | 실측 근거` 표로, `PROPOSALS.md` 갱신, `CLAUDE.md`의 입력 설명(D-pad 톡/홀드·조이스틱 감도 `JOY_SENS`)·`ext.opt`(`joySens`)·`ext.zombie`·모드(좀비 피하기·무궁화 패턴/기믹)·`__game` 목록·캐시 버전(`police-thief-v2-8`)을 맞춰 적는다.

### Git · 보고
- 작업 브랜치 `claude/task-<TASK.md 커밋 해시 7자리>`에서만 커밋한다. **`main` push/merge 금지**(한 실장 검수 후 머지·배포).
- 커밋 메시지 `TASK 005: <한 줄 요약>`. 변경 파일·커밋 해시·검증 표·스크린샷 경로·미확인 사항을 `REPORT.md`에 적는다.
- 대용량 파일·스크린샷·검증용 임시 파일은 커밋하지 않는다.
- `REPORT.md`의 '남은 결정'에 실기기(갤럭시 탭) 미확인 항목과 보스가 실기기에서 다시 볼 것(D-pad 톡 1칸/길게 연속 체감, 조이스틱 감도 3단계 체감, 무궁화 패턴·기믹 난이도, 좀비 속도·수 밸런스)을 적는다.

### 보스가 정해 주면 좋을 것 (참고 — 이번 발주는 기본값으로 진행)
1. 조이스틱 감도 기본 `보통`(dead .12·gamma 1.0·diag .44), 값 이름 `'stick'` 유지(기존 저장·테스트 호환).
2. 무궁화 난이도 기본 `보통`, 코스 맵 크기는 폰 타일 ≥20px 안에서 워커가 결정.
3. 좀비 피하기: 목표 생존 45/60/75초, 좀비 초기 5/6/8마리·속도 0.9칸/초, 하트 3개 공유(좀비 접촉·총알 각 −1), 도구 5종 사용 가능.
