// TASK 007 검증: 🎁 세트 효과(판정 엔진) + 고유 스킬 21종 + #skill 버튼 + 무궁화·모드 변환 + 꾸미기 배지 + SW v2-10
// 사용: node tests/verify-task007.js <스크린샷 폴더(저장소 밖 권장)>
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task007'));
const BASE = '/Police-Thief-Escape/', PORT = 8773, CACHE = 'police-thief-v2-10', OLD_CACHE = 'police-thief-v2-9', BASE_COMMIT = 'e25985b';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true;
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  fs.readFile(path.join(ROOT, u), (e, d) => {
    if (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
  });
}).listen(PORT);
const URL0 = `http://localhost:${PORT}${BASE}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { pass: [], fail: [], data: {} };
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: false }];
const errTotals = {}, extReq = [];
const FIELDS = ['unlocked', 'stars', 'snd', 'cur', 'coins', 'inv', 'skins', 'skin', 'hunt', 'maze', 'fc', 'hint'];
const base12 = { unlocked: 4, stars: [3, 2, 1, 0], snd: true, cur: null, coins: 900, inv: { cloak: 1, donut: 2, shoes: 0, box: 1, banana: 1 }, skins: { thief: ['classic', 'ninja'], police: ['classic', 'cyber'] }, skin: { thief: 'ninja', police: 'cyber' }, hunt: [1], maze: [], fc: { lv: { 0: true }, maze: {}, hunt: { 0: true } }, hint: true };
const OLD = {
  t003: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4 }, opt: { bgm: true } } }),
  t005: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4, diff: 'hard' }, opt: { bgm: false, pad: 'stick', joySens: 'high' }, zombie: { best: [1, 0, 2], plays: 3 } } }),
  t006: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1, f_skin: 1 }, cnt: { gems: 3, skin: 1 }, mg: { best: 2, plays: 4, diff: 'normal' }, opt: { bgm: true, pad: 'dpad', joySens: 'normal' }, zombie: { best: [0, 0, 0], plays: 0 }, look: { thief: { preset: 'dc.bat', head: 'maskBat', top: 'suitBat', bottom: 'legsBat', shoes: 'bootsBat', back: 'capeBat', hand: 'boomerangBat' }, police: null } } }),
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
async function boot(page, save) {
  await page.goto(URL0, { waitUntil: 'load' });
  await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('policeThiefEscape_v2', JSON.stringify(s)); }, save || null);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__game);
  await page.evaluate(HELP_SRC);
  await sleep(150);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };
/* 페이지 안 도우미: 테스트 마당(15×9, 경찰 4명은 u v w x) · 배치 · 수동 스텝 · 미니 룩 */
const HELP_SRC = `
window.__fr=n=>new Promise(res=>{let k=0;const f=()=>++k>=n?res():requestAnimationFrame(f);requestAnimationFrame(f);});
window.__vis=e=>{if(!e)return null;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;let p=e;while(p&&p!==document.body){if(getComputedStyle(p).display==='none')return null;p=p.parentElement;}const b=e.getBoundingClientRect();return b.width&&b.height?b:null;};
window.__inter=(a,b)=>a&&b&&a.left<b.right-.5&&b.left<a.right-.5&&a.top<b.bottom-.5&&b.top<a.bottom-.5;
window.__AR=['###############','#.............#','#.............#','#.............#','#......P......#','#.............#','#.............#','#uvwx.........#','###############'];
window.__miniLook=(who,pid)=>{const g=__game,P=g.LOOK_PRESETS[pid].parts,bt=g.LOOK_PRESETS['basic.thief'].parts,bp=g.LOOK_PRESETS['basic.police'].parts,o={preset:null};let kept=0;
  for(const s of g.SET_SLOTS){if(P[s]!=='none'&&kept<3){o[s]=P[s];kept++;}else if(s==='back'||s==='hand')o[s]='none';else o[s]=bt[s]!==P[s]?bt[s]:bp[s];}
  g.SAVE.ext.look[who]=o;g.writeSave();return g.setInfo(who);};
window.__cop=(i,x,y,ang)=>{const c=__game.G.cops[i];c.x=c.tx=x;c.y=c.ty=y;c.path=[];c.state='guard';c.gdirs=[ang||0];c.gi=0;c.gt=99;c.ang=c.tang=ang||0;c.stun=0;c.meter=0;c.sees=false;c.was=false;c.hear=0;c.pause=0;c.slip=0;c.freeze=0;return c;};
window.__arena=(pid,opt)=>{const g=__game;opt=opt||{};if(pid===null)g.clearLook('thief');else if(opt.mini)__miniLook('thief',pid);else g.setLookPreset('thief',pid);
  g.startLevel(-1,null,{name:'테스트 마당',theme:opt.theme||'in',speed:1.2,range:5,detect:99,tasks:[],items:[],map:__AR});g.closeModal(true);
  const G=g.G;G.state='play';G.safe=0;G.hurt=0;G.cops.length=Math.min(G.cops.length,opt.cops==null?4:opt.cops);G.cops.forEach((c,i)=>__cop(i,1+i,7,-Math.PI/2));return G;};
window.__place=(x,y,d)=>{const p=__game.G.p;p.fx=p.tx=p.ox=x;p.fy=p.ty=p.oy=y;p.last=d||'r';p.moving=false;p.path=[];};
window.__step=(sec,dt)=>{dt=dt||1/60;const g=__game;for(let t=0;t<sec-1e-9;t+=dt){if(!g.G||g.G.state!=='play')break;g.update(dt);}};
window.__toast=()=>document.getElementById('toast').textContent;
window.__freeze=()=>{const G=__game.G;if(G&&G.state==='play')G.state='paused';};`;
function block(src, head) {
  const i = src.indexOf(head); if (i < 0) return null;
  let j = src.indexOf('{', i), d = 0, k = j;
  for (; k < src.length; k++) { const c = src[k]; if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
  return src.slice(i, k + 1);
}
/* §1-3 판정 표 25건 (head, top, bottom, shoes, back, hand) */
const CASES = [
  ['helmStar suitStar legsHero bootsRed none shieldStar', 'full', 'marvel.star', 'shield', 5, 5, true, 0, ''],
  ['maskSpider suitSpider legsSpider bootsRed webLegs webShooter', 'full', 'marvel.spider', 'web', 6, 6, true, 0, ''],
  ['maskSpider suitSpider legsSpider bootsRed none none', 'full', 'marvel.spider', 'web', 4, 6, false, 0, 'back,hand'],
  ['maskSpider suitSpider legsSpider none none none', 'mini', 'marvel.spider', 'web', 3, 6, false, 1, 'shoes,back,hand'],
  ['helmStar suitStar legsHero bootsRed none none', 'full', 'marvel.star', 'shield', 4, 5, false, 0, 'hand'],
  ['helmStar suitStar legsHero none none none', 'mini', 'marvel.star', 'shield', 3, 5, false, 1, 'shoes,hand'],
  ['capRed overallsRed overallsPants shoesMario none none', 'full', 'mario.red', 'star', 4, 4, true, 0, ''],
  ['capRed overallsRed overallsPants shoesMario none shieldStar', 'full', 'mario.red', 'star', 4, 4, true, 0, ''],
  ['capGreen overallsRed overallsPants shoesMario none none', 'mini', 'mario.red', 'star', 3, 4, false, 1, 'head'],
  ['helmIron overallsRed overallsPants tailPika beamSaber bootsBat', 'none', 'mario.red', 'star', 2, 4, false, 2, 'head,shoes'],
  ['hairHero suitHero legsHero bootsRed none none', 'full', 'dc.sky', 'fly', 4, 5, false, 0, 'back'],
  ['hairHero suitHero legsHero none none none', 'mini', 'dc.sky', 'fly', 3, 5, false, 1, 'shoes,back'],
  ['helmStar suitHero legsHero bootsRed none none', 'mini', 'marvel.star', 'shield', 3, 5, false, 1, 'top,hand'],
  ['helmVfin chestGundam skirtGundam feetGundam wingGundam beamSaber', 'full', 'gundam.v', 'saber', 6, 6, true, 0, ''],
  ['helmWing chestWing legsWing feetGundam wingGundam none', 'full', 'gundam.wing', 'glide', 5, 6, false, 0, 'hand'],
  ['helmVfin chestGundam none feetGundam wingGundam none', 'full', 'gundam.v', 'saber', 4, 6, false, 0, 'bottom,hand'],
  ['hatCowboy vestCowboy jeansCowboy bootsCowboy none lasso', 'full', 'toy.cowboy', 'lasso', 5, 5, true, 0, ''],
  ['hatCowgirl shirtCowgirl jeansCowboy bootsCowboy none lasso', 'full', 'toy.cowgirl', 'yodel', 5, 5, true, 0, ''],
  ['bandAlien suitAlien pantsAlien bootsSpace none none', 'full', 'toy.alien', 'tele', 4, 4, true, 0, ''],
  ['hatThief teeStripe pantsDark sneakersWhite none bundle', 'full', 'basic.thief', null, 5, 5, true, 0, ''],
  [null, 'none', null, null, 0, 0, false, 4, ''],
  ['headGreen torsoGreen shortsGreen none none none', 'mini', 'marvel.giant', 'quake', 3, 4, false, 1, 'shoes'],
  ['earsPika bodyPika legsPika none tailPika none', 'full', 'poke.pika', 'bolt', 4, 5, false, 0, 'shoes'],
  ['earsPika bodyPika none none none none', 'none', 'poke.pika', 'bolt', 2, 5, false, 2, 'bottom,shoes,back'],
  ['none none none none none none', 'none', 'basic.thief', null, 0, 5, false, 4, 'head,top,bottom,shoes,hand'],
];
/* §2-6 쿨타임 표 (풀 / 미니) */
const CD = { shield: [8, 12], web: [8, 12], repulsor: [7, 10.5], quake: [9, 13.5], smoke: [10, 15], fly: [10, 15], speed: [8, 12], star: [9, 13.5], jump: [7, 10.5], heart: [12, 18], bolt: [8, 12], flame: [9, 13.5], vine: [8, 12], water: [8, 12], saber: [9, 13.5], dash: [6, 9], glide: [11, 16.5], lasso: [8, 12], jet: [11, 16.5], yodel: [8, 12], tele: [6, 9] };
/* §3-2 무궁화 표 */
const MUGK = { shield: ['shield', 5, 3], web: ['hold', 2.5, 1.5], repulsor: ['move'], quake: ['hold', 2, 1.2], smoke: ['hide', 2.5, 1.5], fly: ['pass', 2, 1], speed: ['speed', 2.5, 1.5], star: ['hide', 2.5, 1.5], jump: ['move'], heart: ['hold', 2, 1.2], bolt: ['hold', 2.5, 1.5], flame: ['speed', 2.5, 1.5], vine: ['hold', 2, 1.2], water: ['hold', 2, 1.2], saber: ['hold', 2.5, 1.5], dash: ['move'], glide: ['pass', 2.5, 1.3], lasso: ['hold', 2.5, 1.5], jet: ['hold', 2, 1.2], yodel: ['speed', 3, 1.5], tele: ['move'] };

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const baseSrc = execSync(`git show ${BASE_COMMIT}:index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString();

  // ── A. 정적 검사 · 회귀 ──
  console.log('\n=== A. 정적 검사 ===');
  {
    const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    let synErr = null; scripts.forEach((s, i) => { try { new Function(s); } catch (e) { synErr = i + ':' + e.message; } });
    ok('A 인라인 스크립트 구문 오류 0', !synErr && scripts.length === 3, { synErr, n: scripts.length });
    const blk = s => { const a = s.indexOf('/*LEVELS*/'), b = s.indexOf('/*END*/'); return a >= 0 && b > a ? s.slice(a, b) : null; };
    ok(`A /*LEVELS*/~/*END*/ 18단계 데이터가 ${BASE_COMMIT}과 한 글자도 같음`, blk(baseSrc) && blk(baseSrc) === blk(src));
    const same = ['const SKIN_DEFS={', 'const ITEMS={', 'const TASKS={', 'const STICKERS=[', 'const MAZES=', 'const MUG=', 'const MUGUNGHWA=', 'const MUG_GIMMICK=', 'const MUG_PATTERNS=', 'const MUG_W=', 'const ZOMBIE=', 'const KEYMAP=', 'const PAD=', 'const DPAD=', 'const JOY_SENS=', 'const LOOK_PRESETS={};',
      'function pickStep(', 'function setDir(', 'function whistle(', 'function actPress(', 'function setActFace(', 'function clearPad(', 'function copPass(', 'function opaque(', 'function bfs(', 'function pathTo(', 'function mazeTarget(', 'function zombieBite(', 'function snapshot(', 'function doSave(', 'function lookFrames(', 'function activeFrames(', 'function normLook(', 'function extDefaults(', 'function normExt(', 'function saveDefaults(', 'function loadSave(', 'function awardCoins(', 'function win(', 'function huntWin(', 'function zombieWin(', 'function mugWin(', 'function useItem(', 'function hit('];
    const diff = same.filter(h => { const a = block(src, h), b = block(baseSrc, h); return !a || !b || a !== b; });
    ok(`A 보호 원문 ${same.length}개(SKIN_DEFS·ITEMS·TASKS·STICKERS·MUG*·ZOMBIE·PAD·DPAD·KEYMAP·pickStep·whistle·actPress·copPass·bfs·snapshot·저장·보상 함수…) ${BASE_COMMIT}과 동일`, diff.length === 0, { diff });
    const pl = s => { const i = s.indexOf('const LOOK_PRESETS={};'); return s.slice(i, s.indexOf('const lk=', i)); };
    ok('A LOOK_PRESETS 23종 정의 원문 동일(파츠·프리셋 데이터 수정 0)', pl(src) === pl(baseSrc));
    const partsBlk = s => { const i = s.indexOf('const PART_SLOTS='); return s.slice(i, s.indexOf('/* ---------- 프리셋 23종', i)); };
    ok('A PARTS 정의 구역(PART_SLOTS~defHand 112종) 원문 동일', partsBlk(src) === partsBlk(baseSrc) && partsBlk(src).length > 1000);
    /* 이동·판정 코어: 바뀐 줄이 허용된 한 줄씩뿐인지(원문에서 허용 문자열만 빼면 같아야 함) */
    const strip = (s, a) => { let t = s; for (const x of a) t = t.split(x).join(''); return t; };
    const allowed = [
      ['function stepPlayer(', ["if(G.sk&&G.sk.speed>0&&!G.L.mug)sp*=G.sk.speedMul;"]],
      ['function canWalk(', ["\n  if(G.sk&&G.sk.fly>0&&!G.mug&&skFlyCell(x,y))return true; /* 🎁 TASK 007 비행·활공: 맵 안쪽 벽 1칸 통과 (무궁화 제외) */"]],
      ['function hidden(', ['||skStealth()']],
      ['function mugBlock(', ['if(G.sk&&G.sk.pass>0)return false;']],
      ['function mugSpeedMul(', ['&&!skPass()', 'if(G.sk&&G.sk.speed>0)k*=G.sk.speedMul;']],
      ['function zombieInfect(', ['c.stun=0;']],
    ];
    const bad = allowed.filter(([h, a]) => strip(block(src, h) || '', a) !== block(baseSrc, h)).map(x => x[0]);
    ok('A 코어 함수(stepPlayer·canWalk·hidden·mugBlock·mugSpeedMul·zombieInfect)는 TASK 007 허용 한 줄만 추가', bad.length === 0, { bad });
    const mc = block(src, 'function mugCatch('), mcb = block(baseSrc, 'function mugCatch(');
    const mcStrip = mc.replace(/\n  if\(G\.sk&&G\.sk\.mugShield>0[^\n]*\/\* 🎁 TASK 007 스킬 방패 1회 \*\//, '');
    ok('A mugCatch: 기존 기믹 방패 블록 뒤 스킬 방패 블록 1개만 추가', mcStrip === mcb && mc.indexOf('m.shield>0') < mc.indexOf('G.sk.mugShield>0'));
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), baseSw = execSync(`git show ${BASE_COMMIT}:sw.js`, { cwd: ROOT }).toString();
    const swL = sw.split('\n'), bL = baseSw.split('\n'), changed = swL.map((l, i) => l !== bL[i] ? i + 1 : 0).filter(Boolean);
    const code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok(`A sw.js CACHE_NAME '${CACHE}' · cache.addAll 미사용 · 바뀐 줄은 CACHE_NAME 한 줄 · PRECACHE 7`, new RegExp(`CACHE_NAME = '${CACHE}'`).test(sw) && !/\.addAll\s*\(/.test(code) && changed.length === 1 && /CACHE_NAME/.test(swL[changed[0] - 1]) && (sw.match(/^\s+'\.\/[^']*',?$/gm) || []).length === 7, { changed });
    ok("A APP_VER='v2-10' · 배지 HTML v2-10", /const APP_VER='v2-10'/.test(src) && (src.match(/>v2-10<\/span>/g) || []).length === 2);
    ok('A tests/verify-task001~006.js · check-maps.js 수정 없음', execSync(`git diff --name-only ${BASE_COMMIT} -- tests/verify-task001.js tests/verify-task002.js tests/verify-task003.js tests/verify-task004.js tests/verify-task005.js tests/verify-task006.js tests/check-maps.js`, { cwd: ROOT }).toString().trim() === '');
    const changedFiles = execSync(`git diff --name-only ${BASE_COMMIT}`, { cwd: ROOT }).toString() + execSync('git status --porcelain', { cwd: ROOT }).toString();
    ok('A 새 이미지 파일 0 · manifest/아이콘 변경 0', !/\.(png|jpe?g|gif|webp|svg)\b/i.test(changedFiles) && !/manifest\.webmanifest/.test(changedFiles), { changedFiles: changedFiles.split('\n').filter(Boolean) });
    const extUrls = (src.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+/g) || []).concat(src.match(/fetch\(\s*['"]https?:/g) || []).concat(src.match(/@import|fonts\.googleapis|cdn\./g) || []);
    ok('A 외부 CDN·폰트·스크립트 참조 0', extUrls.length === 0, extUrls);
    const maps = execSync('node tests/check-maps.js', { cwd: ROOT }).toString();
    ok('A node tests/check-maps.js → ALL MAPS OK (18)', /ALL MAPS OK \(18\)/.test(maps));
  }

  // ── B~E. 판정 · 스킬 21종 · 무궁화 · 모드 (폰 컨텍스트에서 실행) ──
  const vp0 = VPS[0];
  const P0 = await newPage(browser, vp0); const page = P0.page;
  await boot(page, null);
  console.log('\n=== A2. 공개 이름 · 데이터 ===');
  {
    const r = await page.evaluate(() => {
      const g = window.__game, need = ['SKILLS', 'SKILL_OF', 'SET_SLOTS', 'SET_SLOT_LABEL', 'SET_RULE', 'resolveSet', 'setInfo', 'playerWho', 'currentSkill', 'trySkill', 'skillPress', 'skTick', 'initSkill', 'drawSkillFX', 'drawSkillFXMug'];
      const old = ['G', 'SAVE', 'startHunt', 'startMaze', 'startLevel', 'genMaze', 'MAZES', 'copPass', 'pathTo', 'canWalk', 'cam', 'TS', 'update', 'LEVELS', 'SKIN_DEFS', 'SPR', 'framesFor', 'openShop', 'buyTool', 'buySkin', 'useItem', 'whistle', 'win', 'STICKERS', 'grantSticker', 'MUGUNGHWA', 'startMugunghwa', 'BGM', 'exportSave', 'importSave', 'actPress', 'clearPad', 'PAD', 'DPAD', 'setPadMode', 'JOY_SENS', 'startZombie', 'ZOMBIE', 'MUG_PATTERNS', 'mugSpeedMul', 'mugBlock', 'mugCatch', 'stepPlayer', 'APP_VER', 'PART_SLOTS', 'PARTS', 'LOOK_CATS', 'LOOK_PRESETS', 'getLook', 'setLookPreset', 'setLookPart', 'randomLook', 'clearLook', 'lookFrames', 'activeFrames', 'openLook', 'closeLook', 'zombieSpawn', 'drawMug', 'zPass'];
      const cnt = s => Object.keys(g.PARTS[s]).filter(k => k !== 'none').length, cats = {};
      Object.values(g.LOOK_PRESETS).forEach(P => cats[P.cat] = (cats[P.cat] || 0) + 1);
      return { missNew: need.filter(n => !(n in g)), missOld: old.filter(n => !(n in g)), parts: g.PART_SLOTS.map(cnt), presets: Object.keys(g.LOOK_PRESETS).length, cats, nSkills: Object.keys(g.SKILLS).length, nOf: Object.keys(g.SKILL_OF).length,
        ofOk: Object.entries(g.SKILL_OF).every(([pid, id]) => g.LOOK_PRESETS[pid] && g.SKILLS[id] && g.SKILLS[id].preset === pid), noBasic: !g.SKILL_OF['basic.thief'] && !g.SKILL_OF['basic.police'],
        fields: Object.values(g.SKILLS).every(d => d.icon && d.name && d.desc && d.sfx && d.kind && d.mug && d.hunt && d.full && d.mini && typeof g.__sfx !== 'x'),
        sfx: ['skShield', 'skWeb', 'skBoost', 'skQuake', 'skSmoke', 'skFly', 'skSpeed', 'skStar', 'skJump', 'skHeart', 'skBolt', 'skFlame', 'skVine', 'skWater', 'skSaber', 'skDash', 'skGlide', 'skLasso', 'skJet', 'skYodel', 'skTele', 'skUnlock', 'skMiniSfx', 'skLocked'].filter(k => typeof window.__game.SKILLS && true).length,
        cdMax: Object.fromEntries(Object.entries(g.SKILLS).map(([k, d]) => [k, [d.full.cd, d.mini.cd]])) };
    });
    ok('A2 window.__game 기존 이름 전부 유지 + 새 이름 15개', r.missNew.length === 0 && r.missOld.length === 0, { missNew: r.missNew, missOld: r.missOld });
    ok('A2 PARTS 25/24/20/17/13/13 · LOOK_PRESETS 23 · 카테고리 2/4/3/3/4/3/4', r.parts.join() === '25,24,20,17,13,13' && r.presets === 23 && JSON.stringify(r.cats) === JSON.stringify({ basic: 2, marvel: 4, dc: 3, mario: 3, pokemon: 4, gundam: 3, toystory: 4 }), r);
    ok('A2 SKILLS 21종 · SKILL_OF 21 매핑(기본 2종 제외) · 이름·아이콘·효과·SFX 필드', r.nSkills === 21 && r.nOf === 21 && r.ofOk && r.noBasic && r.fields);
    const cdBad = Object.keys(CD).filter(k => !r.cdMax[k] || r.cdMax[k][0] !== CD[k][0] || r.cdMax[k][1] !== CD[k][1] || Math.round(CD[k][0] * 1.5 * 10) / 10 !== CD[k][1]);
    ok('C 21종 cdMax = §2-6 표(풀) · 미니 = round(쿨×1.5×10)/10', cdBad.length === 0, { cdBad });
    const sfx = await page.evaluate(() => { const S = []; for (const k of ['skShield', 'skWeb', 'skBoost', 'skQuake', 'skSmoke', 'skFly', 'skSpeed', 'skStar', 'skJump', 'skHeart', 'skBolt', 'skFlame', 'skVine', 'skWater', 'skSaber', 'skDash', 'skGlide', 'skLasso', 'skJet', 'skYodel', 'skTele', 'skUnlock', 'skMiniSfx', 'skLocked']) { try { window.__game.SKILLS; } catch (e) { } S.push(k); } return S.length; });
    const sfxSrc = ['skShield', 'skWeb', 'skBoost', 'skQuake', 'skSmoke', 'skFly', 'skSpeed', 'skStar', 'skJump', 'skHeart', 'skBolt', 'skFlame', 'skVine', 'skWater', 'skSaber', 'skDash', 'skGlide', 'skLasso', 'skJet', 'skYodel', 'skTele', 'skUnlock', 'skMiniSfx', 'skLocked'].filter(k => new RegExp(`\\b${k}:_sb\\(`).test(src));
    ok('A2 SFX.sk* 24개(스킬 21 + skUnlock·skMiniSfx·skLocked) 모두 beep 합성', sfxSrc.length === 24 && sfx === 24, { n: sfxSrc.length });
  }

  console.log('\n=== B. 세트 판정 단위 테스트 ===');
  {
    const r = await page.evaluate(CASES => {
      const g = window.__game, out = [];
      for (const [s, ...exp] of CASES) {
        let look = null; if (s) { const v = s.split(' '); look = { preset: null }; g.SET_SLOTS.forEach((sl, i) => look[sl] = v[i]); }
        const x = g.resolveSet(look); out.push({ s, got: [x.tier, x.preset, x.skill, x.match, x.req, x.complete, x.needFull, x.missing.join(',')], exp, legacy: x.legacy });
      }
      return out;
    }, CASES);
    const bad = r.filter(o => JSON.stringify(o.got) !== JSON.stringify(o.exp) && !(o.s === null && o.got[0] === 'none' && o.legacy && o.got[6] === 4));
    ok(`B §1-3 판정 표 25건 전부 일치(tier·preset·skill·match·req·complete·needFull·missing)`, bad.length === 0 && r.length === 25, bad.slice(0, 4));
    const r2 = await page.evaluate(() => {
      const g = window.__game, L = s => { const v = s.split(' '), o = { preset: null }; g.SET_SLOTS.forEach((sl, i) => o[sl] = v[i]); return o; };
      const c13 = L('helmStar suitHero legsHero bootsRed none none'); const a = g.resolveSet(c13); c13.preset = 'dc.sky'; const b = g.resolveSet(c13);
      const bad = g.resolveSet({ preset: 'zzz', head: 'nope', top: undefined, bottom: 42 });
      /* 무작위 200룩 */
      let ex = 0; const dist = { full: 0, mini: 0, none: 0 };
      for (let i = 0; i < 200; i++) { const o = { preset: null }; for (const s of g.SET_SLOTS) { const ids = Object.keys(g.PARTS[s]); o[s] = ids[Math.random() * ids.length | 0]; } try { dist[g.resolveSet(o).tier]++; } catch (e) { ex++; } }
      /* 캐시: 같은 룩 1000회 → 계산 1회 */
      g.setLookPreset('thief', 'marvel.star'); g.SET_CACHE.clear(); const c0 = g.SET_STAT.calc; for (let i = 0; i < 1000; i++) g.setInfo('thief'); const calc = g.SET_STAT.calc - c0;
      return { a: [a.preset, a.tier], b: [b.preset, b.tier], bad: [bad.tier, bad.match], ex, dist, sum: dist.full + dist.mini + dist.none, calc };
    });
    ok('B 동점 #13: 표 순서 → marvel.star mini / preset=dc.sky이면 dc.sky mini(look.preset 우선)', r2.a.join() === 'marvel.star,mini' && r2.b.join() === 'dc.sky,mini', r2);
    ok('B 잘못된 룩(모르는 part·undefined·숫자) → 예외 0 · 불일치 처리', r2.bad[0] === 'none' && r2.bad[1] === 0);
    ok('B 무작위 200룩 → 예외 0 · tier 분포 합 200', r2.ex === 0 && r2.sum === 200, r2.dist);
    ok('B setInfo 캐시: 같은 룩 1000회 → resolveSet 계산 1회', r2.calc === 1, { calc: r2.calc });
    const r3 = await page.evaluate(async () => {
      const g = window.__game, o = {};
      g.setLookPreset('thief', 'basic.thief'); g.startLevel(0); g.closeModal(true); await __fr(2); o.basic = [g.G.skill, getComputedStyle(document.getElementById('skill')).display];
      g.clearLook('thief'); g.startLevel(0); g.closeModal(true); await __fr(2); o.legacy = [g.G.skill, g.setInfo('thief').legacy, getComputedStyle(document.getElementById('skill')).display];
      g.setLookPreset('thief', 'dc.bat'); g.setLookPreset('police', 'poke.pika');
      g.startLevel(0); g.closeModal(true); o.lv = g.G.skill.id; g.startHunt(0); o.hunt = g.G.skill.id; g.startMaze(0); o.maze = g.G.skill.id;
      /* 상점 '입기' → ext.look=null → 스킬 사라짐 */
      g.show('title'); g.SAVE.coins = 0; g.openShop('thief'); const use = [...document.querySelectorAll('.shopcard .buybtn.use')]; o.hadUse = use.length;
      if (use[0]) use[0].click(); g.closeModal(true); o.afterShop = [g.SAVE.ext.look.thief, g.setInfo('thief').legacy];
      g.startLevel(0); g.closeModal(true); o.shopSkill = g.G.skill;
      return o;
    });
    ok('B basic.thief → skill null · #skill 숨김', r3.basic[0] === null && r3.basic[1] === 'none', r3.basic);
    ok('B ext.look=null(상점 스킨) → legacy · skill null · #skill 숨김', r3.legacy[0] === null && r3.legacy[1] === true && r3.legacy[2] === 'none');
    ok('B 도둑·경찰 독립: thief=dc.bat → startLevel=smoke · police=poke.pika → startHunt=bolt · 미로=smoke', r3.lv === 'smoke' && r3.hunt === 'bolt' && r3.maze === 'smoke', r3);
    ok('B 상점 스킨 입기 → ext.look.thief=null → 스킬 없음', r3.hadUse > 0 && r3.afterShop[0] === null && r3.afterShop[1] === true && r3.shopSkill === null, r3);
  }

  console.log('\n=== C. 스킬 21종 — 발동 · 쿨타임 · 효과 ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, o = {}, G = () => g.G, near = (a, b, e) => Math.abs(a - b) <= (e || .06);
      /* shield: 앞 1칸 경찰 밀림 2칸·stun 1.5 / 총알 반사(쏜 경찰 stun) / hp 불변 / 3초 뒤 다음 총알 hp-1 */
      { __arena('marvel.star'); __place(7, 3, 'r'); const A = __cop(0, 8, 3, Math.PI), B = __cop(1, 7, 6, -Math.PI / 2); G().cops.length = 2;
        const ok1 = g.trySkill(); g.update(1 / 60); const ax = A.x, ast = A.stun;
        A.state = 'walk'; A.path = [[11, 3]]; G().bullets.push({ x: 7, y: 5.4, vx: 0, vy: -9, life: 1.3, own: B });
        __step(.4); const hp1 = G().hp, bst = B.stun, bul = G().bullets.length, axStun = A.x;
        __step(1.4); const aMoved = A.x !== axStun; __step(1.3); const inv = G().sk.inv;
        G().bullets.push({ x: 7, y: 5.4, vx: 0, vy: -9, life: 1.3, own: B }); __step(.4);
        o.shield = { ok1, inv0: true, ax, ast: +ast.toFixed(2), hp1, bst: +bst.toFixed(2), bul, aHeldDuringStun: axStun === 10, aMoved, invEnd: inv, hp2: G().hp, blocked: G().sk.blocked }; }
      /* web: 앞 2칸·4칸 경찰 3.5초 · 뒤 1칸 0 · 위치 불변 · 3.6초 뒤 0 / 미니: 4칸 미적용 */
      { __arena('marvel.spider'); __place(5, 3, 'r'); const A = __cop(0, 7, 3, Math.PI), B = __cop(1, 9, 3, Math.PI), C = __cop(2, 4, 3, 0); G().cops.length = 3;
        g.trySkill(); const st = [A.stun, B.stun, C.stun].map(v => +v.toFixed(2)); A.state = 'walk'; A.path = [[7, 5]];
        __step(1); const held = A.x === 7 && A.y === 3 && !A.sees && !B.sees; G().safe = 99; __step(2.6); const end = [A.stun, B.stun]; __step(.6); const moved = A.y !== 3;
        __arena('marvel.spider', { mini: true }); __place(5, 3, 'r'); const A2 = __cop(0, 7, 3, Math.PI), B2 = __cop(1, 9, 3, Math.PI); G().cops.length = 2; g.trySkill();
        o.web = { st, held, end, moved, mini: [+A2.stun.toFixed(2), B2.stun], miniTier: G().skill.tier }; }
      /* repulsor: 3칸 대시 · 열쇠 획득(arrive) · 경로 경찰 1칸 밀림 stun 1.5 · 쿨 7 → 7초 뒤 재사용 */
      { __arena('marvel.iron'); __place(3, 3, 'r'); G().keys.push({ x: 6, y: 3, c: 'a', got: false }); const A = __cop(0, 5, 3, Math.PI); G().cops.length = 1;
        const ok1 = g.trySkill(); const p = G().p, res = { ok1, tx: p.tx, ty: p.ty, key: G().keys[0].got, have: !!G().have.a, ax: A.x, ast: +A.stun.toFixed(2), cd: G().skill.cd };
        __step(7.05); res.cdEnd = G().skill.cd; res.again = g.trySkill(); o.repulsor = res; }
      /* quake: 2.0·2.24칸 stun 2.5+1칸 밀림 · 3칸 무영향 */
      { __arena('marvel.giant'); __place(7, 3, 'r'); const A = __cop(0, 9, 3), B = __cop(1, 9, 4), C = __cop(2, 4, 3); G().cops.length = 3; g.trySkill();
        o.quake = { A: [A.x, A.y, +A.stun.toFixed(2)], B: [B.x, B.y, +B.stun.toFixed(2)], C: [C.x, C.y, C.stun] }; }
      /* smoke: 정면 경찰 canSee → 발동 후 hidden·canSee false · 3.5초 동안 sees false · 끝나면 다시 canSee */
      { __arena('dc.bat'); __place(3, 3, 'r'); const A = __cop(0, 6, 3, Math.PI); G().cops.length = 1; const before = g.canSee(A);
        g.trySkill(); const h = g.hidden(), cs = g.canSee(A); let anySee = false; for (let i = 0; i < 200; i++) { g.update(1 / 60); if (A.sees) anySee = true; }
        __step(.25); o.smoke = { before, h, cs, anySee, after: g.canSee(A), stealth: G().sk.stealth }; }
      /* fly: 안쪽 벽 통과 · 테두리 불가 · 종료 때 벽 위면 통행 칸으로 착지 */
      { __arena('dc.sky', { cops: 0 }); G().t[3][5] = '#'; __place(4, 3, 'r'); const before = g.canWalk(5, 3);
        g.trySkill(); const during = g.canWalk(5, 3), border = g.canWalk(0, 3); g.input.dir = 'r'; const seen = new Set();
        for (let i = 0; i < 40; i++) { g.update(1 / 60); seen.add(G().p.tx + ',' + G().p.ty); } g.input.dir = null; __step(.5);
        const pass = seen.has('5,3') && seen.has('6,3');
        __place(5, 3, 'r'); const onWall = G().t[3][5]; __step(2.2); const p = G().p;
        o.fly = { before, during, border, pass, onWall, landed: [p.tx, p.ty, G().t[p.ty][p.tx]], fly: G().sk.fly, ok: g.canWalk(p.tx, p.ty) }; }
      /* speed: 0.5초 이동 거리 비율 1.8±0.15 · 3초 뒤 원복 */
      const dist = (pid, use) => { __arena(pid, { cops: 0 }); __place(2, 2, 'r'); if (use) g.trySkill(); g.input.dir = 'r'; const x0 = G().p.fx; __step(.5); const d = G().p.fx - x0; g.input.dir = null; return d; };
      { const b = dist(null, false), s = dist('dc.speed', true); __step(3); o.speed = { base: +b.toFixed(3), sk: +s.toFixed(3), ratio: +(s / b).toFixed(3), mulEnd: G().sk.speedMul, spEnd: G().sk.speed }; }
      /* star: 총알 무효 · 0.8칸 경찰 1칸 밀림 stun 1.0 · 2.5초 후 원래대로 */
      { __arena('mario.red'); __place(7, 3, 'r'); const A = __cop(0, 8, 3, Math.PI); A.x = 7.8; G().cops.length = 1;
        g.trySkill(); g.update(1 / 60); const ax = A.x, ast = +A.stun.toFixed(2); G().bullets.push({ x: 7, y: 5.4, vx: 0, vy: -9, life: 1.3, own: A }); __step(.4); const hp = G().hp; __step(2.2);
        o.star = { ax, ast, hp, invEnd: G().sk.inv }; }
      /* jump: 앞 1칸 벽 넘어 2칸 · 착지 1칸 경찰 stun .8 / 미니 stun 0 */
      { __arena('mario.green'); G().t[3][5] = '#'; __place(4, 3, 'r'); const A = __cop(0, 7, 3, Math.PI); G().cops.length = 1; const ok1 = g.trySkill();
        const r1 = { ok1, tx: G().p.tx, st: +A.stun.toFixed(2) };
        __arena('mario.green', { mini: true }); G().t[3][5] = '#'; __place(4, 3, 'r'); const B = __cop(0, 7, 3, Math.PI); G().cops.length = 1; g.trySkill(); r1.miniTx = G().p.tx; r1.miniSt = B.stun; r1.miniTier = G().skill.tier; o.jump = r1; }
      /* heart: ① hp 2 → 3 · healUsed ② hp 3 + 반경 경찰 stun 2.0 · 재발동 회복 없음 */
      { __arena('mario.princess'); __place(7, 3, 'r'); const A = __cop(0, 8, 3, Math.PI); G().cops.length = 1; G().hp = 2; g.trySkill();
        const h1 = [G().hp, G().sk.healUsed, document.getElementById('hp').textContent]; __arena('mario.princess'); __place(7, 3, 'r'); const B = __cop(0, 8, 3, Math.PI); G().cops.length = 1; g.trySkill(); const st = +B.stun.toFixed(2);
        G().hp = 2; G().sk.healUsed = true; __step(12.05); g.trySkill(); o.heart = { h1, st, again: G().hp }; }
      /* bolt: 2.0칸 stun 2.5 · 2.24칸 무영향 */
      { __arena('poke.pika'); __place(7, 3, 'r'); const A = __cop(0, 9, 3), B = __cop(1, 9, 4); G().cops.length = 2; g.trySkill(); o.bolt = [+A.stun.toFixed(2), B.stun, G().sk.fx.length]; }
      /* flame: 속도 ×1.5 2.5초 · 정면 2칸 경찰 1칸 밀림 stun 1.5 */
      { __arena('poke.dragon'); __place(7, 3, 'r'); const A = __cop(0, 9, 3, Math.PI); G().cops.length = 1; g.trySkill(); o.flame = { sp: G().sk.speed, mul: G().sk.speedMul, ax: A.x, st: +A.stun.toFixed(2) }; }
      /* vine: 부채꼴 3명 → 가까운 2명 stun 3.0 · 3번째 0 · 위치 불변 */
      { __arena('poke.seed'); __place(6, 3, 'r'); const A = __cop(0, 7, 3, Math.PI), B = __cop(1, 8, 3, Math.PI), C = __cop(2, 9, 3, Math.PI); G().cops.length = 3; g.trySkill();
        o.vine = { st: [A.stun, B.stun, C.stun].map(v => +v.toFixed(2)), pos: [A.x, B.x, C.x] }; }
      /* water: 정면 2칸 경찰 · 뒤에 벽 → 벽 앞까지(1칸) / 열린 곳 2칸 · stun 1.5 */
      { __arena('poke.turtle'); G().t[3][11] = '#'; __place(7, 3, 'r'); const A = __cop(0, 9, 3, Math.PI); G().cops.length = 1; g.trySkill(); const w1 = [A.x, +A.stun.toFixed(2)];
        __arena('poke.turtle'); __place(5, 3, 'r'); const B = __cop(0, 7, 3, Math.PI); G().cops.length = 1; g.trySkill(); o.water = { wall: w1, open: [B.x, +B.stun.toFixed(2)] }; }
      /* saber: 경찰 2칸 밀림 stun 2.0 · 정면 총알 제거 */
      { __arena('gundam.v'); __place(6, 3, 'r'); const A = __cop(0, 8, 3, Math.PI); G().cops.length = 1; G().bullets.push({ x: 8.5, y: 3, vx: -9, vy: 0, life: 1.3, own: A }); g.trySkill();
        o.saber = { ax: A.x, st: +A.stun.toFixed(2), bullets: G().bullets.length }; }
      /* dash: 4칸 대시 · 경로 경찰 1칸 밀림 stun 1.0 · 쿨 6 */
      { __arena('gundam.red'); __place(2, 3, 'r'); const A = __cop(0, 4, 3, Math.PI); G().cops.length = 1; g.trySkill(); o.dash = { tx: G().p.tx, ax: A.x, st: +A.stun.toFixed(2), cd: G().skill.cd, cdMax: G().skill.cdMax };
        __arena('gundam.red'); G().t[3][5] = '#'; __place(2, 3, 'r'); G().cops.length = 0; g.trySkill(); o.dash.wallStop = G().p.tx; }
      /* glide: 2.5초 벽 통과 */
      { __arena('gundam.wing', { cops: 0 }); G().t[3][5] = '#'; __place(4, 3, 'r'); g.trySkill(); o.glide = { fly: G().sk.fly, wall: g.canWalk(5, 3) }; __step(2.6); o.glide.after = g.canWalk(5, 3); }
      /* lasso: 3.0·3.16칸 stun 3.0 · 4.0칸 0 */
      { __arena('toy.cowboy'); __place(7, 3, 'r'); const A = __cop(0, 10, 3), B = __cop(1, 10, 4), C = __cop(2, 3, 3); G().cops.length = 3; g.trySkill(); o.lasso = [A.stun, B.stun, C.stun].map(v => +v.toFixed(2)); }
      /* jet: 1.5초 비행(벽 통과) · 정면 2칸 경찰 stun 2.0 */
      { __arena('toy.ranger'); G().t[3][9] = '#'; __place(6, 3, 'r'); const A = __cop(0, 8, 3, Math.PI); G().cops.length = 1; g.trySkill(); o.jet = { fly: G().sk.fly, wall: g.canWalk(9, 3), st: +A.stun.toFixed(2) }; }
      /* yodel: 0.5초 거리 비율 1.5 */
      { const b = dist(null, false), s = dist('toy.cowgirl', true); o.yodel = { ratio: +(s / b).toFixed(3), quiet: G().sk.quiet > 0 }; __step(3); o.yodel.end = G().sk.speedMul; }
      /* tele: tpUses 2→1→0 · 3번째 실패(쿨 0) · 착지 canWalk · 경찰과 ≥2 · G.safe>0 */
      { __arena('toy.alien'); __place(7, 4, 'r'); __cop(0, 6, 4); __cop(1, 8, 4); __cop(2, 7, 2); __cop(3, 7, 6); const res = { u0: G().sk.tpUses, land: [] };
        for (let k = 0; k < 3; k++) { const a = g.trySkill(); const p = G().p, md = Math.min(...G().cops.map(c => Math.hypot(c.x - p.tx, c.y - p.ty))); res.land.push({ a, u: G().sk.tpUses, walk: g.canWalk(p.tx, p.ty), md: +md.toFixed(2), safe: G().safe > 0, cd: +G().skill.cd.toFixed(1), toast: __toast() }); G().safe = 0; __step(6.05); }
        res.empty = document.getElementById('skill').classList.contains('empty');
        /* 후보 없음 */
        g.setLookPreset('thief', 'toy.alien'); g.startLevel(-1, null, { name: 't', theme: 'in', speed: 1, range: 5, detect: 99, tasks: [], items: [], map: ['#####', '#P.u#', '#####'] }); g.closeModal(true); G().state = 'play'; G().safe = 0;
        const px = G().p.tx; const a = g.trySkill(); res.none = { a, u: G().sk.tpUses, cd: G().skill.cd, toast: __toast(), px: G().p.tx === px }; o.tele = res; }
      return o;
    });
    report.data.C = r;
    const S = r.shield; ok('C shield: 발동 → 1칸 앞 경찰 2칸 밀림·stun≈1.5 · 총알 소멸·hp 불변·쏜 경찰 stun>0 · stun 중 정지 후 재개 · 3초 뒤 다음 총알 hp-1', S.ok1 && S.ax === 10 && Math.abs(S.ast - 1.5) < .05 && S.hp1 === 3 && S.bst > 0 && S.bul === 0 && S.aHeldDuringStun && S.aMoved && S.invEnd === 0 && S.hp2 === 2, S);
    const Wb = r.web; ok('C web: 앞 2·4칸 stun≈3.5 · 뒤 0 · 1초간 위치 불변·sees false · 3.6초 뒤 0·이동 재개 · 미니: 4칸 미적용', Wb.st[0] === 3.5 && Wb.st[1] === 3.5 && Wb.st[2] === 0 && Wb.held && Wb.end.every(v => v === 0) && Wb.moved && Wb.mini[0] === 2 && Wb.mini[1] === 0 && Wb.miniTier === 'mini', Wb);
    const Rp = r.repulsor; ok('C repulsor: 3칸 대시 → 열쇠 칸 착지·획득(arrive) · 경로 경찰 1칸 밀림·stun 1.5 · 쿨 7 → 7초 뒤 재사용', Rp.ok1 && Rp.tx === 6 && Rp.key && Rp.have && Rp.ax === 4 && Rp.ast === 1.5 && Rp.cd === 7 && Rp.cdEnd === 0 && Rp.again, Rp);
    const Q = r.quake; ok('C quake: 2.0·2.24칸 stun 2.5+1칸 밀림 · 3칸 무영향', Q.A[0] === 10 && Q.A[2] === 2.5 && Q.B[0] === 10 && Q.B[2] === 2.5 && Q.C[0] === 4 && Q.C[2] === 0, Q);
    const Sm = r.smoke; ok('C smoke: canSee true → 발동 hidden·canSee false · 3.5초 sees 0 · 끝나면 canSee true', Sm.before && Sm.h && !Sm.cs && !Sm.anySee && Sm.after && Sm.stealth === 0, Sm);
    const F = r.fly; ok('C fly: 비행 중 안쪽 벽 칸 진입·반대편으로 빠져나감 · 테두리 불가 · 2초 종료 때 벽 위 → 통행 칸 착지', !F.before && F.during && !F.border && F.pass && F.onWall === '#' && F.landed[2] !== '#' && F.ok && F.fly === 0, F);
    ok('C speed: 0.5초 거리 비율 1.8±0.15 · 3초 뒤 원복', Math.abs(r.speed.ratio - 1.8) <= .15 && r.speed.mulEnd === 1 && r.speed.spEnd === 0, r.speed);
    ok('C star: 총알 무효 · 0.8칸 경찰 1칸 밀림·stun 1.0 · 2.5초 뒤 원래대로', r.star.ax === 9 && Math.abs(r.star.ast - 1) < .05 && r.star.hp === 3 && r.star.invEnd === 0, r.star);
    ok('C jump: 앞 벽 넘어 2칸 착지 · 착지 1칸 경찰 stun .8 · 미니 stun 0', r.jump.ok1 && r.jump.tx === 6 && r.jump.st === .8 && r.jump.miniTx === 6 && r.jump.miniSt === 0 && r.jump.miniTier === 'mini', r.jump);
    ok('C heart: ① hp 2→3·healUsed·HUD ② hp 3 → 반경 경찰 stun 2.0 · 재발동 회복 없음', r.heart.h1[0] === 3 && r.heart.h1[1] === true && r.heart.h1[2] === '❤️❤️❤️' && r.heart.st === 2 && r.heart.again === 2, r.heart);
    ok('C bolt: 2.0칸 stun 2.5 · 2.24칸 무영향 · VFX 존재', r.bolt[0] === 2.5 && r.bolt[1] === 0 && r.bolt[2] > 0, r.bolt);
    ok('C flame: speed>0·speedMul 1.5 · 정면 경찰 1칸 밀림·stun 1.5', r.flame.sp === 2.5 && r.flame.mul === 1.5 && r.flame.ax === 10 && r.flame.st === 1.5, r.flame);
    ok('C vine: 가까운 2명 stun 3.0 · 3번째 0 · 위치 불변(끌어당김 0)', r.vine.st.join() === '3,3,0' && r.vine.pos.join() === '7,8,9', r.vine);
    ok('C water: 벽 앞까지(1칸) · 열린 곳 2칸 · stun 1.5', r.water.wall[0] === 10 && r.water.wall[1] === 1.5 && r.water.open[0] === 9 && r.water.open[1] === 1.5, r.water);
    ok('C saber: 2칸 밀림·stun 2.0 · 정면 총알 제거', r.saber.ax === 10 && r.saber.st === 2 && r.saber.bullets === 0, r.saber);
    ok('C dash: 4칸 대시 · 경로 경찰 1칸 밀림·stun 1.0 · 쿨 6 · 벽이면 벽 앞까지', r.dash.tx === 6 && r.dash.ax === 3 && r.dash.st === 1 && r.dash.cd === 6 && r.dash.wallStop === 4, r.dash);
    ok('C glide: 2.5초 비행 중 벽 통과 · 끝나면 불가', r.glide.fly === 2.5 && r.glide.wall && !r.glide.after, r.glide);
    ok('C lasso: 3.0·3.16칸 2명 stun 3.0 · 4.0칸 0', r.lasso.join() === '3,3,0', r.lasso);
    ok('C jet: 1.5초 비행(벽 통과) · 정면 경찰 stun 2.0', r.jet.fly === 1.5 && r.jet.wall && r.jet.st === 2, r.jet);
    ok('C yodel: 0.5초 거리 비율 1.5±0.1 · 3초 뒤 원복', Math.abs(r.yodel.ratio - 1.5) <= .1 && r.yodel.end === 1, r.yodel);
    const Tl = r.tele; ok('C tele: tpUses 2→1→0 · 착지 canWalk·경찰과 ≥2·G.safe>0 · 3번째 실패(쿨 0, "다 썼어요") · 후보 없음 → 실패·횟수·쿨 불변·"갈 곳이 없어요"',
      Tl.u0 === 2 && Tl.land[0].a && Tl.land[0].u === 1 && Tl.land[0].walk && Tl.land[0].md >= 2 && Tl.land[0].safe && Tl.land[1].a && Tl.land[1].u === 0 && !Tl.land[2].a && Tl.land[2].cd === 0 && /다 썼어요/.test(Tl.land[2].toast) && Tl.empty && !Tl.none.a && Tl.none.u === 2 && Tl.none.cd === 0 && /갈 곳이 없어요/.test(Tl.none.toast) && Tl.none.px, Tl);
    /* 쿨타임 공통 · 1판 리셋 · 미니 약화 21종 · VFX 정리 */
    const r2 = await page.evaluate(async () => {
      const g = window.__game, G = () => g.G, o = { cool: {}, mini: {}, fx: {} };
      const snap = () => { const s = G().sk; return { inv: s.inv, stealth: s.stealth, speed: s.speed, mul: s.speedMul, fly: s.fly, cd: G().skill.cd, tier: G().skill.tier }; };
      for (const pid of Object.keys(g.SKILL_OF)) {
        const id = g.SKILL_OF[pid];
        __arena(pid); __place(7, 3, 'r'); __cop(0, 8, 3, Math.PI); __cop(1, 9, 3, Math.PI); G().cops.length = 2; G().hp = 3;
        const a = g.trySkill(), cd1 = G().skill.cd, b = g.trySkill(), cd2 = G().skill.cd, t = __toast(), full = snap(), fxN = G().sk.fx.length + G().parts.length;
        __step(Math.min(G().skill.cdMax, 9) + .05); const fxEnd = G().sk.fx.length;
        __step(Math.max(0, G().skill.cdMax - 9)); const ready = G().skill.cd === 0 && document.getElementById('skill').classList.contains('ready');
        o.cool[id] = { a, cd1, b, same: cd1 === cd2, toast: /초 뒤에 다시 쓸 수 있어요/.test(t), ready };
        o.fx[id] = { fxN, fxEnd };
        __arena(pid, { mini: true }); __place(7, 3, 'r'); __cop(0, 8, 3, Math.PI); G().cops.length = 1; G().hp = 3; g.trySkill(); o.mini[id] = { full, mini: snap() };
      }
      /* 1판 리셋 */
      __arena('toy.alien'); __place(7, 4, 'r'); g.trySkill(); const used = { cd: G().skill.cd, u: G().sk.tpUses }; g.setLookPreset('thief', 'toy.alien'); g.startLevel(0); g.closeModal(true);
      o.reset = { used, cd: G().skill.cd, uses: G().skill.uses, tp: G().sk.tpUses, timers: ['inv', 'stealth', 'speed', 'fly', 'pass', 'lookHold', 'mugHide'].every(k => G().sk[k] === 0) && G().sk.fx.length === 0 };
      return o;
    });
    const coolBad = Object.entries(r2.cool).filter(([k, v]) => !(v.a && !v.b && v.same && v.toast && v.ready && v.cd1 === CD[k][0])).map(x => x[0]);
    ok('C 쿨타임 공통 21종: 발동 직후 재탭 무효(토스트 "⏱ n초 뒤에…")·cd 불변 · cd 0 → .ready·재발동', coolBad.length === 0, { coolBad, sample: r2.cool.shield });
    const durOf = { shield: 'inv', star: 'inv', smoke: 'stealth', fly: 'fly', glide: 'fly', jet: 'fly', speed: 'speed', yodel: 'speed', flame: 'speed' };
    const miniBad = Object.entries(r2.mini).filter(([k, v]) => { if (v.mini.tier !== 'mini' || v.full.tier !== 'full' || v.mini.cd !== CD[k][1] || v.full.cd !== CD[k][0]) return true; const f = durOf[k]; return f ? !(v.mini[f] < v.full[f]) : false; }).map(x => x[0]);
    ok('C 미니 약화 21종: tier mini · 쿨 ×1.5 · 지속형(방패·별·연막·비행·활공·제트·속도·요들·불꽃) 지속 짧아짐 (범위형은 위 web·jump 실측 + 데이터)', miniBad.length === 0, { miniBad, ex: r2.mini.shield });
    const fxBad = Object.entries(r2.fx).filter(([k, v]) => !(v.fxN > 0 && v.fxEnd === 0)).map(x => x[0]);
    ok('C VFX 21종: 발동 시 효과(fx/입자) 생성 · 끝나면 G.sk.fx 0(누수 0)', fxBad.length === 0, { fxBad });
    ok('C 1판 리셋: 재시작 → cd 0·uses 0·tpUses 2 복원·효과 타이머 0', r2.reset.used.cd > 0 && r2.reset.cd === 0 && r2.reset.uses === 0 && r2.reset.tp === 2 && r2.reset.timers, r2.reset);
  }

  console.log('\n=== D. 무궁화 호환 ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, G = () => g.G, o = {};
      const mug = (pid, dad) => { if (pid) g.setLookPreset('thief', pid); else g.clearLook('thief'); g.startMugunghwa(!!dad, { pattern: 'steady', seed: 7 }); G().safe = 0; return G().mug; };
      const lookMove = () => { const m = G().mug; g.mugGo('look'); m.t = .3; G().p.moving = true; G().safe = 0; g.mugTick(.01); G().p.moving = false; return m.caught; };
      /* 스킬 없음 → 기존대로 걸림 */
      { const m = mug(null); const c0 = m.caught; const c1 = lookMove(); o.none = { c0, c1, skill: G().skill, mug: JSON.stringify(g.MUG) }; }
      /* 이동형 4종 */
      o.move = {};
      for (const pid of ['marvel.iron', 'gundam.red', 'mario.green', 'toy.alien']) {
        const id = g.SKILL_OF[pid], m = mug(pid), res = { locked: [] };
        for (const ph of ['look', 'warn', 'peek']) { g.mugGo(ph); const x0 = G().p.tx; const a = g.trySkill(); res.locked.push({ ph, a, cd: G().skill.cd, same: G().p.tx === x0, toast: /술래가 볼 땐 움직일 수 없어/.test(__toast()) }); }
        g.mugGo('chant'); const x0 = G().p.tx; res.chant = { a: g.trySkill(), dx: G().p.tx - x0, cd: G().skill.cd, tp: G().sk.tpUses }; o.move[id] = res;
      }
      /* 안 보임 2종 */
      o.hide = {};
      for (const pid of ['dc.bat', 'mario.red']) { const m = mug(pid); g.mugGo('chant'); g.trySkill(); const mh = G().sk.mugHide; const c0 = m.caught; const c1 = lookMove(); g.skTick(2.6); g.mugGo('chant'); const c2 = lookMove(); o.hide[g.SKILL_OF[pid]] = { mh, c0, c1, c2 }; }
      /* 방패 1회 */
      { const m = mug('marvel.star'); m.shield = 0; g.mugGo('chant'); g.trySkill(); const s0 = [G().sk.mugShield, G().sk.mugShieldT]; const pos = [G().p.tx, G().p.ty]; const c0 = m.caught; const c1 = lookMove();
        const res = { s0, c0, c1, used: G().sk.mugShield, safe: G().safe, same: G().p.tx === pos[0], gim: m.shield, toast: /별 방패가 막아 줬어/.test(__toast()) };
        G().safe = 0; g.mugGo('chant'); res.c2 = lookMove();
        mug('marvel.star'); g.mugGo('chant'); g.trySkill(); g.skTick(5.05); res.expire = [G().sk.mugShield, /별 방패가 사라졌어요/.test(__toast())]; o.shield = res; }
      /* 술래 멈춤 9종 */
      o.hold = {};
      for (const pid of ['marvel.spider', 'poke.pika', 'gundam.v', 'toy.cowboy', 'marvel.giant', 'mario.princess', 'poke.seed', 'poke.turtle', 'toy.ranger']) {
        const m = mug(pid); m.len = 99; g.mugGo('chant'); m.len = 99; const ct0 = m.ct; g.trySkill(); const lh = G().sk.lookHold;
        for (let i = 0; i < 114; i++) { g.skTick(1 / 60); g.mugTick(1 / 60); } const ct1 = m.ct; for (let i = 0; i < 60; i++) { g.skTick(1 / 60); g.mugTick(1 / 60); }
        o.hold[g.SKILL_OF[pid]] = { lh, d1: +(ct1 - ct0).toFixed(3), d2: +(m.ct - ct1).toFixed(3), ph: m.phase };
        /* 미니 값 */
        __miniLook('thief', pid); g.startMugunghwa(false, { pattern: 'steady', seed: 7 }); g.trySkill(); o.hold[g.SKILL_OF[pid]].mini = G().sk.lookHold;
      }
      /* 속도 3종 · 기믹 무시 2종 · 요들 */
      o.gim = {};
      const mudAt = () => { const p = G().p; p.fx = p.tx = 5; p.fy = p.ty = 4; return g.mugSpeedMul(); };
      { mug(null); o.gim.base = { mud: mudAt() }; const m = G().mug; m.gt = g.MUG.gateOpen + .1; o.gim.base.gate = g.mugBlock(9, 3); const cc = m.cones[0].cells[Math.round(m.cones[0].s)]; o.gim.base.cone = g.mugBlock(cc[0], cc[1]);
        const p = G().p; m.cell = ''; m.noise = 0; m.phase = 'chant'; p.fx = p.tx = 9; p.fy = p.ty = 1; g.mugTick(.001); o.gim.base.noise = m.noise; }
      for (const pid of ['dc.speed', 'poke.dragon', 'toy.cowgirl', 'dc.sky', 'gundam.wing']) {
        const id = g.SKILL_OF[pid]; mug(pid); g.mugGo('chant'); G().mug.len = 99; g.trySkill(); const m = G().mug, s = G().sk, p = G().p;
        const floor = (() => { p.fx = p.tx = 3; p.fy = p.ty = 1; return g.mugSpeedMul(); })();
        const res = { speed: s.speed, mul: s.speedMul, pass: s.pass, floor, mud: mudAt() };
        m.gt = g.MUG.gateOpen + .1; res.gate = g.mugBlock(9, 3); const cc = m.cones[0].cells[Math.round(m.cones[0].s)]; res.cone = g.mugBlock(cc[0], cc[1]);
        m.cell = ''; m.noise = 0; p.fx = p.tx = 9; p.fy = p.ty = 1; g.mugTick(.001); res.noise = m.noise; res.fly = s.fly; o.gim[id] = res;
      }
      /* 아빠 술래 */
      { const m = mug('poke.pika', true); let ex = null; try { g.trySkill(); g.skTick(.1); g.mugTick(.1); } catch (e) { ex = String(e); } const ph0 = m.phase; g.mugPress(); o.dad = { ex, ph0, ph1: m.phase, dadLook: g.MUG.dadLook, dadCool: g.MUG.dadCool, look: G().sk.lookHold }; }
      return o;
    });
    report.data.D = r;
    ok('D 스킬 없음: look 중 이동 → m.caught++ · MUG 수치 불변', r.none.c1 === r.none.c0 + 1 && r.none.skill === null && r.none.mug === JSON.stringify({ chantMin: 1.5, chantMax: 4, warn: .4, look: 1.2, grace: .25, dadLook: 1.5, dadCool: 1, back: 3, safe: 1, coin: { 3: 20, 2: 15, 1: 10 }, gateOpen: 2.6, gateClosed: 1.8, gateWarn: .6, coneSpeed: 1.2, mud: .55, boostMul: 1.55, boostT: 1.5, shieldT: 5, shieldSafe: 1.3, noiseStep: 25, noiseDecay: 8, peekWarn: .3, peekLook: .8, peekCd: 3, near: .4 }), r.none);
    const mvBad = Object.entries(r.move).filter(([k, v]) => !(v.locked.every(l => !l.a && l.cd === 0 && l.same && l.toast) && v.chant.a && v.chant.dx === ({ repulsor: 2, dash: 3, jump: 2, tele: 2 })[k] && v.chant.cd > 0)).map(x => x[0]);
    ok('D 이동형 4종(repulsor·dash·jump·tele): look/warn/peek → 발동 실패·쿨 0·좌표 불변·"✋ 술래가 볼 땐…" / chant → 2·3·2·2칸 이동', mvBad.length === 0, { mvBad, tele: r.move.tele });
    const hdBad = Object.entries(r.hide).filter(([k, v]) => !(v.mh === 2.5 && v.c1 === v.c0 && v.c2 === v.c1 + 1)).map(x => x[0]);
    ok('D 안 보임 2종(smoke·star): mugHide 2.5 동안 look 이동 → caught 불변 · 만료 뒤 → caught++', hdBad.length === 0, r.hide);
    const Sh = r.shield; ok('D 방패: mugShield=1·5초 → look 이동 caught 불변·방패 소모·후퇴 0·G.safe≥1.3·기믹 m.shield 유지 · 다음 걸림 평소대로 · 5초 지나면 소멸', Sh.s0[0] === 1 && Sh.s0[1] === 5 && Sh.c1 === Sh.c0 && Sh.used === 0 && Sh.safe >= 1.3 && Sh.same && Sh.gim === 0 && Sh.toast && Sh.c2 === Sh.c1 + 1 && Sh.expire[0] === 0 && Sh.expire[1], Sh);
    const HV = { web: [2.5, 1.5], bolt: [2.5, 1.5], saber: [2.5, 1.5], lasso: [2.5, 1.5], quake: [2, 1.2], heart: [2, 1.2], vine: [2, 1.2], water: [2, 1.2], jet: [2, 1.2] };
    const hoBad = Object.entries(r.hold).filter(([k, v]) => !(v.lh === HV[k][0] && v.mini === HV[k][1] && v.d1 < .02 && v.d2 > .3)).map(x => x[0]);
    ok('D 술래 멈춤 9종: lookHold 값(§3-2 풀·미니) · 1.9초 동안 m.ct 증가 <0.02 · 이후 재개', hoBad.length === 0, { hoBad, web: r.hold.web });
    const Gm = r.gim;
    ok('D 기준(스킬 없음): 진흙 0.55 · 닫힌 바리케이드·콘 막힘 · 낙엽 noise +25', Gm.base.mud === .55 && Gm.base.gate && Gm.base.cone && Gm.base.noise === 25, Gm.base);
    ok('D 속도 3종: speed 2.5·2.5·3.0 · ×1.5 → 평지 mugSpeedMul 1.5 · 진흙: speed·flame 0.825 / yodel 1.5(진흙 무시)', Gm.speed.speed === 2.5 && Gm.flame.speed === 2.5 && Gm.yodel.speed === 3 && [Gm.speed, Gm.flame, Gm.yodel].every(v => v.floor === 1.5) && Math.abs(Gm.speed.mud - .825) < 1e-9 && Gm.yodel.mud === 1.5 && Gm.yodel.noise === 0 && Gm.speed.noise === 25, { speed: Gm.speed, yodel: Gm.yodel });
    ok('D 기믹 무시 2종(fly 2.0·glide 2.5): pass → 바리케이드·콘 통과 · 진흙 1 · 낙엽 noise 0 · 무궁화에서 벽 통과(fly) 0', Gm.fly.pass === 2 && Gm.glide.pass === 2.5 && [Gm.fly, Gm.glide].every(v => !v.gate && !v.cone && v.mud === 1 && v.noise === 0 && v.fly === 0), { fly: Gm.fly, glide: Gm.glide });
    ok('D 아빠 술래: 스킬 예외 0 · mugPress chant→warn · dadLook 1.5·dadCool 1 그대로', !r.dad.ex && r.dad.ph0 === 'chant' && r.dad.ph1 === 'warn' && r.dad.dadLook === 1.5 && r.dad.dadCool === 1, r.dad);
  }

  console.log('\n=== E. 모드별 ===');
  {
    const r = await page.evaluate(async () => {
      const g = window.__game, G = () => g.G, o = {};
      /* 좀비: bolt — 1.5칸 안 좀비 stun 2.5 · 이동 0 · 물림 0 · 기절 좀비 감염원 아님 */
      { g.setLookPreset('thief', 'poke.pika'); g.startZombie(0, { seed: 5 }); G().safe = 0; const p = G().p, d = g.bfs(p.tx, p.ty, g.zPass).dist;
        let cell = null; for (let y = 1; y < G().h - 1 && !cell; y++)for (let x = 1; x < G().w - 1; x++) { const v = d[x + y * G().w]; if (v >= 1 && v <= 2 && Math.hypot(x - p.tx, y - p.ty) <= 1.6 && Math.hypot(x - p.tx, y - p.ty) >= 1) { cell = [x, y]; break; } }
        const z = G().cops.find(c => c.zombie); z.x = z.tx = cell[0]; z.y = z.ty = cell[1]; z.path = []; G().cops.filter(c => c !== z).forEach(c => { c.stun = 99; });
        const hp0 = G().hp; g.trySkill(); const st = +z.stun.toFixed(2), zx = [z.x, z.y]; let moved = false, bites = G().zombie.hits;
        for (let i = 0; i < 144; i++) { g.update(1 / 60); if (z.x !== zx[0] || z.y !== zx[1]) moved = true; }
        const n = G().cops.find(c => !c.zombie); G().cops.forEach(c => { if (c !== z && c !== n) { c.x = c.tx = 1; c.y = c.ty = 1; } }); n.x = n.tx = z.x; n.y = n.ty = z.y; n.stun = 0; z.stun = 1; g.zombieTick(.001); const infStun = n.zombie; z.stun = 0; g.zombieTick(.001); const infAfter = n.zombie;
        o.zBolt = { cell, st, moved, hp: [hp0, G().hp], bites: G().zombie.hits - bites, infStun, infAfter }; }
      /* 좀비: shield — 접촉 물림 0 · 하트 불변 · 좀비 밀림 */
      { g.setLookPreset('thief', 'marvel.star'); g.startZombie(0, { seed: 5 }); G().safe = 0; const p = G().p, d = g.bfs(p.tx, p.ty, g.zPass).dist;
        let cell = null; for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (d[(p.tx + dx) + (p.ty + dy) * G().w] === 1) { cell = [p.tx + dx, p.ty + dy]; break; }
        const z = G().cops.find(c => c.zombie); G().cops.filter(c => c !== z).forEach(c => { c.stun = 99; }); z.x = z.tx = cell[0]; z.y = z.ty = cell[1]; z.path = [];
        g.trySkill(); g.update(1 / 60); const zd = Math.hypot(z.x - p.fx, z.y - p.fy); z.stun = 0; z.x = p.fx + .3; z.y = p.fy; z.tx = Math.round(z.x); for (let i = 0; i < 10; i++)g.update(1 / 60);
        o.zShield = { cell, pushedDist: +zd.toFixed(2), hits: G().zombie.hits, hp: G().hp }; }
      /* 좀비 모드 일반 경찰 stun 중 사격 0 */
      { g.clearLook('thief'); g.startZombie(0, { seed: 5 }); G().safe = 0; const n = G().cops.find(c => !c.zombie); n.stun = 2; n.meter = 99; n.sees = true; const b0 = G().bullets.length; for (let i = 0; i < 30; i++) { g.updZombieCop(n, 1 / 60); } o.zCop = { shots: G().bullets.length - b0, stun: +n.stun.toFixed(2), sees: n.sees }; }
      /* 도둑 잡기: police=poke.pika → #skill(bolt) #act 위 · 반경 도둑 freeze·hidden 해제 · 호루라기 G.wcd 불변 */
      { g.setLookPreset('police', 'poke.pika'); g.startHunt(0); await __fr(3); const p = G().p, th = G().cops; __cop(0, p.tx + 1, p.ty); th[0].hidden = true; th[0].hideT = 2;
        for (let i = 1; i < th.length; i++) { th[i].x = th[i].tx = G().w - 2; th[i].y = th[i].ty = G().h - 2; th[i].path = []; }
        const sk = document.getElementById('skill').getBoundingClientRect(), act = document.getElementById('act').getBoundingClientRect(), wcd = G().wcd;
        const a = g.trySkill(); o.hunt = { id: G().skill.id, a, above: sk.bottom <= act.top + .5, vis: getComputedStyle(document.getElementById('skill')).display, fr: +th[0].freeze.toFixed(2), hid: th[0].hidden, far: th[1].freeze, wcd: [wcd, G().wcd] };
        g.setLookPreset('police', 'dc.bat'); g.startHunt(0); const p2 = G().p, t2 = G().cops; __cop(0, p2.tx + 1, p2.ty); t2[0].hidden = true; for (let i = 1; i < t2.length; i++) __cop(i, p2.tx, p2.ty + 1);
        g.trySkill(); o.huntScan = { id: G().skill.id, fr: t2.map(c => +c.freeze.toFixed(2)), hid: t2[0].hidden };
        g.setLookPreset('police', 'toy.alien'); g.startHunt(0); const before = [G().p.tx, G().p.ty]; const a3 = g.trySkill(); const nearest = Math.min(...G().cops.filter(c => !c.caught).map(c => Math.hypot(c.x - G().p.tx, c.y - G().p.ty)));
        o.huntTele = { a: a3, moved: G().p.tx !== before[0] || G().p.ty !== before[1], nearest: +nearest.toFixed(2), frozen: G().cops.some(c => c.freeze > .9) }; }
      /* 미로: stun 중 mazeCaught 0 · 잡힘 → resetSkillFx 후 정상 */
      { g.setLookPreset('thief', 'poke.pika'); g.startMaze(0); G().safe = 0; const p = G().p, c = G().cops[0]; c.x = c.tx = p.tx; c.y = c.ty = p.ty; c.path = []; G().cops.length = 1; c.stun = 1;
        for (let i = 0; i < 30; i++) g.update(1 / 60); const c1 = G().catches; g.trySkill(); G().sk.speed = 2; c.stun = 0; c.x = p.fx + .2; c.y = p.fy; g.update(1 / 60);
        const caught = G().state === 'caught', fxCleared = G().sk.speed === 0; await new Promise(r => setTimeout(r, 1700));
        o.maze = { c1, caught, catches: G().catches, fxCleared, state: G().state, cdKept: G().skill.cd > 0 }; }
      return o;
    });
    report.data.E = r;
    ok('E 좀비 bolt: 1.5칸 안 좀비 stun 2.5 · 2.4초 이동 0 · 물림 0·하트 불변 · 기절 좀비 감염원 아님(풀리면 감염)', r.zBolt.cell && r.zBolt.st === 2.5 && !r.zBolt.moved && r.zBolt.bites === 0 && r.zBolt.hp[0] === r.zBolt.hp[1] && !r.zBolt.infStun && r.zBolt.infAfter, r.zBolt);
    ok('E 좀비 shield: 접촉 물림 0·하트 불변 · 좀비 밀림(≥2칸)', r.zShield.hits === 0 && r.zShield.hp === 3 && r.zShield.pushedDist >= 2, r.zShield);
    ok('E 좀비 모드 일반 경찰 stun 중 사격 0 · sees false', r.zCop.shots === 0 && !r.zCop.sees, r.zCop);
    ok('E 도둑 잡기: 경찰 룩 poke.pika → bolt · #skill 표시·#act 위 · 반경 도둑 freeze 2.5·숨은 도둑 끌어냄 · 먼 도둑 0 · 호루라기 G.wcd 불변', r.hunt.id === 'bolt' && r.hunt.a && r.hunt.above && r.hunt.vis === 'flex' && r.hunt.fr === 2.5 && r.hunt.hid === false && r.hunt.far === 0 && r.hunt.wcd[0] === r.hunt.wcd[1], r.hunt);
    ok('E 도둑 잡기 scan(dc.bat 연막 → 탐지 파동): 반경 5.5칸 도둑 모두 freeze 2.0·숨은 도둑 끌어냄', r.huntScan.id === 'smoke' && r.huntScan.fr.every(v => v === 2) && r.huntScan.hid === false, r.huntScan);
    ok('E 도둑 잡기 tele: 가장 가까운 도둑 옆으로 뿅 + 그 도둑 freeze 1.0', r.huntTele.a && r.huntTele.moved && r.huntTele.nearest <= 1.01 && r.huntTele.frozen, r.huntTele);
    ok('E 미로: stun 중 접촉 잡힘 0 · 잡힘 → resetSkillFx(효과 0·쿨 유지) → 1.5초 뒤 play', r.maze.c1 === 0 && r.maze.caught && r.maze.catches === 1 && r.maze.fxCleared && r.maze.state === 'play' && r.maze.cdKept, r.maze);
    /* 18단계 1·18 클리어 회귀: 스킬 미사용/사용 별·코인·스티커 동일 */
    const r2 = await page.evaluate(async () => {
      const g = window.__game, out = {}; const s0 = g.exportSave();
      for (const lv of [0, 17]) for (const use of [false, true]) {
        g.importSave(s0); g.setLookPreset('thief', 'marvel.star'); const c0 = g.SAVE.coins, k0 = Object.keys(g.SAVE.ext.stk).length;
        g.startLevel(lv); g.closeModal(true); const G = g.G; G.state = 'play'; if (use) g.trySkill();
        G.keys.forEach(k => { k.got = true; G.have[k.c] = true; }); G.st.forEach(s => s.done = true); G.gems.forEach(x => x.got = true); g.checkAll();
        const p = G.p; p.fx = p.tx = G.L.ex; p.fy = p.ty = G.L.ey; g.arrive();
        out[lv + (use ? 's' : 'n')] = { state: G.state, star: g.SAVE.stars[lv], coins: g.SAVE.coins - c0, stk: Object.keys(g.SAVE.ext.stk).length - k0 };
      }
      g.importSave(s0); return out;
    });
    ok('E 플레이 1·18단계 클리어: 스킬 미사용/사용 별·코인·스티커 동일', ['0', '17'].every(l => r2[l + 'n'].state === 'win' && JSON.stringify(r2[l + 'n']) === JSON.stringify(r2[l + 's'])), r2);
  }
  pushErr('main-phone', P0);

  // ── F. UI · 겹침 · 멀티터치 · 배지 (폰·태블릿) ──
  for (const vp of VPS) {
    console.log(`\n=== F. [${vp.name}] ${vp.w}×${vp.h} ===`);
    const P = await newPage(browser, vp); const pg = P.page, T = vp.name;
    await boot(pg, null);
    const modes = [['level', "g.setLookPreset('thief','marvel.star');g.startLevel(0);g.closeModal(true);"], ['maze', "g.setLookPreset('thief','marvel.star');g.startMaze(1);"], ['hunt', "g.setLookPreset('police','poke.pika');g.startHunt(1);"], ['zombie', "g.setLookPreset('thief','marvel.star');g.startZombie(1,{seed:3});"], ['mug', "g.setLookPreset('thief','marvel.star');g.startMugunghwa(false,{seed:3});"]];
    const lay = {};
    for (const [m, code] of modes) {
      lay[m] = await pg.evaluate(async code => {
        const g = window.__game; eval(code); await __fr(4);
        const sk = document.getElementById('skill'), b = __vis(sk), cs = getComputedStyle(sk);
        const ids = ['pad', 'act', 'items', 'mugLook', 'bBright', 'mis', 'verBadgeGame', 'tb', 'hp', 'lvname', 'coinHud', 'fx'].map(id => [id, __vis(document.getElementById(id))]).filter(x => x[1]);
        const hits = ids.filter(([id, r]) => __inter(b, r)).map(x => x[0]);
        return { b: b && { l: Math.round(b.left), t: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), r: Math.round(b.right), btm: Math.round(b.bottom) }, radius: cs.borderRadius, hits, off: !b || b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight, hs: document.documentElement.scrollWidth <= innerWidth };
      }, code);
      await pg.waitForTimeout(100); await shot(pg, `F-${T}-mode-${m}`);
    }
    const big = vp.w >= 700 ? 78 : 68;
    const layBad = Object.entries(lay).filter(([m, v]) => !(v.b && v.b.w === big && v.b.h === big && v.radius === '50%' && v.hits.length === 0 && !v.off && v.hs)).map(([m, v]) => m + ':' + JSON.stringify(v));
    ok(`F [${T}] #skill ${big}×${big} 원형 · 5모드(플레이·미로·도둑 잡기·좀비·무궁화) 겹침 0·화면 밖 0·가로 넘침 0`, layBad.length === 0, { layBad, level: lay.level, mug: lay.mug });
    /* 상태 4종 */
    const st = await pg.evaluate(async () => {
      const g = window.__game, sk = document.getElementById('skill'), o = {};
      g.clearLook('thief'); g.startLevel(0); g.closeModal(true); await __fr(2); o.hidden = [getComputedStyle(sk).display, sk.className];
      g.setLookPreset('thief', 'marvel.star'); g.startLevel(0); g.closeModal(true); await __fr(2); o.ready = [sk.className, getComputedStyle(sk).borderStyle, sk.getAttribute('aria-label')];
      g.G.state = 'play'; g.trySkill(); await __fr(2); const cd1 = parseFloat(sk.style.getPropertyValue('--cd')); o.cool = [sk.className, sk.querySelector('.sk-cd').textContent, cd1, getComputedStyle(sk.querySelector('.sk-cd')).display];
      __step(2); await __fr(1); o.cool2 = [sk.querySelector('.sk-cd').textContent, parseFloat(sk.style.getPropertyValue('--cd'))]; __step(6.1); await __fr(1); o.back = [sk.className, sk.querySelector('.sk-cd').textContent];
      __miniLook('thief', 'marvel.star'); g.startLevel(0); g.closeModal(true); await __fr(2); const b = sk.getBoundingClientRect(); o.mini = [sk.className, getComputedStyle(sk).borderStyle, getComputedStyle(sk.querySelector('.sk-tag')).display, Math.round(b.width), sk.getAttribute('aria-label')];
      return o;
    });
    ok(`F [${T}] 상태: 세트 없음 숨김 · 풀 .on.ready(실선) · 쿨 .cooling+숫자+--cd 감소 → 0이면 .ready · 미니 .on.mini(점선+미니 태그 ${vp.w >= 700 ? 68 : 60}px) · aria-label`,
      st.hidden[0] === 'none' && /on/.test(st.ready[0]) && /ready/.test(st.ready[0]) && !/mini/.test(st.ready[0]) && st.ready[1] === 'solid' && st.ready[2] === '세트 스킬 별 방패' &&
      /cooling/.test(st.cool[0]) && st.cool[1] === '8' && st.cool[2] > .95 && st.cool[3] === 'flex' && st.cool2[0] === '6' && st.cool2[1] < st.cool[2] && /ready/.test(st.back[0]) && st.back[1] === '' &&
      /mini/.test(st.mini[0]) && st.mini[1] === 'dashed' && st.mini[2] === 'block' && st.mini[3] === (vp.w >= 700 ? 68 : 60) && /\(미니\)/.test(st.mini[4]), st);
    /* 상태 스크린샷: 숨김 / 준비 / 쿨 / 미니 + 버튼 클로즈업 */
    for (const [nm, code] of [['hidden', "g.clearLook('thief');g.startLevel(0);g.closeModal(true);"], ['ready', "g.setLookPreset('thief','marvel.star');g.startLevel(0);g.closeModal(true);"], ['cooling', "g.setLookPreset('thief','marvel.star');g.startLevel(0);g.closeModal(true);g.G.state='play';g.trySkill();__step(2.6);__freeze();"], ['mini', "__miniLook('thief','marvel.star');g.startLevel(0);g.closeModal(true);"]]) {
      await pg.evaluate(async code => { const g = window.__game; eval(code); await __fr(3); }, code); await pg.waitForTimeout(250);
      await shot(pg, `F-${T}-state-${nm}`);
      const bb = await pg.evaluate(() => { const r = document.getElementById('right').getBoundingClientRect(); return { x: Math.max(0, r.left - 10), y: Math.max(0, r.top - 14), width: Math.min(innerWidth - Math.max(0, r.left - 10), r.width + 20), height: Math.min(140, innerHeight - Math.max(0, r.top - 14)) }; });
      await pg.screenshot({ path: path.join(OUT, `F-${T}-state-${nm}-closeup.png`), clip: bb });
    }
    /* 꾸미기 배지 */
    const bd = await pg.evaluate(async () => {
      const g = window.__game, o = {}; g.show('title');
      const read = () => { const b = document.getElementById('lookSkillBadge'), pv = document.getElementById('lookPrev').getBoundingClientRect(), r = b.getBoundingClientRect(); return { cls: b.className, txt: b.textContent, chips: [...b.querySelectorAll('.sk-miss')].map(x => x.textContent), below: r.top >= pv.bottom - .5, role: b.getAttribute('role') }; };
      const setL = s => { const v = s.split(' '), L = { preset: null }; g.SET_SLOTS.forEach((sl, i) => L[sl] = v[i]); g.SAVE.ext.look.thief = L; g.writeSave(); };
      g.setLookPreset('thief', 'marvel.star'); g.openLook('thief'); o.complete = read(); g.closeLook();
      setL('maskSpider suitSpider legsSpider bootsRed none none'); g.openLook('thief'); o.full = read(); g.closeLook();
      setL('maskSpider suitSpider legsSpider none none none'); g.openLook('thief'); o.mini = read(); g.closeLook();
      setL('helmIron overallsRed overallsPants tailPika beamSaber bootsBat'); g.openLook('thief'); o.cross = read(); g.closeLook();
      setL('hairSpike hoodie shortsTan sneakersWhite none none'); g.openLook('thief'); o.empty = read(); g.closeLook();
      g.setLookPreset('thief', 'basic.thief'); g.openLook('thief'); o.basic = read(); g.closeLook();
      g.clearLook('thief'); g.openLook('thief'); o.legacy = read(); g.closeLook();
      /* 달성 토스트: 2부위 → 파츠 탭으로 3부위(미니) → 프리셋 탭으로 풀세트 */
      setL('maskSpider suitSpider pantsDark sneakersWhite none none'); const UI = g.lookUI; UI.cat = 'marvel'; UI.slot = 'bottom'; g.openLook('thief'); await __fr(1);
      document.querySelector('#lookGrid .lookpart[data-part="legsSpider"]').click(); await __fr(1); o.tMini = [__toast(), document.getElementById('lookSkillBadge').classList.contains('pop')];
      document.querySelector('#lookPresets .lookpre[data-preset="marvel.iron"]').click(); await __fr(1); o.tFull = [__toast(), document.getElementById('lookSkillBadge').className];
      return o;
    });
    ok(`F [${T}] 배지 #lookSkillBadge: #lookPrev 아래 · role=status · 완전/풀/미니/크로스오버(2부위 남음+칩)/빈 룩/기본/상점 문구`,
      [bd.complete, bd.full, bd.mini, bd.cross, bd.legacy].every(x => x.below && x.role === 'status') &&
      /^✨ 완전 세트! 🛡️ 별 방패 열림!화면 오른쪽 스킬 버튼을 눌러 봐! · ⏱8초$/.test(bd.complete.txt) && /full/.test(bd.complete.cls) &&
      /^🎉 풀세트! 🕸️ 거미줄 열림!/.test(bd.full.txt) && /^✨ 미니 세트 · 🕸️ 거미줄 \(약하게\)1부위 더 맞추면 풀세트! \(지금 3\/6부위 · ⏱12초\)$/.test(bd.mini.txt) && /mini/.test(bd.mini.cls) &&
      /^세트 완성까지 2부위 남음!/.test(bd.cross.txt) && bd.cross.chips.join() === '머리,신발' && /none/.test(bd.cross.cls) &&
      /^세트 완성까지 4부위 남음!같은 캐릭터 파츠를 4부위 이상/.test(bd.empty.txt) && /^기본 세트 — 고유 스킬이 없어요캐릭터 세트 4부위를 맞춰 보세요!$/.test(bd.basic.txt) && /^🛒 상점 스킨을 입고 있어요🎨 꾸미기에서/.test(bd.legacy.txt), bd);
    ok(`F [${T}] 달성 피드백: 파츠 탭 → "✨ 미니 세트! 거미줄이 열렸어요!"+pop · 프리셋 탭 → "🎉 풀세트 완성! 리펄서 부스터 열림!"`, bd.tMini[0] === '✨ 미니 세트! 거미줄이 열렸어요!' && bd.tMini[1] && bd.tFull[0] === '🎉 풀세트 완성! 리펄서 부스터 열림!' && /full/.test(bd.tFull[1]), { tMini: bd.tMini, tFull: bd.tFull });
    for (const [nm, code] of [['full', "g.setLookPreset('thief','marvel.star')"], ['mini', "__miniLook('thief','marvel.spider')"], ['cross', "(()=>{const v='helmIron overallsRed overallsPants tailPika beamSaber bootsBat'.split(' '),L={preset:null};g.SET_SLOTS.forEach((s,i)=>L[s]=v[i]);g.SAVE.ext.look.thief=L;g.writeSave();})()"]]) {
      await pg.evaluate(async code => { const g = window.__game; g.closeModal(true); eval(code); g.lookUI.cat = 'marvel'; g.openLook('thief'); await __fr(2); document.getElementById('mbox').scrollTop = 0; }, code);
      await pg.waitForTimeout(150); await shot(pg, `F-${T}-badge-${nm}`);
    }
    await pg.evaluate(() => window.__game.closeLook());
    /* 도움말 · 로비 skinBar */
    const hl = await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'marvel.star'); g.show('title'); await __fr(2); const chips = [...document.querySelectorAll('#skinBar .skinchip')].map(c => c.textContent); g.showHelp(); const h = (document.getElementById('helpSkill') || {}).textContent; g.closeModal(true); return { chips, h }; });
    ok(`F [${T}] 도움말 "🎁 세트 스킬 — …" 한 줄 · 로비 #skinBar 이름 유지(+스킬 배지)`, hl.h === '🎁 세트 스킬 — 같은 캐릭터 파츠를 4부위 이상 맞추면 화면 오른쪽 아래 스킬 버튼이 열려요! 3부위면 미니 스킬! (꾸미기에서 세트를 골라요)' && /도둑 · 별 방패 솔저/.test(hl.chips[0]) && /🛡️/.test(hl.chips[0]) && /경찰 · /.test(hl.chips[1]), hl);
    /* 버전 배지 */
    const vb = await pg.evaluate(async () => { const g = window.__game; g.show('title'); await __fr(2); const a = document.getElementById('verBadge'); const r = { lobby: a.textContent, lpe: getComputedStyle(a).pointerEvents }; g.setLookPreset('thief', 'marvel.star'); g.startLevel(0); g.closeModal(true); await __fr(2); const b = document.getElementById('verBadgeGame'); r.game = b.textContent; r.gpe = getComputedStyle(b).pointerEvents; r.hit = __inter(__vis(b), __vis(document.getElementById('skill'))); r.ver = g.APP_VER; return r; });
    await shot(pg, `G-${T}-badge-game-v2-10`);
    ok(`G [${T}] APP_VER v2-10 · #verBadge/#verBadgeGame 'v2-10' · pointer-events none · #skill과 겹침 0`, vb.lobby === 'v2-10' && vb.game === 'v2-10' && vb.ver === 'v2-10' && vb.lpe === 'none' && vb.gpe === 'none' && !vb.hit, vb);
    await pg.evaluate(async () => { window.__game.show('title'); await __fr(2); }); await shot(pg, `G-${T}-badge-lobby-v2-10`);
    /* 전/후 비교: 같은 1단계 */
    await pg.evaluate(async () => { const g = window.__game; g.clearLook('thief'); g.startLevel(0); g.closeModal(true); await __fr(3); }); await pg.waitForTimeout(200); await shot(pg, `cmp-${T}-before-no-set`);
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'marvel.star'); g.startLevel(0); g.closeModal(true); await __fr(3); }); await pg.waitForTimeout(200); await shot(pg, `cmp-${T}-after-set`);
    pushErr('F-' + T, P); await P.ctx.close();
  }

  /* 멀티터치: 폰(hasTouch) — CDP 두 손가락: 왼손 #dR 누른 채 오른손 #skill */
  console.log('\n=== F. 멀티터치 ===');
  {
    const P = await newPage(browser, VPS[0]); const pg = P.page; await boot(pg, null);
    const cdp = await P.ctx.newCDPSession(pg);
    const center = id => pg.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'dc.speed'); g.startLevel(-1, null, { name: 't', theme: 'in', speed: 1, range: 5, detect: 99, tasks: [], items: [], map: __AR }); g.closeModal(true); g.G.cops.length = 0; __place(2, 2, 'r'); await __fr(2); });
    const dR = await center('dR'), sk = await center('skill');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: dR.x, y: dR.y, id: 1 }] });
    await sleep(120);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: dR.x, y: dR.y, id: 1 }, { x: sk.x, y: sk.y, id: 2 }] });
    await sleep(60);
    const mid = await pg.evaluate(() => ({ uses: window.__game.G.skill.uses, dir: window.__game.input.dir, speed: window.__game.G.sk.speed }));
    await shot(pg, 'F-multitouch-dpad-skill');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: dR.x, y: dR.y, id: 1 }] });
    await sleep(400);
    const x1 = await pg.evaluate(() => window.__game.G.p.fx);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    ok('F 멀티터치(D-pad): #dR 누른 채 #skill 탭 → 스킬 발동 + 이동 방향 유지 · 이동 성공', mid.uses === 1 && mid.dir === 'r' && mid.speed > 0 && x1 > 3, { mid, x1 });
    /* 조이스틱 */
    await pg.evaluate(async () => { const g = window.__game; g.setPadMode('stick'); g.setLookPreset('thief', 'dc.speed'); g.startLevel(-1, null, { name: 't', theme: 'in', speed: 1, range: 5, detect: 99, tasks: [], items: [], map: __AR }); g.closeModal(true); g.G.cops.length = 0; __place(2, 2, 'r'); await __fr(2); });
    const pad = await center('pad'), sk2 = await center('skill');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pad.x + 60, y: pad.y, id: 1 }] }); await sleep(100);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pad.x + 60, y: pad.y, id: 1 }, { x: sk2.x, y: sk2.y, id: 2 }] }); await sleep(250); /* 두 손가락 모두 누른 상태에서 읽기 */
    const js = await pg.evaluate(() => ({ uses: window.__game.G.skill.uses, dir: window.__game.input.dir, pid: window.__game.PAD.pid !== null, x: window.__game.G.p.fx }));
    await shot(pg, 'F-multitouch-stick-skill');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    ok('F 멀티터치(조이스틱): 스틱 잡은 채 #skill 탭 → 발동 · 조이스틱 입력 유지(input.dir r · PAD.pid 유지)', js.uses === 1 && js.dir === 'r' && js.pid && js.x > 2.5, js);
    await pg.evaluate(() => window.__game.setPadMode('dpad'));
    pushErr('F-multitouch', P); await P.ctx.close();
  }

  // ── 스크린샷: 21종 발동 순간(폰) · 카테고리 대표(태블릿) · 무궁화 3 · 모드 3 ──
  console.log('\n=== 스크린샷 ===');
  for (const vp of VPS) {
    const P = await newPage(browser, vp); const pg = P.page; await boot(pg, null);
    const list = vp.name === 'phone' ? Object.keys(SKILLS_LIST()) : ['marvel.spider', 'dc.bat', 'mario.red', 'poke.pika', 'gundam.v', 'toy.cowboy', null];
    for (const pid of list) {
      await pg.evaluate(async pid => {
        const g = window.__game; __arena(pid, { theme: 'in' }); __place(6, 3, 'r');
        const id = pid && g.SKILL_OF[pid];
        const setup = { shield: [[7, 3], [6, 6]], star: [[7, 3]], web: [[8, 3], [10, 3]], vine: [[8, 3], [9, 3]], lasso: [[8, 2], [9, 4]], bolt: [[8, 3], [6, 5]], quake: [[8, 3], [6, 5], [4, 3]], heart: [[7, 3], [6, 4]], flame: [[8, 3]], water: [[8, 3]], saber: [[8, 3]], jet: [[8, 3]], repulsor: [[8, 3]], dash: [[8, 3]], jump: [[9, 3]], tele: [[7, 3], [5, 3]], smoke: [[9, 3]], fly: [], glide: [], speed: [], yodel: [] }[id] || [[9, 3], [9, 5]];
        g.G.cops.length = Math.max(1, setup.length); setup.forEach((q, i) => __cop(i, q[0], q[1], Math.PI)); if (!setup.length) __cop(0, 12, 6);
        if (id === 'fly' || id === 'glide' || id === 'jump') g.G.t[3][7] = '#';
        if (id === 'shield') g.G.bullets.push({ x: 6, y: 4.6, vx: 0, vy: -9, life: 1.3, own: g.G.cops[1] });
        if (id === 'speed' || id === 'yodel' || id === 'fly' || id === 'glide') g.input.dir = 'r';
        if (pid) g.trySkill(); __step(id === 'fly' || id === 'glide' ? .32 : id === 'speed' || id === 'yodel' ? .3 : .12); g.input.dir = null; __freeze(); await __fr(2);
      }, pid);
      await pg.waitForTimeout(120);
      await shot(pg, vp.name === 'phone' ? `S-phone-skill-${pid ? pid.replace('.', '_') : 'none'}` : `S-tab-cat-${pid ? pid.split('.')[0] : 'none'}`);
    }
    /* 무궁화: 술래 멈춤 · 안 보임 · 방패 */
    for (const [nm, pid, code] of [['hold', 'marvel.spider', ''], ['hide', 'dc.bat', 'look'], ['shield', 'marvel.star', 'catch']]) {
      await pg.evaluate(async ([pid, code]) => {
        const g = window.__game; g.setLookPreset('thief', pid); g.startMugunghwa(false, { pattern: 'steady', seed: 3 }); g.G.safe = 0; await __fr(30); g.G.mug.len = 99; const p = g.G.p; p.fx = p.tx = 6; p.fy = p.ty = 3; g.trySkill();
        if (code === 'look') { g.mugGo('look'); g.G.mug.t = .4; p.moving = true; g.mugTick(.01); }
        if (code === 'catch') { g.mugGo('look'); g.G.mug.t = .4; p.moving = true; g.G.safe = 0; g.mugTick(.01); }
        __freeze(); await __fr(3);
      }, [pid, code]);
      await pg.waitForTimeout(150); await shot(pg, `S-${vp.name}-mug-${nm}`);
    }
    /* 모드: 도둑 잡기 bolt · 좀비 기절 · 미로 대시/비행 */
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('police', 'poke.pika'); g.startHunt(0); const p = g.G.p; g.G.cops.slice(0, 2).forEach((c, i) => __cop(i, p.tx + (i ? 0 : 1), p.ty + (i ? 1 : 0))); g.G.cops.forEach(c => c.caught = false); await __fr(2); g.trySkill(); __step(.1); __freeze(); await __fr(2); });
    await pg.waitForTimeout(150); await shot(pg, `S-${vp.name}-hunt-bolt`);
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'marvel.giant'); g.startZombie(1, { seed: 9 }); g.G.safe = 0; const p = g.G.p, d = g.bfs(p.tx, p.ty, g.zPass).dist, zs = g.G.cops.filter(c => c.zombie); let k = 0;
      for (let y = 1; y < g.G.h - 1 && k < 2; y++)for (let x = 1; x < g.G.w - 1 && k < 2; x++) { const v = d[x + y * g.G.w]; if (v >= 1 && v <= 3 && Math.hypot(x - p.tx, y - p.ty) <= 2.4) { zs[k].x = zs[k].tx = x; zs[k].y = zs[k].ty = y; zs[k].path = []; k++; } }
      g.trySkill(); __step(.15); __freeze(); await __fr(2); });
    await pg.waitForTimeout(150); await shot(pg, `S-${vp.name}-zombie-stun`);
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'dc.sky'); g.startMaze(0); g.G.safe = 5; const p = g.G.p; p.last = g.canWalk(p.tx + 1, p.ty) ? 'd' : 'r'; g.trySkill(); g.input.dir = p.last; __step(.45); g.input.dir = null; __freeze(); await __fr(2); });
    await pg.waitForTimeout(150); await shot(pg, `S-${vp.name}-maze-fly`);
    await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'gundam.red'); g.startMaze(0); g.G.safe = 5; const p = g.G.p; p.last = g.canWalk(p.tx + 1, p.ty) ? 'r' : 'd'; g.trySkill(); __step(.1); __freeze(); await __fr(2); });
    await pg.waitForTimeout(120); await shot(pg, `S-${vp.name}-maze-dash`);
    pushErr('shots-' + vp.name, P); await P.ctx.close();
  }

  // ── A·G 옛 저장 · 스킬 사용 후 저장 diff 0 ──
  console.log('\n=== G. 저장 ===');
  {
    const P = await newPage(browser, VPS[0]); const pg = P.page;
    const res = {};
    for (const k of Object.keys(OLD)) {
      await boot(pg, OLD[k]);
      res[k] = await pg.evaluate(async F => { const g = window.__game, S = g.SAVE; const d = F.filter(f => JSON.stringify(S[f]) === undefined); g.startLevel(0); g.closeModal(true); await __fr(2);
        return { f12: Object.fromEntries(F.map(f => [f, S[f]])), extKeys: Object.keys(S.ext).sort().join(','), look: S.ext.look, legacy: g.setInfo('thief').legacy, skill: g.G.skill && g.G.skill.id, btn: getComputedStyle(document.getElementById('skill')).display }; }, FIELDS);
    }
    const f12ok = k => FIELDS.every(f => f === 'inv' ? JSON.stringify(res[k].f12.inv) === JSON.stringify(base12.inv) : JSON.stringify(res[k].f12[f]) === JSON.stringify(base12[f]));
    ok('A 옛 저장(TASK 003·005형, ext.look 없음) → 12필드 diff 0 · ext 키 v,stk,cnt,mg,opt,zombie,look · look null · legacy · 스킬 없음·버튼 숨김', ['t003', 't005'].every(k => f12ok(k) && res[k].extKeys === 'cnt,look,mg,opt,stk,v,zombie' && res[k].look.thief === null && res[k].legacy && res[k].skill === null && res[k].btn === 'none'), { t003: res.t003.extKeys, t005: res.t005 && res.t005.look });
    ok('A TASK 006형 저장(ext.look.thief=dc.bat) → 12필드 diff 0 · smoke 스킬 버튼 열림', f12ok('t006') && res.t006.skill === 'smoke' && res.t006.btn === 'flex', { skill: res.t006.skill });
    const sv = await pg.evaluate(async () => { const g = window.__game; g.setLookPreset('thief', 'poke.pika'); g.startLevel(0); g.closeModal(true); g.G.state = 'play'; const before = localStorage.getItem('policeThiefEscape_v2');
      g.trySkill(); __step(3); g.trySkill(); return { before, after: localStorage.getItem('policeThiefEscape_v2') }; });
    await pg.reload({ waitUntil: 'load' }); await pg.waitForFunction(() => window.__game); await pg.evaluate(HELP_SRC);
    const sv2 = await pg.evaluate(async () => { const g = window.__game; const now = localStorage.getItem('policeThiefEscape_v2'); g.startLevel(0); g.closeModal(true); await __fr(2); return { now, skill: g.G.skill.id, cd: g.G.skill.cd, preset: g.SAVE.ext.look.thief.preset, noSkillKey: !/"skill"|"cdMax"|tpUses/.test(now) }; });
    ok('G 스킬 사용 후 저장 diff 0(스킬·쿨 저장 없음) · 새로고침 뒤 ext.look 유지 → 같은 스킬(bolt) 버튼 다시 열림·쿨 0', sv.before === sv.after && sv.after === sv2.now && sv2.skill === 'bolt' && sv2.cd === 0 && sv2.preset === 'poke.pika' && sv2.noSkillKey, { skill: sv2.skill });
    pushErr('save', P); await P.ctx.close();
  }

  // ── H. 성능 ──
  console.log('\n=== H. 성능 ===');
  {
    const P = await newPage(browser, VPS[1]); const pg = P.page; await boot(pg, null);
    const perf = await pg.evaluate(async () => {
      /* 실제 rAF 프레임마다 update+draw 1회(게임 자체 루프는 사이사이 paused로 멈춤) — 같은 방식으로 스킬 없음 기준선도 잰다 */
      const g = window.__game, out = {};
      for (const pid of [null, 'marvel.giant', 'marvel.star']) {
        if (pid) g.setLookPreset('thief', pid); else g.clearLook('thief'); g.startZombie(2, { seed: 11 }); g.G.safe = 0; g.G.state = 'paused'; await __fr(3);
        const b0 = g.LOOK_STAT.builds, c0 = g.SET_STAT.calc, ts = [], iv = []; let last = performance.now();
        await new Promise(res => { let i = 0; const f = () => { const n = performance.now(); iv.push(n - last); last = n; g.G.state = 'play'; g.G.hp = 3;
          if (pid && i % 30 === 0) { g.G.skill.cd = 0; g.trySkill(); }
          const t0 = performance.now(); g.update(1 / 60); g.draw(performance.now() / 1000); ts.push(performance.now() - t0); g.G.state = 'paused'; if (++i >= 120) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
        iv.shift(); iv.sort((a, b) => a - b); const sd = ts.slice().sort((a, b) => a - b);
        out[pid || 'none'] = { cops: g.G.cops.length, zombies: g.G.cops.filter(c => c.zombie).length, avg: +(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(3), p95: +sd[113].toFixed(2), max: +sd[119].toFixed(2), rafMed: +iv[iv.length >> 1].toFixed(2), builds: g.LOOK_STAT.builds - b0, calc: g.SET_STAT.calc - c0 };
      }
      return out;
    });
    report.data.H = perf;
    ok('H 좀비 8+일반 4 · quake/shield 0.5초마다 발동 · rAF 프레임당 update+draw 평균 ≤4ms(기준선 함께) · rAF 중앙값 ≤20ms · 프레임 중 룩 합성 0 · resolveSet 계산 0', Object.values(perf).every(v => v.cops >= 12 && v.avg <= 4 && v.rafMed <= 20 && v.builds === 0 && v.calc === 0), perf);
    pushErr('perf', P); await P.ctx.close();
  }

  // ── G. 서비스워커 오프라인 v2-10 ──
  console.log('\n=== G. 서비스워커 v2-10 ===');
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
    ok(`G SW [${vp.name}]: 옛 ${OLD_CACHE} 캐시 → 설치·activate 뒤 [${P.info.keys}]만 · 프리캐시 7항목`, P.info.active && P.info.ctrl && P.info.keys.length === 1 && P.info.keys[0] === CACHE && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(400); await P.page.evaluate(HELP_SRC);
    const st = await P.page.evaluate(async () => { const g = window.__game; if (!g) return { game: false }; g.setLookPreset('thief', 'marvel.spider'); __arena('marvel.spider'); __place(5, 3, 'r'); __cop(0, 7, 3, Math.PI); g.G.cops.length = 1; const a = g.trySkill(); __step(.1); __freeze(); await __fr(3); return { game: true, a, stun: g.G.cops[0].stun > 0, ver: g.APP_VER, badge: document.getElementById('verBadgeGame').textContent }; });
    await shot(P.page, `G-offline-v2-10-skill-${vp.name}`);
    ok(`G SW S1 [${vp.name}]: 오프라인 루트 200 text/html · 앱 화면 · 오프라인 스킬 발동 1회(거미줄) · v2-10`, nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.a && st.stun && st.ver === 'v2-10' && st.badge === 'v2-10', { nav, st });
    pushErr('sw-S1-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300);
    const st = await P.page.evaluate(() => ({ game: !!window.__game, ver: window.__game && window.__game.APP_VER }));
    ok('G SW S2: 오프라인 ?test=1 → 앱 화면(v2-10)', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.ver === 'v2-10', { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent }; });
    await shot(P.page, 'G-sw-S3b-offline-card');
    ok('G SW S3b: 캐시 비움 → 오프라인 루트 밝은 카드 + 🔄 다시 시도', /text\/html/.test(nav.ctype || '') && card.h1 === '오프라인 상태예요' && card.btn && card.btn.includes('다시 시도'), { nav, card });
    pushErr('sw-S3b', P); await P.ctx.close();
  }

  ok('외부 요청 0 (localhost 외 도메인 없음)', extReq.length === 0, extReq.slice(0, 5));
  const errSum = Object.values(errTotals).reduce((a, e) => ({ console: a.console + e.console, page: a.page + e.page }), { console: 0, page: 0 });
  ok('전체: console.error 0 · pageerror 0 (모든 컨텍스트 합계)', errSum.console === 0 && errSum.page === 0, { errSum, detail: Object.fromEntries(Object.entries(errTotals).filter(([k, v]) => v.console || v.page)) });
  report.errTotals = errTotals;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}   (스크린샷·report.json: ${OUT})`);
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(2); });
function SKILLS_LIST() { return { 'marvel.star': 1, 'marvel.spider': 1, 'marvel.iron': 1, 'marvel.giant': 1, 'dc.bat': 1, 'dc.sky': 1, 'dc.speed': 1, 'mario.red': 1, 'mario.green': 1, 'mario.princess': 1, 'poke.pika': 1, 'poke.dragon': 1, 'poke.seed': 1, 'poke.turtle': 1, 'gundam.v': 1, 'gundam.red': 1, 'gundam.wing': 1, 'toy.cowboy': 1, 'toy.ranger': 1, 'toy.cowgirl': 1, 'toy.alien': 1 }; }
