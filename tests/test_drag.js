// Drawing by dragging, on an empty board: straight strokes in every direction, steady, shaky and quick, and tight bends.
// Straight up matters most: the hexagons have a point at the top, so the finger runs along the line between two of them.
// usage: node tests/test_drag.js [beta|main|path]
const {open}=require('./common.js');
(async()=>{const {b,pg,errs}=await open({file:process.argv[2]});let bad=0,seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
 const spot=await pg.evaluate(()=>{const R=window.__rail;R.loadLevel(1,1,true);for(const c of R.LV.cells)Object.assign(c,{t:'empty',conns:[],gem:false,sol:null,signal:null,tun:0});R.LV.tunnels=[];R.LV.expert=true;
  const r=document.getElementById('cv').getBoundingClientRect(),o={};for(const c of R.LV.cells){const w=R.where(c);o[c.x+','+c.y]=[r.left+w.x,r.top+w.y,w.cs]}return o});
 const cs=spot['0,0'][2],at=(x,y,dx,dy)=>[spot[x+','+y][0]+(dx||0)*cs,spot[x+','+y][1]+(dy||0)*cs];
 const stroke=async(P,step,shaky)=>{await pg.evaluate(()=>{for(const c of window.__rail.LV.cells)c.conns=[]});await pg.mouse.move(P[0][0],P[0][1]);await pg.mouse.down();
  for(let k=1;k<P.length;k++){const a=P[k-1],q=P[k],n=Math.max(1,Math.round(Math.hypot(q[0]-a[0],q[1]-a[1])/step));for(let i=1;i<=n;i++)await pg.mouse.move(a[0]+(q[0]-a[0])*i/n+rnd()*2*shaky*cs,a[1]+(q[1]-a[1])*i/n+rnd()*2*shaky*cs)}
  await pg.mouse.up();return pg.evaluate(()=>window.__rail.LV.cells.filter(c=>c.conns.length).map(c=>c.x+','+c.y+':'+c.conns.slice().sort().join('')))};
 // want: how many hexagons the stroke should use, joined in one line
 const line=(g,want)=>g.length===want&&g.filter(q=>q.split(':')[1].length===1).length===2;
 const go=async(name,N,make,test,step,shaky)=>{let ok=0;for(let k=0;k<N;k++)if(test(await stroke(make(k),step,shaky)))ok++;console.log(name+':',ok+'/'+N);if(ok<N*.95)bad++};
 for(const [how,step,shaky] of [['steady',8,0],['shaky',8,.12],['very shaky',8,.18],['quick',60,.05],['one flick',500,0]]){
  await go('straight up, '+how,20,k=>{const d=rnd()*.5;return [at(2+2*(k%2),6,d),at(2+2*(k%2),0,d)]},g=>line(g,7),step,shaky);
  await go('along a row, '+how,12,()=>{const d=rnd()*.4;return [at(0,2,0,d),at(6,2,0,d)]},g=>line(g,4),step,shaky);
  await go('along a slant, '+how,12,()=>[at(0,6,rnd()*.3,rnd()*.3),at(6,0,rnd()*.3,rnd()*.3)],g=>line(g,7),step,shaky);
 }
 for(const shaky of [0,.1])await go('tight bends, '+(shaky?'shaky':'steady'),12,()=>[at(0,2),at(2,2),at(3,3),at(1,3)],g=>line(g,4),8,shaky);
 await go('a tight bend, cutting the corner',12,()=>{const B=at(4,2),c=[B[0]-cs*.5,B[1]+cs*.2887],P=[at(2,2)];for(let i=0;i<=8;i++){const t=-Math.PI/2+i/8*2*Math.PI/3;P.push([c[0]+Math.cos(t)*cs*.2887,c[1]+Math.sin(t)*cs*.2887])}return P.concat([at(3,3)])},g=>g.length===3&&g.some(q=>/^4,2:/.test(q)),4,.03);
 console.log('bad',bad,'page errors',errs.length);await b.close();process.exit(bad||errs.length?1:0)})();
