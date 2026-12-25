# REPORT.md — TASK 004: 기본 조작을 ✥ 십자 방향키(D-pad)로 교체 + 🕹️ 원형 조이스틱은 옵션 (SW v2-7)

브랜치 `claude/task-5fc9667` · 기준 커밋 `6b84c85`(TASK 003+T5 머지) · TASK.md 커밋 `5fc9667`

## 1. 요약
- 왼쪽 아래 조작 영역 `#pad`(id 유지)에 **십자 방향키 `#dpad`**(▲◀▶▼ 버튼 4개, 62×62px·간격 4px → 194×194px)를 기본 조작으로 넣었습니다. 기존 원형 조이스틱 `#stick`은 그대로 두고 **스틱 모드에서만** 보여요.
- 방향키는 손가락(`pointerId`)마다 방향 집합을 따로 관리하는 `DPAD`를 씁니다(버튼별 포인터 캡처, 끌면 방향 다시 판정, 안쪽 모서리 = 대각선). 결과는 **기존 `setDir(주, 보조)`로만** 넘겨서 `pickStep`/`stepPlayer` 이동 판정은 한 글자도 바꾸지 않았어요.
- `❓ 놀이 방법`에 `#padTgl`(`🎮 조작: ✥ 방향키` ↔ `🎮 조작: 🕹️ 조이스틱`)을 추가했고, `SAVE.ext.opt.pad`(`'dpad'` 기본 | `'stick'`)에 저장합니다. 옛 저장이나 잘못된 값은 `'dpad'`로 정리돼요.
- `sw.js`는 `CACHE_NAME`만 `police-thief-v2-7`로 올렸습니다. TASK 1~6항목을 모두 끝냈고, 새 `tests/verify-task004.js`가 **PASS 54/54**입니다.

## 2. 요청 대응표
| TASK.md 항목 | 결과 | 상태 |
|---|---|---|
| 1-1 DOM: `#pad` 유지, `#dpad[role=group][aria-label=방향키]` 안에 `#dU/#dL/#dR/#dD`(`data-dir`, `type=button`) 3×3 십자 배치, 가운데 장식 점, `#stick` 유지·스틱 모드에서만 표시, `#pad.dpad`/`#pad.stick` | 원형 베이스·`::before` 점선 링·`.on` 배경을 모두 `#pad.stick`에만 적용. 첫 화면 깜빡임이 없도록 HTML 초기 클래스는 `dpad` | 완료 |
| 1-2 크기·모양 | 62×62, 간격 4px, 반투명 `rgba(22,26,38,.62)` + 4px 검은 테두리 + 3px 흰 링, 흰 글리프 30px(▲▼◀▶에 `U+FE0E` 붙여 이모지로 바뀌지 않게), `.press` = scale(1.08)·`#ffd23f` 바탕·검은 화살표, `vibrate(8)`(try/catch), touch-action/user-select/callout/tap-highlight 차단, pointerdown `preventDefault` | 완료 |
| 1-2 390px 폰 실측 | 방향키 오른쪽 끝 204px, 도구 줄 왼쪽 끝 210px → **여유 6px, 겹침 0**. 좁은 가로(844×390)에서는 기존 scale(.8) 규칙이 그대로 적용돼 버튼 **49.6px** | 완료 |
| 1-3 입력: pointerId별 `DPAD.ptrs` Map, 캡처, move 재판정(확장 `간격/2+4 = 6px`), 합집합 → 주(가장 최근)/보조(직각), 반대 두 방향은 나중 것만, 3개 이상은 마지막 직각 2개 | `dpadHit`/`dpadSet`/`dpadApply`. 순서 규칙은 키보드 `keyDir()`과 같은 방식 | 완료 |
| 1-3 해제: up/cancel/lostpointercapture, 캡처가 없을 때만 pointerleave, blur·visibilitychange(hidden) 전체 해제, 끝나면 `held.length?keyDir():null` | 완료 | 완료 |
| 1-3 `clearPad()` 확장(이름·호출처 유지), `applyPadMode()`(startLevel·전환·불러오기·초기화 때 적용), 십자 모드에서는 조이스틱 IIFE 가드(`PAD.pid` 안 잡힘) | `importSave` 성공 뒤에도 `applyPadMode()` 호출 | 완료 |
| 1-3 스틱 모드 = T5 조이스틱 그대로 | `PAD={pid,dead:.15,knob:.44}`·`stickTo`·`at()` 그대로. TASK 003 T4/T5 테스트 전부 통과(아래 검증 참고) | 완료 |
| 1-4 토글 `#padTgl`(놀이 방법, `btn()` 헬퍼, ≥44px), `extDefaults` `pad:'dpad'`, `normExt` 정리, 저장·라벨·즉시 반영, HUD에는 토글 없음, 안내 첫 줄 변경 | 첫 줄: `🕹️ 화살표 방향키로 움직여요. (조이스틱은 여기서 바꿀 수 있어요)` | 완료 |
| 1-5 `window.__game`: 기존 이름 유지 + `DPAD, setPadMode, getPadMode, applyPadMode` | `setPadMode`는 `'dpad'|'stick'`이 아닌 값을 무시 | 완료 |
| 1-6 모드별 화면(일반 단계·미로·도둑 잡기·무궁화·아빠가 술래) | 모두 방향키가 보이고 동작함, 겹침·잘림 0 | 완료 |
| 검증 `tests/verify-task004.js` 새로 작성, `verify-task003.js` 수정 안 함 | 아래 표 | 완료 |
| SW `CACHE_NAME = 'police-thief-v2-7'`만 변경 | 기준 `sw.js` 대비 바뀐 줄이 이 한 줄뿐임을 확인 | 완료 |
| CLAUDE.md 입력 설명·`ext.opt`·`__game` 목록·캐시 버전 갱신 | 완료 | 완료 |

## 3. 검증 표 (실측)
실행 명령:
- `node tests/check-maps.js` → `ALL MAPS OK (18)`
- `node tests/verify-task004.js ../_qa/shots/pte-task004` → **PASS 54 / FAIL 0**
- `node tests/verify-task003.js ../_qa/shots/pte-task004-reg003` (회귀, 기본 방향키 상태) → PASS 94 / FAIL 14 — 실패 원인은 아래 회귀 행에 정리
- 기본값만 임시로 `'stick'`으로 바꾼 사본으로 `verify-task003.js` 실행(스틱 모드 회귀) → **PASS 104 / FAIL 4**(실패 4건은 모두 캐시 이름 v2-6 고정 문제). 실행 뒤 원본 `index.html`로 복원했고 diff로 확인함

| 항목 | 결과 | 실측 근거 |
|---|---|---|
| 문법·기준선 | ✅ | 인라인 스크립트 3개 구문 오류 0. `/*LEVELS*/` 블록(10,996자)이 `6b84c85`과 동일. LEVELS 18·ITEMS 5·SKIN_DEFS 6·TASKS 9·STICKERS 24. `whistle`·`setDir`·`OPP`·`pickStep`·`stepPlayer`·`actPress`·`#act` pointerdown·`setActFace`·`KEYMAP`·`keyDir`·keydown/up·`PAD`·`stickTo`·`COIN_BY_STAR`·`SHOP_TOOL_PRICES`·`DEAD_MSG` 소스가 기준 커밋과 같음 |
| 저장 | ✅ | 새 저장 `opt={"bgm":true,"pad":"dpad"}`. 옛 저장(`opt:{bgm:true}`) → `pad:'dpad'` 추가, 12필드 diff 0, ext(stk·cnt·mg) 유지. `pad:'joystick?'` → `'dpad'`(bgm:false 유지) |
| D-pad 기본 표시 | ✅ | 폰·1024 모두 `#dpad` grid, `#stick` none, `#pad` radius 0·배경 none·`::before` none. 버튼 62/62/62/62px, 간격 가로 4·세로 4px, 십자 배치, aria-label(위로/왼쪽으로/오른쪽으로/아래로)과 글리프, 30px |
| 겹침·잘림·가로 스크롤 | ✅ | 390×844·1024×768·844×390에서 `dU/dL/dR/dD` × `items/act/mis/tb/lvname/coinHud/hp/mugLook` 겹침 0, 화면 밖 0, `scrollWidth<=innerWidth`. 폰 방향키↔도구 줄 여유 6px |
| 4방향 이동 | ✅ | 각 버튼 pointerdown → `input.dir` u/d/l/r, `.press`(transform 적용). 0.5초 누르면 1.9칸 이동, pointerup → dir null·`.press` 0 |
| 대각선 | ✅ | ① 두 손가락 ↑(1)+→(2) → dir `r`/dir2 `u`. →가 막힌 칸에서 보조 ↑로 진행(dy −2, `STAT.diag` +2). → 떼면 ↑ 계속. ② 한 손가락 끌기: 모서리 → `ru` 둘 다, 가운데 → 정지, → 버튼 → `r`, 바깥 → 정지. ↑+↓ → `d`만. ↑→↓ → `d` 주·`r` 보조 |
| 실제 입력 | ✅ | 폰: CDP 실제 터치로 ↑ → 모서리(`ru`) → 가운데(null) → →(r) → ↑ 끌기 확인. 왼손을 누른 채 오른손으로 `#act`를 터치하는 순간 wcd 8, 방향 `u` 유지·계속 이동, 라벨 `7초`, 다 떼면 null. 태블릿: 실제 마우스 포인터(캡처 `true`)로 버튼 경계를 넘어 끌어도 끊기지 않음 |
| 안전 해제 | ✅ | pointercancel·lostpointercapture·blur·visibilitychange(hidden) → dir/dir2 null·`.press` 0·포인터 0. 캡처가 없는 pointerleave는 그 손가락만 해제(남은 → 유지). 승리 춤·미션(openTask)·미로 잡힘·`clearPad()` 뒤 잔상 0 |
| 멀티터치 + 호루라기 | ✅ | 방향키(pid 1) 누른 채 `#act`(pid 2) → wcd 8·boost 1.4·토스트, 방향·`.press` 유지, 2.28칸 계속 이동. 쿨타임 중 재입력 → wcd 그대로·`📣 8초 뒤에 다시 불 수 있어요`. click 발동 0. `#act` 120×86(폰)·124×89(1024). Space → wcd 8 |
| 토글 | ✅ | `#padTgl` 높이 44px. 누르면 `'stick'`이 localStorage에 저장되고 라벨이 바뀌며 `#pad.stick`(186px 원형) 표시. 조이스틱 노브 52px 이동·→·↗ 대각·데드존 정지·`#act` 독립·떼면 중앙. 새로고침 후에도 stick 유지. 조이스틱을 잡은 채 모달에서 dpad로 바꿔도 dir null·`PAD.pid` null·잔상 0. dpad 모드에서 `#pad` 빈 칸을 눌러도 `PAD.pid` 안 잡힘 |
| 키보드 | ✅ | ArrowUp/ArrowLeft/w/d → u/l/u/r, 떼면 null, Space → 호루라기, Esc 동작 |
| SW v2-7 | ✅ | 옛 `police-thief-v2-6` 캐시를 심어 둔 상태에서 설치 → 캐시 목록이 `["police-thief-v2-7"]`만 남고 프리캐시 7항목. S1 오프라인 루트 200 `text/html`, 앱 화면, 도둑 잡기+방향키 동작(폰·1024). S2 `?test=1` 앱 화면. S3b 캐시 전부 비움 → `오프라인 상태예요` + `🔄 다시 시도` |
| console.error / pageerror | ✅ | 모든 컨텍스트 합계 0 / 0 |
| 회귀(verify-task003, 기본 dpad) | ✅(설명된 실패만) | 94 통과. 실패 14건: ① `CACHE_NAME v2-6`을 못 박은 정적 검사 2건과 SW S1/S3a 2건(캐시 이름 고정) ② T5 조이스틱 7건과 T4 실시간 1건, T5 코너 슬립 2건 — 기본 조작이 조이스틱이라고 전제하고 `#pad`에 직접 포인터를 보내는 테스트라, 기본값을 `'stick'`으로 바꾸면 모두 통과함(아래 행). 옛 저장 3종·바나나·표정/BGM·스티커북·무궁화(아빠 포함)·상점/스킨/도구 5종·1·18단계 클리어·📲 앱 설치·화면 회귀(390/1024/1280)는 모두 통과 |
| 회귀(verify-task003, 스틱 모드) | ✅ | 104 통과. T4 실시간 판정, T5 멀티터치(합성+CDP), 14각도 8방향, 데드존·클램프, 코너 슬립 모두 통과. 실패 4건은 캐시 이름 고정 문제뿐 |

## 4. 변경 파일 · 커밋
- 수정: `index.html`(CSS `#pad`/`#dpad`, HTML `#pad.dpad` 안의 방향키 4개, JS `DPAD`·`dpadHit/Set/Apply/Paint/Release`·`getPadMode/applyPadMode/setPadMode`, `clearPad` 확장, 조이스틱 모드 가드, `visibilitychange` 해제, `extDefaults/normExt` `pad`, `showHelp` `#padTgl`·첫 줄, `startLevel`/`importSave`에 `applyPadMode()`, `__game` 새 이름), `sw.js`(CACHE_NAME 한 줄), `CLAUDE.md`, `REPORT.md`, `PROPOSALS.md`
- 생성: `tests/verify-task004.js`
- 커밋: `TASK 004: 기본 조작 십자 방향키(D-pad)+조이스틱 옵션 토글·SW v2-7` (해시는 `git log -1`로 확인 — 이 파일이 같은 커밋에 들어가서 여기에는 적을 수 없어요)

## 5. 스크린샷 (저장소 밖, 커밋 안 함)
`D:\pickle-junior\_qa\shots\pte-task004\` — 폰(phone)·태블릿(tab1024) 각각
① `01-hunt-default-*` ② `02-dpad-pressed-up-*`(↑ 노란 눌림) ③ `03-dpad-plus-whistle-cooldown-*`(↑ 누른 채 호루라기 `7초`) ④ `04-dpad-diagonal-*`(↑·→ 동시 눌림) ⑤ `05-level-items-*`(도구 줄 + 하기) ⑥ `06-mugunghwa-*`·`06b-mugunghwa-dad-*` ⑦ `07-help-pad-toggle-*` ⑧ `08-stick-mode-hunt-*`(원형 조이스틱 복귀) ⑨ `09-offline-v2-7-*` + `10-landscape-844x390`, `sw-S3b-offline-card`.
직접 확인한 내용: 십자 버튼 윤곽과 화살표가 어두운 미로·밝은 식당 맵 모두에서 또렷하고, 도구 줄·하기·호루라기와 겹치지 않습니다. 참고로 `05`·`06` 폰 스크린샷에는 직전 테스트 단계(미로 잡힘)의 `잡혔다!` 배너(1.5초 뒤 자동으로 사라짐)와 스티커 알림이 함께 찍혀 있어요. 테스트 순서 때문이고 방향키 표시와는 관계없습니다.
TASK 003 회귀 스크린샷: `D:\pickle-junior\_qa\shots\pte-task004-reg003\`, `...-reg003-stick\`

## 6. 미확인·한계
- **실기기(갤럭시 탭 크롬) 조작감은 미확인**이에요. 헤드리스 Chromium의 합성 PointerEvent, CDP 실제 터치, 마우스로만 확인했습니다. 진동(`navigator.vibrate(8)`)은 헤드리스에서 체감할 수 없어 호출해도 에러가 없다는 것만 확인했어요.
- 대각선 동작은 기존 이동 모델을 그대로 따릅니다. 주 방향으로 갈 수 있으면 주 방향으로 가고, 막혔을 때 보조 방향으로 갑니다(`pickStep`, 변경 금지 항목). 그래서 열린 공간에서 ↑+→를 누르면 지그재그가 아니라 마지막에 누른 방향으로 갑니다. 조이스틱 시절과 같은 동작이에요.
- 안쪽 모서리 대각선 구역은 확장 6px 기준으로 8×8px 정도라 한 손가락으로 끌어서 대각선을 만들기는 어렵습니다. 두 손가락으로 동시에 누르는 쪽이 주된 대각선 방법이에요(PROPOSALS 참고).
- `tests/verify-task003.js`는 수정하지 않는다는 지시 때문에 기본 dpad 상태에서는 위 14건이 실패로 나옵니다. 앞으로 회귀 기준은 `verify-task004.js`예요.

## 7. 남은 결정 사항 (한 실장·보스)
- 이 브랜치 push와 `main` 머지·배포 (저는 push하지 않았어요).
- 보스 실기기 확인 요청: ① 버튼 크기 62px·간격 4px이 아이 손가락에 맞는지 ② 위치(왼쪽 아래 10px, 바닥 14px+안전 영역) ③ 눌림 노란색·진동 체감 ④ 두 손가락 대각선이 편한지 ⑤ 조이스틱으로 바꾸는 토글이 놀이 방법 안에 있는 게 괜찮은지.
