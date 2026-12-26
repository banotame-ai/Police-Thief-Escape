# REPORT.md — TASK 005: D-pad 톡=한 칸·길게 연속 + 조이스틱 감도 + 무궁화 패턴·깃발길 기믹 + 🧟 좀비 피하기 (SW v2-8)

브랜치 `claude/task-f7d06c9` · 기준 커밋 `f988a48`(TASK 004 머지) · TASK.md 커밋 `f7d06c9`

## 1. 요약
- **A D-pad**: 이제 톡 누르면 **정확히 한 칸**만 가고, 길게 누르면 계속 가요. 버튼 가장자리를 톡 눌러도 대각선이 되지 않아요. 방향키 버퍼는 D-pad가 직접 관리하고(누를 때는 그 버튼 방향만, 6px 넘게 움직였을 때만 다시 판정, 뗐을 때 아직 출발 전이면 1회 버퍼), 해제 경로마다 잔상이 남지 않아요.
- **B 조이스틱**: 감도 `JOY_SENS` 3단계(🐢/🙂/🐇, `ext.opt.joySens`)를 넣었어요. 8방향 스냅을 없앴고, `--joy-mag` 빛·방향 화살표로 피드백을 주고, 히트존을 ±24px 넓혔어요(#act·#items 터치는 가로채지 않음). 손을 떼면 바로 멈춰요.
- **C·D 무궁화**: 박자 패턴 6종(steady/slow/fast/fake/double/pause)과 난이도 3단계(`ext.mg.diff`)를 넣었어요. 새 18×9 깃발길 코스에는 진흙·낙엽 소리 게이지·차단기·움직이는 콘·상자 엄폐·부스터·방패 기믹이 있어요.
- **E 🧟 좀비 피하기**: 새 모드예요(로비 `#tZombie`, 미로 3종). 경찰을 좀비 쪽으로 유인하면 경찰이 감염돼요. 목표 시간을 버티면 이기고, 별은 남은 하트 수예요. 기록은 `ext.zombie`에 남아요. SW는 `police-thief-v2-8`.
- TASK 항목은 **모두 완료**했어요. `tests/verify-task005.js` **PASS 107 / FAIL 0**, console.error·pageerror 0, `check-maps` ALL MAPS OK (18).

## 2. 요청 대응표
| TASK.md 항목 | 결과 | 상태 |
|---|---|---|
| A. D-pad 톡=1칸·길게=연속·뗀 뒤 추가 0·가장자리 톡 대각선 아님·칸 사이 톡 1회 버퍼·D-pad 자체 버퍼·안전 해제 | `DPAD.press`/`slop:6`/`dpadRelease`, `dpadApply`는 `input.buf=null`, `clearPad`가 buf·press까지 비움. 두 손가락 대각선·모서리 슬라이드·호루라기 동시 입력은 TASK 004와 같음 | 완료 |
| B. 조이스틱 감도 low/normal/high(dead .14/.12/.10·gamma 1.5/1/.65·diag .56/.44/.34)·스냅 없음·`--joy-mag`/`data-dir`·떼면 정지+buf null·±24px 히트존·`#joySens`(#jsLow/#jsNormal/#jsHigh)·저장·`__game` | 전부 반영(`JOY_SENS`·`getJoySens`·`setJoySens`·`applyJoySens`) | 완료 |
| C. 무궁화 `MUG_PATTERNS`·난이도(`#mgEasy/#mgNormal/#mgHard`, `ext.mg.diff`)·첫 cycle steady·3연속 금지·깃발 근처 fast/double 가중·`startMugunghwa(dad,opts)`·배지·효과음 | 반영. 효과음 mugFast/mugSlow/mugFake/mugDouble/mugPause/bell | 완료 |
| D. 깃발길 코스 `MUG_GIMMICK`(M·R·G·C·X·B·S, 수치 발주서 그대로)·폰 타일 ≥20px·`stepPlayer` 허용 한 줄 | 18×9 코스, 폰 21px / 태블릿 36px(아빠 술래 30px). `stepPlayer`는 허용된 한 줄만 바뀐 것을 정적 검사로 확인 | 완료 |
| E. 🧟 좀비 피하기(`#tZombie`·`showZombieMenu`·`startZombie(k,opts)`·5/6/8·.9·일반 2/3/4·감염 <.6·물림 <.55·무적 2·freeze 2·need 45/60/75·`zombieWin`·별=하트·`awardCoins('zombie',k,stars)`·`ext.zombie`·HUD·💾 안내·놀이 방법 한 줄·성능) | 전부 반영 | 완료 |
| SW `CACHE_NAME` → `police-thief-v2-8` | sw.js에서 그 한 줄만 바꿈 | 완료 |
| `tests/verify-task005.js` 새로 만들기, verify-task001~004 수정 금지 | 새로 만듦. 001~004 무변경(정적 검사로 확인) | 완료 |
| CLAUDE.md 갱신(입력·`ext.opt.joySens`·`ext.zombie`·모드·`__game`·캐시 버전) | 반영. `ext.mg.diff`, 무궁화 18×9, verify-task005 기준도 함께 적음 | 완료 |
| REPORT.md · PROPOSALS.md | 이 문서와 PROPOSALS.md | 완료 |

### 내가 정한 것(발주서 해석)
- **발주서 수치끼리 모순되는 2곳**은 표 수치를 기준으로 판정했어요. ① "작은 기울기 .09R에 high가 반응"은 high 데드존 .10과 맞지 않아서 .11R로 판정했어요. ② "비율 .38에서 normal도 대각선 보조"는 normal diag .44와 맞지 않아서, .38은 high만, .48은 normal·high에 보조가 붙는 것으로 판정했어요. 구현은 표(`JOY_SENS`) 그대로예요.
- 포인터가 취소(`pointercancel`)되면 떼기와 똑같이 처리해요. 그래서 출발 전에 취소되면 1칸 버퍼가 남을 수 있어요. 실제 기기에서는 톡이 취소로 끝나는 경우가 있어서 이쪽이 더 자연스럽다고 판단했어요.
- 좀비와 일반 경찰은 모두 시작점에서 **걷는 거리 6칸 이상·직선 거리 4칸 이상** 떨어진 곳에서 출발해요. 검증 중에 미로 생성이 일반 경찰을 시작점 약 2칸 옆에 둔 경우를 발견해서, 그런 경찰을 먼 칸으로 옮기게 했어요. 300판 실측 결과 최소 직선 거리는 좀비 4·경찰 4였어요.
- `fc.zombie`는 기본값으로 만들지 않고, 첫 클리어 때 `awardCoins`가 만들게 했어요. 옛 저장의 12필드가 하나도 바뀌지 않게 하기 위해서예요.

## 3. 검증 표
| 항목 | 결과 | 실측 근거 |
|---|---|---|
| 문법·기준선 | ✅ | 인라인 스크립트 3개 구문 오류 0 · LEVELS 18(`/*LEVELS*/` 블록이 f988a48과 같음, 10,996자) · ITEMS 5 · SKIN_DEFS 6 · TASKS 9 · STICKERS 24 · MAZES 3 · MUG 기존 키 유지 · 외부 CDN 0 |
| console.error / pageerror | ✅ 0 / 0 | 폰 390×844 · 태블릿 1024×768(발주서 기준) 모든 컨텍스트 합계 |
| 저장 | ✅ | 새 저장 `opt={bgm:true,pad:"dpad",joySens:"normal"}` · `zombie={best:[0,0,0],plays:0}` · `mg.diff="normal"`. 옛 저장 3종(t003형·t004형·stick+`joySens:'???'`) → 12필드 차이 0, pad 유지, joySens는 "normal"로 정리, stk·cnt·mg 유지 |
| A 톡 | ✅ | ↑↓←→ 90ms 톡 → 각각 정확히 1칸, 0.8초 뒤 추가 이동 0 · 톡 두 번 = 2칸 · 실제 터치(CDP) 톡 = 3→4 한 칸 |
| A 길게 | ✅ | 0.6초 누르면 2.28칸 → 떼면 그 칸까지 가서(3칸) 정지, 추가 이동 없음 |
| A 가장자리·칸 사이 | ✅ | ↑ 오른쪽 아래 모서리 톡(예전 판정 "ru") → ↑만, 1칸 · → 0.25칸 이동 중 ↑ 톡 → 1회 버퍼 → (3,2) |
| A 회귀 | ✅ | 두 손가락 대각선·모서리 슬라이드·호루라기 동시 입력(wcd 8, 2칸 계속 이동)·안전 해제 6경로·키보드(STAT.buffered +1) |
| B 감도 | ✅ | dead/gamma/diag 표 일치 · 0.11R: high만 반응 · 20°는 r만, 45°는 대각선, 70°·80°는 u만 · 노브 클램프 52.1px · `--joy-mag` 0.09→0.94 · 떼면 1.71칸에서 2칸째에 정지 · 히트존(베이스 위 18px·코너 바깥) 잡힘, #act·#items는 안 잡힘 · #joySens 버튼 44px×3, 새로고침해도 유지 |
| C 패턴 타이밍 | ✅ | steady chant 1.82→warn .42→look 1.2 · slow 3.62/.6/1.3 · fast 1.02/.23/1.0 · double look 2회(2차 chant .73) · fake .35초 동안 움직여도 안 걸림 · pause .52 |
| C 난이도 | ✅ | 시드 20 × 12 cycle: 첫 cycle 항상 steady, 같은 패턴 3연속 0. easy {steady 104, slow 95, fake 41}(fast·double 0), normal {steady 71, fake 50, slow 49, fast 34, double 18, pause 18}, hard는 5종 모두 등장(시드 17/20에서 12 cycle 안에 5종 전부) · 깃발 근처에서 fast/double 비율 0.309→0.473 |
| D 코스 | ✅ | 폰 타일 21px · 태블릿 36px(아빠 30px) · 겹침 0 · 차단기 닫힘+콘 모든 위치에서도 시작→깃발 경로 있음 · 진흙 ×0.55 · 부스터 ×1.55 / 1.5초 · 낙엽 +25 / −8초 → 엿보기 .3+look .8, 쿨다운 3초 · 차단기 실측 열림 2.62 / 닫힘 1.8 · 콘 ≈1.2칸/초 · 방패 5초 1회 막기 · 상자·덤불 엄폐 |
| E 좀비 | ✅ | 좀비 5/6/8, 일반 2/3/4, 목표 45/60/75초 · 속도 좀비 0.9 / 플레이어 3.8칸/초 · 감염(😱·파티클 10·토스트·중복 0·상한) · 실제 프레임 유인 감염(61프레임) · 물림 → 하트 −1, 무적 2초, freeze 2초 · 실패 → 한 번 더 · 승리 별 3, 코인 +130(80+첫 클리어 50) · 바나나에 좀비 미끄러짐 |
| E 성능 | ✅ | 좀비 12 + 일반 4 + 총알 6: `update+draw` 평균 1.0~1.08ms(≤4) · rAF 간격 중앙값 16.7~16.8ms, p95 18.0~18.2ms(≤20) |
| 회귀 | ✅ | 1·18단계 클리어(별 3, 🏆) · 바나나 · 표정·BGM · 스티커북 24 · 상점 도구·스킨 · 💾·⏩ · 📲 · 도구 5종 · `check-maps` ALL MAPS OK (18) |
| PWA v2-8 | ✅ | `/Police-Thief-Escape/` 하위 경로 서버: 옛 v2-7 캐시 → activate 뒤 [v2-8]만 남음, 프리캐시 7항목(업데이트 반영) · 오프라인 루트 200 text/html, 좀비 피하기와 방향키 동작 · `?test=1` 오프라인 · 캐시가 비면 밝은 오프라인 카드 |
| verify-task004 (참고) | PASS 48 / FAIL 6 | 실패 6건은 모두 의도된 사양 변경 때문이에요. CACHE v2-7 고정(1), 당시 `PAD`/`stepPlayer` 원문 비교(1), `ext.opt` 모양·PAD 키(2), SW 캐시 목록 v2-7 기대(2). 동작 검사는 모두 통과했어요. 이 과정에서 `die()` 첫 줄에 `clearPad()`가 다시 오도록 정리했어요 |

실행한 명령:
```
node tests/verify-task005.js ../_qa/shots/pte-task005   # PASS 107 / FAIL 0
node tests/verify-task004.js ../_qa/shots/pte-t4reg     # PASS 48 / FAIL 6 (위 설명)
node tests/check-maps.js                                 # ALL MAPS OK (18)
node ../_qa/tmp/zspawn.js                                # 좀비 시작 300판: 최소 직선 거리 경찰 4·좀비 4, 에러 0
```

## 4. 변경 파일 · 커밋
- 수정: `index.html`(입력·감도·무궁화 패턴/코스/그리기·좀비 모드·저장 기본값·HUD·`__game`), `sw.js`(CACHE_NAME 한 줄), `CLAUDE.md`
- 생성: `tests/verify-task005.js`
- 커밋: `5142b15` TASK 005: D-pad 톡=한 칸·길게 연속 + 조이스틱 감도 3단계 + 무궁화 패턴·깃발길 기믹 + 🧟 좀비 피하기 · SW v2-8 / 이어서 REPORT·PROPOSALS 커밋

## 5. 스크린샷 (저장소 밖, 커밋 안 함)
`D:\pickle-junior\_qa\shots\pte-task005\` — ① `01-hunt-default-dpad-*` ② `02-dpad-tap-pressed-*` ③ `03-dpad-hold-move-*` ④ `04-stick-mode-sens-*` ⑤ `05-help-pad-sens-*` ⑥ `06-mug-gimmick-full-*`·`06-playground-diff-phone` ⑦ `07-mug-badge-{fast,fake,double}-*` ⑧ `08-mug-mud-noise-gateclosed-shield-phone`·`08b-mug-boost-gatewarn-phone`·`08c-mug-gate-open-phone` ⑨ `09-lobby-zombie-*`·`09b-zombie-menu-*`·`09c-zombie-start-hud-*` ⑩ `10-zombie-infect-moment-phone`·`10b/10c` 결과 모달 ⑪ `11-level-items-act-*` ⑫ `12-offline-v2-8-*`·`12b-sw-S3b-offline-card` (`*` = phone / tab1024)
직접 보고 확인한 것: 겹침·잘림·검은 화면이 없어요. 무궁화 코스의 기믹 아이콘·배지·👂 게이지와 좀비 HUD·감염 토스트가 잘 보여요. 조이스틱 빛 피드백도 보여요. ⑧·⑩ 기믹/감염 순간은 폰에서만 찍었어요(태블릿은 같은 화면을 크게 그린 것이라 레이아웃 검사로 대신했어요).

## 6. 미확인·한계
- **실기기(갤럭시 탭·폰) 미확인**: 톡/길게 체감, 조이스틱 감도 체감, 효과음·진동 느낌, 실제 60fps는 헤드리스 Chromium과 CDP 터치로만 확인했어요.
- 태블릿 검증은 발주서대로 1024×768에서 했어요. 1280×800은 이번에 따로 찍지 않았어요(TASK 004에서 1024 기준으로 레이아웃을 맞춰 둠).
- 무궁화·좀비 밸런스(재미·난이도)는 수치가 규칙대로 동작하는 것까지만 확인했어요. 6세 아이가 실제로 어떻게 느끼는지는 미확인이에요.
- 이미 있던 문제(이번 범위 밖): 물음표 미로 HUD의 도구 개수가 0으로 보일 수 있고, 가로 폰(844×390)에서는 무궁화 코스가 작아요 → PROPOSALS에 적었어요.

## 7. 남은 결정 사항 (한 실장)
- 브랜치 `claude/task-f7d06c9` push(자동워커)와 `main` 머지 — 저는 push하지 않았어요.
- **보스가 실기기에서 다시 볼 것**: ① D-pad 톡 1칸 / 길게 연속 체감 ② 조이스틱 감도 3단계 체감(기본 normal이 적당한지) ③ 무궁화 패턴(fake·double) 난이도와 기믹(낙엽 게이지 속도, 차단기 주기) ④ 좀비 속도 .9·수 5/6/8·목표 시간 45/60/75초 밸런스.
