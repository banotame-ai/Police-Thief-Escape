# REPORT — TASK 007 · 🎁 세트 효과 & 캐릭터 고유 스킬 21종 (v2-10)

## 1. 요약
- 꾸미기 룩(`SAVE.ext.look[who]`)에서 **세트 판정 엔진**(`resolveSet`/`setInfo`, 풀 ≥4부위 · 미니 3부위 · 동점 규칙 · 캐시)을 만들고, 프리셋 21종마다 **고유 스킬 21종**(`SKILLS`·`SKILL_OF`, §2-3/§2-6 수치 그대로)을 붙였습니다. 기본 2종·상점 스킨(`look=null`)은 스킬이 없습니다.
- 게임 HUD `#right` 맨 앞에 **`#skill` 원형 버튼**(폰 68/미니 60px, ≥700px 78/68px)을 달고 숨김·준비(반짝)·쿨(원형 게이지+숫자)·미니(점선+태그) 상태를 만들었습니다. `e` 키 단축키, 도움말 한 줄, 꾸미기 `#lookSkillBadge`(완전/풀/미니/남은 부위 칩/기본/상점 문구 + 달성 토스트·pop), 로비 스킨 칩에 스킬 아이콘을 넣었습니다.
- 🌺 무궁화 전용 변환(이동형 4종 잠금 · 안 보임 · 방패 1회 · 술래 멈춤 9종 · 속도 · 기믹 무시)과 도둑 잡기(freeze·끌어내기·scan·순간이동), 좀비(stun 좀비는 이동·물기·감염 0), 미로(잡히면 효과 정리) 변환을 넣었습니다.
- `APP_VER='v2-10'`, `CACHE_NAME='police-thief-v2-10'`. 스킬은 데미지가 없고, 별·코인·저장 구조는 바꾸지 않았습니다(스킬·쿨타임 저장 0).
- **`node tests/verify-task007.js` → PASS 95 / FAIL 0**, 폰·태블릿 `console.error`·`pageerror` 0건. TASK 항목 전부 완료.

## 2. 요청 대응표
| TASK.md 항목 | 결과 | 상태 |
|---|---|---|
| §1 세트 판정(full ≥4 · mini 3 · none, 동점: match→비율→look.preset→표 순서, basic=null, look=null=legacy) | `resolveSet`·`setInfo`·`SET_RULE`·`SET_CACHE`/`SET_STAT`. §1-3 표 25건 전부 일치, 무작위 200룩 예외 0, 같은 룩 1000회 → 계산 1회 | 완료 |
| §2 스킬 21종(수치·쿨·미니 약화·SFX 24종) | `SKILLS`(full/mini/mugV/hunt/sfx/desc) · `trySkill`·`skNormal`·`skTick`. 21종 효과·쿨타임·미니(쿨 ×1.5·지속 짧게·범위 −1) 실측 통과. SFX `skShield`…`skTele`+`skUnlock`·`skMiniSfx`·`skLocked` 24개 모두 `beep` 합성 | 완료 |
| §3 무궁화 호환 | 돌아보기 판정 `&&!skMugStealth()`, 이동형 look/warn/peek 잠금(쿨 소모 0), `mugCatch` 기믹 방패 뒤 스킬 방패, `lookHold` 동안 구호 카운트 정지, pass = 진흙·차단기·콘·낙엽 무시, 무궁화에서 fly 벽 통과 0, 아빠 술래 정상 | 완료 |
| §4 모드 변환(도둑 잡기 · 좀비 · 미로) | 도둑 잡기 = freeze+숨은 도둑 끌어냄(호루라기 쿨 불변), scan 5.5칸, tele = 가장 가까운 도둑 옆. 좀비 = stun(이동·물기 0, 기절 좀비 감염원 아님). 미로 = 잡히면 `resetSkillFx`(쿨은 유지) | 완료 |
| §5 UI(`#skill` 크기·위치·상태, 겹침 0, 멀티터치, 배지, 도움말, `e` 키) | 5모드 × 2화면 겹침 0. CDP 두 손가락(방향키·조이스틱 + 스킬) 통과. 배지 문구 7종·달성 토스트 통과 | 완료 |
| §6 버전 v2-10 · SW | `APP_VER`·배지 2곳·`CACHE_NAME` v2-10. 옛 v2-9 캐시 정리, 오프라인 S1(스킬 발동 포함)·S2·S3b 통과 | 완료 |
| §7 `tests/verify-task007.js`(A~H) | A 정적·회귀 / B 판정 / C 21종 / D 무궁화 / E 모드 / F UI·멀티터치·배지 / G 버전·저장·SW / H 성능 — 95건 | 완료 |
| verify-task006 실행 · 의도된 실패 목록 | 아래 §3 표 | 완료 |
| REPORT · PROPOSALS · CLAUDE.md 갱신 | 이 파일, `PROPOSALS.md`, `CLAUDE.md`(스킬 시스템·`__game` 추가·v2-10·세트 규칙·스킬 표) | 완료 |

## 3. 검증 표
| 항목 | 결과 |
|---|---|
| 실행 명령 | `node tests/verify-task007.js D:/pickle-junior/_qa/shots/pte-task007` → **PASS 95 / FAIL 0** · `node tests/check-maps.js` → `ALL MAPS OK (18)` · `node tests/verify-task006.js D:/pickle-junior/_qa/shots/pte-task007-v6` → PASS 60 / FAIL 14(모두 의도된 실패, 아래) |
| 콘솔·페이지 에러 | 폰 390×844 · 태블릿 1024×768 모든 컨텍스트 합계 `console.error` 0 · `pageerror` 0 · 외부 요청 0 |
| 정적 회귀(A) | `/*LEVELS*/` 18단계 · SKIN_DEFS·ITEMS·TASKS·STICKERS·MUG*·ZOMBIE·PAD·DPAD·저장·보상 함수 등 44개 원문 = `e25985b`. PARTS 112종·LOOK_PRESETS 23 원문 동일. 코어 함수(stepPlayer·canWalk·hidden·mugBlock·mugSpeedMul·zombieInfect)는 허용 한 줄만 추가, mugCatch는 스킬 방패 블록 1개만 추가. sw.js 바뀐 줄 = CACHE_NAME 1줄 |
| 스킬 실측 예 | 번개 신발 대시(speed) 0.5초 이동 1.90 → 3.42칸(×1.80), 요들 ×1.50 · 거미줄 앞 2·4칸 stun 3.5/뒤 0, 미니는 4칸 미적용 · 순간이동 착지 경찰과 5.39·5.83칸, 3번째 "다 썼어요" · 방패 총알 반사 hp 3 유지 → 3초 뒤 다음 총알 hp 2 |
| 무궁화(D) | 스킬 없음 → look 중 이동 caught+1(MUG 수치 불변) · 이동형 4종 look/warn/peek 발동 0·쿨 0 · 방패 1회 막고 다음은 평소대로 · 술래 멈춤 9종 1.9초간 구호 진행 <0.02초 · 진흙 0.55 → speed 0.825 / yodel·fly·glide 무시 |
| 모드(E) | 좀비 bolt: stun 2.5, 2.4초 이동 0, 하트 3→3 · 도둑 잡기 bolt: 반경 도둑 freeze 2.5·숨은 도둑 끌어냄·호루라기 쿨 불변 · 미로: stun 중 잡힘 0, 잡히면 효과만 정리·쿨 유지 · 1·18단계 클리어: 스킬 사용/미사용 별·코인·스티커 동일 |
| 저장 보존 | TASK 003·005형 옛 저장(look 없음) → 12필드 diff 0, look null·스킬 없음 / TASK 006형(dc.bat) → 12필드 diff 0·smoke 버튼 열림 / 스킬 2회 사용 전후 localStorage 문자열 동일, 새로고침 뒤 같은 스킬·쿨 0 |
| 성능(H) | 태블릿, 좀비 8+일반 4, 0.5초마다 발동. rAF 프레임당 update+draw 평균: 스킬 없음 0.48ms · quake 0.97ms · shield 0.62ms, rAF 중앙값 16.7ms, 프레임 중 룩 합성 0·세트 계산 0 |
| PWA | 하위 경로 `/Police-Thief-Escape/` 로컬 서버: 옛 v2-9 캐시 → activate 뒤 `police-thief-v2-10`만 · 프리캐시 7 · 오프라인 루트 200 + 거미줄 발동 + 배지 v2-10(폰·태블릿) · `?test=1` 오프라인 앱 · 캐시 비움 → 밝은 오프라인 카드 |
| 스크린샷 직접 확인 | 1단계 HUD(🛡️ 버튼·도구·하기 겹침 없음), 거미줄 발동 VFX, 무궁화 술래 멈춤(💫 2.5 표시), 도둑 잡기 bolt, 태블릿 꾸미기 미니 배지 — 잘림·검은 화면 없음 |

**verify-task006.js 의도된 실패 14건**(v2-10 반영이라 정상): ① 정적 원문 비교 — TASK 007이 허용 범위에서 고친 `stepPlayer·canWalk·mugBlock·mugSpeedMul·mugCatch·mugTick·mugGimTick·zombieInfect·updZombieCop·zombieTick` ② sw.js CACHE_NAME v2-9 ③ APP_VER v2-9 ④⑤ 폰·태블릿 `__game` 검사의 `ver==='v2-9'` ⑥~⑨ 폰·태블릿 로비/게임 배지 'v2-9' 문구 ⑩⑪ 폰·태블릿 SW가 v2-9 캐시 이름으로 프리캐시를 찾음(실제 캐시는 v2-10) ⑫⑬ SW S1 배지 v2-9 ⑭ SW S2 v2-9. 기능 검사(좀비 120판 스폰, 꾸미기, 입력 등)는 모두 통과. `#hud.mug` CSS는 `#right` 대신 `#items,#act`를 숨기도록 바뀌었으나 verify-task006 안에서 별도 실패로는 잡히지 않았습니다.

## 4. 결정과 이유
- **요들(무궁화)**: 진흙·낙엽은 무시하지만 차단기·콘은 막히는 별도 `quiet` 타이머로 처리했습니다. 그래서 진흙 위 배율이 0.55가 아니라 1.5입니다(§3-2 "소리 없이 빠르게"에 맞춤).
- **막힌 대시·점프**: 앞이 벽이면 "앞이 막혀 있어요!"를 띄우고 쿨을 쓰지 않습니다(아이가 손해 보지 않게).
- **원뿔(부채꼴) 밀기**는 바라보는 방향으로 밉니다. **순간이동**은 탈출구 칸을 빼고 경찰에게서 가장 먼 칸으로 갑니다. **착지 보정**(`skLand`)은 BFS 3칸까지 봅니다.
- **배지 조사**는 "이(가)" 대신 받침에 따라 계산합니다("거미줄이 열렸어요"). **세트 캐시 키**에는 `look.preset`도 넣었습니다(동점 규칙이 preset에 따라 바뀌므로).
- **도둑 잡기 dc.sky**: §7-E는 "dc.sky는 scan"이라고 적었지만 §2-3 표는 도둑 잡기 fly를 벽 통과로 정의합니다. 표(§2-3)를 따랐고, scan은 dc.bat(연막)으로 검사했습니다.
- **quake 범위 테스트**는 격자 위 대각 칸(2.24칸)으로 쟀습니다. 표의 2.4칸 경계 안쪽입니다.
- **로비 `#skinBar` 스킬 배지**(선택 사항)를 추가했습니다. 기존 테스트는 부분 문자열로 검사하므로 호환됩니다.
- **성능**: 헤드리스 소프트웨어 캔버스는 이모지 `fillText`가 느려서, 스킬 VFX와 일반 이모지 입자를 글리프 캐시(`skE`, DPR 해상도 오프스크린 캔버스 → `drawImage`)로 그리게 바꿨습니다. 색 글자 입자(`q.col`)는 그대로 `fillText`입니다.

## 5. 변경 파일 · 커밋
- 수정: `index.html`(CSS·`#skill` HTML·스킬 엔진·VFX·무궁화/모드 연결·`__game` 추가·v2-10), `sw.js`(CACHE_NAME 1줄), `CLAUDE.md`
- 생성: `tests/verify-task007.js`, `REPORT.md`·`PROPOSALS.md` 갱신
- 커밋: `ff7cba0 TASK 007: 세트 효과 판정 + 캐릭터 고유 스킬 21종 + #skill 버튼 + 무궁화·모드 변환 + 꾸미기 배지 · SW v2-10`, 문서 커밋(REPORT·PROPOSALS·CLAUDE.md)은 그다음 커밋

## 6. 스크린샷 경로 (저장소 밖, 커밋 안 함)
`D:\pickle-junior\_qa\shots\pte-task007\` (87장 + `report.json`)
- 버튼 상태: `F-{phone,tab1024}-state-{hidden,ready,cooling,mini}(-closeup).png`
- 5모드 배치: `F-*-mode-{level,maze,hunt,zombie,mug}.png` · 멀티터치 `F-multitouch-{dpad,stick}-skill.png`
- 스킬 21종 발동(폰): `S-phone-skill-<preset>.png` · 카테고리 대표(태블릿) `S-tab-cat-*.png`
- 무궁화 `S-*-mug-{hold,hide,shield}.png` · 모드 `S-*-{hunt-bolt,zombie-stun,maze-fly,maze-dash}.png`
- 배지 `F-*-badge-{full,mini,cross}.png` · 버전 `G-*-badge-{lobby,game}-v2-10.png` · 오프라인 `G-offline-v2-10-skill-*.png`, `G-sw-S3b-offline-card.png` · 전/후 `cmp-*-{before-no-set,after-set}.png`
- verify-task006 산출물: `D:\pickle-junior\_qa\shots\pte-task007-v6\`

## 7. 미확인·한계
- **실기기 미확인**: 갤럭시 탭·폰에서 스킬 버튼 크기·손맛(누르는 느낌), 두 손 동시 조작의 실제 편의, VFX 밝기·효과음 크기를 직접 보지 못했습니다(헤드리스 Chromium + CDP 터치로만 확인).
- **밸런스 미확인**: 무궁화에서 술래 멈춤 2~2.5초 · 방패 1회가 너무 쉬운지, 미니 약화(쿨 ×1.5·지속 ~50%·범위 −1)가 아이에게 체감되는지는 실제 놀이로 확인해야 합니다.
- 효과음은 WebAudio 호출 오류 0만 확인했고, 소리 자체는 들어 보지 못했습니다.
- 성능 수치는 헤드리스(소프트웨어 렌더링) 기준입니다. 연속 동기 draw 120회 방식으로 재면 이모지 래스터 때문에 크게 튀어서(스킬 없는 기준선도 같음), rAF 프레임마다 재는 방식으로 바꿨습니다.

## 8. 남은 결정 사항 (한 실장)
- 브랜치 `claude/task-a31fcf8` push는 자동워커, `main` 머지·배포는 한 실장 검수 후(저는 push하지 않았습니다).
- 실기기에서 확인할 것: **스킬 버튼 크기·손맛**, **VFX·효과음**, **무궁화 밸런스**(멈춤 시간·방패), **미니 약화 정도**.
- §7-E "dc.sky scan" 문구와 §2-3 표(도둑 잡기 fly = 벽 통과)가 다릅니다. 표를 따랐으니, 의도가 scan이면 알려 주세요.
