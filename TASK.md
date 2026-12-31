# TASK.md — TASK 009. 🐢 불꽃 브레스(거북 대왕) · 🧱 마법 벽(마법사) — 새 캐릭터 2종 추가 (`v2-12` · SW `police-thief-v2-12`)

> **한 실장 발주 (2026-12-31 17:50 KST)** — `TASK 008`(머지 커밋 **`5e392ab`** · `police-thief-v2-11` — 도둑 잡기 `dc.sky` 스킬 `fly → scan` 정정)이 `main`에 **머지·라이브 배포 완료**된 상태에서, 보스가 **새 캐릭터(세트) 2종**을 지시했다: **불을 뿜어 경찰을 까맣게 태우는 거북 대왕(쿠파)**, **벽을 세웠다 무너뜨리는 마법사**. 직전 발주서(TASK 008)는 `TASK-008-done.md`로 옮겨 원문 보존했다(한 실장이 옮김 — 작업자가 건드리지 않는다).
> **발주자**: 한 실장(Pickle) · **검수**: 한 실장 · **대상 저장소**: `banotame-ai/Police-Thief-Escape` (루트 `index.html` 단일 파일 앱, 배포 https://banotame-ai.github.io/Police-Thief-Escape/)
> **이전 발주**: `TASK-008-done.md` (TASK 008 — 도둑 잡기 `dc.sky` 스킬 `scan` 정정 · `v2-11`)
> **기준 상태**: `main` = **TASK 008 머지 커밋 `5e392ab`** (`police-thief-v2-11`, `APP_VER='v2-11'`, `index.html` 3,109행, `sw.js` `CACHE_NAME='police-thief-v2-11'`, `tests/verify-task008.js` PASS 68/0 — v2-12에서는 의도된 실패만). 작업 시작 시 `git log --oneline -1` 확인.
> 이 문서의 **줄 번호는 `5e392ab` 실측값**이다(2026-12-31 한 실장 실측). 이후 코드가 바뀌면 줄은 밀린다 → **앵커 문자열·id·함수명으로 찾아라.**
> 이 문서의 수치·id·함수명·문구·코드 조각은 **정본**이다. 더 좋은 아이디어는 `PROPOSALS.md`에만 적는다. `CLAUDE.md` 규칙(특히 §2 Git — `main` push/merge 금지)은 그대로 유효하다.

---

## 왜 — 보스 지시 (2026-12-31 17:38 KST, 음성 그대로)

> "그, 경찰과 도둑 게임에서 쿠파 캐릭터 하나 추가해. 특수 기술을 입에서 불러오고 그 불을 맞으면 경찰이 2초 정도 불에 타서 재가 된 것처럼 까맣게 만들어 버리고 못 움직이게 만들고. 두 번째 캐릭터는 마법사. 마법사 캐릭터인데, 그 마법사 캐릭터는 벽을 세울 수 있어. 벽을 세웠다가 다시 무너뜨릴 수 있는 기술도 뭐, 하나 만들어 줘. 그러니까."

**이 게임에서 '캐릭터'란** — 꾸미기(🎨)의 **캐릭터 세트(프리셋 `LOOK_PRESETS`) + 그 세트 고유 스킬(`SKILL_OF` → `SKILLS`)** 하나다(TASK 007에서 21종 세트에 고유 스킬이 붙었다). 그래서 '캐릭터 2종 추가' = **새 프리셋 2종 + 새 파츠 + 새 고유 스킬 2종**이다.

**반드시 지킬 일곱 줄**
1. **새 캐릭터 1 — 🐢 불 뿜는 거북 대왕(보스가 말한 '쿠파')** — `mario` 카테고리 프리셋 `mario.koopa`(새 파츠 5개) + 스킬 **`breath`(불꽃 브레스)**: 정면 부채꼴로 불을 뿜어 맞은 경찰·도둑·좀비를 **2.0초(풀세트)** 동안 **숯검정으로 까맣게(탄 자국)** 만들고 **못 움직이게(기절)** 한다. 2.0초 뒤 깨끗하게 원래대로.
2. **새 캐릭터 2 — 🧙 마법사** — 새 카테고리 **`fantasy`(판타지)** 의 첫 프리셋 `fantasy.wizard`(새 파츠 5개) + 스킬 **`wall`(마법 벽)**: 정면 1칸에 **진짜 충돌하는 마법 벽**을 세운다(경찰·도둑·좀비 이동·길찾기·시야·총알 차단, 플레이어도 못 지나감). 벽이 있는 동안 스킬 버튼이 **💥 `벽 무너뜨리기`** 로 바뀌고, 다시 누르면 **무너뜨린다**(입자·소리). 벽은 **6초(풀세트)** 지나면 스스로 붕괴하고, 붕괴 뒤 **쿨 6초**가 지나야 새로 세울 수 있다.
3. **기존 21 캐릭터·21 스킬·23 프리셋·112 파츠·7 카테고리·도트 2배(24×28/32×32)·D-pad·좀비 스폰 거리·저장 구조는 무손상** — 새 파츠 10개·프리셋 2개·스킬 2개·SFX 3개·카테고리 1개는 **더하기만** 한다. 기존 항목의 값·순서·문구는 한 글자도 바꾸지 않는다.
4. **벽은 맵 문자(`G.t`)를 건드리지 않는다** — `G.sk.wall={x,y,t,max}` 오버레이 + `skWallAt(x,y)` 한 줄을 `opaque`·`copPass`·`canWalk` 맨 앞에 넣는 방식(§1-4-2). `/*LEVELS*/~/*END*/`·맵 규칙 불변.
5. **6세 눈높이·안전** — 새 파츠 그림은 밝고 귀여운 카툰 도트(피·공포·무섭게 찡그린 얼굴 금지). 탄 자국은 웃긴 숯덩이(흰 눈이 또렷). 해요체 문구.
6. **버전 승격** — `APP_VER='v2-12'`, `#verBadge`·`#verBadgeGame` 문구 `v2-12`, `sw.js` `CACHE_NAME='police-thief-v2-12'`. 새 이미지 파일 0, 새 오디오 파일 0, 외부 요청 0, 새 저장 필드 0.
7. **모든 모드에서 동작** — 플레이 18단계 · 물음표 미로 · 🧟 좀비 피하기 · 👮 도둑 잡기 · 🌺 무궁화(스킬 변환 규칙, §1-4-7).

---

## 0. 기준 상태와 실측 (`5e392ab`)

### 0-1. 캐릭터·스킬 구조 실측

| 것 | 값 (`5e392ab`) | 앵커(줄) |
|---|---|---|
| 파츠 슬롯 | `PART_SLOTS=['head','top','bottom','shoes','back','hand']` | 1129 |
| 카테고리 7 | `LOOK_CATS=['basic','marvel','dc','mario','pokemon','gundam','toystory']` · `LOOK_CAT_LABEL`(기본/마블/DC/마리오/포켓몬/건담/토이스토리) · `LOOK_CAT_ICON`(🦹🦸🦇🍄⚡🤖🤠) | 1130~1132 |
| 파츠 112 | `PARTS` head 25 · top 24 · bottom 20 · shoes 17 · back 13(+none) · hand 13(+none) — 슬롯 주석 `/* ===== 머리 head 25 ===== */`(1141) … `/* ===== 손 hand 13 (+없음) … */`(1291). 마지막 마리오 파츠: `crownPink`(1164) `dressPink`(1209) `dressSkirt`(1240) `heelsPink`(1264) `capeFeather`(1283), 손은 `defHand('hammer','mario',…)`(1299) | 1129~1305 |
| 프리셋 23 | `/* ---------- 프리셋 23종 (전부 무료) · 상점 스킨 매핑 ---------- */`(1307) · `const LOOK_PRESETS={};`(1308) · 배열 1309~1331(`basic` 2 / `marvel` 4 / `dc` 3 / `mario` 3 / `pokemon` 4 / `gundam` 3 / `toystory` 4) · `mario.princess` 1320 · `toy.alien` 1331(마지막, `]`로 끝) · `].forEach(...)` 1332 · `LOOK_LEGACY` 1334 | 1307~1335 |
| 스킬 매핑 | `SKILL_OF` 21개(`'toy.alien':'tele'}`로 끝) | 2638~2643 |
| 스킬 정의 | `skDef(o)`(mini에 full 물려줌) 2646 · `SKILLS` 21종(`tele:skDef(...)`가 마지막) 2647~2711 · 주석 `/* 효과음 24개 … */` 2712 · `_sb` 2713 · `Object.assign(SFX,{ … skLocked:_sb(…)})` 2714~2738 | 2646~2738 |
| 세트 판정 | `resolveSet(look)` 2742 — 모든 `LOOK_PRESETS`를 돌며 match 최대 → 비율 → `look.preset` → **표 순서**. `full = match ≥ 4`(SET_RULE) / `mini = match 3`. `basic.*`는 `SKILL_OF`에 없어 스킬 null | 2635~2759 |
| 스킬 상태 | `initSkill()` 2762 → `G.sk={inv,…,mugSaved:0}`, `G.skill={id,tier,cd,cdMax,uses}` · `resetSkillFx()` 2772 · `trySkill()` 2901 · `skillPress()` 2906 · `skTick(dt)` 2909 · `SKB` 2926 · `skView` 2928 · `paintSkillBtn()` 2929 | 2762~2940 |
| 스킬 실행 | `skNormal(id,D,V)` 2853(`if(G.hunt&&D.hunt==='scan')return skScan(V);` 첫 줄, 그 뒤 `switch(id)`) · `skMug(id,D,V,tier)` 2889(`switch(D.mug)` — `hold`→`s.lookHold`, `hide`→`s.mugHide`) · `skHold(c,dur,k)` 2796(일반: `c.stun=Math.max(…,dur); c.stunK=k` / 도둑 잡기: `c.freeze=Math.max(…,dur)`) · `copsInCone(range)` 2793 · `skFx(o)` 2789(`{x0,y0,dx,dy,t,life}`; `ring` 타입은 `r0,r1,col,life`) · `skFail(msg)` 2851 | 2788~2900 |
| 충돌·시야 | `opaque(x,y)` 1498 · `copPass(x,y)` 1499 · `canWalk(x,y)` 1500~1502(무궁화 → 비행 벽 통과 → 일반) · `zPass = copPass‖L` 1744 · `opaque` 사용처: `los` 1503 · `initCops` gdirs 1545 · 총알 1851 · 경찰 시야 부채꼴 2568 | 1498~1503 |
| 경찰 이동 | `updCop` 1618(`if(c.slip>0)…; if(c.stun>0){stunTick(c,dt);return;}`) · `copMove` 1605(경로 `c.path`를 그대로 따라감 — 벽 세울 때 경로 절단 필요 §1-4-1) · `updMazeCop` 1657 · `updThief` 1671(`c.freeze` 감소) · `updZombieCop` 1763 부근(`c.stun>0 → stunTick`) · `copResume` 1617 · `mazeTarget` 1655 | 1605~1790 |
| 그리기 | `draw(now)` 2533 · 타일 루프 2543~2548 · 경찰 스프라이트 루프 2573~2592: `if(c.zombie){drawZombie(…);continue;}` 2574, `if(c.slip>0){…cf[0]…}` 2578, `else cx.drawImage(cf[mv&&(c.bob|0)%2?1:0],sx-cw/2,sy-ch/2,cw,ch);` 2579, 얼굴 위 이모지 2584(도둑 잡기 동결 😵) · `drawSkillFX` 3006 · `skDrawCommon` 2962(flame VFX 타입 있음) · 스프라이트 `mk(w,h,g=>…)` + `painter(g)` | 2533~2592 |
| 버전 | `APP_VER` 1051 · `#verBadgeGame` 435 · `#verBadge` 451 · `sw.js` 10 (`PRECACHE` 7항목 13~21) | — |

### 0-2. 새 캐릭터가 들어가는 자리 (한 줄씩 `5e392ab` 실측)

| # | 앵커(원문) | 줄 | TASK 009 |
|---|---|---|---|
| K1 | `const LOOK_CATS=['basic','marvel','dc','mario','pokemon','gundam','toystory'];` | 1130 | 끝에 `'fantasy'` 추가 |
| K2 | `const LOOK_CAT_LABEL={…toystory:'토이스토리'};` / `const LOOK_CAT_ICON={…toystory:'🤠'};` | 1131·1132 | `fantasy:'판타지'` / `fantasy:'🧙'` 추가 |
| K3 | `defP('head','crownPink','mario',…` … `defP('head','hatCowboy',…` | 1164 | 1164 아래에 쿠파 head 파츠, 그 아래 판타지 파츠 |
| K4 | `defP('top','dressPink',…` / `defP('bottom','dressSkirt',…` / `defP('shoes','heelsPink',…` / `defP('back','capeFeather',…` | 1209·1240·1264·1283 | 각각 아래에 같은 방식(마리오 → 판타지) |
| K5 | `defHand('hammer','mario',…` | 1299 | 아래에 `defHand('staffWizard',…)` |
| K6 | `/* ---------- 프리셋 23종 (전부 무료) · 상점 스킨 매핑 ---------- */` | 1307 | `25종`으로 고치고, `mario.princess`(1320) 아래 `mario.koopa`, `toy.alien`(1331) 아래(마지막) `fantasy.wizard` |
| K7 | `'toy.cowboy':'lasso','toy.ranger':'jet','toy.cowgirl':'yodel','toy.alien':'tele'};` | 2643 | `'toy.alien':'tele','mario.koopa':'breath','fantasy.wizard':'wall'};` |
| K8 | `   sfx:'skTele',desc:'우주 크레인으로 안전한 곳까지 뿅! (한 판에 2번)'})};` | 2711 | `})` 뒤에 `,` + `breath:`·`wall:` 두 항목(§1-3·§1-4) |
| K9 | ` skLocked:_sb([220,.07,'square',.06],[180,.07,'square',.05,.07])});` | 2738 | 앞에 `skBreath`·`skWall`·`skCrash` 세 줄(§1-7) |
| K10 | `const APP_VER='v2-11',…` · `>v2-11</span>` ×2 · `aria-label="버전 v2-11"` ×2 | 1051·435·451 | `v2-12` |

### 0-3. 스킬 한 번 누르면 지금 이렇게 흐른다 (`5e392ab` 실측)

1. `skillPress()`(#skill `pointerdown` 또는 `e` 키) → `trySkill()` 2901.
2. `if(S.cd>0)` → 토스트 `⏱ N초 뒤에 다시 쓸 수 있어요`·`SFX.tick()`·false.
3. `skMug(...)`(무궁화) 또는 `skNormal(...)`(그 밖) → `ok`. `ok`면 `S.cd=S.cdMax; S.uses++; G.sk.lastUse={id,t}; SFX[D.sfx](); paintSkillBtn()` 2905.
4. `skTick(dt)`가 `update()` 맨 앞(1839)에서 매 프레임: 쿨 감소 2910 · 타이머 감소 2911 · `s.fly` 2913 · `s.fx` 2923 · `paintSkillBtn()` 2924.
5. `paintSkillBtn()` — 상태 키 `S.id|tier|cd…|teleUses|view('h'|'n')` 2930가 바뀔 때만 DOM 갱신(2929~2938). 아이콘 `.sk-ico`·`aria-label`은 `skView(SKILLS[S.id])`(도둑 잡기에서만 `huntIcon/huntName`).

**TASK 009가 끼어드는 곳**: `skNormal` `switch`에 `case 'breath'`·`case 'wall'` 두 줄(§1-3·§1-4) · `trySkill` 맨 앞에 wall 토글 한 갈래(§1-4-3) · `skTick`에 soot·wall 타이머 두 줄(§1-4-4) · `paintSkillBtn`의 키·view(§1-4-6).

---

## 1. 변경 명세 (정본)

### 1-1. 새 파츠 10개 (6슬롯 112 → 122: head 27 · top 26 · bottom 22 · shoes 19 · back 14 · hand 14)

- **자리**: 각 슬롯의 마지막 마리오 파츠 줄 바로 아래에 마리오 2개(쿠파), 이어서 `/* 판타지(fantasy) */` 한 줄 주석 + 마법사 파츠(§0-2 K3~K5). 슬롯 주석 숫자도 고친다: `/* ===== 머리 head 27 ===== */`·`상의 top 26`·`하의 bottom 22`·`신발 shoes 19`·`등 back 14 (+없음)`·`손 hand 14 (+없음)`.
- **형식**: `defP(slot,id,cat,name,draw)` / 손은 `defHand(id,cat,name,rows,pal,ox,oy)`. 도트 24×28 프레임(`GEO(f)`, 서기 f=0·걷기 f=1) 안에서 기존 마리오 파츠(`crownPink`·`overallsRed`·`shoesMario`·`hammer` 등)와 같은 밀도·색감. 그리기 도구: `drawFace(P,z,{skin,cheek,ears})`·`hair(P,color,style)`·`torso(P,color)`·`sleeves(P,G,color,opt)`·`pants(P,G,color,opt)`·`shoes(P,G,color,opt)`·`P.rect/px/box/rows/star`·`LT/DK`. 외곽선은 `finishSprite`가 자동.
- **id·cat·이름은 정본**(그림 세부는 작업자가 다듬어도 좋다):

| 슬롯 | id | cat | 이름 | 그림 요점 (6세용 귀여운 카툰) |
|---|---|---|---|---|
| head | `headKoopa` | mario | 뿔 난 초록 거북 대왕 머리 | 초록 얼굴(`drawFace` skin 초록)·크림색 뿔 2개·붉은 갈기 한 줌·크고 동그란 눈·웃는 입에 뾰족 이 1~2개 |
| top | `bodyKoopa` | mario | 거북 대왕 뱃가죽 몸 | 초록 몸통·크림색 배(가로 줄무늬)·어깨에 작은 가시 목걸이 |
| bottom | `legsKoopa` | mario | 거북 대왕 다리 | 초록 다리·크림 무릎·붉은 띠 |
| shoes | `shoesKoopa` | mario | 주황 발톱 부츠 | 주황 부츠·흰 발톱 3개·크림 단 |
| back | `shellKoopa` | mario | 가시 등껍질 | 초록 등껍질·크림 테두리·흰 가시 3개(몸 뒤 레이어) |
| head | `hatWizard` | fantasy | 뾰족 별 마법사 모자 | 남보라 뾰족 모자(끝이 살짝 꺾임)·금색 별·넓은 챙·흰 옆머리 |
| top | `robeWizard` | fantasy | 별빛 마법사 로브 | 남보라 로브·금색 별 2~3개·금색 단추·소매 끝 금색 |
| bottom | `skirtWizard` | fantasy | 남보라 로브 자락 | 로브 아래 자락(발목까지)·금색 줄·남보라 |
| shoes | `shoesWizard` | fantasy | 초록 마법사 신발 | 초록 뾰족 신발·금색 버클·끝이 살짝 말림 |
| hand | `staffWizard` | fantasy | 별 지팡이 (defHand) | 갈색 자루 + 꼭대기 금색 별 + 반짝이 — `rows` 도트(기존 `rodFlash`·`hammer`처럼 `ox,oy` 손 위치 정렬) |

- 새 파츠 id는 어디에서도 기존 파츠와 겹치지 않는다. `PARTS_X`·`LOOK_LEGACY`는 건드리지 않는다.

### 1-2. 카테고리·프리셋·스킬 매핑

```js
const LOOK_CATS=['basic','marvel','dc','mario','pokemon','gundam','toystory','fantasy'];
const LOOK_CAT_LABEL={basic:'기본',marvel:'마블',dc:'DC',mario:'마리오',pokemon:'포켓몬',gundam:'건담',toystory:'토이스토리',fantasy:'판타지'};
const LOOK_CAT_ICON={basic:'🦹',marvel:'🦸',dc:'🦇',mario:'🍄',pokemon:'⚡',gundam:'🤖',toystory:'🤠',fantasy:'🧙'};
```
```js
/* ---------- 프리셋 25종 (전부 무료) · 상점 스킨 매핑 ---------- */
// … mario.princess 줄(1320) 아래:
 ['mario.koopa','mario','🐢','불 뿜는 거북 대왕','headKoopa bodyKoopa legsKoopa shoesKoopa shellKoopa none'],
// … toy.alien 줄(1331)을 쉼표로 잇고 그 아래 마지막 줄:
 ['fantasy.wizard','fantasy','🧙','마법사','hatWizard robeWizard skirtWizard shoesWizard none staffWizard']
```
- 슬롯 순서는 `head top bottom shoes back hand` 그대로(6토막). 카테고리별 프리셋 수: basic 2 · marvel 4 · dc 3 · mario **4** · pokemon 4 · gundam 3 · toystory 4 · fantasy **1** = **25**.
- 두 프리셋 모두 non-none 5부위 → **풀세트 = 4부위 이상(match 5면 완전 세트), 미니 = 3부위**. `basic.*` 2종·기존 23 프리셋 정의·순서 불변.
- `SKILL_OF`(K7): `'toy.alien':'tele','mario.koopa':'breath','fantasy.wizard':'wall'` → 23개.
- 이름 규칙(CLAUDE.md): 표시 이름은 원작명이 아닌 일반 묘사 — `'불 뿜는 거북 대왕'`·`'마법사'`가 정본이다.

### 1-3. 스킬 `breath` — 불꽃 브레스 (정본)

`SKILLS`에 추가(K8, `wall` 앞):
```js
 breath:skDef({preset:'mario.koopa',cat:'mario',icon:'🔥',name:'불꽃 브레스',kind:'stop',mug:'hold',hunt:'control',
   full:{cd:9,range:3,stun:2},mini:{cd:13.5,range:2,stun:1.5},mugV:{full:2,mini:1.2},
   sfx:'skBreath',desc:'입에서 불을 뿜어 앞쪽 경찰·도둑을 2초 동안 새까맣게 태워 멈춰요!'}),
```
`skNormal`의 `switch(id)`에 추가(예: `case 'flame':…` 앞이나 뒤):
```js
    case 'breath':{const t=copsInCone(V.range);for(const c of t){skHold(c,V.stun,'breath');c.soot=Math.max(c.soot||0,V.stun);burst(c.x,c.y,['🔥','💨'],4,1.2);}
      skFx({type:'flame',range:V.range,life:.45});burst(p.fx+v[0],p.fy+v[1],['🔥','💨'],8,2);flashScr('rgba(255,140,60,.22)',.2);if(t.length)toast(`🔥 ${t.length}명이 새까맣게 탔어요!`);break;}
```
**동작 정본**
- **맞는 범위**: 기존 `copsInCone(V.range)` 그대로 — 마지막 이동 방향(`skDirV()`)으로 앞 `0~range`(+0.5)칸 × 옆 ±1칸, 잡힌 도둑(`caught`) 제외. 풀 `range 3` / 미니 `2`. **유클리드·시야 무시**(기존 불꽃·물대포·사빠와 같은 판정 — 벽 너머 규칙을 새로 만들지 않는다). **밀침 없음**(`skPush` 금지).
- **맞은 대상**: `skHold(c, V.stun, 'breath')` + `c.soot = Math.max(c.soot||0, V.stun)`.
  - 일반(플레이·미로·좀비): `c.stun = max(stun, 2.0)`(미니 1.5) · `c.stunK='breath'` → `updCop`/`updMazeCop`/`updZombieCop`의 `if(c.stun>0){stunTick;return;}` 로 **이동·시야·사격·물침·감염원 0**.
  - 도둑 잡기: `skHold`의 `G.hunt` 갈래 → `c.freeze = max(freeze, 2.0)`(미니 1.5) + 숨은 도둑이면 `hidden=false·hideT=0·hideCd=3`(기존 규칙 그대로) → `updThief`가 2.0초 정지.
  - `c.soot`은 **모든 맞은 대상**에 같은 값(2.0/1.5)으로 설정(좀비 포함).
- **2.0초 뒤 원상복귀**: `c.soot`은 `skTick`(§1-4-4)이 매 프레임 `dt`만큼 줄인다. `c.stun`/`c.freeze`와 같은 `dt`씩 줄어 **동시에 0** → 기절이 풀리면 탄 자국도 사라진다.
- **토스트**: 맞은 수 `t.length`가 1 이상일 때만 `🔥 N명이 새까맣게 탔어요!`. 0명이면 토스트 없음(불꽃 추진·10만볼트와 같음) — 발동은 성공이고 쿨 9를 쓴다.
- **연출**: 기존 `flame` VFX 타입 재사용(`skFx({type:'flame',range:V.range,life:.45})`) + 입·맞은 자리 `burst` 🔥💨 + 주황 `flashScr`. **새 VFX 타입 0.** `drawSkillFX`·`skDrawCommon`은 **수정 0**.
- **무궁화 변환**: `mug:'hold'`(기존 `skMug`의 `hold` 갈래) → `G.sk.lookHold = mugV[tier]`(풀 2 / 미니 1.2) · 토스트 `💫 술래가 멈췄어요!` — 새 코드 0.
- **쿨**: 풀 9 / 미니 13.5(×1.5) · `uses` 증가 · `S.cd=S.cdMax`.
- **SFX**: `D.sfx='skBreath'` → `trySkill`의 기존 `SFX[D.sfx]()`가 울린다.

### 1-4. 스킬 `wall` — 마법 벽 (정본)

`SKILLS`에 추가(`breath` 뒤, `tele` 뒤에 닫힘):
```js
 wall:skDef({preset:'fantasy.wizard',cat:'fantasy',icon:'🧱',name:'마법 벽',kind:'wall',mug:'hide',hunt:'control',
   full:{cd:6,dur:6},mini:{cd:9,dur:3},mugV:{full:2,mini:1.2},
   sfx:'skWall',desc:'앞에 마법 벽을 세워 길을 막아요! 한 번 더 누르면 벽이 무너져요!'})
```
(`kind`에 새 값 `wall` — `kind`로 분기하는 코드는 없다. `hunt:'control'` → `skNormal` 첫 줄 `hunt==='scan'` 분기를 타지 않는다.)

#### 1-4-1. 함수 (새 `function` 선언 — 호이스팅되므로 `opaque`·`copPass`·`canWalk`·`draw`에서 호출해도 안전)

스킬 섹션(예: `skFail` 2851 아래)에 둔다:
```js
/* ── 🧱 TASK 009: 마법 벽 — G.t(맵)는 건드리지 않고 G.sk.wall 오버레이로 충돌·시야·총알을 막는다 ── */
function skWallAt(x,y){const w=G&&G.sk&&G.sk.wall;return !!w&&w.x===x&&w.y===y;}
function skWallSpot(x,y){if(!copPass(x,y))return false;                    /* '.'·'o' (도둑 잡기는 'L'도) — 벽·문·출구·맵 밖은 불가 */
  for(const c of G.cops){if(c.caught)continue;if(Math.abs(c.x-x)<.6&&Math.abs(c.y-y)<.6)return false;if(c.tx===x&&c.ty===y)return false;} /* 서 있거나 들어오는 중인 경찰·도둑·좀비 위 불가 */
  for(const k of G.keys)if(!k.got&&k.x===x&&k.y===y)return false;
  for(const g of G.gems)if(!g.got&&g.x===x&&g.y===y)return false;
  for(const it of G.items)if(!it.got&&it.x===x&&it.y===y)return false;
  for(const st of G.st)if(!st.done&&st.x===x&&st.y===y)return false;
  if(G.banana&&G.banana.x===x&&G.banana.y===y)return false;if(G.donut&&G.donut.x===x&&G.donut.y===y)return false;
  return true;}
function skWall(V){const s=G.sk,p=G.p,v=skDirV(),wx=p.tx+v[0],wy=p.ty+v[1];
  if(!skWallSpot(wx,wy))return skFail('여기에는 벽을 세울 수 없어요!');
  s.wall={x:wx,y:wy,t:V.dur,max:V.dur};
  for(const c of G.cops){const k=c.path.findIndex(q=>q[0]===wx&&q[1]===wy);if(k>=0)c.path=c.path.slice(0,k);} /* 이미 그 칸을 지나는 경로는 그 앞에서 자른다 */
  burst(wx,wy,['✨','🧱','⭐'],8,1.8);flashScr('rgba(150,120,255,.18)',.2);SFX.skWall();toast('🧱 마법 벽! 길을 막았어요!');return true;}
function skWallCollapse(manual){const s=G.sk,w=s&&s.wall;if(!w)return false;const wx=w.x,wy=w.y;s.wall=null;
  burst(wx,wy,['💥','✨','🧱','💨'],10,2.2);skFx({type:'ring',x0:wx,y0:wy,dx:0,dy:0,r0:.2,r1:1.2,col:'150,120,255',life:.35});flashScr('rgba(150,120,255,.2)',.18);shakeCam(.12,3);SFX.skCrash();
  toast(manual?'💥 마법 벽이 무너졌어요!':'⌛ 마법 벽이 사라졌어요!');return true;}
```
`skNormal`의 `switch(id)`에: `case 'wall':return skWall(V);`

#### 1-4-2. 충돌·시야·총알 (기존 함수 맨 앞 한 줄씩)

| 함수 | 5e392ab | TASK 009 |
|---|---|---|
| `opaque(x,y)` 1498 | `function opaque(x,y){const c=tileAt(x,y);…` | 맨 앞에 `if(skWallAt(x,y))return true;` → **경찰 시야(`los`·`losFair`·시야 부채꼴 2568)와 총알(1851)이 벽에서 멈춘다** |
| `copPass(x,y)` 1499 | `function copPass(x,y){const c=tileAt(x,y);…` | 맨 앞에 `if(skWallAt(x,y))return false;` → 경찰·도둑 길찾기(`pathTo`·`bfs`·`mazeTarget`·`updThief`의 `G.pd`·`copResume`)와 좀비(`zPass=copPass‖L` 1744)가 벽을 못 지난다 |
| `canWalk(x,y)` 1500 | 첫 줄 `if(G.mug&&G.mug.gim&&mugBlock(x,y))return false;` | 그 아래, **`G.sk.fly` 비행 줄보다 먼저** `if(skWallAt(x,y))return false;` → 플레이어도 못 지나가고 **비행·활공으로도 못 넘는다** |

- `skWallSpot`이 `copPass`를 부르는 시점엔 아직 `s.wall`이 없으므로 자기 자신에 막히지 않는다(순서 지킬 것: 검사 → `s.wall=` 대입).
- `G.t` 불변: 미니맵·`snapshot`·맵 규칙(`check-maps`)·되돌리기 문제 0.
- `skScan`·`copsInRadius`·`copsInCone`·`whistle`은 원래 벽을 무시한다 — 그대로 둔다.

#### 1-4-3. trySkill 토글 (2901~2905 교체안 — 정본)

```js
function trySkill(){if(!G||G.state!=='play'||!G.skill)return false;const S=G.skill,D=SKILLS[S.id],V=D[S.tier];
  if(S.id==='wall'&&G.sk&&G.sk.wall){if(!skWallCollapse(true))return false;S.cd=S.cdMax;G.sk.lastUse={id:S.id,t:G.time};paintSkillBtn();return true;} /* 🧱 TASK 009: 벽 무너뜨리기(토글) — 쿨 검사보다 먼저 */
  if(S.cd>0){toast(`⏱ ${Math.ceil(S.cd)}초 뒤에 다시 쓸 수 있어요`);SFX.tick();return false;}
  const ok=G.L.mug?skMug(S.id,D,V,S.tier):skNormal(S.id,D,V);
  if(!ok){paintSkillBtn();return false;}
  if(S.id==='wall'&&!G.L.mug){S.uses++;G.sk.lastUse={id:S.id,t:G.time};paintSkillBtn();return true;} /* 벽 세우기: 쿨은 무너뜨릴 때 시작 */
  S.cd=S.cdMax;S.uses++;G.sk.lastUse={id:S.id,t:G.time};if(SFX[D.sfx])SFX[D.sfx]();paintSkillBtn();return true;}
```
- **벽 세우기 성공**: `cd` 0 유지(버튼은 `.ready`·💥 무너뜨리기 상태) · `uses++` · `SFX.skWall`은 `skWall` 안에서 · 토스트 `🧱 마법 벽! 길을 막았어요!`.
- **벽 세우기 실패**(`skWallSpot` false): `skFail('여기에는 벽을 세울 수 없어요!')` → `SFX.skLocked` · 쿨 0 · uses 0 · 벽 없음 · 버튼 그대로.
- **무너뜨리기(수동)**: `skWallCollapse(true)` → `S.cd=S.cdMax`(6/9) · `uses` 증가 0 · `SFX.skCrash` · 토스트 `💥 마법 벽이 무너졌어요!`.
- **자동 붕괴**(`skTick`, §1-4-4): `skWallCollapse(false)` → `S.cd=S.cdMax` · 토스트 `⌛ 마법 벽이 사라졌어요!`.
- **무궁화**(`G.L.mug`): `skMug`의 `D.mug='hide'` 갈래(기존 코드) → `G.sk.mugHide=mugV[tier]`(2/1.2) · 토스트 `👻 술래 눈에 안 보여요!` · 벽 없음 · 일반 쿨 경로(`cd=cdMax`·uses++)로 흐른다.

#### 1-4-4. `skTick` 두 줄 (2913 `if(s.fly>0)…` 아래)

```js
  for(const c of G.cops)if(c.soot>0)c.soot=Math.max(0,c.soot-dt); /* 🔥 TASK 009: 탄 자국 타이머(기절과 같은 속도로 줄어 동시에 사라짐) */
  if(s.wall){s.wall.t-=dt;if(s.wall.t<=0){skWallCollapse(false);if(G.skill)G.skill.cd=G.skill.cdMax;}} /* 🧱 TASK 009: 마법 벽 자동 붕괴 → 쿨 시작 */
```

#### 1-4-5. `initSkill`·`resetSkillFx`

- `initSkill` 2762: `G.sk={…,mugSaved:0}` → `G.sk={…,mugSaved:0,wall:null}`. (`soot`는 경찰 객체에 붙는 선택 필드 — `initCops` 수정 0, 항상 `c.soot||0`로 읽는다.)
- `resetSkillFx` 2772: `if(s.wall)s.wall=null;` 한 조각 + `for(const c of G.cops){c.stun=0;c.stunK=null;c.soot=0;}` (쿨은 그대로 — 기존 주석 그대로).

#### 1-4-6. 토글 버튼 표시 — `paintSkillBtn` (2929~2938)

- **키**(2930) 끝에 추가: `+'|'+(S.id==='wall'?(G.sk&&G.sk.wall?'W1':'W0'):'')` — 이게 없으면 벽을 세워도 `key===SKB.key`에 걸려 아이콘이 🧱 그대로 남는다.
- **view**(2933): `const D0=skView(SKILLS[S.id]),D=(S.id==='wall'&&G.sk&&G.sk.wall)?{icon:'💥',name:'벽 무너뜨리기'}:D0,ico=…` — 이하 기존 그대로(`aria-label` = `세트 스킬 [미니] + D.name`).

| 상태 | 아이콘 | aria-label | 클래스 |
|---|---|---|---|
| 벽 없음·준비 | 🧱 | `세트 스킬 마법 벽` (미니 `세트 스킬 (미니) 마법 벽`) | `.on .ready` |
| 벽 활성 | 💥 | `세트 스킬 벽 무너뜨리기` (미니 `세트 스킬 (미니) 벽 무너뜨리기`) | `.on .ready` |
| 붕괴 뒤 쿨 | 🧱 | 위와 같음 | `.on .cooling` + `.sk-cd` 숫자 `6`→… |

- 준비 토스트(`initSkill` 2768)는 `skView(D)` 그대로 → `🧱 마법 벽 준비! 오른쪽 아래 버튼을 눌러 봐!` / `🔥 불꽃 브레스 준비! 오른쪽 아래 버튼을 눌러 봐!`.
- 꾸미기 배지(`updateLookSkillBadge` 2942)·로비 `.skc`·달성 토스트는 기존 코드 그대로 `D.icon`/`D.name`(🧱 마법 벽 · 🔥 불꽃 브레스)을 쓴다 — 수정 0.

#### 1-4-7. 모드별 `wall`·`breath` 정본 표

| 모드 | 플레이어 룩 | breath | wall |
|---|---|---|---|
| ▶ 플레이 18단계 | 도둑 | 부채꼴 3칸(미니 2) 경찰 `stun 2/1.5` + `soot` | 정면 1칸 벽 — 경찰 이동·길찾기·시야·총알 차단, 6/3초 뒤 붕괴 → 쿨 6/9 |
| ❓ 물음표 미로 | 도둑 | 경찰 `stun 2/1.5` + `soot` | 같음. 잡히면 `resetSkillFx`가 벽 제거(쿨 유지) |
| 🧟 좀비 피하기 | 도둑 | 좀비·일반 경찰 `stun 2/1.5` + `c.soot`(감염원 제외) | `zPass`가 `copPass`를 쓰므로 좀비 차단 |
| 👮 도둑 잡기 | 경찰 | 부채꼴 도둑 `freeze 2/1.5` + `soot` + 숨은 도둑 끌어냄 | 도둑 이동·길찾기·`G.pd`·alert `los` 차단, 플레이어도 못 지나감 |
| 🌺 무궁화 | 도둑 | `mug:'hold'` → `lookHold 2/1.2` | `mug:'hide'` → `mugHide 2/1.2` (벽 타일 없음) |

### 1-5. 탄 자국(soot) 그리기 — `sootFrames` + `draw()` 한 줄 (정본)

스킬 섹션에 추가:
```js
/* 🔥 TASK 009: 탄 자국(재가 된 듯 까맣게) — 원본 스프라이트 캔버스를 숯검정으로 다시 칠한 사본. 흰 픽셀(눈·이)은 흰색 그대로 남아 또렷하다 */
const SOOT_CACHE=new Map();
function sootFrames(fr){let s=SOOT_CACHE.get(fr);if(s)return s;
  s=fr.map(src=>{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);const im=g.getImageData(0,0,c.width,c.height),d=im.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const r=d[i],gg=d[i+1],b=d[i+2];if(r>235&&gg>235&&b>235)continue;const L=(.3*r+.59*gg+.11*b)/255,k=L<.25?[21,22,28]:L<.5?[35,38,47]:L<.75?[51,55,63]:[71,76,88];d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];}
    g.putImageData(im,0,0);return c;});
  if(SOOT_CACHE.size>200)SOOT_CACHE.clear();SOOT_CACHE.set(fr,s);return s;}
```
- `fr`는 `activeFrames('police'|'thief')`의 2프레임 배열(LOOK_CACHE/SPR 캐시의 **같은 배열 참조**) → Map 키로 안전. **원본 캔버스는 절대 수정하지 않는다**(사본에만 칠한다). `LOOK_CACHE`·`LOOK_STAT`·`lookFrames` 수정 0.
- `draw()` 2579 한 줄 교체(정본):
```js
    else{const fi=mv&&(c.bob|0)%2?1:0;cx.drawImage(cf[fi],sx-cw/2,sy-ch/2,cw,ch);
      if(c.soot>0){cx.drawImage(sootFrames(cf)[fi],sx-cw/2,sy-ch/2,cw,ch);cx.fillStyle='#fff';cx.font=`${TS*.34}px sans-serif`;cx.fillText('💨',sx+cw*.45,sy-ch*.55-((now*2)%1)*TS*.1);}}
```
  (그 아래 2583행이 `cx.font=\`900 ${TS*.5}px sans-serif\``로 다시 설정하므로 뒤쪽 이모지 표시에 영향 없다. `cx.textAlign='center'`는 2550행에서 이미 설정됨.)
- `c.slip>0` 회전 분기(2578)에도 같은 `sootFrames(cf)[0]` 덧칠을 넣어도 좋다(선택). 좀비(`drawZombie` 2574)는 초록 얼굴이라 덧칠 생략(선택: 넣어도 좋다 — `c.soot` 값은 좀비에도 2로 설정된다).
- 도둑 잡기의 `c.freeze>0 → 😵`(2584)·일반 모드의 기절 별(`drawSkillFX` 3006)은 기존 그대로 — **`drawSkillFX` 수정 0**.
- 결과: 맞은 경찰/도둑은 **숯검정 실루엣 + 흰 눈 + 머리 위 💨** — 무섭지 않은 웃긴 탄 자국.

### 1-6. 마법 벽 그리기 — `magWallSprite` + `drawMagWall` (정본)

- 타일 루프 2548(`else if(c==='L')cx.drawImage(TILE.bush,sx,sy,TS,TS);}`)를
  `else if(c==='L')cx.drawImage(TILE.bush,sx,sy,TS,TS);\n    if(skWallAt(x,y))drawMagWall(sx,sy,now);}`
  로 바꾼다(= 타일 루프에서 마법 벽 타일을 바닥·소품 위에 덧그린다).
- 스킬 섹션에 추가:
```js
/* 🧱 TASK 009: 마법 벽 타일(32×32, `mk`로 1회 생성) + 남은 시간 막대 — 1.5초 이하면 깜빡 */
let MAGWALL=null;
function magWallSprite(){if(MAGWALL)return MAGWALL;MAGWALL=mk(32,32,g=>{const P=painter(g);/* 보라·하늘 유리 벽돌 2×2 + 금색 별 + 흰 하이라이트 + 남보라 외곽선 */}
  return MAGWALL;}
function drawMagWall(sx,sy,now){const w=G.sk.wall;cx.save();if(w.t<=1.5&&(now*12|0)%2)cx.globalAlpha=.55;cx.drawImage(magWallSprite(),sx,sy,TS,TS);cx.restore();
  const r=Math.max(0,Math.min(1,w.t/w.max)),gw=TS*.8,gh=Math.max(4,Math.round(TS*.1)),gx=sx+(TS-gw)/2,gy=sy+TS-gh-2;
  cx.fillStyle='#000';cx.fillRect(gx-1,gy-1,gw+2,gh+2);cx.fillStyle='#2a2348';cx.fillRect(gx,gy,gw,gh);cx.fillStyle='#b79cff';cx.fillRect(gx,gy,gw*r,gh);
  cx.font=`${TS*.3}px sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('✨',sx+TS*.76,sy+TS*.28+Math.sin(now*5)*2);}
```
- 그림 요점(정본): 하늘빛 보라(#b79cff) 유리 벽돌 2×2, 흰 하이라이트, 가운데 금색 ✨ 별, 남보라(#2a2348) 외곽선 — 테마(어두운 밤·하수도)에서도 또렷하게. `MAGWALL`은 한 번만 만들어 재사용(매 프레임 생성 0).
- 미니맵·`drawMini`는 수정하지 않는다.

### 1-7. 효과음 3개 (K9 `skLocked` 앞, 기존 `_sb` beep 합성만 — 새 오디오 파일 0)

```js
 skBreath:_sb([180,.14,'sawtooth',.09],[130,.16,'sawtooth',.08,.1],[320,.1,'triangle',.06,.2],[90,.2,'sine',.1,.22]),
 skWall:_sb([523,.07,'triangle',.08],[659,.07,'triangle',.08,.06],[784,.1,'triangle',.09,.12],[1047,.12,'triangle',.09,.2]),
 skCrash:_sb([420,.06,'square',.08],[300,.07,'square',.07,.05],[180,.1,'square',.06,.1],[90,.16,'sine',.12,.14]),
```
- 주석 2712 `/* 효과음 24개 … */` → `27개`로. `SFX.sk*` 기존 24개는 한 글자도 그대로 → **27개**.
- 쓰임: `breath.sfx='skBreath'` · `wall.sfx='skWall'`(세우기 성공 — `skWall` 안에서 호출) · `skCrash`(붕괴 — `skWallCollapse` 안에서 호출).

### 1-8. `window.__game` (3033) — 기존 이름 전부 유지 + 새 이름 추가

`…,skWall,skWallCollapse,skWallAt,skWallSpot,sootFrames,SOOT_CACHE,drawMagWall` (기존 이름 제거 0 — 새 이름 목록은 REPORT에).

### 1-9. 건드리면 안 되는 것 (회귀 0)

- **기존 23 프리셋 정의·순서·값** · **기존 112 파츠 정의** · `LOOK_LEGACY` · `PARTS_X` · `LOOK_CACHE`/`LOOK_STAT` · `lookFrames`(24×28) · `T32`(32×32) · `finishSprite` · `normLook` · `partThumb` · `renderLook`(카테고리·프리셋 반복문이 새 항목을 자동 표시) · `randomLook`(새 파츠 자동 포함).
- **기존 21 스킬의 `SKILLS` 값 전부**(icon·name·kind·mug·hunt·mugV·full·mini·sfx·desc·huntIcon·huntName·huntDesc) · `SKILL_OF` 기존 21 매핑 · `SFX.sk*` 기존 24개 · `skDef`·`skScan`·`skHold`·`skPush`·`skDash`·`skJump`·`skTele`·`skHuntTele`·`skLand`·`skFlyCell`·`skMug`·`skFail`·`skillPress`·`copsInCone`·`copsInRadius`·`resolveSet`·`setInfo`·`updateLookSkillBadge`·`skView`·`drawSkillFX`·`drawSkillFXMug`·`skDrawCommon`.
- `/*LEVELS*/~/*END*/` 18단계 · `MAZES`·`genMaze`·`MUG*`·`ZOMBIE`·`ZSPAWN`·`zombieSpawn`·`zPass`·`whistle`·`updThief`·`updCop`·`updMazeCop`·`updZombieCop`·`stunTick`·`copMove`·`copResume`·`stepPlayer`·`updHUD`/`updateHUD`·`update`·`bfs`·`pathTo`·`los`·`losFair`·`hit`·`die`·`initCops`·`snapshot`·`doSave`·`loadSave`·`writeSave`.
- `PAD`·`DPAD`·`JOY_SENS`·`#dpad`·`#stick`·`setPadMode`·`getJoySens`·`setJoySens` — D-pad 무손상. `SAVE` 12필드·`ext` 구조 — 새 저장 필드 0. `#helpSkill`(1987) 원문 불변. `manifest.webmanifest`·아이콘·`lobby-hero.jpg` 불변. `tests/verify-task001~008.js`·`check-maps.js` 수정 금지. `memory/` 수정 금지. 새 이미지·CDN·외부 폰트 0.

---

## 2. 버전 승격 — `v2-12` / `police-thief-v2-12`

| 곳 | 지금 (`5e392ab`) | TASK 009 |
|---|---|---|
| `index.html` 1051 | `const APP_VER='v2-11',OUTLINE='#1d2a44',SKIN='#ffcf9e',EYE='#1d2a44';` | `const APP_VER='v2-12',…` (나머지 상수 그대로) |
| `index.html` 435 `#verBadgeGame` | `aria-label="버전 v2-11">v2-11</span>` | `aria-label="버전 v2-12">v2-12</span>` |
| `index.html` 451 `#verBadge` | 같음 | 같음 (`v2-12`) |
| `sw.js` 10 | `const CACHE_NAME = 'police-thief-v2-11'; /* index.html APP_VER 'v2-11'와 맞춘다 */` | `const CACHE_NAME = 'police-thief-v2-12'; /* index.html APP_VER 'v2-12'와 맞춘다 */` — **바뀐 줄은 이 한 줄뿐**, `PRECACHE` 7항목·`cache.addAll` 미사용·로직 불변 |

---

## 3. 구현 범위 · 파일

- `index.html` — ① 카테고리 3줄(K1·K2) ② 파츠 10개 + 슬롯 주석 6개 ③ 프리셋 2개 + 주석 `25종` ④ `SKILL_OF` 2개 ⑤ `SKILLS.breath`·`SKILLS.wall` ⑥ SFX 3개 + 주석 `27개` ⑦ `opaque`·`copPass`·`canWalk` 한 줄씩 ⑧ 새 함수 `skWallAt`·`skWallSpot`·`skWall`·`skWallCollapse`·`sootFrames`·`magWallSprite`·`drawMagWall`·`SOOT_CACHE` ⑨ `skNormal` case 2개 ⑩ `trySkill` 토글 ⑪ `skTick` 두 줄 ⑫ `initSkill` `wall:null` ⑬ `resetSkillFx` wall·soot 정리 ⑭ `paintSkillBtn` key·view ⑮ `draw()` 타일 루프 벽 1줄·경찰 루프 soot 덧칠 ⑯ `window.__game` 새 이름 ⑰ 버전 3곳.
- `sw.js` — `CACHE_NAME` 한 줄.
- `tests/verify-task009.js` — 새로 만든다(§4). `verify-task001~008.js`·`check-maps.js` 수정 금지.
- `REPORT.md`·`PROPOSALS.md`·`CLAUDE.md` 갱신 — CLAUDE.md에 새 캐릭터 2종(`mario.koopa`=breath, `fantasy.wizard`=wall)·카테고리 8(`fantasy` 판타지 🧙)·파츠 122(27/26/22/19/14/14)·프리셋 25·스킬 23·SFX 27·`kind:'wall'`·soot(`c.soot`·`sootFrames`·`SOOT_CACHE`)·`skWallAt`/`G.sk.wall` 오버레이(충돌·시야·총알)·trySkill 토글 규칙·캐시 `police-thief-v2-12`·`APP_VER='v2-12'`를 적는다. PROPOSALS.md엔 이번에 하지 않은 것(§6-4)을 적는다.
- 새 저장 필드 0 · 새 이미지 0 · 새 오디오 파일 0 · 외부 요청 0.

---

## 4. 검증 — `tests/verify-task009.js` (Playwright, 폰 390×844 · 태블릿 1024×768)

> `verify-task008.js`와 같은 틀(`ok(name,cond,info)`·`OUT` 스크린샷 폴더·로컬 `/Police-Thief-Escape/` 서버·`_base/` 비교본·SW 컨텍스트·`__arena`/`__cop`/`__step`/`__place`/`__hunt`/`__thief` 도우미 재사용). 상수: `CACHE='police-thief-v2-12'`, `OLD_CACHE='police-thief-v2-11'`, `BASE_COMMIT='5e392ab'`(TASK 008 머지 — 정적 비교·동작 비교 기준), `PORT`는 008과 겹치지 않게(예: 8775). 실행: `node tests/verify-task009.js <스크린샷 폴더(저장소 밖)>`.

### A. 기준선 · 정적 회귀 (base `5e392ab`)
- [ ] 인라인 스크립트 3개 구문 오류 0 · `pageerror` 0 · `console.error` 0 · 외부 요청 0 · 새 이미지 파일 0.
- [ ] `/*LEVELS*/~/*END*/` 18단계 = `5e392ab` 한 글자 동일 · `node tests/check-maps.js` → `ALL MAPS OK (18)`.
- [ ] **보호 원문 = `5e392ab` 동일**(바뀌면 안 되는 블록): `SKIN_DEFS`·`ITEMS`·`TASKS`·`STICKERS`·`MAZES`·`MUG*`·`ZOMBIE`·`KEYMAP`·`PAD`·`DPAD`·`JOY_SENS`·`whistle`·`actPress`·`pickStep`·`setDir`·`bfs`·`pathTo`·`snapshot`·`doSave`·`zombieSpawn`·`lookFrames`·`activeFrames`·`normLook`·`zombieInfect`·`mugBlock`·`mugSpeedMul`·`hidden`·`stepPlayer`·`startHunt`·`updThief`·`huntWin`·`loadSave`·`writeSave`·`skDef`·`skScan`·`skHold`·`skPush`·`skDash`·`skJump`·`skTele`·`skHuntTele`·`skLand`·`skFlyCell`·`skMug`·`skFail`·`skillPress`·`copsInCone`·`copsInRadius`·`drawSkillFX`·`drawSkillFXMug`·`skDrawCommon`·`resolveSet`·`setInfo`·`updateLookSkillBadge`·`skView`·`mugTick`·`mugCatch`·`whistle`.
- [ ] **바뀐 블록은 허용 지점뿐**(줄 diff 허용 목록): `LOOK_CATS`·`LOOK_CAT_LABEL`·`LOOK_CAT_ICON`·파츠 10줄·슬롯 주석 6줄·프리셋 주석+2줄·`SKILL_OF`·`SKILLS`(breath·wall)·SFX 3줄+주석·`opaque`·`copPass`·`canWalk`·`initSkill`(`wall:null`)·`resetSkillFx`·`skNormal` case 2·`trySkill`·`skTick` 두 줄·`paintSkillBtn` key·view·`draw` 2곳·새 함수·`window.__game`·`APP_VER`·배지 2줄.
- [ ] 기존 112 파츠 정의(`defP`/`defHand` 기존 줄 전부) = `5e392ab` 원문 그대로(수정 0) · 기존 23 프리셋 줄 = `5e392ab` 원문 그대로(순서·값) · `LOOK_LEGACY` 동일.
- [ ] 파츠 수: `PARTS` head 27 · top 26 · bottom 22 · shoes 19 · back 14(+none) · hand 14(+none) = **122**; 새 파츠 10개의 id·cat·name = §1-1 표 그대로.
- [ ] `LOOK_CATS` 8(끝 `fantasy`) · `LOOK_CAT_LABEL.fantasy==='판타지'` · `LOOK_CAT_ICON.fantasy==='🧙'`.
- [ ] `LOOK_PRESETS` 25: 카테고리별 2/4/3/4/4/3/4/1 · `mario.koopa` = `{cat:'mario',icon:'🐢',name:'불 뿜는 거북 대왕',parts:{head:'headKoopa',top:'bodyKoopa',bottom:'legsKoopa',shoes:'shoesKoopa',back:'shellKoopa',hand:'none'}}` · `fantasy.wizard` = `{cat:'fantasy',icon:'🧙',name:'마법사',parts:{head:'hatWizard',top:'robeWizard',bottom:'skirtWizard',shoes:'shoesWizard',back:'none',hand:'staffWizard'}}`.
- [ ] `SKILL_OF` 23: 기존 21 매핑 동일 + `mario.koopa:'breath'`·`fantasy.wizard:'wall'`.
- [ ] `SKILLS` 기존 21종 JSON = `5e392ab` 동일(전 필드) · `SKILLS.breath` 정본(§1-3: icon 🔥·name 불꽃 브레스·kind stop·mug hold·hunt control·full `{cd:9,range:3,stun:2}`·mini `{cd:13.5,range:2,stun:1.5}`·mugV `{full:2,mini:1.2}`·sfx skBreath·desc·preset mario.koopa·cat mario) · `SKILLS.wall` 정본(§1-4: icon 🧱·name 마법 벽·kind wall·mug hide·hunt control·full `{cd:6,dur:6}`·mini `{cd:9,dur:3}`·mugV `{full:2,mini:1.2}`·sfx skWall·desc·preset fantasy.wizard·cat fantasy) · 새 두 스킬에 `huntIcon/huntName/huntDesc` 없음 · 23종 모두 verify-task007 A2 필드(icon·name·desc·sfx·kind·mug·hunt·full·mini) truthy.
- [ ] `SFX.sk*` **27** = 기존 24개 원문 그대로 + `skBreath`·`skWall`·`skCrash`가 `_sb(` 합성(새 오디오 파일 0).
- [ ] `sw.js`: `CACHE_NAME = 'police-thief-v2-12'`·바뀐 줄 1줄·`PRECACHE` 7·`cache.addAll` 미사용·나머지 원문 동일 · `APP_VER==='v2-12'` · `>v2-12</span>` 2곳 · `aria-label="버전 v2-12"` 2곳 · `v2-11` 잔재 0.
- [ ] `tests/verify-task001~008.js`·`check-maps.js` 수정 없음 · `manifest.webmanifest`·아이콘·`lobby-hero.jpg` 변경 0 · `memory/` 변경 0 · `#helpSkill` 원문 불변.
- [ ] `window.__game` 기존 이름 전부 유지(제거 0) + `skWall,skWallCollapse,skWallAt,skWallSpot,sootFrames,SOOT_CACHE,drawMagWall` 존재(새 이름 REPORT 기재).

### B. 새 캐릭터 세트·꾸미기 UI (프리셋·세트 판정)
- [ ] `setLookPreset('thief','mario.koopa')` → `setInfo('thief')` = `{skill:'breath', tier:'full', preset:'mario.koopa', match:5, req:5, complete:true}`; 3부위만 맞춘 미니 룩 → `{tier:'mini', skill:'breath'}` · `fantasy.wizard`도 같음(`wall`). `setInfo('police', …)`도 동일.
- [ ] 기존 23 프리셋 전부: 풀세트 `setInfo` 결과 `{tier,skill,match,req,complete}` = `5e392ab` 비교본과 동일(4부위 강제 풀·미니 강제 mini 포함) · `basic.*` 스킬 null · `look=null` legacy.
- [ ] 꾸미기 모달(폰·태블릿): 카테고리 칩 8개 · `.lookcat[data-cat="fantasy"]` 클릭 → `#lookPresets .lookpre[data-preset="fantasy.wizard"]` 1개(카드 그림·`🧙 마법사`) · `mario` 탭 카드 4개(`mario.koopa` 포함·`🐢 불 뿜는 거북 대왕`) · 프리셋 클릭 → `#lookSkillBadge`에 `🔥 불꽃 브레스`/`🧱 마법 벽` · 달성 토스트 `🎉 풀세트 완성! 불꽃 브레스 열림!`/`🎉 풀세트 완성! 마법 벽 열림!` · 로비 `.skc` 칩 🔥 / 🧱.
- [ ] 판타지 파츠 그리드: 슬롯별 `hatWizard`·`robeWizard`·`skirtWizard`·`shoesWizard`·`staffWizard` 카드 표시·클릭 → `setLookPart` true·`getLook` 반영·`partThumb` 오류 0 · 마리오 그리드에 `headKoopa`·`bodyKoopa`·`legsKoopa`·`shoesKoopa`·`shellKoopa` 카드.
- [ ] `randomLook` 20회 모두 유효·새 파츠 포함 가능·오류 0 · `normLook`이 새 파츠 룩을 그대로 통과.

### C. 🔥 불꽃 브레스 `breath` (핵심 1)
공통 셋업: `__arena('mario.koopa',{cops:4})`(테스트 마당 `__AR` 15×9, 빈 바닥, 경찰 4명 — 더 필요하면 같은 경찰 객체를 복제해 `G.cops`에 밀어 넣는다) → 경찰 배치 `__cop(i,x,y,ang)` → `__place(cx,cy,'r')` → `g.trySkill()` 또는 `#skill` 실탭.
- [ ] **표시**: `G.skill={id:'breath',tier:'full',cdMax:9}` · `#skill.on` 보임 · `.sk-ico` 🔥 · aria `세트 스킬 불꽃 브레스` · 2.5초 뒤 토스트 `🔥 불꽃 브레스 준비! 오른쪽 아래 버튼을 눌러 봐!` (기존 `delay` 규칙 그대로).
- [ ] **부채꼴 판정(정본)**: 플레이어 (5,4) facing `'r'` → 1차 발동: 경찰 4명 `(6,4)` 앞1 ✔ · `(8,4)` 앞3 ✔ · `(8,5)` 앞3·옆1 ✔ · `(8,6)` 옆2 ✘ → 맞은 3명 `stun===2`·`stunK==='breath'`·`soot===2` · 안 맞은 1명 `stun===0`·`soot` 없음(0/undefined) · 토스트 `🔥 3명이 새까맣게 탔어요!` · `G.skill.cd===9`·`uses===1` · `G.sk.fx`에 `{type:'flame', range:3}` · 경찰 위치 변화 0(밀침 없음 — 발동 순간 위치 그대로). 2차(`G.skill.cd=0`으로 만든 뒤): `(4,4)` 뒤 ✘ · `(9,4)` 앞4(range 3+0.5 초과) ✘ · `(10,4)` 앞5 ✘ → 0명·토스트 변화 0·쿨 9 소모.
- [ ] **2.0초 정지 → 원상복귀**: 발동 직후 1.9초 스텝(1/60) 동안 맞은 경찰 좌표 불변·`sees===false`·`G.bullets.length===0`·`c.stun>0`·`c.soot>0`; 이어서 0.2초 스텝 → `c.stun===0`·`c.stunK===null`·`c.soot===0` → 그 뒤 1초 안에 위치가 바뀜(순찰·추격 재개). (기절 중 `stunK` 표시 별은 기존 `drawSkillFX` 그대로.)
- [ ] **탄 자국 그림**: 발동 0.3초 시점에 `G.state='paused'`로 그려 스크린샷 — 맞은 경찰이 까맣고 흰 눈이 보임(육안 확인) · `sootFrames(activeFrames('police')).length===2`·캔버스 크기 원본과 같음 · 두 번째 호출에서 `SOOT_CACHE.size` 증가 0 · 원본 `activeFrames('police')[0]` 캔버스 픽셀(대표 5점) = 호출 전과 동일 · `LOOK_CACHE.builds` 스킬 전후 증가 0 · `c.soot>0`일 때만 덧칠(정상 경찰 픽셀 = 원본).
- [ ] **미니 세트**: 3부위 룩 → `tier mini`·`cdMax 13.5`·aria `세트 스킬 (미니) 불꽃 브레스`·`.mini` · 앞 2칸(7,4) ✔·앞 3칸(8,4) ✘ → 맞은 경찰 `stun 1.5`·`soot 1.5` · 1.5초 뒤 0.
- [ ] **쿨타임**: 발동 → `cd 9`·`.cooling`·`.sk-cd` `9` → 재탭 무효(토스트 `⏱ 9초 뒤에 다시 쓸 수 있어요`·cd 불변·uses 1) → 9초 스텝 → `.ready`·재발동 성공·uses 2.
- [ ] **빗나감**: 앞에 아무도 없음 → 발동 성공(`trySkill()===true`)·`cd 9`·uses 1·토스트 변화 0·`soot` 0.
- [ ] **도둑 잡기**: police 룩 `mario.koopa` → `__hunt('mario.koopa',{k:1})` → 플레이어 (cx,cy) facing `'r'` → 도둑 (cx+2,cy)·(cx+3,cy+1) 부채꼴 안, (cx+3,cy+2)·(cx-2,cy) 밖, (cx+1,cy) 숨은 도둑(`hidden=true, hideT=2, L 칸`) → 발동 → 안 3명 `freeze===2`·`soot===2` · 숨은 도둑 `hidden===false`·`hideT===0`·`hideCd===3`·`freeze===2`·`soot===2` · 밖 도둑 `freeze===0`·soot 없음 · 토스트 `🔥 3명이 새까맣게 탔어요!` · 1.9초 동안 위치 불변 → 2.0초 뒤 `freeze===0`·`soot===0`·다시 움직임 · `G.sk.fly===0` · 호루라기 `G.wcd`·`G.boost` 변화 0 · 잡힌 도둑(`caught=true`)은 수·토스트에서 제외 · `#mlist`는 3줄 그대로.
- [ ] **좀비 피하기**: thief 룩 `mario.koopa` → `startZombie(0,{seed})` → 앞 좀비 1·일반 경찰 1을 부채꼴에 배치 → 발동 → 둘 다 `stun===2`·`soot===2` → 1.9초 동안 위치 불변·플레이어 물림 0·`Z.zombieCount` 변동 0(감염원 제외: `zs`가 기절 좀비를 뺌) → 2.0초 뒤 풀림.
- [ ] **무궁화**: thief 룩 `mario.koopa` → `startMugunghwa(false,{pattern:'steady',seed:7})` → `mugGo('chant')` 중 발동 → `G.sk.lookHold===2`·토스트 `💫 술래가 멈췄어요!`·cd 9 · 미니 3부위 → `lookHold 1.2`.
- [ ] **물음표 미로**: `startMaze(0)` → 앞 경찰 `stun 2`·`soot 2` → 1.9초 위치 불변 → 2.0초 뒤 0.

### D. 🧱 마법 벽 `wall` (핵심 2)
공통 셋업: `__arena('fantasy.wizard',{cops:4})` → `__place(5,4,'r')`(앞 = (6,4)).
- [ ] **표시**: `G.skill={id:'wall',tier:'full',cdMax:6}` · `.sk-ico` 🧱 · aria `세트 스킬 마법 벽` · 2.5초 뒤 토스트 `🧱 마법 벽 준비! 오른쪽 아래 버튼을 눌러 봐!`.
- [ ] **세우기**: `trySkill()` → `G.sk.wall` = `{x:6,y:4,t:6,max:6}` · `G.t[4][6]==='.'`(맵 문자 불변) · `canWalk(6,4)===false`·`copPass(6,4)===false`·`opaque(6,4)===true` · `G.skill.cd===0`·`uses===1` · 토스트 `🧱 마법 벽! 길을 막았어요!` · `#skill` `.ready`(쿨 아님) · `.sk-ico` 💥 · aria `세트 스킬 벽 무너뜨리기` · `G.sk.fx` 없음/입자 `G.parts` 증가.
- [ ] **플레이어 충돌**: 위·아래를 `G.t`로 벽(`#`)으로 막아(예: `G.t[3][5]='#';G.t[5][5]='#'`) 코너 슬립이 없게 만든 뒤 `setDir('r',null)` + 1초 스텝 → `p.tx===5`(6으로 못 감)·`p.fx<=5` · 벽 칸으로 들어가는 입력 0. `G.t`를 되돌리면 위·아래가 열려 있어 기존 코너 슬립으로 벽을 돌아갈 수 있다(정상 — 벽은 1칸만 막는다). `setDir(null,null)`.
- [ ] **경찰 이동·길찾기**: 경찰 (7,4) → `pathTo(7,4,5,4,copPass)` 결과에 `[6,4]` 없음(우회 경로) · `los(7.5,4.5,5.5,4.5)===false` · 경찰을 `__cop(i,7,4,Math.PI)`로 플레이어 쪽을 보게 둔 상태에서 `canSee(c)===false`(벽이 시야 차단) · 경찰 (8,4)·(7,4) 배치 후 2초 스텝 → 어느 경찰도 (6,4)에 진입 0. 대조: 벽 붕괴 후 `pathTo(7,4,5,4,copPass)`가 길을 찾고 경찰이 지나감.
- [ ] **경로 절단**: 벽 세우기 직전 경찰 (9,4)에 `c.path=[[8,4],[6,4],[5,4]]` 같은 벽 칸 통과 경로를 심고(`c.state='walk'`) 발동 → 발동 직후 `c.path`에 `[6,4]` 없음(그 앞까지 잘림) · 2초 스텝 후 경찰이 (6,4)에 0.
- [ ] **총알 차단**: 벽이 있어 `canSee===false`라 자동 사격은 안 일어나므로 — 벽 뒤(8,4) 경찰에 `g.shoot(c)`를 직접 호출 → 총알이 진행해 (6,4)에서 `opaque`에 걸려 `G.bullets`에서 사라짐·플레이어 `G.hp`·`G.hurt` 변화 0 · `opaque(6,4)===true`. 대조: 벽 붕괴 뒤 같은 `g.shoot(c)` → 총알이 플레이어까지 도달(`G.hurt>0` 또는 `G.hp<3`).
- [ ] **무너뜨리기(토글)**: 벽 활성 중 `trySkill()`(또는 #skill 실탭) → `G.sk.wall===null` · `canWalk(6,4)===true`·`copPass(6,4)===true`·`opaque(6,4)===false` · `G.skill.cd===6`·`.cooling`·`.sk-cd` `6` · `.sk-ico` 🧱·aria `세트 스킬 마법 벽` · 토스트 `💥 마법 벽이 무너졌어요!` · `uses` 증가 0(1 유지) · `G.sk.fx`에 `{type:'ring', col:'150,120,255'}` · `G.parts` 증가 · `SFX.skCrash` 호출(스텁 가능).
- [ ] **자동 붕괴**: 벽 세우고 5.95초 스텝 → `G.sk.wall` 존재·`t>0`·`canWalk false`; 0.1초 더 → `G.sk.wall===null`·`canWalk true`·토스트 `⌛ 마법 벽이 사라졌어요!`·`G.skill.cd>0`(≈6)·`.cooling`.
- [ ] **쿨타임**: 붕괴 직후 재탭 → 무효(토스트 `⏱ 6초 뒤에 다시 쓸 수 있어요`·벽 생김 0) → 6초 스텝 → `.ready`·재발동 성공 → `G.sk.wall` 새로 생김·`uses===2`.
- [ ] **미니 세트**: 3부위 → `tier mini`·`cdMax 9`·aria `세트 스킬 (미니) 마법 벽` → 세움 → aria `세트 스킬 (미니) 벽 무너뜨리기`·`.mini` · `t===3` · 3.05초 스텝 → 자동 붕괴·`cd` ≈9.
- [ ] **설치 불가 7종**(각각 쿨 0·uses 0·`G.sk.wall` 생김 0·토스트 `여기에는 벽을 세울 수 없어요!`·`trySkill()===false`): ① 맵 밖(플레이어를 맨 오른쪽 가장자리 (w-2,4) facing 'r') ② 앞이 `'#'` ③ 앞이 문 `'A'`(열쇠 없는 상태)·출구 `'E'` ④ 앞 칸에 경찰이 서 있음 ⑤ 앞 칸으로 경찰이 이동 중(`c.x=7.4,c.tx=6`) ⑥ 앞 칸에 안 깬 미션 `G.st`(또는 안 먹은 열쇠) ⑦ 앞 칸에 `G.banana`.
- [ ] **영구 갇힘 0**: 1칸 막다른 길(예: (6,4)만 뚫린 골)에서 플레이어가 골 끝 (6,4) facing 'l'로 (5,4)에 벽을 세워 스스로 문을 막음 → `p.tx` 못 나감 확인 → 자동 붕괴(6초) 뒤 `canWalk(5,4)===true`·이동 가능.
- [ ] **도둑 잡기**: police 룩 `fantasy.wizard` → `__hunt('fantasy.wizard',{k:1,open:false})`(진짜 미로) 또는 `open` 마당 — 플레이어 앞 칸에 벽 → `copPass(wx,wy)===false` · 도둑을 벽 너머에 두고 `pathTo(도둑, 플레이어, copPass)`에 벽 칸 없음 · 도둑 `c.path`를 벽 칸 통과로 심어도 발동 시 절단 · 도둑 2초 스텝 후 벽 칸 진입 0 · 벽이 도둑과 플레이어 사이에 있을 때 `los(도둑, 플레이어)===false`·`alerted`(d≥2.5) false · 붕괴 후 도둑이 다시 지나갈 수 있음.
- [ ] **좀비 피하기**: `startZombie(0,{seed})` → 벽 → `zPass(wx,wy)===false`·2초 스텝 동안 벽 칸에 좀비·일반 경찰 0 · 6초 뒤 재통행.
- [ ] **물음표 미로**: `startMaze(0)` → 벽 → 경찰 우회·벽 칸 진입 0 → `mazeCaught()`(또는 `resetSkillFx()`) → `G.sk.wall===null`·`canWalk(wx,wy)===true`·`G.skill.cd` 유지(쿨 변화 0).
- [ ] **무궁화**: wizard 룩 → `startMugunghwa(false,{pattern:'steady',seed:7})` → 발동 → `G.sk.mugHide===2`·토스트 `👻 술래 눈에 안 보여요!`·`G.sk.wall` 없음·`cd===6`·2.0초 스텝 후 `mugHide===0`; 미니 → `1.2`.
- [ ] **버튼 전환(SKB.key)**: 같은 wizard 룩으로 플레이 🧱 `마법 벽` → 벽 세움 💥 `벽 무너뜨리기` → 무너뜨림 🧱 `마법 벽`(쿨 6 숫자) → 6초 뒤 🧱 `.ready` — 매 전환 직후 DOM 아이콘·aria·클래스가 바뀜 · 준비 상태 120프레임 `SKB.writes` 증가 0.

### E. 기존 21 캐릭터·스킬 무손상 회귀 (base `5e392ab` 나란히)
- [ ] verify-task008의 `HUNT21` 절차를 `_base/`(`5e392ab`)와 현재 양쪽에서 실행 → **기존 21 스킬 × 풀/미니 42건 JSON 완전 동일**(breath·wall 키 제외) · 현재 `SKILL_OF` 23개 → 46키.
- [ ] 일반 모드(테스트 마당) 대표 21종(또는 전 21종) 각 1회 발동 결과(경찰 stun·stunK·위치·플레이어 위치·`G.sk` 요약·`G.sk.fx` 타입·토스트) = `5e392ab`와 동일.
- [ ] `resolveSet`/`setInfo`: 기존 23 프리셋 풀·미니 각각 `{tier, skill, match, req, complete}` = `5e392ab` 동일.
- [ ] 기존 스킬 21종 표시: `#skill` 아이콘·aria·준비 토스트·`#mlist` 4번째 줄(`dc.sky` 도둑 잡기) = `5e392ab` 동일.

### F. 저장 · 데이터
- [ ] 옛 저장(TASK 003·005·006형, `look.police=dc.sky`) → `SAVE` 12필드 diff 0 · `ext.look` 유지 · 새 스킬 사용(벽 세우기·브레스) 후 새로고침 → 저장 문자열 diff 0(벽·soot·쿨·사용 저장 0).
- [ ] `mario.koopa`·`fantasy.wizard` 룩 저장 → 새로고침 뒤 유지·`setInfo` 같은 스킬(full)·저장에 `skill`/`wall`/`soot`/`cdMax` 키 0.
- [ ] `setLookPart('thief','head','hatWizard')===true`·`setLookPart('thief','hand','staffWizard')===true`·잘못된 값 false·`clearLook` → null(legacy) · `exportSave`/`importSave` 왕복 유지.

### G. UI · 겹침 · 멀티터치 (폰 390×844 · 태블릿 1024×768) + 스크린샷
- [ ] 꾸미기 모달: 카테고리 칩 8개가 폰에서 줄바꿈돼도 가로 넘침 0·겹침 0 · 판타지 탭 카드 1개·마리오 탭 4개 카드 보임 · `#lookSkillBadge` 겹침 0.
- [ ] 인게임(breath·wall 풀/미니): `#skill` 풀 68(태블릿 78)px·미니 60(68)px 원형 · `#act` 위 · 다른 HUD 요소와 겹침 0 · 화면 밖 0 · 가로 넘침 0 · 미니 `.sk-tag`·점선 그대로.
- [ ] 벽 타일이 화면에서 타일 정렬·깜빡임(1.5초 이하)·시간 막대가 타일 안에 들어옴(스크린샷 육안).
- [ ] 멀티터치(CDP 두 손가락): `#dR` 누른 채 `#skill` 탭 → wizard 벽 생성 + 이동 동시 / koopa 브레스 발동 + 이동 동시.

### H. 좀비 스폰 120판 · D-pad 무손상 회귀
- [ ] `verify-task008.js` F의 좀비 120판 프로토콜 그대로 → 0~5초 자동 감염 ≤1/120(정상 0/120) · 1.5초 내 `sees` 0 · 정지/무작위 사망 0·하트 감소 0 · 5초 내 물림 0 · 스폰 거리 하한 · 수 `0:5/2 1:6/3 2:8/4` · `ZSPAWN.relax===0`.
- [ ] D-pad: `#dR` 톡 → 정확히 1칸 · 길게 → 연속 후 정지 · 방향키 누른 채 `#act`/`#skill` 동시 → 둘 다 동작 · `PAD`·`DPAD`·`JOY_SENS` 값 = `5e392ab` · `setPadMode('stick')↔'dpad'` · 감도 low/normal/high 데드존 .14/.12/.10·감마 1.5/1/.65·대각 .56/.44/.34.

### I. 버전 · SW · 오프라인 · 기존 검증 · 성능
- [ ] `APP_VER==='v2-12'` · `#verBadge`/`#verBadgeGame` `'v2-12'`(aria `버전 v2-12`)·`pointer-events:none`·5모드 `#skill`과 겹침 0.
- [ ] `sw.js` `CACHE_NAME==='police-thief-v2-12'` · 옛 `police-thief-v2-11` 캐시를 심고 설치 → activate 뒤 v2-12만 · 프리캐시 7항목.
- [ ] 오프라인 S1(온라인 1회 → 오프라인 루트 200 text/html · **오프라인에서 마법사 벽 세우기 1회(`canWalk false`) + 쿠파 브레스 1회(경찰 `stun 2`)**) · S2(`?test=1`) · S3b(캐시 비움 → 오프라인 카드 `🔄 다시 시도`).
- [ ] **`node tests/verify-task008.js <폴더>`** → **의도된 실패만** 남고 나머지 통과. 예상(대략 16건 — 정확한 목록·건수는 REPORT에): ① A 보호 원문 67개(의도적으로 바꾼 `canWalk`·`copPass`·`skNormal`·`skTick`·`trySkill`) ② A `PARTS`·`LOOK_PRESETS` 원문 동일 ③ A index 바뀐 줄 허용 목록 ④ A `sw.js CACHE_NAME v2-11` ⑤ A `APP_VER v2-11` ⑥ A `SFX.sk* 24개` ⑦ A2 `window.__game … ver v2-11` ⑧ A2 `SKILLS 20종·SKILL_OF 21` ⑨ B `다른 20종 도둑 잡기 40건`(42→46키) ⑩·⑪ G `APP_VER v2-11`(폰·태블릿) ⑫·⑬ G `SW`(폰·태블릿) ⑭·⑮ G `SW S1`(폰·태블릿) ⑯ G `SW S2`. 그 밖의 실패(B/C/D/E/F/H 동작 회귀·`fly만 바뀜`·`대표 6종`·전환 회귀 포함)는 **고친다**.
- [ ] `node tests/check-maps.js` → `ALL MAPS OK (18)`.
- [ ] **성능**: 좀비 8+일반 4(브레스 발동 상태·마법 벽 활성 상태)와 도둑 잡기(벽 활성·브레스) `update+draw` 평균 ≤4ms · rAF 중앙값 ≤20ms · `LOOK_CACHE.builds` 증가 0 · `SET_STAT.calc` 증가 0 · `SOOT_CACHE.size` 2초 동안 증가 0(매 프레임 생성 0) · `MAGWALL` 1회 생성 · `SKB.writes`는 상태 키 변화 수 이하.

### 스크린샷 (필수, 저장소 밖 폴더, 커밋 금지, REPORT에 경로)
폰 390×844 · 태블릿 1024×768:
1. **꾸미기 — 마리오 탭**(거북 대왕 카드 포함 4개) / **판타지 탭**(마법사 카드·배지 `🧱 마법 벽 열림!`).
2. **새 캐릭터 외형 클로즈업** — 거북 대왕 풀세트·마법사 풀세트(도둑 룩·경찰 룩) 24×28 도트 육안 확인.
3. **브레스 발동 직후(0.2초)** — 불꽃 부채꼴 + 맞은 경찰 3명 까맣게(흰 눈·💨) / **2.1초 뒤** 원래 색으로 회복.
4. **도둑 잡기에서 브레스** — 도둑들 까맣게(freeze) / 2.1초 뒤.
5. **마법 벽 세운 직후** — 타일 벽 + 시간 막대 + 버튼 💥 `벽 무너뜨리기` / **무너뜨린 직후** — 💥 입자 + 버튼 🧱 + 쿨 6.
6. **벽 앞에서 멈춘 경찰·우회** / **벽 너머 경찰 시야 차단**(부채꼴이 벽에서 끊김).
7. **미니 세트** — 점선 버튼 + 3초 벽 / 1.5초 브레스.
8. **버전 배지 v2-12**(로비·게임) · **오프라인 v2-12 마법 벽·브레스** 각 1장.

### Git · 보고
- 작업 브랜치 `claude/task-<TASK.md 커밋 해시 7자리>`에서만 커밋. **`main` push/merge 금지**(한 실장 검수 후 머지·배포).
- 커밋 메시지 `TASK 009: <한 줄 요약>` — 단계별 여러 커밋 OK(① 파츠·프리셋·카테고리 → ② breath·soot → ③ wall·충돌 → ④ 버전 v2-12 → ⑤ 검증·REPORT).
- `REPORT.md` — `TASK.md 항목 | 결과 | 상태` 대응표(§1-1~§1-9·§2·§3·§4 A~I 빠짐없이) · 검증 표 · 결정과 이유 · 변경 파일·커밋 해시 · 새 `window.__game` 이름 · 스크린샷 경로 · 미확인 · 남은 결정(실기기 갤럭시 탭 확인: 벽 6초가 긴지 짧은지·경찰이 우회하는 재미, 탄 자국이 6세에게 웃긴지 무서운지, 벽 설치 불가 토스트가 잦은지).
- `PROPOSALS.md` 갱신 · `CLAUDE.md` 갱신(§3).

---

## 5. 우선순위 (시간이 부족하면 이 순서 — §4 A·C·D·I는 전부 필수)
1. 파츠 10개·프리셋 2개·카테고리 `fantasy`·`SKILL_OF` — 새 캐릭터 2종이 꾸미기에서 입고 스킬이 열림(§1-1·§1-2).
2. `breath` + `soot`(숯검정·흰 눈·2.0초 정지·해제)(§1-3·§1-5).
3. `wall`(세우기·토글 무너뜨리기·자동 붕괴·쿨·충돌 3곳·버튼 전환)(§1-4·§1-6).
4. 버전 v2-12 · `CACHE_NAME` (§2).
5. `tests/verify-task009.js`(A~I) · 회귀(21종 비교·좀비 120판·D-pad·verify-task008 의도된 실패 목록) · 스크린샷 · REPORT/PROPOSALS/CLAUDE.

## 6. 기본값 (보스 확인 없이 이대로 진행 — 바꿀 점은 REPORT의 '남은 결정')
1. **이름**: 저장소 규칙(원작명 금지)에 따라 표시 이름은 `🐢 불 뿜는 거북 대왕`(보스가 말한 '쿠파'), `🧙 마법사`. 카테고리는 마리오(🍄)와 새 `판타지`(🧙).
2. **불꽃 브레스**: 앞 부채꼴 3칸(미니 2)·**2.0초**(미니 1.5) 기절 + 탄 자국·쿨 9/13.5·밀침 없음·부채꼴 VFX는 기존 `flame` 재사용·무궁화는 술래 멈춤 2/1.2초.
3. **마법 벽**: 정면 1칸·지속 **6초**(미니 3)·붕괴 뒤 쿨 6/9·수동/자동 모두 붕괴 시 쿨 시작·경찰·도둑·좀비 이동·길찾기·시야·총알 차단·플레이어도 못 지나감·비행도 못 넘음·무궁화에서는 '술래 눈에 안 보이기' 2/1.2초.
4. **후속 제안(PROPOSALS)**: 벽을 2칸/가로로 늘리기, 브레스로 날아오는 총알 태워 없애기, 벽 위에 올라서기, 새 캐릭터 전용 달성 스티커, 탄 자국 전용 이모지.
