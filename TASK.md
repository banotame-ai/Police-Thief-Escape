# TASK.md — 현재 발주서

발주자: 한 실장(Pickle) · 검수: 한 실장
대상 저장소: `banotame-ai/Police-Thief-Escape` (루트 `index.html` 단일 파일 앱, 배포 https://banotame-ai.github.io/Police-Thief-Escape/)
이전 발주: `TASK-005-done.md` (TASK 005 — D-pad 톡=한 칸·길게 연속 + 조이스틱 감도 3단계 + 무궁화 패턴·깃발길 기믹 + 좀비 피하기 · SW v2-8, 완료·머지 `6299d6c`)

---

## TASK 006 — 🎨 도트 아트 세부화 리디자인 + 🧩 캐릭터 꾸미기(프리셋 23종 + 6부위 파츠 커스터마이저) + 화면 버전 배지 `v2-9` + 좀비 초기 스폰 거리 밸런스 (SW v2-9)

### 왜 · 보스 지시 (2026-12-26 21:01~21:06, 시간 순 — 모두 반영)
1. 21:01 — **"경찰과 도둑의 도트를 조금더 세부화해서 디자인 조금더 예쁘게 가능??"** → A. 도트 아트 세부화 리디자인.
2. 21:02 — "경찰 도둑의 케릭터 디자인으로 **마블, DC케릭터, 마리오, 포켓몬** 케릭터도 넣어줘" → B. 프리셋 스킨.
3. 21:05 — "케릭터를 **내가 꾸밀수 있게** 해도 재밋겠다. **머리, 상의, 하의, 신발, 악세사리(모자, 날개, 지팡이, 무기 등 손에 드는것)** **건담**도 넣어줘" → B. 6부위 커스터마이저 + 건담 카테고리.
4. 21:05 — "**다른것들도** 머리 상하의 신발 악세서리로 **다양하게** 만들어줘" → B. 파츠 풀을 카테고리 한쪽에 치우치지 않게 전 카테고리 골고루.
5. 21:06 — "예를들면 **토이스토리** 케릭터도 추가해둬" → B. 토이스토리 카테고리(프리셋 + 파츠).
6. 한 실장 숙제 2건(동시 반영) — C. 화면 내 **버전 배지 `v2-9`** 상시 노출, D. **좀비 피하기 초기 스폰 거리 밸런스**.
7. **비주얼만 바꾼다.** 히트박스·이동 판정·D-pad 톡=1칸 조작감·조이스틱 감도·게임 룰(무궁화·좀비·미로·도둑 잡기)·저장 데이터는 **100% 그대로**.

### 기준 상태 (main `6299d6c` — 이 상태에서 작업)
- 기준 커밋: **`6299d6c`** (merge claude/task-f7d06c9, TASK 005 머지, SW v2-8). 작업 시작 시 `git log --oneline -1` 확인.
- `sw.js` 10행 `CACHE_NAME = 'police-thief-v2-8'` → 이번에 **`police-thief-v2-9`**.
- `index.html` 2,154행. (아래 줄 번호는 `6299d6c` 실측 — 작업 후 달라지므로 **id·함수명·상수명**으로 찾는다.)
- 이전 발주서는 `TASK-005-done.md`로 보존돼 있다.
- 6세 수호가 갤럭시 폰(390×844)·태블릿(1024×768)에서 직접 보고 만진다. 결과물은 "한눈에 누구인지 알아보고, 귀엽고, 선이 또렷한" 카툰 도트여야 한다. 무섭거나 잔인한 표현 0.

#### 지금 도트가 이렇게 그려진다 (실측 — 이 상태를 바꾼다)
- **도트 도구**: `mk(w,h,fn)`(canvas 생성) · `R(g,col,x,y,w,h)`(1px 채우기) · `spr(rows,pal)`(문자열 행 배열 → 문자 1개 = 도트 1개, `pal[ch]` 색, 없는 문자는 투명) — 932~935행.
- **캐릭터 스프라이트는 12×14 도트 2프레임뿐**이다: `THIEF_A/B`(938~939행)·`NINJA_A/B`(942~943행)·`GOLD_A/B`(946~947행)·`COP_A/B`(949~950행)·`CYBER_A/B`(953~954행)·`DET_A/B`(957~958행). `A`=정지, `B`=걷기(아래 2행 다리만 다름). `PAL`(936행) 공통 12색 평면 팔레트(명암·외곽선·하이라이트 없음, 단일 색 면).
- `SKIN_DEFS`(961~971행) — 도둑 3종(`classic`·`ninja`·`golden`) + 경찰 3종(`classic`·`cyber`·`detective`), 각 `{name,price,desc,rows:[A,B],pal,aura?,fxName?}`. `SPR.thief[id]`/`SPR.cop[id]`(973~975행)에 `spr()` 결과 2장이 들어가고 `framesFor(kind,id)`(980행)로 꺼내 쓴다. `SPR.box`=상자(12×10).
- **좀비 경찰**: `ZOMBIE_PAL`(민트/연두)·`ZCOP_A/B`(978행) — 경찰 `COP_A`를 재색칠하고 모자 1행만 바꾼 것 + `SPR.zombie`(979행). `drawZombie`(1965~1977행)가 민트 팔 2개·기울임·홀짝 hop·`morph` 변신 연출을 그린다.
- **무궁화 술래**: 지금은 **경찰 스프라이트를 그대로 확대**해서 쓴다 — `drawMug`(1898행) 안에서 `framesFor('police',skinOf('police'))`를 `s=max(1.5,min(2.2,40/T+1))`, `cw=T*.75*s`, `ch=T*.875*s` 크기로 그리고 위에 이모지(🙈/😜/❓/😠/👀/❗)만 얹는다. **전용 '무궁화 인형' 스프라이트는 아직 없다.**
- **그리는 크기**: `draw()`(1980행)가 `imageSmoothingEnabled=false`(도트 또렷)로 켠다. 캐릭터 `cw=TS*.75, ch=TS*.875`(TS: 폰 41 → 30.75×35.9 CSS px, 태블릿 64 → 48×56) — 12×14 도트가 2.56~4배로 커진다. 발밑 그림자는 `cx.ellipse(…, rgba(0,0,0,.25))` 타원 1개(경찰 2022행·플레이어 2042행·무궁화 1912·1920행·좀비 1966행·콘 1870행). 스킨 장식 `drawAura`(1956행: 닌자 머플러·황금 후광·사이버 네온 고리·탐정 돋보기)는 스프라이트 위에 따로 그린다 — **유지**.
- **타일·벽·소품 전부 16×16**: `floorTile(a,b)`(986행 — 단색 + 점 3개 + 위/왼 1px 선)·`wallTile(base,top,line)`(987행 — 벽돌 줄 4개 + 세로줄 6개)·`THEME`(989~995행) 6종(`in` 감옥 · `maze` 미로 · `sewer` 하수도 · `night` 밤 골목 · `port` 항구 · `out` 놀이터 — 각 `f[0]`,`f[1]` 체크무늬 바닥 + `w` 벽 + `bg`). `TILE`(998~1008행): `door` A/B/C(996행 `doorTile(col)`), `key` a/b/c(997행 `keyTile(col)`), `exitC`(빨간 불 출구), `exitO`(초록 열린 문), `bush`(덤불), `gem`(보석), `item`(도구 상자), `stA`/`stB`(미션 기계), 그리고 `SPR.box`(엄폐 상자).
- **무궁화(🎡 놀이터) 기믹**: 대부분 **벡터 도형 + 이모지**다 — `drawMugGim`(1874행): `M` 진흙=rrect(둥근 사각형) 2겹+거품 원, `R` 낙엽=🍂·🔔 이모지, `B` 부스터=rrect+⏩, `S` 방패=반투명 원+🛡️, `X` 엄폐=상자(12×10), `G` 바리케이드=점선 사각형+🚧+남은 시간 링, `C` 콘=`drawCone`(1870행) 벡터 삼각형, 깃발=🚩 이모지, 덤불=`TILE.bush`. 도넛 🍩·바나나 🍌·미니맵 점도 이모지/도형.
- **상점·로비 미리보기**: `renderShop`(1543~1561행)과 `updateLobby`의 `#skinBar`(1532~1537행)가 `framesFor(...)[0].toDataURL()`을 `<img>`(`image-rendering:pixelated`)로 띄운다 → 합성 캔버스를 그대로 쓰면 자동 반영된다.
- **로비**: `.lobby-btns`(381~391행) 9개 버튼(`#tStart`·`#tHunt`·`#tMaze`·`#tZombie`·`#tStk`·`#tPlay`·`#tShop`·`#tHelp`·`#tCont`), `.skinbar`(392행). 상단 `.topbar`(372~377행: 코인·별·📲·소리).
- **HUD**: `#hud`(346~363행) — `#mis`·`#tb`(🏠↩️💾🔊)·`#bBright`·`#lvname`·`#coinHud`·`#hp`·`#fx`·`#pad`·`#right`·`#mugLook`. `#hud.mug`은 `#mis,#hp,#right,#fx,#bBright`를 숨긴다. **버전 표시는 아직 없다.**
- **좀비 스폰**(`startZombie` 1241~1255행, `ZOMBIE` 1233행): `ZOMBIE.minDist=6`. 좀비는 시작점 **경로 거리** `≥ max(6, round(maxd*.4))`(부족하면 `≥6`), 일반 경찰은 `경로 ≥6 && 맨해튼 |dx|+|dy| ≥4`인 칸에서 출발한다(부족하면 `copPass` 아무 곳으로 이동). **직선(유클리드) 거리 조건은 없다.**
- **저장**: `SAVE` 최상위 12필드 + `SAVE.ext`(752~769행): `{v, stk, cnt, mg, opt:{bgm,pad,joySens}, zombie:{best,plays}}`. `normExt()`(756~769행)가 잘못된 값을 기본값으로 정리한다.

### 건드리면 안 되는 것 (회귀 0)
- **`/*LEVELS*/`~`/*END*/` 18단계 데이터 한 글자**(435~717행 부근) — 절대 수정 금지.
- `SKIN_DEFS` 객체의 **id·name·price·desc·aura·fxName 텍스트**와 6종 키 구성(`classic,ninja,golden` / `classic,cyber,detective`) — 그대로. `SAVE.skin`/`SAVE.skins` 의미·값 이름 그대로(상점 유료 스킨 6종은 계속 상점에서 사고 입는다).
- `SAVE` 최상위 12필드(`unlocked, stars, snd, cur, coins, inv, skins, skin, hunt, maze, fc, hint`) 이름·의미·기본값. `ext`의 기존 키(`v, stk, cnt, mg, opt.bgm, opt.pad, opt.joySens, mg.diff, zombie.best, zombie.plays`) 이름·의미·기본값. **새 데이터는 `SAVE.ext` 안에만 더한다.**
- 이동·판정 엔진: `pickStep`·`stepPlayer`·`setDir`·`DPAD`·`PAD`·`JOY_SENS`·`KEYMAP`·`held`·`whistle`·`actPress`·`setActFace`·`#act`·`clearPad`·`canWalk`·`copPass`·`opaque`·`bfs`·`pathTo`·`HIT_R`·`CATCH_R`·`HURT_T`·`ITEMS`·`TASKS`·`STICKERS`·`BGM`·`SFX`·`MUG`·`MUG_PATTERNS`·`MUG_W`·`MUG_GIMMICK`·`MUGUNGHWA.map`·`MAZES`·`ZOMBIE`의 기존 키 값(속도·수·need·infectR·biteR·safe·freeze 등)·좀비 감염/물림/승리/패배 규칙·무궁화 패턴 타이밍·기믹 판정(`mugBlock`·`mugSpeedMul`·`mugCatch`·`mugTick`·`mugGimTick`)·`drawMini`(색 점 규칙)·미니맵.
- `sw.js` 로직(설치·HTML network-first 3초 타임아웃·폴백·오프라인 카드·`cache.addAll` 미사용·`PRECACHE` 7항목) — **`CACHE_NAME`만 `police-thief-v2-9`**.
- 아이콘·`manifest.webmanifest`·`lobby-hero.jpg`·`📲 앱 설치` 흐름. **새 이미지 파일·CDN·외부 폰트·외부 요청 0**(도트는 전부 코드로 그린다).
- `tests/verify-task001~005.js`는 수정하지 않는다(새 `tests/verify-task006.js`를 만든다). `tests/check-maps.js` 그대로.

---

## A. 🎨 도트 아트 세부화 리디자인 (오프라인 100% · 외부 이미지 0)

**목표:** 지금은 12×14·16×16 평면 도트라 작고 밋밋하다 → **도트 밀도를 2배로 올리고**, 외곽선·2~3단 명암·하이라이트·눈빛·볼터치·포인트 픽셀을 넣어 "예쁜 카툰 도트"로 다시 그린다. **그리는 방식·좌표·판정은 그대로 두고 그림만 바꾼다.**

### A1. 해상도·공통 규칙
1. **격자**: 캐릭터·무궁화 인형·소품 = **24×28 px 권장(최소 20×24, 현 12×14의 2배)**. 타일·벽·문·열쇠·탈출구·덤불·보석·기계·상자·기믹 = **32×32**(현 16×16의 2배). `spr(rows,pal)`/`mk(w,h,fn)`/`R`를 그대로 쓰거나 확장해 만든다.
2. **명암 규칙**: 모든 캐릭터·소품에 ① 1px **외곽선**(진한 남보라 `#1d2a44` 계열 또는 기존 `k` `#1b1b22`, 배경색과 구분되게) ② 밝은 면→기본색→그늘 **2~3단 명암** ③ **하이라이트 1~3px**(머리·모자·금속·눈동자) ④ **눈빛**(흰 점 또는 반짝 1px, 눈동자 2px 이상) ⑤ **볼터치**(분홍 2px) ⑥ **포인트 픽셀**(단추·배지·별·단풍·꽃).
3. **발밑 그림자**: 지금 `cx.ellipse` 타원은 유지하되, 캐릭터 도트 아래쪽(마지막 1~2행)에 발밑 어두운 픽셀을 넣어 접지감을 준다(그림자가 캐릭터 바깥으로 넘쳐 옆 칸을 가리지 않게).
4. **외형 계약 유지**: 캐릭터·좀비·무궁화의 **그려지는 박스 크기(`cw`,`ch`)·중심 좌표·flip·회전·alpha·aura·말풍선·이름표 위치는 그대로**. 스프라이트 프레임 배열은 **`[0]=정지, [1]=걷기`** 의미 유지(`SPR.*[id]`, `framesFor()` 계약). 걷기 프레임은 다리·팔·보따리·망토 흔들림이 한눈에 다르게. (프레임을 4장으로 늘려도 되지만 `[0]`/`[1]` 의미와 기존 인덱싱은 유지.)
5. **팔레트**: 스킨별 팔레트를 확장(각 10~16색: 밝음/기본/그늘/외곽선/포인트). 색은 기존 스킨의 인상을 유지하되 쨍하고 귀엽게. `PAL`·`SKIN_DEFS` 텍스트(이름·가격·설명)는 그대로.

### A2. 대상 (전부 다시 그린다)
| 대상 | 지금 | 바꿀 그림 |
|---|---|---|
| **도둑 `classic`(수호의 도둑)** | 12×14·단색 면·모자/눈가리개만 검정 | 24×28: **줄무늬 티**(흰·남색 가로줄 + 주름 명암), **빨간 띠 도둑 모자** 또는 **눈가리개**(한쪽 눈 반짝이는 큰 눈), **보따리**(등에 멘 자루·매듭·하이라이트), 웃는 입·볼터치, 남색 바지·운동화, 걷기 프레임 2종 |
| **경찰 `classic`** | 12×14·파란 덩어리 | 24×28: 남색 제복+**금별 배지**·**은색 단추**·**벨트 버클**·**호루라기/호출기**(가슴·허리 디테일), 챙 있는 모자+모자 배지, 큰 눈·시선(앞을 보는 눈동자), 콧수염 대신 6세용 귀여운 얼굴, 걷기 프레임 |
| **상점 스킨 4종**(`ninja`·`golden`·`cyber`·`detective`) | 12×14 | 위와 같은 24×28 밀도로 전부 리디자인(닌자: 두건 안 눈 반짝+빨간 머플러, 황금: 왕관 보석+금빛 명암, 사이버: 네온 회로+바이저 눈빛, 탐정: 체크 모자+돋보기). `aura` 연출(`drawAura`) 유지 |
| **좀비 경찰** | `COP_A` 재색칠+모자 1행 | 24×28: **파스텔 민트·라벤더** 톤(피부 민트 `#a8f0b8`, 옷 민트/연두, 그늘 라벤더 `#b7a8ff`), **삐뚤어진 모자**(꺾인 챙·찢긴 자국), **반짝이는 큰 눈**(흰 별 모양 반짝이), 볼터치, 혀 살짝·웃는 입(무섭지 않게), 두 팔 뻗은 포즈·기울임·홀짝 hop·`morph` 연출은 기존 `drawZombie` 그대로. 유혈·공포 표현 0 |
| **🆕 무궁화 인형(영희풍)** | 없음(경찰 스프라이트 확대) | **새 전용 스프라이트** — 귀여운 로봇/인형 소녀: **머리핀(무궁화 꽃)**, 양갈래 머리, **주름 치마**(분홍/주황+명암), 리본, 흰 양말·빨간 구두, 둥근 얼굴·볼터치. **돌아볼 때 표정 변화** 프레임: ①등 돌림/눈 감음(chant·cool — 기존 🙈 자리) ②놀람(warn·peek) ③노려보기/눈 크게(look — 기존 👀·😠 자리) ④윙크(fake — 기존 😜 자리) ⑤갸웃(pause — 기존 ❓ 자리). 도트 권장 24×32~24×36(치마·머리핀 높이 포함), 지금 술래 박스(`cw=T*.75*s`, `ch=T*.875*s`, 중심 `tx,ty`, 기존 `s=max(1.5,min(2.2,40/T+1))`) 안에 발이 같은 바닥선에 닿게. **경찰 스킨·커스텀 룩과 무관**(아빠가 술래 모드 `m.dad`에서도 같은 인형 표시 — 기존 동작 유지). 기존 이모지 배지(❗/😜/❓)는 유지해도 되고 도트 표정으로 대체해도 됨(REPORT에 어느 쪽인지) |
| **바닥 6테마** (`THEME` f[0]/f[1]) | 16×16 단색+점3 | 32×32: **`out` 놀이터 = 잔디**(풀잎 결·작은 꽃·진한 풀 그늘), **`in` 감옥 = 돌바닥**(이음줄·금 간 자국), **`maze` 미로 = 보라/남색 타일**(네모 테두리·별 픽셀), **`sewer` = 젖은 벽돌+물때**, **`night` = 아스팔트**(자갈 점·달빛), **`port` = 부두 나무 판자+모래·흙**. `f[0]`/`f[1]` 두 변형의 밝기·무늬 차이를 유지해 **이동 칸(체크무늬)이 구분**되게 |
| **벽 6테마** (`THEME` w) | 16×16 벽돌 줄 | 32×32: 위 하이라이트·아래 그림자·이음줄 명암·포인트(이끼·균열·못). `out`은 **나무 울타리/흙벽**, `night`은 붉은 벽돌, `port`은 파란 철판/컨테이너, `in`·`maze`·`sewer`은 각 테마 벽돌·차단 문양 |
| **소품 `TILE`** | 16×16 | 32×32: 문 A/B/C(빨강·파랑·보라 열쇠 색과 맞춘 자물쇠·경첩·명암), 열쇠 a/b/c(반짝 하이라이트), `exitC`(빨간 경광등 출구), `exitO`(초록 문+화살표·빛), `bush`(잎 3단 명암+꽃·열매), `gem`(보석 면 3색+반짝), `item`(리본 상자), `stA`/`stB`(미션 기계: 화면·버튼·완료 ✅), `SPR.box`(엄폐 상자 24×20 — 판자·테이프·눈 구멍) |
| **기믹 7종** (`drawMugGim`/`drawCone`) | 벡터·이모지 | **도트로 교체**(32×32 권장, 수치는 `T`에 맞춰 스케일): `M` **진흙** — 갈색·흙빛 3단 웅덩이+거품(기존 반짝 거품 유지), `R` **낙엽** — 도트 낙엽 더미(🍂 대체)+딸랑 종(깜빡임 유지), `G` **바리케이드** — 닫힘: 빨간 차단봉·노랑 검정 줄무늬·경고등(🚧 대체), 열림: 통로 점선 + 닫히기 .6초 전 빨간 깜빡임 · **남은 시간 링 유지**, `C` **콘** — 도트 삼각 콘+흰 띠+그림자(왕복 위치·점선 경로 유지), `B` **부스터** — 도트 패드+⏩ 화살표(깜빡임 유지), `S` **방패** — 도트 방패+광택(획득 후 숨김 유지), `X` **엄폐 박스** — 리디자인 상자, **🚩 깃발** — 도트 깃발+깃대(깃발 흔들림 2프레임, 반짝), **덤불** — 리디자인. **색 신호(위험 빨강/안전·성공 초록)와 기능 표시(링·게이지·깜빡임)는 유지**. |
| (선택·시간 되면) 도넛·바나나·총알 | 이모지/사각형 | 도트 소품으로 교체(기능·위치 동일). 못 하면 `PROPOSALS.md`로 |

### A3. 완료 기준 A
- `SPR.thief[*][*]`·`SPR.cop[*][*]`·`SPR.zombie[*]`·`SPR.box`·`THEME.*.f[*]/w`·`TILE.*` 캔버스 크기가 **캐릭터 ≥20×24(권장 24×28)·타일 ≥32×32·box ≥24×20**임을 실측(`width/height`).
- 모든 캐릭터 스프라이트에 외곽선·3단 이상 명암 색이 실재함을 **캔버스 색 히스토그램**으로 확인(고유 색 수가 v2-8(≤6색)보다 늘고, 밝은/어두운 대비 색이 존재).
- 무궁화 술래가 새 **무궁화 인형**으로 그려지고 표정이 phase에 따라 바뀜(`drawMug`의 chant/warn/look/fake/pause 각 1장 스크린샷에서 인형 얼굴 차이 확인), 아빠 술래·경찰 술래 모두.
- 도트 밀도·명암·외곽선이 **눈으로** 확인됨: 폰 390×844·태블릿 1024×768에서 도둑/경찰/좀비 클로즈업(1칸 확대 캡처)과 무궁화·미로·단계 화면 캡처.
- 게임 판정 회귀 0: `verify-task005.js`에서 **도트와 무관한 항목 전부 통과**(의도된 실패는 캐시 버전·스프라이트 원문 비교 등만).
- 외부 요청 0(네트워크 로그에 github.io·localhost 외 도메인 없음), 새 이미지 파일 0(`git status`에 추가 이미지 없음).

---

## B. 🧩 캐릭터 꾸미기 — 프리셋 스킨 7카테고리 23종 + 6부위 파츠 커스터마이저

**목표:** 보스가 마블·DC·마리오·포켓몬·건담·토이스토리 캐릭터를 넣어 달라고 했고, 이어서 **아이가 직접 머리·상의·하의·신발·악세사리(등/날개 + 손에 드는 것)를 골라 꾸미고 싶다**고 했다. → **하나의 레이어 렌더러**로 프리셋과 커스터마이저가 같은 부품(PARTS)을 공유하게 만들어라. 가정용 비공개 앱 기준 **팬메이드 도트 오마주**(공식 이미지·로고·이름 그대로 베끼기 금지 — 창작 도트 + 설명은 "○○풍/스타일" 이름).

### B1. 구조 (필수 설계)
1. **6부위 슬롯 `PART_SLOTS`**: `head`(머리) · `top`(상의) · `bottom`(하의) · `shoes`(신발) · `back`(등/날개/꼬리 — 몸 **뒤** 레이어) · `hand`(손 아이템 — 몸 **앞** 레이어). 각 슬롯 `'none'`(없음) 허용(기본 머리·몸통·다리·신발은 '맨 몸' 기본 레이어가 깔린다).
2. **합성 순서 고정**: 기본 몸(피부·맨몸) → `back` → `bottom` → `shoes` → `top` → `head` → `hand`. 24×28 격자(0행=맨 위) 기준 권장 영역: 머리 0~11행, 상의 10~19행, 하의 18~25행, 신발 24~27행, back 2~26행(뒤), hand 6~24행(앞·좌우 끝). **어느 카테고리 파츠든 다른 카테고리와 포개면 자연스럽게 겹치도록** 공통 몸통 템플릿에 맞춘다(예: `helmIron` + `overallsRed` + `overallsPants` + `tailPika` + `beamSaber` + `bootsBat`가 어색하지 않게).
3. **파츠 레지스트리 `PARTS`**: `{ head:{partId:{name,cat,rows|draw,...}}, top:{…}, bottom:{…}, shoes:{…}, back:{…}, hand:{…} }`. **`rows`는 문자열 행 배열 + `pal`(문자→색)** — `spr()` 확장. 팔레트 키는 파츠마다 달라도 된다(합성 시 각 파츠 `pal`로 자기 캔버스를 먼저 그리고 순서대로 겹쳐 합성).
4. **프리셋 레지스트리 `LOOK_PRESETS`**: `{ presetId: {cat, name, parts:{head,top,bottom,shoes,back,hand}, ...} }`. 카테고리 `LOOK_CATS = ['basic','marvel','dc','mario','pokemon','gundam','toystory']`(라벨 `기본 / 마블 / DC / 마리오 / 포켓몬 / 건담 / 토이스토리` + 대표 아이콘).
5. **합성 캐시**: `lookFrames(parts,opts)` → `[정지, 걷기]` 캔버스 2장. 설정 문자열 키로 캐시(`LOOK_CACHE`) — **프레임마다 합성 금지**(시작·선택 변경 때 1회). `opts.zombie=true`면 좀비 팔레트로 다시 합성(아래 B5).
6. **기존 스킨 호환(중요)**:
   - `SKIN_DEFS`(6종·텍스트 그대로)와 `SPR.thief[id]`/`SPR.cop[id]`/`framesFor(kind,id)` **인터페이스 유지**. `SPR`의 각 스킨 2프레임은 **새 레이어 렌더러가 프리셋(`shop.*`: classic=기본 도둑/경찰, ninja, golden, cyber, detective)으로 합성해 채운다**(상점·로비 미리보기·기존 테스트 자동 반영). 전용 파츠가 필요하면 파츠 풀에 추가(선택기 탭에는 안 보여도 됨).
   - **`SAVE.ext.look = {thief: null|LookObj, police: null|LookObj}`** — `null`이면 **기존 상점 선택(`SAVE.skin[who]`)을 그대로 사용**(옛 저장·상점 스킨 동작 100% 유지). `LookObj = {preset:<presetId|null>, head:<id>, top:<id>, bottom:<id>, shoes:<id>, back:<id>, hand:<id>}`.
   - 활성 프레임 `activeFrames(who)`(`who:'thief'|'police'`): `ext.look[who]`가 유효한 객체면 그 파츠로 합성, 아니면 `SPR[thief|cop][SAVE.skin[who]]`. 게임의 모든 캐릭터 그리기(`draw()` 플레이어·경찰, `drawZombie`, `drawMug` player, `#skinBar`, 상점 미리보기)는 이 경로를 거친다. `who`는 기존과 동일 규칙(일반 단계·미로·좀비=플레이어 도둑/경찰; 도둑 잡기=`G.hunt`면 플레이어 경찰, 도망자 도둑).
   - 상점에서 스킨 구매/입기(`buySkin`·'입기' 버튼) → **`SAVE.ext.look[who]=null`**로 상점 스킨이 보이게. 셀렉터에서 프리셋·파츠를 고르면 `ext.look[who]=LookObj`(SAVE.skin은 안 건드림).
   - `normExt()`: `look` 없으면 `{thief:null, police:null}`; 각 who가 객체면 ① `preset`이 `LOOK_PRESETS`에 없으면 `null` ② 슬롯 값이 `PARTS[slot]`에 없으면 그 who 기본 프리셋의 해당 파츠로 교체(무효 → 그 who 기본). 옛 저장 12필드 diff 0, `ext.opt`·`ext.zombie`·`ext.mg` 기존 JSON 문자열 그대로.

### B2. 프리셋 23종 (모두 무료·아무 캐릭터(내 도둑/경찰)에나 장착 가능)
| 카테고리 | id | 이름 | 머리 · 상의 · 하의 · 신발 · 등 · 손 |
|---|---|---|---|
| 기본 | `basic.thief` | 🦹 클래식 도둑 | hatThief · teeStripe · pantsDark · sneakersWhite · none · bundle |
| 기본 | `basic.police` | 👮 클래식 경찰 | hatPolice · uniformPolice · pantsDark · bootsBrown · none · whistle |
| 마블 | `marvel.iron` | 🔴 레드·골드 아머 | helmIron · armorIron · legsIron · bootsIron · packIron · none |
| 마블 | `marvel.spider` | 🕷️ 레드·블루 거미줄 | maskSpider · suitSpider · legsSpider · bootsRed · webLegs · webShooter |
| 마블 | `marvel.star` | 🛡️ 별 방패 솔저 | helmStar · suitStar · legsHero · bootsRed · none · shieldStar |
| 마블 | `marvel.giant` | 💚 초록 파워 거인 | headGreen · torsoGreen · shortsGreen · feetGreen · none · none |
| DC | `dc.bat` | 🦇 박쥐 망토 히어로 | maskBat · suitBat · legsBat · bootsBat · capeBat · boomerangBat |
| DC | `dc.sky` | 💙 하늘 히어로 | hairHero · suitHero · legsHero · bootsRed · capeHero · none |
| DC | `dc.speed` | ⚡ 번개 스피드 러너 | maskFlash · suitFlash · legsFlash · bootsFlash · none · rodFlash |
| 마리오 | `mario.red` | 🔴 빨간 모자 배관공 | capRed · overallsRed · overallsPants · shoesMario · none · none |
| 마리오 | `mario.green` | 🟢 초록 모자 형제 | capGreen · overallsGreen · overallsPants · shoesMario · none · none |
| 마리오 | `mario.princess` | 👑 분홍 왕관 공주 | crownPink · dressPink · dressSkirt · heelsPink · none · none |
| 포켓몬 | `poke.pika` | ⚡ 노란 번개쥐 | earsPika · bodyPika · legsPika · feetPika · tailPika · none |
| 포켓몬 | `poke.dragon` | 🔥 주황 불꽃 날개룡 | headDragon · bodyDragon · legsDragon · feetDragon · tailFlame · none |
| 포켓몬 | `poke.seed` | 🌱 민트 씨앗 | headBulb · bodyBulb · legsBulb · feetBulb · shellBulb · none |
| 포켓몬 | `poke.turtle` | 🐢 파란 꼬마 거북 | headTurtle · bodyTurtle · legsTurtle · feetTurtle · shellTurtle · none |
| 건담 | `gundam.v` | 🤖 V-핀 건담 | helmVfin · chestGundam · skirtGundam · feetGundam · wingGundam · beamSaber |
| 건담 | `gundam.red` | 🔺 레드 에이스 | helmRedHorn · chestRed · legsRed · feetRed · none · beamRifle |
| 건담 | `gundam.wing` | ✨ 골드 윙 건담 | helmWing · chestWing · legsWing · feetGundam · wingGundam · beamRifle |
| 토이스토리 | `toy.cowboy` | 🤠 카우보이 보안관 | hatCowboy · vestCowboy · jeansCowboy · bootsCowboy · none · lasso |
| 토이스토리 | `toy.ranger` | 🚀 스페이스 레인저 | helmSpace · armorSpace · legsSpace · bootsSpace · wingsSpace · blaster |
| 토이스토리 | `toy.cowgirl` | 🐄 카우걸 | hatCowgirl · shirtCowgirl · jeansCowboy · bootsCowboy · none · lasso |
| 토이스토리 | `toy.alien` | 👽 3눈 우주인 | bandAlien · suitAlien · pantsAlien · bootsSpace · none · none |

> 이름은 예시 — 6세가 읽기 쉽게 짧은 이름 OK. 단 id·카테고리·6부위 구성은 위 표대로(검수 기준). **단순 색놀이 금지**: 프리셋마다 귀·꼬리·망토·모자·방패·번개·왕관·날개·뿔·V-핀·치마 등 **고유 실루엣 요소가 1개 이상** 있고 2~3단 명암을 넣는다.

### B3. 파츠 풀 — **7카테고리 모두 골고루**, 슬롯별 13~25종(합계 112종 + `none`)
> 각 파츠는 `id`·`name`·`cat`·도트. **같은 몸통 실루엣 + 팔레트·무늬 치환**으로 효율화해도 되지만(예: 포켓몬 몸통 4종), 파츠마다 한눈에 구분되는 **고유 실루엣 포인트 1개 이상** 필수(귀·뿔·왕관·날개·꼬리·등껍질·망토·장갑·방패·지팡이·빔 사버 등). 카드에 **이름 + 도트 썸네일**을 띄워 글을 몰라도 그림만 보고 탭하게.

**머리 `head` 25종** — 기본(4): `hairSpike` 삐죽 머리 · `hatThief` 빨간 띠 도둑 모자 · `hatPolice` 배지 경찰 모자 · `maskBandit` 눈가리개 도둑 가면 / 마블(4): `helmIron` 레드·골드 강철 헬멧(얼굴 틈+발광 눈) · `maskSpider` 거미줄 가면(흰 눈) · `helmStar` 별 방패 헬멧(앞머리 A) · `headGreen` 초록 거인 머리(거친 머리카락) / DC(3): `maskBat` 뾰족 귀 박쥐 가면 · `hairHero` 검은 앞머리 하늘 히어로 · `maskFlash` 번개 마스크(날개 귀) / 마리오(3): `capRed` 빨간 모자 · `capGreen` 초록 모자 · `crownPink` 분홍 왕관(보석) / 포켓몬(4): `earsPika` 노란 번개쥐 귀(검정 끝) · `headDragon` 주황 날개룡 머리(뿔) · `headBulb` 민트 씨앗 머리(이마 씨앗) · `headTurtle` 파란 꼬마 거북 머리(등머리) / 건담(3): `helmVfin` 화이트 V-핀 헬멧(노란 V) · `helmRedHorn` 크림슨 뿔 헬멧 · `helmWing` 골드 윙 헬멧 / 토이스토리(4): `hatCowboy` 카우보이 모자 · `helmSpace` 투명 우주 헬멧(보라 두건) · `hatCowgirl` 빨간 카우걸 모자 · `bandAlien` 3눈 외계인 머리띠.

**상의 `top` 24종** — 기본(3): `teeStripe` 줄무늬 티 · `uniformPolice` 경찰 제복(금별 배지·호루라기) · `hoodie` 회색 후드 / 마블(4): `armorIron` 레드·골드 가슴 아머(원형 빛) · `suitSpider` 레드·블루 거미줄 슈트(거미 문장) · `suitStar` 별 방패 슈트(가슴 별) · `torsoGreen` 초록 근육 몸 / DC(3): `suitBat` 박쥐 슈트 · `suitHero` 하늘 슈트(가슴 별 배지) · `suitFlash` 번개 슈트 / 마리오(3): `overallsRed` 빨간 셔츠+파란 멜빵(노란 단추) · `overallsGreen` 초록 셔츠+멜빵 · `dressPink` 분홍 드레스(리본·앞치마) / 포켓몬(4): `bodyPika` 노란 몸+갈색 등줄 · `bodyDragon` 주황 몸+크림 배 · `bodyBulb` 민트 몸+연두 반점 · `bodyTurtle` 파란 몸+노란 배 / 건담(3): `chestGundam` 화이트·블루·레드 가슴 장갑(노란 통풍구) · `chestRed` 레드 에이스 가슴 장갑 · `chestWing` 골드·네이비 가슴 장갑 / 토이스토리(4): `vestCowboy` 젖소 무늬 조끼+노란 체크 셔츠 · `armorSpace` 화이트·그린·퍼플 우주 아머 · `shirtCowgirl` 프린지 카우걸 셔츠 · `suitAlien` 초록 3눈 우주복.

**하의 `bottom` 20종** — 기본(2): `pantsDark` 남색 바지 · `shortsTan` 황갈색 반바지 / 마블(3): `legsIron` 레드·골드 다리 아머 · `legsSpider` 레드·블루 다리 · `shortsGreen` 찢어진 초록 반바지 / DC(3): `legsBat` 검정 타이즈+노란 벨트 · `legsHero` 파랑 타이즈+빨간 벨트 · `legsFlash` 번개 번쩍 다리 / 마리오(2): `overallsPants` 파랑 멜빵바지 · `dressSkirt` 분홍 스커트(주름) / 포켓몬(4): `legsPika` 갈색 다리 · `legsDragon` 주황 다리 · `legsBulb` 민트 다리 · `legsTurtle` 파란 다리 / 건담(3): `skirtGundam` 화이트 스커트 장갑(블루·레드) · `legsRed` 레드 다리 장갑 · `legsWing` 골드·네이비 다리 장갑 / 토이스토리(3): `jeansCowboy` 청바지+금색 버클 · `legsSpace` 화이트·그린 우주 하체 아머 · `pantsAlien` 초록 우주복 바지.

**신발 `shoes` 17종** — 기본(2): `sneakersWhite` 흰 운동화 · `bootsBrown` 갈색 부츠 / 마블(3): `bootsIron` 레드·골드 제트 부츠 · `bootsRed` 빨간 슈퍼 부츠 · `feetGreen` 초록 큰 발 / DC(2): `bootsBat` 검정 박쥐 부츠 · `bootsFlash` 노란 번개 신발(날개) / 마리오(2): `shoesMario` 갈색 큰 신발 · `heelsPink` 분홍 힐 / 포켓몬(4): `feetPika` 노란 발 · `feetDragon` 주황 발톱 발 · `feetBulb` 민트 발 · `feetTurtle` 파란 발 / 건담(2): `feetGundam` 화이트·레드 발 장갑 · `feetRed` 레드 발 장갑 / 토이스토리(2): `bootsCowboy` 갈색 카우보이 부츠(박차) · `bootsSpace` 우주 부츠.

**등 `back` = `none` 없음 + 13종** — 기본(2): `sack` 보따리(어깨에 멘 자루) · `scarfNinja` 빨간 스카프(펄럭임) / 마블(2): `packIron` 강철 제트팩 · `webLegs` 거미 다리 4개 / DC(2): `capeBat` 박쥐 망토 · `capeHero` 빨간 슈퍼 망토 / 마리오(1): `capeFeather` 노란 날개 망토 / 포켓몬(4): `tailPika` 노란 번개 꼬리 · `tailFlame` 불꽃 꼬리 · `shellBulb` 민트 씨앗 등껍질 · `shellTurtle` 파란 등껍질 / 건담(1): `wingGundam` 건담 윙 부스터(날개 2장) / 토이스토리(1): `wingsSpace` 보라·초록 접이식 스페이스 날개.

**손 `hand` = `none` 없음 + 13종** — 기본(2): `bundle` 손에 든 자루(보따리) · `whistle` 호루라기 / 마블(2): `shieldStar` 별 방패 · `webShooter` 거미줄 슈터 / DC(2): `boomerangBat` 박쥐 부메랑 · `rodFlash` 번개 막대 / 마리오(1): `hammer` 장난감 망치 / 포켓몬(2): `whipVine` 덩굴 채찍 · `bubbleWand` 거품 막대 / 건담(2): `beamSaber` 빔 사버(광선검) · `beamRifle` 빔 라이플 / 토이스토리(2): `lasso` 보안관 올가미 · `blaster` 우주 블래스터.

**분포 확인**: 슬롯마다 7카테고리 모두 1종 이상(최소 마리오·건담·토이스토리 각 1~4종). 총 파츠 112종(+`none` 2).

### B4. 선택기·커스터마이저 UI
1. **로비 진입**: `.lobby-btns`에 **`#tLook` 버튼** 추가 — `<button class="lbtn look" id="tLook"><span class="ic">🎨</span><b>캐릭터 꾸미기</b><small>옷 입히기</small></button>`(2열 그리드에 1칸 — `#tCont`는 그대로 전체 폭). 폰 390·태블릿 1024에서 가로 넘침 0·겹침 0·스크롤 정상.
2. **꾸미기 화면**: 모달(`openModal`) 또는 전용 오버레이 — 세로가 길고 카드가 많으니 **스크롤 가능한 넓은 패널**(폰: 화면 폭 꽉 차게 / 태블릿: 중앙 카드) 권장. 구성(위→아래):
   - **대상 전환**: `🦹 내 도둑` / `👮 경찰` 2버튼(≥44px, `aria-pressed`, 현재 대상 강조). 바꾸면 미리보기·파츠 선택·저장이 그 대상에 적용.
   - **큰 실시간 미리보기** `#lookPrev`: 현재 6부위 합성 2프레임을 큰 canvas(≥ 96×112 CSS px, 폰은 84×98 이상, `image-rendering:pixelated`)로 표시 + 걷기 미리보기(0.5초마다 프레임 교차). 프리셋이면 그 이름, 커스텀이면 **"✨ 나만의 히어로"** 표시. 좌우에 `🦹/👮` 아이콘·배경 판.
   - **카테고리 탭** `.lookcat[data-cat]` 7개: `기본 · 마블 · DC · 마리오 · 포켓몬 · 건담 · 토이스토리`(≥44px, 가로 스크롤 허용하되 페이지 가로 스크롤 0, `aria-pressed`).
   - **프리셋 줄** `#lookPresets`: 고른 카테고리의 프리셋 카드(전신 도트 썸네일 + 이름, ≥72px 정사각 권장) — **탭하면 6부위 자동 장착** + 저장 + `SFX.pick()` + 미리보기 갱신. 현재 착용 프리셋 강조.
   - **부위 슬롯 6버튼** `.lookslot[data-slot]`: `머리 · 상의 · 하의 · 신발 · 등/날개 · 손`(≥44px, 현재 슬롯 강조, 각 버튼에 지금 입은 파츠 이름/아이콘).
   - **파츠 그리드** `#lookGrid`: 고른 슬롯의 파츠 카드 — **도트 썸네일(합성 결과에서 해당 슬롯만 보이게) + 이름**(`<button>` ≥ 64px, `aria-pressed`). 카테고리 탭으로 필터(`등`·`손`에는 `없음` 카드 항상). 탭 → 즉시 합성·미리보기·저장·`SFX.tick()`, `preset=null`(커스텀).
   - **`#lookRandom` `🎲 랜덤 꾸미기`** 버튼(≥48px): 6슬롯을 파츠 풀에서 무작위로(머리·상의·하의·신발은 `none` 아닌 것, 등·손은 `none` 포함 50%). `SFX.task()`·토스트. **`#lookClose` 닫기**(모달 ✖️/홈 버튼 재사용 또는 별도).
   - 모든 탭은 즉시 `writeSave()` — 새로고침·앱 재실행에도 유지. 미리보기·그리드 갱신은 가볍게(프레임 합성 캐시).
3. **로비 `#skinBar`**: 칩 문구를 현재 룩 이름으로(`🦹 도둑 · 클래식 도둑` / `👮 경찰 · 나만의 히어로`), 썸네일은 `activeFrames(who)[0].toDataURL()`. 기존 `.skinchip` 구조·클래스 유지(`tests/verify-task001.js`가 `#skinBar .skinchip` 텍스트에 스킨 이름 포함을 확인).
4. **아이 손가락 배려**: 카드·탭·버튼 최소 44px, 카드 안 그림 위주, 호버/포커스 불필요, 선택 즉시 반응(소리+강조). 글을 몰라도 도트 썸네일만으로 고를 수 있게.
5. **상점 아이템샵**(`renderShop`)은 기존 그대로(도구·스킨 6종). 유료 스킨 다 쓰면 "입기" → `ext.look[who]=null`. 꾸미기에서 프리셋(무료) 쓰면 `SAVE.skin`은 그대로 둔다.

### B5. 좀비 모드·무궁화와의 관계
- **좀비 모드**: 일반 경찰은 현재 경찰 룩(`activeFrames('police')`), 감염돼 좀비가 되면 **그 룩을 민트·라벤더 파스텔 좀비 팔레트로 다시 합성한 프레임**(`lookFrames(policeLook,{zombie:true})`)을 쓴다. `drawZombie`의 두 팔·기울임·hop·`morph` 연출·💚/🧟 표시는 유지. 좀비 프레임은 캐시(최대 룩 종류만큼). 플레이어(도둑)는 선택한 도둑 룩 그대로. 귀엽고 코믹한 톤 유지(유혈 0).
- **무궁화 술래**는 A2의 **무궁화 인형**(커스텀 룩과 무관), 무궁화 위 도둑(나)은 `activeFrames('thief')`.
- **도둑 잡기(`G.hunt`)**: 플레이어=경찰 룩, 도망자=도둑 룩(기존 규칙 그대로).

### B6. `window.__game` 추가 (기존 이름 전부 유지)
`APP_VER`(`'v2-9'`), `PART_SLOTS`, `PARTS`, `LOOK_CATS`, `LOOK_CAT_LABEL`, `LOOK_PRESETS`, `LOOK_LEGACY`(상점 스킨 → 프리셋 매핑, 있다면), `getLook(who)`, `setLookPreset(who,presetId)`, `setLookPart(who,slot,partId)`, `randomLook(who)`, `clearLook(who)`(`ext.look[who]=null`), `lookFrames(parts,opts)`, `activeFrames(who)`, `openLook`, `closeLook`(또는 모달 닫기).

### B7. 완료 기준 B
- `LOOK_CATS` 7개, `LOOK_PRESETS` 23개(카테고리별 2/4/3/3/4/3/4), 모든 프리셋의 6부위가 `PARTS[slot]`의 유효 id. `PARTS` 슬롯별 개수: head 25 · top 24 · bottom 20 · shoes 17 · back 13(+none) · hand 13(+none), **슬롯마다 7카테고리 모두 ≥1**.
- 셀렉터: 로비 `#tLook` → 꾸미기 화면 열림 · 대상 전환 · 7탭 · 프리셋 카드 탭 → 6부위 장착·`ext.look` 저장·미리보기 변경 · 슬롯 6버튼 → 파츠 그리드(썸네일+이름, ≥44px) → 탭 → 저장·미리보기 · `none`으로 지우기 · 🎲 랜덤 → 유효 조합·매번 바뀜 · 닫고 새로고침 → 유지 · 로비 `#skinBar` 이름·썸네일 반영. 폰 390×844·태블릿 1024×768에서 가로 넘침 0·겹침 0.
- **크로스오버 조합**(예: `helmIron`+`overallsRed`+`overallsPants`+`tailPika`+`beamSaber`+`bootsBat`) → 합성 캔버스가 비지 않고 6부위 색이 모두 나타남(픽셀 검사), 게임 화면(플레이어·경찰·도둑 잡기·좀비)에 반영, **히트박스·이동·D-pad·조이스틱·무궁화·좀비 룰 변화 0**.
- 도둑·경찰 각각 독립 저장. 옛 저장(ext.look 없음) → `look` null → `SAVE.skin` 스킨 그대로 표시(기존 스킨 테스트 통과). 상점 스킨 입기 → `ext.look[who]===null`. `setLookPart('thief','head','???')` 무시. `normExt`가 잘못된 preset/part 정리.
- 좀비 모드: 좀비 프레임이 민트/라벤더 계열(색 히스토그램에 민트·라벤더 존재), 감염 시 룩 유지+틴트, 무궁화 인형·아빠 술래 정상.
- `SPR`·`framesFor`·`SKIN_DEFS`(6종) 호환: `SKIN_DEFS` 객체 텍스트·상점 동작 그대로, `SPR.thief/cop` 6키 × 2프레임(≥20×24).
- 성능: 룩 합성은 캐시(프레임 중 합성 0회 카운터 0), 좀비 12+일반 4+총알에서 `update+draw` 평균 ≤4ms·rAF 중앙값 ≤20ms 유지.

---

## C. 🏷️ 화면 버전 배지 `v2-9` 상시 노출
1. **로비**: `#title` 안(예: `.hero` 오른쪽 아래 모서리 또는 `.topbar` 옆)에 작은 pill **`#verBadge`** — 글자 **`v2-9`**(`aria-label="버전 v2-9"`). `pointer-events:none`, 코인·별·📲·소리·버튼과 겹침 0, 가로 넘침 0.
2. **게임 화면**: `#hud` 안에 **`#verBadgeGame`** — 모든 모드(단계·미로·도둑 잡기·좀비·무궁화)에서 보이게. `#hud.mug`에서도 안 숨겨지는 위치(예: 화면 맨 아래 가운데 또는 `#lvname` 아래 작은 pill). `pointer-events:none` → D-pad·`#act`·`#mugLook`·`#items`·미니맵·HUD 글자와 겹치지 않고 **터치 가로채기 0**(배지 위를 눌러도 아래 조작이 동작).
3. `APP_VER='v2-9'` 상수 하나를 표시·`__game.APP_VER`·(가능하면) sw와 일치. `sw.js` `CACHE_NAME='police-thief-v2-9'`.
4. 완료 기준 C: 로비·게임 전 모드에서 `#verBadge`/`#verBadgeGame` 텍스트에 `v2-9` 포함·보임(`display!==none`, 크기>0)·`getComputedStyle(el).pointerEvents==='none'`·다른 UI 요소와 사각형 겹침 0(폰 390×844·태블릿 1024×768)·배지 위치 터치가 아래 버튼을 정상 동작시킴·스크린샷.

---

## D. 🧟 좀비 피하기 초기 스폰 거리 밸런스
**목표:** 플레이어 시작 위치와 좀비(그리고 일반 경찰) 사이 최소 안전 거리를 넓혀, 시작 직후의 불공정한 즉사를 없앤다. **좀비 속도 0.9·수 5/6/8·일반 경찰 2/3/4·감염/물림/승리 규칙·`ZOMBIE`의 기존 키 값은 그대로**(스폰 위치 조건만 강화).

### 실측 기준선 (v2-8 `6299d6c` — 한 실장 측정, headless Chromium 390×844, `startZombie(k)` 후 `update(1/60)`, 미로 3종 × 40판 = 120판, 시드 없음)
| 지표 | v2-8 실측 |
|---|---|
| 발주자 기록: 5초 내 불공정 즉사율 | **58/120판**(한 실장 기록) |
| 제자리 정지 5초 → 사망 / 하트 감소 | 0/120 · 0/120 |
| 무작위 이동 5초(0.4초마다 이동 가능한 방향 선택) → 사망 | 0/120 |
| **0~5초 안에 일반 경찰이 좀비에게 자동 감염된 판** | **63/120** (21·24·18 / 40) ← 발주자 58/120에 가장 가까운 실측 |
| 시작 직후 1프레임에 일반 경찰이 플레이어를 봄(`sees`) | 0/120 |
| 좀비 최소 경로 거리 (소/중/대) | 14 / 22 / 26칸 (중앙값 21/30/37) |
| **좀비 최소 직선 거리** | **4.0 / 4.0 / 5.0칸** (경로 ≥6이라 벽 너머 4칸 허용) |
| 일반 경찰 최소 경로 거리 | 16 / 18 / 22칸 |
| **일반 경찰 최소 직선 거리** | **2.83 / 2.83 / 4.0칸** (맨해튼 ≥4 → dx=2,dy=2 허용) |
| 스폰 가능 칸(경로 ≥12/14, 소 미로) | 최소 110 / 99칸 (넉넉) |

### 요구사항 (스폰 조건만 추가·강화)
1. **좀비 스폰**: 시작점 **경로 거리(BFS, `zPass`) ≥ 12칸** AND **직선(유클리드) 거리 ≥ 6칸** AND 맨해튼 ≥ 4 AND `copPass` AND 다른 경찰과 겹치지 않음. 조건을 만족하는 칸이 초기 수(5/6/8)보다 적을 때만 단계적으로 완화(예: 경로 ≥10·직선 ≥5)하되 REPORT에 완화 발생 횟수 기재(목표 0/120).
2. **일반 경찰 스폰**: 시작점 **경로 ≥ 12칸** AND **직선 ≥ 6칸** AND 맨해튼 ≥ 6. (기존 `md>=4` → 6 이상으로.) 유지 칸이 부족하면 완화.
3. **좀비가 일반 경찰 곁에 바로 스폰하지 않게**: 모든 좀비는 초기 위치에서 **모든 일반 경찰까지의 경로 거리 ≥ 6칸**(`copPass` BFS, 또는 좀비용 `zPass`) AND 직선 ≥ 4칸. 부족하면 그 칸을 빼고 다른 칸 선택. → **0~5초 자동 감염 판 ≤ 10/120**(v2-8 63/120). (일반 경찰·좀비가 서로 다른 구역에서 출발해, 플레이어가 유인해야 감염되는 재미 유지.)
4. `ZOMBIE` 상수에 새 키(예: `minPath:12, minEuc:6, copMinPath:12, copMinEuc:6, copZombieMin:6`) 추가 — **기존 키·값은 유지**(`minDist`는 그대로 두거나 호환용으로 남김). `startZombie(k)`의 기존 시그니처·시드 옵션(`{seed}`)·반환 `G.zombie` 수치 유지. 스폰 실패 없이 5/6/8·2/3/4 유지.
5. 완료 기준 D(같은 120판 프로토콜, `tests/verify-task006.js`에 스크립트 포함):
   - 모든 판에서 **좀비 경로 ≥12·직선 ≥6, 일반 경찰 경로 ≥12·직선 ≥6, 좀비↔일반 경찰 경로 ≥6**, 시작 1.5초 내 `sees` 0판.
   - **0~5초 자동 감염 ≤ 10/120**, 정지 5초·무작위 이동 5초 사망 0/120·하트 감소 0/120, 시작 직후 5초 내 물림 0판.
   - 좀비 수 5/6/8·일반 2/3/4·속도 0.9칸/초·감염 거리 <.6·물림 <.55·무적 2·freeze 2 등 기존 수치 회귀 0. 8~10초(정지)에 처음 다가오는지 보고(설계상 정지 플레이어는 약 13초 이상 버팀).
   - REPORT에 v2-8 vs v2-9 실측 표.

---

## 검증 (필수 — CLAUDE.md §5 절차 그대로, `REPORT.md`에 실측값 표로)
`tests/verify-task006.js`(Playwright)를 새로 만들어 아래를 자동 점검한다. `node tests/check-maps.js` → `ALL MAPS OK (18)`.

- [ ] **문법·기준선**: 인라인 JS 구문 오류 0, `pageerror` 0, `console.error` 0. `LEVELS` 1~18 데이터 `6299d6c`와 완전히 같음(회귀 0). `ITEMS` 5 · `SKIN_DEFS` 6(키·이름·가격 텍스트 동일) · `TASKS` 9 · `STICKERS` 24 · `MAZES` 3 · `MUG`·`MUGUNGHWA`·`MUG_TXT`·`ZOMBIE` 기존 키 유지. `pickStep`·`stepPlayer`·`whistle`·`actPress`·`setDir`·`DPAD`·`PAD`·`JOY_SENS`·`MUG`·`MUG_PATTERNS`·`MUG_GIMMICK`·`ZOMBIE` 규칙 원문 `6299d6c`와 동일(스폰 조건·그리기 함수만 다름). `window.__game` 기존 이름 전부 + 새 이름(B6·`APP_VER`).
- [ ] **저장**: 새 저장 `ext.look={thief:null,police:null}`, `ext.opt`·`ext.zombie`·`ext.mg` JSON v2-8과 동일. 옛 저장 3종(TASK 003형·004형·stick형) 로드 → 12필드 diff 0·기존 ext 유지·`look` null·기존 `SAVE.skin` 스킨 표시. `ext.look` 깨진 값(모르는 preset/part/슬롯 누락) → `normExt`가 안전 정리. 상점 스킨 입기 ↔ 꾸미기 프리셋 전환.
- [ ] **A 도트**: 스프라이트·타일 캔버스 크기 ≥ 기준, 색 히스토그램(명암·외곽선 색), 무궁화 인형 phase별 표정 5종, 외부 요청 0, 새 이미지 파일 0, 폰·태블릿 스크린샷.
- [ ] **B 꾸미기**: 카테고리 7·프리셋 23·파츠 슬롯별 수·카테고리 분포·유효 id·크로스오버 합성(픽셀)·랜덤·저장/유지·대상 전환·`none`·`aria-pressed`·카드 크기(≥44px)·가로 넘침 0·겹침 0·게임 반영·좀비 틴트·성능 캐시.
- [ ] **C 배지**: 로비·게임 전 모드 `v2-9` 표시·`pointer-events:none`·겹침 0·터치 통과·`APP_VER`·`CACHE_NAME`.
- [ ] **D 좀비 스폰**: 위 120판 프로토콜 전부(최소 거리·자동 감염 ≤10/120·5초 사망 0·수·속도 회귀 0).
- [ ] **서비스워커 오프라인 v2-9**: `CACHE_NAME==='police-thief-v2-9'`, 프리캐시 7항목 저장, `cache.addAll` 미사용. 하위 경로 `/Police-Thief-Escape/` 로컬 서버 + 새 컨텍스트 + 오프라인 S1(온라인 1회 → 오프라인 루트: 200 text/html, 앱 화면·에러 0)·S2(`?test=1` 오프라인 앱 화면)·S3b(캐시 전부 비움 → 밝은 HTML 카드 `🔄 다시 시도`). 옛 `police-thief-v2-8` 캐시를 심고 설치 → activate 뒤 v2-8 없음·v2-9만.
- [ ] **회귀**: 1·18단계 클리어, 바나나 미끄러짐, 표정·BGM, 스티커북, 상점 도구·스킨, `📲 앱 설치`, 이어하기, 키보드 방향키·WASD·Space·Esc, D-pad 톡 1칸·길게 연속, 조이스틱 감도, 무궁화 패턴·기믹·클리어(경찰/아빠), 좀비 감염·물림·승리·패배·HUD. `verify-task005.js` 실행 결과는 **의도된 실패(캐시 버전 v2-8→v2-9, 스프라이트·그리기 원문 비교 등)만** 남게 REPORT에 목록·사유 기재.
- [ ] **스크린샷 (필수, 저장소 밖 폴더, 커밋 금지, REPORT에 경로)** — 폰 390×844 · 태블릿 1024×768:
  - **변경 전(v2-8, `6299d6c`) vs 후(v2-9) 비교 쌍**(같은 뷰포트·같은 상태): ① 로비 ② 도둑 클로즈업 ③ 경찰 클로즈업 ④ 무궁화 코스(인형 포함) ⑤ 좀비 모드 시작.
  - ⑥ 단계 화면(타일·소품·기믹이 보이는 화면) ⑦ 무궁화 기믹 전체(진흙·낙엽·콘·바리케이드 열림/닫힘·부스터·방패·상자·깃발) ⑧ 무궁화 인형 표정(chant·warn·look·fake).
  - ⑨ **카테고리별 프리셋 미리보기 그리드**(기본·마블·DC·마리오·포켓몬·건담·토이스토리 각 1장, 도트 썸네일이 보이게) ⑩ **선택한 스킨으로 실제 플레이**(예: 건담 룩 도둑 + 마블 룩 경찰, 좀비 모드 틴트 포함).
  - ⑪ **커스터마이저 6부위 화면**(대상 전환·카테고리 탭·슬롯 6버튼·파츠 카드 썸네일·큰 미리보기) ⑫ **크로스오버 조합**(아이언 헬멧+마리오 멜빵+피카츄 꼬리+건담 빔 사버+배트맨 부츠) 미리보기와 게임 화면 ⑬ 랜덤 꾸미기 결과 ⑭ 버전 배지 `v2-9`(로비·게임 화면) ⑮ 좀비 스폰 비교(전/후 시작 화면 + 미니맵) ⑯ 오프라인 v2-9 화면.
- 결과는 `REPORT.md`에 `항목 | 결과 | 실측 근거` 표로, `PROPOSALS.md` 갱신, `CLAUDE.md`의 도트/스프라이트·룩 시스템(`ext.look`·`PARTS`·`LOOK_PRESETS`·`activeFrames`)·커스터마이저·버전 배지·좀비 스폰 수치·`__game` 목록·캐시 버전(`police-thief-v2-9`)을 맞춰 적는다.

### Git · 보고
- 작업 브랜치 `claude/task-<TASK.md 커밋 해시 7자리>`에서만 커밋한다. **`main` push/merge 금지**(한 실장 검수 후 머지·배포).
- 커밋 메시지 `TASK 006: <한 줄 요약>`. 파일이 크니 단계별로 여러 커밋 OK(① 도트 리디자인 → ② 룩 시스템·커스터마이저 → ③ 배지·스폰 밸런스 → ④ 검증·REPORT).
- 변경 파일·커밋 해시·검증 표·스크린샷 경로·미확인 사항을 `REPORT.md`에 적는다. 대용량 파일·스크린샷·검증용 임시 파일은 커밋하지 않는다.
- `REPORT.md`의 '남은 결정'에 실기기(갤럭시 탭) 미확인 항목과 보스가 실기기에서 다시 볼 것(도트 크기·가독성, 프리셋/파츠 이름·도트 느낌, 커스터마이저 조작감, 좀비 초반 난이도)을 적는다.

### 우선순위 (시간이 부족하면 이 순서 — 단, A·B·C·D의 '완료 기준'은 전부 필수)
1. 6부위 레이어 렌더러 + `PARTS`/`LOOK_PRESETS`/`ext.look` + 게임 반영(기존 6종 스킨 포함). 2. 프리셋 23종 + 파츠 풀 112종 도트. 3. 캐릭터·무궁화 인형·타일·기믹 리디자인. 4. 커스터마이저 UI. 5. 배지·좀비 스폰. 6. verify-task006 + 비교 스크린샷.

### 보스가 정해 주면 좋을 것 (참고 — 이번 발주는 기본값으로 진행)
1. 새 프리셋·파츠는 전부 **무료**(가정용). 기존 상점 유료 스킨 6종(200~450코인)은 그대로.
2. 카테고리·프리셋 이름은 "○○풍" 창작 이름 사용(공식 명칭·로고 복제 금지).
3. 커스텀 룩은 도둑·경찰 각각 1개씩 저장(`ext.look.thief`/`ext.look.police`). 여러 벌 저장(옷장)은 다음 제안으로.
