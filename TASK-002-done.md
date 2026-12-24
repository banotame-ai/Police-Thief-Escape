# TASK.md — 현재 발주서

발주자: 한 실장(Pickle) · 검수: 한 실장
대상 저장소: `banotame-ai/Police-Thief-Escape` (루트 `index.html` 단일 파일 앱, 배포 https://banotame-ai.github.io/Police-Thief-Escape/)
이전 발주: `TASK-prev.md` (TASK 001 — 새 스테이지 10~12단계·스킨·이펙트·조작감, 완료·머지됨)

---

## TASK 002 — 감옥 탈출(도둑 도망치기) 스테이지 13~18 (+6) 추가 + 서비스워커 오프라인 완전 강화

### 왜
- 6~7세 아이가 **감옥 탈출 모드(도둑이 되어 경찰을 피해 도망쳐 나오는 모드)** 12단계를 다 깼다. 보스는 "도둑이 도망치는 거 9단계까지밖에 없는데 조금 더 늘려 달라"고 하셨으나, **실측은 12단계** — TASK 001에서 10~12단계(`달빛 놀이터`·`등대 섬`·`비밀 숲길 대탈출`)를 이미 이어 붙였기 때문이다(보스가 기억하신 9단계 = 원래 1~9단계). 이번에 그 뒤에 **13~18단계 6개**를 이어 붙여 총 **18단계**로 늘린다.
- 2026-12-24 오프라인 실측에서 이 앱의 서비스워커 약점이 확인됐다: 캐시를 전부 비우면(S3b) **503 `text/plain` 한 줄(흰 바탕 검은 글씨)**만 뜬다. 프리캐시 `cache.addAll` 일괄 의존, `caches.match`에 `ignoreSearch` 없음, HTML 요청 타임아웃 없음도 함께 손본다.
- 아이가 쌓은 저장(코인·별·스킨·도구·해금 단계)과 **도둑 잡기(내가 경찰) 모드**는 100% 그대로 둔다.

### 무엇을

1. **감옥 탈출 스테이지 13~18단계 추가 — 총 18단계**
   - 기존 1~12단계(이름·맵·`tasks`/`items`·별 인덱스 0~11)는 **한 글자도 건드리지 말 것**. `LEVELS` 배열 끝(`/*LEVELS*/`~`/*END*/` 안)에 6개만 append. `SAVE.stars[i]` 인덱스·`SAVE.unlocked` 순서가 그대로 호환돼야 하고, 이미 깬 단계 번호가 바뀌면 안 된다.
   - 각 단계는 기존 형식 `{name, theme, speed, range, detect, tasks, items, intro, map}`을 따른다. 기존 테마 6종(`in`, `out`, `sewer`, `night`, `port`) 안에서 새 조합을 쓴다. 예(배정·이름·맵 설계는 워커 재량):
     - 13 `in` (실내 연구소·장난감 공장풍), 14 `sewer` (지하 수로), 15 `night` (별빛 놀이공원), 16 `port` (야간 부두), 17 `out` (비밀 과수원·정글길), 18 `night` 또는 `port` (최종 대탈출).
   - **난이도는 12단계(`speed 2.8` / `range 5.7` / `detect .5`)에서 완만하게만 올린다. 6~7세 상한 준수**: `speed ≤ 3.1`, `range ≤ 6.0`, `detect ≥ .40`, 경찰 순찰 그룹 3~4개, 미션 3~5개, 열쇠·문 2~3단계, 맵 크기 한 변 23~31칸 × 13~15행, 한 판 1~2분. `TASKS` 미니게임의 레벨 연동 난이도 수식은 건드리지 않는다(이미 lv 8+에서 상한).
   - 새 요소는 기존 맵 문자 규칙(`# . P E T ? * a/b/c A/B/C L u v w x y z m n q r`) 안에서 💎 보석(`*`), 🌳 덤불(`L`), 도구 아이템(`?`), 열쇠-문, 경찰 순찰을 조합해 단계마다 다른 구조·장애물 밀도를 만든다. 새 타일 문자를 추가할 때만 기존 12단계에 영향 0임을 검증하고 CLAUDE.md 맵 문자 규칙에 덧붙인다(가능하면 기존 문자로 해결).
   - 각 단계에 아이용 `intro` 문구(해요체 1~2문장 + 이모지)를 붙인다. 시작 칸 주변은 안전하게(경찰 시작점과 ≥4칸, `initCops`·6세 조작 보정 그대로). `intro` 아이콘 매핑(`{night,port,out}`, 기본 🚨)에 새 테마 이모지가 필요하면 **새 키만** 추가한다.
   - 18단계는 마지막 단계다: 클리어 시 `win()`의 `last` 분기(🎉 완전 탈출 성공! · 감옥 밖으로 나왔어! 정말 대단해!)와 "▶ 다음 단계" 버튼 없음이 그대로 동작해야 한다. 여기에만 **완주 축하 연출**(예: 🏆·🎆 파티클/반짝임 1~2초, 과하지 않게)을 더한다. 1~12단계 클리어 모달·연출은 그대로.
   - `tests/check-maps.js`가 18단계 전부 통과해야 한다: 행 폭 동일·테두리 닫힘·`T`/`?` 개수 일치·`P`/`E` 각 1·열쇠 없는 문 없음·모든 목표(열쇠·보석·미션·아이템)와 탈출구 도달 가능·경찰 그룹 연결·경찰 시작점이 시작과 ≥4칸.

2. **도둑 잡기(내가 경찰) 모드 — 손대지 말 것 (회귀 0)**
   - `startHunt`, `updThief`, `whistle`, `huntWin`, `showHuntMenu`, `MAZES`, `SAVE.hunt`, `SAVE.fc.hunt` 그대로. 물음표 미로(`startMaze`, `genMaze`), 미니게임, 상점·스킨·도구, 저장 로직도 변경 금지. 회귀 테스트만 수행한다(도둑 잡기 3종 시작·클리어, 물음표 미로 3종 시작).

3. **기존 로직·아이콘·효과음·스킨 장식·`📲 앱 설치` 버튼 100% 보존**
   - 아이콘 PNG 3종(`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`)·파비콘 링크·`lobby-hero.jpg`·`manifest.webmanifest` 그대로. `SFX`, `SKIN_DEFS`, `ITEMS`, HUD, D-패드, 코인·별 보상식 그대로.
   - `#pwaModal`·`beforeinstallprompt`·`📲 앱 설치` 버튼·삼성 인터넷 안내 모달 그대로.
   - `window.__game` 공개 이름·동작 유지(필요하면 새 이름만 추가).
   - 저장 키 `policeThiefEscape_v2`(폴백 `v1`)와 필드·`stars[i]` 인덱스 유지. 옛 저장 JSON을 그대로 넣고 새로고침해도 코인·별·스킨·도구·해금이 그대로여야 한다.

4. **서비스워커 오프라인 완전 강화 (`sw.js`)**
   - `CACHE_NAME`을 `police-thief-v2-4` → **`police-thief-v2-5`**로 올린다.
   - **`cache.addAll` 금지.** `install`에서 `PRECACHE` 항목을 **하나씩 `fetch(new Request(url, {cache:'reload'}))` → 응답이 ok일 때만 `cache.put(url, response)`**. 항목 하나가 실패해도 나머지는 담기도록 개별 catch(`Promise.allSettled` 등)를 쓰고 성공 항목이 있으면 설치를 계속한다. `skipWaiting()` 유지, `activate`는 옛 캐시 삭제 + `clients.claim()` 유지.
   - **모든 `caches.match`에 `{ignoreSearch:true}`**를 붙인다(HTML 요청·정적 자산·폴백 `./index.html`·`./` 전부).
   - HTML(내비게이션/문서) 요청은 network-first 유지 + **3초 타임아웃 `AbortController`**: `fetch(request, {cache:'no-store', signal})`가 3초 안에 성공하면 그 응답을 주고(캐시 가능하면 `cache.put`), 3초를 넘기거나 실패하면 `controller.abort()` 후 **캐시 폴백**으로 넘어간다. 타이머는 성공·실패 시 모두 `clearTimeout`으로 정리. 폴백 순서는 `request → ./index.html → ./`이며 각각 `ignoreSearch:true`. 캐시에서 꺼낸 응답이 `redirected`면 `new Response(body, {status, headers})`로 감싸 내비게이션 거부(ERR_FAILED)를 막는다.
   - **캐시가 완전히 비었을 때(S3b)**는 지금의 503 `text/plain` 한 줄 대신 **밝은 HTML 오프라인 안내 카드**를 응답한다. 조건: `Content-Type: text/html; charset=utf-8`, status 200 또는 503, `Cache-Control: no-store`, **외부 요청 0(인라인 CSS/JS만)**, 내비게이션 요청일 때만 이 카드(자산 요청에는 쓰지 않는다). 내용: 앱 대표색 `#4fa8ff` 밝은 배경, 큰 이모지 🚓, 큰 제목 "오프라인 상태예요", 안내 "인터넷에 연결한 뒤 다시 시도해 주세요", **`🔄 다시 시도` 버튼**(`onclick="location.reload()"`, 최소 44px·큰 글씨) — 폰 390×844·태블릿 1024×768에서 가운데 정렬로 깔끔하게.
   - 정적 자산은 기존 stale-while-revalidate 유지하되 `caches.match(request, {ignoreSearch:true})`, 온라인 응답이 ok면 `cache.put`(캐시 키는 `request`), 오프라인·실패 시 캐시 → 없으면 504 등 기존 처리. `index.html`의 `navigator.serviceWorker.register('./sw.js')`·업데이트 처리는 그대로.
   - `CLAUDE.md`의 남아 있는 단계 수·캐시 버전 표기(12→18, `police-thief-v2-5`)도 맞춰 적는다.

5. **검증 (필수 — CLAUDE.md §5 절차 그대로, REPORT.md에 실측값)**
   - 문법: 인라인 JS 구문 오류 0, `LEVELS.length === 18`, `SKIN_DEFS`·`ITEMS`·`window.__game` 정상 로드. `tests/check-maps.js` → `ALL MAPS OK (18)`.
   - Playwright **폰 390×844** + **태블릿 1024×768 가로** (+ 1280×800): 콘솔 error 0·pageerror 0, 가로 스크롤 0(`scrollWidth <= innerWidth`), 겹침·잘림 0. 로비 `감옥 탈출 18단계`, 단계 선택 그리드 18개(잠금 포함) 스크롤 정상, 새 단계 6개 스크린샷.
   - 신규 13~18단계: 각각 진입(intro 모달) → 스크립트로 열쇠·보석·미션 완료 → 출구 도달 클리어 → `SAVE.stars[12..17]` 저장 · `unlocked` 13~18 해금 → 새로고침 후 유지. 18단계는 완주 축하 연출 + "완전 탈출 성공!" 모달·"다음 단계" 버튼 없음 확인.
   - 회귀: 1단계·12단계 시작·클리어 정상, 도둑 잡기 3종 시작·클리어(스크립트) 정상, 물음표 미로 3종 시작 정상, 상점 구매·장착 정상, 옛 저장 JSON 보존, `📲 앱 설치` 버튼·`beforeinstallprompt`·삼성 인터넷 모달 흐름 유지(스크린샷).
   - 서비스워커 오프라인 실측(하위 경로 `/Police-Thief-Escape/` 로컬 서버 + Playwright, 시나리오마다 새 브라우저 컨텍스트, `context.set_offline(True)`):
     - **S1** 온라인 1회(ready/active/controller·캐시 생성 확인) → 오프라인 루트: 200 `text/html`, 앱 화면 정상, 이미지 깨짐 0, error 0.
     - **S2** 오프라인 `?test=1`: 앱 화면 정상(`ignoreSearch`).
     - **S3a** 캐시에서 `index.html` 항목만 삭제 → 오프라인 루트: `./` 폴백 정상.
     - **S3b** 캐시 전체 비움 → 오프라인 루트: **`text/html` 밝은 HTML 카드** + `다시 시도` 버튼 표시·클릭 확인. `text/plain` 아님. 스크린샷 남김.
     - **타임아웃**: HTML 요청이 3초 넘게 응답 없을 때(Playwright `page.route` 지연/무응답 등으로 모사) 약 3초 뒤 캐시 화면으로 폴백하는지 응답 시간 기록. 온라인 복귀 후 network-first로 최신 `index.html` 반영 확인.
     - SW 캐시 이름 `police-thief-v2-5`·프리캐시 항목 저장 확인, `cache.addAll` 미사용 확인.
   - 결과는 `REPORT.md`에 `항목 | 결과 | 실측 근거` 표로, 스크린샷 경로 포함. 대용량 파일·스크린샷은 커밋하지 않는다. `PROPOSALS.md` 갱신.

### Git·보고
- 작업 브랜치 `claude/task-<TASK.md 커밋 해시 7자리>`에서만 커밋한다. **`main` push/merge 금지**(한 실장 검수 후 머지·배포).
- 커밋 메시지 `TASK 002: <한 줄 요약>`. 변경 파일·커밋 해시·검증 표·스크린샷 경로·미확인 사항을 `REPORT.md`에 적는다.
