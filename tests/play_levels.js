// A robot plays every level in a browser, the way a person would: it draws by dragging, taps the spinners and points, presses GO,
// taps the lights and changes the pieces that need changing. Every train must get home with every gem.
// usage: node tests/play_levels.js [beta|main|path] [stages, default all] [first-last level] [width height] [how shaky the finger is, 0 to .2]
const {open,LEARN}=require('./common.js');
(async()=>{
 const A=process.argv.slice(2),stages=(A[1]||'1,2,3,4,7,8,10,11,5,6,0,12').split(',').map(Number),rg=(A[2]||'').split('-').map(Number),shaky=+A[5]||0;
 const {b,pg,errs,net}=await open({file:A[0],w:+A[3]||390,h:+A[4]||763});let bad=0,n=0,seed=7;const t0=Date.now(),rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5},fail=(...a)=>{bad++;console.log(...a)};
 for(const s of stages)for(let l=rg[0]||1;l<=(rg[1]||(s===5||s===6?30:20));l++){n++;
  // each route, as places on the screen (in two halves if it goes through a portal)
  const routes=await pg.evaluate(([s,l])=>{const R=window.__rail;R.loadLevel(s,l,true);const V=R.LV,r=document.getElementById('cv').getBoundingClientRect(),out=[];if(V.clock)V.clock.left=1e6;
   for(const P of V.paths){let run=[];for(const q of P){if(q.jump){out.push(run);run=[]}const w=R.where(V.cells.find(c=>c.x===q.x&&c.y===q.y));run.push([r.left+w.x,r.top+w.y,w.cs])}out.push(run)}return out},[s,l]);
  for(const run of routes){await pg.mouse.move(run[0][0],run[0][1]);await pg.mouse.down();
   for(let k=1;k<run.length;k++)for(let i=1;i<=4;i++){const a=run[k-1],q=run[k],j=2*shaky*a[2];await pg.mouse.move(a[0]+(q[0]-a[0])*i/4+rnd()*j,a[1]+(q[1]-a[1])*i/4+rnd()*j)}
   await pg.mouse.up()}
  const taps=await pg.evaluate(()=>{const R=window.__rail,r=document.getElementById('cv').getBoundingClientRect(),out=[];
   for(const c of R.LV.cells)if((c.t==='rot'||c.t==='switch')&&R.needsFix(c)){const w=R.where(c);let k=1;if(c.t==='rot'){const was=c.rot;k=0;while(R.needsFix(c)&&k<6){c.rot=(c.rot+1)%6;k++}c.rot=was}out.push([r.left+w.x,r.top+w.y,k])}return out});
  for(const [x,y,k] of taps)for(let i=0;i<k;i++)await pg.mouse.click(x,y);
  const left=await pg.evaluate(()=>window.__rail.LV.cells.filter(c=>window.__rail.needsFix(c)).map(c=>[c.x,c.y,c.t].join(' ')));
  if(left.length)fail('stage',s,'level',l,'still wrong after drawing and tapping:',left.slice(0,4).join('; '));
  const res=await pg.evaluate(()=>{const R=window.__rail,V=R.LV;if(V.clock&&V.clock.kind==='roll')V.clock.left=.001;else document.getElementById('go').click();
   const sim=V.cells.some(c=>c.signal)?R.simSearch(V,R.settled(V),3e6):null,next=V.trains.map(()=>0);
   for(let t=0;t<200;t+=1/60){R.tick(1/60);
    if(R.mode==='won')return V.cells.filter(c=>c.got).length===V.gemsTotal?'won':'gems missed';
    if(R.mode==='crashed')return 'crashed after '+t.toFixed(1)+' s';
    R.cueFix();
    if(sim)R.runs.forEach(o=>{if(o.waitCell&&o.waitCell.signal.red){const at=sim.rel[o.i][next[o.i]];if(at!==undefined&&R.runT>=at-1e-6){R.tapCell(o.waitCell);next[o.i]++}}})}
   return 'never finished'});
  if(res!=='won')fail('stage',s,'level',l,res);
 }
 console.log('levels played',n,'bad',bad,'page errors',errs.length,errs[0]||'','network requests',net.length,Math.round((Date.now()-t0)/1000)+' s');await b.close();process.exit(bad||errs.length||net.length?1:0)})();
