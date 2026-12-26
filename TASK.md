# TASK.md — TASK 007. 🎁 세트 효과 & 캐릭터 고유 스킬 시스템 (`v2-10` · SW `police-thief-v2-10`)

> **한 실장 발주 (2026-12-27 05:30 KST)** — `TASK 006`(머지 커밋 **`e25985b`** · `police-thief-v2-9` — 도트 세부화 + 7테마 23종 프리셋 + 112종 6부위 파츠 커스터마이저)이 `main`에 **머지·라이브 배포 완료**된 상태에서, 그 실제 코드 앵커(`e25985b`)로 현행화·검수해 이 문서를 `banotame-ai/Police-Thief-Escape` `main`의 `TASK.md`로 올렸다. 직전 발주서(TASK 006)는 `TASK-006-done.md`로 옮겨 원문 보존.
> **발주자**: 한 실장(Pickle) · **검수**: 한 실장 · **대상 저장소**: `banotame-ai/Police-Thief-Escape` (루트 `index.html` 단일 파일 앱, 배포 https://banotame-ai.github.io/Police-Thief-Escape/)
> **이전 발주**: `TASK-006-done.md` (TASK 006 — 도트 세부화 · 23종 프리셋 + 112종 6부위 파츠 커스터마이저 · `SAVE.ext.look` · 버전 배지 `v2-9` · 좀비 스폰 거리, SW v2-9)
> **기준 상태**: `main` = **TASK 006 머지 커밋 `e25985b`**(`police-thief-v2-9`, `APP_VER='v2-9'`, `LOOK_PRESETS` 23 · `PARTS` 112(+none) · `SAVE.ext.look` · `#tLook` 꾸미기 화면 · `#verBadge`/`#verBadgeGame`). 작업 시작 시 `git log --oneline -1` 확인.
> 이 문서의 **줄 번호는 `e25985b`(TASK 006 머지본, `index.html` 2,665행) 실측값**이다(2026-12-27 한 실장 실측). 이후 코드가 바뀌면 줄은 밀린다 → **앵커 문자열·id·함수명으로 찾아라.**
> 이 문서의 수치·id·함수명·문구는 **정본**이다. 더 좋은 아이디어는 `PROPOSALS.md`에만 적는다. `CLAUDE.md` 규칙(특히 §2 Git — `main` push/merge 금지)은 그대로 유효하다.

---

## 왜 — 보스 지시 (2026-12-26 21:08 KST)

> "특정 세트를 맞추면 해당케릭터 기술을 쓸수있게 해줘도 재밋겠다
> 캡틴아메리카는 총알을 방패로 막고
> 스파이더맨은 거미줄을 쏴서 경찰들을 잠시 멈추거나"

**요약**: TASK 006이 만든 6부위 파츠로 **같은 캐릭터 세트를 맞추면** 그 캐릭터의 **고유 스킬 버튼**이 게임 중 열린다(쿨타임 있음). 6세 수호가 신나고 **안 무섭게**(카툰 VFX + 찌릿한 Web Audio 효과음), **기존 게임 규칙·난이도·보상·저장은 100% 그대로**.

**반드시 지킬 네 줄**
1. **세트 판정은 `SAVE.ext.look`의 6부위(head·top·bottom·shoes·back·hand)만으로 계산**한다 — TASK 006의 `LOOK_PRESETS` 23종·`PARTS` 112종을 그대로 읽는다(파츠·프리셋 데이터 수정 0).
2. **고유 스킬 21종** — 23 프리셋 중 기본 2종(`basic.thief`·`basic.police`)을 뺀 캐릭터 세트 21종 전부에 **이름·아이콘·효과·수치·쿨타임·VFX·효과음**을 정한다. 스킬은 **피해 없음**(기절·밀침·은신·속도·이동만), **별·코인·스티커·성공/실패 규칙 불변**.
3. **모든 모드 지원** — ▶ 플레이(감옥 탈출 18단계) · ❓ 물음표 미로 · 👮 도둑 잡기 · 🧟 좀비 피하기 · 🎡 놀이터 🌺 무궁화 꽃이 피었습니다. 무궁화의 **"움직이지 마!" 판정과의 충돌 규칙을 §3에 그대로 구현**한다.
4. **버전 승격** — `APP_VER='v2-10'`(`#verBadge`·`#verBadgeGame` 문구), `sw.js` `CACHE_NAME='police-thief-v2-10'`. 새 저장 필드 0, 새 이미지 파일 0, 외부 요청 0.

---

## 0. 기준 상태와 실측

### 0-1. TASK 006이 만드는 것 — 이 발주가 기대는 계약(그대로 있어야 함)

TASK 006 명세(`TASK.md` B1~B6) 기준. **TASK 007은 이 이름·구조를 바꾸지 않고 읽기만 한다.**

| 계약 | 내용 |
|---|---|
| `PART_SLOTS` | `['head','top','bottom','shoes','back','hand']` — 머리 · 상의 · 하의 · 신발 · 등/날개(몸 뒤) · 손(몸 앞). 각 슬롯 `'none'`(없음) 허용 |
| `PARTS` | `{ head:{id:{name,cat,rows\|draw,pal,...}}, top:{…}, bottom:{…}, shoes:{…}, back:{…}, hand:{…} }` 슬롯별 head 25 · top 24 · bottom 20 · shoes 17 · back 13(+none) · hand 13(+none), 합계 112종(+`none` 2) |
| `LOOK_CATS` | `['basic','marvel','dc','mario','pokemon','gundam','toystory']` · `LOOK_CAT_LABEL` = `기본 / 마블 / DC / 마리오 / 포켓몬 / 건담 / 토이스토리` |
| `LOOK_PRESETS` | 23종 `{ presetId: {cat, name, parts:{head,top,bottom,shoes,back,hand}, ...} }` — §0-2 표 그대로(카테고리별 2/4/3/3/4/3/4) |
| `LookObj` | `{preset:<presetId\|null>, head:<id>, top:<id>, bottom:<id>, shoes:<id>, back:<id>, hand:<id>}` |
| `SAVE.ext.look` | `{thief: null\|LookObj, police: null\|LookObj}` — **`null`이면 기존 상점 스킨(`SAVE.skin[who]`)을 그대로 사용**. `normExt()`가 모르는 preset/part를 안전 정리 |
| 조작·조회 | `getLook(who)`, `setLookPreset(who,presetId)`, `setLookPart(who,slot,partId)`, `randomLook(who)`, `clearLook(who)`(`ext.look[who]=null`), `lookFrames(parts,opts)`, `activeFrames(who)`, `openLook`, `closeLook` |
| 꾸미기 UI | 로비 `#tLook` → 꾸미기 화면: 대상 전환(🦹 내 도둑 / 👮 경찰), **큰 미리보기 `#lookPrev`**, 카테고리 탭 `.lookcat[data-cat]` 7개, 프리셋 줄 `#lookPresets`, 슬롯 버튼 `.lookslot[data-slot]` 6개, 파츠 그리드 `#lookGrid`, `#lookRandom`, `#lookClose` |
| 버전 | `APP_VER` 상수(현재 `'v2-9'`), 로비 `#verBadge`·게임 `#verBadgeGame`(둘 다 `pointer-events:none`), `sw.js` `CACHE_NAME` |
| HUD 앵커(e25985b 실측) | `#hud`(384행) › `#mis`(385) · `#tb`(386) · `#bBright`(392) · `#lvname`(393) · `#coinHud`(394) · `#hp`(395) · `#fx`(396) · `#pad`(397) · **`#right`(398: `#items` 399 + `#act` 400)** · `#mugLook`(402) · `#verBadgeGame`(403) |
| HUD CSS(e25985b 실측 — 아래 줄 번호는 e25985b에서도 그대로) | `#hud.maze #act,#hud.maze #hp,#hud.maze #mtrack{display:none}`(100행) · `#hud.hunt #items{display:none}`(101) · **`#hud.mug #mis,#hud.mug #hp,#hud.mug #right,#hud.mug #fx,#hud.mug #bBright{display:none}`(105)** · `#right{position:absolute;right:12px;bottom:calc(18px + var(--sab));display:flex;flex-direction:column;align-items:flex-end;gap:10px}`(175) · `#items{grid 3×52px, gap 6px}`(176) · `#act{120×86, 아래 박스}`(186) |

> TASK 006 구현이 `getLook(who)`의 반환형을 달리했더라도 **세트 판정의 입력은 `SAVE.ext.look[who]`**(객체 6부위 / `null`)로 고정한다. `null` = 상점 스킨 = 세트 없음.

### 0-2. 23 프리셋 → 세트 요구 부위 수(`req`) 와 스킬 매핑 (TASK 006 B2 표 그대로)

| # | 카테고리 | preset id | 이름 | head · top · bottom · shoes · back · hand | req | 스킬 id |
|---|---|---|---|---|---|---|
| 1 | basic | `basic.thief` | 🦹 클래식 도둑 | hatThief · teeStripe · pantsDark · sneakersWhite · **none** · bundle | 5 | — (없음) |
| 2 | basic | `basic.police` | 👮 클래식 경찰 | hatPolice · uniformPolice · pantsDark · bootsBrown · **none** · whistle | 5 | — (없음) |
| 3 | marvel | `marvel.iron` | 🔴 레드·골드 아머 | helmIron · armorIron · legsIron · bootsIron · packIron · **none** | 5 | `repulsor` |
| 4 | marvel | `marvel.spider` | 🕷️ 레드·블루 거미줄 | maskSpider · suitSpider · legsSpider · bootsRed · webLegs · webShooter | 6 | `web` |
| 5 | marvel | `marvel.star` | 🛡️ 별 방패 솔저 | helmStar · suitStar · legsHero · bootsRed · **none** · shieldStar | 5 | `shield` |
| 6 | marvel | `marvel.giant` | 💚 초록 파워 거인 | headGreen · torsoGreen · shortsGreen · feetGreen · **none** · **none** | 4 | `quake` |
| 7 | dc | `dc.bat` | 🦇 박쥐 망토 히어로 | maskBat · suitBat · legsBat · bootsBat · capeBat · boomerangBat | 6 | `smoke` |
| 8 | dc | `dc.sky` | 💙 하늘 히어로 | hairHero · suitHero · legsHero · bootsRed · capeHero · **none** | 5 | `fly` |
| 9 | dc | `dc.speed` | ⚡ 번개 스피드 러너 | maskFlash · suitFlash · legsFlash · bootsFlash · **none** · rodFlash | 5 | `speed` |
| 10 | mario | `mario.red` | 🔴 빨간 모자 배관공 | capRed · overallsRed · overallsPants · shoesMario · **none** · **none** | 4 | `star` |
| 11 | mario | `mario.green` | 🟢 초록 모자 형제 | capGreen · overallsGreen · overallsPants · shoesMario · **none** · **none** | 4 | `jump` |
| 12 | mario | `mario.princess` | 👑 분홍 왕관 공주 | crownPink · dressPink · dressSkirt · heelsPink · **none** · **none** | 4 | `heart` |
| 13 | pokemon | `poke.pika` | ⚡ 노란 번개쥐 | earsPika · bodyPika · legsPika · feetPika · tailPika · **none** | 5 | `bolt` |
| 14 | pokemon | `poke.dragon` | 🔥 주황 불꽃 날개룡 | headDragon · bodyDragon · legsDragon · feetDragon · tailFlame · **none** | 5 | `flame` |
| 15 | pokemon | `poke.seed` | 🌱 민트 씨앗 | headBulb · bodyBulb · legsBulb · feetBulb · shellBulb · **none** | 5 | `vine` |
| 16 | pokemon | `poke.turtle` | 🐢 파란 꼬마 거북 | headTurtle · bodyTurtle · legsTurtle · feetTurtle · shellTurtle · **none** | 5 | `water` |
| 17 | gundam | `gundam.v` | 🤖 V-핀 건담 | helmVfin · chestGundam · skirtGundam · feetGundam · wingGundam · beamSaber | 6 | `saber` |
| 18 | gundam | `gundam.red` | 🔺 레드 에이스 | helmRedHorn · chestRed · legsRed · feetRed · **none** · beamRifle | 5 | `dash` |
| 19 | gundam | `gundam.wing` | ✨ 골드 윙 건담 | helmWing · chestWing · legsWing · feetGundam · wingGundam · beamRifle | 6 | `glide` |
| 20 | toystory | `toy.cowboy` | 🤠 카우보이 보안관 | hatCowboy · vestCowboy · jeansCowboy · bootsCowboy · **none** · lasso | 5 | `lasso` |
| 21 | toystory | `toy.ranger` | 🚀 스페이스 레인저 | helmSpace · armorSpace · legsSpace · bootsSpace · wingsSpace · blaster | 6 | `jet` |
| 22 | toystory | `toy.cowgirl` | 🐄 카우걸 | hatCowgirl · shirtCowgirl · jeansCowboy · bootsCowboy · **none** · lasso | 5 | `yodel` |
| 23 | toystory | `toy.alien` | 👽 3눈 우주인 | bandAlien · suitAlien · pantsAlien · bootsSpace · **none** · **none** | 4 | `tele` |

- `req` = 그 프리셋에서 **`none`이 아닌 슬롯 수**. req4 = 5종(giant·mario.red·mario.green·princess·alien) · req5 = 13종 · req6 = 5종(spider·bat·gundam.v·gundam.wing·ranger).
- **스킬 21종** = 23 − 기본 2. `SKILL_OF[presetId] = skillId` 매핑은 위 표 그대로.

### 0-3. 여러 프리셋이 나눠 쓰는 파츠(공유 파츠) — 판정에 미치는 영향

| 파츠(슬롯) | 쓰는 프리셋 |
|---|---|
| `pantsDark`(bottom) | basic.thief, basic.police |
| `legsHero`(bottom) | marvel.star, dc.sky |
| `bootsRed`(shoes) | marvel.spider, marvel.star, dc.sky |
| `overallsPants`(bottom) · `shoesMario`(shoes) | mario.red, mario.green |
| `feetGundam`(shoes) · `wingGundam`(back) | gundam.v, gundam.wing |
| `beamRifle`(hand) | gundam.red, gundam.wing |
| `jeansCowboy`(bottom) · `bootsCowboy`(shoes) · `lasso`(hand) | toy.cowboy, toy.cowgirl |
| `bootsSpace`(shoes) | toy.ranger, toy.alien |

- 어느 두 프리셋도 **공유 파츠가 3개를 넘지 않는다**(최대 = cowboy/cowgirl 3개). → "같은 파츠 4개 이상"인 프리셋은 **한 룩에 많아야 1개**가 된다(동점은 3개에서만 생김 → §1-2 동점 규칙).
- 프리셋에 안 쓰이는 파츠(`hairSpike`, `maskBandit`, `hoodie`, `shortsTan`, `sack`, `scarfNinja`, `capeFeather`, `hammer`, `whipVine`, `bubbleWand`)는 **어느 세트와도 매치 0** — 자유 악세사리로만 동작한다.

### 0-4. 스킬이 끼어드는 기존 코드 앵커 지도 (`e25985b` 실측 — 2026-12-27 한 실장 실측, 줄은 참고·**문자열로 찾기**)

| # | 앵커 문자열(원문 그대로) | e25985b 줄 | 무엇 | TASK 007에서 하는 일 |
|---|---|---|---|---|
| A1 | `function extDefaults(){return{v:0,stk:{},` | 795 | `SAVE.ext` 기본값 | 변경 **없음** (새 저장 필드 0) |
| A2 | `function normExt(){if(!isObj(SAVE.ext))` | 797 | `ext` 정리 | 변경 없음 (`look`은 TASK 006 것 그대로) |
| A3 | `const SFX={` | 896 | Web Audio 효과음 | 뒤에 `sk*` 24개 추가(§2-5) — 기존 키 불변 |
| A4 | `function beep(f,d,type,v,when){` | 892 | 효과음 합성기 | 그대로 재사용 |
| A5 | `function startLevel(i,resume,Lx){` | 1477 | G 생성·초기화 | G 생성 직후 **`initSkill()`** 호출 + `G.skill`·`G.sk` 초기화 |
| A6 | `function initCops(){G.cops=[];` | 1511 | 경찰 객체 생성 | 객체에 **`stun:0`** 추가 |
| A7 | `function hidden(){const p=G.p;if(G.safe>0\|\|G.fx.cloak>0)return true;` | 1525 | 은신 판정 | `\|\|skStealth()` 추가(연막) |
| A8 | `function canWalk(x,y){if(G.mug&&G.mug.gim&&mugBlock(x,y))return false;` | 1468 | 통행 판정 | **비행(fly) 중 벽 통과** 한 줄 추가(맵 안쪽 `#`만, §2-4) |
| A9 | `function stepPlayer(dt){const p=G.p;let sp=(G.fx.shoes>0?6.5:3.8)*dt;` | 1556 | 플레이어 이동 | 스킬 속도 배율(`G.sk.speed`) 곱 한 줄 |
| A10 | `function updCop(c,dt){if(G.zombie)return updZombieCop(c,dt);` | 1585 | 일반 경찰 | `if(c.slip>0){slipTick(c,dt);return;}` **바로 뒤에** `stun` 블록 |
| A11 | `function updMazeCop(c,dt){const p=G.p;c.bob+=dt*8;if(c.slip>0){slipTick(c,dt);return;}` | 1623 | 미로 경찰 | slip 블록 뒤에 `stun` 블록(조기 return → `mazeCaught()`도 자동 무시) |
| A12 | `function updThief(c,dt){if(c.caught)return;` | 1636 | 도둑 잡기 도둑 | **변경 없음** — 도둑 제어는 기존 `c.freeze`·`c.hidden` 재사용(호루라기와 같은 상태) |
| A13 | `function updZombieCop(c,dt){const p=G.p;c.bob+=dt*8;` | 1728 | 좀비·일반 경찰 | slip 블록 뒤에 `stun` 블록 + 좀비 물림 조건에 `!skInvuln()&&!skStealth()` + 추격 재계산 cloak 조건에 `skStealth()` |
| A14 | `function zombieInfect(c){if(c.zombie\|\|c.caught)return false;` | 1723 | 감염 | `c.stun=0` 추가 |
| A15 | `function zombieTick(dt){const Z=G.zombie;if(!Z\|\|Z.over)return;Z.t+=dt;` | 1755 | 좀비 틱 | 감염 루프에서 **기절한 좀비(`z.stun>0`)는 감염 안 시킴** |
| A16 | `function update(dt){G.time+=dt;` | 1803 | 메인 업데이트 | 맨 앞에 `skTick(dt)`·쿨타임 감소·HUD 갱신 (무궁화 `return`보다 먼저) |
| A17 | `if(opaque(Math.round(b.x),Math.round(b.y)))gone=true;else if(Math.hypot(b.x-p.fx,b.y-p.fy)<HIT_R){gone=true;hit();}` | 1815 | 총알 명중 | `hit()` 전에 **무적(shield/star)이면 막고 파티클** |
| A18 | `function useItem(k){if(!G\|\|G.state!=='play'&&G.state!=='paused')return false;` | 1857 | 도구 사용 | 변경 없음 |
| A19 | `function actPress(){if(!G\|\|G.state!=='play')return;` | 2098 | 하기/호루라기 | 변경 없음(스킬은 별도 `skillPress()`) |
| A20 | `$('act').addEventListener('pointerdown',e=>{` | 2099 | `#act` 터치 | 같은 방식으로 `#skill` pointerdown 등록 |
| A21 | `addEventListener('keydown',e=>{const k=KEYMAP[e.key];` | 2185 | 키보드 | `e.key==='e'\|\|e.key==='E'` → `skillPress()` 추가(선택) |
| A22 | `function mugBlock(x,y){const m=G.mug;if(!m\|\|!m.gim)return false;` | 2289 | 무궁화 통행 | `if(G.sk&&G.sk.pass>0)return false;` (기믹 무시) |
| A23 | `function mugSpeedMul(){const m=G&&G.mug;if(!m\|\|!m.gim)return 1;` | 2291 | 무궁화 속도 | 진흙 배율 무시(`pass`) + 스킬 속도 배율 곱 |
| A24 | `function mugGimTick(dt){const m=G.mug,p=G.p;if(!m.gim)return;m.gt+=dt;` | 2324 | 기믹 틱 | 낙엽 소리 `if(g==='R'){…}`에서 `pass>0`이면 소리 +0 |
| A25 | `function mugTick(dt){const m=G.mug;if(!m)return;m.t+=dt;const p=G.p;` | 2343 | 무궁화 틱 | chant의 `m.ct+=dt`를 **`G.sk.lookHold>0`일 때 멈춤**(§3-3) · look 판정에 `!skMugStealth()` |
| A26 | `function mugCatch(){const m=G.mug,p=G.p;` | 2359 | 무궁화 걸림 | 기존 `m.shield` 블록 **뒤에** 스킬 방패 블록 추가 |
| A27 | `function draw(now){cx.setTransform(DPR,0,0,DPR,0,0);` | 2491 | 그리기 | 호루라기 펄스 앞에 `drawSkillFX(now)` 호출 |
| A28 | `function drawMug(now){const th=THEME.out,` | 2408 | 무궁화 그리기 | 아래 정보 줄 앞에 `drawSkillFXMug(now)` 호출 |
| A29 | `window.__game={get G(){return G;},` | 2591 | 검증 훅 | §1-6 새 이름 추가(기존 이름 전부 유지) |
| A30 | `const CACHE_NAME = 'police-thief-v2-9';` | 10 (`sw.js`) | SW 캐시 | **`'police-thief-v2-10'`** (TASK 006에서 v2-9) |
| A31 | `#hud.mug #mis,#hud.mug #hp,#hud.mug #right,#hud.mug #fx,#hud.mug #bBright{display:none}` | 105 | 무궁화 HUD | `#right` 숨김을 `#items,#act` 숨김으로 분리(스킬 버튼은 무궁화에서도 보임) |
| A32 | `#right{position:absolute;right:12px;bottom:calc(18px + var(--sab));` | 175 | 오른쪽 버튼 열 | `#right` 첫 자식으로 `#skill` 추가(§5-1) |

### 0-5. 모드 5종 — 플레이어 캐릭터와 대상

| 모드 | 진입 | 플레이어(`who`) | 적·대상 | 스킬 대상 |
|---|---|---|---|---|
| ▶ 플레이(감옥 탈출 18단계) "추격전" | `startLevel(i)` | `thief` | `G.cops` 일반 경찰(+총알 → `hit()`) | 경찰·총알 |
| ❓ 물음표 미로 "추격전" | `startMaze(k)` | `thief` | `G.cops` 미로 경찰(`updMazeCop`, 접촉 `mazeCaught()`) | 경찰 |
| 🧟 좀비 피하기 | `startZombie(k)` | `thief` | 좀비(`c.zombie`) + 일반 경찰, 물림 `zombieBite`, 감염 `zombieInfect` | 좀비·일반 경찰·물림 |
| 👮 도둑 잡기 | `startHunt(k)` (`G.hunt`) | **`police`** | 도둑 `G.cops`(`updThief`, `c.freeze`, `c.hidden`, `c.caught`) | 도둑 |
| 🌺 무궁화(경찰/아빠 술래) | `startMugunghwa(dad)` (`G.L.mug`) | `thief` | 경찰 없음 · 술래 인형의 `look` 판정(`mugCatch`) + 기믹 7종 | 술래(타이머)·기믹·판정 |

- **플레이어 룩 = `who = G.hunt ? 'police' : 'thief'`** 하나로 정한다(`playerWho()`). 도둑 잡기에서는 내가 경찰이므로 **경찰 룩** 세트가 스킬을 결정. 적(NPC 경찰·도둑)은 스킬을 쓰지 않는다.

### 0-6. UI 자리 실측 (TASK 006 후에도 같은 CSS 구조 — 390×844·1024×768 계산)

- `#right` = 오른쪽 아래(오른쪽 12px, 아래 18px+sab) **세로 flex**(gap 10, 오른쪽 정렬). 폰 390: `#items` = 3×52 + 2×6 = **168px 폭**, 2줄(52×2+6=110px) + gap 10 + `#act` 86px = **206px 높이** → 화면 x 210~378, y(아래로부터) 18~224. `#pad`(194×194)는 x 10~204 → **겹침 0**, 사이 6px.
- ⇒ `#skill`을 `#right` **첫 자식(맨 위)**으로 넣으면: 플레이 = `#items` 위(아래로부터 234px~), 미로 = `#act`이 숨겨져 `#items` 위, 도둑 잡기 = `#items`가 숨겨져 `#act`(호루라기) 위, 무궁화 = `#right`에 `#skill`만 남아 오른쪽 아래(아래로부터 18px~). **flex가 쌓아 주므로 다른 HUD와 겹침 0.**
- 무궁화: 아래 예약 영역 `botR=210px`(e25985b `mugLayout` 2379행)에 들어가고, 정보 줄(`걸린 횟수…`, 폰 y≈509)·`#mugLook`(위쪽 중앙, top 122)과 겹치지 않는다. `#verBadgeGame`(TASK 006: 아래 가운데 pill)과도 겹치지 않아야 한다(§7-F 검사).
- 버튼 크기: 폰 **68×68px**(미니 60×60), 태블릿(≥700px) **78×78**(미니 68) — 모두 **≥56px**.

---

## 1. 🎁 세트 판정 엔진

### 1-1. 데이터 모델 (새 저장 필드 0)

- 스킬은 **저장하지 않는다** — `SAVE.ext.look[who]` 6부위에서 매번 파생한다(판정 캐시만 메모리).
- `SAVE.ext.look`·`SAVE` 12필드·기존 `ext` 키 변경 **0**. `normExt()` 변경 0.
- 판정 캐시: `SET_CACHE` — 키 = `who + '|' + [head,top,bottom,shoes,back,hand].join(',')` → 결과 객체. 룩이 바뀔 때만 계산(프레임 계산 0).

### 1-2. 판정 알고리즘 (`resolveSet(look)` / `setInfo(who)`)

```js
const SET_SLOTS=['head','top','bottom','shoes','back','hand'];   // PART_SLOTS와 같은 순서
const SET_SLOT_LABEL={head:'머리',top:'상의',bottom:'하의',shoes:'신발',back:'등/날개',hand:'손'};
const SET_RULE={fullMin:4, miniMin:3};   // 4부위 이상 = 풀세트, 3부위 = 미니 세트

function resolveSet(look){                    // look = SAVE.ext.look[who]
  if(!isObj(look)) return {tier:'none',legacy:true,preset:null,skill:null,match:0,req:0,complete:false,missing:[],needFull:4,needComplete:99};
  let best=null;
  for(const pid of Object.keys(LOOK_PRESETS)){          // LOOK_PRESETS 삽입 순서 = TASK 006 B2 표 순서
    const P=LOOK_PRESETS[pid]; if(!P||!P.parts) continue;
    let req=0,match=0; const missing=[];
    for(const s of SET_SLOTS){
      const want=P.parts[s];
      if(!want||want==='none') continue;               // 프리셋의 'none' 슬롯은 채점하지 않는다(중립)
      req++;
      if(look[s]===want) match++; else missing.push(s);
    }
    const c={preset:pid,cat:P.cat,skill:SKILL_OF[pid]||null,match,req,missing,
             ratio:req?match/req:0, exact:(look.preset===pid)};
    if(!best || c.match>best.match || (c.match===best.match && (c.ratio>best.ratio || (c.ratio===best.ratio && c.exact && !best.exact)))) best=c;
  }
  if(!best) return {tier:'none',legacy:false,preset:null,skill:null,match:0,req:0,complete:false,missing:[],needFull:4,needComplete:99};
  const tier = best.match>=SET_RULE.fullMin ? 'full' : best.match>=SET_RULE.miniMin ? 'mini' : 'none';
  return {tier, legacy:false, preset:best.preset, cat:best.cat, skill:best.skill,
          match:best.match, req:best.req, complete:(best.match===best.req), missing:best.missing,
          needFull:Math.max(0,SET_RULE.fullMin-best.match), needComplete:Math.max(0,best.req-best.match)};
}
function setInfo(who){ who = who || (G&&G.hunt?'police':'thief'); /* 캐시 → resolveSet(SAVE.ext.look[who]) */ }
```

**규칙 요약**
1. **매치는 슬롯별 "값이 같고 `none`이 아닌" 경우만 센다.** 프리셋이 `none`인 슬롯은 채점하지 않으므로 `none` 여럿이 다른 세트를 부풀리지 않는다.
2. **풀세트(tier `full`) = `match ≥ 4`.** 6부위 일치(req6)도, 4~5부위만 같은 캐릭터여도 **고유 스킬 100% 위력 · 짧은 쿨타임**. `complete = (match === req)`면 "✨ 완전 세트" 표시만 추가(성능 차이 없음).
3. **미니 세트(tier `mini`) = `match === 3`.** 같은 스킬 버튼이 열리되 **약화(지속 약 50%·범위 −1칸·쿨타임 ×1.5)**. 별도 패시브 없음(깔끔하게 이 규칙 하나로 통일).
4. **크로스오버(tier `none`, `match ≤ 2`) = 스킬 없음.** 기존 기본 능력(도구·호루라기·대시 없음, 원래 조작·도구 그대로) 유지. UI에 **"세트 완성까지 N부위 남음!"** (`N = needFull = 4 − match`).
5. **동점 처리**: ① `match` 큰 쪽 → ② `match/req` 비율 큰 쪽 → ③ `look.preset === pid`인 쪽(프리셋으로 고른 뒤 일부만 바꾼 경우) → ④ `LOOK_PRESETS` 표 순서(위 §0-2 표의 작은 번호). 공유 파츠(§0-3)로 3부위 동점이 나올 때만 쓰인다.
6. **`basic.thief`·`basic.police`** 는 `tier`는 계산되지만 `skill===null` → **스킬 버튼 없음**, 배지 문구는 "기본 세트 — 고유 스킬이 없어요. 캐릭터 세트 4부위를 맞춰 보세요!".
7. **`SAVE.ext.look[who] === null`(상점 스킨 착용)** → `{tier:'none', legacy:true}` — 스킬 없음. 배지 문구 "🛒 상점 스킨을 입고 있어요 — 🎨 꾸미기에서 캐릭터 세트를 고르면 스킬이 열려요!".
8. **테마(카테고리) 3부위 보너스는 넣지 않는다** — 미니 세트는 "같은 캐릭터 프리셋 3부위"만. (카테고리 혼합 3부위는 크로스오버로 안내. 대안은 `PROPOSALS.md`.)
9. 값이 `undefined`/모르는 part여도 예외 없이 불일치로 센다(`normExt`가 이미 정리하지만 이중 방어).

### 1-3. 판정 예시 표 (그대로 단위 테스트 케이스로 쓴다 — §7-B)

| # | 룩 6부위 (head, top, bottom, shoes, back, hand) | 결과 tier | preset | skill | match/req | complete | needFull | missing |
|---|---|---|---|---|---|---|---|---|
| 1 | helmStar, suitStar, legsHero, bootsRed, none, shieldStar | full | marvel.star | shield | 5/5 | ✓ | 0 | — |
| 2 | maskSpider, suitSpider, legsSpider, bootsRed, webLegs, webShooter | full | marvel.spider | web | 6/6 | ✓ | 0 | — |
| 3 | maskSpider, suitSpider, legsSpider, bootsRed, none, none | full | marvel.spider | web | 4/6 | ✗ | 0 | back, hand |
| 4 | maskSpider, suitSpider, legsSpider, none, none, none | mini | marvel.spider | web | 3/6 | ✗ | 1 | shoes, back, hand |
| 5 | helmStar, suitStar, legsHero, bootsRed, none, none | full | marvel.star | shield | 4/5 | ✗ | 0 | hand |
| 6 | helmStar, suitStar, legsHero, none, none, none | mini | marvel.star | shield | 3/5 | ✗ | 1 | shoes, hand |
| 7 | capRed, overallsRed, overallsPants, shoesMario, none, none | full | mario.red | star | 4/4 | ✓ | 0 | — |
| 8 | capRed, overallsRed, overallsPants, shoesMario, none, shieldStar | full | mario.red | star | 4/4 | ✓ | 0 | — (여분 악세사리는 세트를 깨지 않음) |
| 9 | capGreen, overallsRed, overallsPants, shoesMario, none, none | mini | mario.red(동점→표 순서) | star | 3/4 (green도 3/4) | ✗ | 1 | head |
| 10 | helmIron, overallsRed, overallsPants, tailPika, beamSaber, bootsBat (TASK 006 크로스오버 예시) | none | mario.red | — | 2/4 | ✗ | **2** | head, shoes |
| 11 | hairHero, suitHero, legsHero, bootsRed, none, none | full | dc.sky | fly | 4/5 | ✗ | 0 | back |
| 12 | hairHero, suitHero, legsHero, none, none, none | mini | dc.sky | fly | 3/5 | ✗ | 1 | shoes, back |
| 13 | helmStar, suitHero, legsHero, bootsRed, none, none | mini | marvel.star(동점→표 순서: star 3/5 = sky 3/5) | shield | 3/5 | ✗ | 1 | top, hand |
| 14 | helmVfin, chestGundam, skirtGundam, feetGundam, wingGundam, beamSaber | full | gundam.v | saber | 6/6 | ✓ | 0 | — |
| 15 | helmWing, chestWing, legsWing, feetGundam, wingGundam, none | full | gundam.wing | glide | 5/6 | ✗ | 0 | hand |
| 16 | helmVfin, chestGundam, none, feetGundam, wingGundam, none | full | gundam.v | saber | 4/6 | ✗ | 0 | bottom, hand |
| 17 | hatCowboy, vestCowboy, jeansCowboy, bootsCowboy, none, lasso | full | toy.cowboy | lasso | 5/5 | ✓ | 0 | — (cowgirl은 3/5 미니) |
| 18 | hatCowgirl, shirtCowgirl, jeansCowboy, bootsCowboy, none, lasso | full | toy.cowgirl | yodel | 5/5 | ✓ | 0 | — (cowboy는 3/5) |
| 19 | bandAlien, suitAlien, pantsAlien, bootsSpace, none, none | full | toy.alien | tele | 4/4 | ✓ | 0 | — (ranger는 1/6) |
| 20 | hatThief, teeStripe, pantsDark, sneakersWhite, none, bundle | full | basic.thief | **null** | 5/5 | ✓ | 0 | — → 버튼 숨김·"기본 세트" 문구 |
| 21 | `SAVE.ext.look.thief = null` (상점 스킨) | none | null | — | 0 | ✗ | 4 | legacy:true 문구 |
| 22 | headGreen, torsoGreen, shortsGreen, none, none, none | mini | marvel.giant | quake | 3/4 | ✗ | 1 | shoes |
| 23 | earsPika, bodyPika, legsPika, none, tailPika, none | full | poke.pika | bolt | 4/5 | ✗ | 0 | shoes |
| 24 | earsPika, bodyPika, none, none, none, none | none | poke.pika | — | 2/5 | ✗ | 2 | bottom, shoes, back |
| 25 | none, none, none, none, none, none | none | 표 첫 프리셋(basic.thief) | — | 0/5 | ✗ | 4 | head, top, bottom, shoes, hand (match ≤1 → 일반 안내 문구) |

### 1-4. "세트 완성까지 N부위 남음!" 안내 문구 (꾸미기 배지 `#lookSkillBadge`)

| 상태 | 첫 줄(굵게) | 둘째 줄 |
|---|---|---|
| `full` + complete | `✨ 완전 세트! {icon} {스킬명} 열림!` | `화면 오른쪽 스킬 버튼을 눌러 봐! · ⏱{cd}초` |
| `full` (4~5부위) | `🎉 풀세트! {icon} {스킬명} 열림!` | `화면 오른쪽 스킬 버튼을 눌러 봐! · ⏱{cd}초` |
| `mini` | `✨ 미니 세트 · {icon} {스킬명} (약하게)` | `1부위 더 맞추면 풀세트! (지금 {match}/{req}부위 · ⏱{cdMini}초)` |
| `none`, match ≥ 2 | **`세트 완성까지 {needFull}부위 남음!`** | `{프리셋 이름} 세트 → {missing 라벨들}을(를) 맞추면 풀세트!` |
| `none`, match ≤ 1 (비어 있음 포함) | **`세트 완성까지 4부위 남음!`** | `같은 캐릭터 파츠를 4부위 이상 맞추면 고유 스킬이 열려요!` |
| `basic.*` | `기본 세트 — 고유 스킬이 없어요` | `캐릭터 세트 4부위를 맞춰 보세요!` |
| `legacy`(상점 스킨) | `🛒 상점 스킨을 입고 있어요` | `🎨 꾸미기에서 캐릭터 세트를 고르면 스킬이 열려요!` |

- 문구는 **정확히 이 문자열**을 쓴다(검사에서 `세트 완성까지 ` + `부위 남음!` 포함 여부 확인).
- 배지는 **`#lookPrev` 바로 아래**에 `div#lookSkillBadge` (클래스 `skbadge` + tier별 `full/mini/none`) — §5-2.

### 1-5. `window.__game` 추가 (기존 이름 전부 유지, 새 이름만)

```js
SKILLS, SKILL_OF, SET_SLOTS, SET_SLOT_LABEL, SET_RULE, resolveSet, setInfo, playerWho,
currentSkill(), trySkill, skillPress, skTick, initSkill, drawSkillFX, drawSkillFXMug
// (TASK 006의 APP_VER·PART_SLOTS·PARTS·LOOK_CATS·LOOK_CAT_LABEL·LOOK_PRESETS·LOOK_LEGACY·getLook·setLookPreset·setLookPart·randomLook·clearLook·lookFrames·activeFrames·openLook·closeLook 는 그대로)
```
- `currentSkill()` → `{id, tier:'full'|'mini', cd, cdMax, uses, def:SKILLS[id]}` 또는 `null`.
- `trySkill()` → 발동 성공 여부(boolean). `skillPress()` = `trySkill()` + 버튼 press 효과(UI).
- `G.skill = {id, tier, cd, cdMax, uses}` · `G.sk = {inv:0, pushAura:0, pushTiles:0, pushStun:0, stealth:0, speed:0, speedMul:1, fly:0, pass:0, mugHide:0, mugShield:0, mugShieldT:0, lookHold:0, healUsed:false, tpUses:0, fx:[]}`.

### 1-6. 완료 기준 (세트 판정)

- §1-3 표 25건 전부 일치(단위 테스트).
- 파츠·프리셋 데이터(`PARTS`·`LOOK_PRESETS`·`LOOK_CATS`) 수정 0: head 25 · top 24 · bottom 20 · shoes 17 · back 13 · hand 13, `LOOK_PRESETS` 23.
- `SAVE.ext.look` 구조·`SAVE` 12필드·`ext` 기존 키 diff 0. 새 저장 필드 0.
- `resolveSet` 캐시: 같은 룩으로 1000회 호출 시 계산 1회(카운터).

---

## 2. ⚡ 고유 스킬 21종 설계

### 2-1. 공통 규칙

1. **발동**: `#skill` 버튼 pointerdown(또는 키보드 `E`) → `skillPress()` → `trySkill()`. `G.state==='play'`일 때만. 쿨타임 중이면 토스트 `⏱ {n}초 뒤에 다시 쓸 수 있어요` + `SFX.tick()`(쿨 소모 없음). 쿨타임이 0이고 발동되면 `G.skill.cd = cdMax`, `G.skill.uses++`.
2. **풀세트(full)** = 아래 표의 기준 수치. **미니(mini)** = 지속 약 50%(최소 0.8초) · 범위·개수 −1(최소 1) · 밀침 −1칸(최소 0) · 쿨타임 `round(cd×1.5×10)/10`. 표의 **미니** 칸에 차이만 적는다(적지 않은 항목은 풀세트와 같음).
3. **피해 없음** — 경찰·좀비·도둑을 쓰러뜨리지 않는다. 새 실패 상태 없음. 별·코인·스티커·`SAVE`·난이도 수치 불변. **점수·보상 계산에 스킬 사용 여부가 들어가지 않는다.**
4. **새 코어 상태** — 경찰·좀비(그리고 `mkZombie`) 객체에 `stun:0` 추가. `stun>0`이면 그 개체는 그 틱에 **이동·시야·사격·물림·접촉 잡힘·도둑 감염원 역할을 하지 않는다**(각 updater의 slip 블록 바로 뒤 조기 return). 끝나면 원래 state 그대로 재개(경로·상태 유지). `stun` 중 `c.sees=false, c.meter=0, c.hear=0`.
   - 도둑 잡기의 도둑 제어는 **기존 `c.freeze`** 재사용(호루라기와 동일: `c.hidden`이면 `c.hidden=false; c.hideT=0; c.hideCd=3`).
5. **밀침(`skPush(c, axis, tiles, stun)`)**: `axis` = 플레이어→대상 벡터의 주축(±x 또는 ±y, 0이면 마지막 이동 방향). 한 칸씩 통행 판정(일반 경찰=`copPass`, 좀비=`zPass`, 미로=`copPass`) + 다른 경찰과 겹치면 정지 → 최대 `tiles`칸. `c.x=c.tx=nx; c.y=c.ty=ny; c.path=[]; c.tang=axis각; c.sees=false; c.meter=0;` 그리고 `c.stun=Math.max(c.stun,stun)`.
6. **부채꼴(`copsInCone(range)`)**: 플레이어의 마지막 이동·입력 방향(`p.last||input.dir||'d'`)으로 **앞 1~range칸 × 폭 ±1칸**(앞 거리 ≤ range+0.5, 옆 거리 ≤ 1.0인 타일 `c.tx,c.ty` 기준). 원형(`copsInRadius(r)`) = `hypot(c.x-p.fx, c.y-p.fy) ≤ r`. 대상은 거리 가까운 순, 최대 `maxTargets`명. `c.caught`인 도둑은 제외.
7. **1판 제한**: `tele`(크레인 텔레포트)만 `tpUses`(풀 2회·미니 1회) 소모. `heart` 힐링도 1판 1회(`healUsed`). 나머지는 쿨타임만.
8. **한 판 리셋**: `startLevel()`에서 `initSkill()`이 `G.skill`·`G.sk`를 새로 만든다(쿨·사용 횟수·효과 전부 리셋). 저장 안 함. 미로에서 잡혀 `mazeCaught()`로 되돌아갈 때는 `resetSkillFx()`(효과 타이머·`stun` 정리, 쿨 유지).
9. **효과음**: 모두 기존 `beep(f,d,type,v,when)` 조합(새 오디오 파일·외부 요청 0). §2-5 표.
10. **VFX**: 모두 캔버스 코드(외부 이미지 0) + 기존 `burst()`·`cBub()`·`flashScr()`·`shakeCam()` 재사용. `G.sk.fx`에 일회성 이펙트 `{type,x0,y0,x1,y1,dir,t,life}`를 쌓고 `drawSkillFX(now)`가 그린다. 색·모양은 §2-3 각 스킬의 **VFX** 줄. **6세 톤: 밝고 둥글고 반짝, 어두운·피·위협 표현 0.**

### 2-2. `SKILLS` 데이터 구조 (정본)

```js
const SKILL_OF={'marvel.star':'shield','marvel.spider':'web','marvel.iron':'repulsor','marvel.giant':'quake',
  'dc.bat':'smoke','dc.sky':'fly','dc.speed':'speed',
  'mario.red':'star','mario.green':'jump','mario.princess':'heart',
  'poke.pika':'bolt','poke.dragon':'flame','poke.seed':'vine','poke.turtle':'water',
  'gundam.v':'saber','gundam.red':'dash','gundam.wing':'glide',
  'toy.cowboy':'lasso','toy.ranger':'jet','toy.cowgirl':'yodel','toy.alien':'tele'};

const SKILLS={
  shield:{ preset:'marvel.star', cat:'marvel', icon:'🛡️', name:'별 방패', kind:'ward', mug:'shield', hunt:'scan',
           full:{cd:8, dur:3.0, range:1.3, push:2, stun:1.5}, mini:{cd:12, dur:1.5, range:1.0, push:1, stun:1.0},
           sfx:'skShield', desc:'3초 동안 총알·물림을 막고 닿은 경찰을 튕겨 내요!' },
  web:{ preset:'marvel.spider', cat:'marvel', icon:'🕸️', name:'거미줄', kind:'stop', mug:'hold', hunt:'control',
        full:{cd:8, dur:3.5, range:4, width:1, all:true}, mini:{cd:12, dur:2.0, range:2},
        sfx:'skWeb', desc:'앞쪽 경찰·좀비를 거미줄로 3.5초 묶어요!' },
  // … 21종 전부 같은 틀로. kind ∈ ward|stop|push|move|speed|stealth|pass|tele, mug ∈ shield|hide|speed|pass|hold|move, hunt ∈ scan|control|move|speed|tele
};
```
- `desc`는 6세·보호자가 읽을 한 줄(꾸미기 배지·놀이 방법 도움말에 쓴다).
- 수치 필드 의미: `cd`(초) · `dur`(초) · `range`(칸) · `push`(칸) · `stun`(초) · `maxTargets`(명) · `mul`(속도 배수) · `uses`(판당 횟수).

### 2-3. 스킬 21종 상세 (카테고리별)

**보스가 말한 캐릭터 풍 ↔ 프리셋 대응** (이름은 TASK 006 “○○풍” 창작 이름 그대로 — 공식 명칭·로고 금지)

| 보스 표현 | 프리셋(스킬) | 보스 표현 | 프리셋(스킬) |
|---|---|---|---|
| 캡틴 아메리카 풍 | `marvel.star` 별 방패 솔저 (`shield`) | 피카츄 풍 | `poke.pika` 노란 번개쥐 (`bolt`) |
| 스파이더맨 풍 | `marvel.spider` 레드·블루 거미줄 (`web`) | 리자몽 풍 | `poke.dragon` 주황 불꽃 날개룡 (`flame`) |
| 아이언맨 풍 | `marvel.iron` 레드·골드 아머 (`repulsor`) | 이상해씨 풍 | `poke.seed` 민트 씨앗 (`vine`) |
| 헐크 풍 | `marvel.giant` 초록 파워 거인 (`quake`) | 꼬부기 풍 | `poke.turtle` 파란 꼬마 거북 (`water`) |
| 배트맨 풍 | `dc.bat` 박쥐 망토 히어로 (`smoke`) | 트리컬러 건담 풍 | `gundam.v` V-핀 건담 (`saber`) |
| 슈퍼맨 풍 | `dc.sky` 하늘 히어로 (`fly`) | 레드 에이스 풍 | `gundam.red` 레드 에이스 (`dash`) |
| 플래시 풍 | `dc.speed` 번개 스피드 러너 (`speed`) | 윙 건담 풍 | `gundam.wing` 골드 윙 건담 (`glide`) |
| 마리오 풍 | `mario.red` 빨간 모자 배관공 (`star`) | 우디 풍 | `toy.cowboy` 카우보이 보안관 (`lasso`) |
| 루이지 풍 | `mario.green` 초록 모자 형제 (`jump`) | 버즈 풍 | `toy.ranger` 스페이스 레인저 (`jet`) |
| 피치 공주 풍 | `mario.princess` 분홍 왕관 공주 (`heart`) | 제시 풍 | `toy.cowgirl` 카우걸 (`yodel`) |
| | | 외계인 풍 | `toy.alien` 3눈 우주인 (`tele`) |

> 표기: **풀세트** = 100% 위력 · **미니** = 약화(달라지는 값만) · **무궁화/잡기** = 모드 변환(§3·§4) · **VFX/SFX** = 연출·효과음 id. `쿨`은 풀세트 기준, 미니 쿨 = `round(쿨×1.5×10)/10`.

#### 🛡️ 마블 (4)

**1. `shield` — 🛡️ 별 방패 (별 방패 솔저 · `marvel.star`) · kind `ward`**
- **풀세트**: 3.0초. ① 무적 — 총알이 닿으면 `hit()` 대신 **별빛으로 톡 튕겨** 사라지고(쏜 경찰 `stun 1.0s`, "반사" 연출) `G.hp` 불변·좀비 물림 무효. ② 닿은(1.3칸) 경찰·좀비는 **2칸 밀치고 `stun 1.5s`**(한 번 밀린 개체는 `stun`이 끝날 때까지 재발동 안 함).
- **미니**: 1.5초 · 1.0칸 · 1칸 밀침 · `stun 1.0s` · 쿨 12.
- **무궁화**: `mug:'shield'` — **5.0초(미니 3.0초) 동안 '방패 1회'**: 그 사이 `mugCatch()`가 불리면 **방패만 소모·후퇴 0·`G.safe=1.3s`** (기존 기믹 🛡️ 방패와 같은 방식, §3-3). 쿨 8/12.
- **도둑 잡기**: `hunt:'scan'` — **탐지 파동**: 반경 5.5칸(미니 4.5칸) 도둑 모두 `freeze 2.0s`(미니 1.5s) + `hidden` 해제(호루라기와 같은 방식).
- **VFX**: 플레이어 둘레 반투명 하늘색 돔(원 `rgba(90,170,255,.28)` + `#ffe066` 3px 테두리) + 별 4개 회전, 막을 때 `burst(x,y,['✨','⭐'],8,2)` + `flashScr('rgba(120,190,255,.25)',.25)` + `shakeCam(.12,3)`.
- **SFX**: `skShield` — (660,.08,'triangle',.09)·(880,.08,'triangle',.09,.07)·(1320,.14,'triangle',.1,.14)·(160,.12,'square',.06,0).
- `desc`: "3초 동안 총알·물림을 막고 닿은 경찰을 튕겨 내요!"

**2. `web` — 🕸️ 거미줄 (레드·블루 거미줄 · `marvel.spider`) · kind `stop`**
- **풀세트**: 정면 부채꼴 **앞 4칸 × 폭 ±1칸** 안의 **모든** 경찰·좀비를 **3.5초 묶어 정지**(`c.stun=Math.max(c.stun,3.5)`, 그 자리에 고정·공격 0). 쿨 8.
- **미니**: 앞 2칸 · 2.0초 · 쿨 12.
- **무궁화**: `mug:'hold'` — **술래 멈춤 2.5초(미니 1.5초)**: 술래 인형의 구호 카운트다운(`m.ct`)이 멈춘다(§3-3).
- **도둑 잡기**: `hunt:'control'` — 정면 부채꼴 도둑 모두 `freeze 3.5s`(+숨은 도둑 끌어냄).
- **VFX**: 정면 부채꼴로 흰 거미줄 3줄(`#f3f3ff` 3px), 대상 머리 위 `cBub(c,'🕸️')`, 대상 몸에 흰 줄 2개, `burst(c.x,c.y,['🕸️','✨'],5,1.4)`.
- **SFX**: `skWeb` — (1300,.05,'square',.08)·(900,.05,'square',.07,.05)·(600,.08,'square',.06,.1)·(1500,.04,'sine',.06,.16).
- `desc`: "앞쪽 경찰·좀비를 거미줄로 3.5초 묶어요!"

**3. `repulsor` — 🚀 리펄서 부스터 (레드·골드 아머 · `marvel.iron`) · kind `move`**
- **풀세트**: 마지막으로 본 방향(없으면 `d`)으로 **최대 3칸 직선 대시**(`canWalk` 칸만, 0.25초 순간 이동, 이동 중 무적). 지나는 칸·대시 경로 0.8칸 안의 경찰·좀비는 **1칸 밀침 + `stun 1.5s`**. 착지 칸에서 `arrive()` 호출(열쇠·보석·문·출구 정상). 쿨 7.
- **미니**: 최대 2칸 · `stun 1.0s` · 쿨 10.5.
- **무궁화**: `mug:'move'` — **chant/fake/pause/cool에서만** 앞으로 2칸 대시(`canWalk`, 게이트·콘은 못 지나감). `look/warn/peek`이면 발동 불가·쿨 미소모(§3-1).
- **도둑 잡기**: 3칸 대시(경로의 도둑 1칸 밀침 + `freeze 1.5s`).
- **VFX**: 대시 자리마다 주황·하늘색 불꽃 삼각형 3개 잔상, `burst(p.fx,p.fy,['🚀','💨','✨'],8,2.6)`, `flashScr('rgba(255,190,90,.25)',.2)`, `shakeCam(.12,3)`.
- **SFX**: `skBoost` — (180,.06,'sawtooth',.09)·(420,.06,'sawtooth',.08,.05)·(900,.12,'square',.07,.1).
- `desc`: "리펄서 부스터로 3칸 슝! 지나가는 경찰을 튕겨 내요!"

**4. `quake` — 💥 쿵쾅 점프 (초록 파워 거인 · `marvel.giant`) · kind `stop`**
- **풀세트**: 제자리 점프(0.25초) 후 착지 — **반경 2.5칸** 경찰·좀비 `stun 2.5s` + **1칸 밀침**. 쿨 9.
- **미니**: 반경 1.5칸 · `stun 1.5s` · 밀침 0 · 쿨 13.5.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.0초 + `shakeCam(.2,4)`.
- **도둑 잡기**: 반경 2.5칸 도둑 `freeze 2.5s`(+숨은 도둑 끌어냄).
- **VFX**: 착지 링 2겹 확장(`rgba(120,255,150,…)`), `burst(p.fx,p.fy,['💥','⭐','💨'],12,2.2)`, 플레이어 0.2초 점프 스케일(1.25→1), `shakeCam(.3,6)`.
- **SFX**: `skQuake` — (90,.16,'sine',.16)·(70,.22,'sine',.14,.12)·(220,.05,'square',.07,0).
- `desc`: "쿵! 착지 충격파로 주변 경찰·좀비를 2.5초 멈춰요!"

#### 🦇 DC (3)

**5. `smoke` — 🦇 연막탄 (박쥐 망토 히어로 · `dc.bat`) · kind `stealth`**
- **풀세트**: **3.5초 은신** — `hidden()`이 참 → `canSee(c)` 항상 거짓(경찰 시야 차단), 미로 접촉 잡힘도 무효. 좀비는 투명 망토와 똑같이 취급(재추격 대신 근처 배회, 물림 무효). 플레이어는 반투명(alpha .45) + 회색 연기. 쿨 10.
- **미니**: 1.8초 · 쿨 15.
- **무궁화**: `mug:'hide'` — **2.5초(미니 1.5초) '안 보임'**: 그 사이 `look`에 움직여도 안 걸린다(§3-3).
- **도둑 잡기**: `hunt:'scan'` — 탐지 파동(반경 5.5칸, `freeze 2.0s`, 숨은 도둑 끌어냄).
- **VFX**: 플레이어 alpha 0.45 + 회색 연기 원 6개(`rgba(90,90,120,.35)`), `burst(p.fx,p.fy,['🦇','💨','✨'],10,1.6)`.
- **SFX**: `skSmoke` — (420,.07,'sine',.07)·(300,.08,'sine',.06,.06)·(190,.14,'sine',.05,.12).
- `desc`: "연막을 치고 3.5초 동안 경찰 눈에 안 보여요!"

**6. `fly` — 🕊️ 하늘 비행 (하늘 히어로 · `dc.sky`) · kind `pass`**
- **풀세트**: **2.0초 비행** — ① **벽 1칸 통과 이동**: 비행 중에는 맵 안쪽(`0<x<G.w-1, 0<y<G.h-1`)의 벽 타일 `#`로 걸어 들어갈 수 있고(사방이 전부 벽인 덩어리 속은 제외), 다음 칸에서 빠져나올 수 있다. ② 비행이 끝날 때 벽 위에 있으면 가장 가까운 통행 칸으로 안전 착지(`skLand()`, BFS ≤2칸). 쿨 10.
- **미니**: 1.0초 · 쿨 15.
- **무궁화**: `mug:'pass'` — **2.0초 기믹 무시**: 바리케이드·콘 통과(`mugBlock` 무시) + 진흙 속도 감속 무시. **무궁화에서는 `fly`(벽 통과)를 쓰지 않는다 — `pass`만(맵 밖 이탈 방지).**
- **도둑 잡기**: 2.0초 벽 통과(미로 벽).
- **VFX**: 플레이어 위로 떠오른 듯한 그림자 분리(6px) + 하늘색 날개 호 2개 + `✨💨` trail, `flashScr('rgba(180,230,255,.25)',.2)`.
- **SFX**: `skFly` — (440,.07,'triangle',.08)·(660,.07,'triangle',.08,.06)·(880,.12,'triangle',.09,.12).
- `desc`: "하늘을 날아 2초 동안 벽을 넘어가요!"

**7. `speed` — ⚡ 초스피드 (번개 스피드 러너 · `dc.speed`) · kind `speed`**
- **풀세트**: **3.0초 이동 속도 ×1.8** (`stepPlayer`의 `sp`에 곱). 쿨 8.
- **미니**: 1.5초 ×1.4 · 쿨 12.
- **무궁화**: 2.5초 ×1.5 (`mugSpeedMul`에 곱).
- **도둑 잡기**: 3.0초 ×1.5.
- **VFX**: 기존 `G.trail` 잔상 + 노란 번개 지그재그 + `⚡` 파티클, `flashScr('rgba(255,240,90,.22)',.2)`.
- **SFX**: `skSpeed` — (880,.05,'square',.07)·(1100,.05,'square',.07,.04)·(1320,.05,'square',.07,.08)·(1760,.09,'square',.07,.12).
- `desc`: "빛처럼 빠르게! 3초 동안 1.8배로 달려요!"

#### 🍄 마리오 (3)

**8. `star` — ⭐ 무적 별 (빨간 모자 배관공 · `mario.red`) · kind `ward`**
- **풀세트**: **2.5초 반짝 무적** — 총알·물림 무효(반짝이면서 통과), 몸으로 닿은(0.8칸) 경찰·좀비는 **1칸 밀침 + `stun 1.0s`** (별빛 터치, 개체당 1회). 쿨 9.
- **미니**: 1.3초 · 밀침 없음 · 쿨 13.5.
- **무궁화**: `mug:'hide'` — 2.5초 '안 보임'(look에 움직여도 안 걸림).
- **도둑 잡기**: `hunt:'scan'` — 탐지 파동 2.0초.
- **VFX**: 플레이어 위 ⭐ 3개 회전 + 색 순환 테두리 + alpha 깜빡임(0.75~1), `burst(p.fx,p.fy,['⭐','💫','✨'],10,2)`.
- **SFX**: `skStar` — (659,.09,'square',.08)·(784,.09,'square',.08,.08)·(988,.09,'square',.08,.16)·(1319,.14,'triangle',.1,.24).
- `desc`: "무적 별! 2.5초 동안 반짝반짝 총알을 튕겨요!"

**9. `jump` — 🦘 슈퍼 점프 (초록 모자 형제 · `mario.green`) · kind `move`**
- **풀세트**: 정면으로 **2칸 뛰어넘기** — 가운데 1칸은 벽·기믹이어도 OK, 착지 칸만 `canWalk`. 착지 반경 1칸 경찰·좀비 `stun 0.8s`. 쿨 7.
- **미니**: 2칸 그대로 · 착지 `stun` 없음 · 쿨 10.5.
- **무궁화**: `mug:'move'` — chant 계열에서만 2칸 점프(가운데 기믹·바리케이드 무시, 착지 칸 `canWalk`).
- **도둑 잡기**: 2칸 점프(+착지 `freeze 0.8s`는 풀세트만).
- **VFX**: 포물선 점프(플레이어 y 오프셋 `−sin(kπ)·TS·0.7`), 착지 먼지 `burst(…,['💨','✨'],6,1.6)`.
- **SFX**: `skJump` — (260,.07,'sine',.09)·(520,.07,'sine',.09,.06)·(780,.1,'sine',.09,.12).
- `desc`: "점프! 앞의 장애물을 뛰어넘어요!"

**10. `heart` — 💗 하트 힐링 (분홍 왕관 공주 · `mario.princess`) · kind `stop`**
- **풀세트**: ① 하트가 3개 미만이고 이번 판에 아직 회복 안 했으면 **하트 +1** (`G.hp=Math.min(3,G.hp+1)`, `G.sk.healUsed=true`, 1판 1회). ② 하트가 가득이거나 이미 회복했으면 **반경 2.5칸 경찰·좀비 2.0초 매혹**(`stun 2.0s`, 💕 멈춤). 쿨 12.
- **미니**: 회복 없음 · 반경 1.5칸 · 1.2초 매혹 · 쿨 18.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.0초.
- **도둑 잡기**: `hunt:'control'` — 반경 2.5칸 도둑 `freeze 2.0s`.
- **VFX**: 💗💕 6개 상승 + 분홍 `flashScr('rgba(255,150,200,.25)',.25)`; 회복 시 `❤️` 버스트 + `updateHUD()`.
- **SFX**: `skHeart` — (784,.08,'sine',.09)·(988,.08,'sine',.09,.07)·(1175,.14,'sine',.1,.14).
- `desc`: "하트를 하나 회복하거나 경찰을 하트에 홀려 멈춰요!"

#### ⚡ 포켓몬 (4)

**11. `bolt` — ⚡ 10만볼트 (노란 번개쥐 · `poke.pika`) · kind `stop`**
- **풀세트**: **반경 2.2칸** 경찰·좀비 `stun 2.5s`. 쿨 8.
- **미니**: 반경 1.3칸 · 1.5초 · 쿨 12.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.5초.
- **도둑 잡기**: 반경 2.2칸 도둑 `freeze 2.5s`.
- **VFX**: 플레이어 → 대상마다 노란 지그재그 번개 3~4토막(`#ffe14a` 4px + 흰 1px) + `⚡💫` 파티클, `flashScr('rgba(255,240,110,.3)',.2)`.
- **SFX**: `skBolt` — (1600,.04,'square',.1)·(900,.05,'square',.08,.04)·(1800,.05,'square',.09,.09)·(1100,.06,'square',.08,.14).
- `desc`: "10만볼트! 주변 경찰·좀비를 전기로 2.5초 멈춰요!"

**12. `flame` — 🔥 불꽃 추진 (주황 불꽃 날개룡 · `poke.dragon`) · kind `push`**
- **풀세트**: **2.5초 동안 이동 속도 ×1.5** + 발동 즉시 정면 부채꼴 **앞 3칸 × ±1칸** 경찰·좀비 **1칸 밀침 + `stun 1.5s`**. 쿨 9.
- **미니**: 1.5초 ×1.4 · 앞 2칸 · `stun 1.0s` · 밀침 0 · 쿨 13.5.
- **무궁화**: `mug:'speed'` — 2.5초 ×1.5(불꽃 추진).
- **도둑 잡기**: 2.5초 ×1.5 + 정면 도둑 `freeze 1.5s`(+1칸 밀침).
- **VFX**: 정면 부채꼴 주황·빨강·노랑 3겹 삼각 화염, `🔥💨` 파티클, `flashScr('rgba(255,140,60,.22)',.25)`.
- **SFX**: `skFlame` — (140,.1,'sawtooth',.09)·(260,.1,'sawtooth',.08,.08)·(430,.12,'sawtooth',.07,.16).
- `desc`: "불꽃을 뿜으며 2.5초 가속! 앞의 경찰은 뒤로 밀려요!"

**13. `vine` — 🌿 덩굴채찍 (민트 씨앗 · `poke.seed`) · kind `stop`**
- **풀세트**: 정면 부채꼴 **앞 4칸 × ±1칸** 중 가까운 **최대 2명**을 그 자리에 **3.0초 묶기**(끌어당기지 않음·위치 불변). 쿨 8.
- **미니**: 최대 1명 · 1.8초 · 쿨 12.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.0초.
- **도둑 잡기**: 정면 최대 2명 도둑 `freeze 3.0s`.
- **VFX**: 정면으로 초록 줄 3줄(`#4fd66a` 4px 곡선) → 대상 감김 + `🌿✨`, 대상 `cBub(c,'🌿')`.
- **SFX**: `skVine` — (300,.05,'triangle',.09)·(380,.05,'triangle',.09,.05)·(300,.07,'triangle',.08,.1).
- `desc`: "덩굴로 앞쪽 경찰 2명을 3초 묶어요!"

**14. `water` — 💧 물대포 (파란 꼬마 거북 · `poke.turtle`) · kind `push`**
- **풀세트**: 정면 부채꼴 **앞 3칸 × ±1칸** 경찰·좀비를 **미끄러뜨려 2칸 밀침 + `stun 1.5s`** (벽·다른 경찰에서 멈춤). 쿨 8.
- **미니**: 1칸 밀침 · `stun 1.0s` · 쿨 12.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.0초.
- **도둑 잡기**: 정면 도둑 1칸 밀침(도망 방향으로) + `freeze 1.5s`.
- **VFX**: 정면 하늘색 물줄기(`#6fd0ff` 6px) + `💧💦` 파티클 8개, `flashScr('rgba(120,200,255,.22)',.2)`.
- **SFX**: `skWater` — (760,.05,'sine',.08)·(600,.05,'sine',.08,.05)·(480,.06,'sine',.07,.1)·(380,.09,'sine',.07,.16).
- `desc`: "물대포! 앞쪽 경찰을 미끄러뜨려 2칸 밀어 내요!"

#### 🤖 건담 (3)

**15. `saber` — ⚔️ 빔 사버 (V-핀 건담 · `gundam.v`) · kind `push`**
- **풀세트**: 정면 부채꼴 **앞 3칸 × ±1칸** 충격파 — 경찰·좀비 **2칸 밀침 + `stun 2.0s`**; 부채꼴 안의 총알은 제거(`✨`). 쿨 9.
- **미니**: 앞 2칸 · 1칸 밀침 · `stun 1.0s` · 총알 제거 없음 · 쿨 13.5.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.5초.
- **도둑 잡기**: 정면 최대 2명 도둑 1칸 밀침 + `freeze 2.0s`.
- **VFX**: 정면 핑크 빔 아크(`#ff5bd0` 8px → 흰 3px, 0.25초) + `✨⚔️` 파티클, `flashScr('rgba(255,120,220,.2)',.2)`.
- **SFX**: `skSaber` — (110,.28,'square',.08)·(900,.05,'sawtooth',.09,.02)·(420,.09,'sawtooth',.08,.07).
- `desc`: "빔 사버 촥! 앞쪽 경찰을 2칸 밀고 2초 멈춰요!"

**16. `dash` — 🔺 고속 기동 (레드 에이스 · `gundam.red`) · kind `move`**
- **풀세트**: 정면 **최대 4칸 순간 대시**(0.25초, 이동 중 무적 — 일반 속도 3.8칸/초의 약 3~4배 빠름). 경로 0.8칸 안 경찰·좀비 **1칸 밀침 + `stun 1.0s`**. 착지 `arrive()`. 쿨 6(최단).
- **미니**: 2칸 · 쿨 9.
- **무궁화**: `mug:'move'` — chant 계열에서만 3칸 대시.
- **도둑 잡기**: 4칸 대시.
- **VFX**: 빨간 잔상 3개 + `🔺💨`, `flashScr('rgba(255,110,90,.2)',.18)`.
- **SFX**: `skDash` — (220,.05,'sawtooth',.09)·(520,.05,'sawtooth',.08,.04)·(980,.09,'square',.07,.08).
- `desc`: "순간 대시! 4칸을 한 번에 슝 지나가요!"

**17. `glide` — 🪽 날개 활공 (골드 윙 건담 · `gundam.wing`) · kind `pass`**
- **풀세트**: **2.5초 활공** — 벽 1칸 통과(비행과 같은 규칙) + 진흙·기믹 무시. 쿨 11.
- **미니**: 1.3초 · 쿨 16.5.
- **무궁화**: `mug:'pass'` — **2.5초 기믹 무시 + 진흙·낙엽 소리 무시**.
- **도둑 잡기**: 2.5초 벽 통과.
- **VFX**: 골드 날개 2장(`#ffd23f` + `#fff8c0` 하이라이트) + `✨💨` trail.
- **SFX**: `skGlide` — (500,.08,'triangle',.08)·(700,.08,'triangle',.08,.07)·(940,.12,'triangle',.08,.14).
- `desc`: "황금 날개로 2.5초 활공! 벽과 함정을 넘어가요!"

#### 🤠 토이스토리 (4)

**18. `lasso` — 🪢 올가미 (카우보이 보안관 · `toy.cowboy`) · kind `stop`**
- **풀세트**: **반경 3.5칸** 안에서 가까운 **최대 2명**을 그 자리에 **3.0초 묶기**. 쿨 8.
- **미니**: 최대 1명 · 1.8초 · 쿨 12.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.5초.
- **도둑 잡기**: 반경 3.5칸 도둑 최대 2명 `freeze 3.0s`(+숨은 도둑 끌어냄).
- **VFX**: 대상으로 갈색 밧줄 타원(`#c98a3a`) + `🪢` 회전, 대상 `cBub(c,'🪢')`, `burst(c.x,c.y,['🪢','✨'],4,1.2)`.
- **SFX**: `skLasso` — (500,.04,'square',.08)·(680,.04,'square',.08,.04)·(500,.04,'square',.08,.08)·(260,.1,'sine',.07,.12).
- `desc`: "올가미로 가까운 경찰 2명을 3초 묶어요!"

**19. `jet` — 🚀 제트 활공 (스페이스 레인저 · `toy.ranger`) · kind `pass`**
- **풀세트**: ① **1.5초 활공**(벽 통과 + 기믹 무시) ② 발동 순간 정면 부채꼴 **앞 3칸 × ±1칸** 경찰·좀비 **2.0초 눈부심 정지**(`stun 2.0s`, 깜짝 레이저). 쿨 11.
- **미니**: 0.8초 활공 · 앞 2칸 · 1.2초 · 쿨 16.5.
- **무궁화**: `mug:'hold'` — 술래 멈춤 2.0초(깜짝 레이저).
- **도둑 잡기**: 정면 도둑 `freeze 2.0s` + 1.5초 벽 통과.
- **VFX**: 초록·보라 제트 불꽃 + 흰 레이저 줄(`#fff` 5px) + `✨💥`, `flashScr('rgba(255,255,255,.35)',.2)`.
- **SFX**: `skJet` — (200,.06,'sawtooth',.09)·(420,.06,'sawtooth',.08,.05)·(820,.08,'sawtooth',.07,.1)·(1300,.05,'square',.08,.16).
- `desc`: "제트 날개로 활공하고, 레이저로 앞쪽을 깜짝 멈춰요!"

**20. `yodel` — 🎵 요들 부스트 (카우걸 · `toy.cowgirl`) · kind `speed`**
- **풀세트**: **3.0초 이동 속도 ×1.5(＋50%)** + 낙엽·소리 기믹 무시(무궁화: 진흙 감속 무시 + 낙엽 `noise` +0). 쿨 8.
- **미니**: 1.5초 ×1.35 · 쿨 12.
- **무궁화**: 3.0초 ×1.5 + 진흙·낙엽 무시(`pass`).
- **도둑 잡기**: 3.0초 ×1.5.
- **VFX**: 노란 음표 `🎵🎶` 6개 상승 + 노란 오라, `burst(p.fx,p.fy,['🎵','🎶','✨'],8,1.8)`.
- **SFX**: `skYodel` — (660,.09,'sine',.09)·(990,.09,'sine',.09,.08)·(1320,.12,'sine',.1,.16)·(990,.1,'sine',.08,.28).
- `desc`: "요들레이히~ 3초 동안 1.5배 빠르게 달려요!"

**21. `tele` — 🛸 크레인 텔레포트 (3눈 우주인 · `toy.alien`) · kind `tele`**
- **풀세트**: **1판 2회**. `canWalk`이고 **경찰·좀비 누구도 2칸 안에 없는** 칸(플레이어에서 경로 거리 3~8칸)으로 **뿅 이동** + `G.safe=Math.max(G.safe,1.2)`(1.2초 안전). 후보가 없으면 거리 2~10·1.5칸으로 한 번 완화, 그래도 없으면 **발동 실패(횟수·쿨 소모 없음)** 토스트 "🛸 갈 곳이 없어요!". 착지 `arrive()`. 쿨 6.
- **미니**: 1판 1회 · 쿨 9.
- **무궁화**: `mug:'move'` — chant 계열에서만 **앞으로 2칸 뿅**(게이트·콘 무시, 착지 `canWalk`).
- **도둑 잡기**: `hunt:'tele'` — 가장 가까운(숨지 않은) 도둑의 옆 빈 칸으로 뿅 + 그 도둑 `freeze 1.0s`.
- **VFX**: 초록 소용돌이 원 3겹(수축→팽창) + `🛸✨`, `flashScr('rgba(140,255,170,.3)',.25)`.
- **SFX**: `skTele` — (1200,.05,'sine',.09)·(500,.05,'sine',.08,.05)·(1200,.05,'sine',.09,.1)·(1500,.1,'sine',.08,.15).
- `desc`: "우주 크레인으로 안전한 곳까지 뿅! (한 판에 2번)"

### 2-4. 공용 메커니즘 요약 (구현 단위)

| 메커니즘 | 구현 | 쓰는 스킬 |
|---|---|---|
| `stun` (신규 필드) | 각 updater의 slip 블록 뒤 조기 return. `c.stun=Math.max(c.stun,stun)` | stop·push계 전부 (+ward의 밀침) |
| `skPush` | 주축 1칸씩 통행 판정, 최대 tiles, `stun` 부여 | shield, quake, flame, water, saber, dash, repulsor |
| `c.freeze` (기존) | 도둑 잡기 제어: `c.freeze=Math.max(c.freeze,dur)` + hidden 해제 | hunt의 stop·push계 |
| `skInvuln()` = `G.sk.inv>0` | 총알 루프에서 `hit()` 대신 막기, 좀비 물림 조건 `!skInvuln()` | shield, star |
| `skStealth()` = `G.sk.stealth>0` | `hidden()` 포함, 좀비 물림·재추격, 좀비 감염원 아님 | smoke |
| `G.sk.speed/mul` | `stepPlayer`의 `sp`·`mugSpeedMul`에 곱 | speed, flame, yodel |
| `G.sk.fly` | `canWalk` 벽 1칸 통과 한 줄 + 비행 종료 `skLand()` | fly, glide, jet (무궁화 제외) |
| `G.sk.pass` | `mugBlock` 무시·`mugSpeedMul` 진흙 무시·낙엽 소리 무시 | 무궁화의 fly·glide·yodel |
| `G.sk.mugHide` | `mugTick`의 look 판정에 `!skMugStealth()` | 무궁화의 smoke·star |
| `G.sk.mugShield / mugShieldT` | `mugCatch()`에서 1회 소모 | 무궁화의 shield |
| `G.sk.lookHold` | `mugTick`의 chant에서 `m.ct` 진행 멈춤 | 무궁화의 web·quake·heart·bolt·vine·water·saber·lasso·jet |
| `G.sk.tpUses` / `healUsed` | 1판 제한 | tele, heart |
| `G.sk.fx` + `drawSkillFX` | 일회성 VFX 목록(0.2~0.4초) | 전부 |

- **대시 공통(`skDash(cells,{pushTiles,stun,inv})`)**: `p.tx,p.ty`에서 정면으로 `canWalk` 칸까지 최대 `cells`칸. 문(`A/B/C`)에 들어가면 `stepPlayer`처럼 문 열기(`G.t[y][x]='o'`, `SFX.door()`). 경로의 경찰은 `skPush`. `p.ox=p.tx; p.oy=p.ty; p.tx=p.fx=dest[0]; p.ty=p.fy=dest[1]; p.moving=false; p.path=[]; p.step++; input.buf=null; arrive();` — `arrive()`가 열쇠·보석·상자·출구 승리를 그대로 처리한다.
- **비행 벽 통과(`canWalk`)**: `if(G.sk&&G.sk.fly>0&&!G.mug){ const c=tileAt(x,y); if(c==='#'&&x>0&&y>0&&x<G.w-1&&y<G.h-1){ /* 사방 중 하나라도 통행 가능한 칸이 있으면 true */ } }` — 맵 테두리 밖·벽 덩어리 속은 못 들어간다. 비행 종료 시 `skLand()`: `!canWalk(p.tx,p.ty)`이면 BFS(거리 ≤3, `canWalk`)로 가장 가까운 통행 칸을 찾아 `p.fx=p.tx=p.ox=…` 이동.
- **`initSkill()`** (`startLevel`에서 G 생성 직후 호출):
  ```js
  function initSkill(){ G.sk={inv:0,pushAura:0,pushTiles:0,pushStun:0,stealth:0,speed:0,speedMul:1,fly:0,pass:0,mugHide:0,mugShield:0,mugShieldT:0,lookHold:0,healUsed:false,tpUses:0,fx:[]};
    const info=setInfo(playerWho()); const sk=info.skill&&SKILLS[info.skill]?SKILLS[info.skill]:null; const tier=sk?info.tier:'none';
    G.skill = sk&&tier!=='none' ? {id:info.skill,tier,cd:0,cdMax:sk[tier].cd,uses:0} : null;
    if(G.skill&&info.skill==='tele') G.sk.tpUses = sk[tier].uses || 2;   /* tele full:{uses:2}, mini:{uses:1} */
    paintSkillBtn(); }
  ```
- **`skTick(dt)`** (`update(dt)` 맨 앞): `G.skill.cd` 감소 → `G.sk` 타이머 감소(0이 되는 순간의 종료 처리: fly 종료 `skLand()`, mugShieldT 종료 안내) → `pushAura>0`이면 반경 내 미기절 경찰 밀침 → `fx` 목록 `t+=dt`(life 넘으면 제거) → `paintSkillBtn()`(값 바뀔 때만 DOM 갱신).
- **좀비 모드 주의**: `zMove`·`updZombieCop`의 zombie 분기와 일반 경찰 분기 모두 `stun` 조기 return이 덮는다. `zombieTick` 감염 루프에서 `z.stun>0` 좀비는 감염원 제외. `zombieInfect`에서 `c.stun=0`.

### 2-5. Web Audio 효과음 (`SFX`에 추가, 기존 키 불변 — 모두 `beep` 조합, 각 ≤0.45초·음량 ≤0.16)

| SFX id | beep 구성 (f, d, type, v, when) | 쓰는 곳 |
|---|---|---|
| `skShield` | (660,.08,'triangle',.09) (880,.08,'triangle',.09,.07) (1320,.14,'triangle',.1,.14) (160,.12,'square',.06,0) | shield |
| `skWeb` | (1300,.05,'square',.08) (900,.05,'square',.07,.05) (600,.08,'square',.06,.1) (1500,.04,'sine',.06,.16) | web |
| `skBoost` | (180,.06,'sawtooth',.09) (420,.06,'sawtooth',.08,.05) (900,.12,'square',.07,.1) | repulsor |
| `skQuake` | (90,.16,'sine',.16) (70,.22,'sine',.14,.12) (220,.05,'square',.07,0) | quake |
| `skSmoke` | (420,.07,'sine',.07) (300,.08,'sine',.06,.06) (190,.14,'sine',.05,.12) | smoke |
| `skFly` | (440,.07,'triangle',.08) (660,.07,'triangle',.08,.06) (880,.12,'triangle',.09,.12) | fly |
| `skSpeed` | (880,.05,'square',.07) (1100,.05,'square',.07,.04) (1320,.05,'square',.07,.08) (1760,.09,'square',.07,.12) | speed |
| `skStar` | (659,.09,'square',.08) (784,.09,'square',.08,.08) (988,.09,'square',.08,.16) (1319,.14,'triangle',.1,.24) | star |
| `skJump` | (260,.07,'sine',.09) (520,.07,'sine',.09,.06) (780,.1,'sine',.09,.12) | jump |
| `skHeart` | (784,.08,'sine',.09) (988,.08,'sine',.09,.07) (1175,.14,'sine',.1,.14) | heart |
| `skBolt` | (1600,.04,'square',.1) (900,.05,'square',.08,.04) (1800,.05,'square',.09,.09) (1100,.06,'square',.08,.14) | bolt |
| `skFlame` | (140,.1,'sawtooth',.09) (260,.1,'sawtooth',.08,.08) (430,.12,'sawtooth',.07,.16) | flame |
| `skVine` | (300,.05,'triangle',.09) (380,.05,'triangle',.09,.05) (300,.07,'triangle',.08,.1) | vine |
| `skWater` | (760,.05,'sine',.08) (600,.05,'sine',.08,.05) (480,.06,'sine',.07,.1) (380,.09,'sine',.07,.16) | water |
| `skSaber` | (110,.28,'square',.08) (900,.05,'sawtooth',.09,.02) (420,.09,'sawtooth',.08,.07) | saber |
| `skDash` | (220,.05,'sawtooth',.09) (520,.06,'sawtooth',.08,.04) (980,.09,'square',.07,.08) | dash |
| `skGlide` | (500,.08,'triangle',.08) (700,.08,'triangle',.08,.07) (940,.12,'triangle',.08,.14) | glide |
| `skLasso` | (500,.04,'square',.08) (680,.04,'square',.08,.04) (500,.04,'square',.08,.08) (260,.1,'sine',.07,.12) | lasso |
| `skJet` | (200,.06,'sawtooth',.09) (420,.06,'sawtooth',.08,.05) (820,.08,'sawtooth',.07,.1) (1300,.05,'square',.08,.16) | jet |
| `skYodel` | (660,.09,'sine',.09) (990,.09,'sine',.09,.08) (1320,.12,'sine',.1,.16) (990,.1,'sine',.08,.28) | yodel |
| `skTele` | (1200,.05,'sine',.09) (500,.05,'sine',.08,.05) (1200,.05,'sine',.09,.1) (1500,.1,'sine',.08,.15) | tele |
| `skUnlock` | (523,.08,'triangle',.09) (659,.08,'triangle',.09,.07) (784,.08,'triangle',.09,.14) (1047,.16,'triangle',.1,.21) | 꾸미기에서 풀세트 달성 |
| `skMiniSfx` | (523,.07,'triangle',.08) (784,.12,'triangle',.09,.07) | 꾸미기에서 미니 세트 달성 |
| `skLocked` | (220,.07,'square',.06) (180,.07,'square',.05,.07) | 쿨타임 중·무궁화 이동 불가(아니면 `SFX.tick()`/`SFX.bad()` 재사용해도 됨) |

(표 = 스킬 21 + `skUnlock`·`skMiniSfx`·`skLocked` = **24개**. 모두 새 오디오 파일 없이 `beep` 합성만.)

- 버튼을 실제로 눌렀을 때의 손맛 소리는 **발동 성공 시에만** 스킬별 SFX, 실패 시 `skLocked`.

### 2-6. 밸런스 한눈에 (풀세트 / 미니세트)

| 스킬 | 카테고리 | 프리셋 | 풀 지속 | 풀 쿨 | 미니 지속 | 미니 쿨 |
|---|---|---|---|---|---|---|
| shield 별 방패 | marvel | marvel.star | 3.0s | 8 | 1.5s | 12 |
| web 거미줄 | marvel | marvel.spider | 3.5s | 8 | 2.0s | 12 |
| repulsor 리펄서 부스터 | marvel | marvel.iron | 즉시(3칸) | 7 | 2칸 | 10.5 |
| quake 쿵쾅 점프 | marvel | marvel.giant | 2.5s 기절 | 9 | 1.5s | 13.5 |
| smoke 연막탄 | dc | dc.bat | 3.5s | 10 | 1.8s | 15 |
| fly 하늘 비행 | dc | dc.sky | 2.0s | 10 | 1.0s | 15 |
| speed 초스피드 | dc | dc.speed | 3.0s ×1.8 | 8 | 1.5s ×1.4 | 12 |
| star 무적 별 | mario | mario.red | 2.5s | 9 | 1.3s | 13.5 |
| jump 슈퍼 점프 | mario | mario.green | 즉시(2칸) | 7 | 2칸(기절 없음) | 10.5 |
| heart 하트 힐링 | mario | mario.princess | 회복 1회 / 2.0s | 12 | 1.2s(회복 없음) | 18 |
| bolt 10만볼트 | pokemon | poke.pika | 2.5s | 8 | 1.5s | 12 |
| flame 불꽃 추진 | pokemon | poke.dragon | 2.5s ×1.5 | 9 | 1.5s ×1.4 | 13.5 |
| vine 덩굴채찍 | pokemon | poke.seed | 3.0s | 8 | 1.8s | 12 |
| water 물대포 | pokemon | poke.turtle | 1.5s 기절 | 8 | 1.0s | 12 |
| saber 빔 사버 | gundam | gundam.v | 2.0s 기절 | 9 | 1.0s | 13.5 |
| dash 고속 기동 | gundam | gundam.red | 즉시(4칸) | 6 | 2칸 | 9 |
| glide 날개 활공 | gundam | gundam.wing | 2.5s | 11 | 1.3s | 16.5 |
| lasso 올가미 | toystory | toy.cowboy | 3.0s | 8 | 1.8s | 12 |
| jet 제트 활공 | toystory | toy.ranger | 1.5s+2.0s | 11 | 0.8s+1.2s | 16.5 |
| yodel 요들 부스트 | toystory | toy.cowgirl | 3.0s ×1.5 | 8 | 1.5s ×1.35 | 12 |
| tele 크레인 텔레포트 | toystory | toy.alien | 2회/판 | 6 | 1회/판 | 9 |

- **수치 검증**: 정지(기절) 최대 3.5초, 밀침 최대 2칸, 속도 최대 ×1.8 — 기존 도구(투명 망토 6초·번개 신발 6.5칸/초·도넛 9초)보다 약하게 잡았다. 스킬로 별 3개 조건(피격 0·미로 잡힘 0 등)을 우회할 수 있는 것은 `shield`·`star`·`smoke`의 피격/잡힘 무효뿐이며 **지속 2.5~3.5초·쿨 8~10초**로 제한된다.

---

## 3. 🌺 무궁화 호환 — "움직이지 마!" 판정과의 충돌 정리

### 3-1. 원칙 (정본)

1. **기존 판정은 한 글자도 약화하지 않는다.** `mugTick`의 look 판정은 그대로:
   `if(m.t>=MUG.grace && p.moving && !mugSafeSpot() && !(G.safe>0)) mugCatch();`
   → TASK 007은 여기에 **`&& !skMugStealth()`** 하나만 더한다(연막·별 무적 = "안 보임").
2. **이동형 스킬은 `look`·`warn`·`peek`에서 발동 불가.** (대시·비행·점프·텔레포트 = 플레이어 칸이 바뀌는 스킬)
   - 누르면 토스트 `✋ 술래가 볼 땐 움직일 수 없어!` + `SFX.skLocked` — **쿨타임 소모 없음**.
   - 허용 phase: `chant` · `fake` · `pause` · `cool`. (fake/pause는 원래 안 걸리는 phase — 기존 규칙 그대로.)
3. **비이동 스킬(방패·안 보임·술래 멈춤·속도·기믹 무시)은 phase와 무관하게 발동된다.** 단, "속도"는 이동할 때만 의미가 있고 look 중 빠르게 움직이면 그대로 걸린다(원칙 1).
4. **`look` 중 안 걸리는 예외는 스킬 지속 시간 동안만**: `mugHide>0`(연막탄·무적 별)만. 지속이 끝나면 다음 프레임부터 원래 판정.
5. **`mugCatch()` 순서**: ① 기존 기믹 방패(`m.shield`) → ② 스킬 방패(`G.sk.mugShield>0 && mugShieldT>0` — 소모·후퇴 0·`G.safe=MUG.shieldSafe`·토스트 `🛡️ 별 방패가 막아 줬어!`) → ③ 기존 걸림(3칸 후퇴·`m.caught++`). 기믹 방패 로직·`shieldSaved` 수치 불변.
6. **술래 멈춤(`lookHold`)은 구호 카운트다운만 멈춘다** — `mugTick`의 chant 블록에서 `m.ct += dt` 이하 구호 소리·fake/pause 시점·`m.ct>=m.len → warn` 판정을 통째로 `if(!(G.sk&&G.sk.lookHold>0))`로 감싼다. 이미 `warn`/`look`에 들어갔으면 효과 없음. **아빠 술래(`m.dad`)는 원래 카운트다운이 없어 자동 무효**(그대로 둠).
7. **무궁화에서는 `G.sk.fly`(벽 통과)를 절대 켜지 않는다** — 비행 계열은 `pass`(기믹 무시)만 켠다(코스 밖 이탈 방지).
8. 기믹 고유 규칙 불변: `MUG.mud .55`·`MUG.boostMul 1.55`·`MUG.boostT 1.5`·`MUG.shieldT 5`·`MUG.shieldSafe 1.3`·`gateOpen 2.6 / gateClosed 1.8 / gateWarn .6`·`coneSpeed 1.2`·`noiseStep 25 / noiseDecay 8`·`peekWarn .3 / peekLook .8 / peekCd 3`·`back 3`·`safe 1`·`grace .25` — 전부 그대로.

### 3-2. 무궁화 스킬 분류표 (21종 → 6가지 동작)

| 무궁화 동작 | 스킬 | 풀세트 | 미니세트 | 구현 |
|---|---|---|---|---|
| 🛡️ **방패 1회** (`shield`) | shield | `mugShield=1`, 지속 5.0s | 3.0s | `mugCatch()` ②번 |
| 👻 **안 보임** (`hide`) | smoke, star | `mugHide` 2.5s | 1.5s | look 판정에 `!skMugStealth()` |
| ⚡ **술래 멈춤** (`hold`) | web 2.5 · bolt 2.5 · saber 2.5 · lasso 2.5 · quake 2.0 · heart 2.0 · vine 2.0 · water 2.0 · jet 2.0 (초) | 표 왼쪽 값 | web 1.5 · bolt 1.5 · saber 1.5 · lasso 1.5 · quake 1.2 · heart 1.2 · vine 1.2 · water 1.2 · jet 1.2 | chant의 `m.ct` 정지 (`lookHold`) |
| ⚡ **속도** (`speed`) | speed 2.5s · flame 2.5s · yodel 3.0s (×1.5) | 표 왼쪽 값 | speed 1.5s · flame 1.5s · yodel 1.5s (×1.4) | `mugSpeedMul`에 곱 |
| 🪽 **기믹 무시** (`pass`) | fly 2.0s · glide 2.5s (진흙·바리케이드·콘; yodel은 낙엽 소리까지 무시) | 표 왼쪽 값 | fly 1.0s · glide 1.3s | `mugBlock`→false, 진흙 배율 무시, 낙엽 소리 0 |
| 🏃 **이동형** (`move`, chant 계열에서만) | repulsor 2칸 대시 · dash 3칸 대시 · jump 2칸 점프(중간 기믹 무시) · tele 2칸 뿅(게이트·콘 무시, 1판 2회) | 표 왼쪽 값 | 같은 동작(tele 1판 1회), 쿨만 ×1.5 | §3-1 원칙 2 |

> **무궁화 수치는 이 표가 정본** — `lookHold`·`mugHide`·`mugShieldT`·속도 지속·`pass` 지속은 모두 위 표 값. 각 스킬 상세(§2-3)의 무궁화 줄에 미니 값이 안 적혀 있으면 이 표의 미니세트 칸을 따른다. 속도 배율(×1.5/×1.4)은 `flame` 미니만 1.4, 나머지 미니도 1.4로 통일.

### 3-3. 무궁화 코드 변경점 (최소 7곳)

| 곳 | 변경 (한 줄 요지) |
|---|---|
| `mugTick` chant | `if(!m.dad){ if(!(G.sk&&G.sk.lookHold>0)){ …기존 m.ct+=dt ~ warn 전환… } }` |
| `mugTick` look | `if(m.t>=MUG.grace&&p.moving&&!mugSafeSpot()&&!(G.safe>0)&&!skMugStealth())mugCatch();` |
| `mugCatch` | 기존 `if(m.shield>0){…}` 블록 **뒤에** 스킬 방패 블록(§3-1 ⑤) |
| `mugSpeedMul` | `if(mugGim(...)==='M' && !skPass())k*=MUG.mud;` + `if(G.sk&&G.sk.speed>0)k*=G.sk.speedMul;` |
| `mugBlock` | 함수 맨 앞 `if(G.sk&&G.sk.pass>0)return false;` |
| `mugGimTick` 낙엽 `R` | `if(mugListen(m) && !skPass()) m.noise=Math.min(100,m.noise+MUG.noiseStep);` |
| `drawMug` | 아래 정보 줄 앞 `drawSkillFXMug(now)` — 술래 멈춤 중이면 술래 위 `💫`+남은 시간, 안 보임 중이면 플레이어 위 `👻`, 방패 대기 중이면 `🛡️` 표시 |

- `skMugStealth()` = `(G.sk.mugHide>0)`, `skPass()` = `(G.sk.pass>0)`.

### 3-4. 무궁화 완료 기준 (요약, 상세는 §7-D)

- 스킬 없이 look 중 이동 → 기존대로 걸림(회귀 0). `MUG.grace`·`MUG.look`·기믹 7종 수치 불변.
- 이동형 4종: `look`/`warn`/`peek`에서 발동 불가·쿨 미소모·위치 불변 / `chant`에서 발동·이동.
- 안 보임 2종: 지속 중 look 중 이동 → `m.caught` 불변 / 지속 끝난 뒤 같은 상황 → `m.caught++`.
- 방패 1회: look 중 이동 → `m.caught` 불변·`G.sk.mugShield` 소모·후퇴 0·`G.safe≥1.3`, 기믹 `m.shield`는 그대로 남음 / 두 번째 걸림 → 평소대로 걸림.
- 술래 멈춤 9종: `lookHold` 동안 `m.ct` 증가 0, 끝나면 다시 증가.
- 속도 3종·기믹 무시 2종: `mugSpeedMul()`·`mugBlock()`·`noise` 실측.
- 아빠 술래: `mugPress`·`dadLook`·`dadCool` 그대로.

---

## 4. 모드별 호환 (추격전 · 미로 · 좀비 · 도둑 잡기 · 무궁화)

| 모드 | 내 룩 | stop·push 계 | ward(shield·star) | stealth(smoke) | move·speed·pass | 비고 |
|---|---|---|---|---|---|---|
| ▶ 플레이(18단계) | thief | 경찰 `stun`·밀침 | 총알·물림 무효, 닿은 경찰 밀침 | `hidden()`→시야 차단 | 대시·비행·속도 | `hit()` 규칙·별/코인 불변 |
| ❓ 물음표 미로 | thief | 미로 경찰 `stun`·밀침 | 총알 없음 → 닿은 경찰 밀침(손대지 않으면 `mazeCaught` 무시), `inv`는 터치 잡힘엔 원래 `hidden()`이 아님 → **`inv`도 접촉 잡힘 1회 무효로 쓰지 않고 그대로**(shield는 밀침으로만 방어) | `hidden()` → 접촉 잡힘 무효(기존 투명 망토와 동일) | 벽 통과 비행·대시·속도 | 잡히면 `resetSkillFx()` |
| 🧟 좀비 피하기 | thief | 좀비·일반 경찰 `stun`·밀침(좀비 `zPass`) | 물림 무효·총알 무효·좀비 밀침 | 좀비 물림 무효·재추격 대신 배회 | 대시·비행·속도 | 기절 좀비는 감염원 아님 |
| 👮 도둑 잡기 | **police** | 도둑 `freeze`(+`hidden` 해제)·1칸 밀침 | **`scan`**: 반경 5.5칸 도둑 `freeze 2.0s` + 숨은 도둑 끌어냄(호루라기와 같은 방식) | **`scan`** | 대시·비행·속도(도둑 추격) | 호루라기(`#act`)·`G.wcd` 그대로, 스킬 쿨은 별도 |
| 🌺 무궁화 | thief | `lookHold` | `mugShield` 1회 / `mugHide` | `mugHide` | chant 계열 이동 / 속도 / `pass` | §3 |

- **도둑 잡기 변환 규칙**: `hunt:'scan'` = `whistle()`과 같은 대상 선택(반경 5.5칸·`hidden` 해제·`freeze`), 다만 쿨타임은 스킬 쿨. `hunt:'control'` = 대상 도둑 `c.freeze=Math.max(c.freeze,dur)` (+`c.hidden`이면 `c.hidden=false; c.hideT=0; c.hideCd=3`). 도둑이 `caught`이면 무시.
- **모든 모드에서 스킬은 `G.state==='play'`일 때만.** 모달·승리·사망·잡힘 상태에서는 발동하지 않는다.

---

## 5. 🎮 UI · 조작

### 5-1. 인게임 스킬 버튼 `#skill` (전용 원형 · ≥56px)

**HTML** — `#right`의 **첫 자식**으로 추가(e25985b 398~400행 구조 그대로):
```html
<div id="right">
  <button id="skill" type="button" aria-label="세트 스킬"><span class="sk-ico">🛡️</span><span class="sk-cd"></span><span class="sk-tag">미니</span></button>
  <div id="items"></div>
  <button id="act"><span class="act-ico">✋</span><span class="act-lbl">하기</span></button>
</div>
```
**CSS (정본)**
```css
#skill{position:relative;width:68px;height:68px;border-radius:50%;padding:0;display:none;align-items:center;justify-content:center;
  border:4px solid #000;background:radial-gradient(circle at 35% 30%,#fff 0 18%,#ffe066 46%,#ffb020 100%);
  box-shadow:0 5px 0 #000;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:none}
#skill.on{display:flex}
#skill .sk-ico{font-size:30px;line-height:1;pointer-events:none}
#skill .sk-cd{position:absolute;inset:0;border-radius:50%;display:none;align-items:center;justify-content:center;
  font-size:22px;font-weight:900;color:#fff;text-shadow:2px 2px 0 #000;pointer-events:none;
  background:conic-gradient(rgba(0,0,0,.66) calc(var(--cd,0)*1turn), rgba(0,0,0,.12) 0)}
#skill.cooling .sk-cd{display:flex}
#skill.ready{animation:skglow .7s infinite alternate}
@keyframes skglow{to{box-shadow:0 5px 0 #000,0 0 0 5px #ffd23f,0 0 18px 6px rgba(255,210,63,.8)}}
#skill.mini{width:60px;height:60px;border-style:dashed}
#skill.mini .sk-ico{font-size:26px}
#skill .sk-tag{display:none;position:absolute;bottom:-3px;left:50%;transform:translateX(-50%);font-size:10px;line-height:14px;background:#000;color:#fff;border-radius:6px;padding:0 4px;pointer-events:none}
#skill.mini .sk-tag{display:block}
#skill.press{transform:translateY(3px);box-shadow:0 2px 0 #000}
@media (min-width:700px){#skill{width:78px;height:78px}#skill .sk-ico{font-size:36px}#skill.mini{width:68px;height:68px}#skill.mini .sk-ico{font-size:30px}}
/* 무궁화: #right를 숨기지 않고 #items·#act만 숨겨 #skill이 오른쪽 아래에 남게 — e25985b 105행 규칙 교체 */
#hud.mug #mis,#hud.mug #hp,#hud.mug #items,#hud.mug #act,#hud.mug #fx,#hud.mug #bBright{display:none}
```
**동작**
- `#skill.on` = `G.skill`이 있고 tier가 full/mini일 때. 없으면(`null`) `display:none`.
- `.mini` = 미니 세트(점선 테두리 + `미니` 태그). `.ready` = 쿨 0. `.cooling` = 쿨 남음 + `--cd` = `cd/cdMax`(남은 비율 → conic-gradient가 줄어드는 원형 게이지) + `.sk-cd` 글자 `Math.ceil(cd)`.
- `paintSkillBtn()`: `G.skill` 없으면 숨김; 있으면 아이콘·mini 클래스·준비/쿨 상태·`--cd`·숫자를 **바뀔 때만** 갱신(매 프레임 DOM 건드리지 않음).
- **터치**: `#act`와 같은 방식 — `$('skill').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();const b=$('skill');b.classList.add('press');setTimeout(()=>b.classList.remove('press'),120);skillPress();});`
- **멀티터치 방해 0**: `#skill`은 `#pad` 밖의 독립 `<button>` — `#pad`의 `PAD.pid`/D-pad `DPAD` 포인터 추적과 서로 간섭하지 않는다(별도 `pointerId`). 왼손 D-pad/조이스틱을 누른 채 오른손으로 `#skill` 탭 → 둘 다 동시에 동작해야 한다(§7-F).
- **무궁화**: `#right`에 `#skill`만 남아 오른쪽 아래(bottom 18+sab, right 12) — `#mugLook`·`#verBadgeGame`·코스 정보 줄과 겹침 0.
- `aria-label`: `"세트 스킬 " + 스킬명`; 미니면 `"(미니) "` 포함.

### 5-2. 꾸미기 화면 배지 `#lookSkillBadge` (`#lookPrev` 바로 아래)

- DOM: TASK 006의 `#lookPrev` **바로 뒤(아래)** 에 `<div id="lookSkillBadge" class="skbadge" role="status"></div>`.
- CSS: `#lookSkillBadge{width:100%;margin:6px 0 8px;padding:6px 10px;border:3px solid #1d2a44;border-radius:12px;background:#fff;color:#1d2a44;font-size:14px;line-height:1.35;text-align:center;min-height:48px}`
  `#lookSkillBadge.full{background:#eafff0;border-color:#1f9d55}` `#lookSkillBadge.mini{background:#fff8e0;border-color:#d98b00}` `#lookSkillBadge.none{background:#f1f3f8}`
  `#lookSkillBadge b{display:block;font-size:17px}` `#lookSkillBadge .sk-ico{font-size:22px;vertical-align:-3px;margin-right:4px}` `#lookSkillBadge .sk-miss{display:inline-block;background:#ffe1e1;border-radius:8px;padding:0 6px;margin:0 2px;font-size:12px}`
- 내용: §1-4 표의 두 줄. 첫 줄 `<b>…</b>`, 둘째 줄 보조 문구. `none`(match≥2)이면 빠진 슬롯 칩 `.sk-miss`(머리·상의…) 나열.
- 갱신 시점: 꾸미기 화면을 열 때·대상 전환(🦹/👮)·프리셋 탭·파츠 탭·랜덤·닫고 다시 열 때 → `updateLookSkillBadge()`.
- **달성 순간 피드백**: 배지 상태가 `none→mini` 또는 `mini→full` 또는 `none→full`로 바뀌면 `SFX.skMiniSfx`/`SFX.skUnlock` + 배지 `pop` 애니(scale 1→1.12→1) + 토스트 `✨ 미니 세트! {스킬명}이(가) 열렸어요!` / `🎉 풀세트 완성! {스킬명} 열림!`.
- **로비 `#skinBar`**(선택): TASK 006 칩 문구·구조 유지. 칩 끝에 작은 스킬 배지 `🛡️`(풀) / `🛡️·미니`(미니)를 덧붙여도 됨 — 기존 테스트(스킨 이름 포함)는 이름이 남아 있으므로 통과. **필수 아님.**

### 5-3. 도움말(`showHelp`) 한 줄

`📖 놀이 방법`에 한 항목 추가: **"🎁 세트 스킬 — 같은 캐릭터 파츠를 4부위 이상 맞추면 화면 오른쪽 아래 스킬 버튼이 열려요! 3부위면 미니 스킬! (꾸미기에서 세트를 골라요)"**

### 5-4. 안내 문구 목록 (정본 문자열)

| 상황 | 문구 | 소리 |
|---|---|---|
| 스킬 준비 완료(레벨 시작 직후 2.5초 뒤, `G.skill.uses===0`일 때 한 번) | `{icon} {스킬명} 준비! 오른쪽 아래 버튼을 눌러 봐!` | — |
| 쿨타임 중 탭 | `⏱ {n}초 뒤에 다시 쓸 수 있어요` | `SFX.tick()` |
| 무궁화 이동형 — look/warn/peek | `✋ 술래가 볼 땐 움직일 수 없어!` | `SFX.skLocked` |
| 미니 세트 열림 | `✨ 미니 세트! {스킬명}이(가) 열렸어요!` | `SFX.skMiniSfx` |
| 풀세트 완성 | `🎉 풀세트 완성! {스킬명} 열림!` | `SFX.skUnlock` |
| 텔레포트 갈 곳 없음 | `🛸 갈 곳이 없어요!` | `SFX.skLocked` |
| 텔레포트 횟수 소진 | `🛸 이번 판엔 텔레포트를 다 썼어요` | `SFX.skLocked` |
| 방패가 막음(무궁화) | `🛡️ 별 방패가 막아 줬어!` | `SFX.skShield` |
| 무궁화 방패 시간 끝 | `🛡️ 별 방패가 사라졌어요` | — |

### 5-5. 키보드·테스트 훅

- 키보드: `e`/`E` → `skillPress()` (기존 `Space=actPress`, 방향키/WASD 불변). `e`는 `KEYMAP`에 없다.
- `window.__game` 추가 이름은 §1-5. 테스트는 `setLookPreset(who,pid)` → `startLevel(...)` → `#skill` 실탭 또는 `skillPress()`로 검증.

### 5-6. 완료 기준 UI

- `#skill` 실측: 폰 390×844에서 68×68(미니 60×60), 태블릿 1024×768에서 78×78(미니 68) — **모두 ≥56px**, `border-radius:50%`.
- 5모드(플레이·미로·도둑 잡기·좀비·무궁화) × 2뷰포트에서 `#skill`이 `#pad`·`#act`·`#items`·`#mugLook`·`#bBright`·`#mis`·`#verBadgeGame`·`#toast`(탭 전)와 **겹침 0**, 화면 밖 0, 가로 넘침 0.
- 세트 없음/기본/상점 스킨 → `#skill` `display:none`. 풀 → `.on`(점선 아님), 미니 → `.on.mini`.
- 쿨타임: 탭 → `.cooling`·숫자 `Math.ceil(cd)`·`--cd` 감소 → 0이면 `.ready`·숫자 사라짐.
- 멀티터치: `#skill` pointerdown과 `#dU`/`#dR` 동시 → 스킬 발동 + 이동 동시 성공. 조이스틱 모드에서도 스킬 탭이 조이스틱 입력을 끊지 않음.
- `#lookSkillBadge`: 세 상태 문구·위치(`#lookPrev` 아래)·`세트 완성까지 N부위 남음!` 문자열·빠진 슬롯 칩·달성 토스트.
- 기존 UI 회귀 0: `#act`·`#items`·`#pad`·`#mugLook`·`#bBack`·`#verBadge` 등 크기·위치 불변(무궁화 `#right` 분리 외).

---

## 6. 구현 범위 · 파일 · 버전

- `index.html` — TASK 007 섹션: ① `SKILL_OF`·`SKILLS`·`resolveSet`·`setInfo`·`initSkill`·`skTick`·`trySkill`·`skillPress`·`paintSkillBtn`·`drawSkillFX`·`drawSkillFXMug`·`skPush`·`skDash`·`skLand`·공용 헬퍼, ② `SFX.sk*` 24개, ③ 앵커 A5~A28의 최소 수정, ④ `#skill` HTML/CSS·`#lookSkillBadge`, ⑤ `APP_VER='v2-10'`, ⑥ `__game` 추가.
- `sw.js` — `CACHE_NAME='police-thief-v2-10'` 한 줄만. 로직·`PRECACHE` 7항목 불변.
- `tests/verify-task007.js` — 새로 만든다(§7). `verify-task001~006.js`·`check-maps.js` 수정 금지.
- `REPORT.md`·`PROPOSALS.md`·`CLAUDE.md` 갱신(스킬 시스템·`__game`·캐시 버전·세트 판정 규칙·스킬 표).

### 건드리면 안 되는 것 (회귀 0 — TASK 006 보호 목록 + 추가)

- **TASK 006 자산**: `/*LEVELS*/`~`/*END*/` 18단계 한 글자 · `LEVELS` 파싱 결과 · `SKIN_DEFS` 6종 텍스트 · `ITEMS` 5 · `TASKS` 9 · `STICKERS` 24(추가 금지) · `MAZES` 3 · `MUG`·`MUGUNGHWA`·`MUG_GIMMICK`·`MUG_PATTERNS`·`MUG_W`·`MUG_TXT` 기존 키·값 · `ZOMBIE` 기존 키·값 · `COIN_BY_STAR`·`FIRST_BONUS`·`HURT_T`·`HIT_R`·`CATCH_R`·`SLIP_TIME`·`HIDE_TIME`·`JOY_SENS`·`PAD`·`DPAD`·`KEYMAP` · `PARTS` 112종과 `LOOK_PRESETS` 23종 **내용** · `lookFrames`/`activeFrames` 합성 규칙 · `SAVE`·`ext` 구조.
- **이동·판정 코어**: `pickStep`·`stepPlayer`(속도 곱 한 줄 제외)·`setDir`·`whistle`·`actPress`·`setActFace`·`clearPad`·`copPass`·`opaque`·`bfs`·`pathTo`·`mazeTarget`·`mugTick`(§3-3 외)·`mugCatch`(방패 블록 1개 추가 외)·`mugGimmick` 판정·`zombieInfect`/`zombieBite` 규칙(물림 조건에 무적·은신 예외만)·`snapshot()`(스킬 저장 안 함)·`doSave`.
- `tests/verify-task001~006.js`, `check-maps.js`, `manifest.webmanifest`, 아이콘, `lobby-hero.jpg`, `📲 앱 설치` 흐름. 새 이미지 파일·CDN·외부 폰트·외부 요청 **0**. `memory/` 수정 금지.

---

## 7. 검증 — `tests/verify-task007.js` (Playwright, 폰 390×844 · 태블릿 1024×768)

> 기존 `verify-task005/006.js`와 같은 틀(`ok(name,cond,info)`·`OUT` 스크린샷 폴더·로컬 `/Police-Thief-Escape/` 서버·SW 컨텍스트). 기준 비교 커밋 = **TASK 006 머지 커밋**(스크립트 상수 `BASE_COMMIT`).

### A. 기준선 · 회귀
- [ ] 인라인 JS 구문 오류 0 · `pageerror` 0 · `console.error` 0 · 외부 요청 0 · 새 이미지 파일 0.
- [ ] `LEVELS` 18단계 JSON = TASK 006 머지 커밋과 완전 일치. `node tests/check-maps.js` → `ALL MAPS OK (18)`.
- [ ] `PARTS` 슬롯 수(25/24/20/17/13/13)·`LOOK_PRESETS` 23·카테고리 분포·`SKIN_DEFS`·`ITEMS`·`TASKS`·`STICKERS`·`MUG*`·`ZOMBIE` 기존 키 값 불변.
- [ ] `verify-task006.js` 실행 결과 — 의도된 실패(캐시 버전 v2-9→v2-10, `APP_VER`, `#hud.mug` CSS 규칙 원문 등)만 남고 나머지 전부 통과(REPORT에 목록·사유).
- [ ] `SAVE` 12필드·`ext` 기존 키(`v,stk,cnt,mg,opt,zombie,look`) 구조·기본값 diff 0. 옛 저장(ext.look 없음·TASK 003/004/005형) 로드 → 12필드 diff 0·`look` null·스킬 없음(legacy).
- [ ] `window.__game` 기존 이름 전부 + 새 이름(§1-5).

### B. 세트 판정 단위 테스트 (§1-3 표 25건 그대로)
- [ ] `resolveSet(look)` / `setInfo(who)` 25건: tier·preset·skill·match·req·complete·needFull·missing 일치.
- [ ] 공유 파츠 동점 3건(#9·#13·#17) → 표 순서 규칙. `look.preset` 우선(#13에서 preset='dc.sky'로 바꾸면 sky mini).
- [ ] `none` 슬롯 중립(#7·#19: req4가 `none` 2개 포함이어도 match 4=req4). 여분 악세사리(#8)가 세트를 깨지 않음.
- [ ] `basic.*` → skill null·버튼 숨김. `ext.look[who]=null` → legacy·버튼 숨김. 상점 스킨 입기 → `ext.look=null` → 스킬 사라짐.
- [ ] 도둑·경찰 독립: `ext.look.thief = dc.bat full`, `ext.look.police = poke.pika full` → `startLevel(0)`=smoke, `startHunt(0)`=bolt.
- [ ] `setInfo` 캐시: 같은 룩 1000회 → 계산 1회. 무작위 200룩에서 `resolveSet` 예외 0·tier 분포(full/mini/none) 합 200.
- [ ] 잘못된 룩(모르는 part·슬롯 undefined) → 예외 0·match 불일치 처리.

### C. 스킬 21종 — 발동 · 쿨타임 · 효과 (스킬마다 최소 1개 시나리오, 정지/밀침/은신/이동/속도/텔레포트 필수)

공통 셋업: 열린 바닥(1단계 또는 생성 맵)에 플레이어를 두고 `setLookPreset('thief', pid)` → `startLevel` → 경찰을 원하는 칸에 배치(`G.cops` 조작 또는 실제 경찰) → `#skill` 실탭. `update(dt)`을 수동 스텝.

| 스킬 | 시나리오 | 합격 조건 |
|---|---|---|
| shield | 1칸 앞 경찰 + 총알 1발 정면 | 발동 → `G.sk.inv>0`; 총알 1발 `update` 후 소멸·`G.hp` 불변·쏜 경찰 `stun>0`; 경찰 2칸 밀림·`stun≈1.5`; 3.0s 후 `inv==0`·경찰 재개(이동)·다음 총알은 `G.hp-1` |
| web | 앞 2칸·앞 4칸 경찰, 뒤 1칸 경찰 | 앞 2명 `stun≈3.5`, 뒤 경찰 `stun==0`; 1초간 대상 위치 불변·`sees==false`; 3.6s 후 `stun==0`·움직임 재개. 미니: 앞 4칸 경찰 미적용 |
| repulsor | 통로 정면 3칸 비움, 지나는 칸에 경찰 | `p.tx` +3칸(벽이면 그 앞)·`arrive()` 동작(열쇠 칸이면 획득); 경로 경찰 1칸 밀림·`stun 1.5`; 쿨 7 소모·7초 뒤 재사용 |
| quake | 반경 2칸·2.4칸·3칸 경찰 | 2.0·2.4칸 경찰 `stun≈2.5`+1칸 밀림, 3칸 경찰 무영향 |
| smoke | 정면 사거리 안 경찰 | 발동 → `hidden()==true`·`canSee==false`; 3.5s 동안 `sees==false`; 끝나면 다시 `canSee==true` |
| fly | 정면 1칸 벽(안쪽 벽) | 비행 중 벽 칸으로 이동 성공(`p.tx`가 벽 칸)·반대편 통행 칸으로 빠져나감; 2.0s 종료 때 벽 위면 통행 칸으로 착지; 맵 테두리 밖 칸은 못 들어감 |
| speed | 0.5초 이동 거리 vs 기본 | 비율 1.8±0.15 · 3.0s 후 원복 |
| star | 총알 1발 + 0.8칸 경찰 | 총알 무효·경찰 1칸 밀림·`stun 1.0`; 2.5s 후 원래대로 |
| jump | 정면 1칸 벽, 그 너머 통행 | 2칸 이동 성공(중간 벽 무시)·착지 반경 경찰 `stun 0.8`; 미니는 `stun` 0 |
| heart | ① `G.hp=2` ② `G.hp=3` + 반경 경찰 | ① `hp==3`·`healUsed==true`·`updateHUD` 반영 ② 반경 2.5칸 경찰 `stun≈2.0`; 재발동(쿨 후)에도 회복 없음 |
| bolt | 반경 2.0칸·2.5칸 경찰 | 2.0칸 경찰 `stun≈2.5`, 2.5칸 경찰 무영향 |
| flame | 정면 2칸 경찰 | `G.sk.speed>0`·`speedMul==1.5` 2.5s; 경찰 1칸 밀림·`stun 1.5` |
| vine | 정면 부채꼴 3명 경찰 | 가까운 2명 `stun≈3.0`, 3번째 0, 대상 위치 불변(끌어당김 0) |
| water | 정면 2칸 경찰(벽 뒤) | 2칸 밀림(벽이면 벽 앞까지)·`stun 1.5` |
| saber | 정면 경찰 + 정면 총알 | 경찰 2칸 밀림·`stun 2.0`; 총알 제거 |
| dash | 통로 4칸, 경로 경찰 | `p.tx` +4칸(또는 벽 앞까지)·경로 경찰 1칸 밀림·`stun 1.0`·쿨 6 |
| glide | 벽 + 진흙(무궁화) | 2.5s 비행 벽 통과; 무궁화에서 `pass>0`·`mugBlock` 무시 |
| lasso | 3.0칸·3.4칸·4.0칸 경찰 | 가까운 2명 `stun≈3.0`, 4.0칸 0 |
| jet | 정면 2칸 경찰 + 앞 벽 | 1.5s 비행(벽 통과)·정면 경찰 `stun≈2.0` |
| yodel | 속도 측정 + 무궁화 진흙·낙엽 | 3.0s ×1.5; 무궁화 진흙에서 `mugSpeedMul` 0.55 아님(1)·낙엽 `noise` 증가 0 |
| tele | 후보 칸 있는 맵 | `G.sk.tpUses` 2→1→0, 3번째 실패(쿨 0이어도 횟수 소진)·착지 `canWalk`·모든 경찰과 거리 ≥2·`G.safe>0`; 후보 없으면 발동 실패·횟수·쿨 불변 |

- [ ] **쿨타임 공통**: 발동 직후 재탭 → 무효(토스트·`SFX.tick`)·`cd` 불변. `cd`가 0 되면 `.ready`·재발동. 21종 전부 `cdMax` = §2-6 표 값(미니는 ×1.5 반올림).
- [ ] **1판 리셋**: 스킬 쓰고 `startLevel` 재시작 → `cd 0`·`uses 0`·`tpUses` 복원·효과 타이머 0.
- [ ] **미니 약화**: 카테고리별 대표 1종 이상(또는 21종 전부) 풀 vs 미니의 지속·범위·쿨 차이 실측(§2-3 미니 칸).
- [ ] **픽/볼륨·VFX**: 발동 시 `G.sk.fx` 또는 효과 상태 존재, 완료 후 정리(누수 0).

### D. 무궁화 호환 (§3-4 그대로)
- [ ] 스킬 없음: look 중 이동 → `m.caught++`(회귀 0)·`MUG.*` 수치 불변·기믹 7종 그대로.
- [ ] 이동형 4종(repulsor·dash·jump·tele): `phase`를 `look`/`warn`/`peek`로 강제 → 발동 실패·쿨 0 유지·플레이어 좌표 불변·토스트 문구. `chant` → 이동 성공.
- [ ] 안 보임 2종(smoke·star): `mugHide>0` 동안 look 중 이동 → `m.caught` 불변; `mugHide` 만료 후 같은 조건 → `m.caught++`.
- [ ] 방패(shield): `mugShield=1` 후 look 중 이동 → `m.caught` 불변·`mugShield==0`·후퇴 0·`G.safe>=1.3`·기믹 `m.shield` 값 유지; 다음 look 걸림 → 평소대로 `m.caught++`. 5초 지나면 방패 소멸.
- [ ] 술래 멈춤 9종: 발동 후 2.0s 동안 `m.ct` 증가 0(Δ<0.02), 이후 증가 재개; 9종 각각 `lookHold` 값(§3-2) 확인.
- [ ] 속도(3종)·기믹 무시(fly·glide): `mugSpeedMul()`·`mugBlock()`(닫힌 게이트·콘 칸)·`noise` 실측.
- [ ] 아빠 술래(`startMugunghwa(true)`)에서 `mugPress`·`dadLook`·`dadCool` 그대로·스킬 발동 예외 0.

### E. 모드별
- [ ] **좀비**: `startZombie(0,{seed})` → 좀비 1.5칸에 `bolt` → `stun 2.5`·2.5초간 이동 0·물림 0·감염원 아님(`zombieTick` 실측). `shield` 켠 채 접촉 → 물림 0·하트 불변·좀비 밀림. 일반 경찰 `stun` 중 사격 0.
- [ ] **도둑 잡기**: `ext.look.police=poke.pika` 전체 → `startHunt(0)` → `#skill` 표시→bolt `#act`(호루라기) 위. 발동 → 반경 도둑 `freeze>0`·`hidden==false`; `dc.sky`는 `scan`(반경 5.5칸 `freeze 2.0`). `G.wcd`·호루라기 규칙 불변.
- [ ] **미로**: 미로 경찰 `stun` 중 `mazeCaught` 0; 잡힘 → `resetSkillFx` 후 정상.
- [ ] **플레이 18단계**: 1·18단계 클리어 회귀(스킬 미사용/사용 각각), 별·코인·스티커 동일.

### F. UI · 멀티터치 · 겹침 (§5-6 그대로)
- [ ] `#skill` 크기·원형·위치(5모드 × 2뷰포트)·겹침 0·화면 밖 0·가로 넘침 0.
- [ ] 상태 4종(숨김/준비/쿨/미니) 스크린샷·DOM 클래스·숫자·`--cd` 실측.
- [ ] `#skill` + `#dU`(D-pad)·조이스틱 동시 터치 → 스킬 발동·이동 동시 성공.
- [ ] `#lookSkillBadge`: `#lookPrev` 아래 존재·4상태 문구·`세트 완성까지 N부위 남음!`·빠진 슬롯 칩·달성 토스트·`aria`/`role=status`.
- [ ] 도움말 문구·로비 `#skinBar` 회귀 0.

### G. 버전 · 저장 · 오프라인
- [ ] `APP_VER==='v2-10'` · `#verBadge`/`#verBadgeGame` 텍스트 `v2-10`·`pointer-events:none`·겹침 0(전 모드).
- [ ] `sw.js` `CACHE_NAME==='police-thief-v2-10'`·프리캐시 7항목·`cache.addAll` 미사용. 옛 `police-thief-v2-9` 캐시 심고 설치 → activate 뒤 v2-10만.
- [ ] 오프라인 S1(온라인 1회 → 오프라인 루트 200 text/html·로비·**오프라인 스킬 발동 1회**)·S2(`?test=1`)·S3b(캐시 비움 → 오프라인 카드 `🔄 다시 시도`).
- [ ] 저장: 스킬 사용 후 새로고침 → `SAVE` diff 0(스킬·쿨 저장 없음), `ext.look` 유지 → 같은 스킬 버튼 다시 열림.

### H. 성능
- [ ] 좀비 8+일반 4, 스킬 발동(quake·shield) 중 `update+draw` 평균 ≤4ms·rAF 간격 중앙값 ≤20ms.
- [ ] `resolveSet` 캐시 계산 1회·프레임 중 룩 합성 0회.

### 스크린샷 (필수, 저장소 밖 폴더, 커밋 금지, REPORT에 경로)
폰 390×844 · 태블릿 1024×768:
1. **스킬 버튼 상태 4종**: 숨김(세트 없음) · 풀세트 준비(`.ready` 반짝) · 쿨타임 원형 게이지(`.cooling`+숫자) · 미니(점선+`미니` 태그) — 버튼 클로즈업 포함.
2. **스킬 21종 각각 발동 순간 1장(폰)** — 카툰 VFX가 보이게(대상 경찰·좀비 포함). 태블릿은 카테고리별 대표 7장(마블·DC·마리오·포켓몬·건담·토이스토리·기본/세트 없음 비교).
3. **꾸미기 배지 3상태**: 풀세트(`✨ 완전 세트!`/`🎉 풀세트!`) · 미니(`미니 세트 · 1부위 더 맞추면 풀세트!`) · 크로스오버(`세트 완성까지 2부위 남음!` — TASK 006 크로스오버 조합으로).
4. **무궁화**: 술래 멈춤(💫) · 안 보임(look 중 이동 안 걸림) · 방패 1회 막음 — 각 1장.
5. **모드별**: 도둑 잡기에서 경찰 룩 스킬(bolt) · 좀비 모드에서 좀비 기절 · 미로에서 대시/비행(벽 통과).
6. **멀티터치**: D-pad/조이스틱을 누른 채 `#skill` 동시 입력 장면(가능하면 두 손가락 터치 이벤트로).
7. **버전 배지 v2-10**(로비·게임) · **오프라인 v2-10 스킬 발동** 1장.
8. **전/후 비교**(같은 1단계·같은 룩): 스킬 없는 상태(버튼 숨김) vs 세트 완성(버튼 표시).

### Git · 보고
- 작업 브랜치 `claude/task-<TASK.md 커밋 해시 7자리>`에서만 커밋. **`main` push/merge 금지**(한 실장 검수 후 머지·배포).
- 커밋 메시지 `TASK 007: <한 줄 요약>`. 단계별 여러 커밋 OK(① 판정 엔진+버튼+공용 메커니즘 → ② 스킬 21종 → ③ 무궁화·모드 변환 → ④ 검증·REPORT).
- 결과는 `REPORT.md`에 `항목 | 결과 | 실측 근거` 표로, `PROPOSALS.md` 갱신, `CLAUDE.md`에 스킬 시스템(`SKILLS`·`SKILL_OF`·`resolveSet`·`G.skill`·`G.sk`·`stun`·`#skill`·`#lookSkillBadge`·`__game` 추가 목록·캐시 `police-thief-v2-10`·시간술사 금지) 적기.
- `REPORT.md` '남은 결정'에 실기기(갤럭시 탭) 미확인 항목과 보스가 실기기에서 다시 볼 것(스킬 버튼 크기·손맛, 각 스킬 VFX·효과음, 무궁화 변환의 재미·밸런스, 미니 세트 약화 정도) 적기.

---

## 8. 우선순위 (시간이 부족하면 이 순서 — 단, §1-6·§5-6·§7 A/B/G는 전부 필수)

1. **세트 판정 엔진 + `#skill` 버튼 + 공용 메커니즘(`stun`·`skPush`·`skInvuln`·`skStealth`·`skTick`) + `#lookSkillBadge`**.
2. **스킬 21종 전부 동작**(수치는 §2-3·§2-6 표 그대로) — 마블 4 → 포켓몬 4 → DC 3 → 마리오 3 → 건담 3 → 토이스토리 4 순.
3. **무궁화 변환(§3)** — 술래 멈춤·안 보임·방패·속도·기믹 무시·이동형.
4. **도둑 잡기 변환(§4)**·좀비 검증.
5. **verify-task007.js + 스크린샷 + REPORT/PROPOSALS/CLAUDE**.

## 9. 보스가 정해 주면 좋을 것 (참고 — 이번 발주는 아래 기본값으로 진행)

1. **미니 세트 = 약화 스킬**(같은 캐릭터 3부위, 지속 약 절반·쿨 1.5배). 카테고리(테마) 혼합 3부위 보너스 없음.
2. **스킬은 피해 없음**(기절·밀침·은신·속도·이동만) — 별·코인·스티커·성공/실패 규칙 불변.
3. **상점 스킨(`ext.look=null`)·기본 세트(`basic.thief/police`)는 스킬 없음** — 꾸미기에서 캐릭터 세트를 고르면 열림.
4. **스킬 쿨·사용 횟수는 저장하지 않음**(한 판마다 리셋, 새 저장 필드 0).
5. **무궁화에서는 경찰 대신 술래를 멈추거나 안 보이게 하는 식으로 변환**(§3).
6. **후속 제안(PROPOSALS)**: 세트 스티커·도감, 스킬 강화(코인), 테마 3부위 패시브, 스킬 사용 횟수 스티커, 아빠 술래 전용 스킬.

---

## 10. 부록 — 21종 스킬 한눈에 (요약)

| # | 스킬 id | 아이콘·이름 | 프리셋(스타일) | 한 줄 효과(풀세트) | 쿨 | 무궁화 | 도둑 잡기 |
|---|---|---|---|---|---|---|---|
| 1 | `shield` | 🛡️ 별 방패 | marvel.star (별 방패 솔저) | 3초 무적+총알 반사(쏜 경찰 1초 정지)+닿은 경찰 2칸 밀침·1.5초 정지 | 8 | 방패 1회(5초) | 탐지 파동 2초 |
| 2 | `web` | 🕸️ 거미줄 | marvel.spider (레드·블루 거미줄) | 앞 4칸 부채꼴 모두 3.5초 묶음 | 8 | 술래 멈춤 2.5초 | 앞쪽 도둑 3.5초 정지 |
| 3 | `repulsor` | 🚀 리펄서 부스터 | marvel.iron (레드·골드 아머) | 3칸 순간 대시+경로 경찰 1칸 밀침·1.5초 정지 | 7 | chant만 2칸 대시 | 3칸 대시 |
| 4 | `quake` | 💥 쿵쾅 점프 | marvel.giant (초록 파워 거인) | 반경 2.5칸 2.5초 정지+1칸 밀침 | 9 | 술래 멈춤 2초 | 반경 2.5칸 2.5초 정지 |
| 5 | `smoke` | 🦇 연막탄 | dc.bat (박쥐 망토 히어로) | 3.5초 은신(시야 차단) | 10 | 안 보임 2.5초 | 탐지 파동 2초 |
| 6 | `fly` | 🕊️ 하늘 비행 | dc.sky (하늘 히어로) | 2초 벽 1칸 통과 비행 | 10 | 기믹 무시 2초 | 2초 벽 통과 |
| 7 | `speed` | ⚡ 초스피드 | dc.speed (번개 스피드 러너) | 3초 이동 ×1.8 | 8 | 2.5초 ×1.5 | 3초 ×1.5 |
| 8 | `star` | ⭐ 무적 별 | mario.red (빨간 모자 배관공) | 2.5초 무적+닿은 경찰 1칸 밀침·1초 정지 | 9 | 안 보임 2.5초 | 탐지 파동 2초 |
| 9 | `jump` | 🦘 슈퍼 점프 | mario.green (초록 모자 형제) | 정면 2칸 점프(중간 장애물 무시)+착지 0.8초 정지 | 7 | chant만 2칸 점프 | 2칸 점프 |
| 10 | `heart` | 💗 하트 힐링 | mario.princess (분홍 왕관 공주) | 하트 +1(1판 1회) 또는 반경 2.5칸 2초 매혹 | 12 | 술래 멈춤 2초 | 반경 2.5칸 2초 정지 |
| 11 | `bolt` | ⚡ 10만볼트 | poke.pika (노란 번개쥐) | 반경 2.2칸 2.5초 전기 정지 | 8 | 술래 멈춤 2.5초 | 반경 2.2칸 2.5초 정지 |
| 12 | `flame` | 🔥 불꽃 추진 | poke.dragon (주황 불꽃 날개룡) | 2.5초 ×1.5+앞 3칸 1칸 밀침·1.5초 정지 | 9 | 2.5초 ×1.5 | 2.5초 ×1.5+앞쪽 정지 |
| 13 | `vine` | 🌿 덩굴채찍 | poke.seed (민트 씨앗) | 앞 4칸 부채꼴 최대 2명 3초 묶음(끌어당김 없음) | 8 | 술래 멈춤 2초 | 앞쪽 2명 3초 정지 |
| 14 | `water` | 💧 물대포 | poke.turtle (파란 꼬마 거북) | 앞 3칸 2칸 밀침+1.5초 정지 | 8 | 술래 멈춤 2초 | 앞쪽 1칸 밀침·1.5초 정지 |
| 15 | `saber` | ⚔️ 빔 사버 | gundam.v (V-핀 건담) | 앞 3칸 2칸 밀침+2초 정지+총알 제거 | 9 | 술래 멈춤 2.5초 | 앞쪽 2명 1칸 밀침·2초 정지 |
| 16 | `dash` | 🔺 고속 기동 | gundam.red (레드 에이스) | 4칸 순간 대시(무적)+경로 경찰 1칸 밀침·1초 정지 | 6 | chant만 3칸 대시 | 4칸 대시 |
| 17 | `glide` | 🪽 날개 활공 | gundam.wing (골드 윙 건담) | 2.5초 벽 통과+기믹 무시 활공 | 11 | 기믹 무시 2.5초 | 2.5초 벽 통과 |
| 18 | `lasso` | 🪢 올가미 | toy.cowboy (카우보이 보안관) | 반경 3.5칸 최대 2명 3초 묶음 | 8 | 술래 멈춤 2.5초 | 반경 3.5칸 2명 3초 정지 |
| 19 | `jet` | 🚀 제트 활공 | toy.ranger (스페이스 레인저) | 1.5초 활공+앞 3칸 2초 눈부심 정지 | 11 | 술래 멈춤 2초 | 앞쪽 2초 정지+1.5초 벽 통과 |
| 20 | `yodel` | 🎵 요들 부스트 | toy.cowgirl (카우걸) | 3초 ×1.5+낙엽 소리 무시 | 8 | 3초 ×1.5+진흙·낙엽 무시 | 3초 ×1.5 |
| 21 | `tele` | 🛸 크레인 텔레포트 | toy.alien (3눈 우주인) | 안전한 칸으로 뿅(1판 2회)+1.2초 안전 | 6 | chant만 앞 2칸 뿅 | 가장 가까운 도둑 옆으로 뿅 |

- **총 21종**(기본 2 프리셋 제외) · **세트 판정 4단계**(완전 세트 / 풀세트 / 미니 세트 / 크로스오버) · **모드 변환 5종**(플레이·미로·도둑 잡기·좀비·무궁화) · **효과음 24개**(스킬 21 + `skUnlock`·`skMiniSfx`·`skLocked`) · **새 저장 필드 0**.
