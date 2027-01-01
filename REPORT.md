# REPORT — TASK 009. 🐢 불꽃 브레스(거북 대왕) · 🧱 마법 벽(마법사) — 새 캐릭터 2종 (`v2-12`)

## 1. 요약
- 꾸미기에 새 캐릭터 2종을 더했습니다: **🐢 불 뿜는 거북 대왕**(`mario.koopa`, 새 파츠 5개)과 **🧙 마법사**(새 카테고리 `fantasy` 판타지의 첫 프리셋 `fantasy.wizard`, 새 파츠 5개). 파츠는 112 → 122개, 프리셋 23 → 25개, 스킬 21 → 23개, 카테고리 7 → 8개가 됐고 기존 항목은 한 글자도 바꾸지 않았습니다.
- **`breath` 불꽃 브레스**: 정면 부채꼴 3칸(미니 2칸)에 있는 경찰·도둑·좀비를 2.0초(미니 1.5초) 동안 기절시키고 숯검정 **탄 자국**(흰 눈이 보이는 까만 실루엣 + 💨)을 입힙니다. 2초가 지나면 원래대로 돌아옵니다.
- **`wall` 마법 벽**: 정면 1칸에 진짜로 막히는 벽을 세웁니다. 경찰·도둑·좀비의 이동·길찾기·시야·총알을 막고, 플레이어도 비행으로도 못 지나갑니다. 벽이 있는 동안 버튼이 💥 `벽 무너뜨리기`로 바뀌어 다시 누르면 무너지고, 6초(미니 3초)가 지나면 스스로 무너집니다. 무너진 뒤 쿨 6초(미니 9초)가 돕니다. 맵 데이터 `G.t`는 건드리지 않습니다.
- 버전은 `v2-12`로 올렸습니다(`APP_VER`·배지 2곳·`sw.js` `CACHE_NAME='police-thief-v2-12'`). 새 저장 필드·이미지·오디오 파일·외부 요청은 0입니다. **`tests/verify-task009.js` PASS 93 / FAIL 0**, TASK 항목은 모두 완료했습니다.

## 2. 요청 대응표
| TASK.md 항목 | 결과 | 상태 |
|---|---|---|
| 일곱 줄 ① 거북 대왕 + breath | `mario.koopa` + `SKILLS.breath`, 2.0초 기절·탄 자국·원상복귀 | 완료 |
| 일곱 줄 ② 마법사 + wall | `fantasy.wizard` + `SKILLS.wall`, 세우기 ↔ 무너뜨리기 토글, 6초 자동 붕괴, 붕괴 뒤 쿨 6 | 완료 |
| 일곱 줄 ③ 기존 21 캐릭터·스킬·23 프리셋·112 파츠·7 카테고리·도트·D-pad·좀비 스폰·저장 무손상 | 정적 비교(보호 원문 80블록·줄 diff 허용 목록·기존 파츠/프리셋 줄 원문)와 동작 비교(5e392ab와 나란히 21종×풀/미니×도둑 잡기·일반 모드 84건, setInfo 70건, 표시 21건) 모두 동일 | 완료 |
| 일곱 줄 ④ 벽은 `G.t` 불변 · `skWallAt` 오버레이 | `opaque`·`copPass`·`canWalk` 맨 앞에 한 줄씩, `G.t[4][6]==='.'` 유지, LEVELS 블록 동일, check-maps OK | 완료 |
| 일곱 줄 ⑤ 6세 눈높이·안전 | 밝은 카툰 도트(웃는 얼굴·동그란 눈), 탄 자국은 흰 눈이 남는 숯덩이 + 💨, 해요체 토스트 | 완료 |
| 일곱 줄 ⑥ 버전 승격 | `v2-12` 3곳 + `CACHE_NAME` 1줄 | 완료 |
| 일곱 줄 ⑦ 모든 모드 동작 | 플레이·미로·좀비·도둑 잡기·무궁화 각각 C·D절에서 검증 | 완료 |
| §1-1 새 파츠 10개 + 슬롯 주석 6줄 | head 27·top 26·bottom 22·shoes 19·back 14·hand 14 = 122, id·cat·이름 정본 그대로 | 완료 |
| §1-2 카테고리·프리셋·SKILL_OF | `LOOK_CATS` 끝에 `fantasy`, 라벨 `판타지`·아이콘 `🧙`, 프리셋 주석 `25종`, `mario.koopa`는 `mario.princess` 바로 뒤, `fantasy.wizard`는 맨 끝, `SKILL_OF` 23 | 완료 |
| §1-3 breath 정본 | 코드 조각 그대로(`copsInCone`·`skHold`·`c.soot`·`flame` VFX 재사용·토스트는 맞은 수 ≥1일 때만) | 완료 |
| §1-4-1 새 함수 | `skWallAt`·`skWallSpot`·`skWall`·`skWallCollapse` 정본 그대로 | 완료 |
| §1-4-2 충돌·시야·총알 3곳 | `opaque`/`copPass`/`canWalk`(canWalk는 무궁화 줄 다음, 비행 줄보다 먼저) | 완료 |
| §1-4-3 trySkill 토글 | 정본 교체안 그대로 | 완료 |
| §1-4-4 skTick 두 줄 | soot 타이머 + 벽 자동 붕괴 → 쿨 시작 | 완료 |
| §1-4-5 initSkill·resetSkillFx | `wall:null` / 벽 제거 + `c.soot=0`(쿨 유지) | 완료 |
| §1-4-6 버튼 전환 | 키 끝 `W1/W0`, 벽 활성 때 💥 `벽 무너뜨리기` | 완료 |
| §1-4-7 모드별 표 | C·D절 모드별 검사로 확인 | 완료 |
| §1-5 탄 자국 `sootFrames`·`draw` 한 줄 | 정본 그대로. 선택 항목인 좀비 덧칠은 하지 않음(PROPOSALS #5) | 완료 |
| §1-6 마법 벽 그리기 | `magWallSprite`(32×32, 1회 생성) + `drawMagWall`(시간 막대·1.5초 이하 깜빡), 타일 루프 한 줄 | 완료 |
| §1-7 효과음 3개 | `skBreath`·`skWall`·`skCrash`(`_sb` 합성), 주석 `27개` | 완료 |
| §1-8 `window.__game` | 기존 176개 이름 유지 + 새 9개(§7) | 완료 |
| §1-9 건드리면 안 되는 것 | A절 보호 원문 80개 블록이 5e392ab와 동일 | 완료 |
| §2 버전 승격 | `APP_VER='v2-12'`, 배지 2, `sw.js`는 10행 한 줄만 변경 | 완료 |
| §3 구현 범위 · 파일 | index.html·sw.js·tests/verify-task009.js·REPORT·PROPOSALS·CLAUDE.md | 완료 |
| §4 A 기준선·정적 회귀 | 20건 통과 | 완료 |
| §4 B 세트·꾸미기 UI | 8건 통과 | 완료 |
| §4 C 불꽃 브레스 | 15건 통과 | 완료 |
| §4 D 마법 벽 | 19건 통과 | 완료 |
| §4 E 기존 21 회귀 | 3건(+B의 setInfo 비교) 통과 | 완료 |
| §4 F 저장 | 3건 통과 | 완료 |
| §4 G UI·겹침·멀티터치 + 스크린샷 | 폰·태블릿 6건 + 멀티터치 2건 통과, 스크린샷 34장 | 완료 |
| §4 H 좀비 120판·D-pad | 5건 통과 | 완료 |
| §4 I 버전·SW·오프라인·성능 | 10건 통과 + verify-task008 의도된 실패 목록(§3-2) | 완료 |
| §5 우선순위 · §6 기본값 | 기본값 그대로 적용(이름·2.0초·6초·쿨) | 완료 |

## 3. 검증
### 3-1. 실행한 명령
- `node tests/verify-task009.js ../_qa/shots/pte-task009` → **PASS 93 / FAIL 0**(커밋 `cc3afae` 상태에서 최종 실행)
- `node tests/check-maps.js` → `ALL MAPS OK (18)`
- `node tests/verify-task008.js ../_qa/shots/pte-task009-v008` → B절 출력 루프에서 **TypeError로 중단**(아래 §3-2)
- 저장소 밖 사본 `../_qa/pt9/verify-task008-patched.js` → PASS 52 / FAIL 16. 고친 것은 출력 루프 한 줄(`baseHunt[k]`가 있는 키만)과 경로 2줄뿐입니다.

### 3-2. verify-task008의 의도된 실패 (정확히 16건 — 모두 버전·새 항목 추가 때문)
1. A 보호 원문 61개: `copPass`·`canWalk`·`skNormal`·`trySkill`·`skTick`이 달라짐(명세대로 바꾼 함수)
2. A PARTS·LOOK_PRESETS 구역 원문 동일: 새 파츠·프리셋이 들어감
3. A index.html 바뀐 줄 허용 목록: TASK 009 줄들이 008 허용 목록에 없음
4. A sw.js `CACHE_NAME` v2-11
5. A `APP_VER` v2-11
6. A `SFX.sk*` 24개: 지금은 27개
7. A2 `window.__game`: 기존 이름은 전부 유지(miss 0), 실패 이유는 ver v2-11 기대 + 새 이름 9개
8. A `SKILLS` fly 제외 20종·`SKILL_OF` 21: 지금은 23종/23개. 기존 20종 필드는 `bad:[]`로 같음
9. B 다른 20종 도둑 잡기 40건: diff는 새 키 `breath`·`breath:mini`·`wall`·`wall:mini`뿐이고 기존 20종 값은 모두 `= 동일`
10. G [phone] APP_VER v2-11
11. G [tab1024] APP_VER v2-11
12. G SW [phone]: v2-11 캐시를 찾음(실제 캐시는 v2-12 하나)
13. G SW [tab1024]: 같은 이유
14. G SW S1 [phone]: ver v2-12(동작은 freeze 2·fly 0·🔎 정상)
15. G SW S1 [tab1024]: 같은 이유
16. G SW S2: ver v2-12

- **주의**: 원본 verify-task008은 9번을 기록한 직후 `console.log` 표 루프가 `baseHunt.breath.th`(없음)를 읽다가 멈춥니다. 수정 금지 파일이라 고치지 않았습니다. 그래서 C~H절은 위의 저장소 밖 사본으로 확인했고, 그 절들(dc.sky 다른 모드·저장·UI·멀티터치·좀비 120판·D-pad·성능·SW S3b)은 모두 통과했습니다.

### 3-3. 검증 표
| 항목 | 결과 |
|---|---|
| 폰 390×844 · 태블릿 1024×768 `console.error`·`pageerror` | **0건**(모든 컨텍스트 합계, 5e392ab 비교본 포함) · 외부 요청 0 |
| 인라인 스크립트 구문 | 3개 모두 오류 0 |
| 브레스 부채꼴(정본 배치) | (6,4)·(8,4)·(8,5) → stun 2·stunK breath·soot 2 / (8,6) 0 / 토스트 `🔥 3명이 새까맣게 탔어요!` / cd 9 / 밀침 0 / 뒤·앞4·앞5칸은 0명·토스트 없음 |
| 브레스 정지 → 복귀 | 1.9초 동안 좌표 불변·sees 0·총알 0 → 2.1초에 stun 0·stunK null·soot 0 → 다시 움직임 |
| 탄 자국 그림 | `sootFrames` 2프레임·크기 같음, 두 번째 호출 때 캐시 증가 0, 원본 캔버스 5점 불변, `LOOK_CACHE.builds` +0. 화면 밝기(맞은 경찰 vs 안 맞은 경찰): 맞은 쪽이 확실히 어두움(임계 25 이상 차이) |
| 브레스 미니 | cdMax 13.5, 앞2칸 stun·soot 1.5, 앞3칸 0, 1.5초 뒤 0 |
| 브레스 도둑 잡기 | 부채꼴 안 2명 + 숨은 도둑 → freeze 2·soot 2, 숨은 도둑은 hidden false·hideT 0·hideCd 3, 밖 0, fly 0, 호루라기 wcd/boost 불변, `#mlist` 3줄, 잡힌 도둑 제외 |
| 브레스 좀비·미로·무궁화 | 좀비·일반 경찰 stun·soot 2, 감염 0·물림 0 / 미로 stun·soot 2 / 무궁화 lookHold 2(미니 1.2) |
| 벽 세우기 | `{x:6,y:4,t:6,max:6}`, `G.t` '.', canWalk·copPass false, opaque true, cd 0, uses 1, 💥 `세트 스킬 벽 무너뜨리기` |
| 벽 차단 | 플레이어 진입 0, 경찰 pathTo 우회·los false·canSee false·2초 진입 0, 경로 `[8,4 7,4 6,4 5,4]` → `[8,4 7,4]`로 잘림, 총알이 x>6.4에서 사라짐(hp 3) / 붕괴 뒤에는 총알에 맞음 |
| 토글·자동 붕괴·쿨 | 수동: cd 6·uses 그대로·ring 150,120,255 / 자동: 5.95초엔 남아 있고 6.05초에 사라짐·cd≈6 / 쿨 중 재탭 무효 → 6초 뒤 다시 세움·uses 2 |
| 벽 미니·설치 불가·갇힘 | 미니 t 3·cdMax 9 / 설치 불가 9종(맵 밖·#·A·E·경찰 서 있음·들어오는 중·미션·열쇠·바나나) 모두 false·쿨 0 / 골목에 스스로 갇혀도 6초 뒤 풀림 |
| 벽 도둑 잡기·좀비·미로·무궁화 | 도둑 길찾기·los·진입 차단 / `zPass` false·진입 0·6초 뒤 재통행 / 미로 `mazeCaught` → 벽 제거·쿨 유지 / 무궁화 mugHide 2(미니 1.2)·벽 없음·cd 6 |
| 기존 21 스킬 회귀 | 5e392ab와 나란히: 도둑 잡기 42건·일반 모드 42건·setInfo 70건·표시 21건 **전부 JSON 동일** |
| 저장 | TASK 003·005·006형 옛 저장 12필드 diff 0, 새 스킬 사용 전후 저장 문자열 동일, 새로고침 뒤 룩 유지, 저장에 skill/wall/soot/cdMax 키 0, export/import 왕복 |
| UI | 꾸미기 칩 8개 겹침·넘침 0, 인게임 `#skill` 68/60(태블릿 78/68) 원형·겹침 0, 버전 배지 v2-12 · pointer-events none · 5모드 겹침 0 |
| 멀티터치(CDP) | `#dR` 누른 채 `#skill` → 벽 생성 + 이동 / 브레스 + 이동 |
| 좀비 120판 | 최종 실행: 자동 감염 0/120, sees 0, 사망·하트 0, 물림 0, 스폰 하한 22/6/6·24/6/6·9/4, relax 0. 첫 실행 한 번은 2/120이었는데, 같은 프로토콜 480판을 5e392ab 원본과 나란히 돌리니 **둘 다 3/480**이라 난수 편차로 판단했습니다(PROPOSALS #2) |
| D-pad | 톡 1칸 · 길게 연속 후 정지 · 감도 3단계 값 · stick↔dpad · `PAD`·`DPAD`·`JOY_SENS` 값이 5e392ab와 같음 |
| 성능(태블릿) | update+draw 평균: 좀비 브레스 1.08ms · 좀비 벽 0.67ms · 도둑 잡기 브레스 0.46ms · 도둑 잡기 벽 0.51ms, rAF 중앙값 16.6~16.7ms, 룩 합성 0·resolveSet 0·SOOT_CACHE 증가 0, 탄 자국 4명 draw 1.64ms, MAGWALL 1회 생성, 준비 상태 SKB.writes 0 |
| PWA | 옛 v2-11 캐시 → activate 뒤 v2-12만·프리캐시 7 · 오프라인 루트 200 + 오프라인에서 벽 세우기(canWalk false·💥)·브레스(stun 2,2) · `?test=1` · 캐시를 비우면 오프라인 카드 🔄 |

### 3-4. 결정과 이유
- 새 파츠 정의를 **한 줄 = 한 파츠**로 썼습니다. 줄 diff 허용 목록을 단순하게 유지하고 검수를 쉽게 하려는 것입니다.
- 준비 토스트 검사는 4.7초를 기다립니다. 첫 판에 바나나가 있으면 기존 규칙상 준비 토스트가 4.3초 뒤에 뜨기 때문입니다(기존 동작이고 코드는 바꾸지 않음).
- 달성 토스트는 rank가 오를 때만 뜹니다(기존 `updateLookSkillBadge`). 그래서 검사에서는 거북 대왕 → 기본 세트 → 마법사 순서로 눌러 확인했습니다. 세트만 바꿔도 토스트를 띄우는 개선은 PROPOSALS #1에 적었습니다.
- `window.__game`에 정본 7개 외에 `magWallSprite`와 `MAGWALL`(getter)도 더했습니다. MAGWALL이 1회만 생성되는지 검사하는 데 씁니다.
- 좀비 탄 자국 덧칠(§1-5 선택 항목)은 하지 않았습니다. `drawZombie`는 도형으로 직접 그리기 때문에 `sootFrames`를 쓸 수 없고, 보호 범위를 넓히지 않으려는 것입니다. `c.soot` 값은 좀비에도 설정되고, 기절은 기존 별 표시로 보입니다.

## 4. 변경 파일 · 커밋
- 수정: `index.html`(+102/−27줄, 3,184행), `sw.js`(1줄), `CLAUDE.md`, `REPORT.md`, `PROPOSALS.md`
- 생성: `tests/verify-task009.js`
- 삭제: 없음
- 커밋(브랜치 `claude/task-eae8377`):
  - `5b9f083` TASK 009: 새 캐릭터 2종 — 🐢 불 뿜는 거북 대왕(breath 불꽃 브레스·탄 자국 2초) · 🧙 마법사(wall 마법 벽 세우기↔무너뜨리기) · 판타지 카테고리 · SW v2-12
  - `cc3afae` TASK 009: tests/verify-task009.js (A~I, 비교 기준 5e392ab)
  - (이 보고서 커밋) TASK 009: REPORT·PROPOSALS·CLAUDE.md 갱신

## 5. 스크린샷 (저장소 밖, 커밋 안 함)
`D:\pickle-junior\_qa\shots\pte-task009\` — 34장 + `report.json`. 폰·태블릿 각각:
1. `1-*-look-mario`(거북 대왕 포함 카드 4개) / `1-*-look-fantasy`(마법사 카드 1개 · 배지 `✨ 완전 세트! 🧱 마법 벽 열림!` · 달성 토스트)
2. `2-*-closeup-koopa-wizard-soot-wall`: 거북 대왕·마법사 2프레임 + 탄 자국 사본 + 마법 벽 타일 확대
3. `3-*-breath-0.2s`(부채꼴 불꽃 + 맞은 경찰이 까맣고 흰 눈·💨) / `3-*-breath-2.1s`(원래 색)
4. `4-*-hunt-breath-0.2s`(도둑 까맣게 + 😵) / `4-*-hunt-breath-2.1s`
5. `5-*-wall-built`(벽 타일·시간 막대·버튼 💥) / `5-*-wall-crashed`(💥 입자·보라 링·버튼 🧱 6)
6. `6-*-wall-cop-detour` / `6-*-wall-vision-cut`(경찰 시야 부채꼴이 벽에서 끊김)
7. `7-*-mini-wall`(점선 미니 버튼·1.5초 이하 깜빡·짧은 막대) / `7-*-mini-breath`
8. `8-*-badge-lobby-v2-12` · `8-*-badge-game-v2-12` · `8-offline-v2-12-wall-*` · `8-offline-v2-12-breath-*` · `I-sw-S3b-offline-card`

직접 눈으로 확인한 것: 탄 자국은 무섭지 않은 숯덩이(흰 눈 또렷)이고, 벽은 타일 칸에 맞게 정렬되며 시간 막대가 타일 안에 들어가고, 시야 차단·토스트·버튼 전환도 화면에 그대로 반영됩니다.

## 6. 미확인 · 한계
- 실기기(갤럭시 탭 크롬) 터치·소리는 미확인입니다. 헤드리스 Chromium + CDP 터치로만 확인했습니다. 새 효과음 3개(`skBreath`·`skWall`·`skCrash`)는 함수 존재와 호출 경로만 확인했고, 실제 소리는 듣지 못했습니다.
- 원본 `verify-task008.js`는 중단됩니다(§3-2). 수정 금지 파일이라 그대로 두었습니다.
- 좀비 0~5초 자동 감염은 무작위라 실행마다 0~2/120 사이로 흔들립니다. 코드는 5e392ab와 같은 빈도(3/480)입니다.

## 7. 새 `window.__game` 이름
`skWall, skWallCollapse, skWallAt, skWallSpot, sootFrames, SOOT_CACHE, drawMagWall, magWallSprite, MAGWALL`(getter)

## 8. 남은 결정 사항 (한 실장)
- push / `main` 머지는 하지 않았습니다. 자동워커의 브랜치 push 후 검수·머지를 부탁드립니다.
- 실기기에서 확인해 주세요: 벽 6초가 긴지 짧은지, 경찰이 벽을 돌아오는 게 재미있는지(넓은 복도에선 1칸 벽을 금방 돌아옴 → PROPOSALS #3), 탄 자국이 6세에게 웃긴지 무서운지, 벽 설치 불가 토스트가 너무 자주 뜨지 않는지(경찰·아이템 칸 불가 규칙).
