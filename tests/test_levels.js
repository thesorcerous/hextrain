// Every level of every stage is made; its planned track gets every train home with every gem; it isn't already done at the start;
// spinners start one to three taps away; lights have a long enough safe moment; pieces that change on the way leave enough time.
// usage: node tests/test_levels.js [beta|main|path] [how many levels of the endless stages, default 100]
const {logic,LEARN}=require('./common.js');const L=logic(process.argv[2]),{DX,DY,opp,HUB}=L,many=+process.argv[3]||100;
let bad=0;const fail=(...a)=>{bad++;console.log(...a)},stats={},t0=Date.now();
// follow one train along the track. first: leave the pieces that change as they are at the start
function follow(V,C,i,first){
 const t=V.trains[i],B=L.boardOf(V.b),at=(x,y)=>B.inb(x,y)?C[B.K(x,y)]:null,gems=[],been=new Map();let x=t.depot.x,y=t.depot.y,d=t.dir;
 for(let n=0;n<900;n++){const nx=x+DX[d],ny=y+DY[d],c=at(nx,ny);if(!c)return {ok:false,why:'went off the edge',gems};
  if(c.t==='station')return {ok:c.train===i,why:'wrong station',gems};
  if(c.t==='ob'||c.t==='depot')return {ok:false,why:'ran into '+c.t,gems};
  if(c.gem)gems.push(c);let cc=c;
  if(c.chg){const v=been.get(c)||0;been.set(c,v+1);const q=c.chg.req[first?0:Math.min(v,c.chg.req.length-1)];cc=c.t==='switch'?Object.assign({},c,{sel:q}):{t:'fixed',conns:q}}
  const e=L.exitFor(cc,opp(d));if(e===null||e===-1)return {ok:false,why:'no track on '+c.t,gems};
  if(e===HUB){x=c.pair.x;y=c.pair.y;d=at(x,y).open;continue}
  x=nx;y=ny;d=e}
 return {ok:false,why:'went round and round',gems};
}
const list=[];for(const s of [1,2,3,4,7,8,10,11,0,12])for(let l=1;l<=20;l++)list.push([s,l]);for(const s of [5,6])for(let l=1;l<=many;l++)list.push([s,l]);
let slowest=0;
for(const [s,l] of list){
 const at=(...a)=>fail('stage',s,'level',l,...a),a=Date.now(),V=L.genLevel(s,l,LEARN[s]||{});slowest=Math.max(slowest,Date.now()-a);
 if(!V){at('was not made');continue}
 const C=L.settled(V),v=L.TRAIN_V*(V.expert?1.35:1)*V.speed,got=new Set(),st=stats[s]=stats[s]||{levels:0,draw:0,taps:0,lights:0,wait:0};st.levels++;
 V.trains.forEach((t,i)=>{const r=follow(V,C,i);if(!r.ok)at('train',i,r.why);r.gems.forEach(g=>got.add(g))});
 if(got.size!==V.gemsTotal||V.cells.filter(c=>c.gem).length!==V.gemsTotal)at('gems',got.size,V.gemsTotal);
 const w=L.workNeeded(V);st.draw+=w.draw;st.taps+=w.taps;
 if(V.trains.every((t,i)=>follow(V,V.cells,i).ok)&&!V.cells.some(c=>c.signal||c.chg))at('is done before it starts');
 for(const c of V.cells){
  if(c.t==='rot'){for(let k=0;k<6;k++){const P=L.turned(c.prs,k);P.forEach((p,i)=>P.forEach((q,j)=>{if(j>i&&(L.cuts(p,q)||p.some(d=>q.includes(d))))at('spinner whose tracks run into each other',c.shape)}))}
   if(c.sol&&!c.chg){let k=0;while(k<6&&!L.spinOK(Object.assign({},c,{rot:(c.rot+k)%6})))k++;if(k<1||k>3)at('spinner',k,'taps away')}}
  if(c.t==='cross'){const P=L.pairsOf(c);if(P.length<2)at('crossing with one track');P.forEach((p,i)=>P.forEach((q,j)=>{if(j>i&&!L.cuts(p,q))at('crossing that does not cross')}))}
  if(c.t==='switch'){if(new Set([c.trunk].concat(c.br)).size!==3)at('points');if(c.solSel!==undefined&&!c.chg&&c.sel===c.solSel)at('points already right')}
 }
 for(const T of V.tunnels){const q=T.cells.map(z=>L.cellOf(V,z.x,z.y));if(q.some(c=>c.gem||c.signal||c.t==='cross'||c.t==='portal'))at('something hidden in a tunnel');
  if(!V.expert&&(q.length>2||q.some(c=>c.t!=='fixed'||L.kindOf(c.conns[0],c.conns[1])==='t')))at('tunnel too tricky for children')}
 // pieces that change on the way: needed, and time to do it
 if(V.cells.some(c=>c.chg)&&V.trains.every((t,i)=>follow(V,C,i,true).ok))at('a change that is not needed');
 if(s===8&&!V.cells.some(c=>c.chg))at('nothing to change');
 V.paths.forEach((P,i)=>{const D=L.startsOf(P),tail=V.trains[i].cars*L.CAR+L.WHEELS,was=new Map();P.forEach((q,j)=>{const c=L.cellOf(V,q.x,q.y);if(!c.chg)return;if(was.has(c)){const gap=(D[j]-D[was.get(c)+1]-tail)/v;if(gap<(V.expert?1.6:3.4)-1e-6)at('only',gap.toFixed(1),'s to change a piece')}was.set(c,j)})});
 // lights and pirates: everyone gets home, without a long wait, even when each light is tapped late
 if(V.cells.some(c=>c.signal)){st.lights++;const r=L.simSearch(V,C,3e6),clear=Math.max(...V.paths.map(P=>L.startsOf(P)[P.length-1]/v));
  if(!r.ok)at('the lights cannot be timed',JSON.stringify(r.crash));else{st.wait=Math.max(st.wait,r.t-clear);if(r.t-clear>12)at('a wait of',(r.t-clear).toFixed(0),'s')}
  if(!L.simSearch(V,C,3e6,{safe:V.safe,by:()=>120}).ok)at('no safe moment of',V.safe,'s')}
 if(JSON.stringify(L.genLevel(s,l,LEARN[s]||{}).cells)!==JSON.stringify(V.cells))at('is not the same twice');
}
for(const s of Object.keys(stats)){const q=stats[s];console.log('stage',s,'levels',q.levels,'to draw',(q.draw/q.levels).toFixed(1),'taps',(q.taps/q.levels).toFixed(1),q.lights?'with lights '+q.lights+', longest extra wait '+q.wait.toFixed(1)+' s':'')}
console.log('bad',bad,'levels',list.length,'slowest to make',slowest+' ms','in all',Date.now()-t0,'ms');process.exit(bad?1:0);
