# TASK.md — TASK 008. 🔎 도둑 잡기 `dc.sky` 스킬 정정 — `fly`(벽 통과) → `scan`(탐색) (`v2-11` · SW `police-thief-v2-11`)

> **한 실장 발주 (2026-12-27 10:40 KST)** — `TASK 007`(머지 커밋 **`3c879a4`** · `police-thief-v2-10` — 세트 효과 & 캐릭터 고유 스킬 21종 + `#skill` 버튼 + 무궁화·모드 변환 + 꾸미기 배지)이 `main`에 **머지·라이브 배포 완료**된 상태에서, 한 실장 검수가 남긴 비치명 참고 1건을 바로잡는 **작은 정정 발주**다. 직전 발주서(TASK 007)는 `TASK-007-done.md`로 옮겨 원문 보존했다.
> **발주자**: 한 실장(Pickle) · **검수**: 한 실장 · **대상 저장소**: `banotame-ai/Police-Thief-Escape` (루트 `index.html` 단일 파일 앱, 배포 https://banotame-ai.github.io/Police-Thief-Escape/)
> **이전 발주**: `TASK-007-done.md` (TASK 007 — 세트 효과 & 캐릭터 고유 스킬 21종 + `#skill` 버튼 + 무궁화·모드 변환 · `v2-10`)
> **기준 상태**: `main` = **TASK 007 머지 커밋 `3c879a4`** (`police-thief-v2-10`, `APP_VER='v2-10'`, `index.html` 3,106행, `sw.js` `CACHE_NAME='police-thief-v2-10'`, `tests/verify-task007.js` PASS 95/0). 작업 시작 시 `git log --oneline -1` 확인.
> 이 문서의 **줄 번호는 `3c879a4` 실측값**이다(2026-12-27 한 실장 실측). 이후 코드가 바뀌면 줄은 밀린다 → **앵커 문자열·id·함수명으로 찾아라.**
> 이 문서의 수치·id·함수명·문구는 **정본**이다. 더 좋은 아이디어는 `PROPOSALS.md`에만 적는다. `CLAUDE.md` 규칙(특히 §2 Git — `main` push/merge 금지)은 그대로 유효하다.

---

## 왜 — 보스 지시 (2026-12-27 10:27 KST "모두 진행")

한 실장이 보스에게 "아직 안 고친 이상한 부분" 4건을 보고했고, 그중 경찰과 도둑 항목은 이것이었다.

> 4. 도둑 잡기에서 `dc.sky` 스킬이 탐색(`scan`) 대신 벽 통과(`fly`)로 들어가 있어요.

보스가 **"모두 진행"** 이라 지시했다.

**무엇이 잘못됐나 — TASK 007 발주서 안의 모순**
- TASK 007 발주서 §7-E(865행) 도둑 잡기 검증 항목: **"`dc.sky`는 `scan`(반경 5.5칸 `freeze 2.0`)"**. 같은 문서 §4(688·691행)의 `hunt:'scan'` 정의 = **탐지 파동: 반경 5.5칸(미니 4.5칸) 도둑 모두 `freeze 2.0s`(미니 1.5s) + `hidden` 해제(호루라기와 같은 방식), 쿨은 스킬 쿨.**
- 그런데 같은 문서 §2-3(404행) "도둑 잡기: 2.0초 벽 통과(미로 벽)"·§10(933행) "2초 벽 통과"와 **실제 구현**이 그 표를 따랐다 → `SKILLS.fly.hunt==='move'` → 도둑 잡기에서 `dc.sky`(경찰 룩) 세트 스킬을 누르면 **경찰이 미로 안쪽 벽을 2초(미니 1초) 통과**한다. TASK 007 작업자가 `REPORT.md` 44·72행에 "표(§2-3)를 따랐다"고 적어 남겼고, 한 실장 검수가 그 항목을 비치명 참고로 보고했다.
- **TASK 008의 정본 결정**: 도둑 잡기에서 `dc.sky`는 **`scan`(탐색)** 이다(§7-E 문구가 맞다). 그 밖의 모드(플레이 18단계 · 물음표 미로 · 좀비 피하기 · 무궁화)에서 `dc.sky`는 **지금 그대로 `fly`(2초 비행·벽 1칸 통과)** 이고, 무궁화는 `mug:'pass'`(기믹 무시 2초) 그대로다 — **한 글자도 바꾸지 않는다.**

**반드시 지킬 네 줄**
1. **바뀌는 것은 `dc.sky`의 도둑 잡기 동작 하나뿐** — `SKILLS.fly.hunt`를 `'move'` → `'scan'`으로 바꾸고 `full`·`mini`에 `scan`·`scanT` 수치를 더한다(§1-1). `kind:'pass'`·`mug:'pass'`·`mugV`·쿨(10/15)·`dur`(2/1)·`name`·`icon`·`sfx`·`desc`(일반 모드)는 그대로.
2. **스캔은 새로 만들지 않고 기존 `skScan(V)`(2848~2849행)를 그대로 쓴다** — 다른 scan 스킬(`shield`·`smoke`·`star`)과 똑같은 반경 5.5칸(미니 4.5)·`freeze 2.0s`(미니 1.5)·숨은 도둑 끌어내기. 도둑 잡기에서 `G.sk.fly`가 켜지거나 벽을 통과하는 일은 **0**이어야 한다.
3. **다른 20종 스킬 · 다른 모드 · 도트 2배·7테마 112파츠 · 좀비 스폰 거리 · D-pad · 저장 구조는 무손상** — 회귀 테스트 `tests/verify-task008.js`로 확인(§4).
4. **버전 승격** — `APP_VER='v2-11'`, `#verBadge`·`#verBadgeGame` 문구 `v2-11`, `sw.js` `CACHE_NAME='police-thief-v2-11'`. 새 저장 필드 0, 새 이미지 0, 새 SFX 0, 외부 요청 0.

---

## 0. 기준 상태와 실측 (`3c879a4`)

### 0-1. `dc.sky`가 지금 이렇게 동작한다 (실측 — 이 상태를 바로잡는다)

| # | 앵커 문자열(원문 그대로) | 3c879a4 줄 | 지금 내용 | TASK 008 |
|---|---|---|---|---|
| D1 | `'dc.bat':'smoke','dc.sky':'fly','dc.speed':'speed',` | 2639 | `SKILL_OF['dc.sky']='fly'` | **그대로** (스킬 id는 계속 `fly`) |
| D2 | `fly:skDef({preset:'dc.sky',cat:'dc',icon:'🕊️',name:'하늘 비행',kind:'pass',mug:'pass',hunt:'move',` | 2663 | `hunt:'move'` → 도둑 잡기에서 scan 분기를 안 탄다 | **`hunt:'scan'`** + `huntIcon`·`huntName`·`huntDesc` 추가 (§1-1) |
| D3 | `full:{cd:10,dur:2},mini:{cd:15,dur:1},mugV:{full:2,mini:1},` | 2664 | scan 수치 없음 | **`full:{cd:10,dur:2,scan:5.5,scanT:2},mini:{cd:15,dur:1,scan:4.5,scanT:1.5}`** |
| D4 | `sfx:'skFly',desc:'하늘을 날아 2초 동안 벽을 넘어가요!'}),` | 2665 | 일반 모드 설명 | `sfx`·`desc` 그대로 + `huntIcon`·`huntName`·`huntDesc` 추가(§1-1) |
| D5 | `if(G.hunt&&D.hunt==='scan')return skScan(V);` | 2853 | `skNormal` 맨 앞 — `hunt:'scan'`이면 탐지 파동 | **그대로** (수정 0) — D2 변경만으로 도둑 잡기 `dc.sky`가 이 길로 온다 |
| D6 | `case 'fly':case 'glide':s.fly=V.dur;flashScr(id==='fly'?'rgba(180,230,255,.25)':'rgba(255,230,120,.22)',.2);burst(p.fx,p.fy,['✨','💨'],8,1.8);break;` | 2881 | 일반 모드(플레이·미로·좀비) 비행 — **그대로** | 수정 0 |
| D7 | `if(G.sk&&G.sk.fly>0&&!G.mug&&skFlyCell(x,y))return true; /* 🎁 TASK 007 비행·활공: 맵 안쪽 벽 1칸 통과 (무궁화 제외) */` | 1501 | `canWalk` 비행 벽 통과 한 줄 — **그대로** | 수정 0 (도둑 잡기에서 `G.sk.fly`가 0이라 자동으로 안 열린다) |
| D8 | `function skScan(V){const p=G.p;let n=0,hid=0;` | 2848~2849 | 탐지 파동 구현 (§0-2) | 수정 0 (그대로 사용) |
| D9 | `if(G.hunt){c.freeze=Math.max(c.freeze\|\|0,dur);if(c.hidden){c.hidden=false;c.hideT=0;c.hideCd=3;}return;}` | 2796 | `skHold`의 도둑 잡기 처리 | 수정 0 |
| D10 | `for(const c of G.cops)if(!c.caught&&Math.hypot(c.x-p.fx,c.y-p.fy)<5.5){if(c.hidden){hid++;c.hidden=false;c.hideT=0;c.hideCd=3;}c.freeze=2.5;n++;}` | 1693 | 호루라기(반경 5.5·freeze 2.5·숨은 도둑 끌어냄) — **참고 기준, 변경 금지** | 수정 0 |
| D11 | `` setTimeout(()=>{if(G===g0&&G.skill&&G.skill.uses===0&&G.state==='play')toast(`${D.icon} ${D.name} 준비! 오른쪽 아래 버튼을 눌러 봐!`);},delay); `` | 2768 | 스킬 준비 토스트 — `D.icon`·`D.name` | 도둑 잡기에서는 `huntIcon`·`huntName` (§1-3) |
| D12 | `if(ico.textContent!==D.icon)ico.textContent=D.icon;` · `b.setAttribute('aria-label','세트 스킬 '+(S.tier==='mini'?'(미니) ':'')+D.name);}` | 2931·2934 | 버튼 아이콘·aria-label | 도둑 잡기에서는 `huntIcon`·`huntName` (§1-3) |
| D13 | `if(S)key=S.id+'\|'+S.tier+'\|'+(S.cd>0?Math.ceil(S.cd)+'\|'+(S.cd/S.cdMax).toFixed(2):'0')+'\|'+(S.id==='tele'&&G.sk?G.sk.tpUses:'');` | 2927 | `paintSkillBtn` 상태 키 — id·tier·쿨만 | **키에 표시(view)를 포함 필수** — 안 넣으면 플레이에서 도둑 잡기로 넘어갈 때 같은 키(`fly\|full\|0\|`)라 `if(key===SKB.key)return;`에 걸려 버튼이 🕊️·하늘 비행 그대로 남는다(§1-3-2) |
| D14 | `` $('mlist').innerHTML=`<li class="go">🦹 도둑 모두 잡아라!</li><li>⏱ ${Math.floor(G.time)}초 · ⭐3 ${t3}초 이내</li><li>🌳 덤불 도둑은 들어가 잡아!</li>`;return;} `` | 2023 | 도둑 잡기 HUD 힌트 3줄 | `G.skill.id==='fly'`이면 4번째 줄 추가 (§1-3-4) |
| D15 | `if(G.hunt){if(c.hidden)cx.fillText('🌿',sx,sy-ch*.78);else if(c.freeze>0)cx.fillText('😵',sx,sy-ch*.78);else if(c.state==='flee')cx.fillText('💦',sx,sy-ch*.78);}` | 2584 | 숨은 도둑 🌿 · 동결 도둑 😵 표시 — 탐색 하이라이트는 이 기존 표시를 그대로 쓴다 | 수정 0 (확인만) |
| D16 | `const APP_VER='v2-10',OUTLINE='#1d2a44',SKIN='#ffcf9e',EYE='#1d2a44';` · `>v2-10</span>` ×2 · `const CACHE_NAME = 'police-thief-v2-10';` | 1051 · 435 · 451 · sw.js 10 | 버전 | **v2-11** (§2) |

### 0-2. 도둑 잡기 `scan`의 정본 동작 — 기존 `skScan(V)` (2848~2849행, 그대로 쓴다)

```js
function skScan(V){const p=G.p;let n=0,hid=0;for(const c of skTargets())if(Math.hypot(c.x-p.fx,c.y-p.fy)<V.scan){if(c.hidden)hid++;skHold(c,V.scanT,'scan');n++;}
  skFx({type:'ring',r0:.4,r1:V.scan,col:'120,230,255',life:.6});toast(hid?`🔎 숨은 도둑 ${hid}명을 찾아냈다!`:n?`🔎 도둑 ${n}명이 멈췄다!`:'🔎 근처에 도둑이 없어요');return true;}
```

- **대상**: `skTargets()` = `G.cops.filter(c=>!c.caught)` (잡은 도둑 제외). **거리**: `Math.hypot(c.x-p.fx, c.y-p.fy) < V.scan` — **유클리드 반경, 벽·시야(los) 무시**(호루라기와 같은 방식 → 벽 너머 도둑도 반경 안이면 걸린다). 경계는 `<`(같을 때는 제외).
- **효과**: `skHold(c, V.scanT, 'scan')` → 도둑 잡기에서는 2796행 `c.freeze = Math.max(c.freeze||0, V.scanT)` + `c.hidden`이면 `hidden=false; hideT=0; hideCd=3`(= 덤불에서 끌어냄, 호루라기와 같은 상태). 동결 도둑은 1673행 `if(c.freeze>0){c.freeze-=dt;return;}`로 그 시간 동안 제자리.
- **연출**: 하늘색 탐지 파동 링(`r0 .4 → r1 V.scan`, `rgba(120,230,255,α)`, life .6) + 동결 도둑 머리 위 `😵`(2584행) + 숨은 도둑의 `🌿` 사라짐. **새 UI·상시 레이더 패널·새 반경 그림·새 SFX·새 VFX 종류는 만들지 않는다.**
- **토스트 3종(정본 문구)**: `🔎 숨은 도둑 {hid}명을 찾아냈다!` / `🔎 도둑 {n}명이 멈췄다!` / `🔎 근처에 도둑이 없어요`. 반경 안에 아무도 없어도 **발동은 성공**이고 쿨타임을 쓴다(기존 scan 스킬과 같다 — 바꾸지 않는다).
- 이 동작은 `shield`·`smoke`·`star`가 이미 도둑 잡기에서 쓰는 것과 **완전히 같은 함수·같은 수치체계**다.

### 0-3. 모드별 `dc.sky`(`fly`) — TASK 008 뒤에도 이 표 그대로 (한 칸도 바꾸지 않는다)

| 모드 | 플레이어 룩 | 스킬 동작 | 수치 | TASK 008 |
|---|---|---|---|---|
| ▶ 플레이(감옥 탈출 18단계) | 도둑(`thief`) | `fly` — 2초 비행, 맵 안쪽 벽 1칸 통과 + 종료 때 착지 보정(`skLand`) | 풀 2.0s·쿨 10 / 미니 1.0s·쿨 15 | **변경 0** |
| ❓ 물음표 미로 | 도둑 | 같음 | 같음 | **변경 0** |
| 🧟 좀비 피하기 | 도둑 | 같음(무적·은신 없음) | 같음 | **변경 0** |
| 👮 도둑 잡기 | **경찰(`police`)** | **`scan` — 탐지 파동** | **풀 5.5칸·freeze 2.0s / 미니 4.5칸·freeze 1.5s · 쿨 10/15(그대로)** | **정정(이번 작업)** |
| 🌺 무궁화 | 도둑 | `mug:'pass'` — 기믹 무시(바리케이드·콘·진흙), `G.sk.fly` 0 | 풀 2.0s / 미니 1.0s | **변경 0** |

- `dc.sky` 세트(💙 하늘 히어로) = `hairHero · suitHero · legsHero · bootsRed · capeHero` 중 4부위 이상 = 풀세트 / 3부위 = 미니 세트(§0-2 TASK 007 표 그대로).
- 도둑 잡기에서는 **경찰 룩**(`SAVE.ext.look.police`)이 스킬을 정한다(`playerWho()` 2753행). 도둑 룩이 `dc.sky`여도 도둑 잡기에서는 경찰 룩이 스킬을 정한다(기존 규칙 그대로 — 바꾸지 않는다).

### 0-4. 지금 영향을 받는 문구·HUD (실측)

| 곳 | 지금 (`3c879a4`) | TASK 008 |
|---|---|---|
| `SKILLS.fly.name`·`icon` | `'하늘 비행'` · `'🕊️'` | **그대로** (플레이·미로·좀비·무궁화·꾸미기·로비) |
| `SKILLS.fly.desc` | `'하늘을 날아 2초 동안 벽을 넘어가요!'` | **그대로** |
| `SKILLS.fly.huntIcon`·`huntName`·`huntDesc` | 없음 | **추가** (§1-1) |
| `#skill` 아이콘·`aria-label` (도둑 잡기, dc.sky) | `🕊️` · `세트 스킬 하늘 비행` | `🔎` · `세트 스킬 하늘 탐색` (미니 `세트 스킬 (미니) 하늘 탐색`) |
| 스킬 준비 토스트 (도둑 잡기, dc.sky) | `🕊️ 하늘 비행 준비! 오른쪽 아래 버튼을 눌러 봐!` | `🔎 하늘 탐색 준비! 오른쪽 아래 버튼을 눌러 봐!` |
| 도둑 잡기 HUD `#mlist` | 3줄 (`🦹 도둑 모두 잡아라!` / `⏱ …` / `🌳 덤불 도둑은 들어가 잡아!`) | dc.sky 경찰 세트일 때만 4번째 줄 `🔎 오른쪽 버튼 = 5.5칸 탐색!` (미니 `4.5칸`) |
| 꾸미기 `#lookSkillBadge`(police, dc.sky) | `🕊️ 하늘 비행 열림!` | **그대로** (모드 공통 이름) |
| 로비 `#skinBar` `.skc` (2035행) | `🕊️` | **그대로** |
| 도움말 `#helpSkill` (1987행) | 고정 문구 | **그대로** (한 글자도 바꾸지 않는다) |

---

## 1. 변경 명세 (정본)

### 1-1. `SKILLS.fly` — 2663~2665행 교체안 (정본)

```js
  fly:skDef({preset:'dc.sky',cat:'dc',icon:'🕊️',name:'하늘 비행',kind:'pass',mug:'pass',hunt:'scan',
    full:{cd:10,dur:2,scan:5.5,scanT:2},mini:{cd:15,dur:1,scan:4.5,scanT:1.5},mugV:{full:2,mini:1},
    huntIcon:'🔎',huntName:'하늘 탐색',huntDesc:'하늘의 눈으로 반경 5.5칸 도둑을 찾아내 2초 동안 멈춰요!',
    sfx:'skFly',desc:'하늘을 날아 2초 동안 벽을 넘어가요!'}),
```

- `full`/`mini`: **`scan`·`scanT` 추가만**. `cd`(10/15)·`dur`(2/1) 그대로(`dur`는 일반 모드 비행이 계속 쓴다). `skDef`(2646행)가 mini에 full을 물려주므로 mini에 `scan:4.5,scanT:1.5`를 명시한다.
- **`hunt:'move'` → `hunt:'scan'`** — 이것이 이번 정정의 핵심 한 단어다. `kind:'pass'`·`mug:'pass'`·`mugV:{full:2,mini:1}`·`preset`·`cat`·`icon`·`name`·`sfx`·`desc` **불변**.
- `huntIcon`·`huntName`·`huntDesc`는 **이 스킬 전용 선택 필드**다. 다른 20종 스킬에는 넣지 않는다(없으면 기존 `icon`·`name`·`desc`를 쓴다).
- `SKILL_OF`(2638~2643행) 변경 0 — 스킬 id는 계속 `'fly'`.
- `tests/verify-task007.js`의 `CD.fly=[10,15]`·`MUGK.fly=['pass',2,1]`·`A2` 필드 검사(`icon·name·desc·sfx·kind·mug·hunt·full·mini`가 모두 truthy)는 이 변경으로도 그대로 통과해야 한다.
- **범위 밖(건드리지 않는다)**: `glide`(gundam.wing, `hunt:'move'`)와 `jet`(toy.ranger, `hunt:'control'` + 활공)의 도둑 잡기 동작은 TASK 007 명세(§10 부록 — glide "2.5초 벽 통과", jet "앞쪽 2초 정지+1.5초 벽 통과") 그대로 둔다. 이번에는 `dc.sky`(`fly`) 하나만 정정한다.

### 1-2. 도둑 잡기 동작 — `skScan(V)` 그대로 (새 함수 0)

- `trySkill()`(2900행) → `V = D[S.tier]` → `skNormal()`(2853행) `if(G.hunt&&D.hunt==='scan')return skScan(V);` → **`V.scan` 5.5(미니 4.5)·`V.scanT` 2.0(미니 1.5)** 으로 기존 `skScan` 실행. **`skScan`·`skNormal`·`skHold` 수정 0.**
- 합격 기준(실측값):
  - 반경 `V.scan` 안의 **모든** 도둑(잡힌 도둑 제외) `c.freeze === V.scanT`(풀 2.0 / 미니 1.5). `Math.max`라 이미 더 긴 freeze가 있으면 그대로.
  - 반경 안 숨은 도둑(`hidden===true`) → `hidden===false`·`hideT===0`·`hideCd===3`.
  - 반경 밖 도둑(거리 ≥ `V.scan`) → `freeze` 변화 0·`hidden` 변화 0.
  - **`G.sk.fly === 0` 유지** — 스킬 발동 뒤 2초 동안 `canWalk(맵 안쪽 벽 '#') === false`, 벽 칸으로 이동 시도(`setDir`→`pickStep`)해도 벽으로 못 간다. **지금은 `s.fly=2`로 벽을 통과한다 — 이번에 없어지는 동작.**
  - 토스트는 §0-2의 3종 그대로, `G.sk.fx`에 `{type:'ring', r1:V.scan, col:'120,230,255'}` 추가 그대로.
  - 동결 도둑은 그 시간 동안 위치 불변(`updThief` 1673행), 끝나면 추격·도망 재개.
  - 쿨타임: 풀 10초·미니 15초(TASK 007 §2-6 표 그대로). 탭 → `cd=cdMax` → 감소 → 0이면 재사용. 쿨 중 탭 무효·토스트 `⏱ N초 뒤에 다시 쓸 수 있어요`·`SFX.tick()`.
  - `G.wcd`(호루라기 8초)·`G.boost` 규칙 불변 — 스킬은 호루라기 쿨·부스터를 건드리지 않는다.
  - 벽 너머 도둑도 반경 안이면 동결(호루라기와 같은 유클리드 판정) — 시야 검사 추가 금지.
- **하지 말 것**: `skScan`에 스킬별 특례 분기 추가, 새 `case` 추가, `hunt:'scan'` 판정을 `D.preset==='dc.sky'` 같은 특례로 바꾸기, `canWalk`(1501행)의 비행 줄에 `!G.hunt` 조건을 더하기(불필요 — `G.sk.fly`가 0이라 이미 안 열린다). **넣지 않는다.**

### 1-3. 문구·표시 — 도둑 잡기에서만 `huntIcon`·`huntName`을 쓴다

> **원칙**: 화면 문구는 `G.hunt`인 게임에서만 `huntIcon`/`huntName`을 쓰고, 그 밖(플레이·미로·좀비·무궁화·꾸미기·로비)에서는 지금 그대로 `icon`/`name`을 쓴다.

1. **헬퍼 하나** — skill 섹션(예: `paintSkillBtn` 바로 위)에
   `const skView=D=>(G&&G.hunt&&D&&D.huntName)?{icon:D.huntIcon||D.icon,name:D.huntName}:D;`
   이름은 달라도 좋지만 동작은 같게.
2. **`paintSkillBtn()`**(2926~2934행) — 아이콘 `ico.textContent`와 `aria-label`을 `skView(SKILLS[S.id])`의 `icon`/`name`으로.
   - **`SKB.key`(2927행)에 view를 반드시 포함**: 예) `…+'|'+(G.hunt&&SKILLS[S.id].huntName?'h':'n')`.
   - 이유: 플레이(도둑 dc.sky) 스킬 버튼 키가 `fly|full|0|`이고, 이어서 도둑 잡기(경찰 dc.sky)를 새로 시작하면 id·tier·cd가 같아 키가 똑같다 → `if(key===SKB.key)return;`(2928행)에 걸려 아이콘·aria-label이 🕊️·`세트 스킬 하늘 비행` 그대로 남는다. 반대(도둑 잡기 → 플레이)도 같다. **이 전환을 테스트로 못 박는다(§4 B 마지막 항목).**
3. **`initSkill()` 준비 토스트**(2768행) — 도둑 잡기에서는 `huntIcon`·`huntName`: `🔎 하늘 탐색 준비! 오른쪽 아래 버튼을 눌러 봐!` (2.5초 뒤 1회, 기존 타이밍·조건 그대로).
4. **도둑 잡기 HUD 힌트 `#mlist`**(2023행) — `G.skill && G.skill.id==='fly'`일 때만 4번째 줄을 덧붙인다:
   - 풀세트: `<li>🔎 오른쪽 버튼 = 5.5칸 탐색!</li>` · 미니세트: `<li>🔎 오른쪽 버튼 = 4.5칸 탐색!</li>` (문자열이 정본).
   - 그 밖의 스킬·세트 없음에서는 지금 3줄 그대로. `#mlist`는 `updateHUD()`가 0.4초마다 다시 그린다(1858행) — 세트 변경·스킬 없음 전환도 자동 반영.
5. **건드리지 않는 곳**: `#lookSkillBadge`·달성 토스트(`updateLookSkillBadge` 2939~2950행), 로비 `#skinBar` `.skc`(2035행), `#helpSkill`(1987행), `currentSkill().def`(2769행). 여기서는 `icon`/`name` 그대로다.
6. `SKILLS.fly.huntDesc` — §1-1 문구 그대로 넣는다. **지금 화면에 그리는 곳은 없다(데이터·문서용) — 새 화면을 만들지 않는다.**

### 1-4. 건드리면 안 되는 것 (회귀 0 — TASK 007 보호 목록 그대로)

- `SKILL_OF` 21 매핑 · **다른 20종 스킬**의 `SKILLS[id]` 값 전부(`icon·name·kind·mug·hunt·mugV·full·mini·sfx·desc`) · `SFX.sk*` 24개 · `skDef`·`skScan`·`skHold`·`skPush`·`skDash`·`skJump`·`skTele`·`skHuntTele`·`skLand`·`skFlyCell`·`trySkill`·`skillPress`·`skTick`·`drawSkillFX`·`drawSkillFXMug`·`resolveSet`·`setInfo`·`SET_CACHE`·`SET_STAT`.
- `whistle()`(1692~1694행)·`updThief()`·`startHunt()`·`huntWin()`·`G.wcd`·`G.boost`·`HIDE_TIME`·`CATCH_R`.
- `canWalk()`(1500~1501행)·`stepPlayer()`·`hidden()`·`mugBlock()`·`mugSpeedMul()`·`zombieInfect()`·`mugTick()`·`mugCatch()` — TASK 007 허용 한 줄 그대로.
- `/*LEVELS*/`~`/*END*/` 18단계 · `MAZES`·`MUG*`·`ZOMBIE`·`ZSPAWN`·`zombieSpawn` · `PART_SLOTS`·`PARTS` 112(25/24/20/17/13/13) · `LOOK_PRESETS` 23 · `LOOK_CATS` 7 · `lookFrames`(24×28 캔버스)·`T32`(32×32 타일) — **도트 2배·7테마 112파츠 그대로**.
- `PAD`·`DPAD`·`JOY_SENS`·`#dpad`·`#stick`·`setPadMode`·`getJoySens`·`setJoySens` — **D-pad 무손상**.
- `SAVE` 12필드·`ext` 구조·`loadSave`·`writeSave`·`snapshot` — 새 저장 필드 0.
- `tests/verify-task001~007.js`·`check-maps.js` 수정 금지. `manifest.webmanifest`·아이콘·`lobby-hero.jpg` 불변. 새 이미지·CDN·외부 폰트 0. `memory/` 수정 금지.

---

## 2. 버전 승격 — `v2-11` / `police-thief-v2-11`

| 곳 | 지금 (`3c879a4`) | TASK 008 |
|---|---|---|
| `index.html` 1051행 | `const APP_VER='v2-10',OUTLINE='#1d2a44',SKIN='#ffcf9e',EYE='#1d2a44';` | `const APP_VER='v2-11',…` (나머지 상수 그대로) |
| `index.html` 435행 `#verBadgeGame` | `<span id="verBadgeGame" class="verbadge" aria-label="버전 v2-10">v2-10</span>` | `aria-label="버전 v2-11"` · `>v2-11<` |
| `index.html` 451행 `#verBadge` | `<span id="verBadge" class="verbadge" aria-label="버전 v2-10">v2-10</span>` | `aria-label="버전 v2-11"` · `>v2-11<` |
| `sw.js` 10행 | `const CACHE_NAME = 'police-thief-v2-10'; /* index.html APP_VER 'v2-10'와 맞춘다 */` | `const CACHE_NAME = 'police-thief-v2-11'; /* index.html APP_VER 'v2-11'와 맞춘다 */` — **바뀐 줄은 이 한 줄뿐**, `PRECACHE` 7항목·`cache.addAll` 미사용·로직 불변 |

---

## 3. 구현 범위 · 파일

- `index.html` — ① `SKILLS.fly`(2663~2665행) ② `skView` 헬퍼 + `paintSkillBtn`(2926~2934행, `SKB.key` 포함) ③ `initSkill` 준비 토스트(2768행) ④ `updateHUD` 도둑 잡기 `#mlist`(2023행) ⑤ 버전 3곳(1051·435·451행).
- `sw.js` — `CACHE_NAME` 한 줄(10행).
- `tests/verify-task008.js` — 새로 만든다(§4). `verify-task001~007.js`·`check-maps.js` 수정 금지.
- `REPORT.md`·`PROPOSALS.md`·`CLAUDE.md` 갱신 — CLAUDE.md 스킬 절(93·95행 부근 "fly는 벽 통과(§2-3 표)")을 **"도둑 잡기 fly(dc.sky) = scan(5.5칸·freeze 2.0) · 다른 모드는 fly 벽 통과"** 로 고치고, `huntIcon·huntName·huntDesc`·`skView`·`SKB.key`의 view·캐시 `police-thief-v2-11`·`APP_VER='v2-11'`을 적는다. `PROPOSALS.md`엔 이번에 하지 않은 것(다른 세트의 도둑 잡기 전용 아이콘·이름, 스캔 전용 사운드, 스캔 반경 점선 표시 등)을 적는다.
- 새 저장 필드 0 · 새 이미지 0 · 새 오디오 파일 0 · 새 SFX 0 · 외부 요청 0.

---

## 4. 검증 — `tests/verify-task008.js` (Playwright, 폰 390×844 · 태블릿 1024×768)

> `verify-task007.js`와 같은 틀(`ok(name,cond,info)`·`OUT` 스크린샷 폴더·로컬 `/Police-Thief-Escape/` 서버·SW 컨텍스트·`__arena`/`__cop`/`__step`/`__place` 도우미 재사용). 상수: `CACHE='police-thief-v2-11'`, `OLD_CACHE='police-thief-v2-10'`, `BASE_COMMIT='3c879a4'`(TASK 007 머지 커밋 — 정적 비교 기준). 실행: `node tests/verify-task008.js <스크린샷 폴더(저장소 밖)>`.

### A. 기준선 · 회귀 (정적)
- [ ] 인라인 스크립트 구문 오류 0 · `pageerror` 0 · `console.error` 0 · 외부 요청 0 · 새 이미지 파일 0.
- [ ] `/*LEVELS*/~/*END*/` 18단계 = `3c879a4` 한 글자 동일 · `node tests/check-maps.js` → `ALL MAPS OK (18)`.
- [ ] 보호 원문 = `3c879a4` 동일: `SKIN_DEFS`·`ITEMS`·`TASKS`·`STICKERS`·`MAZES`·`MUG*`·`ZOMBIE`·`PAD`·`DPAD`·`JOY_SENS`·`KEYMAP`·`whistle`·`actPress`·`pickStep`·`copPass`·`bfs`·`pathTo`·`snapshot`·`doSave`·`zombieSpawn`·`lookFrames`·`activeFrames`·`normLook`·`zombieInfect`·`mugBlock`·`mugSpeedMul`·`hidden`·`stepPlayer`·`canWalk`(TASK 007 허용 줄 포함 원문 그대로).
- [ ] `PART_SLOTS`·`PARTS` 정의 구역(25/24/20/17/13/13 = 112)·`LOOK_PRESETS` 23종 정의(카테고리 2/4/3/3/4/3/4) 원문 동일 · `lookFrames`의 `mk(24,28` 원문·`T32`의 `mk(32,32` 원문 동일 — **도트 2배(24×28 캐릭터·32×32 타일)·7테마 112파츠 무손상**.
- [ ] `SKILLS` 21종 중 `fly`를 뺀 **20종**의 `icon·name·kind·mug·hunt·mugV·full·mini·sfx·desc` = `3c879a4`와 값 동일(JSON 비교) · `SKILL_OF` 21 매핑 동일 · `SFX.sk*` 24개 동일 · `CD`(쿨 표)·`MUGK`(무궁화 동작 표) 21종 그대로 통과.
- [ ] `SKILLS.fly`만 바뀐 것 확인(정본): `hunt==='scan'` · `full.scan===5.5`·`full.scanT===2` · `mini.scan===4.5`·`mini.scanT===1.5` · `full.cd===10`·`mini.cd===15` · `full.dur===2`·`mini.dur===1` · `kind==='pass'`·`mug==='pass'`·`mugV={full:2,mini:1}` · `icon==='🕊️'`·`name==='하늘 비행'`·`sfx==='skFly'` · `desc==='하늘을 날아 2초 동안 벽을 넘어가요!'` · `huntIcon==='🔎'`·`huntName==='하늘 탐색'`·`huntDesc==='하늘의 눈으로 반경 5.5칸 도둑을 찾아내 2초 동안 멈춰요!'`.
- [ ] `sw.js`: `CACHE_NAME = 'police-thief-v2-11'` · 바뀐 줄 1줄 · `PRECACHE` 7항목 · `cache.addAll` 미사용 · 나머지 원문 동일.
- [ ] `APP_VER==='v2-11'` · `>v2-11</span>` 2곳 · `aria-label="버전 v2-11"` 2곳.
- [ ] `tests/verify-task001~007.js`·`check-maps.js` 수정 없음 · `manifest.webmanifest`·아이콘 변경 0 · `memory/` 변경 0.
- [ ] `window.__game` 기존 이름 전부 유지(제거 0) + 새 이름이 있으면 REPORT에 기재.

### B. 도둑 잡기 `dc.sky` — `scan` 정정 (핵심)
공통 셋업: `setLookPreset('police','dc.sky')` → `startHunt(0)` → `G.state='play'` → 도둑(`G.cops`)을 원하는 칸에 배치(`c.x=c.tx=…; c.y=c.ty=…; c.path=[]; c.freeze=0; c.hidden=false; c.caught=false; c.state='roam'`) → `update(1/60)` 수동 스텝 또는 `#skill` 실탭(`skillPress()`).
- [ ] **표시**: `G.skill.id==='fly'`·`tier==='full'`·`cdMax===10` · `#skill` 보임(`.on`) · `.sk-ico` `🔎` · `aria-label==='세트 스킬 하늘 탐색'` · 2.5초 뒤 토스트 `🔎 하늘 탐색 준비! 오른쪽 아래 버튼을 눌러 봐!` · HUD `#mlist`에 `🔎 오른쪽 버튼 = 5.5칸 탐색!` 줄.
- [ ] **풀세트 발동(경계 포함)**: 플레이어 기준 거리 1칸·(3,4)=5.0·(5,2)=5.385칸 도둑은 안, (4,4)=5.657·7칸 도둑은 밖 → 발동 → 안쪽 도둑 모두 `freeze===2`, 바깥 도둑 `freeze===0` · `G.sk.fx`에 `{type:'ring', r1:5.5, col:'120,230,255'}` · 토스트 `🔎 도둑 {n}명이 멈췄다!` · 2.0초 스텝 뒤 `freeze===0`·다시 움직임.
- [ ] **숨은 도둑**: 반경 안 `hidden=true, hideT=2` 도둑 → 발동 → `hidden===false`·`hideT===0`·`hideCd===3`·`freeze===2` · 토스트 `🔎 숨은 도둑 {hid}명을 찾아냈다!` · 반경 밖 숨은 도둑은 그대로(`hidden===true`).
- [ ] **아무도 없을 때**: 반경 안 도둑 0 → 발동 성공(쿨 소모)·토스트 `🔎 근처에 도둑이 없어요`·`freeze` 변화 0.
- [ ] **벽 통과 0 (이번 정정의 핵심)**: 도둑 잡기 맵에서 `G.sk.fly===0` · 발동 직후 `canWalk(맵 안쪽 벽 '#')===false` · 2초 스텝 내내 `G.sk.fly===0` · 벽 쪽으로 `setDir`+스텝 시도해도 플레이어 `tx`가 벽 칸이 되지 않음. 대조: 같은 `dc.sky` 세트로 `startMaze`(도둑 룩)에서는 `G.sk.fly===2`·벽 칸 `canWalk===true`(§C).
- [ ] **벽 너머 도둑**: 플레이어와 도둑 사이에 벽이 있지만 직선 거리 < 5.5 → `freeze===2`(유클리드 반경, 시야 무시 — 호루라기와 같음).
- [ ] **미니 세트**: `dc.sky` 3부위 룩 → `tier==='mini'`·`cdMax===15` · `aria-label==='세트 스킬 (미니) 하늘 탐색'` · HUD `🔎 오른쪽 버튼 = 4.5칸 탐색!` · (4,2)=4.472칸 도둑 `freeze===1.5`·(3,4)=5.0칸 도둑 0 · 1.5초 뒤 풀림.
- [ ] **쿨타임**: 발동 → `G.skill.cd===10`(미니 15)·`.cooling`·`.sk-cd` `10` → 재탭 무효(토스트 `⏱ 10초 뒤에 다시 쓸 수 있어요`·`cd` 불변) → 10초 스텝 후 `.ready`·재발동 성공·`uses===2`.
- [ ] **호루라기 불변**: 발동 전후 `G.wcd`·`G.boost` 변화 0 · `whistle()` 코드 원문 = `3c879a4` · `actPress()` 도둑 잡기 분기 불변.
- [ ] **잡힌 도둑 제외**: `caught=true` 도둑은 `freeze`·`hid` 카운트·토스트 숫자에서 빠짐.
- [ ] **다른 20종 도둑 잡기 회귀**: `smoke`(dc.bat) scan 5.5·freeze 2.0·숨은 도둑 해제 / `shield`·`star` scan 5.5·2.0 / `bolt` control 2.2칸·freeze 2.5 / `tele` 가장 가까운 도둑 옆 + freeze 1.0 / `dash` 4칸 대시 + 경로 도둑 1칸 밀침·freeze 1.0 — `3c879a4`와 같은 결과(최소 이 6종, 가능하면 21종 전부 표로).
- [ ] **전환 버그 회귀**: ① `dc.sky` 도둑 룩으로 `startLevel(0)` → `#skill .sk-ico` `🕊️`·`aria-label '세트 스킬 하늘 비행'` → 이어서 `dc.sky` 경찰 룩 `startHunt(0)` → `🔎`·`세트 스킬 하늘 탐색`으로 **바뀜** ② 반대(도둑 잡기 → 플레이) → `🕊️`·`하늘 비행`. (`SKB.key`에 view가 빠지면 실패한다.)

### C. 다른 모드의 `dc.sky` 무손상 (범위 한정)
- [ ] **플레이 18단계**(1단계 또는 생성 맵): `dc.sky` 도둑 룩 → `startLevel` → `#skill` `🕊️`·`aria-label '세트 스킬 하늘 비행'` · 발동 → `G.sk.fly===2`·안쪽 벽 칸 `canWalk===true`·반대편으로 빠져나감·2.0초 종료 때 벽 위면 `skLand` 착지 · 미니 1.0초 — TASK 007 `C fly`와 같은 결과.
- [ ] **물음표 미로**: `startMaze(0)` → `G.sk.fly===2`·벽 통과 · 잡히면 `resetSkillFx()`(쿨 유지).
- [ ] **좀비 피하기**: `startZombie(0,{seed})` → `G.sk.fly===2`·벽 통과(무적·은신 없음 — `G.sk.inv===0`·`G.sk.stealth===0`).
- [ ] **무궁화**: `dc.sky` 도둑 룩 → `startMugunghwa(false,{seed:3})` → 발동 → `G.sk.pass===2`(미니 1)·`G.sk.fly===0`·`mugBlock` 무시·진흙 배율 1·낙엽 `noise` 0 — TASK 007 `D 기믹 무시 2종`과 같은 결과.
- [ ] **꾸미기·로비**: 꾸미기 대상 경찰 + `dc.sky` 4부위 → `#lookSkillBadge`에 `🕊️ 하늘 비행` 포함 · 로비 `.skc` `🕊️` · `#helpSkill` 원문 불변 · 달성 토스트 `🎉 풀세트 완성! 하늘 비행 열림!`.
- [ ] **다른 20종 스킬** 기본 동작 1건씩(또는 G의 `verify-task007.js` 실행 결과로 대신).

### D. 저장 · 데이터
- [ ] 옛 저장(TASK 006형 `look.police=dc.sky`, TASK 003형·005형 `look` 없음) → `SAVE` 12필드 diff 0 · `ext.look` 유지 · 도둑 잡기에서 같은 스킬 열림 · 스킬 사용 후 새로고침 → `SAVE` 문자열 diff 0(쿨·사용 저장 0).
- [ ] `setLookPart`·`clearLook`·`randomLook` 회귀 0 · `setInfo('police')`가 `dc.sky` 풀세트/미니에서 각각 `skill:'fly'`·`tier:'full'|'mini'`.

### E. UI · 겹침
- [ ] 도둑 잡기(dc.sky 경찰 룩) 폰 390×844·태블릿 1024×768: `#skill`(폰 68/미니 60px, 태블릿 78/68px) `#act` 위 · 겹침 0 · 화면 밖 0 · 가로 넘침 0 · `#mlist` 4줄이 HUD 밖으로 안 넘침.
- [ ] 버튼 상태(준비·쿨 원형 게이지+숫자·미니 점선+`미니` 태그) DOM·스크린샷 · `#skill` + `#dU`(D-pad) 동시 터치 → 스킬 발동 + 이동 동시 성공(멀티터치 회귀).

### F. 좀비 스폰 거리 · D-pad 무손상 회귀
- [ ] **좀비 스폰 120판 프로토콜**(`verify-task006.js`의 `ZPROTO` 그대로: 3맵 × 40판 × 정지/무작위) → **0~5초 자동 감염 ≤ 1/120**(정상 실측 0/120) · 1.5초 내 `sees` 0 · 정지 5초 사망 0·하트 감소 0 · 무작위 사망 0·하트 감소 0 · 5초 내 물림 0 · 스폰 거리 하한(좀비 경로 ≥12·직선 ≥6·맨해튼 ≥4 / 일반 경로 ≥12·직선 ≥6·맨해튼 ≥6 / 좀비↔일반 경로 ≥6·직선 ≥4) · 수 `0:5/2 1:6/3 2:8/4` · `ZSPAWN.relax===0` · `ZOMBIE`·`zombieSpawn` 원문 = `3c879a4`.
- [ ] **D-pad 무손상**: `#dR` 톡(90ms) → 정확히 1칸 이동 · 길게(0.6초) → 연속 이동 후 정지 · 방향키 누른 채 `#act`/`#skill` 동시 → 둘 다 동작 · `PAD`·`DPAD`·`JOY_SENS` 값 = `3c879a4` · `setPadMode('stick')`↔`'dpad'` 정상 · 조이스틱 감도 `low/normal/high` 데드존 .14/.12/.10 그대로(`verify-task005.js`의 A·B 절차를 그대로 재사용해도 된다).

### G. 버전 · SW · 오프라인 · 기존 검증
- [ ] `APP_VER==='v2-11'` · `#verBadge`/`#verBadgeGame` `'v2-11'` · `pointer-events:none` · `#skill`과 겹침 0(전 모드).
- [ ] `sw.js` `CACHE_NAME==='police-thief-v2-11'` · 옛 `police-thief-v2-10` 캐시를 심고 설치 → activate 뒤 v2-11만 · 프리캐시 7항목.
- [ ] 오프라인 S1(온라인 1회 → 오프라인 루트 200 text/html · **오프라인에서 도둑 잡기 dc.sky 스캔 발동 1회** — 도둑 `freeze 2.0`) · S2(`?test=1`) · S3b(캐시 비움 → 오프라인 카드 `🔄 다시 시도`).
- [ ] **`node tests/verify-task007.js <폴더>` 실행** → **의도된 실패만** 남고 나머지 통과: 버전 `v2-10`을 기대하는 검사들(정적 `sw.js CACHE_NAME`·`APP_VER`, 폰·태블릿 `G APP_VER v2-10` 배지 2건, `G SW` 프리캐시 2건, `G SW S1` 2건, `G SW S2` 1건 — 대략 9건). 그 밖의 실패가 생기면 **고친다**. REPORT.md에 실패 항목 목록·건수·사유를 그대로 적는다.
- [ ] `node tests/check-maps.js` → `ALL MAPS OK (18)`.

### H. 성능
- [ ] 좀비 8+일반 4, 스킬 발동 중 `update+draw` 평균 ≤4ms · rAF 간격 중앙값 ≤20ms(태블릿). 도둑 잡기 dc.sky 스캔 직후 2초도 같은 기준.
- [ ] `paintSkillBtn` DOM 갱신은 상태가 바뀔 때만(`SKB.writes` 증가 0으로 확인) · `resolveSet` 캐시 계산 회귀 0.

### 스크린샷 (필수, 저장소 밖 폴더, 커밋 금지, REPORT에 경로)
폰 390×844 · 태블릿 1024×768:
1. **도둑 잡기 dc.sky 풀세트 — 스킬 발동 순간**: 탐지 파동 링 + 동결 도둑 😵 여러 명 (폰 1장·태블릿 1장).
2. **숨은 도둑 끌어내기 전/후**: 덤불 속 🌿 도둑 → 발동 뒤 🌿 사라지고 😵.
3. **미니 세트**(점선 버튼 + `미니` 태그 + 4.5칸 링).
4. **`#skill` 버튼 클로즈업**: 도둑 잡기 `🔎 하늘 탐색` vs 플레이 `🕊️ 하늘 비행` (같은 dc.sky 세트, 전환 직후).
5. **도둑 잡기 HUD**: `#mlist` 4줄 힌트(폰·태블릿) — 다른 스킬(bolt)에서는 3줄인 것과 비교.
6. **플레이/미로에서 dc.sky 비행**(벽 통과 중) — 무손상 증거 1장.
7. **버전 배지 v2-11**(로비·게임) · **오프라인 v2-11 도둑 잡기 스캔 발동** 1장.

### Git · 보고
- 작업 브랜치 `claude/task-<TASK.md 커밋 해시 7자리>`에서만 커밋. **`main` push/merge 금지**(한 실장 검수 후 머지·배포).
- 커밋 메시지 `TASK 008: <한 줄 요약>` — 단계별 여러 커밋 OK(① `SKILLS.fly` 정정 + 표시·HUD → ② 버전 v2-11 → ③ 검증·REPORT).
- `REPORT.md` — `TASK.md 항목 | 결과 | 상태` 대응표(§1-1~§1-4·§2·§3·§4 A~H 빠짐없이) · 검증 표 · 결정과 이유 · 변경 파일·커밋 해시 · 스크린샷 경로 · 미확인 · 남은 결정(실기기 갤럭시 탭에서 볼 것: 도둑 잡기에서 하늘 히어로 세트의 🔎 탐색이 재미있는지, 링·토스트 크기).
- `PROPOSALS.md` 갱신 · `CLAUDE.md` 스킬 절(도둑 잡기 fly=scan)·캐시 버전 v2-11 갱신.

---

## 5. 우선순위 (시간이 부족하면 이 순서 — §4 A·B·G는 전부 필수)
1. `SKILLS.fly` `hunt:'scan'` + `scan`/`scanT` — 도둑 잡기 동작 정정(§1-1·§1-2).
2. hunt 표시(`huntIcon`·`huntName`·`huntDesc`·`skView`·`SKB.key`·준비 토스트·`#mlist` 힌트) (§1-3).
3. 버전 v2-11 · `CACHE_NAME` (§2).
4. `tests/verify-task008.js`(A~H) · 회귀(좀비 120판·D-pad·verify-task007) · 스크린샷 · REPORT/PROPOSALS/CLAUDE.

## 6. 보스가 정해 주면 좋을 것 (참고 — 이번 발주는 아래 기본값으로 진행)
1. 도둑 잡기 `dc.sky` 스킬 이름·아이콘은 **`🔎 하늘 탐색`** (일반 모드는 `🕊️ 하늘 비행` 그대로).
2. 도둑 잡기 스캔은 다른 scan 스킬과 **같은 반경 5.5칸(미니 4.5)·freeze 2.0초(미니 1.5)** — 호루라기(5.5칸·2.5초·쿨 8초)보다 쿨이 길고(10초) freeze가 짧다.
3. 새 UI(레이더 패널·상시 표시)는 만들지 않는다 — 탐지 파동 링·동결 도둑 😵·토스트가 탐색 표시.
4. 후속 제안(PROPOSALS): 다른 세트의 도둑 잡기 전용 아이콘·이름, 스캔 전용 사운드, 스캔 반경 점선 표시.
