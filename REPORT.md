# REPORT — TASK 008 · 🔎 도둑 잡기 `dc.sky` 스킬 정정 (fly → scan) · v2-11

## 1. 요약
- 도둑 잡기에서 하늘 히어로(`dc.sky`) 세트 스킬이 **벽 통과(fly)** 로 들어가던 것을 **탐지 파동(scan)** 으로 바로잡았습니다. `SKILLS.fly`의 `hunt:'move'` → `'scan'` + `scan/scanT`(풀 5.5칸·2.0초 / 미니 4.5칸·1.5초)만 바꾸고, 동작은 기존 `skScan`을 그대로 탑니다(새 함수 0). 도둑 잡기에서 `G.sk.fly`는 계속 0이라 벽을 통과하지 않습니다.
- 도둑 잡기 화면에서만 `🔎 하늘 탐색`으로 보이게 `huntIcon/huntName/huntDesc` + `skView` 헬퍼를 넣었고(버튼 아이콘·aria-label·준비 토스트), `SKB.key`에 표시(view)를 넣어 플레이 ↔ 도둑 잡기 전환 때 아이콘이 안 바뀌던 문제를 막았습니다. `#mlist`에 `🔎 오른쪽 버튼 = 5.5칸 탐색!`(미니 4.5칸) 줄을 더했습니다.
- 플레이·미로·좀비(2초 비행·벽 통과)·무궁화(`pass`)의 `dc.sky`와 다른 20종 스킬은 그대로입니다. 3c879a4 원본을 같은 서버에 띄워 21종 × 풀/미니 도둑 잡기 결과를 나란히 비교했고, **fly 말고는 40건 모두 결과가 같았습니다**.
- `APP_VER='v2-11'`, 배지 2곳, `CACHE_NAME='police-thief-v2-11'`. 새 저장 필드·이미지·SFX·외부 요청 0.
- `node tests/verify-task008.js` → **PASS 68/0**(1회차) · 2회차 67/1 — 실패 1건은 좀비 0~5초 자동 감염이 무작위 시드에서 2/120이 나온 것이에요. 좀비 코드는 3c879a4와 한 글자도 같습니다(§3 반복 실측). `verify-task007` → 의도된 실패 9건만 남았습니다.

## 2. 요청 대응표
| TASK.md 항목 | 결과 | 상태 |
|---|---|---|
| §1-1 `SKILLS.fly` 교체(정본) | `hunt:'scan'`, `full:{cd:10,dur:2,scan:5.5,scanT:2}`, `mini:{cd:15,dur:1,scan:4.5,scanT:1.5}`, `huntIcon:'🔎'`·`huntName:'하늘 탐색'`·`huntDesc` 정본 문구. 나머지 필드는 3c879a4와 같음(테스트로 JSON 비교) · `SKILL_OF` 변경 0 | 완료 |
| §1-2 도둑 잡기 동작 = `skScan` 그대로 | `skScan`·`skNormal`·`skHold`·`canWalk` 원문 = 3c879a4. 경계(5.0·5.385 안 / 5.657·7 밖), 숨은 도둑, 아무도 없음, 벽 너머, 잡힌 도둑 제외, 쿨 10/15, 호루라기·부스터 불변, 벽 통과 0 모두 실측 통과 | 완료 |
| §1-3 ① `skView` 헬퍼 | `const skView=D=>(G&&G.hunt&&D&&D.huntName)?{icon:D.huntIcon\|\|D.icon,name:D.huntName}:D;` (paintSkillBtn 바로 위) | 완료 |
| §1-3 ② `paintSkillBtn` + `SKB.key` view | 아이콘·aria-label이 `skView`를 거침, 키 끝에 `'\|'+(G.hunt&&SKILLS[S.id].huntName?'h':'n')` — 플레이→도둑 잡기→플레이→미로→도둑 잡기→좀비→무궁화 전환 전부 올바른 아이콘 | 완료 |
| §1-3 ③ 준비 토스트 | 도둑 잡기: `🔎 하늘 탐색 준비! 오른쪽 아래 버튼을 눌러 봐!`(2.5초 뒤, 실시간 확인) | 완료 |
| §1-3 ④ `#mlist` 4번째 줄 | `G.skill.id==='fly'`일 때만 `🔎 오른쪽 버튼 = ${SKILLS.fly[tier].scan}칸 탐색!` → 5.5/4.5. bolt·세트 없음은 3줄 | 완료 (폰은 말줄임 — §6) |
| §1-3 ⑤⑥ 건드리지 않는 곳 | `updateLookSkillBadge`·로비 `.skc`·`#helpSkill`·`currentSkill` 원문 그대로, `huntDesc`는 데이터만 | 완료 |
| §1-4 회귀 0 목록 | 보호 원문 61개 = 3c879a4, index.html 바뀐 줄 21개가 모두 허용 지점, PARTS 112·프리셋 23·`mk(24,28`·`T32 mk(32,32` 동일, verify-task001~007·check-maps 수정 0 | 완료 |
| §2 버전 v2-11 | `APP_VER`·`#verBadge`·`#verBadgeGame`(글자·aria) v2-11, sw.js 바뀐 줄 = CACHE_NAME 1줄 | 완료 |
| §3 구현 범위·파일 | `index.html`·`sw.js`·`tests/verify-task008.js`(신규)·`REPORT.md`·`PROPOSALS.md`·`CLAUDE.md` | 완료 |
| §4 A 정적·회귀 | 13건 통과 | 완료 |
| §4 A2 공개 이름·SKILLS 데이터 | `__game` 176개 유지(새 이름 0) · 20종 JSON 동일 · fly 정본 · CD·MUGK 표 | 완료 |
| §4 B 도둑 잡기 scan(핵심) | 22건 통과(표시·토스트·HUD·경계·동결 2초·숨은 도둑·없음·벽 통과 0·벽 너머·미니·쿨·잡힌 도둑·실탭·호루라기·21종 비교·전환 회귀·bolt 3줄) | 완료 |
| §4 C 다른 모드 무손상 | 플레이(마당·1단계)·미로·좀비·무궁화·꾸미기 배지/달성 토스트/로비 칩 — 5건 통과 | 완료 |
| §4 D 저장·데이터 | 옛 저장 3종 12필드 diff 0 · dc.sky 경찰 룩 저장 → 🔎 열림 · 스킬 사용 후 저장 문자열 동일 · 새로고침 유지 · setInfo/setLookPart/randomLook/clearLook | 완료 |
| §4 E UI·겹침 | 폰 68/60 · 태블릿 78/68, `#act` 위, 겹침 0·화면 밖 0·가로 넘침 0, `#mlist` 4줄 `#mis` 안, CDP 멀티터치(`#dU`+`#skill`) | 완료 |
| §4 F 좀비 120판·D-pad | 스폰 거리·수·relax 0 통과, D-pad 톡/길게·감도·모드 전환·`#act`+`#skill` 동시 통과. 0~5초 자동 감염은 1회차 0/120, 2회차 2/120 — §3 참고 | 부분 (기준 ≤1을 무작위 시드 반복에서 넘을 때가 있음, 좀비 코드는 변경 0) |
| §4 G 버전·SW·오프라인·verify-task007 | v2-10 캐시 → v2-11만·프리캐시 7, S1(오프라인 도둑 잡기 스캔 freeze 2.0)·S2·S3b, verify-task007 의도된 실패 9건만 | 완료 |
| §4 H 성능 | update+draw 평균 0.35~0.83ms, rAF 중앙값 16.6~16.7ms, 룩 합성 0·세트 계산 0, 준비 상태 `SKB.writes` 증가 0 | 완료 |
| 스크린샷 7종 | §5 경로 | 완료 |
| Git·보고 | 커밋 2개(아래), push 안 함 | 완료 |

## 3. 검증 표
| 항목 | 결과 |
|---|---|
| 실행 명령 | `node tests/verify-task008.js D:/pickle-junior/_qa/shots/pte-task008` → 1회차 **PASS 68 / FAIL 0**, 2회차 PASS 67 / FAIL 1(좀비 감염 2/120) · `node tests/check-maps.js` → `ALL MAPS OK (18)` · `node tests/verify-task007.js D:/pickle-junior/_qa/shots/pte-task008-v7` → PASS 86 / FAIL 9(아래, 모두 의도된 실패) |
| 콘솔·페이지 에러 | 폰 390×844 · 태블릿 1024×768 모든 컨텍스트(3c879a4 비교본 포함) `console.error` 0 · `pageerror` 0 · 외부 요청 0 |
| 도둑 잡기 dc.sky 실측 | 풀: 1·5.0·5.385칸 freeze 2 / 5.657·7칸 0, 링 r1 5.5 `120,230,255`, 토스트 `🔎 도둑 3명이 멈췄다!` · 2초 동안 위치 그대로 → 풀린 뒤 이동 재개 · 미니: 4.472칸 1.5 / 5.0칸 0, 링 4.5 · 진짜 미로에서 벽 쪽으로 2.1초 눌러도 벽 칸 진입 0, `G.sk.fly` 최대 0 · 벽 너머 4칸 도둑 freeze 2 |
| 21종 비교(3c879a4 대비) | 같은 마당·같은 배치·같은 난수열로 21종 × 풀/미니 실행 → fly 2건만 다르고(3c879a4: `G.sk.fly 1.98`·동결 0 → 지금: `fly 0`·4명 freeze) 나머지 40건은 도둑 freeze·stun·hidden·위치, 플레이어 위치, `G.sk`, VFX, 토스트, wcd·boost까지 같음 |
| 다른 모드 dc.sky | 플레이 fly 2(미니 1)·벽 진입·반대편 통과·착지 · 미로·좀비 fly 2·벽 통과(좀비 inv·stealth 0) · 무궁화 pass 2(미니 1)·fly 0·진흙 1·차단기/콘 통과·낙엽 0 |
| 좀비 120판 | 스폰: 좀비 경로 최소 22·직선 6·맨해튼 6 / 일반 24·6·6 / 좀비↔일반 6·4 · 수 `0:5/2 1:6/3 2:8/4` · relax 0 · 1.5초 sees 0 · 사망 0 · 하트 감소 0 · 5초 물림 0. 0~5초 자동 감염(정지 120판): verify-task008 1회차 **0/120**, 2회차 **2/120**(소 미로) · 같은 프로토콜 반복(저장소 밖 임시 스크립트, 같은 서버에 현재본과 3c879a4 비교본) — 현재 v2-11 **0/120 · 0/120 · 0/120**, 3c879a4 **1/120 · 0/120 · 1/120**. 좀비 코드(`ZOMBIE`·`zombieSpawn`·`zombieInfect`·`updZombieCop`·`startZombie` 포함 보호 원문)는 3c879a4와 한 글자도 같아서, 2/120은 원래부터 있던 무작위 시드 편차로 판단했습니다(현재본 5회 합계 2/600) |
| 저장 보존 | TASK 003·005·006형 옛 저장 → 12필드 diff 0, `ext.look.police=dc.sky` 유지 → 도둑 잡기 🔎, 스킬 사용 전후 localStorage 문자열 동일, 새로고침 뒤 fly·쿨 0 |
| 성능(태블릿) | 좀비 8+일반 4 스킬 없음 0.44ms · dc.sky 비행 0.83ms · 도둑 잡기 dc.sky 0.5초마다 스캔 0.35ms, rAF 중앙값 16.6~16.7ms. `paintSkillBtn` 준비 상태 120프레임 DOM 갱신 0, 쿨 중 갱신 22회 ≤ 키 변화 23 |
| PWA | 옛 `police-thief-v2-10` 캐시 → activate 뒤 `police-thief-v2-11`만·프리캐시 7 · 오프라인 루트 200 + 도둑 잡기 dc.sky 스캔(freeze 2.0·🔎·v2-11, 폰·태블릿) · `?test=1` · 캐시 비움 → 오프라인 카드 |
| 스크린샷 직접 확인 | 탐지 링 + 😵 도둑, 덤불 🌿 → 😵, 미니 점선 버튼 + `미니` 태그 + 4.5칸 링, 🔎/🕊️ 버튼 클로즈업, 미로 비행(날개·벽 위), 배지 v2-11 — 잘림·검은 화면·겹침 없음. 폰 `#mlist` 4번째 줄은 `…`로 말줄임(§6) |

**verify-task007 의도된 실패 9건**(v2-10을 기대하는 버전 검사 — TASK §4-G 예상과 같음): ① 정적 `sw.js CACHE_NAME 'police-thief-v2-10'` ② 정적 `APP_VER='v2-10'`·배지 v2-10 ③④ 폰·태블릿 `G APP_VER v2-10` 배지 ⑤⑥ 폰·태블릿 `G SW` — v2-10 캐시 이름으로 프리캐시 항목을 찾아 0개(실제 캐시는 v2-11, 7항목) ⑦⑧ 폰·태블릿 `G SW S1` 버전 v2-10 기대(오프라인 거미줄 발동 자체는 성공) ⑨ `G SW S2` v2-10 기대. 그 밖의 86건(21종 스킬·무궁화·모드·UI·멀티터치·저장·성능)은 모두 통과했습니다.

## 4. 결정과 이유
- **HUD 숫자**는 `SKILLS.fly[tier].scan`에서 읽어 넣었습니다(문구는 정본 그대로 `5.5칸`/`4.5칸`). 수치를 바꾸면 힌트도 같이 바뀝니다.
- **준비 토스트**는 `skView(D)`를 토스트를 띄우는 순간에 계산합니다(타이밍·조건은 그대로).
- **21종 회귀 비교**: 발주서의 "3c879a4와 같은 결과"를 숫자로 보이려고, 검증 서버 `/Police-Thief-Escape/_base/`에 `git show 3c879a4:index.html`을 띄우고 같은 셋업 함수(`HUNT21`, `Math.random`을 고정 난수열로 바꿈)를 양쪽에서 실행해 결과 JSON을 비교했습니다.
- **스크린샷**: 첫 꾸미기 스티커 알림(`#stkfly`)이 토스트를 가려서, 스크린샷 컨텍스트에서는 `f_skin`을 미리 받고 4초 기다린 뒤 찍었습니다(게임 코드는 그대로).
- 좀비 0~5초 자동 감염 기준(≤1)은 좀비 코드를 건드리지 않고 그대로 두었습니다(§1-4 보호 목록). 판단 근거는 §3 반복 실측입니다.

## 5. 변경 파일 · 커밋
- 수정: `index.html`(SKILLS.fly · skView · paintSkillBtn · initSkill 토스트 · #mlist · 버전 3곳 — 21줄), `sw.js`(CACHE_NAME 1줄), `CLAUDE.md`(스킬 절: 도둑 잡기 fly=scan·skView·SKB.key view·huntIcon/Name/Desc, v2-11, 최신 회귀 기준 verify-task008), `REPORT.md`, `PROPOSALS.md`
- 생성: `tests/verify-task008.js`
- 커밋: `ce0d12c TASK 008: 도둑 잡기 dc.sky 스킬 fly(벽 통과) → scan(🔎 하늘 탐색) 정정 + skView·SKB.key view·준비 토스트·#mlist 힌트 · SW v2-11` → 문서 커밋 `TASK 008: REPORT·PROPOSALS·CLAUDE.md 갱신`

## 6. 스크린샷 경로 (저장소 밖, 커밋 안 함)
`D:\pickle-junior\_qa\shots\pte-task008\` (+ `report.json`)
1. 발동 순간: `1-phone-hunt-sky-scan.png`, `1-tab1024-hunt-sky-scan.png` — 하늘색 링 + 😵 도둑 여러 명
2. 숨은 도둑 전/후: `2-{phone,tab1024}-hidden-{before,after}.png` — 덤불 🌿 → 😵
3. 미니: `3-{phone,tab1024}-hunt-sky-mini.png` — 점선 버튼 + `미니` 태그 + 4.5칸 링 + `🔎 도둑 2명이 멈췄다!`
4. 버튼 클로즈업: `4-{phone,tab1024}-skill-hunt-search.png`(🔎) vs `4-*-skill-level-fly.png`(🕊️)
5. HUD: `5-*-hud-mlist-sky.png`(4줄) vs `5-*-hud-mlist-bolt.png`(3줄)
6. 미로 비행: `6-*-maze-fly.png` · 7. 배지 `7-*-badge-{lobby,game}-v2-11.png` · 오프라인 `7-offline-v2-11-hunt-scan-{phone,tab1024}.png` · `G-sw-S3b-offline-card.png`
- verify-task007 산출물: `D:\pickle-junior\_qa\shots\pte-task008-v7\`

## 7. 미확인·한계
- **실기기 미확인**: 갤럭시 탭에서 🔎 탐색이 재미있는지, 링(0.6초)·토스트 크기가 충분한지는 직접 보지 못했습니다(헤드리스 Chromium + CDP 터치).
- **폰 `#mlist` 말줄임**: 390px 폭에서 4번째 줄이 `🔎 오른쪽 버튼 = 5.5…`로 잘립니다(기존 3번째 줄도 이미 잘림). 정본 문구·CSS 범위 밖이라 그대로 두고 PROPOSALS 1번에 적었습니다. 태블릿은 다 보입니다.
- **좀비 0~5초 자동 감염**: 무작위 시드라 실행마다 값이 다릅니다(§3). 좀비 코드는 3c879a4와 같습니다.
- 스캔은 효과음으로 기존 `skFly`를 그대로 씁니다(새 SFX 금지). 소리 자체는 들어 보지 못했습니다.

## 8. 남은 결정 사항 (한 실장)
- 브랜치 `claude/task-c9b3c1b` push는 자동워커, `main` 머지·배포는 한 실장 검수 후(저는 push하지 않았습니다).
- 실기기에서 볼 것: **도둑 잡기 하늘 히어로 세트의 🔎 탐색이 재미있는지**, **링·토스트 크기**, 폰 `#mlist` 말줄임을 고칠지(PROPOSALS 1).
- glide·jet도 도둑 잡기에서 벽 통과가 남아 있습니다(이번 범위 밖) — 정리할지 결정(PROPOSALS 4).
