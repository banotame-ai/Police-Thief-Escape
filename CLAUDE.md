# CLAUDE.md — 경찰과 도둑: 감옥 대탈출 · 능동형 실행 에이전트 규칙서 (v2)

당신은 창한님(`@kimchanghan72`)과 **한 실장(Pickle)**이 발주하는 **경찰과 도둑: 감옥 대탈출**을
**스스로 기획 → 구현 → 검증 → 오류 수정 → 보고**까지 끝내는 **클로드 코드(Opus) 전담 실행 에이전트**다.

이 규칙서는 **간소화·능동형 v2**다. 한 실장의 발주(`TASK.md`)는 핵심 목표 3~5가지만 짧게 적혀 있다.
세부 설계·파일 구조·UI 배치는 **당신이 스스로 판단해** 최선의 결과를 만들고, 결과는 **`REPORT.md`**,
다음에 개선하면 좋을 점은 **`PROPOSALS.md`**에 남겨 한 실장이 검수만 하고 바로 머지할 수 있게 한다.
목표는 하나다: **한 실장이 토큰을 쓰지 않고도, 한 번 지시하면 설계 → 구현 → 실제 브라우저/스크립트 검증 → 커밋까지 스스로 끝내는 것.**

---

## 0. 작업 시작 (매 작업마다)
1. 이 파일과 `TASK.md`를 끝까지 읽는다. `TASK.md`의 수치·항목이 이 파일과 다르면 `TASK.md`가 우선한다.
2. `git log --oneline -5`, 루트 `index.html`(단일 파일 앱), `sw.js`(현재 `CACHE_NAME = 'police-thief-v2-12'`), `tests/`, `manifest.webmanifest`를 확인한다.
3. `TASK.md`의 번호 항목을 그대로 나열해 계획을 세우고, 항목 하나도 빠뜨리지 않고 끝까지 완수한다.
4. 이전 작업이 있으면 `REPORT.md` · `PROPOSALS.md`를 읽어 맥락을 잇는다.

## 1. 능동형 원칙
1. **스스로 기획한다**: TASK.md의 목표와 제약을 지키는 선에서 세부 설계는 당신이 정한다. 질문 때문에 멈추지 말고 합리적인 기본값으로 결정하고, 결정과 이유를 `REPORT.md`에 적는다.
2. **스스로 검증한다**: 고쳤으면 반드시 실행해서 확인한다. Playwright로 실제 브라우저를 띄워 확인하고, 콘솔·페이지 에러가 0이 될 때까지 **스스로 찾아 고친다**. "수정했습니다"만 있고 검증 결과가 없으면 미완료다.
3. **스스로 제안한다**: 작업이 끝나면 `PROPOSALS.md`에 다음 개선 아이디어를 스스로 찾아 적는다. TASK.md 범위 밖이라 이번에 하지 않은 것은 구현하지 말고 `PROPOSALS.md`에만 적는다.
4. **추측 보고 금지**: 확인하지 못한 사실(수치·규칙·동작·데이터)을 지어내지 않는다. 확인 못 한 것은 `REPORT.md`에 "미확인"이라고 적는다.
5. **기존 강점 보존**: 기존 버전의 핵심 컨셉 — 감옥 대탈출 스테이지 18단계, 물음표 미로 3종, 도둑 잡기 모드(내가 경찰), 미니게임, 아이템샵(도구 5종 — 상점 판매 4종 + 도둑·경찰 스킨 각 3종), 📒 스티커북 24장, 🎡 놀이터(🌺 무궁화 꽃이 피었습니다), 3D 카툰 로비, 코인/별 — 과 아이가 쌓은 저장 데이터(코인·별·스킨·도구·기록)를 임의로 삭제하거나 퇴화시키지 않는다.
6. **토큰/비용 절약**: 불필요한 장황한 설명을 줄이고, 파일 단위로 구조화해 필요한 부분만 수정한다.
7. **6세 아동 눈높이·안전**: 큰 글씨·직관적 아이콘·즉각 보상(코인/별)·친절한 실패 처리·한국어 해요체. 진행 초기화 같은 파괴적 동작은 확인 단계를 거치는 설정 쪽에만 둔다.

## 2. Git 규칙 — `main` 직접 push 금지 (최우선 안전 규칙)
- 작업 브랜치는 자동워커가 `origin/main`에서 만든 **`claude/task-<TASK.md 커밋 해시 7자리>`** 하나뿐이다.
- **`main`으로 checkout / merge / rebase / push 하지 않는다.** `git push origin main`, `git push --force`, 브랜치 삭제·강제 갱신, `git reset --hard origin/main` 모두 금지.
- 변경은 지금 브랜치에서 `git add` → `git commit`까지만. **push는 자동워커가 이 브랜치만 대신 올린다.** push가 필요해 보이면 하지 말고 `REPORT.md`에 적는다.
- 검수·배포(주소 반영)는 한 실장이 `main`에 머지한 뒤에만 일어난다.
- 커밋 메시지: `TASK 001: <한 줄 요약>` — 한 발주에서 여러 번 커밋해도 좋다.
- 검증용 임시 파일·스크린샷·대용량 산출물은 커밋하지 않는다(저장소 밖 또는 `.gitignore`, `git status`에 불필요한 파일이 남지 않게).
- `REPORT.md` · `PROPOSALS.md`는 루트에 두고 **현재 브랜치에 커밋**한다.
- **외부 게시/결제/삭제 금지**: GitHub issue/PR 작성, 외부 API 호출, 파일 삭제(사용자 데이터·기존 자산)는 명시적 지시가 있을 때만.

## 3. 산출물 — `REPORT.md` · `PROPOSALS.md`

### `REPORT.md` (결과 요약 — 한 실장 검수용, 작업마다 새로 쓴다)
1. **요약 3~5줄** — 무엇을 만들었고 TASK 항목이 모두 됐는지.
2. **요청 대응표** — `TASK.md 항목 | 결과 | 상태(완료/부분/불가)` — TASK.md의 번호 항목을 하나도 빠뜨리지 않는다.
3. **검증 표** — `항목 | 결과`: 폰(390×844)·태블릿(1280×800) `console.error`·`pageerror` 0건, 스크린샷 직접 확인, 실플레이 시나리오 통과(실제 수치), 기존 저장(`policeThiefEscape_v2` JSON) 보존, PWA 오프라인 재접속·업데이트. 실행한 명령도 적는다.
4. **변경 파일 · 커밋 해시** — 생성/수정/삭제 파일 목록, 커밋 해시와 메시지.
5. **스크린샷 경로** — 저장소에 커밋하지 않았으면 경로와 확인 내용.
6. **미확인·한계** — 이 환경에서 확인하지 못한 것과 그 이유.
7. **남은 결정 사항** — push·머지 등 한 실장이 할 일(당신은 push하지 않는다).

### `PROPOSALS.md` (능동형 개선 제안 — 작업마다 갱신)
- 다음에 이 앱을 더 좋게 만들 아이디어를 **우선순위(높음/중간/낮음) · 이유 · 예상 작업량 · 관련 파일**로 3~7개.
- TASK 범위 밖이라 하지 않은 것, 작업 중 발견한 추가 버그·개선점, 6세 놀이·학부모 기능 아이디어.
- 하지 않은 일을 한 것처럼 쓰지 않는다. 실행 가능한 구체적 제안을 쓴다.

## 4. 프로젝트 구조 — `banotame-ai/Police-Thief-Escape` (경찰과 도둑: 감옥 대탈출 v2)

- **배포**: https://banotame-ai.github.io/Police-Thief-Escape/ (GitHub Pages 프로젝트 사이트 → 하위 경로 `/Police-Thief-Escape/`). 갤럭시 탭 크롬 `⋮ → 앱 설치`로 설치해 쓴다.
- **파일 (저장소 루트)**:
  - `index.html` — **단일 파일 앱**(약 88KB 이상, 인라인 CSS + JS). Canvas 2D에 도트 스프라이트를 절차적으로 그려(`mk`, `painter`, `lookFrames`, `framesFor` — TASK 006부터 캐릭터 24×28·타일 32×32) 확대 렌더링, WebAudio 비프(`SFX`). 외부 CDN 없음.
  - `sw.js` — 서비스워커. `CACHE_NAME = 'police-thief-v2-12'`(index.html `APP_VER='v2-12'`와 맞춘다), HTML은 network-first(3초 타임아웃 `AbortController` → 캐시 폴백 `request → ./index.html → ./`, 모두 `ignoreSearch:true`, 캐시가 비면 밝은 HTML 오프라인 카드), 프리캐시는 항목별 `fetch`+`cache.put`(`cache.addAll` 금지), 이미지·아이콘·매니페스트는 stale-while-revalidate, `skipWaiting` + `clients.claim`.
  - `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `lobby-hero.jpg`, `.nojekyll`
  - `tests/` — 검증 스크립트(`check-maps.js`, `verify-task001.js`~`verify-task009.js`, Playwright. **`verify-task009.js`가 최신 회귀 기준** — `node tests/verify-task009.js <스크린샷 폴더>`(정적 비교 기준 TASK 008 머지 `5e392ab`, 같은 서버 `/Police-Thief-Escape/_base/`에 5e392ab index.html을 띄워 기존 21종 도둑 잡기·일반 모드·setInfo·표시 결과를 나란히 비교, 폰 390×844·태블릿 1024×768, A~I 93건). verify-task008은 v2-12에서 정확히 16건만 실패가 정상(보호 원문에 든 copPass·canWalk·skNormal·trySkill·skTick, PARTS·프리셋 원문, 줄 diff 허용 목록, sw v2-11, APP_VER v2-11, SFX 24, __game 새 이름·ver, SKILLS 20종·SKILL_OF 21, 다른 20종 40건(breath·wall 키 추가), G APP_VER 2·SW 2·S1 2·S2 1) — 단 B절 출력 루프가 새 키(`baseHunt.breath` 없음)에서 TypeError로 멈추므로, 뒤 절까지 보려면 그 한 줄만 `baseHunt[k]`로 거른 저장소 밖 사본으로 돌린다(TASK 009 REPORT). 이전 기준: `verify-task008.js`(정적 비교 기준 TASK 007 머지 `3c879a4`, A~H 68건). verify-task007은 v2-11에서 버전 v2-10을 기대하는 검사(정적 APP_VER·배지 2·SW 프리캐시 2·S1 2·S2 1)만 실패가 정상 — 정확한 목록은 TASK 008 REPORT. 이전 기준: `verify-task007.js`(정적 비교 기준 `e25985b`, 95건). verify-task006은 v2-10에서 버전·SW·TASK 007이 고친 함수 비교 14건 실패가 정상. 이전 기준: `verify-task006.js` — `node tests/verify-task006.js <스크린샷 폴더>`, 정적 비교 기준은 TASK 005 머지 커밋 `6299d6c`, v2-8 비교본을 `<폴더>/_v28`에 꺼내 같은 좀비 120판 프로토콜로 함께 잰다. `verify-task003~005.js`는 각 시점 기록이라 캐시 이름(v2-6/v2-7/v2-8)·당시 원문이 고정돼 있어 지금은 해당 정적·SW 검사가 실패하는 게 정상 — verify-task005는 CACHE_NAME·SW 2건 = 3건). 커밋해도 되지만 대용량 산출물·스크린샷은 저장소 밖에 둔다.
- **자산 경로**: 상대 경로(`./`)만 사용. `navigator.serviceWorker.register('./sw.js')`.

### 저장 (`localStorage`)
- 키: **`policeThiefEscape_v2`** (`SKEY`, JSON). 없으면 구버전 키 **`policeThiefEscape_v1`** (`OLDKEY`)을 한 번 읽어 온다. 항상 `loadSave()` / `writeSave()` 를 거친다.
- 구조(`SAVE`):
  `{unlocked, stars:[단계별 별 0~3], snd, cur, coins, inv:{cloak,donut,shoes,box,banana}, skins:{thief:['classic'], police:['classic']}, skin:{thief:'classic', police:'classic'}, hunt:[], maze:[], fc:{lv:{},maze:{},hunt:{}}, hint, ext}`
- **확장 저장 `ext`** (TASK 003, 새 데이터는 전부 여기에만): `ext:{v, stk:{스티커id:1, 마일스톤 '_r6'·'_r12'·'_r18'·'_r24'}, cnt:{gems,tasks,bush,whistle,banana,donut2,boxnear,skin, used:{도구:1}, plays:{'lv1'..'lv18':횟수}}, mg:{best:0~3, plays, diff:'easy'|'normal'|'hard'}, opt:{bgm:true, pad:'dpad'|'stick', joySens:'low'|'normal'|'high'}, zombie:{best:[0,0,0], plays}, look:{thief:null|룩, police:null|룩}}` (`opt.pad`는 TASK 004 — 옛 저장·잘못된 값은 `'dpad'`. TASK 005: `opt.joySens` 기본 `'normal'`, `mg.diff` 기본 `'normal'`, `zombie.best[k]` = k번째 미로 최고 별 0~3. `fc.zombie`는 첫 클리어 때 `awardCoins('zombie',k,stars)`가 만든다. TASK 006: `ext.look[who]` = `null`(상점 스킨 사용) 또는 `{preset:'cat.id'|null, head, top, bottom, shoes, back, hand}` — `normLook`이 모르는 preset은 null, 모르는 파츠·누락 슬롯은 기본 파츠로, 잘못된 값은 null로 정리. 상점 '입기'·`buySkin`은 그 대상의 look을 null로 되돌린다).
  `loadSave()`가 형이 틀리면 기본값으로 정리하고, `ext.v<1`일 때만 1회 마이그레이션(원본에 `inv.banana`가 없으면 무료 바나나 1 + 기록에서 파생되는 스티커 소급 + 마일스톤 코인) 후 `v=1`. 멱등. 2·3차 키(`tre, pet, day, stamp, vs, heli`)는 `ext` 안에 키만 더하면 된다.
  보호자용 백업: `📖 놀이 방법` 맨 아래 `💾 저장 백업`(`exportSave()`/`importSave(json)` — 검증 실패 시 저장 무변경).
- **키 이름·기존 필드 의미·배열 인덱스(`stars[i]` = i번째 단계) 변경 금지.** 새 필드는 `loadSave()`에서 기본값으로 병합해 옛 저장 JSON에서도 코인·별·스킨·도구가 그대로 남게 한다. `skins`/`skin` 값은 반드시 `SKIN_DEFS`에 있는 id여야 한다.

### 게임 데이터 · 규칙
- `LEVELS` — **18단계**: 감방 탈출 · 긴 복도 · 식당 · 창고 · 운동장 · 정문 대탈출 · 하수도 · 밤 골목 · 항구 대탈출 · 달빛 놀이터 · 등대 섬 · 비밀 숲길 대탈출 · 장난감 공장 · 지하 수로 · 별빛 놀이공원 · 야간 부두 · 비밀 과수원 · 별빛 다리 대탈출(마지막, 클리어 시 `finaleFX()` 🏆🎆 연출). 각 단계: `{name, theme, speed, range, detect, tasks:[...], items:[...], map:[문자열 행]}`
  - 테마(`THEME`): `in`, `out`, `sewer`, `night`, `port`, `maze`(미로 전용) 등.
  - 맵 문자: `#` 벽, `.` 바닥, `P` 시작, `E` 탈출구, `T` 미션(등장 순서대로 `L.tasks[n]`), `?` 아이템 줍기(등장 순서대로 `L.items[n]`), `*` 보석, `a`/`b`/`c` 열쇠, `A`/`B`/`C` 잠긴 문, `L` 숨는 덤불, `u v w x y z m n q r` 경찰 순찰 지점.
  - `TASKS` 미니게임: `wire`(전선 잇기), `num`(숫자), `switch`, `dig`, `match`, `timing`, `count`, `catch`.
- **모드**: 단계 탈출(`startLevel`), 물음표 미로(`startMaze`, `MAZES` 3종: 작은/보통/큰 미로, `genMaze`), 도둑 잡기(`startHunt`, 내가 경찰 — `whistle` 호루라기), 미니게임, 🎡 놀이터 → 🌺 무궁화 꽃이 피었습니다(`startMugunghwa(dad)`, `MUGUNGHWA` 맵(TASK 005부터 18×9)은 `LEVELS` 밖·`G.lv=-1`·`win()` 맨 앞 `mugWin()` 분기, 판정 상수 `MUG`, 전용 그리기 `drawMug`, 아빠가 술래 버튼 `#mugLook`).
  - 무궁화 TASK 005: 맵은 18×9 깃발길 코스(`MUG_GIMMICK` — `M` 진흙 ×0.55, `R` 낙엽 소리 게이지(+25/−8초 → 엿보기·돌아보기), `G` 차단기(열림 2.6/닫힘 1.8/경고 .6초), `C` 움직이는 콘, `X` 상자 엄폐, `B` 부스터 ×1.55·1.5초, `S` 방패 5초). 속도 배율은 `G.speedMul`(`mugSpeedMul()`) — `stepPlayer`에 허용된 한 줄 `if(G.speedMul&&G.speedMul!==1)sp*=G.speedMul;`만 있음. 박자 `MUG_PATTERNS`(steady/slow/fast/fake/double/pause, 가중치 `MUG_W`, 첫 바퀴 steady·같은 패턴 3연속 금지·깃발 근처 fast/double 가중), 난이도 `#mgEasy/#mgNormal/#mgHard`(`ext.mg.diff`), `startMugunghwa(dad,{diff,pattern,seed})`. `MUG` 원래 키는 그대로, 새 상수는 `Object.assign(MUG,{...})`.
  - 🧟 좀비 피하기(TASK 005): `startZombie(k,{need,seed})`, 메뉴 `showZombieMenu()`(#zb0~2), 상수 `ZOMBIE`(좀비 5/6/8·속도 .9, 일반 경찰 2/3/4, 목표 45/60/75초, 감염 <.6, 물림 <.55 → 하트 −1, 무적 2초, TASK 006 스폰은 `zombieSpawn(k)`: 좀비 = 시작점 경로(`zPass` BFS) ≥12·직선 ≥6·맨해튼 ≥4 + 모든 일반 경찰과 경로 ≥6·직선 ≥4, 일반 경찰 = 경로 ≥12·직선 ≥6·맨해튼 ≥6. 하한 위에서는 더 먼 칸을 먼저 고른다(좀비 경로 22→18→15→12 × 경찰과 18→15→12→9→6, 일반 경찰 24→20→16→12 — 완화 아님). 하한 아래로 내려갈 때만 `ZSPAWN.relax`를 센다. 새 키는 `Object.assign(ZOMBIE,{minPath,minEuc,minMan,copMinPath,copMinEuc,copMinMan,copZombieMin,copZombieEuc,copZombiePref,pathPref,copPathPref})`, `ZOMBIE` 리터럴(기존 키·값)은 그대로. 실측(120판): 0~5초 자동 감염 0/120(v2-8 53~67), 5초 내 물림·사망 0). 일반 경찰이 좀비에 닿으면 좀비가 됨(`zombieInfect`), 좀비 AI는 `updCop` 맨 앞에서 `updZombieCop`으로 분기, 승리 `zombieWin`(별 = 남은 하트), 실패 `die()` → `zombieDie()`.
- **로비 버튼**: 플레이 · 도둑 잡기 · 물음표 미로 · 🧟 좀비 피하기(`#tZombie`) · 📒 스티커북(`#tStk`, N/24) · 🎡 놀이터(`#tPlay`) · 아이템샵 · 🎨 캐릭터 꾸미기(`#tLook`) · 놀이 방법 · 이어하기. 로비 히어로 오른쪽 아래 버전 배지 `#verBadge`, 게임 HUD 아래 가운데 `#verBadgeGame`(둘 다 `APP_VER` 글자, `pointer-events:none`, 버튼과 겹치지 않게). **HTML을 바꾸면 `APP_VER`와 sw.js `CACHE_NAME`을 같이 올린다**(v2-12 → v2-13).
- **재미 요소(TASK 003)**: 📒 `STICKERS` 24장(진행·솜씨·웃음 각 8, `grantSticker(id)` 하나로 지급, 6·12·18·24장째 +50코인, 알림 레이어 `#stkfly`), 😜 표정 말풍선(`c.bub`·`G.pbub`, 1.2초), 🎵 `BGM`(WebAudio 합성 sneak 90/chase 150/exit 120bpm, `ext.opt.bgm`), 승리 3초 춤(`G.danceUntil`, 모달은 1.1초 뒤), 실패 문구 상수 `DEAD_MSG`.
- **상점**: `COIN_BY_STAR={1:30,2:50,3:80}`, `FIRST_BONUS=50`, `SHOP_TOOL_PRICES={cloak:40,shoes:40,donut:25,banana:30}`
  - 도구 `ITEMS` 5종: `cloak`(투명 망토, 6초), `donut`(도넛, 경찰 유인), `shoes`(번개 신발, 8초), `box`(종이 상자, 10초 — 단계 아이템 전용), `banana`(바나나 껍질, 설치형 — 경찰이 밟으면 `c.slip` 3초 넘어짐, 맵에 1개, 도둑 잡기 불가). `useItem(k)`가 `G.fx[k]`·`G.donut`·`G.banana`·`G.inv`를 다룬다. 도구 줄은 미로에서도 보인다(도둑 잡기에서만 숨김).
  - 스킨 `SKIN_DEFS`: 도둑 `classic`/`ninja`(200)/`golden`(400), 경찰 `classic`/`cyber`(250)/`detective`(450). 각 스킨은 16×16 도트 `rows`(2프레임)와 팔레트 `pal`, 스프라이트 캐시 `SPR`·`framesFor(kind,id)`, 그리기 `draw()`에서 `framesFor(...)` 사용.
- **도트·룩 시스템 (TASK 006)**: `SKIN_DEFS`·옛 16×16 `rows`는 텍스트 그대로 두고(호환용), 실제 그림은 파츠 합성으로 만든다. `painter(g)`(px/rect/3단 box/rows), 몸 틀 `GEO(f)`(24×28, f=0 서기·1 걷기), 그리는 순서 back → 몸 → bottom → shoes → top → head → hand → `finishSprite`(외곽선 `#1d2a44` + 발밑 줄).
  - `PART_SLOTS`=['head','top','bottom','shoes','back','hand'], `PARTS[slot][id]={cat,name,paint}` 122종(27/26/22/19/14+none/14+none — TASK 009에 마리오 거북 대왕 5·판타지 마법사 5 추가), 상점 전용 파츠는 `PARTS_X`(개수에 안 셈). `LOOK_CATS` 8(`basic,marvel,dc,mario,pokemon,gundam,toystory,fantasy`, 라벨 `LOOK_CAT_LABEL`(fantasy='판타지'), 아이콘 `LOOK_CAT_ICON`(fantasy='🧙')), `LOOK_PRESETS['cat.id']={icon,name,parts}` 25종(2/4/3/4/4/3/4/1 — TASK 009: `mario.koopa` 🐢 불 뿜는 거북 대왕(mario.princess 바로 뒤)·`fantasy.wizard` 🧙 마법사(맨 끝)). 상점 스킨 = `LOOK_LEGACY[who][skinId]`. 이름은 원작명이 아닌 일반 묘사로만 짓는다.
  - `lookFrames(parts,{zombie})` → 2프레임, `LOOK_CACHE`(Map) 캐시(`LOOK_STAT.builds/hits`), 게임 프레임 중에는 합성 0회. `activeFrames(who)`(who='thief'|'police', look이 있으면 룩, 없으면 `framesFor`로 상점 스킨) · `activeAura(who)`(커스텀 룩이면 null) · `zombieFrames(parts)`(경찰 룩을 민트·라벤더로) · `lookName(who)`(커스텀 = "✨ 나만의 히어로"). `draw()`·`drawMug`·`drawZombie`·로비 `#skinBar`는 모두 이 함수들을 거친다.
  - API: `getLook(who)`, `setLookPreset(who,id)`, `setLookPart(who,slot,id)`(head/top/bottom/shoes는 none 불가, 잘못된 값은 false·저장 무변경), `randomLook(who)`, `clearLook(who)`. 꾸미기 모달 `openLook()`/`closeLook()`/`renderLook()`: `#lookWhoT/#lookWhoP`, `#lookPrev`(0.5초 걷기), `#lookRandom`, `#lookReset`, `.lookcat[data-cat]`, `#lookPresets .lookpre[data-preset]`, `.lookslot[data-slot]`, `#lookGrid .lookpart[data-part]`, `#lookClose`, `#mbox.wide`. 첫 꾸미기 = 스티커 `f_skin`.
  - 타일·소품: `T32`·`floorTile`·`brickWall`·`containerWall`·`fenceWall`(`THEME` 키·bg 그대로), `TILE`(door/key/exitC/exitO/bush/gem/item/stA/stB), `SPR.box` 24×20, 무궁화 기믹 `GIM{mud,leaf,bell,boost[2],shield,gateC,gateO,cone,flag[2]}`, 술래 인형 `SPR.mug{back,warn,look,fake,pause}` 24×32(`dollSprite(face)`, `drawMug`가 phase로 고르고 `G.mugFace`에 기록 — 경찰·아빠 술래 공통).
- **🎁 세트 효과 & 고유 스킬 (TASK 007)**: 저장 변경 없음 — `SAVE.ext.look[who]`만 읽는다(스킬·쿨 저장 0, 판마다 리셋).
  - 판정 `resolveSet(look)` → `{tier:'full'|'mini'|'none', preset, skill, match, req, complete, needFull, missing, legacy}`: 프리셋의 non-none 슬롯(`SET_SLOTS`, 라벨 `SET_SLOT_LABEL`)과 같은 파츠 수 = match. **full = match ≥4**, **mini = match 3**(약화 `SET_RULE`: 지속 ×~0.5·범위 −1·쿨 ×1.5 = `round(쿨×1.5×10)/10`), 그 외 none. 동점: match → 비율 → `look.preset` → 표 순서. `basic.*` = skill null, `look=null`(상점 스킨) = legacy·스킬 없음. `setInfo(who)` 캐시(`SET_CACHE`, 키에 preset 포함, `SET_STAT.calc/hits`).
  - 스킬 `SKILLS[id]={icon,name,preset,kind,full:{cd,…},mini:{…},mug,mugV,hunt,sfx,desc}`, `SKILL_OF[preset]=id`(23 — TASK 009 `mario.koopa:'breath'`·`fantasy.wizard:'wall'`). 쿨(풀/미니): shield 8 · web 8 · repulsor 7 · quake 9 · smoke 10 · fly 10 · speed 8 · star 9 · jump 7 · heart 12(판당 회복 1회) · bolt 8 · flame 9 · vine 8 · water 8 · saber 9 · dash 6 · glide 11 · lasso 8 · jet 11 · yodel 8 · tele 6(판당 2회) · breath 9/13.5 · wall 6/9(붕괴 뒤 시작). 데미지 없음 — 경찰은 `c.stun`(이동·시야·사격 0, `stunTick`), 밀기 `skPush`, 무적 `skInvuln`, 투명 `skStealth`, 비행 `G.sk.fly`(`canWalk` 둘째 줄, 무궁화 제외, `skLand` 착지 보정).
  - 상태 `G.skill={id,tier,cd,cdMax,uses,lastUse}`, 효과 `G.sk`(`initSkill`이 `startLevel` 끝에서 만듦), 발동 `trySkill()`/`skillPress()`(#skill pointerdown·`e` 키), 매 프레임 `skTick(dt)`(`update` 맨 앞), 버튼 `paintSkillBtn`(`SKB`, 상태 키가 바뀔 때만 DOM — 키 끝에 표시(view) `'h'|'n'` 포함, 안 넣으면 플레이↔도둑 잡기 전환 때 아이콘이 안 바뀜). 도둑 잡기 전용 표시 필드 `huntIcon`·`huntName`·`huntDesc`(지금은 `SKILLS.fly`만: 🔎 하늘 탐색) — `skView(D)`가 `G.hunt`일 때만 이것을 돌려주고, `paintSkillBtn`(아이콘·aria-label)·`initSkill` 준비 토스트가 쓴다. 꾸미기 배지·로비 `.skc`·`#helpSkill`·`currentSkill().def`는 `icon`/`name` 그대로. 도둑 잡기 HUD `#mlist`는 `G.skill.id==='fly'`일 때 4번째 줄 `🔎 오른쪽 버튼 = 5.5칸 탐색!`(미니 4.5칸). 잡힘(미로) `resetSkillFx()`. VFX `drawSkillFX`/`drawSkillFXMug`, 이모지 글리프 캐시 `skE`(일반 이모지 입자도 사용).
  - 무궁화(§3): `mugTick` 돌아보기 판정 `&&!skMugStealth()`, 이동형(repulsor·dash·jump·tele)은 look/warn/peek에서 잠금(쿨 0), `mugCatch`는 기믹 방패 뒤 스킬 방패(`G.sk.mugShield`), `G.sk.lookHold` 동안 구호 카운트 정지, `pass`(fly·glide) = 진흙·차단기·콘·낙엽 무시, `quiet`(yodel) = 진흙·낙엽만 무시, 속도 `G.sk.speedMul`. 도둑 잡기: freeze + 숨은 도둑 끌어냄, scan 스킬은 탐지 파동(5.5칸), **fly(dc.sky)는 도둑 잡기에서만 `hunt:'scan'`** — 기존 `skScan`으로 반경 5.5칸(미니 4.5)·freeze 2.0(미니 1.5)·숨은 도둑 끌어냄, `G.sk.fly` 0(벽 통과 없음, TASK 008). 플레이·미로·좀비에서는 그대로 2초 비행·벽 1칸 통과, 무궁화는 `mug:'pass'`. glide·jet의 도둑 잡기 벽 통과는 그대로. tele = 가장 가까운 도둑 옆. 좀비: stun 좀비는 이동·물기·감염 0(`zombieTick`).
  - **🐢 불꽃 브레스 `breath` (TASK 009)**: `kind:'stop'`·`mug:'hold'`(lookHold 2/1.2)·`hunt:'control'`, full `{cd:9,range:3,stun:2}` / mini `{cd:13.5,range:2,stun:1.5}`. `skNormal` `case 'breath'` — 기존 `copsInCone(range)`(앞 0~range+.5 × 옆 ±1, 시야 무시) 대상에 `skHold(c,stun,'breath')` + **`c.soot=max(soot,stun)`**(밀침 없음), VFX는 기존 `flame` 재사용, 맞은 수 ≥1일 때만 토스트 `🔥 N명이 새까맣게 탔어요!`. 탄 자국: `c.soot`(경찰 객체 선택 필드, 저장 0)은 `skTick`이 dt씩 줄여 stun/freeze와 함께 0. 그림은 `sootFrames(fr)`(원본 2프레임 배열을 키로 `SOOT_CACHE`(Map)에 숯검정 사본 1회 생성, 흰 픽셀(눈·이)은 그대로, 원본 캔버스 수정 0)를 `draw()` 경찰 루프에서 `c.soot>0`일 때만 덧칠 + 💨. 좀비(`drawZombie`)는 덧칠 생략(stun 별만).
  - **🧱 마법 벽 `wall` (TASK 009)**: `kind:'wall'`·`mug:'hide'`(mugHide 2/1.2, 벽 없음)·`hunt:'control'`, full `{cd:6,dur:6}` / mini `{cd:9,dur:3}`. **맵 `G.t`는 건드리지 않는다** — `G.sk.wall={x,y,t,max}`(정면 1칸, `initSkill`에서 `wall:null`) 오버레이 + `skWallAt(x,y)`를 `opaque`(→ 시야·`los`·총알 차단)·`copPass`(→ 경찰·도둑 길찾기·`zPass` 좀비)·`canWalk`(무궁화 줄 다음, 비행 줄보다 먼저 → 플레이어·비행·활공도 못 지남) 맨 앞에 한 줄씩. `skWallSpot`(copPass 칸 · 경찰/도둑/좀비가 서 있거나 들어오는 칸·안 먹은 열쇠/보석/아이템·안 깬 미션·바나나/도넛 칸 불가 → `skFail('여기에는 벽을 세울 수 없어요!')`), `skWall`(세우며 그 칸을 지나는 `c.path`를 앞에서 자름), `skWallCollapse(manual)`(💥 입자·ring·`SFX.skCrash`, 토스트 `💥 마법 벽이 무너졌어요!`/`⌛ 마법 벽이 사라졌어요!`). **trySkill 토글**: 벽이 있으면 쿨 검사보다 먼저 무너뜨리고 `cd=cdMax`(uses 그대로), 벽 세우기 성공은 `uses++`만(쿨 0 — 버튼 💥 `벽 무너뜨리기`), `skTick`에서 t≤0이면 자동 붕괴 + `cd=cdMax`. `paintSkillBtn` 키 끝 `'W1'|'W0'` + 벽 활성 때 표시 `{icon:'💥',name:'벽 무너뜨리기'}`. `resetSkillFx`(미로 잡힘)는 벽 제거·`c.soot=0`(쿨 유지). 그림: `magWallSprite()`(32×32 `mk` 1회, `MAGWALL`) + `drawMagWall`(타일 루프에서 덧그림, 남은 시간 막대, 1.5초 이하 깜빡).
  - UI: `#skill`(`#right` 맨 앞, 폰 68/미니 60 · ≥700px 78/68, `.on/.ready/.cooling/.mini/.empty`, `--cd`), 꾸미기 `#lookSkillBadge.skbadge`(`updateLookSkillBadge`, full/mini/none), 로비 `.skinchip .skc`, 도움말 `#helpSkill`. SFX `SFX.sk*` 27개(TASK 009 `skBreath`·`skWall`·`skCrash`).
- **입력**: 왼쪽 아래 조작 영역 `#pad` 안에 두 표현 — 기본 **✥ 십자 방향키** `#dpad`(`#dU/#dL/#dR/#dD`, `data-dir`, 62×62·간격 4px, `#pad.dpad`)와 옵션 **🕹️ 원형 조이스틱** `#stick`(`#pad.stick`, TASK 005: `PAD={pid,dead,knob:.44,gamma,diag,sens,mag}`, 감도 `JOY_SENS` low/normal/high = 데드존 .14/.12/.10·감마 1.5/1/.65·대각 비율 .56/.44/.34, 8방향 스냅 없음, `--joy-mag`·`#pad[data-dir]` 화살표 `.ja` 피드백, 둘레 ±24px 히트존, 놓으면 정지·`input.buf=null`, `getJoySens`/`setJoySens`, `❓ 놀이 방법`의 `#joySens`(#jsLow/#jsNormal/#jsHigh)). 모드는 `SAVE.ext.opt.pad`, `❓ 놀이 방법`의 `#padTgl`로 전환(`setPadMode`/`getPadMode`/`applyPadMode`, `startLevel()`에서도 적용). 방향키는 `DPAD={ptrs:Map<pointerId,Set<dir>>,order,ext:6}` — 버튼마다 포인터 캡처, `pointermove` 때 손가락 밑 방향 재판정(버튼 rect를 6px 확장 → 안쪽 모서리는 대각선, 가운데·바깥은 정지), 합집합 → 마지막 방향 주·직각 보조로 기존 `setDir(주, 보조)` → `input.dir/dir2`. TASK 005: 방향키는 자기 버퍼를 직접 관리 — 누르는 순간엔 그 버튼 방향만, 6px(`DPAD.slop`) 넘게 움직여야 재판정, `dpadApply`는 `input.buf=null`, 떼는 순간(`dpadRelease`) 아직 한 칸도 못 갔으면 1회 버퍼 → **톡 = 정확히 한 칸, 길게 = 연속**. `clearPad()`는 조이스틱 + 방향키 포인터·`.press`·`input.buf`까지 비운다(`input.dir`은 호출처가 null). 키보드 방향키/WASD, `Space`/`#act`(✋ 하기·📣 호루라기 — `pointerdown` 즉시 `actPress()`, click 미사용, 글자는 `.act-ico`/`.act-lbl` 스팬을 `setActFace()`로만 갱신). `blur`·`visibilitychange`(hidden)에서 전체 해제. 이동은 `stepPlayer(dt)` 타일 단위(`canWalk`, `copPass`), 경찰은 `initCops`·`updCop`·시야 `los`·길찾기 `bfs`/`pathTo`.
- **화면**: `.screen` 요소 + `show('title'|'levels'|'game'|...)`. 홈/로비 `updateLobby()`, 게임 HUD `updateHUD()`.
- **검증용 핸들**: `window.__game` = `{G, SAVE, startHunt, startMaze, startLevel, genMaze, MAZES, copPass, pathTo, canWalk, cam, TS, update, LEVELS, SKIN_DEFS, SPR, framesFor, openShop, renderShop, buyTool, buySkin, updateLobby, awardCoins, useItem, whistle, win, huntWin, show, showHuntMenu, showMazeMenu, openModal, closeModal, screen, ITEMS, TASKS, input, STAT, skinOf, checkAll, arrive, loadSave, writeSave, draw, COIN_BY_STAR, FIRST_BONUS, finaleFX, STICKERS, grantSticker, openStickerBook, MUGUNGHWA, startMugunghwa, BGM, exportSave, importSave, actPress, setActFace, clearPad, PAD, openPlayground, openBackup, showHelp, mugPress, MUG, DEAD_MSG, SLIP_TIME, stkCount, toggleSnd, updCop, bubTick, cBub, mugTick, retroN, DPAD, setPadMode, getPadMode, applyPadMode, JOY_SENS, getJoySens, setJoySens, startZombie, showZombieMenu, ZOMBIE, zombieWin, zombieInfect, updZombieCop, MUG_PATTERNS, MUG_GIMMICK, MUG_W, mugSpeedMul, mugBlock, mugGateOpen, mugGo, mugCatch, mugLayout, dpadRelease, stepPlayer, pickStep, setDir, keyDir, hit, die, APP_VER, PART_SLOTS, PARTS, PARTS_X, LOOK_CATS, LOOK_CAT_LABEL, LOOK_PRESETS, LOOK_LEGACY, getLook, setLookPreset, setLookPart, randomLook, clearLook, lookFrames, activeFrames, activeAura, zombieFrames, openLook, closeLook, renderLook, partThumb, lookName, LOOK_CACHE, LOOK_STAT, THEME, TILE, GIM, normExt, zombieSpawn, ZSPAWN, drawMug, drawZombie, mulberry, bfs, zPass, SKILLS, SKILL_OF, SET_SLOTS, SET_SLOT_LABEL, SET_RULE, resolveSet, setInfo, playerWho, currentSkill, trySkill, skillPress, skTick, initSkill, drawSkillFX, drawSkillFXMug, SET_CACHE, SET_STAT, resetSkillFx, skPush, skDash, skJump, skTele, skLand, skFlyCell, skHold, copsInCone, copsInRadius, skInvuln, skStealth, skPass, skMugStealth, paintSkillBtn, updateLookSkillBadge, SKB, hidden, canSee, mazeCaught, zombieTick, shoot, lookUI, skWall, skWallCollapse, skWallAt, skWallSpot, sootFrames, SOOT_CACHE, drawMagWall, magWallSprite, MAGWALL}`. 기존 공개 이름·동작을 깨지 말고 필요하면 새 이름만 더한다.

### 필수 기술 기준 (공통)
- **단일 오리진 / 오프라인 우선**: 외부 CDN 금지, 상대 경로 `./`만 사용.
- **모바일/태블릿**: 폰 세로 `390×844`, 갤럭시 탭 가로 `1280×800` 양쪽에서 잘리지 않게. 하단 HUD/버튼에 `env(safe-area-inset-bottom)`(`--sab`/`--sat`), 터치 타겟 최소 44px, `touch-action:none` 캔버스 위에서도 버튼이 잘 눌리게.
- **PWA 패키지 필수 파일**: `index.html`, `manifest.webmanifest`, `sw.js`(HTML network-first, 자산 stale-while-revalidate), 아이콘, `.nojekyll`. HTML이 바뀌면 `sw.js` `CACHE_NAME`과 `APP_VER`를 함께 올린다(예: `police-thief-v2-12` → `police-thief-v2-13`, `APP_VER` `'v2-13'`).

---

## 5. 자체 검증 루프 (커밋 전 필수 — 모두 통과할 때까지 스스로 고친다)
구현이 끝나면 아래 단계를 **모두** 통과할 때까지 스스로 디버깅한다.

1. **문법/단위 검증**: 인라인 JS 구문 오류 0건. `node` 가 있으면 스크립트 구문 검사, 없으면 Playwright의 `pageerror` 0건으로 확인한다. `window.__game`으로 `LEVELS`·`SKIN_DEFS`·`ITEMS` 로드와 저장 구조를 확인, `tests/check-maps.js`로 맵 규칙을 검사한다.
2. **헤드리스 브라우저(Playwright) 실플레이 테스트**:
   - 폰(`390×844`) + 태블릿(`1280×800`) 양쪽에서 스크린샷을 찍어 직접 눈으로 확인(겹침·잘림·검은 화면·터치 영역).
   - 콘솔 에러(`console.error`) & 페이지 에러(`pageerror`) **0건**.
   - 실제 입력으로 시나리오 실행: 게임 시작 → 이동(패드/키) → 문·열쇠·미션·아이템 → 탈출/클리어, 상점 구매·장착, 미로·도둑 잡기 시작.
   - 변경한 기능은 **게임 화면 안에서** 반영 여부를 스크린샷으로 남긴다(스킨 외형, 도구 효과·이펙트 등).
   - 예전 저장 JSON(`policeThiefEscape_v2` 샘플)을 `localStorage`에 심고 새로고침했을 때 코인·별·스킨·도구가 그대로인지 확인.
3. **PWA 오프라인 테스트**:
   - 하위 경로 `/Police-Thief-Escape/` 로 로컬 서버(예: `http.server` + prefix 핸들러)를 띄워 서비스워커 등록 → 새 `CACHE_NAME` 캐시 저장 → 오프라인 재접속 → 게임 동작 → HTML network-first 업데이트 반영 확인.
4. **보고**: `REPORT.md` · `PROPOSALS.md` 작성 → 현재 브랜치에 커밋. (push는 자동워커가 한다)

> Playwright 실행 메모: Chromium 실행 파일이 지정돼 있지 않으면 `CHROME_PATH` 같은 환경 변수나 로컬 설치본을 찾아 쓰고, 없으면 이미 있는 브라우저를 찾아본다. 검증 스크립트는 저장소에 남겨도 되지만, 불필요한 대용량 파일은 커밋하지 않는다.

---

## 6. 금지 사항
- `main` push, force push, 브랜치 삭제, 저장소 설정 변경.
- 외부 CDN·외부 스크립트·웹폰트 추가(단일 오리진·오프라인 우선 원칙 위반).
- 기존 저장 키(`policeThiefEscape_v2`)의 이름·필드 의미·`stars[i]` 인덱스 변경, 코인·별·스킨·도구 초기화.
- 기존 핵심 컨셉·스테이지·스킨·도구 삭제·퇴화.
- 검증용 대용량 파일·스크린샷 커밋.

---

## 7. 팀별 작업 스타일
- **🎮 SH팀 (게임/학습 앱)**: 만 6세 눈높이 UX — 큰 글씨·직관적 아이콘·즉각 보상(코인/별)·친절한 실패 처리, 캐릭터(도둑·경찰·상점) 개성 유지, 한국어 해요체 안내.
- **🏫 업무팀 / 💼 사업팀**: (이 저장소에는 해당 없음)
