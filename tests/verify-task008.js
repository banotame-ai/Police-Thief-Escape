// TASK 008 검증: 🔎 도둑 잡기 dc.sky 스킬 정정 — fly(벽 통과) → scan(탐색) · 🔎 하늘 탐색 표시 · SW v2-11
// 사용: node tests/verify-task008.js <스크린샷 폴더(저장소 밖 권장)>
// 정적 비교 기준 = TASK 007 머지 커밋 3c879a4. 같은 서버의 /Police-Thief-Escape/_base/ 에 3c879a4 index.html을 띄워 21종 도둑 잡기 결과를 나란히 비교한다.
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task008'));
const BASE = '/Police-Thief-Escape/', PORT = 8774, CACHE = 'police-thief-v2-11', OLD_CACHE = 'police-thief-v2-10', BASE_COMMIT = '3c879a4';
fs.mkdirSync(OUT, { recursive: true });
const baseSrc = execSync(`git show ${BASE_COMMIT}:index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString();
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true;
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  if (u.startsWith('_base/')) { /* 3c879a4 비교본: index.html만 옛 원문, 나머지 자산은 현재 파일 */
    u = u.slice(6) || 'index.html';
    if (u === 'index.html') { res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache' }); return res.end(baseSrc); }
  }
  fs.readFile(path.join(ROOT, u), (e, d) => {
    if (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
  });
}).listen(PORT);
const URL0 = `http://localhost:${PORT}${BASE}`, URLB = URL0 + '_base/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { pass: [], fail: [], data: {} };
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: false }];
const errTotals = {}, extReq = [];
const FIELDS = ['unlocked', 'stars', 'snd', 'cur', 'coins', 'inv', 'skins', 'skin', 'hunt', 'maze', 'fc', 'hint'];
const base12 = { unlocked: 4, stars: [3, 2, 1, 0], snd: true, cur: null, coins: 900, inv: { cloak: 1, donut: 2, shoes: 0, box: 1, banana: 1 }, skins: { thief: ['classic', 'ninja'], police: ['classic', 'cyber'] }, skin: { thief: 'ninja', police: 'cyber' }, hunt: [1], maze: [], fc: { lv: { 0: true }, maze: {}, hunt: { 0: true } }, hint: true };
const SKY = { preset: 'dc.sky', head: 'hairHero', top: 'suitHero', bottom: 'legsHero', shoes: 'bootsRed', back: 'capeHero', hand: 'none' };
const OLD = {
  t003: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4 }, opt: { bgm: true } } }),
  t005: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4, diff: 'hard' }, opt: { bgm: false, pad: 'stick', joySens: 'high' }, zombie: { best: [1, 0, 2], plays: 3 } } }),
  t006: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1, f_skin: 1 }, cnt: { gems: 3, skin: 1 }, mg: { best: 2, plays: 4, diff: 'normal' }, opt: { bgm: true, pad: 'dpad', joySens: 'normal' }, zombie: { best: [0, 0, 0], plays: 0 }, look: { thief: null, police: SKY } } }),
};
async function newPage(browser, vp, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mobile, hasTouch: vp.mobile, deviceScaleFactor: 1, serviceWorkers: opts.sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  const errs = { console: [], page: [] };
  page.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); });
  page.on('pageerror', e => errs.page.push(String(e)));
  page.on('request', r => { const h = new URL(r.url()).hostname; if (!/^(localhost|127\.0\.0\.1)$/.test(h) && !/^data:|^blob:/.test(r.url())) extReq.push(r.url()); });
  return { ctx, page, errs };
}
async function boot(page, save, url) {
  await page.goto(url || URL0, { waitUntil: 'load' });
  await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('policeThiefEscape_v2', JSON.stringify(s)); }, save || null);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__game);
  await page.evaluate(HELP_SRC);
  await sleep(150);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };
/* 페이지 안 도우미 (verify-task007 틀 재사용 + 도둑 잡기 마당) */
const HELP_SRC = `
window.__fr=n=>new Promise(res=>{let k=0;const f=()=>++k>=n?res():requestAnimationFrame(f);requestAnimationFrame(f);});
window.__ms=n=>new Promise(r=>setTimeout(r,n));
window.__vis=e=>{if(!e)return null;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;let p=e;while(p&&p!==document.body){if(getComputedStyle(p).display==='none')return null;p=p.parentElement;}const b=e.getBoundingClientRect();return b.width&&b.height?b:null;};
window.__inter=(a,b)=>a&&b&&a.left<b.right-.5&&b.left<a.right-.5&&a.top<b.bottom-.5&&b.top<a.bottom-.5;
window.__AR=['###############','#.............#','#.............#','#.............#','#......P......#','#.............#','#.............#','#uvwx.........#','###############'];
window.__miniLook=(who,pid)=>{const g=__game,P=g.LOOK_PRESETS[pid].parts,bt=g.LOOK_PRESETS['basic.thief'].parts,bp=g.LOOK_PRESETS['basic.police'].parts,o={preset:null};let kept=0;
  for(const s of g.SET_SLOTS){if(P[s]!=='none'&&kept<3){o[s]=P[s];kept++;}else if(s==='back'||s==='hand')o[s]='none';else o[s]=bt[s]!==P[s]?bt[s]:bp[s];}
  g.SAVE.ext.look[who]=o;g.writeSave();return g.setInfo(who);};
window.__setLook=(who,pid,mini)=>{const g=__game;if(pid===null)g.clearLook(who);else if(mini)__miniLook(who,pid);else g.setLookPreset(who,pid);};
window.__cop=(i,x,y,ang)=>{const c=__game.G.cops[i];c.x=c.tx=x;c.y=c.ty=y;c.path=[];c.state='guard';c.gdirs=[ang||0];c.gi=0;c.gt=99;c.ang=c.tang=ang||0;c.stun=0;c.meter=0;c.sees=false;c.was=false;c.hear=0;c.pause=0;c.slip=0;c.freeze=0;return c;};
window.__arena=(pid,opt)=>{const g=__game;opt=opt||{};__setLook('thief',pid,opt.mini);
  g.startLevel(-1,null,{name:'테스트 마당',theme:opt.theme||'in',speed:1.2,range:5,detect:99,tasks:[],items:[],map:__AR});g.closeModal(true);
  const G=g.G;G.state='play';G.safe=0;G.hurt=0;G.cops.length=Math.min(G.cops.length,opt.cops==null?4:opt.cops);G.cops.forEach((c,i)=>__cop(i,1+i,7,-Math.PI/2));return G;};
window.__place=(x,y,d)=>{const p=__game.G.p;p.fx=p.tx=p.ox=x;p.fy=p.ty=p.oy=y;p.last=d||'r';p.moving=false;p.path=[];};
window.__step=(sec,dt)=>{dt=dt||1/60;const g=__game;for(let t=0;t<sec-1e-9;t+=dt){if(!g.G||g.G.state!=='play')break;g.update(dt);}};
window.__toast=()=>document.getElementById('toast').textContent;
window.__freeze=()=>{const G=__game.G;if(G&&G.state==='play')G.state='paused';};
/* 도둑 잡기 마당: 경찰 룩 → startHunt(k) → (open이면) 안쪽 벽을 모두 바닥으로 → 플레이어 가운데 · 도둑은 구석에 freeze 0 */
window.__hunt=(pid,opt)=>{const g=__game;opt=opt||{};__setLook('police',pid,opt.mini);g.startHunt(opt.k==null?2:opt.k);const G=g.G;G.state='play';
  if(opt.open!==false){for(let y=1;y<G.h-1;y++)for(let x=1;x<G.w-1;x++)G.t[y][x]='.';const cx=G.w>>1,cy=G.h>>1;__place(cx,cy,'r');}
  G.cops.forEach((c,i)=>__thief(i,1+i,1));return G;};
window.__thief=(i,x,y)=>{const c=__game.G.cops[i];c.x=c.tx=x;c.y=c.ty=y;c.path=[];c.freeze=0;c.hidden=false;c.hideT=0;c.hideCd=0;c.caught=false;c.state='roam';c.stun=0;return c;};
window.__ico=()=>document.querySelector('#skill .sk-ico').textContent;
window.__aria=()=>document.getElementById('skill').getAttribute('aria-label');
window.__mlist=()=>[...document.querySelectorAll('#mlist li')].map(l=>l.textContent);
window.__pe=(el,type,x,y,id)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,button:0,buttons:type==='pointerup'||type==='pointercancel'?0:1}));
window.__bc=id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r};};
window.__put=(x,y)=>{const g=window.__game,p=g.G.p;p.fx=p.tx=p.ox=x;p.fy=p.ty=p.oy=y;p.path=[];p.moving=false;p.last=null;g.input.dir=null;g.input.dir2=null;g.input.buf=null;};
window.__pos=()=>{const p=window.__game.G.p;return{fx:+p.fx.toFixed(3),fy:+p.fy.toFixed(3),tx:p.tx,ty:p.ty};};`;
function block(src, head) {
  const i = src.indexOf(head); if (i < 0) return null;
  let j = src.indexOf('{', i), d = 0, k = j;
  for (; k < src.length; k++) { const c = src[k]; if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
  return src.slice(i, k + 1);
}
const CD = { shield: [8, 12], web: [8, 12], repulsor: [7, 10.5], quake: [9, 13.5], smoke: [10, 15], fly: [10, 15], speed: [8, 12], star: [9, 13.5], jump: [7, 10.5], heart: [12, 18], bolt: [8, 12], flame: [9, 13.5], vine: [8, 12], water: [8, 12], saber: [9, 13.5], dash: [6, 9], glide: [11, 16.5], lasso: [8, 12], jet: [11, 16.5], yodel: [8, 12], tele: [6, 9] };
const MUGK = { shield: ['shield', 5, 3], web: ['hold', 2.5, 1.5], repulsor: ['move'], quake: ['hold', 2, 1.2], smoke: ['hide', 2.5, 1.5], fly: ['pass', 2, 1], speed: ['speed', 2.5, 1.5], star: ['hide', 2.5, 1.5], jump: ['move'], heart: ['hold', 2, 1.2], bolt: ['hold', 2.5, 1.5], flame: ['speed', 2.5, 1.5], vine: ['hold', 2, 1.2], water: ['hold', 2, 1.2], saber: ['hold', 2.5, 1.5], dash: ['move'], glide: ['pass', 2.5, 1.3], lasso: ['hold', 2.5, 1.5], jet: ['hold', 2, 1.2], yodel: ['speed', 3, 1.5], tele: ['move'] };
const SFX24 = ['skShield', 'skWeb', 'skBoost', 'skQuake', 'skSmoke', 'skFly', 'skSpeed', 'skStar', 'skJump', 'skHeart', 'skBolt', 'skFlame', 'skVine', 'skWater', 'skSaber', 'skDash', 'skGlide', 'skLasso', 'skJet', 'skYodel', 'skTele', 'skUnlock', 'skMiniSfx', 'skLocked'];
/* 21종 도둑 잡기 같은 셋업 실행(현재·3c879a4 양쪽에서 같은 코드) — 결과를 숫자로 기록 */
const HUNT21 = async (page) => page.evaluate(async () => {
  const g = window.__game, out = {}, R0 = Math.random; let seed = 1;
  for (const [pid, id] of Object.entries(g.SKILL_OF)) for (const mini of [false, true]) {
    let t = 0x9e3779b9 ^ (seed++ * 2654435761); Math.random = () => { t |= 0; t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; /* 양쪽 같은 난수열 */
    const G = __hunt(pid, { mini }), cx = G.p.tx, cy = G.p.ty; __place(cx, cy, 'r');
    const pos = [[cx + 1, cy], [cx + 3, cy], [cx, cy + 2], [cx + 4, cy + 3], [cx - 7, cy]];
    pos.forEach((q, i) => __thief(i, q[0], q[1])); G.cops[2].hidden = true; G.cops[2].hideT = 2; G.t[cy][cx + 2] = 'L';
    const wcd = G.wcd, boost = G.boost; let a; try { a = g.trySkill(); } catch (e) { a = 'EX:' + e; }
    g.update(1 / 60);
    out[id + (mini ? ':mini' : '')] = { tier: G.skill && G.skill.tier, a, cd: G.skill && G.skill.cd, p: [+G.p.fx.toFixed(2), +G.p.fy.toFixed(2), G.p.tx, G.p.ty],
      th: G.cops.map(c => [+(c.freeze || 0).toFixed(2), +(c.stun || 0).toFixed(2), !!c.hidden, +c.x.toFixed(2), +c.y.toFixed(2), !!c.caught]),
      sk: { fly: +G.sk.fly.toFixed(2), speed: +G.sk.speed.toFixed(2), mul: G.sk.speedMul, inv: +G.sk.inv.toFixed(2), stealth: +G.sk.stealth.toFixed(2), pass: +G.sk.pass.toFixed(2) },
      fx: G.sk.fx.map(f => f.type).join(','), toast: __toast(), wcd: [wcd, G.wcd], boost: [boost, G.boost] };
  }
  Math.random = R0; return out;
});

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  // ── A. 정적 · 회귀 ──
  console.log('\n=== A. 정적 검사 ===');
  {
    const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    let synErr = null; scripts.forEach((s, i) => { try { new Function(s); } catch (e) { synErr = i + ':' + e.message; } });
    ok('A 인라인 스크립트 구문 오류 0', !synErr && scripts.length === 3, { synErr, n: scripts.length });
    const blk = s => { const a = s.indexOf('/*LEVELS*/'), b = s.indexOf('/*END*/'); return a >= 0 && b > a ? s.slice(a, b) : null; };
    ok(`A /*LEVELS*/~/*END*/ 18단계 = ${BASE_COMMIT} 한 글자 동일`, blk(baseSrc) && blk(baseSrc) === blk(src));
    const same = ['const SKIN_DEFS={', 'const ITEMS={', 'const TASKS={', 'const STICKERS=[', 'const MAZES=', 'const MUG=', 'const MUGUNGHWA=', 'const MUG_GIMMICK=', 'const MUG_PATTERNS=', 'const MUG_W=', 'const ZOMBIE=', 'const KEYMAP=', 'const PAD=', 'const DPAD=', 'const JOY_SENS=', 'const SFX={',
      'function whistle(', 'function actPress(', 'function pickStep(', 'function setDir(', 'function copPass(', 'function bfs(', 'function pathTo(', 'function snapshot(', 'function doSave(', 'function zombieSpawn(', 'function lookFrames(', 'function activeFrames(', 'function normLook(',
      'function zombieInfect(', 'function mugBlock(', 'function mugSpeedMul(', 'function hidden(', 'function stepPlayer(', 'function canWalk(', 'function startHunt(', 'function updThief(', 'function huntWin(', 'function loadSave(', 'function writeSave(',
      'function skDef(', 'function skScan(', 'function skNormal(', 'function skHold(', 'function skPush(', 'function skDash(', 'function skJump(', 'function skTele(', 'function skHuntTele(', 'function skLand(', 'function skFlyCell(', 'function trySkill(', 'function skillPress(', 'function skTick(', 'function drawSkillFX(', 'function drawSkillFXMug(', 'function resolveSet(', 'function setInfo(', 'function updateLookSkillBadge(', 'function mugTick(', 'function mugCatch('];
    const missing = same.filter(h => !block(src, h) || !block(baseSrc, h));
    const diff = same.filter(h => block(src, h) !== block(baseSrc, h));
    ok(`A 보호 원문 ${same.length}개(SKIN_DEFS·ITEMS·TASKS·STICKERS·MAZES·MUG*·ZOMBIE·PAD·DPAD·JOY_SENS·KEYMAP·SFX·whistle·actPress·pickStep·copPass·bfs·pathTo·snapshot·doSave·zombieSpawn·lookFrames·activeFrames·normLook·zombieInfect·mugBlock·mugSpeedMul·hidden·stepPlayer·canWalk·skScan·skNormal·skHold·trySkill…) = ${BASE_COMMIT}`, diff.length === 0 && missing.length === 0, { diff, missing });
    const pl = s => { const i = s.indexOf('const LOOK_PRESETS={};'); return s.slice(i, s.indexOf('const lk=', i)); };
    const partsBlk = s => { const i = s.indexOf('const PART_SLOTS='); return s.slice(i, s.indexOf('/* ---------- 프리셋 23종', i)); };
    const mk = (s, h, m) => { const b = block(s, h); return b && b.includes(m); };
    ok('A PARTS 정의 구역(112)·LOOK_PRESETS 23 정의 원문 동일 · lookFrames mk(24,28 · T32 mk(32,32 원문 동일', pl(src) === pl(baseSrc) && partsBlk(src) === partsBlk(baseSrc) && partsBlk(src).length > 1000 && mk(src, 'function lookFrames(', 'mk(24,28') && (src.split('\n').find(l => l.startsWith('const T32=')) || 'x') === (baseSrc.split('\n').find(l => l.startsWith('const T32=')) || 'y') && src.includes('const T32=(fn,ol)=>{const c=mk(32,32,'));
    /* index.html 전체 줄 diff: 바뀐 줄은 TASK 008 허용 지점뿐 */
    const d = execSync(`git diff -U0 ${BASE_COMMIT} -- index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString().split('\n').filter(l => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l));
    const allow = [/fly:skDef\(\{preset:'dc\.sky'/, /full:\{cd:10,dur:2/, /huntIcon:'🔎',huntName:'하늘 탐색'/, /sfx:'skFly',desc:'하늘을 날아 2초 동안 벽을 넘어가요!'/, /준비! 오른쪽 아래 버튼을 눌러 봐!/, /TASK 008: 도둑 잡기에서만 huntIcon/, /^\+const skView=/, /if\(S\)key=S\.id\+'\|'\+S\.tier/, /const D=(skView\()?SKILLS\[S\.id\]\),?ico=|const D=SKILLS\[S\.id\],ico=|const D=skView\(SKILLS\[S\.id\]\),ico=/, /🦹 도둑 모두 잡아라!/, /const APP_VER='v2-1[01]'/, /id="verBadge(Game)?" class="verbadge" aria-label="버전 v2-1[01]">v2-1[01]<\/span>/];
    const badLines = d.filter(l => !allow.some(re => re.test(l)));
    ok(`A index.html 바뀐 줄 ${d.length}개 = 허용 지점(SKILLS.fly·skView·paintSkillBtn·준비 토스트·#mlist·버전 3곳)뿐`, badLines.length === 0 && d.length > 0, { badLines: badLines.map(l => l.slice(0, 120)), n: d.length });
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), baseSw = execSync(`git show ${BASE_COMMIT}:sw.js`, { cwd: ROOT }).toString();
    const swL = sw.split('\n'), bL = baseSw.split('\n'), changed = swL.map((l, i) => l !== bL[i] ? i + 1 : 0).filter(Boolean);
    const code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok(`A sw.js CACHE_NAME '${CACHE}' · 바뀐 줄 1줄 · PRECACHE 7 · cache.addAll 미사용`, new RegExp(`CACHE_NAME = '${CACHE}'; /\\* index.html APP_VER 'v2-11'와 맞춘다 \\*/`).test(sw) && !/\.addAll\s*\(/.test(code) && changed.length === 1 && swL.length === bL.length && (sw.match(/^\s+'\.\/[^']*',?$/gm) || []).length === 7, { changed });
    ok("A APP_VER='v2-11' · >v2-11</span> 2곳 · aria-label=\"버전 v2-11\" 2곳 · v2-10 잔재 0", /const APP_VER='v2-11',OUTLINE='#1d2a44',SKIN='#ffcf9e',EYE='#1d2a44';/.test(src) && (src.match(/>v2-11<\/span>/g) || []).length === 2 && (src.match(/aria-label="버전 v2-11"/g) || []).length === 2 && !/v2-10/.test(src.replace(/police-thief-v2-10/g, '')));
    ok('A tests/verify-task001~007.js · check-maps.js 수정 없음', execSync(`git diff --name-only ${BASE_COMMIT} -- tests/verify-task001.js tests/verify-task002.js tests/verify-task003.js tests/verify-task004.js tests/verify-task005.js tests/verify-task006.js tests/verify-task007.js tests/check-maps.js`, { cwd: ROOT }).toString().trim() === '');
    const changedFiles = execSync(`git diff --name-only ${BASE_COMMIT}`, { cwd: ROOT }).toString() + execSync('git status --porcelain', { cwd: ROOT }).toString();
    ok('A 새 이미지 0 · manifest/아이콘/lobby-hero 변경 0 · memory/ 변경 0', !/\.(png|jpe?g|gif|webp|svg)\b/i.test(changedFiles) && !/manifest\.webmanifest/.test(changedFiles) && !/(^|\s|\/)memory\//.test(changedFiles), { changedFiles: changedFiles.split('\n').filter(Boolean) });
    const extUrls = (src.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+/g) || []).concat(src.match(/fetch\(\s*['"]https?:/g) || []).concat(src.match(/@import|fonts\.googleapis|cdn\./g) || []);
    ok('A 외부 CDN·폰트·스크립트 참조 0', extUrls.length === 0, extUrls);
    const sfxSrc = SFX24.filter(k => new RegExp(`\\b${k}:_sb\\(`).test(src)), sfxBase = SFX24.filter(k => new RegExp(`\\b${k}:_sb\\(`).test(baseSrc));
    ok('A SFX.sk* 24개 그대로(새 SFX 0)', sfxSrc.length === 24 && sfxBase.length === 24 && (src.match(/\bsk[A-Z]\w*:_sb\(/g) || []).length === (baseSrc.match(/\bsk[A-Z]\w*:_sb\(/g) || []).length);
    const hl = s => (s.split('\n').find(l => l.includes('helpSkill')) || '');
    ok('A #helpSkill 원문 = 3c879a4 (도움말 한 글자도 안 바꿈)', hl(src) && hl(src) === hl(baseSrc));
    const maps = execSync('node tests/check-maps.js', { cwd: ROOT }).toString();
    ok('A node tests/check-maps.js → ALL MAPS OK (18)', /ALL MAPS OK \(18\)/.test(maps));
  }

  // ── 비교본(3c879a4) 21종 도둑 잡기 결과 + SKILLS 데이터 ──
  const PB = await newPage(browser, VPS[0]); await boot(PB.page, null, URLB);
  const baseInfo = await PB.page.evaluate(() => { const g = window.__game; return { ver: g.APP_VER, skills: JSON.parse(JSON.stringify(g.SKILLS)), of: g.SKILL_OF, names: Object.keys(g) }; });
  const baseHunt = await HUNT21(PB.page);
  pushErr('base-3c879a4', PB); await PB.ctx.close();

  const P0 = await newPage(browser, VPS[0]); const page = P0.page;
  await boot(page, null);
  console.log('\n=== A2. 공개 이름 · SKILLS 데이터 ===');
  {
    const r = await page.evaluate(() => { const g = window.__game; return { ver: g.APP_VER, skills: JSON.parse(JSON.stringify(g.SKILLS)), of: g.SKILL_OF, names: Object.keys(g) }; });
    const miss = baseInfo.names.filter(n => !r.names.includes(n)), added = r.names.filter(n => !baseInfo.names.includes(n));
    ok(`A2 window.__game 기존 이름 ${baseInfo.names.length}개 전부 유지(제거 0) · 새 이름 ${added.length}개`, miss.length === 0 && baseInfo.ver === 'v2-10' && r.ver === 'v2-11', { miss, added });
    report.data.newNames = added;
    const KEYS = ['icon', 'name', 'kind', 'mug', 'hunt', 'mugV', 'full', 'mini', 'sfx', 'desc', 'preset', 'cat', 'mugCells'];
    const pick = d => JSON.stringify(Object.fromEntries(Object.keys(d).sort().map(k => [k, d[k]])));
    const others = Object.keys(baseInfo.skills).filter(k => k !== 'fly');
    const bad = others.filter(k => pick(r.skills[k]) !== pick(baseInfo.skills[k]));
    ok(`A SKILLS fly 제외 20종 전체 필드(${KEYS.slice(0, 10).join('·')}…) = ${BASE_COMMIT} JSON 동일 · SKILL_OF 21 매핑 동일`, others.length === 20 && bad.length === 0 && JSON.stringify(r.of) === JSON.stringify(baseInfo.of) && Object.keys(r.of).length === 21 && r.of['dc.sky'] === 'fly', { bad });
    const F = r.skills.fly;
    const flyOk = F.hunt === 'scan' && F.full.scan === 5.5 && F.full.scanT === 2 && F.mini.scan === 4.5 && F.mini.scanT === 1.5 && F.full.cd === 10 && F.mini.cd === 15 && F.full.dur === 2 && F.mini.dur === 1 && F.kind === 'pass' && F.mug === 'pass' && JSON.stringify(F.mugV) === '{"full":2,"mini":1}' && F.icon === '🕊️' && F.name === '하늘 비행' && F.sfx === 'skFly' && F.desc === '하늘을 날아 2초 동안 벽을 넘어가요!' && F.huntIcon === '🔎' && F.huntName === '하늘 탐색' && F.huntDesc === '하늘의 눈으로 반경 5.5칸 도둑을 찾아내 2초 동안 멈춰요!' && F.preset === 'dc.sky' && F.cat === 'dc';
    const flyRest = JSON.stringify(Object.assign({}, F, { hunt: 'move', huntIcon: undefined, huntName: undefined, huntDesc: undefined, full: { cd: 10, dur: 2 }, mini: { cd: 15, dur: 1 } }));
    ok('A SKILLS.fly 정정(정본): hunt scan · full 5.5/2 · mini 4.5/1.5 · cd 10/15 · dur 2/1 · kind·mug pass · mugV 2/1 · icon 🕊️ · name 하늘 비행 · sfx · desc · huntIcon 🔎 · huntName 하늘 탐색 · huntDesc — 나머지는 원본과 같음', flyOk && flyRest === JSON.stringify(baseInfo.skills.fly), F);
    ok('A huntIcon/huntName/huntDesc는 fly에만', Object.entries(r.skills).filter(([k, d]) => k !== 'fly' && (d.huntIcon || d.huntName || d.huntDesc)).length === 0);
    const cdBad = Object.keys(CD).filter(k => r.skills[k].full.cd !== CD[k][0] || r.skills[k].mini.cd !== CD[k][1]);
    const mugBad = Object.keys(MUGK).filter(k => r.skills[k].mug !== MUGK[k][0] || (MUGK[k][1] != null && (r.skills[k].mugV.full !== MUGK[k][1] || r.skills[k].mugV.mini !== MUGK[k][2])));
    ok('A CD(쿨 표) 21종 · MUGK(무궁화 표) 21종 그대로', cdBad.length === 0 && mugBad.length === 0, { cdBad, mugBad });
    ok('A2 verify-task007 A2 필드 검사(icon·name·desc·sfx·kind·mug·hunt·full·mini truthy) 21종 통과', Object.values(r.skills).every(d => d.icon && d.name && d.desc && d.sfx && d.kind && d.mug && d.hunt && d.full && d.mini));
  }

  // ── B. 도둑 잡기 dc.sky — scan 정정 ──
  console.log('\n=== B. 도둑 잡기 dc.sky = 🔎 하늘 탐색 ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, G = () => g.G, o = {};
      /* 표시 + 준비 토스트(실시간 2.5초) + HUD 4번째 줄 */
      { __hunt('dc.sky'); G().cops.forEach((c, i) => { __thief(i, 1 + i, 1); c.freeze = 99; }); await __fr(3);
        const b = document.getElementById('skill'); o.view = { id: G().skill.id, tier: G().skill.tier, cdMax: G().skill.cdMax, on: b.classList.contains('on'), disp: getComputedStyle(b).display, ico: __ico(), aria: __aria() };
        await __ms(2800); o.view.toast = __toast(); __step(.5); o.view.mlist = __mlist(); }
      /* 풀세트 발동 — 경계: 1 · (3,4)=5.0 · (5,2)=5.385 안 / (4,4)=5.657 · 7 밖 */
      { const g2 = __hunt('dc.sky'), cx = G().p.tx, cy = G().p.ty;
        const pos = [[cx + 1, cy], [cx + 3, cy + 4], [cx + 5, cy - 2], [cx - 4, cy - 4], [cx - 7, cy]]; pos.forEach((q, i) => __thief(i, q[0], q[1]));
        const d = pos.map(q => +Math.hypot(q[0] - cx, q[1] - cy).toFixed(3)); const wcd = G().wcd, boost = G().boost;
        const a = g.trySkill(); const fr = G().cops.map(c => +c.freeze.toFixed(3)); const ring = G().sk.fx.find(f => f.type === 'ring');
        const t = __toast(), fly0 = G().sk.fly, at = G().cops.map(c => [c.x, c.y]);
        let maxFly = 0; for (let i = 0; i < 119; i++) { g.update(1 / 60); maxFly = Math.max(maxFly, G().sk.fly); }
        const held = G().cops.slice(0, 3).every((c, i) => c.x === at[i][0] && c.y === at[i][1]);
        __step(.2); const fr2 = G().cops.map(c => +Math.max(0, c.freeze).toFixed(3)); const at2 = G().cops.map(c => [c.x, c.y]); __step(1);
        const movedAfter = G().cops.slice(0, 3).some((c, i) => c.caught || c.x !== at2[i][0] || c.y !== at2[i][1]);
        o.full = { d, a, fr, ring: ring && { r1: ring.r1, col: ring.col, r0: ring.r0 }, toast: t, fly0, maxFly, held, fr2, movedAfter, wcd: [wcd, G().wcd], boost: [boost, G().boost], cd: G().skill.cd }; }
      /* 숨은 도둑 */
      { __hunt('dc.sky'); const cx = G().p.tx, cy = G().p.ty; G().t[cy][cx + 2] = 'L'; G().t[cy][cx - 8] = 'L';
        const A = __thief(0, cx + 2, cy), B = __thief(1, cx - 8, cy); A.hidden = true; A.hideT = 2; B.hidden = true; B.hideT = 2; for (let i = 2; i < G().cops.length; i++)__thief(i, 1, 1 + i);
        g.trySkill(); o.hid = { A: [A.hidden, A.hideT, A.hideCd, +A.freeze.toFixed(3)], B: [B.hidden, +B.freeze.toFixed(3)], toast: __toast() }; }
      /* 아무도 없음 */
      { __hunt('dc.sky'); const fr0 = G().cops.map(c => c.freeze); const a = g.trySkill(); o.none = { a, cd: G().skill.cd, toast: __toast(), same: G().cops.every((c, i) => c.freeze === fr0[i]) }; }
      /* 벽 통과 0 — 진짜 미로(안쪽 벽 유지) */
      { __hunt('dc.sky', { open: false }); G().cops.forEach(c => { c.freeze = 99; });
        const p = G().p; let wall = null;
        for (const [d, dx, dy] of [['r', 1, 0], ['l', -1, 0], ['d', 0, 1], ['u', 0, -1]]) { const x = p.tx + dx, y = p.ty + dy; if (x > 0 && y > 0 && x < G().w - 1 && y < G().h - 1 && G().t[y][x] === '#') { wall = [d, x, y]; break; } }
        const a = g.trySkill(); const cw = g.canWalk(wall[1], wall[2]); g.setDir(wall[0], null); let maxFly = 0, onWall = false;
        for (let i = 0; i < 126; i++) { g.update(1 / 60); maxFly = Math.max(maxFly, G().sk.fly); if (G().p.tx === wall[1] && G().p.ty === wall[2]) onWall = true; if (g.canWalk(wall[1], wall[2])) onWall = true; }
        g.setDir(null, null); o.wall = { a, wall, cw, maxFly, onWall, tile: G().t[wall[2]][wall[1]] }; }
      /* 벽 너머 도둑 (유클리드 반경, 시야 무시) */
      { __hunt('dc.sky'); const cx = G().p.tx, cy = G().p.ty; for (let y = cy - 2; y <= cy + 2; y++)G().t[y][cx + 2] = '#';
        const A = __thief(0, cx + 4, cy); for (let i = 1; i < G().cops.length; i++)__thief(i, 1, 1 + i); g.trySkill(); o.behind = { fr: +A.freeze.toFixed(3), wall: G().t[cy][cx + 2] }; }
      /* 미니 세트 — (4,2)=4.472 안 / (3,4)=5.0 밖 · 1.5초 뒤 풀림 */
      { const G0 = __hunt('dc.sky', { mini: true }); await __fr(2); G().cops.forEach(c => c.freeze = 99); __step(.5); const ml = __mlist(); const cx = G().p.tx, cy = G().p.ty; const A = __thief(0, cx + 4, cy + 2), B = __thief(1, cx + 3, cy + 4); for (let i = 2; i < G().cops.length; i++)__thief(i, 1, 1 + i); const info = { tier: G().skill.tier, cdMax: G().skill.cdMax, aria: __aria(), ico: __ico(), cls: document.getElementById('skill').className };
        const a = g.trySkill(); const fa = +A.freeze.toFixed(3), fb = +B.freeze.toFixed(3), ring = G().sk.fx.find(f => f.type === 'ring'); __step(1.55);
        o.mini = Object.assign(info, { ml, a, fa, fb, r1: ring && ring.r1, after: +Math.max(0, A.freeze).toFixed(3), cd: G().skill.cd }); }
      /* 쿨타임 */
      { __hunt('dc.sky'); G().cops.forEach((c, i) => { __thief(i, 1 + i, 1); c.freeze = 99; }); const b = document.getElementById('skill');
        const a1 = g.trySkill(); const cd1 = G().skill.cd, cool = b.classList.contains('cooling'), num = b.querySelector('.sk-cd').textContent;
        const a2 = g.trySkill(); const t2 = __toast(), cd2 = G().skill.cd; __step(10.05); const ready = b.classList.contains('ready') && G().skill.cd === 0;
        const a3 = g.trySkill(); o.cool = { a1, cd1, cool, num, a2, t2, same: cd1 === cd2, ready, a3, uses: G().skill.uses }; }
      /* 잡힌 도둑 제외 */
      { __hunt('dc.sky'); const cx = G().p.tx, cy = G().p.ty; const A = __thief(0, cx + 1, cy), B = __thief(1, cx + 2, cy), C = __thief(2, cx, cy + 2); for (let i = 3; i < G().cops.length; i++)__thief(i, 1, 1 + i);
        B.caught = true; C.caught = true; C.hidden = true; g.trySkill(); o.caught = { A: +A.freeze.toFixed(3), B: B.freeze, C: [C.freeze, C.hidden], toast: __toast() }; }
      /* skillPress(실제 버튼 경로) */
      { __hunt('dc.sky'); const cx = G().p.tx, cy = G().p.ty; const A = __thief(0, cx + 2, cy); const b = document.getElementById('skill'), r = b.getBoundingClientRect();
        b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, buttons: 1 }));
        b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, buttons: 0 }));
        o.press = { uses: G().skill.uses, fr: +A.freeze.toFixed(3), fly: G().sk.fly }; }
      /* 호루라기(whistle) 그대로: 반경 5.5 · freeze 2.5 · wcd 8 */
      { __hunt('dc.sky'); const cx = G().p.tx, cy = G().p.ty; const A = __thief(0, cx + 3, cy); G().wcd = 0; g.whistle(); o.whistle = { fr: +A.freeze.toFixed(3), wcd: G().wcd, cd: G().skill.cd }; }
      return o;
    });
    report.data.B = r;
    const V = r.view;
    ok('B 표시: G.skill fly·full·cdMax 10 · #skill .on 보임 · .sk-ico 🔎 · aria "세트 스킬 하늘 탐색"', V.id === 'fly' && V.tier === 'full' && V.cdMax === 10 && V.on && V.disp !== 'none' && V.ico === '🔎' && V.aria === '세트 스킬 하늘 탐색', V);
    ok('B 2.5초 뒤 준비 토스트 "🔎 하늘 탐색 준비! 오른쪽 아래 버튼을 눌러 봐!"', V.toast === '🔎 하늘 탐색 준비! 오른쪽 아래 버튼을 눌러 봐!', V.toast);
    ok('B HUD #mlist 4줄 · 4번째 "🔎 오른쪽 버튼 = 5.5칸 탐색!"', V.mlist.length === 4 && V.mlist[0] === '🦹 도둑 모두 잡아라!' && V.mlist[2] === '🌳 덤불 도둑은 들어가 잡아!' && V.mlist[3] === '🔎 오른쪽 버튼 = 5.5칸 탐색!', V.mlist);
    const F = r.full;
    ok('B 풀세트 발동(경계): 1·5.0·5.385칸 freeze 2 · 5.657·7칸 freeze 0 · ring r1 5.5 col 120,230,255 · 토스트 "🔎 도둑 3명이 멈췄다!"', F.a === true && F.fr.join() === '2,2,2,0,0' && F.ring && F.ring.r1 === 5.5 && F.ring.col === '120,230,255' && F.toast === '🔎 도둑 3명이 멈췄다!', F);
    ok('B 동결 2초 동안 위치 불변 → 2.0초 뒤 freeze 0 · 다시 움직임 · G.sk.fly 내내 0', F.held && F.fr2.slice(0, 3).every(v => v === 0) && F.movedAfter && F.fly0 === 0 && F.maxFly === 0, { held: F.held, fr2: F.fr2, movedAfter: F.movedAfter, maxFly: F.maxFly });
    ok('B 호루라기 불변: 발동 전후 G.wcd·G.boost 변화 0', F.wcd[0] === F.wcd[1] && F.boost[0] === F.boost[1], { wcd: F.wcd, boost: F.boost });
    ok('B 숨은 도둑: 반경 안 → hidden false·hideT 0·hideCd 3·freeze 2 · 토스트 "🔎 숨은 도둑 1명을 찾아냈다!" · 반경 밖 숨은 도둑 그대로', r.hid.A.join() === 'false,0,3,2' && r.hid.B[0] === true && r.hid.B[1] === 0 && r.hid.toast === '🔎 숨은 도둑 1명을 찾아냈다!', r.hid);
    ok('B 아무도 없음: 발동 성공·쿨 10 · 토스트 "🔎 근처에 도둑이 없어요" · freeze 변화 0', r.none.a === true && r.none.cd === 10 && r.none.toast === '🔎 근처에 도둑이 없어요' && r.none.same, r.none);
    ok('B 벽 통과 0(핵심): 진짜 미로에서 발동 → 안쪽 벽 canWalk false · 벽 쪽 setDir 2.1초 → 벽 칸 진입 0 · G.sk.fly 최대 0', r.wall.a === true && r.wall.wall && r.wall.cw === false && !r.wall.onWall && r.wall.maxFly === 0 && r.wall.tile === '#', r.wall);
    ok('B 벽 너머 도둑(직선 4칸, 사이에 벽) → freeze 2 (유클리드·시야 무시 = 호루라기 방식)', r.behind.fr === 2 && r.behind.wall === '#', r.behind);
    const M = r.mini;
    ok('B 미니 세트: tier mini · cdMax 15 · aria "세트 스킬 (미니) 하늘 탐색" · 🔎 · .mini · HUD "🔎 오른쪽 버튼 = 4.5칸 탐색!" · 4.472칸 freeze 1.5 · 5.0칸 0 · ring 4.5 · 1.5초 뒤 풀림', M.tier === 'mini' && M.cdMax === 15 && M.aria === '세트 스킬 (미니) 하늘 탐색' && M.ico === '🔎' && /mini/.test(M.cls) && M.ml[3] === '🔎 오른쪽 버튼 = 4.5칸 탐색!' && M.ml.length === 4 && M.a === true && M.fa === 1.5 && M.fb === 0 && M.r1 === 4.5 && M.after === 0, M);
    const C = r.cool;
    ok('B 쿨타임: 발동 → cd 10·.cooling·.sk-cd "10" → 재탭 무효(토스트 "⏱ 10초 뒤에 다시 쓸 수 있어요"·cd 불변) → 10초 뒤 .ready·재발동·uses 2', C.a1 === true && C.cd1 === 10 && C.cool && C.num === '10' && C.a2 === false && C.t2 === '⏱ 10초 뒤에 다시 쓸 수 있어요' && C.same && C.ready && C.a3 === true && C.uses === 2, C);
    ok('B 잡힌 도둑 제외: caught 도둑 freeze·hidden 그대로 · 토스트 숫자 1명', r.caught.A === 2 && r.caught.B === 0 && r.caught.C[0] === 0 && r.caught.C[1] === true && r.caught.toast === '🔎 도둑 1명이 멈췄다!', r.caught);
    ok('B #skill 실탭(pointerdown → skillPress) → 발동 1회 · freeze 2 · fly 0', r.press.uses === 1 && r.press.fr === 2 && r.press.fly === 0, r.press);
    ok('B whistle() 그대로: 3칸 도둑 freeze 2.5 · wcd 8 · 스킬 쿨 영향 0', r.whistle.fr === 2.5 && r.whistle.wcd === 8 && r.whistle.cd === 0, r.whistle);
    /* 21종 × 풀/미니 — 3c879a4와 같은 셋업 결과 비교 */
    const cur = await HUNT21(page); report.data.hunt21 = { cur, base: baseHunt };
    const diffs = Object.keys(cur).filter(k => !k.startsWith('fly')).filter(k => JSON.stringify(cur[k]) !== JSON.stringify(baseHunt[k]));
    ok(`B 다른 20종 도둑 잡기 회귀(풀·미니 40건): 같은 셋업 결과(도둑 freeze·stun·hidden·위치, 플레이어 위치, G.sk, VFX, 토스트, wcd·boost) = ${BASE_COMMIT}`, Object.keys(cur).length === 42 && diffs.length === 0, { diffs: diffs.slice(0, 5), smoke: cur.smoke && cur.smoke.th, bolt: cur.bolt && cur.bolt.th });
    const f0 = cur.fly, fb = baseHunt.fly, f1 = cur['fly:mini'];
    ok('B fly만 바뀜: 3c879a4 = 벽 통과(G.sk.fly 2, 동결 0) → 지금 = scan(G.sk.fly 0, 5.5칸 안 도둑 4명 freeze 2, 7칸 0, 숨은 도둑 해제) · 미니 = 4.5칸·1.5', fb.sk.fly > 1.9 && fb.th.every(t => t[0] === 0) && f0.sk.fly === 0 && f0.th.map(t => t[0]).join() === '1.98,1.98,1.98,1.98,0' && f0.th[2][2] === false && f0.fx === 'ring' && f1.sk.fly === 0 && f1.th.map(t => t[0]).join() === '1.48,1.48,1.48,0,0', { base: fb.sk, cur: f0.th.map(t => t[0]), mini: f1.th.map(t => t[0]) });
    const S6 = ['smoke', 'shield', 'star', 'bolt', 'tele', 'dash'];
    console.log('  ℹ️ 21종 도둑 잡기 표(풀):'); for (const k of Object.keys(cur).filter(k => !k.includes(':'))) console.log(`     ${k.padEnd(8)} 지금 freeze=${cur[k].th.map(t => t[0]).join('/')} stun=${cur[k].th.map(t => t[1]).join('/')} p=${cur[k].p.slice(2).join(',')} · 3c879a4 freeze=${baseHunt[k].th.map(t => t[0]).join('/')} ${k === 'fly' ? '← 정정' : JSON.stringify(cur[k]) === JSON.stringify(baseHunt[k]) ? '= 동일' : '≠ 다름'}`);
    ok('B 대표 6종 값: smoke·shield·star scan(5.5칸 안 4명 freeze 1.98 = 2.0−1프레임) · bolt control(가까운 도둑 2.48) · tele 가장 가까운 도둑만 freeze 1.0 · dash 플레이어 4칸 이동', S6.every(k => cur[k]) && ['smoke', 'shield', 'star'].every(k => cur[k].th.map(t => t[0]).join() === '1.98,1.98,1.98,1.98,0') && cur.bolt.th[0][0] === 2.48 && cur.tele.th[0][0] === 0.98 && cur.tele.th.slice(1).every(t => t[0] === 0) && (cur.dash.p[2] !== f0.p[2] || cur.dash.p[3] !== f0.p[3]), S6.map(k => k + ':' + cur[k].th.map(t => t[0]).join('/') + '@' + cur[k].p.slice(2).join(',')));
    /* 전환 버그 회귀 (SKB.key의 view) */
    const tr = await page.evaluate(async () => {
      const g = window.__game, o = {};
      g.setLookPreset('thief', 'dc.sky'); g.setLookPreset('police', 'dc.sky');
      g.startLevel(0); g.closeModal(true); await __fr(2); o.lv1 = [__ico(), __aria(), g.G.skill.id];
      g.startHunt(0); await __fr(2); o.hunt1 = [__ico(), __aria(), g.G.skill.id];
      g.startLevel(0); g.closeModal(true); await __fr(2); o.lv2 = [__ico(), __aria()];
      g.startMaze(0); await __fr(2); o.maze = [__ico(), __aria()];
      g.startHunt(1); await __fr(2); o.hunt2 = [__ico(), __aria()];
      g.startZombie(0, { seed: 3 }); await __fr(2); o.zombie = [__ico(), __aria()];
      g.startMugunghwa(false, { seed: 3 }); await __fr(2); o.mug = [__ico(), __aria()];
      return o;
    });
    ok('B 전환 회귀: 플레이 🕊️ 하늘 비행 → 도둑 잡기 🔎 하늘 탐색 → 플레이 🕊️ → 미로 🕊️ → 도둑 잡기 🔎 → 좀비·무궁화 🕊️', tr.lv1.join() === '🕊️,세트 스킬 하늘 비행,fly' && tr.hunt1.join() === '🔎,세트 스킬 하늘 탐색,fly' && tr.lv2.join() === '🕊️,세트 스킬 하늘 비행' && tr.maze[0] === '🕊️' && tr.hunt2.join() === '🔎,세트 스킬 하늘 탐색' && tr.zombie.join() === '🕊️,세트 스킬 하늘 비행' && tr.mug.join() === '🕊️,세트 스킬 하늘 비행', tr);
    /* 다른 스킬 도둑 잡기: 아이콘·이름·#mlist 3줄 그대로 */
    const ob = await page.evaluate(async () => { const g = window.__game; g.setLookPreset('police', 'poke.pika'); g.startHunt(0); g.G.state = 'play'; await __fr(2); __step(.5); const r = { ico: __ico(), aria: __aria(), ml: __mlist() }; g.clearLook('police'); g.startHunt(0); g.G.state = 'play'; __step(.5); r.none = __mlist().length; return r; });
    ok('B 다른 스킬(bolt) 도둑 잡기: ⚡/세트 스킬 이름 그대로 · #mlist 3줄 · 세트 없음 3줄', ob.ico === '⚡' && ob.aria === '세트 스킬 10만볼트' && ob.ml.length === 3 && ob.none === 3, ob);
  }

  // ── C. 다른 모드 dc.sky 무손상 ──
  console.log('\n=== C. 다른 모드 dc.sky ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, G = () => g.G, o = {};
      /* 플레이(테스트 마당 = startLevel): verify-task007 C fly와 같은 절차 */
      { __arena('dc.sky', { cops: 0 }); G().t[3][5] = '#'; __place(4, 3, 'r'); await __fr(2); const ico = __ico(), aria = __aria(); const before = g.canWalk(5, 3);
        g.trySkill(); const fly = G().sk.fly, during = g.canWalk(5, 3), border = g.canWalk(0, 3); g.input.dir = 'r'; const seen = new Set();
        for (let i = 0; i < 40; i++) { g.update(1 / 60); seen.add(G().p.tx + ',' + G().p.ty); } g.input.dir = null; __step(.5);
        const pass = seen.has('5,3') && seen.has('6,3'); __place(5, 3, 'r'); __step(2.2); const p = G().p;
        o.level = { ico, aria, before, fly, during, border, pass, landed: [p.tx, p.ty, G().t[p.ty][p.tx]], end: G().sk.fly };
        __arena('dc.sky', { cops: 0, mini: true }); G().t[3][5] = '#'; __place(4, 3, 'r'); g.trySkill(); o.level.mini = [G().skill.tier, G().sk.fly]; }
      /* 1단계 실제 맵 */
      { g.setLookPreset('thief', 'dc.sky'); g.startLevel(0); g.closeModal(true); G().state = 'play'; await __fr(2); o.lv1 = [__ico(), __aria()]; g.trySkill(); o.lv1.push(G().sk.fly); }
      const innerWall = () => { const p = G().p; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.tx + dx, y = p.ty + dy; if (x > 0 && y > 0 && x < G().w - 1 && y < G().h - 1 && G().t[y][x] === '#') return [x, y]; } return null; };
      /* 미로 */
      { g.setLookPreset('thief', 'dc.sky'); g.startMaze(0); G().safe = 5; const w = innerWall(); const before = w && g.canWalk(w[0], w[1]); g.trySkill(); o.maze = { w, before, fly: G().sk.fly, wall: w && g.canWalk(w[0], w[1]) };
        g.resetSkillFx(); o.maze.reset = [G().sk.fly, G().skill.cd > 0]; }
      /* 좀비 */
      { g.setLookPreset('thief', 'dc.sky'); g.startZombie(0, { seed: 4 }); G().safe = 5; const w = innerWall(); g.trySkill(); o.zombie = { w, fly: G().sk.fly, wall: w && g.canWalk(w[0], w[1]), inv: G().sk.inv, stealth: G().sk.stealth }; }
      /* 무궁화: verify-task007 D 기믹 무시와 같은 절차 */
      { const mudAt = () => { const p = G().p; p.fx = p.tx = 5; p.fy = p.ty = 4; return g.mugSpeedMul(); };
        g.setLookPreset('thief', 'dc.sky'); g.startMugunghwa(false, { pattern: 'steady', seed: 7 }); G().safe = 0; g.mugGo('chant'); G().mug.len = 99; g.trySkill(); const m = G().mug, s = G().sk, p = G().p;
        const res = { pass: s.pass, fly: s.fly, mud: mudAt() }; m.gt = g.MUG.gateOpen + .1; res.gate = g.mugBlock(9, 3); const cc = m.cones[0].cells[Math.round(m.cones[0].s)]; res.cone = g.mugBlock(cc[0], cc[1]);
        m.cell = ''; m.noise = 0; p.fx = p.tx = 9; p.fy = p.ty = 1; g.mugTick(.001); res.noise = m.noise; res.ico = __ico();
        __setLook('thief', 'dc.sky', true); g.startMugunghwa(false, { pattern: 'steady', seed: 7 }); g.mugGo('chant'); G().mug.len = 99; g.trySkill(); res.mini = [G().skill.tier, G().sk.pass, G().sk.fly]; o.mug = res; }
      /* 꾸미기 배지 · 달성 토스트 · 로비 .skc */
      { g.clearLook('police'); g.openLook(); await __fr(2); document.getElementById('lookWhoP').click(); await __fr(1);
        const cat = document.querySelector('.lookcat[data-cat="dc"]'); cat && cat.click(); await __fr(1);
        const pre = document.querySelector('#lookPresets .lookpre[data-preset="dc.sky"]'); pre && pre.click(); await __fr(2);
        o.badge = { txt: document.getElementById('lookSkillBadge').textContent, toast: __toast(), who: g.lookUI.who }; g.closeLook(); g.show('title'); g.updateLobby(); await __fr(2);
        o.badge.skc = [...document.querySelectorAll('#skinBar .skinchip')].map(c => c.textContent); }
      return o;
    });
    report.data.C = r;
    const L = r.level;
    ok('C 플레이: 🕊️·"세트 스킬 하늘 비행" · fly 2 · 안쪽 벽 canWalk true · 반대편으로 빠져나감 · 테두리 불가 · 2초 뒤 착지 · 미니 1.0', L.ico === '🕊️' && L.aria === '세트 스킬 하늘 비행' && !L.before && L.fly === 2 && L.during && !L.border && L.pass && L.landed[2] !== '#' && L.end === 0 && L.mini[0] === 'mini' && L.mini[1] === 1 && r.lv1[0] === '🕊️' && r.lv1[2] === 2, { L, lv1: r.lv1 });
    ok('C 물음표 미로: fly 2 · 안쪽 벽 canWalk false→true · resetSkillFx → fly 0·쿨 유지', r.maze.w && r.maze.before === false && r.maze.fly === 2 && r.maze.wall === true && r.maze.reset[0] === 0 && r.maze.reset[1], r.maze);
    ok('C 좀비: fly 2 · 벽 통과 · inv 0 · stealth 0', r.zombie.w && r.zombie.fly === 2 && r.zombie.wall === true && r.zombie.inv === 0 && r.zombie.stealth === 0, r.zombie);
    ok('C 무궁화: pass 2(미니 1) · fly 0 · 바리케이드·콘 통과 · 진흙 1 · 낙엽 noise 0 · 🕊️', r.mug.pass === 2 && r.mug.fly === 0 && r.mug.gate === false && r.mug.cone === false && r.mug.mud === 1 && r.mug.noise === 0 && r.mug.ico === '🕊️' && r.mug.mini.join() === 'mini,1,0', r.mug);
    ok('C 꾸미기 경찰 dc.sky: #lookSkillBadge "하늘 비행" · 달성 토스트 "🎉 풀세트 완성! 하늘 비행 열림!" · 로비 경찰 칩 🕊️', r.badge.who === 'police' && /🕊️/.test(r.badge.txt) && /하늘 비행/.test(r.badge.txt) && !/탐색/.test(r.badge.txt) && r.badge.toast === '🎉 풀세트 완성! 하늘 비행 열림!' && r.badge.skc.some(t => /경찰/.test(t) && /🕊️/.test(t)), r.badge);
  }

  // ── D. 저장 ──
  console.log('\n=== D. 저장 ===');
  {
    const res = {};
    for (const k of Object.keys(OLD)) {
      await boot(page, OLD[k]);
      res[k] = await page.evaluate(async F => { const g = window.__game, S = g.SAVE; g.startHunt(0); g.G.state = 'play'; await __fr(2);
        const before = localStorage.getItem('policeThiefEscape_v2'); if (g.G.skill) { g.trySkill(); __step(.5); }
        return { f12: Object.fromEntries(F.map(f => [f, S[f]])), look: S.ext.look, skill: g.G.skill && g.G.skill.id, tier: g.G.skill && g.G.skill.tier, ico: __ico(), same: before === localStorage.getItem('policeThiefEscape_v2') }; }, FIELDS);
    }
    const f12ok = k => FIELDS.every(f => JSON.stringify(res[k].f12[f]) === JSON.stringify(base12[f]));
    ok('D 옛 저장 TASK 006형(look.police=dc.sky) → 12필드 diff 0 · ext.look 유지 · 도둑 잡기 fly full 🔎 · 스킬 사용 후 저장 문자열 diff 0', f12ok('t006') && JSON.stringify(res.t006.look.police) === JSON.stringify(SKY) && res.t006.skill === 'fly' && res.t006.tier === 'full' && res.t006.ico === '🔎' && res.t006.same, res.t006);
    ok('D 옛 저장 TASK 003·005형(look 없음) → 12필드 diff 0 · look null · 스킬 없음', ['t003', 't005'].every(k => f12ok(k) && res[k].look.police === null && res[k].skill === null && res[k].same));
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game); await page.evaluate(HELP_SRC);
    const rl = await page.evaluate(async () => { const g = window.__game; g.startHunt(0); await __fr(2); return { skill: g.G.skill.id, cd: g.G.skill.cd, ico: __ico(), noKey: !/"skill"|"cdMax"|tpUses|huntName/.test(localStorage.getItem('policeThiefEscape_v2')) }; });
    ok('D 새로고침 뒤 같은 스킬(fly)·쿨 0·🔎 · 저장에 스킬·쿨 키 0', rl.skill === 'fly' && rl.cd === 0 && rl.ico === '🔎' && rl.noKey, rl);
    const api = await page.evaluate(() => { const g = window.__game, o = {};
      g.setLookPreset('police', 'dc.sky'); const a = g.setInfo('police'); o.full = [a.skill, a.tier];
      __miniLook('police', 'dc.sky'); const b = g.setInfo('police'); o.mini = [b.skill, b.tier];
      o.badPart = g.setLookPart('police', 'head', '???'); o.okPart = g.setLookPart('police', 'hand', 'none');
      g.randomLook('police'); const rl = g.getLook('police'); o.rand = !!rl && ['head', 'top', 'bottom', 'shoes'].every(s => rl[s] && rl[s] !== 'none');
      g.clearLook('police'); o.clear = g.getLook('police'); o.legacy = g.setInfo('police').legacy; return o; });
    ok("D setInfo('police') dc.sky 풀 → fly/full · 미니 → fly/mini · setLookPart 잘못된 값 false · randomLook 유효 · clearLook → null(legacy)", api.full.join() === 'fly,full' && api.mini.join() === 'fly,mini' && api.badPart === false && api.okPart === true && api.rand && api.clear === null && api.legacy, api);
  }
  pushErr('main-phone', P0); await P0.ctx.close();

  // ── E. UI · 겹침 (폰 · 태블릿) + 스크린샷 ──
  for (const vp of VPS) {
    console.log(`\n=== E. [${vp.name}] ${vp.w}×${vp.h} ===`);
    const P = await newPage(browser, vp); const pg = P.page, T = vp.name; await boot(pg, null);
    await pg.evaluate(() => { window.__game.grantSticker('f_skin'); }); await sleep(4200); /* 첫 꾸미기 스티커 알림이 스크린샷을 가리지 않게 먼저 받아 둠 */
    const big = vp.w >= 700 ? 78 : 68, small = vp.w >= 700 ? 68 : 60;
    const lay = await pg.evaluate(async () => {
      const g = window.__game, out = {};
      for (const mini of [false, true]) {
        __hunt('dc.sky', { mini, k: 1, open: false }); g.G.cops.forEach(c => c.freeze = 99); await __fr(4); __step(.5); await __fr(2);
        const sk = document.getElementById('skill'), b = __vis(sk), act = __vis(document.getElementById('act'));
        const ids = ['pad', 'act', 'items', 'bBright', 'mis', 'verBadgeGame', 'tb', 'hp', 'lvname', 'coinHud', 'fx', 'mlist'].map(id => [id, __vis(document.getElementById(id))]).filter(x => x[1]);
        const mis = __vis(document.getElementById('mis')), ml = document.getElementById('mlist'), lis = [...ml.querySelectorAll('li')].map(l => l.getBoundingClientRect());
        out[mini ? 'mini' : 'full'] = { w: Math.round(b.width), h: Math.round(b.height), radius: getComputedStyle(sk).borderRadius, above: b.bottom <= act.top + .5, hits: ids.filter(([id, r]) => __inter(b, r)).map(x => x[0]),
          off: b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight, hs: document.documentElement.scrollWidth <= innerWidth, nLi: lis.length,
          liIn: lis.every(r => r.bottom <= mis.bottom + .5 && r.right <= mis.right + .5 && r.left >= mis.left - .5 && r.bottom <= innerHeight), misOn: mis.bottom <= innerHeight && mis.right <= innerWidth,
          border: getComputedStyle(sk).borderStyle, tag: getComputedStyle(sk.querySelector('.sk-tag')).display };
      }
      return out;
    });
    ok(`E [${T}] 도둑 잡기 dc.sky #skill 풀 ${big}px/미니 ${small}px 원형 · #act 위 · 겹침 0 · 화면 밖 0 · 가로 넘침 0 · #mlist 4줄 #mis 안 · 미니 점선+태그`,
      lay.full.w === big && lay.full.h === big && lay.mini.w === small && lay.full.radius === '50%' && ['full', 'mini'].every(k => lay[k].above && lay[k].hits.length === 0 && !lay[k].off && lay[k].hs && lay[k].nLi === 4 && lay[k].liIn && lay[k].misOn) && lay.mini.border === 'dashed' && lay.mini.tag !== 'none', lay);
    /* 스크린샷 1: 발동 순간(링 + 😵 여러 명) */
    await pg.evaluate(async () => { const g = window.__game, G = __hunt('dc.sky', { k: 1 }), cx = G.p.tx, cy = G.p.ty; [[cx + 1, cy], [cx - 2, cy + 2], [cx + 3, cy - 3], [cx - 3, cy - 1]].forEach((q, i) => i < G.cops.length && __thief(i, q[0], q[1])); await __fr(2); g.trySkill(); __step(.2); __freeze(); await __fr(3); });
    await pg.waitForTimeout(120); await shot(pg, `1-${T}-hunt-sky-scan`);
    /* 2: 숨은 도둑 전/후 */
    await pg.evaluate(async () => { const g = window.__game, G = __hunt('dc.sky', { k: 1 }), cx = G.p.tx, cy = G.p.ty; G.t[cy][cx + 2] = 'L'; G.t[cy + 1][cx - 2] = 'L'; const A = __thief(0, cx + 2, cy), B = __thief(1, cx - 2, cy + 1); A.hidden = B.hidden = true; A.hideT = B.hideT = 5; for (let i = 2; i < G.cops.length; i++)__thief(i, 1, 1 + i); window.__hd = [A, B]; G.state = 'paused'; await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `2-${T}-hidden-before`);
    await pg.evaluate(async () => { const g = window.__game; g.G.state = 'play'; g.trySkill(); __step(.2); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `2-${T}-hidden-after`);
    /* 3: 미니 */
    await pg.evaluate(async () => { const g = window.__game, G = __hunt('dc.sky', { k: 1, mini: true }), cx = G.p.tx, cy = G.p.ty; G.cops.forEach(c => c.freeze = 99); await __fr(2); __step(.5); __thief(0, cx + 4, cy + 2); __thief(1, cx + 3, cy + 4); __thief(2, cx - 2, cy - 2); g.trySkill(); __step(.2); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `3-${T}-hunt-sky-mini`);
    /* 4: 버튼 클로즈업 — 도둑 잡기 🔎 vs 플레이 🕊️ (같은 세트, 전환 직후) */
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'dc.sky'); g.setLookPreset('police', 'dc.sky'); g.startLevel(0); g.closeModal(true); await __fr(2); g.startHunt(0); await __fr(3); });
    await pg.locator('#skill').screenshot({ path: path.join(OUT, `4-${T}-skill-hunt-search.png`) });
    await pg.evaluate(async () => { const g = window.__game; g.startLevel(0); g.closeModal(true); await __fr(3); });
    await pg.locator('#skill').screenshot({ path: path.join(OUT, `4-${T}-skill-level-fly.png`) });
    /* 5: HUD #mlist 4줄 vs bolt 3줄 */
    await pg.evaluate(async () => { const g = window.__game; __hunt('dc.sky', { k: 1, open: false }); g.G.cops.forEach(c => c.freeze = 99); __step(.5); __freeze(); await __fr(3); });
    await shot(pg, `5-${T}-hud-mlist-sky`);
    await pg.evaluate(async () => { const g = window.__game; __hunt('poke.pika', { k: 1, open: false }); g.G.cops.forEach(c => c.freeze = 99); __step(.5); __freeze(); await __fr(3); });
    await shot(pg, `5-${T}-hud-mlist-bolt`);
    /* 6: 미로 dc.sky 비행(벽 통과 중) */
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'dc.sky'); g.startMaze(0); g.G.safe = 5; const p = g.G.p; p.last = g.canWalk(p.tx + 1, p.ty) ? 'd' : 'r'; g.trySkill(); g.input.dir = p.last; __step(.45); g.input.dir = null; __freeze(); await __fr(2); });
    await pg.waitForTimeout(120); await shot(pg, `6-${T}-maze-fly`);
    /* 7: 버전 배지 */
    const vb = await pg.evaluate(async () => { const g = window.__game; g.show('title'); await __fr(2); const a = document.getElementById('verBadge'); const r = { lobby: a.textContent, laria: a.getAttribute('aria-label'), lpe: getComputedStyle(a).pointerEvents, hits: [] };
      for (const code of ["g.startLevel(0);g.closeModal(true)", "g.startMaze(0)", "g.startHunt(0)", "g.startZombie(0,{seed:3})", "g.startMugunghwa(false,{seed:3})"]) { eval(code); await __fr(3); const b = document.getElementById('verBadgeGame'); r.game = b.textContent; r.gpe = getComputedStyle(b).pointerEvents; if (__inter(__vis(b), __vis(document.getElementById('skill')))) r.hits.push(code); }
      r.ver = g.APP_VER; g.show('title'); await __fr(2); return r; });
    await shot(pg, `7-${T}-badge-lobby-v2-11`);
    await pg.evaluate(async () => { const g = window.__game; g.startHunt(0); await __fr(3); }); await shot(pg, `7-${T}-badge-game-v2-11`);
    ok(`G [${T}] APP_VER v2-11 · #verBadge/#verBadgeGame 'v2-11'(aria 버전 v2-11) · pointer-events none · 5모드 #skill과 겹침 0`, vb.ver === 'v2-11' && vb.lobby === 'v2-11' && vb.game === 'v2-11' && vb.laria === '버전 v2-11' && vb.lpe === 'none' && vb.gpe === 'none' && vb.hits.length === 0, vb);
    pushErr('E-' + T, P); await P.ctx.close();
  }

  /* E 멀티터치: #skill + #dU 동시 (도둑 잡기 dc.sky, CDP 두 손가락) */
  console.log('\n=== E. 멀티터치 ===');
  {
    const P = await newPage(browser, VPS[0]); const pg = P.page; await boot(pg, null);
    const cdp = await P.ctx.newCDPSession(pg);
    const center = id => pg.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
    await pg.evaluate(async () => { const g = window.__game, G = __hunt('dc.sky', { k: 1 }), cx = G.p.tx, cy = G.p.ty; __thief(0, cx + 2, cy); for (let i = 1; i < G.cops.length; i++) { __thief(i, 1, 1 + i); G.cops[i].freeze = 99; } await __fr(2); });
    const y0 = await pg.evaluate(() => window.__game.G.p.fy);
    const dU = await center('dU'), sk = await center('skill');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: dU.x, y: dU.y, id: 1 }] }); await sleep(120);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: dU.x, y: dU.y, id: 1 }, { x: sk.x, y: sk.y, id: 2 }] }); await sleep(60);
    const mid = await pg.evaluate(() => ({ uses: window.__game.G.skill.uses, dir: window.__game.input.dir, fr: window.__game.G.cops[0].freeze > 1.5, fly: window.__game.G.sk.fly }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: sk.x, y: sk.y, id: 2 }] }); await sleep(400);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(300);
    const y1 = await pg.evaluate(() => window.__game.G.p.fy);
    ok('E 멀티터치: #dU 누른 채 #skill 탭 → 스캔 발동(도둑 freeze) + 위로 이동 유지', mid.uses === 1 && mid.dir === 'u' && mid.fr && mid.fly === 0 && y0 - y1 >= 1, { mid, y0, y1 });
    pushErr('E-multitouch', P); await P.ctx.close();
  }

  // ── F. 좀비 스폰 120판 · D-pad ──
  console.log('\n=== F. 좀비 스폰 120판 · D-pad ===');
  {
    const P = await newPage(browser, VPS[0]); const page2 = P.page; await boot(page2, null);
    const z = await page2.evaluate(async () => {
      const g = window.__game, zp = (G) => (x, y) => { const c = G.t[y] && G.t[y][x]; return c === '.' || c === 'o' || c === 'L'; };
      const runs = []; const r0 = g.ZSPAWN ? g.ZSPAWN.relax : null;
      const dist = (G, sx, sy) => { const w = G.w, h = G.h, d = new Int16Array(w * h).fill(-1), q = [sx + sy * w], pass = zp(G); d[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i], x = c % w, y = (c - x) / w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const n = nx + ny * w; if (d[n] >= 0 || !pass(nx, ny)) continue; d[n] = d[c] + 1; q.push(n); } } return d; };
      for (let k = 0; k < 3; k++) for (let n = 0; n < 40; n++) for (const mode of ['still', 'rand']) {
        g.startZombie(k); const G = g.G, S = G.start, d = dist(G, S[0], S[1]);
        const Z = G.cops.filter(c => c.zombie), N = G.cops.filter(c => !c.zombie);
        const m = { k, mode, nz: Z.length, nn: N.length, zPath: Math.min(...Z.map(c => d[c.x + c.y * G.w])), zEuc: Math.min(...Z.map(c => Math.hypot(c.x - S[0], c.y - S[1]))), zMan: Math.min(...Z.map(c => Math.abs(c.x - S[0]) + Math.abs(c.y - S[1]))),
          nPath: Math.min(...N.map(c => d[c.x + c.y * G.w])), nEuc: Math.min(...N.map(c => Math.hypot(c.x - S[0], c.y - S[1]))), nMan: Math.min(...N.map(c => Math.abs(c.x - S[0]) + Math.abs(c.y - S[1]))) };
        let zn = 1e9, zne = 1e9; for (const c of N) { const dc = dist(G, c.x, c.y); for (const zz of Z) { zn = Math.min(zn, dc[zz.x + zz.y * G.w] < 0 ? 1e9 : dc[zz.x + zz.y * G.w]); zne = Math.min(zne, Math.hypot(c.x - zz.x, c.y - zz.y)); } }
        m.znPath = zn; m.znEuc = zne;
        const hp0 = G.hp; let sees15 = false, inf5 = 0, bite5 = 0, dead5 = false, hpLoss5 = 0;
        for (let i = 0; i < 300; i++) {
          if (mode === 'rand' && i % 24 === 0) { const p = G.p, opts = [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]].filter(([_, dx, dy]) => g.canWalk(p.tx + dx, p.ty + dy)); const o = opts[Math.random() * opts.length | 0]; g.setDir(o ? o[0] : null, null); }
          g.update(1 / 60); const t = (i + 1) / 60;
          if (t <= 1.5 && G.cops.some(c => !c.zombie && c.sees)) sees15 = true;
          if (t <= 5) { inf5 = G.zombie.infected; bite5 = G.zombie.hits; dead5 = G.state === 'dead'; hpLoss5 = hp0 - G.hp; }
          if (G.state !== 'play') break;
        }
        g.setDir(null, null); Object.assign(m, { sees15, inf5, bite5, dead5, hpLoss5 }); runs.push(m);
      }
      g.show('title'); return { runs, relax: g.ZSPAWN ? g.ZSPAWN.relax - (r0 || 0) : null };
    });
    const runs = z.runs, still = runs.filter(r => r.mode === 'still'), rand = runs.filter(r => r.mode === 'rand'), mn = k => Math.min(...runs.map(r => r[k]));
    const s = { infStill: still.filter(r => r.inf5 > 0).length, sees15: runs.filter(r => r.sees15).length, deadStill: still.filter(r => r.dead5).length, hpStill: still.filter(r => r.hpLoss5 > 0).length, deadRand: rand.filter(r => r.dead5).length, hpRand: rand.filter(r => r.hpLoss5 > 0).length, bite5: runs.filter(r => r.bite5 > 0).length,
      zPath: mn('zPath'), zEuc: +mn('zEuc').toFixed(2), zMan: mn('zMan'), nPath: mn('nPath'), nEuc: +mn('nEuc').toFixed(2), nMan: mn('nMan'), znPath: mn('znPath'), znEuc: +mn('znEuc').toFixed(2), counts: [...new Set(runs.map(r => r.k + ':' + r.nz + '/' + r.nn))].join(' '), relax: z.relax };
    report.data.zombie = s;
    ok(`F 좀비 120판(×정지/무작위): 0~5초 자동 감염 ${s.infStill}/120(≤1) · 1.5초 sees ${s.sees15} · 정지 사망 ${s.deadStill}·하트 ${s.hpStill} · 무작위 사망 ${s.deadRand}·하트 ${s.hpRand} · 5초 물림 ${s.bite5}`, s.infStill <= 1 && s.sees15 === 0 && s.deadStill === 0 && s.hpStill === 0 && s.deadRand === 0 && s.hpRand === 0 && s.bite5 === 0, s);
    ok(`F 스폰 거리 하한: 좀비 경로 ${s.zPath}(≥12)·직선 ${s.zEuc}(≥6)·맨해튼 ${s.zMan}(≥4) · 일반 ${s.nPath}/${s.nEuc}/${s.nMan}(≥12/6/6) · 좀비↔일반 ${s.znPath}/${s.znEuc}(≥6/4) · 수 ${s.counts} · relax ${s.relax}`, s.zPath >= 12 && s.zEuc >= 6 && s.zMan >= 4 && s.nPath >= 12 && s.nEuc >= 6 && s.nMan >= 6 && s.znPath >= 6 && s.znEuc >= 4 && s.counts === '0:5/2 1:6/3 2:8/4' && s.relax === 0);
    /* D-pad: 톡 1칸 · 길게 연속 · 감도 · 모드 전환 (verify-task005 A·B 절차) */
    await page2.evaluate(() => window.__game.startMugunghwa(true)); await sleep(200);
    const dp = await page2.evaluate(async () => {
      const g = window.__game, o = {};
      __put(3, 1); await __fr(2); let b = document.getElementById('dR'), c = __bc('dR'); __pe(b, 'pointerdown', c.x, c.y, 11); await __ms(90); __pe(b, 'pointerup', c.x, c.y, 11); await __ms(800); o.tap = __pos();
      __put(1, 1); await __fr(2); c = __bc('dR'); __pe(b, 'pointerdown', c.x, c.y, 13); await __ms(600); const at = __pos(); __pe(b, 'pointerup', c.x, c.y, 13); await __ms(800); o.hold = { at: at.fx - 1, final: __pos().tx - 1, still: __pos().fx === __pos().tx, buf: g.input.buf, dir: g.input.dir };
      const sens = {}; for (const k of ['low', 'normal', 'high']) { g.setJoySens(k); sens[k] = [g.PAD.dead, g.PAD.gamma, g.PAD.diag, g.getJoySens()]; } g.setJoySens('normal'); o.sens = sens;
      g.setPadMode('stick'); o.stick = [g.getPadMode(), document.getElementById('pad').classList.contains('stick')]; g.setPadMode('dpad'); o.dpad = [g.getPadMode(), document.getElementById('pad').classList.contains('dpad')];
      o.js = JSON.stringify(g.JOY_SENS); return o;
    });
    ok('F D-pad: #dR 톡(90ms) → 정확히 1칸 · 길게(0.6초) → 연속 이동 후 그 칸에서 정지(buf·dir null)', dp.tap.tx === 4 && dp.tap.ty === 1 && dp.tap.fx === 4 && dp.hold.at >= 2 && dp.hold.final === Math.ceil(dp.hold.at - 1e-6) && dp.hold.still && dp.hold.buf === null && dp.hold.dir === null, dp);
    ok('F 조이스틱 감도 low/normal/high 데드존 .14/.12/.10 · 감마 1.5/1/.65 · 대각 .56/.44/.34 · setPadMode stick↔dpad', JSON.stringify(dp.sens) === JSON.stringify({ low: [.14, 1.5, .56, 'low'], normal: [.12, 1, .44, 'normal'], high: [.10, .65, .34, 'high'] }) && dp.stick.join() === 'stick,true' && dp.dpad.join() === 'dpad,true', dp.sens);
    /* 방향키 누른 채 #act(호루라기) 동시 — 도둑 잡기 */
    const wh = await page2.evaluate(async () => { const g = window.__game, G = __hunt('dc.sky', { k: 1 }); G.cops.forEach(c => c.freeze = 99); G.wcd = 0; await __fr(2); const y0 = G.p.fy;
      const bu = document.getElementById('dU'), cu = __bc('dU'), ba = document.getElementById('act'), ca = __bc('act');
      __pe(bu, 'pointerdown', cu.x, cu.y, 21); await __ms(80); __pe(ba, 'pointerdown', ca.x, ca.y, 22); await __ms(30); __pe(ba, 'pointerup', ca.x, ca.y, 22);
      const sb = document.getElementById('skill'), cs = __bc('skill'); sb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 23, pointerType: 'touch', clientX: cs.x, clientY: cs.y, button: 0, buttons: 1 }));
      await __ms(300); const r = { wcd: G.wcd > 7, uses: G.skill.uses, dir: g.input.dir }; __pe(bu, 'pointerup', cu.x, cu.y, 21); await __ms(400); r.dy = y0 - G.p.fy; return r; });
    ok('F 방향키 누른 채 #act(호루라기)·#skill 동시 → 둘 다 동작 · 이동 유지', wh.wcd && wh.uses === 1 && wh.dir === 'u' && wh.dy >= 1, wh);
    pushErr('F', P); await P.ctx.close();
  }

  // ── H. 성능 ──
  console.log('\n=== H. 성능 ===');
  {
    const P = await newPage(browser, VPS[1]); const pg = P.page; await boot(pg, null);
    const perf = await pg.evaluate(async () => {
      const g = window.__game, out = {};
      const run = async (label, setup, every) => {
        setup(); g.G.state = 'paused'; await __fr(3);
        const b0 = g.LOOK_STAT.builds, c0 = g.SET_STAT.calc, ts = [], iv = []; let last = performance.now();
        await new Promise(res => { let i = 0; const f = () => { const n = performance.now(); iv.push(n - last); last = n; g.G.state = 'play'; g.G.hp = 3;
          if (every && i % every === 0) { g.G.skill.cd = 0; g.trySkill(); }
          const t0 = performance.now(); g.update(1 / 60); g.draw(performance.now() / 1000); ts.push(performance.now() - t0); g.G.state = 'paused'; if (++i >= 120) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
        iv.shift(); iv.sort((a, b) => a - b);
        out[label] = { cops: g.G.cops.length, avg: +(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(3), rafMed: +iv[iv.length >> 1].toFixed(2), builds: g.LOOK_STAT.builds - b0, calc: g.SET_STAT.calc - c0 };
      };
      await run('zombie-none', () => { g.clearLook('thief'); g.startZombie(2, { seed: 11 }); g.G.safe = 0; }, 0);
      await run('zombie-sky-fly', () => { g.setLookPreset('thief', 'dc.sky'); g.startZombie(2, { seed: 11 }); g.G.safe = 0; }, 30);
      await run('hunt-sky-scan', () => { g.setLookPreset('police', 'dc.sky'); g.startHunt(2); }, 30);
      /* SKB.writes: 준비 상태에서 프레임 진행 → DOM 갱신 0 */
      g.setLookPreset('police', 'dc.sky'); g.startHunt(1); g.G.state = 'play'; g.G.cops.forEach(c => c.freeze = 99); g.update(1 / 60); const w0 = g.SKB.writes; for (let i = 0; i < 120; i++) g.update(1 / 60); out.idleWrites = g.SKB.writes - w0;
      g.trySkill(); const w1 = g.SKB.writes; const keys = new Set(); for (let i = 0; i < 120; i++) { g.update(1 / 60); keys.add(g.SKB.key); } out.coolWrites = g.SKB.writes - w1; out.coolKeys = keys.size; g.show('title');
      return out;
    });
    report.data.H = perf;
    const ps = ['zombie-none', 'zombie-sky-fly', 'hunt-sky-scan'].map(k => perf[k]);
    ok('H 좀비 8+일반 4(스킬 없음·dc.sky 비행) · 도둑 잡기 dc.sky 0.5초마다 스캔: update+draw 평균 ≤4ms · rAF 중앙값 ≤20ms · 룩 합성 0 · resolveSet 계산 0', ps.every(v => v.avg <= 4 && v.rafMed <= 20 && v.builds === 0 && v.calc === 0) && perf['zombie-none'].cops >= 12, perf);
    ok('H paintSkillBtn: 준비 상태 120프레임 DOM 갱신 0 · 쿨 중 갱신 수 = 상태 키 변화 수', perf.idleWrites === 0 && perf.coolWrites <= perf.coolKeys, { idle: perf.idleWrites, cool: perf.coolWrites, keys: perf.coolKeys });
    pushErr('perf', P); await P.ctx.close();
  }

  // ── G. 서비스워커 v2-11 ──
  console.log('\n=== G. 서비스워커 v2-11 ===');
  const PRE = ['/Police-Thief-Escape/', '/Police-Thief-Escape/index.html', '/Police-Thief-Escape/manifest.webmanifest', '/Police-Thief-Escape/lobby-hero.jpg', '/Police-Thief-Escape/icon-192.png', '/Police-Thief-Escape/icon-512.png', '/Police-Thief-Escape/apple-touch-icon.png'];
  const swBoot = async (vp, seedOld) => {
    const P = await newPage(browser, vp, { sw: true }); serverUp = true;
    if (seedOld) { await P.page.goto(URL0 + 'manifest.webmanifest', { waitUntil: 'load' }); await P.page.evaluate(async C => { const c = await caches.open(C); await c.put('/Police-Thief-Escape/old', new Response('old')); }, OLD_CACHE); }
    await P.page.goto(URL0, { waitUntil: 'load' });
    await P.page.evaluate(() => navigator.serviceWorker.ready);
    for (let n = 0; n < 10; n++) { if (await P.page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
    await sleep(700);
    const info = await P.page.evaluate(async C => { const reg = await navigator.serviceWorker.getRegistration(); const keys = await caches.keys(); const c = await caches.open(C); return { active: !!(reg && reg.active), ctrl: !!navigator.serviceWorker.controller, keys, entries: (await c.keys()).map(r => new URL(r.url).pathname) }; }, CACHE);
    return { ...P, info };
  };
  const offNav = async (P, url) => { serverUp = false; await P.ctx.setOffline(true); const resp = await P.page.goto(url, { waitUntil: 'load' }).catch(e => ({ err: String(e) })); if (resp && resp.err) return { err: resp.err }; return { status: resp.status(), ctype: resp.headers()['content-type'] }; };
  for (const vp of VPS) {
    const P = await swBoot(vp, true);
    ok(`G SW [${vp.name}]: 옛 ${OLD_CACHE} 캐시 → activate 뒤 [${P.info.keys}]만 · 프리캐시 7항목`, P.info.active && P.info.ctrl && P.info.keys.length === 1 && P.info.keys[0] === CACHE && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(400); await P.page.evaluate(HELP_SRC);
    const st = await P.page.evaluate(async () => { const g = window.__game; if (!g) return { game: false }; const G = __hunt('dc.sky', { k: 1 }), cx = G.p.tx, cy = G.p.ty; __thief(0, cx + 2, cy); __thief(1, cx - 1, cy + 2); await __fr(2); const a = g.trySkill(); const fr = G.cops[0].freeze; __step(.15); __freeze(); await __fr(3); return { game: true, a, fr, fly: G.sk.fly, ico: __ico(), ver: g.APP_VER, badge: document.getElementById('verBadgeGame').textContent }; });
    await shot(P.page, `7-offline-v2-11-hunt-scan-${vp.name}`);
    ok(`G SW S1 [${vp.name}]: 오프라인 루트 200 text/html · 오프라인 도둑 잡기 dc.sky 스캔 1회(도둑 freeze 2.0 · fly 0 · 🔎) · v2-11`, nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.a && st.fr === 2 && st.fly === 0 && st.ico === '🔎' && st.ver === 'v2-11' && st.badge === 'v2-11', { nav, st });
    pushErr('sw-S1-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300);
    const st = await P.page.evaluate(() => ({ game: !!window.__game, ver: window.__game && window.__game.APP_VER }));
    ok('G SW S2: 오프라인 ?test=1 → 앱 화면(v2-11)', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.ver === 'v2-11', { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent }; });
    await shot(P.page, 'G-sw-S3b-offline-card');
    ok('G SW S3b: 캐시 비움 → 오프라인 카드 + 🔄 다시 시도', /text\/html/.test(nav.ctype || '') && card.h1 === '오프라인 상태예요' && card.btn && card.btn.includes('다시 시도'), { nav, card });
    pushErr('sw-S3b', P); await P.ctx.close();
  }
  serverUp = true;

  ok('외부 요청 0 (localhost 외 도메인 없음)', extReq.length === 0, extReq.slice(0, 5));
  const errSum = Object.values(errTotals).reduce((a, e) => ({ console: a.console + e.console, page: a.page + e.page }), { console: 0, page: 0 });
  ok('전체: console.error 0 · pageerror 0 (모든 컨텍스트 합계, 3c879a4 비교본 포함)', errSum.console === 0 && errSum.page === 0, { errSum, detail: Object.fromEntries(Object.entries(errTotals).filter(([k, v]) => v.console || v.page)) });
  report.errTotals = errTotals;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}   (스크린샷·report.json: ${OUT})`);
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(2); });
