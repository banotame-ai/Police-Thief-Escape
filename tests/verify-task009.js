// TASK 009 검증: 🐢 불꽃 브레스(거북 대왕 mario.koopa) · 🧱 마법 벽(마법사 fantasy.wizard) — 새 캐릭터 2종 · SW v2-12
// 사용: node tests/verify-task009.js <스크린샷 폴더(저장소 밖 권장)>
// 정적 비교 기준 = TASK 008 머지 커밋 5e392ab. 같은 서버의 /Police-Thief-Escape/_base/ 에 5e392ab index.html을 띄워 기존 21종 결과를 나란히 비교한다.
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task009'));
const BASE = '/Police-Thief-Escape/', PORT = 8775, CACHE = 'police-thief-v2-12', OLD_CACHE = 'police-thief-v2-11', BASE_COMMIT = '5e392ab';
fs.mkdirSync(OUT, { recursive: true });
const baseSrc = execSync(`git show ${BASE_COMMIT}:index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString();
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true;
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  if (u.startsWith('_base/')) { /* 5e392ab 비교본: index.html만 옛 원문, 나머지 자산은 현재 파일 */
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
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };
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
const NEW_PARTS = [['head', 'headKoopa', 'mario', '뿔 난 초록 거북 대왕 머리'], ['top', 'bodyKoopa', 'mario', '거북 대왕 뱃가죽 몸'], ['bottom', 'legsKoopa', 'mario', '거북 대왕 다리'], ['shoes', 'shoesKoopa', 'mario', '주황 발톱 부츠'], ['back', 'shellKoopa', 'mario', '가시 등껍질'],
  ['head', 'hatWizard', 'fantasy', '뾰족 별 마법사 모자'], ['top', 'robeWizard', 'fantasy', '별빛 마법사 로브'], ['bottom', 'skirtWizard', 'fantasy', '남보라 로브 자락'], ['shoes', 'shoesWizard', 'fantasy', '초록 마법사 신발'], ['hand', 'staffWizard', 'fantasy', '별 지팡이']];
const SFX24 = ['skShield', 'skWeb', 'skBoost', 'skQuake', 'skSmoke', 'skFly', 'skSpeed', 'skStar', 'skJump', 'skHeart', 'skBolt', 'skFlame', 'skVine', 'skWater', 'skSaber', 'skDash', 'skGlide', 'skLasso', 'skJet', 'skYodel', 'skTele', 'skUnlock', 'skMiniSfx', 'skLocked'];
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
/* 페이지 안 도우미 (verify-task008 틀 그대로 + TASK 009 도우미) */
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
window.__hunt=(pid,opt)=>{const g=__game;opt=opt||{};__setLook('police',pid,opt.mini);g.startHunt(opt.k==null?2:opt.k);const G=g.G;G.state='play';
  if(opt.open!==false){for(let y=1;y<G.h-1;y++)for(let x=1;x<G.w-1;x++)G.t[y][x]='.';const cx=G.w>>1,cy=G.h>>1;__place(cx,cy,'r');}
  G.cops.forEach((c,i)=>__thief(i,1+i,1));return G;};
window.__thief=(i,x,y)=>{const c=__game.G.cops[i];c.x=c.tx=x;c.y=c.ty=y;c.path=[];c.freeze=0;c.hidden=false;c.hideT=0;c.hideCd=0;c.caught=false;c.state='roam';c.stun=0;return c;};
window.__ico=()=>document.querySelector('#skill .sk-ico').textContent;
window.__aria=()=>document.getElementById('skill').getAttribute('aria-label');
window.__cls=()=>document.getElementById('skill').className;
window.__cdn=()=>document.querySelector('#skill .sk-cd').textContent;
window.__mlist=()=>[...document.querySelectorAll('#mlist li')].map(l=>l.textContent);
window.__pe=(el,type,x,y,id)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,button:0,buttons:type==='pointerup'||type==='pointercancel'?0:1}));
window.__bc=id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r};};
window.__put=(x,y)=>{const g=window.__game,p=g.G.p;p.fx=p.tx=p.ox=x;p.fy=p.ty=p.oy=y;p.path=[];p.moving=false;p.last=null;g.input.dir=null;g.input.dir2=null;g.input.buf=null;};
window.__pos=()=>{const p=window.__game.G.p;return{fx:+p.fx.toFixed(3),fy:+p.fy.toFixed(3),tx:p.tx,ty:p.ty};};
window.__r2=v=>+(+(v||0)).toFixed(2);
window.__in=(c,x,y)=>Math.abs(c.x-x)<.5&&Math.abs(c.y-y)<.5;`;
function block(src, head) {
  const i = src.indexOf(head); if (i < 0) return null;
  let j = src.indexOf('{', i), d = 0, k = j;
  for (; k < src.length; k++) { const c = src[k]; if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
  return src.slice(i, k + 1);
}
/* 기존 21종 도둑 잡기(현재·5e392ab 양쪽에서 같은 코드) — verify-task008 HUNT21 그대로 */
const HUNT21 = async (page) => page.evaluate(async () => {
  const g = window.__game, out = {}, R0 = Math.random; let seed = 1;
  for (const [pid, id] of Object.entries(g.SKILL_OF)) for (const mini of [false, true]) {
    if (id === 'breath' || id === 'wall') continue;
    let t = 0x9e3779b9 ^ (seed++ * 2654435761); Math.random = () => { t |= 0; t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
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
/* 기존 21종 일반 모드(테스트 마당) 1회 발동 — 양쪽 같은 난수열 */
const LEVEL21 = async (page) => page.evaluate(async () => {
  const g = window.__game, out = {}, R0 = Math.random; let seed = 7;
  for (const [pid, id] of Object.entries(g.SKILL_OF)) for (const mini of [false, true]) {
    if (id === 'breath' || id === 'wall') continue;
    let t = 0x51ed270b ^ (seed++ * 2246822519); Math.random = () => { t |= 0; t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
    const G = __arena(pid, { cops: 4, mini }); __place(5, 4, 'r'); G.hp = 2;
    __cop(0, 6, 4, Math.PI); __cop(1, 8, 4, Math.PI); __cop(2, 5, 6, -Math.PI / 2); __cop(3, 11, 2, 0);
    let a; try { a = g.trySkill(); } catch (e) { a = 'EX:' + e; }
    g.update(1 / 60);
    out[id + (mini ? ':mini' : '')] = { tier: G.skill && G.skill.tier, a, cd: G.skill && G.skill.cd, hp: G.hp, p: [+G.p.fx.toFixed(2), +G.p.fy.toFixed(2), G.p.tx, G.p.ty],
      c: G.cops.map(c => [__r2(c.stun), c.stunK || null, __r2(c.x), __r2(c.y)]),
      sk: { fly: __r2(G.sk.fly), speed: __r2(G.sk.speed), mul: G.sk.speedMul, inv: __r2(G.sk.inv), stealth: __r2(G.sk.stealth), pass: __r2(G.sk.pass), push: __r2(G.sk.pushAura), tp: G.sk.tpUses },
      fx: G.sk.fx.map(f => f.type).join(','), toast: __toast() };
  }
  Math.random = R0; return out;
});
/* 기존 23 프리셋 풀·미니·4부위 강제 setInfo */
const SETS = async (page) => page.evaluate(() => {
  const g = window.__game, out = {}, pick = r => ({ tier: r.tier, skill: r.skill, match: r.match, req: r.req, complete: r.complete, preset: r.preset });
  for (const pid of Object.keys(g.LOOK_PRESETS)) {
    g.setLookPreset('thief', pid); out[pid] = pick(g.setInfo('thief'));
    __miniLook('thief', pid); out[pid + ':mini'] = pick(g.setInfo('thief'));
    const P = g.LOOK_PRESETS[pid].parts, o = { preset: null }; let k = 0; for (const s of g.SET_SLOTS) { o[s] = (P[s] !== 'none' && k < 4) ? (k++, P[s]) : (s === 'back' || s === 'hand') ? 'none' : g.LOOK_PRESETS['basic.thief'].parts[s]; }
    g.SAVE.ext.look.thief = o; g.writeSave(); out[pid + ':4'] = pick(g.setInfo('thief'));
  }
  g.clearLook('thief'); out.legacy = g.setInfo('thief').legacy; return out;
});
/* 기존 21종 표시(플레이 · 도둑 잡기) 아이콘·aria */
const VIEW21 = async (page) => page.evaluate(async () => {
  const g = window.__game, out = {};
  for (const [pid, id] of Object.entries(g.SKILL_OF)) { if (id === 'breath' || id === 'wall') continue;
    g.setLookPreset('thief', pid); g.setLookPreset('police', pid);
    g.startLevel(0); g.closeModal(true); g.paintSkillBtn(); const lv = [__ico(), __aria()];
    g.startHunt(0); g.G.state = 'play'; g.update(1 / 60); const hu = [__ico(), __aria(), __mlist().length];
    out[id] = { lv, hu }; }
  g.show('title'); return out;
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
    const maps = execSync('node tests/check-maps.js', { cwd: ROOT }).toString();
    ok('A node tests/check-maps.js → ALL MAPS OK (18)', /ALL MAPS OK \(18\)/.test(maps));
    const same = ['const SKIN_DEFS={', 'const ITEMS={', 'const TASKS={', 'const STICKERS=[', 'const MAZES=', 'const MUG=', 'const MUGUNGHWA=', 'const MUG_GIMMICK=', 'const MUG_PATTERNS=', 'const MUG_W=', 'const ZOMBIE=', 'const KEYMAP=', 'const PAD=', 'const DPAD=', 'const JOY_SENS=', 'const SFX={',
      'function whistle(', 'function actPress(', 'function pickStep(', 'function setDir(', 'function bfs(', 'function pathTo(', 'function snapshot(', 'function doSave(', 'function zombieSpawn(', 'function lookFrames(', 'function activeFrames(', 'function normLook(',
      'function zombieInfect(', 'function mugBlock(', 'function mugSpeedMul(', 'function hidden(', 'function stepPlayer(', 'function startHunt(', 'function updThief(', 'function huntWin(', 'function loadSave(', 'function writeSave(',
      'function skDef(', 'function skScan(', 'function skHold(', 'function skPush(', 'function skDash(', 'function skJump(', 'function skTele(', 'function skHuntTele(', 'function skLand(', 'function skFlyCell(', 'function skMug(', 'function skFail(', 'function skillPress(',
      'function copsInCone(', 'function copsInRadius(', 'function drawSkillFX(', 'function drawSkillFXMug(', 'function skDrawCommon(', 'function resolveSet(', 'function setInfo(', 'function updateLookSkillBadge(', 'const skView=', 'function mugTick(', 'function mugCatch(',
      'function los(', 'function losFair(', 'function updCop(', 'function updMazeCop(', 'function updZombieCop(', 'function stunTick(', 'function copMove(', 'function initCops(', 'function hit(', 'function die(', 'function update(', 'function finishSprite(', 'function partThumb(', 'function renderLook(', 'function randomLook('];
    const missing = same.filter(h => !block(src, h) || !block(baseSrc, h));
    const diff = same.filter(h => block(src, h) !== block(baseSrc, h));
    ok(`A 보호 원문 ${same.length}개(SKIN_DEFS·ITEMS·TASKS·STICKERS·MAZES·MUG*·ZOMBIE·KEYMAP·PAD·DPAD·JOY_SENS·whistle·bfs·pathTo·zombieSpawn·lookFrames·skDef·skScan·skHold·skMug·skFail·copsInCone·drawSkillFX·skDrawCommon·resolveSet·skView·los·updCop·updThief·update…) = ${BASE_COMMIT}`, diff.length === 0 && missing.length === 0, { diff, missing });
    /* index.html 줄 diff: 바뀐 줄은 TASK 009 허용 지점뿐 */
    const d = execSync(`git diff -U0 ${BASE_COMMIT} -- index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString().split('\n').filter(l => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l));
    const fnA = src.indexOf('/* ── 🧱 TASK 009: 마법 벽'), fnB = src.indexOf('/* 일반(단계·미로·좀비) + 도둑 잡기 공용 효과 */');
    const newFn = new Set(src.slice(fnA, fnB).split('\n'));
    const allow = [/^[-+]const LOOK_CATS=\[/, /^[-+]const LOOK_CAT_LABEL=\{/, /^[-+]const LOOK_CAT_ICON=\{/, /^[-+]\/\* ===== (머리 head|상의 top|하의 bottom|신발 shoes|등 back|손 hand) \d+/,
      /^\+def(P|Hand)\('(head|top|bottom|shoes|back|hand)?'?,?'?(headKoopa|bodyKoopa|legsKoopa|shoesKoopa|shellKoopa|hatWizard|robeWizard|skirtWizard|shoesWizard)'/, /^\+defHand\('staffWizard',/, /^\+\/\* 판타지\(fantasy\) \*\/$/,
      /^[-+]\/\* ---------- 프리셋 2[35]종/, /^\+ \['mario\.koopa',/, /^\+ \['fantasy\.wizard',/, /^[-+] \['toy\.alien','toystory','👽','3눈 우주인','bandAlien suitAlien pantsAlien bootsSpace none none'\],?$/,
      /^[-+]  'toy\.cowboy':'lasso','toy\.ranger':'jet','toy\.cowgirl':'yodel','toy\.alien':'tele'(,'mario\.koopa':'breath','fantasy\.wizard':'wall')?\};$/,
      /^[-+]   sfx:'skTele',desc:'우주 크레인으로 안전한 곳까지 뿅! \(한 판에 2번\)'\}\)(\};|,)$/, /^\+ breath:skDef\(/, /^\+ wall:skDef\(/, /^\+   full:\{cd:9,range:3,stun:2\}/, /^\+   full:\{cd:6,dur:6\}/, /^\+   sfx:'sk(Breath|Wall)',desc:/,
      /^[-+]\/\* 효과음 2[47]개/, /^\+ sk(Breath|Wall|Crash):_sb\(/,
      /^[-+]function opaque\(x,y\)\{(if\(skWallAt\(x,y\)\)return true;)?const c=tileAt/, /^[-+]function copPass\(x,y\)\{(if\(skWallAt\(x,y\)\)return false;)?const c=tileAt/, /^\+  if\(skWallAt\(x,y\)\)return false; \/\* 🧱 TASK 009/,
      /^[-+]    dashInv:0,quiet:0,lift:0,liftMax:1,liftH:0,auraR:0,ptT:0,blocked:0,mugSaved:0(,wall:null)?\};$/, /^[-+]function resetSkillFx\(\)/, /^[-+]  for\(const c of G\.cops\)\{c\.stun=0;c\.stunK=null;(c\.soot=0;)?\}\}$/,
      /^\+    case 'breath':/, /^\+      skFx\(\{type:'flame',range:V\.range,life:\.45\}\);burst/, /^\+    case 'wall':return skWall\(V\);$/,
      /^\+  if\(S\.id==='wall'&&G\.sk&&G\.sk\.wall\)\{if\(!skWallCollapse\(true\)\)/, /^\+  if\(S\.id==='wall'&&!G\.L\.mug\)\{S\.uses\+\+;/,
      /^\+  for\(const c of G\.cops\)if\(c\.soot>0\)c\.soot=/, /^\+  if\(s\.wall\)\{s\.wall\.t-=dt;/,
      /^[-+]  if\(S\)key=S\.id\+'\|'\+S\.tier/, /^[-+]  const D0?=skView\(SKILLS\[S\.id\]\),/,
      /^[-+]    else if\(c==='L'\)cx\.drawImage\(TILE\.bush,sx,sy,TS,TS\);\}?$/, /^\+    if\(skWallAt\(x,y\)\)drawMagWall\(sx,sy,now\);\}$/,
      /^-    else cx\.drawImage\(cf\[mv&&\(c\.bob\|0\)%2\?1:0\],sx-cw\/2,sy-ch\/2,cw,ch\);$/, /^\+    else\{const fi=mv&&\(c\.bob\|0\)%2\?1:0;/, /^\+      if\(c\.soot>0\)\{cx\.drawImage\(sootFrames\(cf\)\[fi\]/,
      /^[-+]  SET_CACHE,SET_STAT,resetSkillFx,.*get lookUI\(\)\{return lookUI;\}(\}|,)?;?$/, /^\+  \/\* TASK 009 \*\/ skWall,skWallCollapse,skWallAt,skWallSpot,sootFrames,SOOT_CACHE,drawMagWall/,
      /^[-+]const APP_VER='v2-1[12]',OUTLINE/, /^[-+]\s*<span id="verBadge(Game)?" class="verbadge" aria-label="버전 v2-1[12]">v2-1[12]<\/span>$/];
    const badLines = d.filter(l => !(l[0] === '+' && newFn.has(l.slice(1))) && !allow.some(re => re.test(l)));
    ok(`A index.html 바뀐 줄 ${d.length}개 = 허용 지점(카테고리·파츠 10·슬롯 주석·프리셋 2·SKILL_OF·SKILLS 2·SFX 3·opaque/copPass/canWalk·initSkill·resetSkillFx·skNormal·trySkill·skTick·paintSkillBtn·draw 2곳·새 함수·__game·버전)뿐`, badLines.length === 0 && d.length > 0, { badLines: badLines.map(l => l.slice(0, 140)), n: d.length });
    /* 기존 112 파츠·23 프리셋 줄 원문 · 순서 */
    const partsBlk = s => { const i = s.indexOf('const PART_SLOTS='); return s.slice(i, s.indexOf('/* ---------- 프리셋 2', i)).split('\n'); };
    const bp = partsBlk(baseSrc).filter(l => !/^const LOOK_CAT(S|_LABEL|_ICON)=|^\/\* ===== /.test(l)), cp = partsBlk(src);
    let k = 0; for (const l of cp) if (k < bp.length && l === bp[k]) k++;
    const defLines = bp.filter(l => /^def(P|Hand)\(/.test(l)).length;
    ok(`A 기존 파츠 정의 줄(defP/defHand ${defLines}줄 + 이어지는 줄) = ${BASE_COMMIT} 원문 그대로 · 순서 그대로(새 줄은 사이에 더하기만)`, k === bp.length && defLines >= 100, { matched: k, of: bp.length });
    const preBlk = s => { const i = s.indexOf('const LOOK_PRESETS={};'); return s.slice(i, s.indexOf('].forEach(', i)).split('\n').filter(l => l.startsWith(' [') || l.startsWith('[[')).map(l => l.replace(/\],$/, ']')); };
    const bpr = preBlk(baseSrc), cpr = preBlk(src).filter(l => !/mario\.koopa|fantasy\.wizard/.test(l));
    ok(`A 기존 23 프리셋 줄 = ${BASE_COMMIT} 원문·순서 동일 · LOOK_LEGACY 동일`, bpr.length === 23 && JSON.stringify(bpr) === JSON.stringify(cpr) && block(src, 'const LOOK_LEGACY=') === block(baseSrc, 'const LOOK_LEGACY='), { bpr: bpr.length, cpr: cpr.length });
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), baseSw = execSync(`git show ${BASE_COMMIT}:sw.js`, { cwd: ROOT }).toString();
    const swL = sw.split('\n'), bL = baseSw.split('\n'), changed = swL.map((l, i) => l !== bL[i] ? i + 1 : 0).filter(Boolean);
    const code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok(`A sw.js CACHE_NAME '${CACHE}' · 바뀐 줄 1줄 · PRECACHE 7 · cache.addAll 미사용`, sw.includes(`const CACHE_NAME = '${CACHE}'; /* index.html APP_VER 'v2-12'와 맞춘다 */`) && !/\.addAll\s*\(/.test(code) && changed.length === 1 && swL.length === bL.length && (sw.match(/^\s+'\.\/[^']*',?$/gm) || []).length === 7, { changed });
    ok("A APP_VER='v2-12' · >v2-12</span> 2곳 · aria-label=\"버전 v2-12\" 2곳 · v2-11 잔재 0", /const APP_VER='v2-12',OUTLINE='#1d2a44',SKIN='#ffcf9e',EYE='#1d2a44';/.test(src) && (src.match(/>v2-12<\/span>/g) || []).length === 2 && (src.match(/aria-label="버전 v2-12"/g) || []).length === 2 && !/v2-11/.test(src) && !/v2-11/.test(sw));
    ok('A tests/verify-task001~008.js · check-maps.js 수정 없음', execSync(`git diff --name-only ${BASE_COMMIT} -- tests/verify-task001.js tests/verify-task002.js tests/verify-task003.js tests/verify-task004.js tests/verify-task005.js tests/verify-task006.js tests/verify-task007.js tests/verify-task008.js tests/check-maps.js`, { cwd: ROOT }).toString().trim() === '');
    const changedFiles = execSync(`git diff --name-only ${BASE_COMMIT}`, { cwd: ROOT }).toString() + execSync('git status --porcelain', { cwd: ROOT }).toString();
    ok('A 새 이미지·오디오 0 · manifest/아이콘/lobby-hero 변경 0 · memory/ 변경 0', !/\.(png|jpe?g|gif|webp|svg|mp3|wav|ogg)\b/i.test(changedFiles) && !/manifest\.webmanifest/.test(changedFiles) && !/(^|\s|\/)memory\//.test(changedFiles), { changedFiles: changedFiles.split('\n').filter(Boolean) });
    const extUrls = (src.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+/g) || []).concat(src.match(/fetch\(\s*['"]https?:/g) || []).concat(src.match(/@import|fonts\.googleapis|cdn\./g) || []);
    ok('A 외부 CDN·폰트·스크립트 참조 0', extUrls.length === 0, extUrls);
    const sfxLine = (s, k) => (s.split('\n').find(l => l.startsWith(` ${k}:_sb(`)) || null);
    const sfxSame = SFX24.filter(k => sfxLine(src, k) && sfxLine(src, k) === sfxLine(baseSrc, k));
    ok('A SFX.sk* 27 = 기존 24개 원문 그대로 + skBreath·skWall·skCrash _sb( 합성', sfxSame.length === 24 && ['skBreath', 'skWall', 'skCrash'].every(k => sfxLine(src, k)) && (src.match(/\bsk[A-Z]\w*:_sb\(/g) || []).length === 27 && src.includes('/* 효과음 27개'));
    const hl = s => (s.split('\n').find(l => l.includes('helpSkill')) || '');
    ok(`A #helpSkill 원문 = ${BASE_COMMIT}`, hl(src) && hl(src) === hl(baseSrc));
    ok('A G.t 불변 설계: 새 코드에 G.t[...]= 대입 0 (마법 벽은 G.sk.wall 오버레이)', !/G\.t\[[^\]]+\]\[[^\]]+\]\s*=[^=]/.test(src.slice(fnA, fnB)));
  }

  // ── 비교본(5e392ab) ──
  const PB = await newPage(browser, VPS[0]); await boot(PB.page, null, URLB);
  const baseInfo = await PB.page.evaluate(() => { const g = window.__game; return { ver: g.APP_VER, skills: JSON.parse(JSON.stringify(g.SKILLS)), of: g.SKILL_OF, names: Object.keys(g), sfx: Object.keys(g.SKILLS).length }; });
  const baseHunt = await HUNT21(PB.page);
  const baseLevel = await LEVEL21(PB.page);
  const baseSets = await SETS(PB.page);
  const baseView = await VIEW21(PB.page);
  const baseDpad = await PB.page.evaluate(() => { const g = window.__game; return JSON.stringify([g.PAD, g.DPAD.ext, g.DPAD.slop, g.JOY_SENS]); });
  pushErr('base-5e392ab', PB); await PB.ctx.close();

  const P0 = await newPage(browser, VPS[0]); const page = P0.page;
  await boot(page, null);
  console.log('\n=== A2. 공개 이름 · 데이터 ===');
  {
    const r = await page.evaluate(NP => { const g = window.__game; const cnt = {}; for (const s of g.PART_SLOTS) cnt[s] = Object.keys(g.PARTS[s]).filter(k => k !== 'none').length;
      const byCat = {}; for (const [id, P] of Object.entries(g.LOOK_PRESETS)) byCat[P.cat] = (byCat[P.cat] || 0) + 1;
      return { ver: g.APP_VER, skills: JSON.parse(JSON.stringify(g.SKILLS)), of: g.SKILL_OF, names: Object.keys(g), cnt, cats: g.LOOK_CATS, label: g.LOOK_CAT_LABEL.fantasy, byCat, order: Object.keys(g.LOOK_PRESETS),
        koopa: g.LOOK_PRESETS['mario.koopa'], wiz: g.LOOK_PRESETS['fantasy.wizard'], np: NP.map(([s, id]) => { const d = g.PARTS[s][id]; return d ? [s, id, d.cat, d.name] : null; }),
        sfx: ['skBreath', 'skWall', 'skCrash'].map(k => typeof g.hidden === 'function' && typeof window.__game !== 'undefined'), px: Object.keys(g.PARTS_X).map(s => Object.keys(g.PARTS_X[s]).length).join() }; }, NEW_PARTS);
    const icon = (await page.evaluate(() => { try { return eval('LOOK_CAT_ICON').fantasy; } catch (e) { return null; } }));
    const miss = baseInfo.names.filter(n => !r.names.includes(n)), added = r.names.filter(n => !baseInfo.names.includes(n));
    const want = ['skWall', 'skWallCollapse', 'skWallAt', 'skWallSpot', 'sootFrames', 'SOOT_CACHE', 'drawMagWall'];
    ok(`A window.__game 기존 이름 ${baseInfo.names.length}개 전부 유지(제거 0) · 새 이름 ${added.length}개(skWall·skWallCollapse·skWallAt·skWallSpot·sootFrames·SOOT_CACHE·drawMagWall 포함) · base v2-11 → v2-12`, miss.length === 0 && want.every(n => added.includes(n)) && baseInfo.ver === 'v2-11' && r.ver === 'v2-12', { miss, added });
    report.data.newNames = added;
    ok('A 파츠 수 head 27 · top 26 · bottom 22 · shoes 19 · back 14(+none) · hand 14(+none) = 122 · 새 10개 id·cat·name 정본 · PARTS_X 그대로', JSON.stringify(r.cnt) === JSON.stringify({ head: 27, top: 26, bottom: 22, shoes: 19, back: 14, hand: 14 }) && r.np.every((x, i) => x && x.join() === NEW_PARTS[i].join()), { cnt: r.cnt, np: r.np, px: r.px });
    ok("A LOOK_CATS 8(끝 fantasy) · LOOK_CAT_LABEL.fantasy '판타지' · LOOK_CAT_ICON.fantasy '🧙'", r.cats.length === 8 && r.cats[7] === 'fantasy' && r.cats.slice(0, 7).join() === 'basic,marvel,dc,mario,pokemon,gundam,toystory' && r.label === '판타지' && icon === '🧙', { cats: r.cats, icon });
    ok('A LOOK_PRESETS 25 · 카테고리 2/4/3/4/4/3/4/1 · mario.koopa·fantasy.wizard 정본 · mario.koopa는 mario.princess 바로 뒤 · fantasy.wizard 맨 끝', r.order.length === 25 && JSON.stringify(r.byCat) === JSON.stringify({ basic: 2, marvel: 4, dc: 3, mario: 4, pokemon: 4, gundam: 3, toystory: 4, fantasy: 1 }) &&
      JSON.stringify(r.koopa) === JSON.stringify({ cat: 'mario', icon: '🐢', name: '불 뿜는 거북 대왕', parts: { head: 'headKoopa', top: 'bodyKoopa', bottom: 'legsKoopa', shoes: 'shoesKoopa', back: 'shellKoopa', hand: 'none' } }) &&
      JSON.stringify(r.wiz) === JSON.stringify({ cat: 'fantasy', icon: '🧙', name: '마법사', parts: { head: 'hatWizard', top: 'robeWizard', bottom: 'skirtWizard', shoes: 'shoesWizard', back: 'none', hand: 'staffWizard' } }) &&
      r.order[r.order.indexOf('mario.princess') + 1] === 'mario.koopa' && r.order[24] === 'fantasy.wizard', { byCat: r.byCat, koopa: r.koopa, wiz: r.wiz });
    const of21 = Object.fromEntries(Object.entries(r.of).filter(([k]) => k !== 'mario.koopa' && k !== 'fantasy.wizard'));
    ok('A SKILL_OF 23 = 기존 21 동일 + mario.koopa:breath · fantasy.wizard:wall', Object.keys(r.of).length === 23 && JSON.stringify(of21) === JSON.stringify(baseInfo.of) && r.of['mario.koopa'] === 'breath' && r.of['fantasy.wizard'] === 'wall');
    const pick = d => JSON.stringify(Object.fromEntries(Object.keys(d).sort().map(k => [k, d[k]])));
    const bad = Object.keys(baseInfo.skills).filter(k => pick(r.skills[k]) !== pick(baseInfo.skills[k]));
    ok(`A SKILLS 기존 21종 전 필드 = ${BASE_COMMIT} JSON 동일`, Object.keys(baseInfo.skills).length === 21 && bad.length === 0 && Object.keys(r.skills).length === 23, { bad });
    const B = r.skills.breath, W = r.skills.wall;
    ok('A SKILLS.breath 정본: 🔥 불꽃 브레스 · stop · mug hold · hunt control · full {cd 9,range 3,stun 2} · mini {cd 13.5,range 2,stun 1.5} · mugV 2/1.2 · skBreath · desc · mario.koopa/mario', B && B.icon === '🔥' && B.name === '불꽃 브레스' && B.kind === 'stop' && B.mug === 'hold' && B.hunt === 'control' && JSON.stringify(B.full) === '{"cd":9,"range":3,"stun":2}' && JSON.stringify(B.mini) === '{"cd":13.5,"range":2,"stun":1.5}' && JSON.stringify(B.mugV) === '{"full":2,"mini":1.2}' && B.sfx === 'skBreath' && B.desc === '입에서 불을 뿜어 앞쪽 경찰·도둑을 2초 동안 새까맣게 태워 멈춰요!' && B.preset === 'mario.koopa' && B.cat === 'mario', B);
    ok('A SKILLS.wall 정본: 🧱 마법 벽 · kind wall · mug hide · hunt control · full {cd 6,dur 6} · mini {cd 9,dur 3} · mugV 2/1.2 · skWall · desc · fantasy.wizard/fantasy', W && W.icon === '🧱' && W.name === '마법 벽' && W.kind === 'wall' && W.mug === 'hide' && W.hunt === 'control' && JSON.stringify(W.full) === '{"cd":6,"dur":6}' && JSON.stringify(W.mini) === '{"cd":9,"dur":3}' && JSON.stringify(W.mugV) === '{"full":2,"mini":1.2}' && W.sfx === 'skWall' && W.desc === '앞에 마법 벽을 세워 길을 막아요! 한 번 더 누르면 벽이 무너져요!' && W.preset === 'fantasy.wizard' && W.cat === 'fantasy', W);
    ok('A 새 두 스킬 huntIcon/huntName/huntDesc 없음 · 23종 모두 icon·name·desc·sfx·kind·mug·hunt·full·mini truthy', !B.huntIcon && !B.huntName && !B.huntDesc && !W.huntIcon && !W.huntName && !W.huntDesc && Object.values(r.skills).every(d => d.icon && d.name && d.desc && d.sfx && d.kind && d.mug && d.hunt && d.full && d.mini));
    const sf = await page.evaluate(() => { try { const S = eval('SFX'); return ['skBreath', 'skWall', 'skCrash'].map(k => typeof S[k]); } catch (e) { return String(e); } });
    ok('A SFX.skBreath·skWall·skCrash 함수', Array.isArray(sf) && sf.every(t => t === 'function'), sf);
  }

  // ── B. 꾸미기 · 세트 판정 ──
  console.log('\n=== B. 새 캐릭터 세트 · 꾸미기 UI ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, o = {}, pick = r => ({ skill: r.skill, tier: r.tier, preset: r.preset, match: r.match, req: r.req, complete: r.complete });
      for (const who of ['thief', 'police']) for (const pid of ['mario.koopa', 'fantasy.wizard']) { g.setLookPreset(who, pid); o[who + pid] = pick(g.setInfo(who)); o[who + pid + ':mini'] = pick(__miniLook(who, pid)); }
      g.clearLook('thief'); g.clearLook('police');
      /* 꾸미기 모달 */
      g.grantSticker('f_skin'); await __ms(50);
      g.openLook(); await __fr(2); document.getElementById('lookWhoT').click(); await __fr(1);
      o.chips = document.querySelectorAll('.lookcat[data-cat]').length;
      document.querySelector('.lookcat[data-cat="fantasy"]').click(); await __fr(1);
      const fp = [...document.querySelectorAll('#lookPresets .lookpre[data-preset]')]; o.fantasy = fp.map(e => [e.dataset.preset, e.textContent.trim()]);
      o.fgrid = {}; for (const s of g.SET_SLOTS) { const sl = document.querySelector(`.lookslot[data-slot="${s}"]`); sl && sl.click(); await __fr(1); o.fgrid[s] = [...document.querySelectorAll('#lookGrid .lookpart[data-part]')].map(e => e.dataset.part); }
      /* 판타지 파츠 클릭 */
      document.querySelector('.lookslot[data-slot="head"]').click(); await __fr(1); const hw = document.querySelector('#lookGrid .lookpart[data-part="hatWizard"]'); hw && hw.click(); await __fr(1); o.clickHat = g.getLook('thief') && g.getLook('thief').head;
      document.querySelector('.lookcat[data-cat="mario"]').click(); await __fr(1);
      o.mario = [...document.querySelectorAll('#lookPresets .lookpre[data-preset]')].map(e => [e.dataset.preset, e.textContent.trim()]);
      o.mgrid = {}; for (const s of g.SET_SLOTS) { const sl = document.querySelector(`.lookslot[data-slot="${s}"]`); sl && sl.click(); await __fr(1); o.mgrid[s] = [...document.querySelectorAll('#lookGrid .lookpart[data-part]')].map(e => e.dataset.part); }
      document.querySelector('#lookPresets .lookpre[data-preset="mario.koopa"]').click(); await __fr(2);
      o.kBadge = document.getElementById('lookSkillBadge').textContent; o.kToast = __toast();
      document.querySelector('.lookcat[data-cat="basic"]').click(); await __fr(1); document.querySelector('#lookPresets .lookpre[data-preset="basic.thief"]').click(); await __fr(1); /* 달성 토스트는 rank가 오를 때만(기존 규칙) → 기본 세트를 거쳐 */
      document.querySelector('.lookcat[data-cat="fantasy"]').click(); await __fr(1);
      document.querySelector('#lookPresets .lookpre[data-preset="fantasy.wizard"]').click(); await __fr(2);
      o.wBadge = document.getElementById('lookSkillBadge').textContent; o.wToast = __toast();
      document.getElementById('lookWhoP').click(); await __fr(1); document.querySelector('.lookcat[data-cat="mario"]').click(); await __fr(1);
      document.querySelector('#lookPresets .lookpre[data-preset="mario.koopa"]').click(); await __fr(2); o.pBadge = document.getElementById('lookSkillBadge').textContent;
      g.closeLook(); g.show('title'); g.updateLobby(); await __fr(2);
      o.skc = [...document.querySelectorAll('#skinBar .skinchip')].map(c => c.textContent);
      /* partThumb 새 10개 */
      o.thumbErr = null; try { for (const [s, id] of [['head', 'headKoopa'], ['top', 'bodyKoopa'], ['bottom', 'legsKoopa'], ['shoes', 'shoesKoopa'], ['back', 'shellKoopa'], ['head', 'hatWizard'], ['top', 'robeWizard'], ['bottom', 'skirtWizard'], ['shoes', 'shoesWizard'], ['hand', 'staffWizard']]) { const t = g.partThumb(s, id); if (!t) throw new Error('no thumb ' + id); } } catch (e) { o.thumbErr = String(e); }
      /* randomLook 20회 */
      const NEW = new Set(['headKoopa', 'bodyKoopa', 'legsKoopa', 'shoesKoopa', 'shellKoopa', 'hatWizard', 'robeWizard', 'skirtWizard', 'shoesWizard', 'staffWizard']); let valid = 0, seenNew = 0, err = null;
      try { for (let i = 0; i < 20; i++) { g.randomLook('thief'); const L = g.getLook('thief'); if (L && g.PART_SLOTS.every(s => g.PARTS[s][L[s]])) valid++; if (g.PART_SLOTS.some(s => NEW.has(L[s]))) seenNew++; } } catch (e) { err = String(e); }
      o.rand = { valid, seenNew, err };
      /* normLook 통과 */
      const nl = { preset: null, head: 'hatWizard', top: 'bodyKoopa', bottom: 'skirtWizard', shoes: 'shoesKoopa', back: 'shellKoopa', hand: 'staffWizard' };
      const pre = JSON.stringify(nl); g.SAVE.ext.look.thief = nl; g.writeSave(); const back = JSON.parse(localStorage.getItem('policeThiefEscape_v2')); g.loadSave && 0;
      o.norm = JSON.stringify(g.getLook('thief')) === pre && JSON.stringify(back.ext.look.thief) === pre;
      g.clearLook('thief'); g.clearLook('police'); return o;
    });
    report.data.B = r;
    const full = (x, s, p) => x.skill === s && x.tier === 'full' && x.preset === p && x.match === 5 && x.req === 5 && x.complete === true;
    ok("B setInfo 풀세트: mario.koopa → {breath, full, match 5, req 5, complete} · fantasy.wizard → {wall, full, 5/5} (thief·police 둘 다)", ['thief', 'police'].every(w => full(r[w + 'mario.koopa'], 'breath', 'mario.koopa') && full(r[w + 'fantasy.wizard'], 'wall', 'fantasy.wizard')), r);
    ok('B 3부위 미니 룩 → {tier mini, skill breath/wall} (thief·police)', ['thief', 'police'].every(w => r[w + 'mario.koopa:mini'].tier === 'mini' && r[w + 'mario.koopa:mini'].skill === 'breath' && r[w + 'fantasy.wizard:mini'].tier === 'mini' && r[w + 'fantasy.wizard:mini'].skill === 'wall'));
    ok('B 꾸미기: 카테고리 칩 8 · 판타지 탭 카드 1개(🧙 마법사) · 마리오 탭 4개(🐢 불 뿜는 거북 대왕 포함)', r.chips === 8 && r.fantasy.length === 1 && r.fantasy[0][0] === 'fantasy.wizard' && /🧙/.test(r.fantasy[0][1]) && /마법사/.test(r.fantasy[0][1]) && r.mario.length === 4 && r.mario.some(m => m[0] === 'mario.koopa' && /🐢/.test(m[1]) && /불 뿜는 거북 대왕/.test(m[1])), { chips: r.chips, fantasy: r.fantasy, mario: r.mario });
    ok('B 판타지 파츠 그리드 hatWizard·robeWizard·skirtWizard·shoesWizard·staffWizard · 클릭 → getLook 반영 · 마리오 그리드에 Koopa 5종 · partThumb 오류 0', r.fgrid.head.includes('hatWizard') && r.fgrid.top.includes('robeWizard') && r.fgrid.bottom.includes('skirtWizard') && r.fgrid.shoes.includes('shoesWizard') && r.fgrid.hand.includes('staffWizard') && r.clickHat === 'hatWizard' &&
      r.mgrid.head.includes('headKoopa') && r.mgrid.top.includes('bodyKoopa') && r.mgrid.bottom.includes('legsKoopa') && r.mgrid.shoes.includes('shoesKoopa') && r.mgrid.back.includes('shellKoopa') && !r.thumbErr, { f: r.fgrid, m: r.mgrid, clickHat: r.clickHat, thumbErr: r.thumbErr });
    ok('B 프리셋 클릭 → #lookSkillBadge 🔥 불꽃 브레스 / 🧱 마법 벽 · 달성 토스트 "🎉 풀세트 완성! 불꽃 브레스 열림!" / "… 마법 벽 열림!" · 경찰도 🔥 · 로비 .skc 🔥/🧱', /🔥/.test(r.kBadge) && /불꽃 브레스/.test(r.kBadge) && /🧱/.test(r.wBadge) && /마법 벽/.test(r.wBadge) && r.kToast === '🎉 풀세트 완성! 불꽃 브레스 열림!' && r.wToast === '🎉 풀세트 완성! 마법 벽 열림!' && /🔥/.test(r.pBadge) && r.skc.some(t => /🧱/.test(t)) && r.skc.some(t => /🔥/.test(t)), { kBadge: r.kBadge, wBadge: r.wBadge, kToast: r.kToast, wToast: r.wToast, skc: r.skc });
    ok('B randomLook 20회 모두 유효 · 오류 0 · normLook이 새 파츠 룩 그대로 통과(저장 왕복)', r.rand.valid === 20 && !r.rand.err && r.norm, { rand: r.rand, norm: r.norm });
    const curSets = await SETS(page); report.data.sets = curSets;
    const sd = Object.keys(baseSets).filter(k => JSON.stringify(baseSets[k]) !== JSON.stringify(curSets[k]));
    ok(`B/E 기존 23 프리셋 풀·미니·4부위 강제 setInfo(69건 + legacy) = ${BASE_COMMIT} 동일 · basic.* 스킬 null · look null legacy`, Object.keys(baseSets).length === 70 && sd.length === 0 && curSets['basic.thief'].skill === null && curSets.legacy === true && curSets['mario.koopa:4'].tier === 'full' && curSets['fantasy.wizard:4'].tier === 'full', { sd: sd.slice(0, 5) });
  }

  // ── C. 🔥 불꽃 브레스 ──
  console.log('\n=== C. 🔥 불꽃 브레스 ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, G = () => g.G, o = {};
      /* 표시 + 준비 토스트 */
      { __arena('mario.koopa', { cops: 0 }); __place(5, 4, 'r'); await __fr(2); const b = document.getElementById('skill');
        o.view = { id: G().skill.id, tier: G().skill.tier, cdMax: G().skill.cdMax, on: b.classList.contains('on'), ico: __ico(), aria: __aria() }; await __ms(4700); /* 첫 바나나 안내가 있으면 기존 delay 규칙대로 4.3초 */ o.view.toast = __toast(); }
      /* 부채꼴 판정 · 정지 · 원상복귀 */
      { const Gx = __arena('mario.koopa', { cops: 4 }); __place(5, 4, 'r');
        const f0 = g.activeFrames('police')[0], fctx = f0.getContext('2d'), pts = [[5, 5], [12, 8], [10, 15], [12, 22], [8, 25]], px0 = pts.map(([x, y]) => [...fctx.getImageData(x, y, 1, 1).data].join());
        __cop(0, 6, 4, Math.PI); __cop(1, 8, 4, Math.PI); __cop(2, 8, 5, Math.PI); __cop(3, 8, 6, 0);
        const at = Gx.cops.map(c => [c.x, c.y]), b0 = g.LOOK_STAT.builds; const a = g.trySkill();
        const C = Gx.cops; o.hit = { a, st: C.map(c => __r2(c.stun)), k: C.map(c => c.stunK || null), soot: C.map(c => c.soot === undefined ? 'u' : __r2(c.soot)), toast: __toast(), cd: Gx.skill.cd, uses: Gx.skill.uses,
          fx: Gx.sk.fx.filter(f => f.type === 'flame').map(f => f.range), same: C.every((c, i) => c.x === at[i][0] && c.y === at[i][1]) };
        /* 탄 자국 그림(0.3초) */
        __step(.3); Gx.state = 'paused'; const fxKeep = Gx.sk.fx, ptKeep = Gx.parts; Gx.sk.fx = []; Gx.parts = []; g.draw(performance.now() / 1000); await __fr(2);
        const cv = document.getElementById('cv'), cc = cv.getContext('2d'), T = g.TS, cam = g.cam;
        const lum = (c) => { const sx = Math.round((c.x + .5) * T - cam.x), sy = Math.round((c.y + .5) * T - cam.y), w = Math.round(T * .3); const d = cc.getImageData(sx - w, sy - w, w * 2, w * 2).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) { s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; n++; } return Math.round(s / n); };
        o.draw = { hitLum: [lum(C[1]), lum(C[2])], okLum: lum(C[3]) }; Gx.sk.fx = fxKeep; Gx.parts = ptKeep;
        const sf = g.sootFrames(g.activeFrames('police')), n1 = g.SOOT_CACHE.size; g.sootFrames(g.activeFrames('police'));
        o.soot = { len: sf.length, size: sf[0].width === f0.width && sf[0].height === f0.height, grow: g.SOOT_CACHE.size - n1, pix: pts.map(([x, y]) => [...fctx.getImageData(x, y, 1, 1).data].join()).join('|') === px0.join('|'), builds: g.LOOK_STAT.builds - b0,
          white: (() => { const d = sf[0].getContext('2d').getImageData(0, 0, sf[0].width, sf[0].height).data; let w = 0, dark = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) w++; else if (d[i] < 90) dark++; } return [w, dark]; })() };
        Gx.state = 'play';
        /* 1.9초(이미 0.3 지남 → 1.6 더) 정지 */
        let held = true, sees = false, bul = 0, st = true; for (let i = 0; i < 96; i++) { g.update(1 / 60); for (let k = 0; k < 3; k++) { const c = C[k]; if (c.x !== at[k][0] || c.y !== at[k][1]) held = false; if (c.sees) sees = true; if (!(c.stun > 0 && c.soot > 0)) st = false; } bul = Math.max(bul, Gx.bullets.length); }
        __step(.2); const after = C.slice(0, 3).map(c => [__r2(c.stun), c.stunK, __r2(c.soot)]); const at2 = C.map(c => [c.x, c.y]); __step(1);
        o.hold = { held, sees, bul, st, after, moved: C.slice(0, 3).some((c, i) => c.x !== at2[i][0] || c.y !== at2[i][1] || c.sees) };
        /* 2차: 뒤·앞4·앞5 → 0명 */
        const Gy = __arena('mario.koopa', { cops: 4 }); __place(5, 4, 'r'); __cop(0, 4, 4, Math.PI); __cop(1, 9, 4, 0); __cop(2, 10, 4, 0); __cop(3, 1, 1, 0);
        g.G.skill.cd = 0; const t0 = __toast(); document.getElementById('toast').textContent = '-'; const a2 = g.trySkill();
        o.miss2 = { a: a2, st: Gy.cops.map(c => __r2(c.stun)), toast: __toast(), cd: Gy.skill.cd, soot: Gy.cops.map(c => __r2(c.soot)) }; }
      /* 미니 */
      { const Gm = __arena('mario.koopa', { cops: 2, mini: true }); __place(5, 4, 'r'); __cop(0, 7, 4, Math.PI); __cop(1, 8, 4, Math.PI); await __fr(2);
        const info = { tier: Gm.skill.tier, cdMax: Gm.skill.cdMax, aria: __aria(), cls: __cls() }; g.trySkill();
        info.st = Gm.cops.map(c => __r2(c.stun)); info.soot = Gm.cops.map(c => __r2(c.soot)); __step(1.55); info.after = [__r2(Gm.cops[0].stun), __r2(Gm.cops[0].soot)]; o.mini = info; }
      /* 쿨타임 */
      { __arena('mario.koopa', { cops: 0 }); __place(5, 4, 'r'); const b = document.getElementById('skill');
        const a1 = g.trySkill(); const cd1 = G().skill.cd, cool = b.classList.contains('cooling'), num = __cdn();
        const a2 = g.trySkill(); const t2 = __toast(), cd2 = G().skill.cd, u2 = G().skill.uses; __step(9.05); const ready = b.classList.contains('ready') && G().skill.cd === 0;
        const a3 = g.trySkill(); o.cool = { a1, cd1, cool, num, a2, t2, same: cd1 === cd2, u2, ready, a3, uses: G().skill.uses }; }
      /* 빗나감 */
      { __arena('mario.koopa', { cops: 1 }); __place(5, 4, 'r'); __cop(0, 1, 1, 0); document.getElementById('toast').textContent = '-'; const a = g.trySkill(); o.none = { a, cd: G().skill.cd, uses: G().skill.uses, toast: __toast(), soot: __r2(G().cops[0].soot) }; }
      /* 도둑 잡기 */
      { const Gh = __hunt('mario.koopa', { k: 2 }), cx = Gh.p.tx, cy = Gh.p.ty; __place(cx, cy, 'r'); const n = Gh.cops.length;
        const pos = [[cx + 2, cy], [cx + 3, cy + 1], [cx + 3, cy + 2], [cx - 2, cy], [cx + 1, cy]]; for (let i = 0; i < n; i++) __thief(i, ...(pos[i] || [1, 1 + i]));
        Gh.t[cy][cx + 1] = 'L'; const H = Gh.cops[4]; if (H) { H.hidden = true; H.hideT = 2; }
        const wcd = Gh.wcd, boost = Gh.boost; await __fr(1); __step(.3); const ml = __mlist(); __place(cx, cy, 'r'); for (let i = 0; i < n; i++) __thief(i, ...(pos[i] || [1, 1 + i])); if (H) { H.hidden = true; H.hideT = 2; }
        const at = Gh.cops.map(c => [c.x, c.y]); const a = g.trySkill();
        o.hunt = { n, a, fr: Gh.cops.map(c => __r2(c.freeze)), soot: Gh.cops.map(c => c.soot === undefined ? 'u' : __r2(c.soot)), hid: H ? [H.hidden, H.hideT, H.hideCd] : null, toast: __toast(), fly: Gh.sk.fly, wcd: [wcd, Gh.wcd], boost: [boost, Gh.boost], ml };
        let held = true; for (let i = 0; i < 114; i++) { g.update(1 / 60); [0, 1, 4].forEach(k => { const c = Gh.cops[k]; if (c && !c.caught && (c.x !== at[k][0] || c.y !== at[k][1])) held = false; }); }
        __step(.15); o.hunt.held = held; o.hunt.after = [0, 1, 4].map(k => [__r2(Math.max(0, Gh.cops[k].freeze)), __r2(Gh.cops[k].soot)]); const at2 = Gh.cops.map(c => [c.x, c.y]); __step(1.2); o.hunt.moved = [0, 1, 4].some(k => Gh.cops[k].caught || Gh.cops[k].x !== at2[k][0] || Gh.cops[k].y !== at2[k][1]); o.hunt.ml2 = __mlist().length;
        /* 잡힌 도둑 제외 */
        const Gc = __hunt('mario.koopa', { k: 1 }), x = Gc.p.tx, y = Gc.p.ty; __place(x, y, 'r'); __thief(0, x + 2, y); __thief(1, x + 3, y); Gc.cops[1].caught = true; for (let i = 2; i < Gc.cops.length; i++) __thief(i, 1, 1 + i); g.trySkill(); o.hunt.caught = { toast: __toast(), B: [Gc.cops[1].freeze, Gc.cops[1].soot] }; }
      /* 좀비 */
      { g.setLookPreset('thief', 'mario.koopa'); g.startZombie(0, { seed: 5 }); const Gz = G(); Gz.state = 'play'; Gz.safe = 0;
        /* 빈 바닥 직선을 찾아 플레이어 + 앞 좀비(2칸)·일반 경찰(3칸) */
        let spot = null; for (let y = 1; y < Gz.h - 1 && !spot; y++) for (let x = 1; x < Gz.w - 4 && !spot; x++) if ([0, 1, 2, 3].every(k => g.zPass(x + k, y))) spot = [x, y];
        __place(spot[0], spot[1], 'r'); const Z = Gz.cops.find(c => c.zombie), N = Gz.cops.find(c => !c.zombie);
        for (const c of Gz.cops) { if (c === Z || c === N) continue; c.x = c.tx = 1; c.y = c.ty = 1; c.path = []; c.stun = 99; }
        Z.x = Z.tx = spot[0] + 2; Z.y = Z.ty = spot[1]; Z.path = []; N.x = N.tx = spot[0] + 3; N.y = N.ty = spot[1]; N.path = []; N.zombie = false;
        const zc0 = Gz.cops.filter(c => c.zombie).length, hp0 = Gz.hp, at = [[Z.x, Z.y], [N.x, N.y]]; const a = g.trySkill();
        const res = { a, st: [__r2(Z.stun), __r2(N.stun)], soot: [__r2(Z.soot), __r2(N.soot)] }; let held = true, inf = false;
        for (let i = 0; i < 114; i++) { g.update(1 / 60); if (Z.x !== at[0][0] || Z.y !== at[0][1] || N.x !== at[1][0] || N.y !== at[1][1]) held = false; if (N.zombie) inf = true; }
        res.held = held; res.inf = inf; res.hp = [hp0, Gz.hp]; res.zc = [zc0, Gz.cops.filter(c => c.zombie).length]; __step(.15); res.after = [__r2(Z.stun), __r2(Z.soot), __r2(N.stun), __r2(N.soot)]; o.zombie = res; }
      /* 무궁화 */
      { g.setLookPreset('thief', 'mario.koopa'); g.startMugunghwa(false, { pattern: 'steady', seed: 7 }); G().safe = 0; g.mugGo('chant'); G().mug.len = 99; const a = g.trySkill();
        o.mug = { a, hold: G().sk.lookHold, toast: __toast(), cd: G().skill.cd, ico: __ico() };
        __setLook('thief', 'mario.koopa', true); g.startMugunghwa(false, { pattern: 'steady', seed: 7 }); g.mugGo('chant'); G().mug.len = 99; g.trySkill(); o.mug.mini = [G().skill.tier, G().sk.lookHold, G().skill.cd]; }
      /* 물음표 미로 */
      { g.setLookPreset('thief', 'mario.koopa'); g.startMaze(0); const Gq = G(); Gq.state = 'play'; Gq.safe = 99; const p = Gq.p;
        let dir = null; for (const [d, dx, dy] of [['r', 1, 0], ['l', -1, 0], ['d', 0, 1], ['u', 0, -1]]) if (g.copPass(p.tx + dx, p.ty + dy) || g.canWalk(p.tx + dx, p.ty + dy)) { dir = [d, dx, dy]; break; }
        p.last = dir[0]; const c = Gq.cops[0]; c.x = c.tx = p.tx + dir[1]; c.y = c.ty = p.ty + dir[2]; c.path = []; for (let i = 1; i < Gq.cops.length; i++) { Gq.cops[i].x = Gq.cops[i].tx = 1; Gq.cops[i].y = Gq.cops[i].ty = 1; }
        const at = [c.x, c.y]; g.trySkill(); const res = { st: __r2(c.stun), soot: __r2(c.soot) }; let held = true; for (let i = 0; i < 114; i++) { g.update(1 / 60); if (c.x !== at[0] || c.y !== at[1]) held = false; }
        __step(.15); res.held = held; res.after = [__r2(c.stun), __r2(c.soot)]; o.maze = res; }
      g.show('title'); return o;
    });
    report.data.C = r;
    const V = r.view;
    ok('C 표시: G.skill breath·full·cdMax 9 · #skill.on · 🔥 · aria "세트 스킬 불꽃 브레스" · 2.5초 뒤 "🔥 불꽃 브레스 준비! 오른쪽 아래 버튼을 눌러 봐!"', V.id === 'breath' && V.tier === 'full' && V.cdMax === 9 && V.on && V.ico === '🔥' && V.aria === '세트 스킬 불꽃 브레스' && V.toast === '🔥 불꽃 브레스 준비! 오른쪽 아래 버튼을 눌러 봐!', V);
    const H = r.hit;
    ok('C 부채꼴(정본): (6,4)·(8,4)·(8,5) 맞음 stun 2·stunK breath·soot 2 · (8,6) 옆2 안 맞음 stun 0·soot 없음 · 토스트 "🔥 3명이 새까맣게 탔어요!" · cd 9·uses 1 · flame VFX range 3 · 밀침 0', H.a === true && H.st.join() === '2,2,2,0' && H.k.slice(0, 3).every(k => k === 'breath') && H.k[3] === null && H.soot.slice(0, 3).join() === '2,2,2' && (H.soot[3] === 'u' || H.soot[3] === 0) && H.toast === '🔥 3명이 새까맣게 탔어요!' && H.cd === 9 && H.uses === 1 && H.fx.includes(3) && H.same, H);
    const M2 = r.miss2;
    ok('C 2차: 뒤(4,4)·앞4(9,4)·앞5(10,4) → 0명 · 토스트 없음 · 쿨 9 소모', M2.a === true && M2.st.every(v => v === 0) && M2.toast === '-' && M2.cd === 9 && M2.soot.every(v => v === 0), M2);
    const HO = r.hold;
    ok('C 2.0초 정지: 1.9초 동안 맞은 3명 좌표 불변·sees 0·총알 0·stun>0·soot>0 → 2.1초 stun 0·stunK null·soot 0 → 1초 안에 다시 움직임/발견', HO.held && !HO.sees && HO.bul === 0 && HO.st && HO.after.every(a => a[0] === 0 && a[1] === null && a[2] === 0) && HO.moved, HO);
    const S = r.soot;
    ok('C 탄 자국: sootFrames 2프레임·크기 원본과 같음 · 두 번째 호출 SOOT_CACHE 증가 0 · 원본 캔버스 5점 픽셀 불변 · LOOK_CACHE.builds 증가 0 · 흰 눈 픽셀 남음', S.len === 2 && S.size && S.grow === 0 && S.pix && S.builds === 0 && S.white[0] >= 2 && S.white[1] > 50, S);
    ok('C 화면: 맞은 경찰 자리 평균 밝기가 안 맞은 경찰보다 확실히 어두움(덧칠은 soot>0일 때만)', r.draw.hitLum.every(v => v < r.draw.okLum - 25), r.draw);
    const MI = r.mini;
    ok('C 미니: tier mini · cdMax 13.5 · aria "세트 스킬 (미니) 불꽃 브레스" · .mini · 앞2(7,4) stun·soot 1.5 · 앞3(8,4) 0 · 1.5초 뒤 0', MI.tier === 'mini' && MI.cdMax === 13.5 && MI.aria === '세트 스킬 (미니) 불꽃 브레스' && /mini/.test(MI.cls) && MI.st.join() === '1.5,0' && MI.soot.join() === '1.5,0' && MI.after.join() === '0,0', MI);
    const C = r.cool;
    ok('C 쿨타임: cd 9·.cooling·"9" → 재탭 무효("⏱ 9초 뒤에 다시 쓸 수 있어요"·cd·uses 불변) → 9초 뒤 .ready·재발동·uses 2', C.a1 && C.cd1 === 9 && C.cool && C.num === '9' && C.a2 === false && C.t2 === '⏱ 9초 뒤에 다시 쓸 수 있어요' && C.same && C.u2 === 1 && C.ready && C.a3 && C.uses === 2, C);
    ok('C 빗나감: 발동 성공·cd 9·uses 1·토스트 변화 0·soot 0', r.none.a === true && r.none.cd === 9 && r.none.uses === 1 && r.none.toast === '-' && r.none.soot === 0, r.none);
    const HU = r.hunt;
    ok('C 도둑 잡기: 부채꼴 안 (cx+2,cy)·(cx+3,cy+1) + 숨은 (cx+1,cy) freeze 2·soot 2 · 밖 (cx+3,cy+2)·(cx-2,cy) 0 · 숨은 도둑 hidden false·hideT 0·hideCd 3 · 토스트 3명 · fly 0 · wcd·boost 불변 · #mlist 3줄', HU.n === 5 && HU.a && HU.fr.join() === '2,2,0,0,2' && HU.soot[0] === 2 && HU.soot[1] === 2 && HU.soot[4] === 2 && (HU.soot[2] === 'u' || HU.soot[2] === 0) && (HU.soot[3] === 'u' || HU.soot[3] === 0) && HU.hid.join() === 'false,0,3' && HU.toast === '🔥 3명이 새까맣게 탔어요!' && HU.fly === 0 && HU.wcd[0] === HU.wcd[1] && HU.boost[0] === HU.boost[1] && HU.ml.length === 3 && HU.ml2 === 3, HU);
    ok('C 도둑 잡기: 1.9초 위치 불변 → 2.05초 freeze 0·soot 0 → 다시 움직임 · 잡힌 도둑은 수·토스트에서 제외', HU.held && HU.after.every(a => a[0] === 0 && a[1] === 0) && HU.moved && HU.caught.toast === '🔥 1명이 새까맣게 탔어요!' && !HU.caught.B[1], { held: HU.held, after: HU.after, moved: HU.moved, caught: HU.caught });
    const Z = r.zombie;
    ok('C 좀비 피하기: 앞 좀비·일반 경찰 stun 2·soot 2 → 1.9초 위치 불변·물림 0·감염 0·좀비 수 불변 → 2.05초 뒤 풀림', Z.a && Z.st.join() === '2,2' && Z.soot.join() === '2,2' && Z.held && !Z.inf && Z.hp[0] === Z.hp[1] && Z.zc[0] === Z.zc[1] && Z.after.join() === '0,0,0,0', Z);
    ok('C 무궁화: lookHold 2 · 토스트 "💫 술래가 멈췄어요!" · cd 9 · 🔥 · 미니 lookHold 1.2·cd 13.5', r.mug.a && r.mug.hold === 2 && r.mug.toast === '💫 술래가 멈췄어요!' && r.mug.cd === 9 && r.mug.ico === '🔥' && r.mug.mini.join() === 'mini,1.2,13.5', r.mug);
    ok('C 물음표 미로: 앞 경찰 stun 2·soot 2 → 1.9초 위치 불변 → 2.05초 뒤 0', r.maze.st === 2 && r.maze.soot === 2 && r.maze.held && r.maze.after.join() === '0,0', r.maze);
  }

  // ── D. 🧱 마법 벽 ──
  console.log('\n=== D. 🧱 마법 벽 ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, G = () => g.G, o = {}, b = document.getElementById('skill');
      const btn = () => ({ ico: __ico(), aria: __aria(), ready: b.classList.contains('ready'), cool: b.classList.contains('cooling'), mini: b.classList.contains('mini'), cd: __cdn() });
      /* 표시 */
      { __arena('fantasy.wizard', { cops: 0 }); __place(5, 4, 'r'); await __fr(2); o.view = Object.assign({ id: G().skill.id, tier: G().skill.tier, cdMax: G().skill.cdMax }, btn()); await __ms(4700); o.view.toast = __toast(); }
      /* 세우기 */
      { const Gx = __arena('fantasy.wizard', { cops: 0 }); __place(5, 4, 'r'); const n0 = Gx.parts.length; const a = g.trySkill();
        o.build = { a, wall: JSON.stringify(Gx.sk.wall), tile: Gx.t[4][6], cw: g.canWalk(6, 4), cp: g.copPass(6, 4), op: (() => { try { return eval('opaque')(6, 4); } catch (e) { return 'x'; } })(), at: g.skWallAt(6, 4), cd: Gx.skill.cd, uses: Gx.skill.uses, toast: __toast(), btn: btn(), parts: Gx.parts.length - n0, fx: Gx.sk.fx.length };
        /* 플레이어 충돌 */
        Gx.t[3][5] = '#'; Gx.t[5][5] = '#'; g.setDir('r', null); let onW = false; for (let i = 0; i < 60; i++) { g.update(1 / 60); if (Gx.p.tx === 6 || Gx.p.fx > 5.001) onW = true; } g.setDir(null, null); o.block = { tx: Gx.p.tx, fx: Gx.p.fx, onW }; Gx.t[3][5] = '.'; Gx.t[5][5] = '.';
        /* 무너뜨리기(토글) */
        const n1 = Gx.parts.length; document.getElementById('toast').textContent = '-'; const a2 = g.trySkill();
        o.toggle = { a: a2, wall: Gx.sk.wall, cw: g.canWalk(6, 4), cp: g.copPass(6, 4), op: eval('opaque')(6, 4), cd: Gx.skill.cd, uses: Gx.skill.uses, toast: __toast(), btn: btn(), ring: Gx.sk.fx.filter(f => f.type === 'ring').map(f => f.col), parts: Gx.parts.length - n1 };
        /* 쿨 중 재탭 */
        const a3 = g.trySkill(); o.toggle.re = { a: a3, toast: __toast(), wall: Gx.sk.wall }; __step(6.02); o.toggle.readyAfter = btn(); const a4 = g.trySkill(); o.toggle.again = { a: a4, wall: !!Gx.sk.wall, uses: Gx.skill.uses }; }
      /* 경찰 이동·길찾기·시야 */
      { const Gx = __arena('fantasy.wizard', { cops: 2 }); __place(5, 4, 'r'); __cop(0, 1, 1, 0); __cop(1, 1, 2, 0); g.trySkill();
        const c0 = __cop(0, 7, 4, Math.PI), path = g.pathTo(7, 4, 5, 4, g.copPass) || [];
        o.cop = { path: path.map(q => q.join(',')), has64: path.some(q => q[0] === 6 && q[1] === 4), los: g.G && eval('los')(7, 4, 5, 4), see: g.canSee(c0) };
        __cop(0, 8, 4, Math.PI); __cop(1, 7, 4, Math.PI); c0.state = 'chase'; let entered = 0; for (let i = 0; i < 120; i++) { g.update(1 / 60); for (const c of Gx.cops) if (__in(c, 6, 4)) entered++; if (Gx.state !== 'play') { Gx.state = 'play'; Gx.hp = 3; } } o.cop.entered = entered;
        g.G.skill.cd = 0; if (Gx.sk.wall) g.trySkill(); const p2 = g.pathTo(7, 4, 5, 4, g.copPass) || []; o.cop.afterPath = p2.some(q => q[0] === 6 && q[1] === 4); }
      /* 경로 절단 */
      { const Gx = __arena('fantasy.wizard', { cops: 1 }); __place(5, 4, 'r'); const c = __cop(0, 9, 4, Math.PI); c.state = 'walk'; c.path = [[8, 4], [7, 4], [6, 4], [5, 4]]; g.trySkill();
        o.cut = { path: c.path.map(q => q.join(',')) }; let entered = 0; for (let i = 0; i < 120; i++) { g.update(1 / 60); if (__in(c, 6, 4)) entered++; if (Gx.state !== 'play') { Gx.state = 'play'; Gx.hp = 3; } } o.cut.entered = entered; }
      /* 총알 차단 */
      { const Gx = __arena('fantasy.wizard', { cops: 1 }); __place(5, 4, 'r'); const c = __cop(0, 8, 4, Math.PI); g.trySkill(); Gx.hp = 3; Gx.hurt = 0;
        g.shoot(c); const nb = Gx.bullets.length; let maxX = 99; for (let i = 0; i < 40; i++) { g.update(1 / 60); for (const bb of Gx.bullets) maxX = Math.min(maxX, bb.x); }
        o.bullet = { nb, left: Gx.bullets.length, hp: Gx.hp, hurt: Gx.hurt, minX: +maxX.toFixed(2), see: g.canSee(c) };
        g.trySkill(); c.stun = 99; Gx.hp = 3; Gx.hurt = 0; g.shoot(c); for (let i = 0; i < 40; i++) { g.update(1 / 60); c.stun = 99; } o.bullet.after = { hp: Gx.hp, hurt: __r2(Gx.hurt) }; }
      /* 자동 붕괴 */
      { const Gx = __arena('fantasy.wizard', { cops: 0 }); __place(5, 4, 'r'); g.trySkill(); __step(5.95); const mid = { wall: !!Gx.sk.wall, t: Gx.sk.wall && +Gx.sk.wall.t.toFixed(3), cw: g.canWalk(6, 4) };
        __step(.1); o.auto = { mid, wall: Gx.sk.wall, cw: g.canWalk(6, 4), toast: __toast(), cd: +Gx.skill.cd.toFixed(2), btn: btn() };
        const a = g.trySkill(); o.auto.re = { a, toast: __toast(), wall: Gx.sk.wall }; }
      /* 미니 */
      { const Gx = __arena('fantasy.wizard', { cops: 0, mini: true }); __place(5, 4, 'r'); await __fr(2); const v0 = { tier: Gx.skill.tier, cdMax: Gx.skill.cdMax, aria: __aria() }; g.trySkill();
        const v1 = Object.assign({ t: Gx.sk.wall && Gx.sk.wall.t }, btn()); __step(3.05); o.mini = { v0, v1, wall: Gx.sk.wall, cd: +Gx.skill.cd.toFixed(2) }; }
      /* 설치 불가 7종 */
      { const res = {}; const chk = (name, setup) => { const Gx = __arena('fantasy.wizard', { cops: 1 }); __cop(0, 1, 1, 0); __place(5, 4, 'r'); setup(Gx); document.getElementById('toast').textContent = '-'; const a = g.trySkill(); res[name] = { a, cd: Gx.skill.cd, uses: Gx.skill.uses, wall: !!Gx.sk.wall, toast: __toast() }; };
        chk('맵 밖', Gx => __place(Gx.w - 1, 4, 'r'));
        chk('벽 #', Gx => { Gx.t[4][6] = '#'; });
        chk('문 A', Gx => { Gx.t[4][6] = 'A'; });
        chk('출구 E', Gx => { Gx.t[4][6] = 'E'; });
        chk('경찰 서 있음', Gx => __cop(0, 6, 4, 0));
        chk('경찰 들어오는 중', Gx => { const c = __cop(0, 7, 4, Math.PI); c.x = 7.4; c.tx = 6; });
        chk('미션 G.st', Gx => { Gx.st.push({ x: 6, y: 4, type: 'wire', done: false }); });
        chk('열쇠', Gx => { Gx.keys.push({ x: 6, y: 4, c: 'a', got: false }); });
        chk('바나나', Gx => { Gx.banana = { x: 6, y: 4, t: 9 }; });
        o.bad = res; }
      /* 영구 갇힘 0: (6,4)만 뚫린 골 끝에서 입구 (5,4)에 벽 */
      { const Gx = __arena('fantasy.wizard', { cops: 0 }); for (let y = 1; y < Gx.h - 1; y++) for (let x = 6; x < Gx.w - 1; x++) Gx.t[y][x] = '#'; Gx.t[4][6] = '.';
        __place(6, 4, 'l'); const a = g.trySkill(); g.setDir('l', null); __step(1); const stuck = Gx.p.tx === 6; g.setDir(null, null); __step(5.1); const freed = g.canWalk(5, 4); g.setDir('l', null); __step(.6); g.setDir(null, null);
        o.trap = { a, stuck, freed, moved: Gx.p.tx < 6, wall: Gx.sk.wall }; }
      /* 도둑 잡기 */
      { const Gh = __hunt('fantasy.wizard', { k: 1 }), cx = Gh.p.tx, cy = Gh.p.ty; __place(cx, cy, 'r'); for (let i = 0; i < Gh.cops.length; i++) __thief(i, 1, 1 + i);
        const T = __thief(0, cx + 3, cy); T.path = [[cx + 2, cy], [cx + 1, cy]]; const a = g.trySkill(); const wx = cx + 1, wy = cy;
        const pth = g.pathTo(cx + 3, cy, cx, cy, g.copPass) || [];
        const res = { a, wall: JSON.stringify(Gh.sk.wall), cp: g.copPass(wx, wy), cw: g.canWalk(wx, wy), pathHas: pth.some(q => q[0] === wx && q[1] === wy), cut: T.path.map(q => q.join(',')), los: eval('los')(cx + 3, cy, cx, cy) };
        let entered = 0; for (let i = 0; i < 120; i++) { g.update(1 / 60); for (const c of Gh.cops) if (!c.caught && __in(c, wx, wy)) entered++; if (Gh.state !== 'play') break; } res.entered = entered;
        g.G.skill.cd = 0; g.trySkill(); res.after = { cp: g.copPass(wx, wy), wall: Gh.sk.wall }; o.hunt = res; }
      /* 좀비 */
      { g.setLookPreset('thief', 'fantasy.wizard'); g.startZombie(0, { seed: 5 }); const Gz = G(); Gz.state = 'play'; Gz.safe = 99; const p = Gz.p;
        let dir = null; for (const [d, dx, dy] of [['r', 1, 0], ['l', -1, 0], ['d', 0, 1], ['u', 0, -1]]) if (g.copPass(p.tx + dx, p.ty + dy)) { dir = [d, dx, dy]; break; } p.last = dir[0];
        const a = g.trySkill(), w = Gz.sk.wall; const res = { a, zp: w && g.zPass(w.x, w.y) }; let entered = 0; for (let i = 0; i < 120; i++) { g.update(1 / 60); Gz.safe = 99; for (const c of Gz.cops) if (__in(c, w.x, w.y)) entered++; } res.entered = entered;
        __step(4.2); res.after = { wall: Gz.sk.wall, zp: g.zPass(w.x, w.y) }; o.zombie = res; }
      /* 물음표 미로 */
      { g.setLookPreset('thief', 'fantasy.wizard'); g.startMaze(0); const Gq = G(); Gq.state = 'play'; Gq.safe = 99; const p = Gq.p;
        let dir = null; for (const [d, dx, dy] of [['r', 1, 0], ['l', -1, 0], ['d', 0, 1], ['u', 0, -1]]) if (g.copPass(p.tx + dx, p.ty + dy)) { dir = [d, dx, dy]; break; } p.last = dir[0];
        const a = g.trySkill(), w = Gq.sk.wall; let entered = 0; for (let i = 0; i < 90; i++) { g.update(1 / 60); Gq.safe = 99; for (const c of Gq.cops) if (__in(c, w.x, w.y)) entered++; }
        Gq.skill.cd = 2.5; const cd0 = Gq.skill.cd; Gq.safe = 0; g.mazeCaught(); o.maze = { a, entered, wall: Gq.sk.wall, cw: g.canWalk(w.x, w.y), cd: [cd0, Gq.skill.cd] }; }
      /* 무궁화 */
      { g.setLookPreset('thief', 'fantasy.wizard'); g.startMugunghwa(false, { pattern: 'steady', seed: 7 }); G().safe = 0; g.mugGo('chant'); G().mug.len = 99; const a = g.trySkill();
        const res = { a, hide: G().sk.mugHide, toast: __toast(), wall: G().sk.wall, cd: G().skill.cd, uses: G().skill.uses }; __step(2.02); res.after = G().sk.mugHide;
        __setLook('thief', 'fantasy.wizard', true); g.startMugunghwa(false, { pattern: 'steady', seed: 7 }); g.mugGo('chant'); G().mug.len = 99; g.trySkill(); res.mini = [G().skill.tier, G().sk.mugHide, G().skill.cd]; o.mug = res; }
      /* 버튼 전환 SKB */
      { __arena('fantasy.wizard', { cops: 0 }); __place(5, 4, 'r'); g.update(1 / 60); const s = []; s.push(btn()); g.trySkill(); s.push(btn()); g.trySkill(); s.push(btn()); __step(6.02); s.push(btn());
        const w0 = g.SKB.writes; for (let i = 0; i < 120; i++) g.update(1 / 60); o.sw = { s, idle: g.SKB.writes - w0 }; }
      g.show('title'); return o;
    });
    report.data.D = r;
    ok('D 표시: G.skill wall·full·cdMax 6 · 🧱 · aria "세트 스킬 마법 벽" · 2.5초 뒤 "🧱 마법 벽 준비! 오른쪽 아래 버튼을 눌러 봐!"', r.view.id === 'wall' && r.view.tier === 'full' && r.view.cdMax === 6 && r.view.ico === '🧱' && r.view.aria === '세트 스킬 마법 벽' && r.view.toast === '🧱 마법 벽 준비! 오른쪽 아래 버튼을 눌러 봐!', r.view);
    const B = r.build;
    ok('D 세우기: G.sk.wall {x:6,y:4,t:6,max:6} · G.t[4][6] "." · canWalk false · copPass false · opaque true · cd 0 · uses 1 · 토스트 · .ready · 💥 · aria "세트 스킬 벽 무너뜨리기" · 입자 증가', B.a === true && B.wall === '{"x":6,"y":4,"t":6,"max":6}' && B.tile === '.' && B.cw === false && B.cp === false && B.op === true && B.at === true && B.cd === 0 && B.uses === 1 && B.toast === '🧱 마법 벽! 길을 막았어요!' && B.btn.ready && !B.btn.cool && B.btn.ico === '💥' && B.btn.aria === '세트 스킬 벽 무너뜨리기' && B.parts > 0, B);
    ok('D 플레이어 충돌: 위·아래 막고 오른쪽 1초 → p.tx 5·fx ≤5 · 벽 칸 진입 0', r.block.tx === 5 && r.block.fx <= 5 && !r.block.onW, r.block);
    const T = r.toggle;
    ok('D 무너뜨리기(토글): wall null · canWalk/copPass true · opaque false · cd 6 · .cooling · .sk-cd "6" · 🧱 · aria "세트 스킬 마법 벽" · 토스트 "💥 마법 벽이 무너졌어요!" · uses 1 유지 · ring 150,120,255 · 입자 증가', T.a === true && T.wall === null && T.cw && T.cp && T.op === false && T.cd === 6 && T.btn.cool && T.btn.cd === '6' && T.btn.ico === '🧱' && T.btn.aria === '세트 스킬 마법 벽' && T.toast === '💥 마법 벽이 무너졌어요!' && T.uses === 1 && T.ring.includes('150,120,255') && T.parts > 0, T);
    ok('D 쿨타임: 붕괴 직후 재탭 무효("⏱ 6초 뒤에 다시 쓸 수 있어요"·벽 0) → 6초 뒤 .ready → 재발동 벽 생김·uses 2', T.re.a === false && T.re.toast === '⏱ 6초 뒤에 다시 쓸 수 있어요' && T.re.wall === null && T.readyAfter.ready && T.again.a === true && T.again.wall && T.again.uses === 2, { re: T.re, ready: T.readyAfter, again: T.again });
    const C = r.cop;
    ok('D 경찰: pathTo(7,4→5,4) 우회(6,4 없음) · los false · canSee false · 2초 동안 (6,4) 진입 0 · 붕괴 뒤 pathTo가 (6,4)로 지나감', C.path.length > 0 && !C.has64 && C.los === false && C.see === false && C.entered === 0 && C.afterPath, C);
    ok('D 경로 절단: (9,4) 경로 [8,4 7,4 6,4 5,4] → 발동 직후 [8,4 7,4] · 2초 동안 (6,4) 진입 0', r.cut.path.join(' ') === '8,4 7,4' && r.cut.entered === 0, r.cut);
    const BU = r.bullet;
    ok('D 총알 차단: 벽 뒤 경찰 shoot → 총알이 (6,4)에서 사라짐(x>6.4) · hp 3·hurt 0 · canSee false / 붕괴 뒤 shoot → 플레이어 맞음', BU.nb === 1 && BU.left === 0 && BU.hp === 3 && BU.hurt === 0 && BU.minX > 6.4 && BU.see === false && (BU.after.hp < 3 || BU.after.hurt > 0), BU);
    const A = r.auto;
    ok('D 자동 붕괴: 5.95초 벽 있음·t>0·canWalk false → 6.05초 null·canWalk true·"⌛ 마법 벽이 사라졌어요!"·cd≈6·.cooling · 재탭 "⏱ 6초…" 벽 0', A.mid.wall && A.mid.t > 0 && A.mid.cw === false && A.wall === null && A.cw === true && A.toast === '⌛ 마법 벽이 사라졌어요!' && A.cd > 5.8 && A.cd <= 6 && A.btn.cool && A.re.a === false && A.re.toast === '⏱ 6초 뒤에 다시 쓸 수 있어요' && A.re.wall === null, A);
    const MI = r.mini;
    ok('D 미니: tier mini · cdMax 9 · aria "세트 스킬 (미니) 마법 벽" → 세움 t 3 · aria "세트 스킬 (미니) 벽 무너뜨리기" · .mini · 3.05초 뒤 자동 붕괴 · cd≈9', MI.v0.tier === 'mini' && MI.v0.cdMax === 9 && MI.v0.aria === '세트 스킬 (미니) 마법 벽' && MI.v1.t === 3 && MI.v1.aria === '세트 스킬 (미니) 벽 무너뜨리기' && MI.v1.mini && MI.v1.ico === '💥' && MI.wall === null && MI.cd > 8.8 && MI.cd <= 9, MI);
    const badOk = Object.values(r.bad).every(x => x.a === false && x.cd === 0 && x.uses === 0 && !x.wall && x.toast === '여기에는 벽을 세울 수 없어요!');
    ok(`D 설치 불가 ${Object.keys(r.bad).length}종(맵 밖·#·문 A·출구 E·경찰 서 있음·들어오는 중·미션·열쇠·바나나) → false·쿨 0·uses 0·벽 0·"여기에는 벽을 세울 수 없어요!"`, Object.keys(r.bad).length === 9 && badOk, r.bad);
    ok('D 영구 갇힘 0: 골 끝에서 입구에 벽 → 못 나감 → 6초 자동 붕괴 뒤 canWalk true·이동 가능', r.trap.a === true && r.trap.stuck && r.trap.freed && r.trap.moved && r.trap.wall === null, r.trap);
    const HU = r.hunt;
    ok('D 도둑 잡기: 앞 칸 벽 copPass false·canWalk false · pathTo(도둑→플레이어) 벽 칸 없음 · 도둑 경로 절단 · los false · 2초 진입 0 · 붕괴 뒤 copPass true', HU.a === true && HU.cp === false && HU.cw === false && !HU.pathHas && !HU.cut.includes(JSON.parse(HU.wall).x + ',' + JSON.parse(HU.wall).y) && HU.los === false && HU.entered === 0 && HU.after.cp === true && HU.after.wall === null, HU);
    ok('D 좀비: zPass(벽) false · 2초 동안 벽 칸 좀비·경찰 0 · 6초 뒤 재통행', r.zombie.a === true && r.zombie.zp === false && r.zombie.entered === 0 && r.zombie.after.wall === null && r.zombie.after.zp === true, r.zombie);
    ok('D 물음표 미로: 벽 칸 진입 0 · mazeCaught → wall null · canWalk true · 쿨 변화 0', r.maze.a === true && r.maze.entered === 0 && r.maze.wall === null && r.maze.cw === true && r.maze.cd[0] === r.maze.cd[1], r.maze);
    ok('D 무궁화: mugHide 2 · "👻 술래 눈에 안 보여요!" · 벽 0 · cd 6 · uses 1 · 2초 뒤 0 · 미니 1.2·cd 9', r.mug.a === true && r.mug.hide === 2 && r.mug.toast === '👻 술래 눈에 안 보여요!' && !r.mug.wall && r.mug.cd === 6 && r.mug.uses === 1 && r.mug.after === 0 && r.mug.mini.join() === 'mini,1.2,9', r.mug);
    const S = r.sw.s;
    ok('D 버튼 전환: 🧱 마법 벽(ready) → 💥 벽 무너뜨리기(ready) → 🧱 마법 벽(cooling "6") → 6초 뒤 🧱 ready · 준비 상태 120프레임 SKB.writes 0', S[0].ico === '🧱' && S[0].ready && S[1].ico === '💥' && S[1].aria === '세트 스킬 벽 무너뜨리기' && S[1].ready && S[2].ico === '🧱' && S[2].aria === '세트 스킬 마법 벽' && S[2].cool && S[2].cd === '6' && S[3].ico === '🧱' && S[3].ready && r.sw.idle === 0, r.sw);
  }

  // ── E. 기존 21 스킬 무손상 ──
  console.log('\n=== E. 기존 21 캐릭터·스킬 회귀 ===');
  {
    const cur = await HUNT21(page); report.data.hunt21 = { cur, base: baseHunt };
    const diffs = Object.keys(baseHunt).filter(k => JSON.stringify(cur[k]) !== JSON.stringify(baseHunt[k]));
    const keys46 = await page.evaluate(() => Object.keys(window.__game.SKILL_OF).length * 2);
    ok(`E 도둑 잡기 기존 21 × 풀/미니 42건 = ${BASE_COMMIT} JSON 완전 동일 · 현재 SKILL_OF 23 → 46키`, Object.keys(baseHunt).length === 42 && Object.keys(cur).length === 42 && diffs.length === 0 && keys46 === 46, { diffs: diffs.slice(0, 5) });
    const lv = await LEVEL21(page); report.data.level21 = { cur: lv, base: baseLevel };
    const ld = Object.keys(baseLevel).filter(k => JSON.stringify(lv[k]) !== JSON.stringify(baseLevel[k]));
    ok(`E 일반 모드(테스트 마당) 기존 21 × 풀/미니 42건 1회 발동(경찰 stun·stunK·위치·플레이어·G.sk·VFX·토스트) = ${BASE_COMMIT} 동일`, Object.keys(baseLevel).length === 42 && ld.length === 0, { ld: ld.slice(0, 5), ex: ld[0] && [lv[ld[0]], baseLevel[ld[0]]] });
    const vw = await VIEW21(page); const vd = Object.keys(baseView).filter(k => JSON.stringify(vw[k]) !== JSON.stringify(baseView[k]));
    ok(`E 기존 21종 #skill 아이콘·aria(플레이·도둑 잡기)·#mlist 줄 수 = ${BASE_COMMIT} 동일`, Object.keys(baseView).length === 21 && vd.length === 0 && vw.fly.hu[0] === '🔎' && vw.fly.hu[2] === 4, { vd });
  }

  // ── F. 저장 ──
  console.log('\n=== F. 저장 ===');
  {
    const res = {};
    for (const k of Object.keys(OLD)) {
      await boot(page, OLD[k]);
      res[k] = await page.evaluate(async F => { const g = window.__game, S = g.SAVE; g.startHunt(0); g.G.state = 'play'; await __fr(2);
        const before = localStorage.getItem('policeThiefEscape_v2'); if (g.G.skill) { g.trySkill(); __step(.5); }
        return { f12: Object.fromEntries(F.map(f => [f, S[f]])), look: S.ext.look, skill: g.G.skill && g.G.skill.id, same: before === localStorage.getItem('policeThiefEscape_v2') }; }, FIELDS);
    }
    const f12ok = k => FIELDS.every(f => JSON.stringify(res[k].f12[f]) === JSON.stringify(base12[f]));
    ok('F 옛 저장 TASK 003·005·006형 → 12필드 diff 0 · ext.look 유지(dc.sky) · 스킬 사용 후 저장 문자열 diff 0', ['t003', 't005', 't006'].every(k => f12ok(k) && res[k].same) && JSON.stringify(res.t006.look.police) === JSON.stringify(SKY) && res.t006.skill === 'fly', res.t006);
    /* 새 스킬 사용 후 저장 문자열 불변 */
    const s1 = await page.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'fantasy.wizard'); g.setLookPreset('police', 'mario.koopa'); const before = localStorage.getItem('policeThiefEscape_v2');
      __arena('fantasy.wizard', { cops: 1 }); __place(5, 4, 'r'); g.trySkill(); __step(.5); g.trySkill();
      g.startHunt(0); g.G.state = 'play'; g.trySkill(); __step(.5); g.show('title'); return { same: before === localStorage.getItem('policeThiefEscape_v2'), s: before }; });
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game); await page.evaluate(HELP_SRC);
    const rl = await page.evaluate(() => { const g = window.__game, raw = localStorage.getItem('policeThiefEscape_v2'); return { t: g.getLook('thief'), p: g.getLook('police'), st: g.setInfo('thief'), sp: g.setInfo('police'), noKey: !/"skill"|"cdMax"|"wall"|"soot"|tpUses/.test(raw) }; });
    ok('F 새 스킬(벽 세우기·무너뜨리기·브레스) 사용 후 저장 문자열 diff 0 · 새로고침 뒤 wizard/koopa 룩 유지 · setInfo wall/breath full · 저장에 skill/wall/soot/cdMax 키 0', s1.same && rl.t && rl.t.preset === 'fantasy.wizard' && rl.p && rl.p.preset === 'mario.koopa' && rl.st.skill === 'wall' && rl.st.tier === 'full' && rl.sp.skill === 'breath' && rl.sp.tier === 'full' && rl.noKey, { same: s1.same, st: rl.st.skill, sp: rl.sp.skill, noKey: rl.noKey });
    const api = await page.evaluate(() => { const g = window.__game, o = {};
      o.a = g.setLookPart('thief', 'head', 'hatWizard'); o.b = g.setLookPart('thief', 'hand', 'staffWizard'); o.c = g.setLookPart('thief', 'head', 'staffWizard'); o.d = g.setLookPart('thief', 'head', '???');
      o.look = g.getLook('thief'); const ex = g.exportSave(); g.clearLook('thief'); o.clear = g.getLook('thief'); o.legacy = g.setInfo('thief').legacy; const imp = g.importSave(ex); o.imp = imp; o.back = g.getLook('thief'); return o; });
    ok("F setLookPart('thief','head','hatWizard')·('hand','staffWizard') true · 잘못된 값 false · clearLook → null(legacy) · exportSave/importSave 왕복 유지", api.a === true && api.b === true && api.c === false && api.d === false && api.look.head === 'hatWizard' && api.look.hand === 'staffWizard' && api.clear === null && api.legacy && api.back && api.back.head === 'hatWizard' && api.back.hand === 'staffWizard', api);
    await page.evaluate(() => { window.__game.clearLook('thief'); window.__game.clearLook('police'); });
  }
  pushErr('main-phone', P0); await P0.ctx.close();

  // ── G. UI · 겹침 (폰 · 태블릿) + 스크린샷 ──
  for (const vp of VPS) {
    console.log(`\n=== G. [${vp.name}] ${vp.w}×${vp.h} ===`);
    const P = await newPage(browser, vp); const pg = P.page, T = vp.name; await boot(pg, null);
    await pg.evaluate(() => { window.__game.grantSticker('f_skin'); }); await sleep(4200);
    /* 꾸미기 모달: 칩 8 넘침·겹침 */
    const lm = await pg.evaluate(async () => { const g = window.__game; g.openLook(); await __fr(2); document.querySelector('.lookcat[data-cat="mario"]').click(); await __fr(2);
      const chips = [...document.querySelectorAll('.lookcat[data-cat]')].map(e => e.getBoundingClientRect()); let ov = 0; for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) if (__inter(chips[i], chips[j])) ov++;
      const box = document.getElementById('mbox').getBoundingClientRect(), badge = __vis(document.getElementById('lookSkillBadge'));
      return { n: chips.length, ov, inside: chips.every(r => r.left >= box.left - .5 && r.right <= box.right + .5), hs: document.documentElement.scrollWidth <= innerWidth, mario: document.querySelectorAll('#lookPresets .lookpre').length, badge: !!badge }; });
    await shot(pg, `1-${T}-look-mario`);
    await pg.evaluate(async () => { document.querySelector('.lookcat[data-cat="fantasy"]').click(); await __fr(1); document.querySelector('#lookPresets .lookpre[data-preset="fantasy.wizard"]').click(); await __fr(3); });
    const lm2 = await pg.evaluate(() => ({ n: document.querySelectorAll('#lookPresets .lookpre').length, badge: document.getElementById('lookSkillBadge').textContent, hs: document.documentElement.scrollWidth <= innerWidth }));
    await pg.waitForTimeout(150); await shot(pg, `1-${T}-look-fantasy`);
    ok(`G [${T}] 꾸미기: 카테고리 칩 8 겹침 0·모달 안·가로 넘침 0 · 마리오 카드 4 · 판타지 카드 1 · 배지 🧱 마법 벽`, lm.n === 8 && lm.ov === 0 && lm.inside && lm.hs && lm.mario === 4 && lm.badge && lm2.n === 1 && /🧱/.test(lm2.badge) && /마법 벽/.test(lm2.badge) && lm2.hs, { lm, lm2 });
    /* 2: 외형 클로즈업 — 큰 캔버스에 4종 */
    await pg.evaluate(async () => { const g = window.__game; g.closeLook(); const wrap = document.createElement('div'); wrap.id = '__close'; wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#6a8;display:flex;flex-wrap:wrap;gap:8px;padding:8px;align-content:flex-start';
      for (const pid of ['mario.koopa', 'fantasy.wizard']) { const fr = g.lookFrames(g.LOOK_PRESETS[pid].parts); for (const src of [...fr, ...g.sootFrames(fr)]) { const c = document.createElement('canvas'); c.width = 24 * 7; c.height = 28 * 7; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height); wrap.appendChild(c); } }
      const m = document.createElement('canvas'); m.width = m.height = 32 * 5; const mx = m.getContext('2d'); mx.imageSmoothingEnabled = false; mx.drawImage(g.magWallSprite(), 0, 0, m.width, m.height); wrap.appendChild(m); document.body.appendChild(wrap); await __fr(2); });
    await shot(pg, `2-${T}-closeup-koopa-wizard-soot-wall`);
    await pg.evaluate(() => document.getElementById('__close').remove());
    const big = vp.w >= 700 ? 78 : 68, small = vp.w >= 700 ? 68 : 60;
    /* 인게임 레이아웃 */
    const lay = await pg.evaluate(async () => {
      const g = window.__game, out = {};
      for (const pid of ['mario.koopa', 'fantasy.wizard']) for (const mini of [false, true]) {
        __setLook('thief', pid, mini); g.startLevel(0); g.closeModal(true); g.G.state = 'play'; await __fr(4);
        const sk = document.getElementById('skill'), b = __vis(sk), act = __vis(document.getElementById('act'));
        const ids = ['pad', 'act', 'items', 'bBright', 'mis', 'verBadgeGame', 'tb', 'hp', 'lvname', 'coinHud', 'fx', 'mlist'].map(id => [id, __vis(document.getElementById(id))]).filter(x => x[1]);
        out[pid + (mini ? ':mini' : '')] = { w: Math.round(b.width), h: Math.round(b.height), radius: getComputedStyle(sk).borderRadius, above: b.bottom <= act.top + .5, hits: ids.filter(([id, r]) => __inter(b, r)).map(x => x[0]),
          off: b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight, hs: document.documentElement.scrollWidth <= innerWidth, border: getComputedStyle(sk).borderStyle, tag: getComputedStyle(sk.querySelector('.sk-tag')).display };
      }
      return out;
    });
    const L = Object.values(lay);
    ok(`G [${T}] 인게임 breath·wall 풀 ${big}px / 미니 ${small}px 원형 · #act 위 · 겹침 0 · 화면 밖 0 · 가로 넘침 0 · 미니 점선+태그`, L.length === 4 && ['mario.koopa', 'fantasy.wizard'].every(k => lay[k].w === big && lay[k].h === big && lay[k + ':mini'].w === small && lay[k].radius === '50%' && lay[k + ':mini'].border === 'dashed' && lay[k + ':mini'].tag !== 'none') && L.every(v => v.above && v.hits.length === 0 && !v.off && v.hs), lay);
    /* 3: 브레스 직후 / 2.1초 뒤 */
    await pg.evaluate(async () => { const g = window.__game, G = __arena('mario.koopa', { cops: 4 }); __place(5, 4, 'r'); __cop(0, 6, 4, Math.PI); __cop(1, 8, 4, Math.PI); __cop(2, 8, 5, Math.PI); __cop(3, 8, 6, 0); await __fr(2); g.trySkill(); __step(.2); __freeze(); await __fr(3); });
    await pg.waitForTimeout(120); await shot(pg, `3-${T}-breath-0.2s`);
    await pg.evaluate(async () => { const g = window.__game; g.G.state = 'play'; __step(1.9); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `3-${T}-breath-2.1s`);
    /* 4: 도둑 잡기 브레스 */
    await pg.evaluate(async () => { const g = window.__game, G = __hunt('mario.koopa', { k: 1 }), cx = G.p.tx, cy = G.p.ty; __place(cx, cy, 'r'); [[cx + 1, cy], [cx + 2, cy + 1], [cx + 3, cy - 1], [cx - 2, cy + 2]].forEach((q, i) => i < G.cops.length && __thief(i, q[0], q[1])); await __fr(2); g.trySkill(); __step(.2); __freeze(); await __fr(3); });
    await pg.waitForTimeout(120); await shot(pg, `4-${T}-hunt-breath-0.2s`);
    await pg.evaluate(async () => { const g = window.__game; g.G.state = 'play'; g.G.cops.forEach(c => { c.state = 'roam'; }); __step(1.9); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `4-${T}-hunt-breath-2.1s`);
    /* 5: 마법 벽 세운 직후 / 무너뜨린 직후 */
    await pg.evaluate(async () => { const g = window.__game, G = __arena('fantasy.wizard', { cops: 2 }); __place(5, 4, 'r'); __cop(0, 8, 4, Math.PI); __cop(1, 9, 2, Math.PI); await __fr(2); g.trySkill(); __step(.15); __freeze(); await __fr(3); });
    await pg.waitForTimeout(120); await shot(pg, `5-${T}-wall-built`);
    await pg.evaluate(async () => { const g = window.__game; g.G.state = 'play'; g.trySkill(); __step(.1); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `5-${T}-wall-crashed`);
    /* 6: 벽 앞 경찰 · 시야 끊김 */
    await pg.evaluate(async () => { const g = window.__game, G = __arena('fantasy.wizard', { cops: 2 }); __place(5, 4, 'r'); __cop(0, 7, 4, Math.PI); __cop(1, 1, 1, 0); await __fr(2); g.trySkill(); G.cops[0].state = 'chase'; __step(1.2); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `6-${T}-wall-cop-detour`);
    await pg.evaluate(async () => { const g = window.__game, G = __arena('fantasy.wizard', { cops: 1 }); __place(5, 4, 'r'); __cop(0, 9, 4, Math.PI); await __fr(2); g.trySkill(); __step(.1); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `6-${T}-wall-vision-cut`);
    /* 7: 미니 — 3초 벽(깜빡 1.5초 이하) / 1.5초 브레스 */
    await pg.evaluate(async () => { const g = window.__game, G = __arena('fantasy.wizard', { cops: 0, mini: true }); __place(5, 4, 'r'); await __fr(2); g.trySkill(); __step(1.8); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `7-${T}-mini-wall`);
    await pg.evaluate(async () => { const g = window.__game, G = __arena('mario.koopa', { cops: 2, mini: true }); __place(5, 4, 'r'); __cop(0, 6, 4, Math.PI); __cop(1, 7, 4, Math.PI); await __fr(2); g.trySkill(); __step(.2); __freeze(); await __fr(3); });
    await pg.waitForTimeout(100); await shot(pg, `7-${T}-mini-breath`);
    /* 8: 버전 배지 */
    const vb = await pg.evaluate(async () => { const g = window.__game; g.clearLook('thief'); g.setLookPreset('thief', 'fantasy.wizard'); g.setLookPreset('police', 'mario.koopa'); g.show('title'); await __fr(2); const a = document.getElementById('verBadge'); const r = { lobby: a.textContent, laria: a.getAttribute('aria-label'), lpe: getComputedStyle(a).pointerEvents, hits: [] };
      for (const code of ["g.startLevel(0);g.closeModal(true)", "g.startMaze(0)", "g.startHunt(0)", "g.startZombie(0,{seed:3})", "g.startMugunghwa(false,{seed:3})"]) { eval(code); await __fr(3); const b = document.getElementById('verBadgeGame'); r.game = b.textContent; r.gaira = b.getAttribute('aria-label'); r.gpe = getComputedStyle(b).pointerEvents; if (__inter(__vis(b), __vis(document.getElementById('skill')))) r.hits.push(code); }
      r.ver = g.APP_VER; g.show('title'); await __fr(2); return r; });
    await shot(pg, `8-${T}-badge-lobby-v2-12`);
    await pg.evaluate(async () => { const g = window.__game; g.startLevel(0); g.closeModal(true); await __fr(3); }); await shot(pg, `8-${T}-badge-game-v2-12`);
    ok(`I [${T}] APP_VER v2-12 · #verBadge/#verBadgeGame 'v2-12'(aria 버전 v2-12) · pointer-events none · 5모드 #skill과 겹침 0`, vb.ver === 'v2-12' && vb.lobby === 'v2-12' && vb.game === 'v2-12' && vb.laria === '버전 v2-12' && vb.gaira === '버전 v2-12' && vb.lpe === 'none' && vb.gpe === 'none' && vb.hits.length === 0, vb);
    pushErr('G-' + T, P); await P.ctx.close();
  }

  /* G 멀티터치: #dR 누른 채 #skill 탭 (CDP 두 손가락) */
  console.log('\n=== G. 멀티터치 ===');
  for (const pid of ['fantasy.wizard', 'mario.koopa']) {
    const P = await newPage(browser, VPS[0]); const pg = P.page; await boot(pg, null);
    const cdp = await P.ctx.newCDPSession(pg);
    const center = id => pg.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
    await pg.evaluate(async pid => { const g = window.__game; g.setLookPreset('thief', pid); g.startLevel(-1, null, { name: '테스트', theme: 'in', speed: 1.2, range: 5, detect: 99, tasks: [], items: [], map: __AR }); g.closeModal(true); g.G.state = 'play'; g.G.safe = 99; g.G.cops.length = 1; __cop(0, 7, 3, Math.PI); __place(2, 4, 'r'); window.__tick = setInterval(() => { if (g.G) g.G.safe = 99; }, 50); await __fr(2); }, pid);
    const x0 = await pg.evaluate(() => window.__game.G.p.fx);
    const dR = await center('dR'), sk = await center('skill');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: dR.x, y: dR.y, id: 1 }] }); await sleep(120);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: dR.x, y: dR.y, id: 1 }, { x: sk.x, y: sk.y, id: 2 }] }); await sleep(60);
    const mid = await pg.evaluate(() => { const G = window.__game.G; return { uses: G.skill.uses, dir: window.__game.input.dir, wall: !!G.sk.wall, stun: G.cops[0].stun > 0 || G.cops[0].soot > 0, fx: G.sk.fx.map(f => f.type).join() }; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: dR.x, y: dR.y, id: 1 }] }); await sleep(300);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(300);
    const x1 = await pg.evaluate(() => { clearInterval(window.__tick); return window.__game.G.p.fx; });
    ok(`G 멀티터치 ${pid}: #dR 누른 채 #skill 탭 → ${pid === 'fantasy.wizard' ? '벽 생성' : '브레스 발동'} + 오른쪽 이동 동시`, mid.uses === 1 && mid.dir === 'r' && (pid === 'fantasy.wizard' ? mid.wall : /flame/.test(mid.fx)) && x1 - x0 >= 1, { mid, x0, x1 });
    pushErr('G-multitouch-' + pid, P); await P.ctx.close();
  }

  // ── H. 좀비 스폰 120판 · D-pad ──
  console.log('\n=== H. 좀비 스폰 120판 · D-pad ===');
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
    ok(`H 좀비 120판(×정지/무작위): 0~5초 자동 감염 ${s.infStill}/120(≤1) · 1.5초 sees ${s.sees15} · 정지 사망 ${s.deadStill}·하트 ${s.hpStill} · 무작위 사망 ${s.deadRand}·하트 ${s.hpRand} · 5초 물림 ${s.bite5}`, s.infStill <= 1 && s.sees15 === 0 && s.deadStill === 0 && s.hpStill === 0 && s.deadRand === 0 && s.hpRand === 0 && s.bite5 === 0, s);
    ok(`H 스폰 거리 하한: 좀비 ${s.zPath}/${s.zEuc}/${s.zMan}(≥12/6/4) · 일반 ${s.nPath}/${s.nEuc}/${s.nMan}(≥12/6/6) · 좀비↔일반 ${s.znPath}/${s.znEuc}(≥6/4) · 수 ${s.counts} · relax ${s.relax}`, s.zPath >= 12 && s.zEuc >= 6 && s.zMan >= 4 && s.nPath >= 12 && s.nEuc >= 6 && s.nMan >= 6 && s.znPath >= 6 && s.znEuc >= 4 && s.counts === '0:5/2 1:6/3 2:8/4' && s.relax === 0);
    await page2.evaluate(() => window.__game.startMugunghwa(true)); await sleep(200);
    const dp = await page2.evaluate(async () => {
      const g = window.__game, o = {};
      __put(3, 1); await __fr(2); let b = document.getElementById('dR'), c = __bc('dR'); __pe(b, 'pointerdown', c.x, c.y, 11); await __ms(90); __pe(b, 'pointerup', c.x, c.y, 11); await __ms(800); o.tap = __pos();
      __put(1, 1); await __fr(2); c = __bc('dR'); __pe(b, 'pointerdown', c.x, c.y, 13); await __ms(600); const at = __pos(); __pe(b, 'pointerup', c.x, c.y, 13); await __ms(800); o.hold = { at: at.fx - 1, final: __pos().tx - 1, still: __pos().fx === __pos().tx, buf: g.input.buf, dir: g.input.dir };
      const sens = {}; for (const k of ['low', 'normal', 'high']) { g.setJoySens(k); sens[k] = [g.PAD.dead, g.PAD.gamma, g.PAD.diag, g.getJoySens()]; } g.setJoySens('normal'); o.sens = sens;
      g.setPadMode('stick'); o.stick = [g.getPadMode(), document.getElementById('pad').classList.contains('stick')]; g.setPadMode('dpad'); o.dpad = [g.getPadMode(), document.getElementById('pad').classList.contains('dpad')];
      o.vals = JSON.stringify([g.PAD, g.DPAD.ext, g.DPAD.slop, g.JOY_SENS]); return o;
    });
    ok('H D-pad: #dR 톡(90ms) → 정확히 1칸 · 길게(0.6초) → 연속 이동 후 정지(buf·dir null)', dp.tap.tx === 4 && dp.tap.ty === 1 && dp.tap.fx === 4 && dp.hold.at >= 2 && dp.hold.final === Math.ceil(dp.hold.at - 1e-6) && dp.hold.still && dp.hold.buf === null && dp.hold.dir === null, dp);
    ok(`H 감도 low/normal/high .14/.12/.10 · 1.5/1/.65 · .56/.44/.34 · stick↔dpad · PAD·DPAD·JOY_SENS 값 = ${BASE_COMMIT}`, JSON.stringify(dp.sens) === JSON.stringify({ low: [.14, 1.5, .56, 'low'], normal: [.12, 1, .44, 'normal'], high: [.10, .65, .34, 'high'] }) && dp.stick.join() === 'stick,true' && dp.dpad.join() === 'dpad,true' && dp.vals === baseDpad, { sens: dp.sens, same: dp.vals === baseDpad });
    const wh = await page2.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'fantasy.wizard'); g.startLevel(-1, null, { name: 't', theme: 'in', speed: 1.2, range: 5, detect: 99, tasks: [], items: [], map: __AR }); g.closeModal(true); const G = g.G; G.state = 'play'; G.safe = 99; G.cops.length = 0; __put(7, 4); await __fr(2); const y0 = G.p.fy;
      const bu = document.getElementById('dU'), cu = __bc('dU'), ba = document.getElementById('act'), ca = __bc('act');
      __pe(bu, 'pointerdown', cu.x, cu.y, 21); await __ms(80); __pe(ba, 'pointerdown', ca.x, ca.y, 22); await __ms(30); __pe(ba, 'pointerup', ca.x, ca.y, 22);
      const sb = document.getElementById('skill'), cs = __bc('skill'); sb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 23, pointerType: 'touch', clientX: cs.x, clientY: cs.y, button: 0, buttons: 1 }));
      await __ms(120); const r = { uses: G.skill.uses, wall: !!G.sk.wall, dir: g.input.dir }; __pe(bu, 'pointerup', cu.x, cu.y, 21); await __ms(300); r.dy = y0 - G.p.fy; g.show('title'); return r; });
    ok('H 방향키 누른 채 #act·#skill 동시 → 마법 벽 생성 + 위로 이동 유지', wh.uses === 1 && wh.wall && wh.dir === 'u' && wh.dy >= 1, wh);
    pushErr('H', P); await P.ctx.close();
  }

  // ── I. 성능 ──
  console.log('\n=== I. 성능 ===');
  {
    const P = await newPage(browser, VPS[1]); const pg = P.page; await boot(pg, null);
    const perf = await pg.evaluate(async () => {
      const g = window.__game, out = {};
      const run = async (label, setup, every) => {
        setup(); g.G.state = 'paused'; await __fr(3);
        const b0 = g.LOOK_STAT.builds, c0 = g.SET_STAT.calc, ts = [], iv = []; let last = performance.now(), s0 = null, mw = 0;
        await new Promise(res => { let i = 0; const f = () => { const n = performance.now(); iv.push(n - last); last = n; g.G.state = 'play'; g.G.hp = 3;
          if (every && i % every === 0) { g.G.skill.cd = 0; if (!(g.G.skill.id === 'wall' && g.G.sk.wall)) g.trySkill(); }
          const t0 = performance.now(); g.update(1 / 60); g.draw(performance.now() / 1000); ts.push(performance.now() - t0); g.G.state = 'paused'; if (i === 10) s0 = g.SOOT_CACHE.size; if (g.G.sk.wall) mw++; if (++i >= 120) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
        iv.shift(); iv.sort((a, b) => a - b);
        out[label] = { cops: g.G.cops.length, avg: +(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(3), rafMed: +iv[iv.length >> 1].toFixed(2), builds: g.LOOK_STAT.builds - b0, calc: g.SET_STAT.calc - c0, sootGrow: g.SOOT_CACHE.size - s0, wallFrames: mw };
      };
      const place = () => { const G = g.G, p = G.p; for (const c of G.cops) { if (Math.hypot(c.x - p.tx, c.y - p.ty) > 3) continue; } };
      await run('zombie-koopa-breath', () => { g.setLookPreset('thief', 'mario.koopa'); g.startZombie(2, { seed: 11 }); g.G.safe = 99; const p = g.G.p; g.G.cops.slice(0, 4).forEach((c, i) => { if (g.zPass(p.tx + 1, p.ty)) { } }); }, 30);
      await run('zombie-wizard-wall', () => { g.setLookPreset('thief', 'fantasy.wizard'); g.startZombie(2, { seed: 11 }); g.G.safe = 99; const p = g.G.p; for (const d of ['r', 'l', 'd', 'u']) { p.last = d; const v = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] }[d]; if (g.copPass(p.tx + v[0], p.ty + v[1])) break; } }, 30);
      await run('hunt-koopa-breath', () => { g.setLookPreset('police', 'mario.koopa'); g.startHunt(2); }, 30);
      await run('hunt-wizard-wall', () => { g.setLookPreset('police', 'fantasy.wizard'); g.startHunt(2); const p = g.G.p; for (const d of ['r', 'l', 'd', 'u']) { p.last = d; const v = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] }[d]; if (g.copPass(p.tx + v[0], p.ty + v[1])) break; } }, 30);
      /* 탄 자국 그리기 부하: 아레나 경찰 4명 soot 상태에서 draw 반복 */
      { __arena('mario.koopa', { cops: 4 }); __place(5, 4, 'r'); __cop(0, 6, 4, Math.PI); __cop(1, 7, 4, Math.PI); __cop(2, 7, 5, Math.PI); __cop(3, 8, 3, Math.PI); g.trySkill(); g.G.state = 'paused'; g.draw(0); const s0 = g.SOOT_CACHE.size; const t0 = performance.now(); for (let i = 0; i < 120; i++) g.draw(i / 60); out.sootDraw = { avg: +((performance.now() - t0) / 120).toFixed(3), grow: g.SOOT_CACHE.size - s0, soot: g.G.cops.map(c => __r2(c.soot)) }; }
      out.magwall = [g.magWallSprite() === g.magWallSprite(), g.MAGWALL === g.magWallSprite()];
      /* SKB.writes */
      g.setLookPreset('thief', 'fantasy.wizard'); __arena('fantasy.wizard', { cops: 0 }); __place(5, 4, 'r'); g.update(1 / 60); const w0 = g.SKB.writes; for (let i = 0; i < 120; i++) g.update(1 / 60); out.idleWrites = g.SKB.writes - w0;
      g.trySkill(); const w1 = g.SKB.writes; const keys = new Set([g.SKB.key]); for (let i = 0; i < 480; i++) { g.update(1 / 60); keys.add(g.SKB.key); } out.coolWrites = g.SKB.writes - w1; out.coolKeys = keys.size; g.show('title');
      return out;
    });
    report.data.I = perf;
    const ps = ['zombie-koopa-breath', 'zombie-wizard-wall', 'hunt-koopa-breath', 'hunt-wizard-wall'].map(k => perf[k]);
    ok('I 성능: 좀비 8+일반 4(브레스·마법 벽) · 도둑 잡기(브레스·마법 벽) update+draw 평균 ≤4ms · rAF 중앙값 ≤20ms · 룩 합성 0 · resolveSet 0 · SOOT_CACHE 증가 0(매 프레임 생성 0)', ps.every(v => v.avg <= 4 && v.rafMed <= 20 && v.builds === 0 && v.calc === 0 && v.sootGrow === 0) && perf['zombie-koopa-breath'].cops >= 12 && perf['zombie-wizard-wall'].wallFrames > 0 && perf['hunt-wizard-wall'].wallFrames > 0, perf);
    ok('I 탄 자국 4명 draw 평균 ≤4ms · SOOT_CACHE 증가 0 · MAGWALL 1회 생성(같은 캔버스 재사용)', perf.sootDraw.avg <= 4 && perf.sootDraw.grow === 0 && perf.sootDraw.soot.some(v => v > 0) && perf.magwall.every(Boolean), { sootDraw: perf.sootDraw, magwall: perf.magwall });
    ok('I paintSkillBtn: 준비 상태 120프레임 DOM 갱신 0 · 벽→붕괴→쿨 중 갱신 수 ≤ 상태 키 변화 수', perf.idleWrites === 0 && perf.coolWrites <= perf.coolKeys, { idle: perf.idleWrites, cool: perf.coolWrites, keys: perf.coolKeys });
    pushErr('perf', P); await P.ctx.close();
  }

  // ── I. 서비스워커 v2-12 ──
  console.log('\n=== I. 서비스워커 v2-12 ===');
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
    ok(`I SW [${vp.name}]: 옛 ${OLD_CACHE} 캐시 → activate 뒤 [${P.info.keys}]만 · 프리캐시 7항목`, P.info.active && P.info.ctrl && P.info.keys.length === 1 && P.info.keys[0] === CACHE && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(400); await P.page.evaluate(HELP_SRC);
    const st = await P.page.evaluate(async () => { const g = window.__game; if (!g) return { game: false };
      const G1 = __arena('fantasy.wizard', { cops: 0 }); __place(5, 4, 'r'); await __fr(2); const a1 = g.trySkill(); const cw = g.canWalk(6, 4); __step(.15); __freeze(); await __fr(3);
      return { game: true, a1, cw, ico: __ico(), ver: g.APP_VER, badge: document.getElementById('verBadgeGame').textContent }; });
    await shot(P.page, `8-offline-v2-12-wall-${vp.name}`);
    const st2 = await P.page.evaluate(async () => { const g = window.__game; const G = __arena('mario.koopa', { cops: 2 }); __place(5, 4, 'r'); __cop(0, 6, 4, Math.PI); __cop(1, 7, 4, Math.PI); await __fr(2); const a = g.trySkill(); const st = G.cops.map(c => c.stun); __step(.2); __freeze(); await __fr(3); return { a, st }; });
    await shot(P.page, `8-offline-v2-12-breath-${vp.name}`);
    ok(`I SW S1 [${vp.name}]: 오프라인 루트 200 text/html · 오프라인 마법사 벽 1회(canWalk false·💥) + 쿠파 브레스 1회(경찰 stun 2) · v2-12`, nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.a1 && st.cw === false && st.ico === '💥' && st.ver === 'v2-12' && st.badge === 'v2-12' && st2.a && st2.st.join() === '2,2', { nav, st, st2 });
    pushErr('sw-S1-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300);
    const st = await P.page.evaluate(() => ({ game: !!window.__game, ver: window.__game && window.__game.APP_VER }));
    ok('I SW S2: 오프라인 ?test=1 → 앱 화면(v2-12)', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.ver === 'v2-12', { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent }; });
    await shot(P.page, 'I-sw-S3b-offline-card');
    ok('I SW S3b: 캐시 비움 → 오프라인 카드 + 🔄 다시 시도', /text\/html/.test(nav.ctype || '') && card.h1 === '오프라인 상태예요' && card.btn && card.btn.includes('다시 시도'), { nav, card });
    pushErr('sw-S3b', P); await P.ctx.close();
  }
  serverUp = true;

  ok('외부 요청 0 (localhost 외 도메인 없음)', extReq.length === 0, extReq.slice(0, 5));
  const errSum = Object.values(errTotals).reduce((a, e) => ({ console: a.console + e.console, page: a.page + e.page }), { console: 0, page: 0 });
  ok(`전체: console.error 0 · pageerror 0 (모든 컨텍스트 합계, ${BASE_COMMIT} 비교본 포함)`, errSum.console === 0 && errSum.page === 0, { errSum, detail: Object.fromEntries(Object.entries(errTotals).filter(([k, v]) => v.console || v.page)) });
  report.errTotals = errTotals;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}   (스크린샷·report.json: ${OUT})`);
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(2); });
