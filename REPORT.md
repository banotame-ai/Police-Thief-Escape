# REPORT.md — TASK 003 결과 보고

## 1. 요약
- **T0~T5 전부 구현·검증 완료.** 새 데이터는 `policeThiefEscape_v2` 안 `ext` 키 하나에만 담았고, 기존 12개 필드·18단계 `/*LEVELS*/` 블록(TASK 002 머지 커밋 `d5b6122`와 한 글자도 같음)·경찰 수치·도구 4종·스킨 6종은 그대로예요.
- 🍌 바나나(30코인, 설치형, 경찰 3초 넘어짐) · 😜 표정 말풍선 8종 + 🎵 WebAudio BGM 3패턴 + 승리 3초 춤 · 📒 스티커북 24장(마일스톤 +50×4) · 🎡 놀이터 → 🌺 무궁화(경찰/아빠 술래) · 📣 `pointerdown` 즉시 호루라기 + 🕹️ 원형 가상 조이스틱.
- `tests/verify-task003.js`(Playwright) **108개 점검 전부 통과(PASS 108 / FAIL 0)**, 모든 컨텍스트 `console.error` 0 · `pageerror` 0. `node tests/check-maps.js` → `ALL MAPS OK (18)`.
- `sw.js`는 `CACHE_NAME = 'police-thief-v2-6'` 한 줄만 바꿈(나머지 TASK 002 로직과 바이트 단위로 같음, 스크립트로 확인).

## 2. 요청 대응표
| TASK.md 항목 | 결과 | 상태 |
|---|---|---|
| T0-1 `SAVE.ext` (v·stk·cnt·mg·opt) + 형 검사 + `inv.banana` 기본 0 (원본에 banana가 있었는지 병합 **전에** 기억) | `normExt()`, `loadSave()`의 `hadBanana` | 완료 |
| T0-2 1회성 마이그레이션 `ext.v<1` (무료 바나나·소급 스티커·로비 토스트 1번·멱등) | `loadSave()` 안에서만, `retroN` → 로비 토스트 | 완료 |
| T0-3 옛 저장 3종 fixture 호환 | v1 키 2장 / v2 초반 3장 / v2 전부 13장(+100코인) — 기존 필드 불변, 2회 새로고침 중복 0 | 완료 |
| T0-4 저장 백업(놀이 방법 맨 아래 💾, 복사·불러오기, 검증 실패 시 무변경, `ask()` 확인) + `exportSave`/`importSave` | `openBackup()`·`validSave()` | 완료 |
| T0-5 회귀 기준 문서화(LEVELS 블록 비교, check-maps) | `verify-task003.js` 0번 섹션 | 완료 |
| T1-1 `ITEMS.banana`(t 없음)·`SHOP_TOOL_PRICES.banana=30`·상점 4번째·HUD `it_banana`(2행 3열) | 완료 | 완료 |
| T1-2 `useItem` 별도 `banana` 분기(도둑 잡기 차단·copPass·맵에 1개·차감·효과음·burst) | 완료 | 완료 |
| T1-3 `c.slip` — `copMove()` 한 곳에서 도착 순간 발동, 3초 시야/사격/발소리/meter 0, 미로 잡힘 제외, 90°×4 회전, 800→200Hz 하강음 | `bananaAt`/`slipCop`/`slipTick`, `SFX.fall` | 완료 |
| T1-4 18단계+미로 3종 사용, 미로에서 도구 줄 보이기, 도둑 잡기 숨김·차단, 이어하기 미저장 | CSS `#hud.hunt #items` 숨김으로 변경 | 완료 |
| T1-5 첫 만남 반짝임 + 시작 토스트 | `.it.glow`, startLevel 2.3초 뒤 토스트 | 완료 |
| T2-1 표정 말풍선(경찰 💤❓😠😋😵 / 도둑 😱🤫😆), 1.2초(마지막 0.4초 흐려짐), 캐릭터당 1개, 기존 😋/🤤 일원화 | `cBub`/`pBub`/`drawBub` | 완료 |
| T2-2 BGM 3패턴(90/150/120bpm, 8박, 0.2초 선예약), 모드별 전환 규칙, 음소거·음악만 끄기·로비·숨김 정지·모달 덕킹 40%, `__game.BGM` 훅 | `BGM` 모듈, 놀이 방법 `🎵 음악` 버튼 | 완료 |
| T2-3 탈출 3초 춤(좌우 뒤집기+튕김)+색종이, 모달 떠도 그림 | `startDance`/`danceTick`. 무궁화 승리에도 적용 | 완료 |
| T2-4 실패 문구 유지 + `DEAD_MSG` 상수 | 문구 그대로 | 완료 |
| T3-1 `STICKERS` 24개(표의 id 그대로) | 완료 | 완료 |
| T3-2 `grantSticker` 단일 경로·마일스톤 6/12/18/24 +50·알림 큐(1.5초, 0.5초 간격, pointer-events:none, z 70)·소급 | 완료 | 완료 |
| T3-3 로비 📒 버튼(N/24)·스티커북 모달(폰 4열/태블릿 6열, 회색 미획득, 탭 확대) | 완료 | 완료 |
| T3-4 첫 만남 연출(첫 스티커 크게, 버튼 반짝임) | 완료 | 완료 |
| T4-1 로비 🎡 놀이터(`tPlay`)·메뉴(그림 안내·최고 기록·🤖/👨 버튼 56px+·첫 안내) | 완료 | 완료 |
| T4-2 `MUGUNGHWA` 22×7(LEVELS 밖), `startLevel(-1,null,MUGUNGHWA)`, `win()` 맨 앞 `mugWin()`, 전용 `drawMug`, 한 화면 표시 | 완료 | 완료 |
| T4-3 구호 1.5~4초(한 자씩·계단 음)→예고 0.4초(❗·소리 끊김)→돌아봄 1.2초, 유예 0.25초, 걸림 시 하트 불변·3칸 후퇴·1초 무적, streak≥3이면 구호 연장 | `mugTick`/`mugCatch` | 완료 |
| T4-4 아빠가 술래(👀 버튼 → 0.4초 예고 → 최대 1.5초, 다시 누르면 일찍 끝 → 1초 대기) | `#mugLook`·`mugPress` | 완료 |
| T4-5 별/코인(3별 20·2별 15·1별 10, 첫 보너스 없음)·`ext.mg` 저장·승리 모달 3버튼 | 완료 | 완료 |
| T5-1 `actPress()` + `#act` `pointerdown`만(onclick 제거), Space → `actPress()`, 스팬 분리·`setActFace()`, 터치 영역 120×86 | 완료 | 완료 |
| T5-2 원형 조이스틱(`#pad > #stick`, pointerId 캡처, 데드존 15%, 8방향 tan22.5°, 클램프, 릴리스/취소 중앙 복귀, `clearPad()` 재작성) | 완료 | 완료 |
| T5-3 멀티터치·4방/대각선·스크린샷 검증 | CDP 실제 2손가락 터치 포함 | 완료 |
| CLAUDE.md 갱신(단계 수·도구 5종·ext·새 모드/버튼·`__game` 목록·캐시 v2-6) | 완료 | 완료 |

### 내가 정한 것 (발주서에 없던 세부 결정)
- **승리 모달 1.1초 지연**: 폰에서 모달이 화면 가운데 도둑을 가려 춤이 안 보여서, `G.state='win'`·저장·코인은 바로 처리하고 **모달만 1.1초 뒤** 열어요(춤 3초는 모달 뒤에서도 계속).
- **호루라기 카운트(f_whistle20)**: T5가 `whistle()` 본문 불변을 요구해서 본문은 그대로 두고, `actPress()`에서 쿨타임이 새로 시작될 때만 +1 해요. (`__game.whistle()`을 직접 부르면 세지 않아요.)
- **미끄러짐 😵**: 첫 1.2초는 말풍선, 그 뒤 남은 시간은 머리 위 맨 이모지 — 동시에 하나만 보여요.
- **무궁화 BGM**: 구호 중에만 살금살금, 예고·돌아봄 때는 꺼서 "소리 끊김"이 들리게 했어요. 승리·쓰러짐 상태에서도 BGM을 끄고 효과음만 들려요.
- **무궁화 타일 크기**: 발주 식 + 위·아래 HUD 여백 조건을 더함 → 폰 17px · 1024×768 46px · 1280×800 55px. 걸리면 조이스틱 입력도 끊어서 손을 다시 대야 움직여요(미로에서 잡힐 때와 같음).
- **함께 고친 잠재 버그**: 미로에서 도넛이 끝난 경찰이 `home` 상태로 멈추던 문제(이전에는 미로에서 도구 줄이 숨겨져 드러나지 않음) → 미로면 `roam`으로 복귀. 무궁화에서 💾 저장 차단(`lv:-1` 이어하기 깨짐 방지), ↩️는 홈으로.

## 3. 검증 표 (실측)
실행: `node tests/verify-task003.js D:\pickle-junior\_qa\shots\pte-task003` (로컬 http 서버, 하위 경로 `/Police-Thief-Escape/`, Chromium `--autoplay-policy=no-user-gesture-required`) · `node tests/check-maps.js`
결과: **PASS 108 / FAIL 0**, 로그 `D:\pickle-junior\_qa\shots\pte-task003-log.txt`, 수치 `…\pte-task003\report.json`

| 항목 | 결과 | 실측 근거 |
|---|---|---|
| 문법·기준선 | ✅ | 스크립트 3개 구문 오류 0, `ALL MAPS OK (18)`, LEVELS 블록 == `d5b6122`, `whistle()` 4줄 == 기준, sw.js는 CACHE_NAME만 다름 |
| 옛 저장 3종 | ✅ | ① v1 키: 스티커 2장·코인 90 그대로 / ② 3장·120 / ③ 13장·`_r6,_r12`·5000→5100. 세 경우 모두 기존 필드 불변(코인은 소급 마일스톤만큼만 증가)·바나나 1·토스트 "📒 새 스티커 N장이 붙었어요!"·새로고침 2회 + `loadSave()` 재호출에도 중복 0 |
| 저장 백업 | ✅ | export == localStorage. 빈 저장에 import → 코인·별·스킨·도구·ext 10개 필드 동일. 잘못된 입력 6종 거부·무변경. UI 붙여넣기 → ask → 적용(4321) |
| T1 바나나 | ✅ | 상점 🍌🪙30 구매 → 바나나 1→2·코인 100→70. 순찰 경찰이 1.8초 뒤 도착 → slip 3.00초, 그동안 바로 앞 도둑에 대해 sees 0·총알 0·meter 0·이동 0, 회전 프레임 4종 → `walk` 복귀. 미로: 미끄러진 경찰에 닿아도 잡힘 0 → `roam`. 도둑 잡기: false·차감 0. snapshot 키는 기존 그대로 |
| T2 표정 | ✅ | 💤❓(hear 1·2)😠😋 / 😱🤫😆 각각 발동, 수명 1.20초, 덤불→덤불은 다시 안 뜸, 캐릭터당 1개 |
| T2 BGM | ✅ | 단계 sneak 90 → chase 150(15ms) → exit 120(16ms) → sneak(15ms). 미로·도둑 잡기 규칙 통과. 🔊 off·`ext.opt.bgm` off·모달 ducked·숨김 off/복귀·로비 off. **60초 연속**: 10초마다 notes +12~14(고르게), 예약 대기 ≤40, JS heap 10MB 유지 |
| T2 춤 | ✅ | win() 순간 danceUntil 약 2.9초 남음·😆·색종이 16개, 모달 1.1초 뒤 열림. 실패 문구 그대로 |
| T3 스티커 | ✅ | 하나씩 붙이면 6·12·18·24장째에 +50(총 200), 다시 붙여도 0. 24개 조건을 실제 훅으로 재현 → 24장(미니게임은 19회를 카운터로 맞추고 마지막 1회를 실제 화면 클릭으로 성공시킴). 알림 pointer-events none·z 70·G.state 그대로. 폰 4열·태블릿 6열, 칸 ≥56px, 미획득 grayscale |
| T4 무궁화 | ✅ | 22초 실측: 구호 [2.95,1.6,2.83,2.15,2.2]초, 예고 0.40~0.417초, 돌아봄 1.20~1.217초, 가만히 있으면 걸림 0. 실시간: 예고 410ms → 돌아봄 0.267초에 조이스틱 → 0.283초에 걸림, x8→5, 하트 3, 무적 1초. 정지·덤불·유예 0.2초·무적은 안 걸림, 벽 앞은 갈 수 있는 데까지. 보상 20/15/10, `ext.mg` 새로고침 유지, stars/unlocked/fc 불변. 아빠: 4.5초 자동 진행 없음 → 예고 0.4 → 돌아봄 1.517 → 대기 1.0, 다시 누르면 0.5초에 끝 |
| T5 호루라기 | ✅ | 조이스틱(pointerId 1) 잡은 채 #act(pointerId 2) → wcd 8·boost 1.4·토스트, dir/노브/padPid 유지, 캐릭터 계속 이동. 쿨타임 재입력 → 안내·wcd 불변. click으로는 발동 0. `.act-ico`/`.act-lbl` 노드 유지, 라벨 8초→7초→6초(변경 2회). Space → wcd 7.98. **CDP 실제 2손가락 터치**도 통과. 터치 영역 120×86 |
| T5 조이스틱 | ✅ | 14개 각도에서 노브 방향·dir/dir2·실제 이동 모두 맞음. 데드존 정지, 베이스 밖에서도 노브 52.1px에서 멈춤, pointercancel·lostpointercapture → null·중앙. 코너 슬립·키보드 유지. 단계·미로·도둑 잡기·무궁화 모두 표시 |
| 화면 회귀 | ✅ | 폰 390×844 · 1024×768 · 1280×800 × 13개 화면: 가로 스크롤 0, HUD 겹침·잘림 0, 새 버튼 87px, 에러 0 |
| 기능 회귀 | ✅ | 1단계 클리어(⭐3, +80), 18단계 `🎉 완전 탈출 성공!` + 🏆 finaleFX, 도둑 잡기 3종·미로 3종, 도구 4종(6/8/10/9초), 상점 구매·장착, 수치 불변, `__game` 기존 46개 + 새 이름, 📲 설치 안내 |
| SW 오프라인 | ✅ | S1 v2-6 캐시 + 프리캐시 7항목 → 오프라인 200 text/html, 무궁화·단계 동작. S2 `?test=1`. S3a(index 삭제 → ./ 폴백). S3b 폰·태블릿 밝은 카드 + 🔄(64px). 온라인 network-first 업데이트 반영 |
| 콘솔 | ✅ | 모든 컨텍스트 합계 console.error 0 · pageerror 0 |

## 4. 변경 파일 · 커밋
- 수정: `index.html`(T0~T5 전부), `sw.js`(CACHE_NAME v2-6), `CLAUDE.md`(구조 갱신), `PROPOSALS.md`
- 추가: `tests/verify-task003.js`, `REPORT.md`(이 파일, 갱신)
- 커밋: `ee05b44 TASK 003: ext 저장·바나나·표정&BGM·스티커북 24장·놀이터 무궁화(아빠가 술래)·호루라기 멀티터치+원형 조이스틱 + SW v2-6` + 이 보고서 커밋

## 5. 스크린샷 (저장소 밖, 커밋 안 함)
`D:\pickle-junior\_qa\shots\pte-task003\` — 이번 실행 파일은 `t0-*`·`t1-*`~`t5-*`·`reg-*`·`sw-*` 접두어. (`01-…`~`13-…` 파일은 이전 실행이 남긴 것으로 이번 결과가 아님)
- 로비 새 버튼 2개: `t3-lobby-new-buttons-phone`, `reg-lobby-{phone,tab1024,tab1280}`
- 스티커북: `t3-stickerbook-partial-{phone,tab1024,tab1280}`, `t3-stickerbook-all-{tab1024,tab1280}`, `t3-stickerbook-tap-phone`, 알림 `t3-sticker-fly-phone`
- 바나나: `t1-shop-banana-phone`, `t1-banana-placed-phone`, `t1-cop-slipping-phone`, `t1-cop-recovered-phone`, 미로 도구 줄 `t1-maze-items-phone`
- 표정: `t2-bubbles-cops-tab`(💤❓😠😋😵+😱), `t2-bubble-thief-{hush,key}-tab` / 춤: `t2-dance-frame1-tab`, `t2-dance-frame2-tab`, `t2-dance-with-modal-tab`
- 놀이터·무궁화: `t4-playground-menu-*`, `t4-mug-chant-*`, `t4-mug-warn-phone`, `t4-mug-look-phone`(돌아봄 시작 흰 플래시 순간), `t4-mug-caught-retreat-phone`, `t4-mug-flag-win-phone`, `t4-mug-dad-button-*`
- 백업: `t0-help-modal-phone`, `t0-backup-modal-phone`
- T5: `t5-hunt-basic-*`, `t5-hunt-joystick-pressed-*`, `t5-hunt-whistle-cooldown-*` (폰·1024)
- SW: `sw-S1-offline-root`, `sw-S2-offline-query`, `sw-S3b-offline-card-{phone,tab1024}`
- 직접 열어 확인한 것: 로비(폰·1024), 1단계 HUD(도구 2행 3열·조이스틱·✋ 하기), 바나나 미끄러짐, 표정 말풍선, 춤+색종이, 스티커북 4열, 무궁화(폰·1024, 아빠 버튼), 도둑 잡기 조이스틱+호루라기 — 겹침·잘림·검은 화면 없음.

## 6. 미확인·한계
- **실제 소리**: 헤드리스라 BGM·효과음은 들을 수 없어요. 패턴·bpm·예약 음 수·정지 상태로만 확인했어요. 음색·음량 체감은 미확인.
- **30분 연속 재생·실기기 60fps(갤럭시 탭 S8)**: 미확인. 60초 연속 재생(끊김 없음·대기 노드 일정·heap 10MB)까지만 확인했어요.
- **실기기 멀티터치**: CDP 터치 이벤트(Chromium)로 2손가락을 재현했고, 실제 갤럭시 탭 손가락 입력은 미확인.
- **클립보드 복사**: 헤드리스에서는 권한 문제로 `📋 복사`의 실제 붙여넣기 결과는 미확인. 실패하면 글자 전체 선택 + 안내로 대신해요.
- 폰 세로에서 무궁화 맵 타일이 17px(발주 기준)이라 캐릭터가 작아요 → PROPOSALS 1번.
- `tests/verify-task002.js`는 `v2-5`를, `verify-task001.js`는 12단계를 기대해서 이제 해당 항목이 실패해요(의도된 변화). 최신 회귀 기준은 `verify-task003.js`예요.

## 7. 남은 결정 사항 (한 실장)
- **push·main 머지**: 저는 push하지 않았어요. 자동워커가 `claude/task-3753238`을 올린 뒤 검수하고 머지해 주세요.
- **실패 문구 "물총" 변경 여부** — 보스 확정 대기. 지금은 기존 문구를 유지하고, 정해지면 `DEAD_MSG` 한 줄만 고치면 돼요.
- **실기기(갤럭시 탭) 확인 필요**: BGM 음량·음색, 30분 연속 플레이 안정성, 60fps, 손가락 멀티터치(호루라기+조이스틱), 무궁화 폰 화면 크기.
- 12단계 intro "마지막 대탈출" 문구 수정 허락 여부(LEVELS 동결 규칙 때문에 이번에도 손대지 않음).
