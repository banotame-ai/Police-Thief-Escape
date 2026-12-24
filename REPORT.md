# REPORT — TASK 002: 감옥 탈출 13~18단계 + 서비스워커 오프라인 강화

## 1. 요약
- 감옥 탈출 모드에 **13~18단계 6개**를 `LEVELS` 끝에만 붙여 **총 18단계**가 됐어요. 1~12단계 데이터는 TASK 발주 커밋(`fad58f4`)과 JSON 단위로 똑같아요(자동 비교 통과).
- 18단계(마지막)를 깨면 기존 `🎉 완전 탈출 성공!` 모달("다음 단계" 버튼 없음) 위에 **🏆 + 🎆 불꽃 약 2초 연출**(`finaleFX()`)이 나와요. 1~17단계는 기존 모달 그대로예요.
- `sw.js`를 `police-thief-v2-5`로 올리고 **항목별 프리캐시(`cache.addAll` 없음)**, **모든 `caches.match`에 `ignoreSearch`**, **HTML 3초 타임아웃**, **리다이렉트 응답 감싸기**, **캐시가 비었을 때 밝은 HTML 오프라인 카드**를 넣었어요.
- 새로 만든 `tests/verify-task002.js`(Playwright) **93개 항목 모두 통과**, `tests/check-maps.js` → `ALL MAPS OK (18)`. TASK 항목 1~5 모두 완료예요.

## 2. 요청 대응표
| TASK.md 항목 | 결과 | 상태 |
|---|---|---|
| 1. 13~18단계 추가(총 18) | 13 장난감 공장(`in`) · 14 지하 수로(`sewer`) · 15 별빛 놀이공원(`night`) · 16 야간 부두(`port`) · 17 비밀 과수원(`out`) · 18 별빛 다리 대탈출(`night`, 마지막). 각 단계 `intro`(해요체+이모지). speed 2.85→3.1, range 5.75→6.0, detect .49→.40, 경찰 3~4그룹, 미션 3~5, 열쇠 2~3, 25~31×13~15. 새 맵 문자 없음. intro 아이콘에 **새 키만** 추가(`in:'🧸🏭'`, `sewer:'💧🐀'` — 1~9단계는 intro가 없어서 영향 0). 18단계에만 완주 연출 추가 | 완료 |
| 2. 도둑 잡기 모드 손대지 않기 | `startHunt`/`updThief`/`whistle`/`huntWin`/`showHuntMenu`/`MAZES`/미로/미니게임/상점/저장 코드는 변경 없음(diff 확인). 도둑 잡기 3종 시작·클리어, 미로 3종 시작 회귀 통과 | 완료 |
| 3. 기존 로직·아이콘·효과음·스킨·📲 앱 설치 보존 | 아이콘 PNG·`lobby-hero.jpg`·`manifest.webmanifest`·`SFX`·`SKIN_DEFS`·`ITEMS`·HUD·D-패드·보상식·`#pwaModal`/설치 버튼 코드 변경 없음. `window.__game`에 `finaleFX`만 추가. 옛 저장 JSON 보존 확인 | 완료 |
| 4. 서비스워커 오프라인 강화 | `CACHE_NAME='police-thief-v2-5'`, install은 `fetch(new Request(url,{cache:'reload'}))` → ok면 `cache.put`, `Promise.allSettled`로 개별 실패 허용(전부 실패일 때만 설치 실패), `skipWaiting`/옛 캐시 삭제/`clients.claim` 유지. HTML: network-first + 3초 `AbortController`(성공·실패 모두 `clearTimeout`), 폴백 `request → ./index.html → ./`(전부 `ignoreSearch`), `redirected` 응답은 새 `Response`로 감쌈. 캐시가 비면 내비게이션 요청에만 밝은 카드(`text/html; charset=utf-8`, **status 200**, `Cache-Control: no-store`, 인라인 CSS만, 🚓 · "오프라인 상태예요" · 안내 · `🔄 다시 시도` 64px). 자산은 stale-while-revalidate + `ignoreSearch`, 없으면 504. `CLAUDE.md`의 단계 수(18)·캐시 버전(v2-5)도 고침 | 완료 |
| 5. 검증 | 아래 검증 표 참고(93/93 통과) | 완료 |

**내가 정한 것과 이유**
- 오프라인 카드 status는 **200**으로 했어요(TASK는 200 또는 503 허용). 503이면 Chromium이 `Failed to load resource: 503` 콘솔 오류를 남겨서 "console.error 0" 기준과 부딪혀요. `no-store`라서 캐시에 남지 않아요.
- 18단계 테마는 `night`로 했어요(15단계 `night`과는 이름·구조를 다르게: 맨 아래 가운데 `C` 마지막 문 안에 탈출구).
- 정적 HTML의 `lvCount` 기본 글자를 9→18로 바꿨어요(JS가 어차피 `LEVELS.length`로 덮어쓰고, 스크립트가 늦게 돌 때 잠깐 보이는 숫자만 맞춤).

## 3. 검증 표
실행 명령:
```
node --check sw.js                       # OK
node -e "<index.html 인라인 <script> 3개 new Function 구문 검사>"   # script 0,1,2 OK
node tests/check-maps.js                 # ALL MAPS OK (18)
node tests/verify-task002.js D:/pickle-junior/_qa/shots/pte-task002   # PASS 93 / FAIL 0
```

| 항목 | 결과 | 실측 근거 |
|---|---|---|
| 인라인 JS 구문 / `sw.js` 구문 | 오류 0 | `new Function` 3개 OK, `node --check sw.js` OK |
| `LEVELS.length===18`, `SKIN_DEFS` 6, `ITEMS` 4, `__game` | 통과 | 3개 화면 크기 모두 |
| 1~12단계 불변 | 통과 | `git show fad58f4:index.html`의 LEVELS[0..11] JSON == 현재 LEVELS[0..11] |
| 13~18 난이도 상한 | 통과 | speed 2.85/2.9/2.95/3.0/3.05/3.1, range 5.75~6.0, detect .49~.40, 경찰 3/4/4/4/4/4, 미션 3/4/4/4/4/5, 열쇠 2/3/2/3/2/3, 25×13·27×14·29×14·29×15·27×14·31×15 |
| `check-maps.js` | `ALL MAPS OK (18)` | 행 폭·테두리·T/?·P/E·열쇠-문·도달성·경찰 연결·시작과 ≥4칸 |
| 경찰 시작점 ↔ 내 시작점 | 최소 9.2칸(17단계) | 실제 `G.cops` 위치로 측정 |
| console.error / pageerror | **0 / 0** | 폰·1024·1280·클리어 2회·회귀·SW 6개 시나리오 컨텍스트 전부 0 |
| 가로 스크롤 | 0 | 로비·단계 선택·13~18 플레이 화면, `scrollWidth<=innerWidth` (390/1024/1280) |
| HUD 겹침·잘림 | 0 | `pad,right,mis,tb,lvname,coinHud,hp` 박스 검사, 13~18 × 3화면 |
| 로비 표시 | "감옥 탈출 18단계", 별 최대 54 | 3화면 |
| 단계 선택 그리드 | 18칸, 12단계 깬 옛 저장 → 13 해금·14~18 🔒, 맨 아래로 스크롤 시 18번 버튼 화면 안 | `locks=000000000000011111` |
| 13~18 순서대로 클리어(폰·1280) | 6단계 모두 intro 모달 → 열쇠·보석·아이템·미션 → 탈출, 별 3 저장, `unlocked` 14→15→16→17→18→18 | 스크립트 이동 스텝 626/554/480/869/724/903 (0.05s 단위 ≈ 31/28/24/43/36/45초 이동, 미니게임 제외) |
| 18단계 마지막 처리 | "🎉 완전 탈출 성공!" + "감옥 밖으로 나왔어! 정말 대단해!", 버튼 `🔁 다시`·`🏠 홈`만(다음 단계 없음), `#finale` 표시 → 2.6초 뒤 제거 | 1~17은 `▶ 다음 단계` 있고 연출 없음 |
| 새로고침 후 유지 | `stars[12..17]=3,3,3,3,3,3`, `unlocked=18`, 1~12 별 그대로 | localStorage `policeThiefEscape_v2` |
| 옛 저장 JSON 보존 | 코인 777·별 12개·스킨 ninja/cyber·도구 2/1/3/1·hunt/maze 기록 그대로, 로비 별 26 | 3화면 |
| 회귀: 1·12단계 | 시작·클리어 정상(12단계는 이제 "다음 단계" 버튼이 나옴 — 의도된 변화) | |
| 회귀: 도둑 잡기 3종 | 시작·클리어(도둑 3/4/5명 모두 잡음, `SAVE.hunt` 저장) | |
| 회귀: 물음표 미로 3종 | 시작 정상(21×15·29×21·37×27) | |
| 회귀: 상점 | 도구 3종 UI 구매 각 +1, 황금 도둑 400코인 구매·장착 | |
| 회귀: 📲 앱 설치 | 버튼 "설치 방법" → 가짜 `beforeinstallprompt` 후 "앱 설치" → 클릭 시 `prompt()` 1회 → 다시 클릭 시 설치 안내 모달 열림·닫힘 | 아이콘/매니페스트 링크 그대로 |
| SW 등록 | ready·active·controller, 캐시 `police-thief-v2-5` 하나, 프리캐시 7개 모두 저장 | |
| S1 오프라인 루트 | 200 `text/html; charset=utf-8`, 앱 화면, 이미지 3개 깨짐 0, 13단계 시작 동작 | |
| S2 오프라인 `?test=1` | 200 `text/html`, 앱 화면 | `ignoreSearch` |
| S3a `index.html` 항목 삭제 | 오프라인 루트·`index.html?from=s3a` 모두 앱 화면 | `./` 폴백 |
| S3b 캐시 전부 비움 | `text/html` 밝은 카드(배경 `rgb(79,168,255)`), 🚓·제목·안내·`🔄 다시 시도` 높이 64px/글씨 24px, 가운데 정렬, 외부 요청 0, 클릭 → 새로고침 확인. 폰 390×844 + 태블릿 1024×768 | 비내비게이션 fetch는 카드 대신 504 |
| 타임아웃 | 서버가 HTML을 8초 붙잡을 때 **3014ms** 만에 캐시 화면 표시 | 서버 지연 방식(아래 한계 참고) |
| 온라인 복귀 업데이트 | 새 마커가 들어간 최신 `index.html` 즉시 반영, 그 응답이 캐시에도 저장돼 다시 오프라인일 때도 최신 | |

## 4. 변경 파일 · 커밋
- 수정: `index.html`(13~18단계 데이터, intro 아이콘 새 키 2개, `#finale` CSS, `finaleFX()`·`win()` 마지막 분기에서 호출, `__game.finaleFX`, `lvCount` 기본값), `sw.js`(전면 강화, v2-5), `CLAUDE.md`(18단계·v2-5·SW 동작 설명)
- 생성: `tests/verify-task002.js`, `REPORT.md`, `PROPOSALS.md`
- 삭제: 없음
- 커밋: `TASK 002: 감옥 탈출 13~18단계(총 18) + 18단계 완주 연출 + 서비스워커 오프라인 강화(v2-5)` — 해시는 `git log -1` 참고(이 파일과 같은 커밋이라 여기에 적을 수 없어요)

## 5. 스크린샷 (저장소 밖, 커밋 안 함)
`D:/pickle-junior/_qa/shots/pte-task002/` — 63장 + `report.json` + `run.log`
- 직접 열어 본 것: `phone-20-stage18-finale.png`(🏆·불꽃 + 완전 탈출 모달), `phone-03-levels-bottom.png`(18칸 그리드, 13 NEW·14~18 잠김), `phone-11-stage18-play.png`, `tab1024-10-stage14-intro.png`, `sw-S3b-offline-card-tab1024.png`(밝은 카드 가운데 정렬)
- 나머지: `{phone,tab1024,tab1280}-01-lobby / 02·03-levels / 10-stage13~18-intro / 11-stage13~18-play`, `reg-01~06`(12단계 클리어·도둑 잡기·미로·상점·설치 버튼·설치 안내), `sw-S1/S2/S3a/S3b-*/timeout-fallback.png`

## 6. 미확인·한계
- **실기기(갤럭시 탭 크롬·삼성 인터넷) 미확인** — 헤드리스 Chromium으로만 검증했어요. 진짜 `beforeinstallprompt`는 가짜 이벤트로 흉내 냈어요.
- **타임아웃은 Playwright `page.route`가 아니라 로컬 서버가 HTML 응답을 8초 늦추는 방식**으로 재현했어요(서비스워커가 내는 요청은 `page.route`에 안 잡혀서). 결과는 3014ms 폴백이에요.
- 13~18단계 클리어는 **스크립트 이동 + 미션 완료 처리**로 확인했어요. 6~7세 아이가 실제로 1~2분 안에 깰지(미니게임 시간 포함)는 실측하지 못했어요 — 이동 경로만 약 24~45초예요.
- 12단계 `intro`가 "🌲 마지막 대탈출!"이라고 말하는데, TASK가 1~12단계는 한 글자도 고치지 말라고 해서 그대로 뒀어요(PROPOSALS 참고).
- 예전 `tests/verify-task001.js`는 "LEVELS 12단계"를 기대해서 이제는 그 항목이 실패해요(의도된 변화). 이번 검증은 `verify-task002.js`로 했어요.

## 7. 남은 결정 사항
- 이 브랜치(`claude/task-fad58f4`) push는 자동워커가 해요. 한 실장님 검수 후 `main` 머지 → GitHub Pages 배포.
- 배포 뒤 이미 설치된 앱은 새 `sw.js`(v2-5)를 받으면 옛 캐시 `police-thief-v2-4`를 지우고 18단계 버전으로 바뀌어요.
