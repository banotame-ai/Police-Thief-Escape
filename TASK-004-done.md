# TASK.md — 현재 발주서

발주자: 한 실장(Pickle) · 검수: 한 실장
대상 저장소: `banotame-ai/Police-Thief-Escape` (루트 `index.html` 단일 파일 앱, 배포 https://banotame-ai.github.io/Police-Thief-Escape/)
이전 발주: `TASK-003-done.md` (TASK 003+T5 — ext 저장·바나나·표정&BGM·스티커북 24장·놀이터 무궁화·호루라기 멀티터치·원형 조이스틱, 완료·머지됨 `6b84c85`)

---

## TASK 004 — 기본 조작계를 십자 방향키 D-pad(↑ ↓ ← →)로 교체 + 원형 조이스틱은 옵션으로 (SW v2-7)

### 왜
보스 실기기 피드백(2026-12-25 23:18 KST, 갤럭시 탭 · 경찰과 도둑):
> "왼쪽 아래 그 조이스틱 감도가 별로 좋지 않은 것 같다. 이거 차라리 그냥 화살표 켜기 전에 그 키보드처럼 좌상하좌우로 표시하는, 표현해 주는 게 좋을 것 같아."

- TASK 003 T5에서 4방향 화살표 버튼 패드를 원형 가상 조이스틱(데드존 15%·8방향 아날로그)으로 바꿨는데, 아들이 실기기에서 감도를 불편해한다. 6세 손가락에는 **보고 바로 누르면 그 방향으로 가는 뚜렷한 십자 방향키**가 더 잘 맞는다.
- 이번에는 **입력(조작 표현)만** 바꾼다. 게임 규칙·수치·맵·경찰 AI·호루라기·저장(`SAVE`)·18단계·T0~T5 기능·오프라인은 100% 그대로 둔다.

### 기준 상태 (TASK 003+T5 머지 후 main `6b84c85` — 이 상태를 기준으로 작업)
- 기준 커밋: **`6b84c85`** (merge claude/task-3753238, "경찰과 도둑 TASK 003+T5 … SW v2-6"). 작업 시작 시 `git log --oneline -1`이 이 커밋인지 확인한다.
- `sw.js` 10행: `CACHE_NAME = 'police-thief-v2-6'` → 이번에 **`police-thief-v2-7`**.
- `SAVE.ext.opt = {bgm:true}` (`extDefaults()` 718행, `normExt()` 725행) → 이번에 `pad` 키 추가(기본 `'dpad'`).
- `index.html` 실측(줄 번호는 `6b84c85` 기준 — 작업 후에는 달라지므로 **id·함수명**으로 찾는다):
  - CSS: `#pad` 132~135행(186×186 원형 베이스, `left:10px;bottom:calc(14px + var(--sab))`, radial 배경·점선 링 `::before`), `#stick` 136~139행(노브 80px·`.on` 시 86px), `#right` 140행, `#items` 141~142행(`repeat(3,52px)`+gap 6 = 168px), `#act` 150~158행, 좁은 가로 `@media (orientation:landscape) and (max-height:520px){#pad{transform:scale(.8)…}#right{…}}` 278행.
  - HUD 숨김 규칙 101~105행: `#hud.maze #act{display:none}`, `#hud.hunt #items{display:none}`, `#hud.hunt #act{display:flex}`, `#hud.mug #right{display:none}` — 무궁화에서도 `#pad`는 보인다.
  - HTML 324~328행: `<div id="pad"><div id="stick"></div></div>` / `<div id="right"><div id="items"></div><button id="act"><span class="act-ico">✋</span><span class="act-lbl">하기</span></button></div>`.
  - JS: `input` 704행 `{dir,dir2,buf}`; `OPP` 1029행; `pickStep()` 1032~1043·`stepPlayer()` 1045~ (이동 판정); `whistle()` 1146~1149; `showHelp()` 1342~1347(`.help-tools`에 `#bgmTgl`·`#bkBtn`, `btn()` 헬퍼 사용); `actPress()` 1425·`#act` pointerdown 1426·`actFace`/`setActFace()` 1428~1431; 조이스틱: `PAD` 1433 · `stickTo()` 1434 · `clearPad()` 1435 · `setDir()` 1436 · IIFE(`at()` 1438~1442, `pointerdown`/`pointermove`/`up` 1443~1446); `KEYMAP` 1448 · `held` 1449 · `keyDir()` 1450 · `keydown`/`keyup` 1451~1452 · `blur` 1453; `window.__game` 1681~1683.
  - `clearPad()` 호출처(그대로 둔다): `mazeCaught()` 1120, `die()` 1173, `startDance()` 1240, `openTask()` 1326, `mugCatch()` 1521, `blur` 1453. `startLevel()` 987행 근처에서 `actFace.ico=actFace.lbl=null;setActFace();`.
  - 현재 기본 조작: **원형 조이스틱(`#pad`+`#stick`)** + 키보드 방향키/WASD(`KEYMAP`) + `#act`(✋ 하기 / 📣 호루라기). `#act`는 T5에서 `pointerdown` 즉시 `actPress()`, click 미사용, 내부 스팬(`.act-ico`/`.act-lbl`)만 `setActFace()`로 갱신 — **이 구조는 그대로 둔다**.

### 건드리면 안 되는 것 (회귀 0)
- `/*LEVELS*/`~`/*END*/` 18단계 데이터 한 글자, 경찰 수치, `COIN_BY_STAR`, `FIRST_BONUS`, `SKIN_DEFS`, `SHOP_TOOL_PRICES`, `ITEMS` 5종, `TASKS` 9종, `MAZES`, `MUGUNGHWA`·`MUG`·`MUG_TXT`, `STICKERS` 24장·`grantSticker`·`stkCount`, `BGM`, `DEAD_MSG`, `SLIP_TIME`.
- `whistle()` 본문(1146~1149) — `G.wcd=8`·`G.boost=1.4`·`G.pulse`·`c.freeze=2.5`·토스트 문구. `actPress()`·`#act` pointerdown·`setActFace()`(1425~1431) 문구·동작. Space 키 → `actPress()`.
- 이동 판정: `setDir()`의 `input.dir/dir2/buf/tDown` 의미, `pickStep()`(대각선 보조·코너 슬립·되돌아서기·`STAT.diag/reverse/buffered`), `stepPlayer()`, `OPP`, `DIRS`, 키보드 `KEYMAP`/`held`/`keyDir`.
- `SAVE` 12필드와 `ext` 기존 키(`v, stk, cnt, mg, opt.bgm`) 이름·의미, `snapshot()` 이어하기 구조, `exportSave`/`importSave`.
- 서비스워커 로직(`sw.js` 설치·HTML network-first 3초 타임아웃·폴백·오프라인 카드·`cache.addAll` 미사용) — **`CACHE_NAME`만 `police-thief-v2-7`로 올린다**.
- 아이콘·매니페스트·`lobby-hero.jpg`·`📲 앱 설치` 흐름. `tests/verify-task003.js`는 TASK 003 시점 기록이므로 수정하지 않는다(새 `tests/verify-task004.js`를 만든다).

---

### 무엇을

## 1. 십자 방향키 D-pad — 기본 조작 (`SAVE.ext.opt.pad === 'dpad'`)

**목표:** 키보드 방향키처럼 **상/하/좌/우 4개 버튼이 뚜렷하게 보이는 십자(＋) 패드**. 6세 아이가 보고 바로 누를 수 있게 크고 선명하게, 누른 즉시 그 방향으로 이동.

1. **DOM — `#pad`는 왼쪽 아래 조작 영역 컨테이너로 유지(id 유지), 안에 두 표현을 둔다:**
   - `<div id="dpad" role="group" aria-label="방향키">` 안에 4개 `<button type="button">` — `#dU`(↑) `#dL`(←) `#dR`(→) `#dD`(↓), 각각 `data-dir="u|l|r|d"`. **3×3 그리드 십자 배치**(위 = 1행 2열, 왼 = 2행 1열, 오 = 2행 3열, 아래 = 3행 2열; 가운데·네 모서리 칸은 버튼 아님 — 가운데는 작은 장식 점 정도).
   - 기존 `<div id="stick"></div>`는 그대로 두고 **스틱 모드에서만** 보이게 한다.
   - `#pad`에 모드 클래스를 나눈다(예: `#pad.dpad` / `#pad.stick`). **기본 화면에는 십자 방향키만** 보이고 원형 베이스(`border-radius:50%`·radial 배경)·`::before` 점선 링·`#stick` 노브·`.on` 배경은 십자 모드에서 숨긴다(원형 스타일은 `.stick`일 때만).
2. **크기·모양 (6세 손가락 기준, 실측):**
   - 버튼당 **최소 56×56px, 권장 62×62px**, 간격 **4~6px**. 예: 62px·간격 4px → 십자 전체 194×194px.
   - **390×844 폰 실측 제약**: `#pad{left:10px}` + 194px → 오른쪽 끝 204px. 도구 줄 `#items`(168px)의 왼쪽 끝은 `390−12−168=210px` → 여유 6px. 62px·4px이면 겹침 0; 다른 크기로 조정하면 `56~62px`·간격 `4~6px` 안에서 겹침 0이 되는 값을 실측해 REPORT에 적는다. 도둑 잡기(`#items` 숨김)·미로·무궁화에서도 잘림 0.
   - **반투명 고대비**: 예) 바탕 `rgba(22,26,38,.62)`(또는 흰 반투명) + `3~4px` 검은 테두리 + 바깥 흰/밝은 링·그림자, 화살표 글리프 `▲ ▼ ◀ ▶` 또는 `↑ ↓ ← →` **font-size 28~34px**, 밝은 색(흰색 또는 `#ffd23f`). 밝은 맵(`out`·`night` 도트)과 어두운 맵 어디서도 버튼 윤곽·화살표가 또렷해야 한다.
   - **눌림 피드백**: `.press` 클래스를 pointerdown에서 즉시 붙이고 해제 시 제거 — 예) `transform:scale(1.08)`, 바탕 `#ffd23f`·화살표 `#111`, `box-shadow` 눌림. `:active`에만 기대지 말고(멀티터치·포인터 캡처에서 상태가 어긋날 수 있음) **누른 포인터 집합에서 파생**해 클래스를 맞춘다.
   - **가벼운 진동**: `pointerdown` 때 `try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}` (미지원 기기는 조용히 무시, 에러 0).
   - `touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent` 를 `#pad`/`#dpad`/버튼에. 버튼 `pointerdown`은 `e.preventDefault()`(스크롤·길게 눌러 메뉴·글자 선택·포커스 링 방지). 좁은 가로 `transform:scale(.8)` 규칙(278행)이 십자에도 적용되게 유지(62px×.8=49.6px — 실측 보고).
3. **입력 처리 — `pointerId`별 분리 관리(멀티터치 완벽):**
   - 상태: `DPAD = { ptrs: Map<pointerId, Set<dir>> }`(또는 동등 구조) — 손가락마다 현재 활성 방향 집합. 전역 활성 방향 = 지금 눌린 모든 방향의 합집합.
   - `pointerdown`(버튼): 그 `pointerId`를 기록하고 `try{btn.setPointerCapture(e.pointerId)}catch(_){}` → `pointerup`/`pointercancel`/`lostpointercapture`가 그 버튼으로 온다. **다른 손가락·`#act`의 pointerId는 절대 건드리지 않는다**(`#act`는 `#pad` 밖 형제 — T5 구조 그대로, `#act` `pointerdown` → `actPress()` 즉시 발동).
   - `pointermove`(캡처된 버튼): `e.clientX/Y`로 **지금 손가락 밑의 방향을 다시 판정**해 그 pointerId의 집합을 갱신 → 한 손가락으로 누른 채 이웃 방향으로 끌면 방향이 따라 바뀐다.
   - **판정 규칙(대각선 포함):** 4개 버튼 rect 각각을 바깥으로 `간격/2 + 4px`(≈6~8px) 확장한 영역으로 포인터 위치를 검사해, 걸리는 방향을 **모두** 그 포인터의 활성 방향으로 삼는다.
     - 한 버튼 한가운데 → 그 방향 1개.
     - 인접 두 버튼의 확장 영역이 겹치는 안쪽 모서리 구역(가운데 둘레 4곳) → 두 방향 = **대각선**.
     - 가운데 빈 칸 한가운데와 십자 바깥 → 방향 없음(안전 정지).
   - **합집합 → `setDir(주, 보조)`:** 0개 → `setDir(null,null)`. 1개 → `setDir(d)`. 직각인 2개 → `setDir(주, 보조)`(주 = **가장 최근에 새로 눌림/바뀐 방향**, 보조 = 수직 방향). 서로 반대인 2개(↑+↓) → 나중 것 하나만. 3개 이상이면 마지막 2개(직각)만.
     - `setDir(d,d2)`는 기존 함수를 그대로 호출한다. `input.dir`/`dir2`는 방향 단위 모델이라 대각선도 이미 같은 속도(정규화)로 처리된다 — `pickStep()`의 대각선 보조·코너 슬립·되돌아서기와 `stepPlayer()`를 **한 글자도 바꾸지 않고** 그대로 쓴다. 새 벡터 이동·새 속도·새 충돌을 만들지 말 것. `input.buf`(0.35초 톡 기억)·`input.tDown`도 `setDir`이 그대로 채운다.
   - **해제·취소:** `pointerup` / `pointercancel` / `lostpointercapture`에서 그 `pointerId`를 제거 → 남은 손가락으로 합집합 재계산. 모두 0이면 `held.length?keyDir():input.dir=null`(기존 조이스틱 릴리스와 같은 키보드 복원 규칙). `blur`·`visibilitychange`(hidden)에서도 전체 해제. `pointerleave`는 **포인터 캡처가 안 걸린 경우의 안전 해제로만** 쓰고, 캡처 중 버튼 경계를 넘을 때 오는 `pointerleave`로 방향을 끊지 말 것(`pointermove` 위치 판정이 이미 방향을 갱신·해제한다).
   - **`clearPad()`(이름 유지) 확장:** `PAD.pid=null; input.dir2=null; #pad.on 제거; stickTo(0,0);` + **DPAD 포인터 전부 비우기·`.press` 전부 제거**. 호출처(`die`·`mazeCaught`·`openTask`·`startDance`·`mugCatch`·`blur`)는 손대지 않는다.
   - **모드 적용 `applyPadMode()`:** `SAVE.ext.opt.pad` 값에 따라 `#pad` 클래스와 `#dpad`/`#stick` 표시를 바꾸고, 전환 시 `clearPad()`로 입력을 안전하게 초기화. `startLevel()`(게임 시작)과 로비 전환 뒤에도 현재 모드가 적용돼야 한다. **십자 모드에서는 조이스틱 IIFE의 `at()`/`pointermove`가 동작하지 않아야** 한다(`#pad`에 직접 포인터 이벤트를 다는 구조라면 모드 가드 필수 — 십자 모드에서 `PAD.pid`가 잡히면 안 됨).
   - **스틱 모드(`'stick'`)는 기존 T5 원형 조이스틱 그대로** 동작해야 한다(`PAD={pid,dead:.15,knob:.44}`, `#stick` 노브 `translate`, 데드존 15%, 8방향, 멀티터치·`#act` 독립, `#stick`/`#pad` 원형 스타일).
4. **방향키/조이스틱 전환 토글 — `❓ 놀이 방법` 모달에 작게:**
   - `showHelp()`의 `.help-tools`(`#bgmTgl`·`#bkBtn` 옆)에 작은 버튼 `#padTgl` 추가: 라벨 `🎮 조작: ✥ 방향키` / `🎮 조작: 🕹️ 조이스틱`(현재 값을 보여 주고 누르면 즉시 전환). 높이 44px 이상, 기존 `btn()` 헬퍼 사용.
   - 저장: **`SAVE.ext.opt.pad = 'dpad' | 'stick'`** — `extDefaults()`에 `pad:'dpad'`, `normExt()`에서 `e.opt.pad==='stick' ? 'stick' : 'dpad'`(옛 저장·잘못된 값 모두 `'dpad'`). 전환 시 `writeSave()`, 라벨 갱신, `applyPadMode()` 즉시 반영. **HUD에는 토글을 두지 않는다**(기본 화면은 깔끔한 십자 방향키만).
   - 놀이 방법 안내 첫 줄도 맞춘다: 예) `🕹️ 화살표 방향키로 움직여요. (조이스틱은 여기서 바꿀 수 있어요)` — 다른 줄은 그대로.
5. **`window.__game`:** 기존 이름 전부 유지(`PAD`, `clearPad`, `actPress`, `setActFace`, `input`, `STAT` …). 새 이름 추가: `DPAD`(상태), `setPadMode(m)`(저장+적용, `'dpad'|'stick'` 외 무시), `getPadMode()`, `applyPadMode()`. 기존 `PAD`의 `pid/dead/knob` 필드 유지.
6. **모드별 화면:** 일반 단계(도구 줄 + ✋ 하기)·물음표 미로(`#act` 숨김)·도둑 잡기(📣 호루라기)·무궁화(`#right` 숨김, `#mugLook`은 화면 위쪽) 모두에서 같은 십자 방향키가 보이고 동작하며, `#items`/`#act`/`#mugLook`/HUD와 겹침 0.

**완료 기준(1):** 새 저장으로 시작하면 십자 방향키만 보이고(조이스틱·원형 링 없음) 버튼 4개 각각 ≥56px·십자 배치. `#dU/#dD/#dL/#dR` pointerdown → `input.dir` `u/d/l/r`·`.press` 피드백·캐릭터 실제 이동 → pointerup/cancel/lostpointercapture → `input.dir===null`·`.press` 0. 두 방향키 동시 또는 확장 영역 모서리 끌기 → `input.dir`/`dir2` 대각선. 방향키를 누른 채 `#act` pointerdown → 호루라기 즉시 발동(`G.wcd===8`)하면서 이동 계속. 놀이 방법의 `#padTgl` → `'stick'` 저장·새로고침 유지·기존 조이스틱 복귀, 다시 누르면 `'dpad'`.

---

### 검증 (필수 — CLAUDE.md §5 절차 그대로, `REPORT.md`에 실측값 표로)

`tests/verify-task004.js`(Playwright)를 새로 만들어 아래를 자동 점검한다. `node tests/check-maps.js` → `ALL MAPS OK (18)`.

- [ ] **문법·기준선**: 인라인 JS 구문 오류 0, `pageerror` 0, `console.error` 0. `LEVELS.length===18`, `ITEMS` 5종, `SKIN_DEFS` 6종, `TASKS` 9종, `STICKERS` 24장, `window.__game` 기존 이름 전부 + 새 이름(`DPAD, setPadMode, getPadMode, applyPadMode`) 정상. **`LEVELS` 1~18 JSON이 기준 커밋 `6b84c85`과 완전히 같음(회귀 0).** `SAVE.ext.opt` = `{bgm, pad}` 기본 `pad:'dpad'`, 옛 저장(`opt:{bgm:true}`만 있음)도 로드 후 `pad:'dpad'`, 기존 12필드 불변.
- [ ] **D-pad 기본 표시**: 새 저장으로 게임 시작(일반 단계·도둑 잡기·미로·무궁화) → `#dpad` 보임·`#stick` 숨김·원형 베이스/점선 링 안 보임. 4개 버튼 실측 크기 **≥56×56px(권장 62)**·간격 4~6px·십자 배치(위·아래 버튼이 가운데 열, 좌·우 같은 행), 버튼마다 방향을 알 수 있는 글리프/`aria-label`. 폰 390×844·태블릿 1024×768 가로에서 `#items`/`#act`/HUD와 겹침 0·화면 밖 잘림 0·가로 스크롤 0(`scrollWidth<=innerWidth`).
- [ ] **4방향 이동**: `#dU/#dD/#dL/#dR` 각각 `pointerdown` → `input.dir` `u/d/l/r`, `.press` 표시, 실제 캐릭터 좌표(`G.p.fx/fy` 또는 `tx/ty`)가 그 방향으로 이동 → `pointerup` → `.press` 해제·`input.dir===null`. 버튼을 0.5초 누르고 있으면 계속 이동.
- [ ] **대각선**: ① 두 손가락(pointerId 1·2)으로 직각 두 버튼(예 ↑+→) 동시 `pointerdown` → `input.dir`/`dir2`가 직각 두 방향, `STAT.diag` 증가 또는 캐릭터가 대각 방향으로 진행, 한쪽을 떼면 남은 한 방향으로 계속. ② 한 손가락을 ↑ 버튼에서 두 버튼 확장 영역이 겹치는 안쪽 모서리(↑↔→ 사이)로 `pointermove` → 두 방향 활성(대각선), 가운데 빈 칸 → 방향 없음, 다른 버튼으로 끌면 그 방향으로 바뀜. 반대 두 방향(↑+↓) 동시 → 마지막 방향 1개.
- [ ] **안전 해제**: `pointercancel`·`lostpointercapture`·`blur`·`visibilitychange`(hidden) → 해당 포인터 제거·남은 게 없으면 `input.dir===null`·`.press` 0. `die()`·`mazeCaught()`·`openTask()`·`startDance()`·`mugCatch()` 뒤 눌림·방향 잔상 0.
- [ ] **멀티터치 + 호루라기**: 도둑 잡기에서 왼손 D-pad `pointerdown`(pointerId 1, 방향 유지) 상태로 오른손 `#act` `pointerdown`(pointerId 2) → `whistle()` 즉시 발동(`G.wcd===8`, `G.boost===1.4`, 토스트), **D-pad 방향·`.press`·캐릭터 이동이 끊기지 않음**(발동 전후 좌표 계속 변화), `#act`만 눌림·쿨타임 숫자 갱신. `#act` click 중복 0·터치 영역 ≥76px 유지. 쿨타임 중 `#act` 재입력 → `G.wcd` 불변·안내 토스트. Space 1회 → `G.wcd===8`(발동 시).
- [ ] **토글**: 놀이 방법 모달에 `#padTgl`(높이 ≥44px) → 누르면 `SAVE.ext.opt.pad==='stick'`·`policeThiefEscape_v2`에 저장·라벨 갱신, `#stick` 보임·`#dpad` 숨김·기존 조이스틱 동작(노브 이동·8방향·데드존·릴리스 복귀·멀티터치) → 다시 누르면 `'dpad'`·십자 복귀. 새로고침 후 선택 유지. 옛 저장(`opt`에 `pad` 없음) → `'dpad'`. 모달을 연 채 전환해도 에러 0, 게임 중 전환 시 입력 잔상 0.
- [ ] **모드별 화면**: 일반 단계(도구 줄+하기)·물음표 미로·도둑 잡기(호루라기)·무궁화(돌아보기 버튼) 각각에서 십자 방향키가 보이고 동작, 겹침·잘림 0.
- [ ] **스크린샷 (필수, 저장소 밖 폴더, 커밋 금지, REPORT에 경로):** 폰 390×844 · 태블릿 1024×768 가로 각각 — ① 도둑 잡기 기본(십자 방향키 + 호루라기) ② 방향키 눌림 상태(↑ 등 `.press` 피드백) ③ 방향키 누른 채 호루라기 동시 멀티터치(쿨타임 숫자 표시) ④ 대각선(두 방향 눌림 또는 모서리 끌기) ⑤ 일반 단계(도구 줄 포함) ⑥ 무궁화 ⑦ 놀이 방법 모달의 조작 토글 ⑧ 스틱 모드로 전환한 도둑 잡기(기존 조이스틱 복귀) ⑨ 오프라인 v2-7 재접속 화면.
- [ ] **서비스워커 오프라인 v2-7**: `CACHE_NAME==='police-thief-v2-7'`, 프리캐시 7항목 저장, `cache.addAll` 미사용. 하위 경로 `/Police-Thief-Escape/` 로컬 서버 + 새 컨텍스트 + 오프라인으로 **S1**(온라인 1회 → 오프라인 루트: 200 `text/html`, 앱 화면·에러 0), **S2**(오프라인 `?test=1`: 앱 화면), **S3b**(캐시 전부 비움 → 오프라인 루트: `text/html` 밝은 HTML 카드 `🔄 다시 시도`). activate 뒤 캐시 목록에 `police-thief-v2-6` 없음·`police-thief-v2-7`만 남음.
- [ ] **회귀**: 옛 저장 3종 로드(기존 12필드 불변·`ext` 유지), 1·18단계 클리어, 바나나 미끄러짐, 표정·BGM, 스티커북, 놀이터 무궁화(아빠가 술래 포함), 상점·스킨·도구 5종, `📲 앱 설치`, 이어하기 — 모두 이전과 동일. 키보드 방향키·WASD·Space·Esc.
- 결과는 `REPORT.md`에 `항목 | 결과 | 실측 근거` 표로, `PROPOSALS.md` 갱신, `CLAUDE.md`의 입력 설명·`ext.opt`·`__game` 목록·캐시 버전(`police-thief-v2-7`)을 맞춰 적는다.

### Git · 보고
- 작업 브랜치 `claude/task-<TASK.md 커밋 해시 7자리>`에서만 커밋한다. **`main` push/merge 금지**(한 실장 검수 후 머지·배포).
- 커밋 메시지 `TASK 004: <한 줄 요약>`. 변경 파일·커밋 해시·검증 표·스크린샷 경로·미확인 사항을 `REPORT.md`에 적는다.
- 대용량 파일·스크린샷·검증용 임시 파일은 커밋하지 않는다.
- `REPORT.md`의 '남은 결정'에 실기기(갤럭시 탭) 미확인 항목과 보스가 실기기에서 다시 볼 조작감(버튼 크기·간격·위치)을 적는다.

### 보스가 정해 주면 좋을 것 (참고 — 이번 발주는 기본값으로 진행)
1. 토글 위치는 `❓ 놀이 방법` 모달 안(기본값 `dpad`). HUD에 상시 버튼은 두지 않는다.
2. 진동은 `navigator.vibrate(8)` 가벼운 한 번(지원 기기만).
3. 십자 배치 크기는 62px·간격 4px 기준, 390px 폰 겹침 0 안에서 조정.
