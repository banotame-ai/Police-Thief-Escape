// 단계 맵 정적 검증: 폭/높이, 미션·아이템 개수, 열쇠-문 순서대로 모든 목표·탈출구 도달 가능, 경찰 순찰 경로 연결
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const LEVELS=eval(src.slice(src.indexOf('/*LEVELS*/')+10,src.indexOf('/*END*/')).replace('const LEVELS=','(').trim().replace(/;$/,'')+')');
let bad=0;
LEVELS.forEach((L,i)=>{const m=L.map,h=m.length,w=m[0].length,errs=[];
  m.forEach((r,y)=>{if(r.length!==w)errs.push(`row ${y} width ${r.length}!=${w}`);});
  if(m[0]!=='#'.repeat(w)||m[h-1]!=='#'.repeat(w)||m.some(r=>r[0]!=='#'||r[w-1]!=='#'))errs.push('border not closed');
  const cnt=ch=>m.join('').split(ch).length-1;
  if(cnt('T')!==L.tasks.length)errs.push(`T ${cnt('T')} vs tasks ${L.tasks.length}`);
  if(cnt('?')!==L.items.length)errs.push(`? ${cnt('?')} vs items ${L.items.length}`);
  if(cnt('P')!==1||cnt('E')!==1)errs.push('P/E count');
  for(const k of 'abc'){if(cnt(k.toUpperCase())&&!cnt(k))errs.push(`door ${k.toUpperCase()} without key`);}
  const at=(x,y)=>(x<0||y<0||x>=w||y>=h)?'#':m[y][x];
  let sx,sy;m.forEach((r,y)=>{const x=r.indexOf('P');if(x>=0){sx=x;sy=y;}});
  const have=new Set();let reach,exitOK=false;
  const walk=(c,open)=>c!=='#'&&(!'ABC'.includes(c)||have.has(c.toLowerCase()))&&(c!=='E'||open);
  for(let it=0;it<5;it++){reach=new Set([sx+','+sy]);const q=[[sx,sy]];
    while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(reach.has(k)||!walk(at(nx,ny),false))continue;reach.add(k);q.push([nx,ny]);}}
    for(const k of reach){const[x,y]=k.split(',').map(Number);if('abc'.includes(at(x,y)))have.add(at(x,y));}}
  const goals=[];m.forEach((r,y)=>[...r].forEach((c,x)=>{if('abcT?*'.includes(c))goals.push([c,x,y]);if(c==='E')goals.E=[x,y];}));
  for(const[c,x,y]of goals)if(!reach.has(x+','+y))errs.push(`unreachable ${c} @${x},${y}`);
  const[ex,ey]=goals.E;exitOK=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>reach.has((ex+dx)+','+(ey+dy)));if(!exitOK)errs.push('exit not adjacent to reachable');
  // 경찰 순찰: copPass = '.' (아이템/열쇠/미션 자리는 시작 시 '.'로 바뀜, 덤불 L·문은 못 지나감)
  const cp=c=>'.Pabc T?*uvwxyzmnqr'.includes(c)&&c!==' ';const groups={};
  m.forEach((r,y)=>[...r].forEach((c,x)=>{if('uvwxyzmnqr'.includes(c))(groups[c]=groups[c]||[]).push([x,y]);}));
  for(const g in groups){const pts=groups[g],seen=new Set([pts[0]+'']),q=[pts[0]];while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(seen.has(nx+','+ny)||!cp(at(nx,ny)))continue;seen.add(nx+','+ny);q.push([nx,ny]);}}
    for(const p of pts)if(!seen.has(p+''))errs.push(`cop ${g} point ${p} not connected`);
    const d=Math.hypot(pts[0][0]-sx,pts[0][1]-sy);if(d<4)errs.push(`cop ${g} too close to start (${d.toFixed(1)})`);}
  console.log(`${String(i+1).padStart(2)} ${L.name.padEnd(10)} ${L.theme.padEnd(5)} ${w}x${h} keys:${[...have].join('')} cops:${Object.keys(groups).length} reach:${reach.size} ${errs.length?'FAIL '+errs.join('; '):'OK'}`);
  if(errs.length)bad++;});
console.log(bad?`FAILED ${bad}`:'ALL MAPS OK ('+LEVELS.length+')');process.exit(bad?1:0);
