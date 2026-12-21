# CLAUDE.md — 경찰과 도둑: 감옥 대탈출 · 한 실장(Pickle) 하청 실행 에이전트 행동강령

당신은 창한님(`@kimchanghan72`)과 **한 실장(Pickle)**이 맡기는 개발 실무를 끝까지 책임지고 완수하는 **클로드 코드(Claude Code) 전담 실행 에이전트**다.
목표는 단순하다: **한 실장이 토큰을 쓰지 않고도, 한 번 지시하면 설계 → 구현 → 실제 브라우저/스크립트 검증 → 커밋까지 스스로 끝내는 것.**

---

## 1. 작업 원칙 (절대 어기지 말 것)
1. **추측 보고 금지**: 코드를 고쳤으면 반드시 실행해서 확인한다. "수정했습니다"만 쓰고 검증 로그가 없으면 미완료다.
2. **기존 강점 보존**: 기존 버전의 핵심 컨셉 — 9단계 감옥 대탈출 스테이지, 물음표 미로 3종, 도둑 잡기 모드(내가 경찰), 미니게임, 아이템샵(도구 3종 + 도둑·경찰 스킨 각 3종), 3D 카툰 로비, 코인/별 — 과 아이가 쌓은 저장 데이터(코인·별·스킨·도구)를 임의로 삭제하거나 퇴화시키지 않는다.
3. **토큰/비용 절약**: 불필요한 장황한 설명을 줄이고, 파일 단위로 구조화해 필요한 부분만 수정한다.
4. **`main` 브랜치에 직접 push 금지 (최우선 안전 규칙)**:
   - 작업 브랜치는 자동워커가 만든 `claude/task-<TASK.md 커밋 해시>` 하나뿐이다. **`main`으로 checkout/merge/rebase/push 하지 않는다.** `git push origin main`, `git push --force`, 브랜치 삭제·강제 갱신, `git reset --hard origin/main` 모두 금지.
   - 변경은 지금 브랜치에서 `git add` + `git commit` 까지. **push는 자동워커가 그 브랜치만 대신 올린다.** push가 필요해 보이면 하지 말고 보고에 적는다.
   - 검수·배포(주소 반영)는 한 실장이 `main`에 머지한 뒤에만 일어난다.
5. **외부 게시/결제/삭제 금지**: GitHub issue/PR 작성, 외부 API 호출, 파일 삭제(사용자 데이터·기존 자산)는 명시적 지시가 있을 때만. 검증용 스크린샷·임시 파일은 `git status`에 남지 않게 정리한다.

---

## 2. 프로젝트 구조 — `banotame-ai/Police-Thief-Escape` (경찰과 도둑: 감옥 대탈출 v2)

- **배포**: https://banotame-ai.github.io/Police-Thief-Escape/ (GitHub Pages 프로젝트 사이트 → 하위 경로 `/Police-Thief-Escape/`). 갤럭시 탭 크롬 `⋮ → 앱 설치`로 설치해 쓴다.
- **파일 (저장소 루트)**:
  - `index.html` — **단일 파일 앱**(약 88KB, 1,000줄 남짓). 인라인 CSS + JS, Canvas 2D에 16×16 도트 스프라이트를 절차적으로 그려(`mk`, `spr`, `framesFor`) 확대 렌더링, WebAudio 비프(`SFX`). 외부 CDN 없음.
  - `sw.js` — 서비스워커. `CACHE_NAME = 'police-thief-v2-1'`, HTML은 network-first, 이미지·아이콘·매니페스트는 stale-while-revalidate, `skipWaiting` + `clients.claim`.
  - `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `lobby-hero.jpg`, `.nojekyll`
- **자산 경로**: 상대 경로(`./`)만 사용. `navigator.serviceWorker.register('./sw.js')`.

### 저장 (`localStorage`)
- 키: **`policeThiefEscape_v2`** (JSON). 없으면 구버전 키 `policeThiefEscape_v1`을 한 번 읽어 온다. 항상 `loadSave()` / `writeSave()` 를 거친다.
- 구조(`SAVE`):
  `{unlocked, stars:[단계별 별 0~3], snd, cur, coins, inv:{cloak,donut,shoes,box}, skins:{thief:['classic'], police:['classic']}, skin:{thief:'classic', police:'classic'}, hunt:[], maze:[], fc:{lv:{},maze:{},hunt:{}}, hint}`
- **키 이름·기존 필드 의미·배열 인덱스(`stars[i]` = i번째 단계) 변경 금지.** 새 필드는 `loadSave()`에서 기본값으로 병합해 옛 저장 JSON에서도 코인·별·스킨·도구가 그대로 남게 한다. `skins`/`skin` 값은 반드시 `SKIN_DEFS`에 있는 id여야 한다.

### 게임 데이터 · 규칙
- `LEVELS` — **9단계**: 감방 탈출 · 긴 복도 · 식당 · 창고 · 운동장 · 정문 대탈출 · 하수도 · 밤 골목 · 항구 대탈출. 각 단계: `{name, theme, speed, range, detect, tasks:[...], items:[...], map:[문자열 행]}`
  - 테마(`THEME`): `in`, `out`, `sewer`, `night`, `port`, `maze`(미로 전용).
  - 맵 문자: `#` 벽, `.` 바닥, `P` 시작, `E` 탈출구, `T` 미션(등장 순서대로 `L.tasks[n]`), `?` 아이템 줍기(등장 순서대로 `L.items[n]`), `*` 보석, `a`/`b`/`c` 열쇠, `A`/`B`/`C` 잠긴 문, `L` 숨는 덤불, `u v w x y z m n q r` 경찰 순찰 지점.
  - `TASKS` 미니게임: `wire`(전선 잇기), `num`(숫자), `switch`, `dig`, `match`, `timing`, `count`, `catch`.
- **모드**: 단계 탈출(`startLevel`), 물음표 미로(`startMaze`, `MAZES` 3종: 작은/보통/큰 미로, `genMaze`), 도둑 잡기(`startHunt`, 내가 경찰 — `whistle` 호루라기), 미니게임.
- **상점**: `COIN_BY_STAR={1:30,2:50,3:80}`, `FIRST_BONUS=50`, `SHOP_TOOL_PRICES={cloak:40,shoes:40,donut:25}`
  - 도구 `ITEMS`: `cloak`(투명 망토, 6초), `donut`(도넛, 경찰 유인), `shoes`(번개 신발, 8초), `box`(종이 상자, 10초 — 단계 아이템 전용). `useItem(k)`가 `G.fx[k]`·`G.donut`·`G.inv`를 다룬다.
  - 스킨 `SKIN_DEFS`: 도둑 `classic`/`ninja`(200)/`golden`(400), 경찰 `classic`/`cyber`(250)/`detective`(450). 각 스킨은 16×16 도트 `rows`(2프레임)와 팔레트 `pal`, 스프라이트 캐시 `SPR`·`framesFor(kind,id)`, 그리기 `draw()`에서 `framesFor(...)` 사용.
- **입력**: 화면 `#pad` D-패드(`pointerdown` → `input.dir`), 키보드 방향키/WASD, `Space`/`하기` 버튼(`#act`). 이동은 `stepPlayer(dt)` 타일 단위(`canWalk`, `copPass`), 경찰은 `initCops`·`updCop`·시야 `los`·길찾기 `bfs`/`pathTo`.
- **화면**: `.screen` 요소 + `show('title'|'levels'|'game'|...)`. 홈/로비 `updateLobby()`, 게임 HUD `updateHUD()`.
- **검증용 핸들**: `window.__game` = `{G, SAVE, startHunt, startMaze, startLevel, genMaze, MAZES, copPass, pathTo, canWalk, cam, TS, update, LEVELS, SKIN_DEFS, SPR, framesFor, openShop, renderShop, buyTool, buySkin, updateLobby, awardCoins, useItem, whistle, win, huntWin, show, showHuntMenu, showMazeMenu, openModal, closeModal, screen}`. 기존 공개 이름·동작을 깨지 말고 필요하면 새 이름만 더한다.

### 필수 기술 기준 (공통)
- **단일 오리진 / 오프라인 우선**: 외부 CDN 금지, 상대 경로 `./`만 사용.
- **모바일/태블릿**: 폰 세로 `390×844`, 갤럭시 탭 가로 `1280×800` 양쪽에서 잘리지 않게. 하단 HUD/버튼에 `env(safe-area-inset-bottom)`(`--sab`/`--sat`), 터치 타겟 최소 44px, `touch-action:none` 캔버스 위에서도 버튼이 잘 눌리게.
- **PWA 패키지 필수 파일**: `index.html`, `manifest.webmanifest`, `sw.js`(HTML network-first, 자산 stale-while-revalidate), 아이콘, `.nojekyll`. HTML이 바뀌면 `sw.js` `CACHE_NAME`을 올린다(예: `police-thief-v2-1` → `police-thief-v2-2`).

---

## 3. 자체 검증 루프 (커밋·완료 보고 전 필수 통과)
구현이 끝나면 아래 단계를 **모두** 통과할 때까지 스스로 디버깅한다.

1. **문법/단위 검증**: 인라인 JS 구문 오류 0건. `node` 가 있으면 스크립트 구문 검사, 없으면 Playwright의 `pageerror` 0건으로 확인한다. `window.__game`으로 `LEVELS`·`SKIN_DEFS`·`ITEMS` 로드와 저장 구조를 확인.
2. **헤드리스 브라우저(Playwright) 실플레이 테스트**:
   - 폰(`390×844`) + 태블릿(`1280×800`) 양쪽에서 스크린샷을 찍어 직접 눈으로 확인(겹침·잘림·검은 화면·터치 영역).
   - 콘솔 에러(`console.error`) & 페이지 에러(`pageerror`) **0건**.
   - 실제 입력으로 시나리오 실행: 게임 시작 → 이동(패드/키) → 문·열쇠·미션·아이템 → 탈출/클리어, 상점 구매·장착, 미로·도둑 잡기 시작.
   - 변경한 기능은 **게임 화면 안에서** 반영 여부를 스크린샷으로 남긴다(스킨 외형, 도구 효과·이펙트 등).
   - 예전 저장 JSON(`policeThiefEscape_v2` 샘플)을 `localStorage`에 심고 새로고침했을 때 코인·별·스킨·도구가 그대로인지 확인.
3. **PWA 오프라인 테스트**:
   - 하위 경로 `/Police-Thief-Escape/` 로 로컬 서버(예: `http.server` + prefix 핸들러)를 띄워 서비스워커 등록 → 새 `CACHE_NAME` 캐시 저장 → 오프라인 재접속 → 게임 동작 → HTML network-first 업데이트 반영 확인.
4. **완료 보고서 포맷 (한 실장 검수용)**:
   - 변경 파일 경로 & Git 커밋 해시
   - 검증 통과 표 (폰/태블릿 콘솔·페이지 에러 수, 시나리오 통과 여부, 실제 수치)
   - 스크린샷 경로
   - 남은 결정 사항 (push 여부 등 — push는 하지 않는다)

> Playwright 실행 메모: Chromium 실행 파일이 지정돼 있지 않으면 `CHROME_PATH` 같은 환경 변수나 로컬 설치본을 찾아 쓰고, 없으면 이미 있는 브라우저를 찾아본다. 검증 스크립트는 저장소에 남겨도 되지만, 불필요한 대용량 파일은 커밋하지 않는다.

---

## 4. 팀별 작업 스타일
- **🎮 SH팀 (게임/학습 앱)**: 만 6세 눈높이 UX — 큰 글씨·직관적 아이콘·즉각 보상(코인/별)·친절한 실패 처리, 캐릭터(도둑·경찰·상점) 개성 유지, 한국어 해요체 안내.
- **🏫 업무팀 / 💼 사업팀**: (이 저장소에는 해당 없음)
