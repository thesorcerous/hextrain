// Safari (iPhone and iPad) draws a dashed line along a curve as a solid line. This counts every dashed stroke along a curve,
// mid-run in a few levels of each stage, in each style, and which drawing function made it. Expect none, but for the willow
// tree ('stk') in Boats. Anything else needs drawing as short straight steps, like trackPath does.
// usage: node tests/safari_scan.js [beta|main|path] [styles, default all]
const {open}=require('./common.js');
const INIT=()=>{const P=CanvasRenderingContext2D.prototype,st=P.stroke,bp=P.beginPath;window.__sites={};
 for(const f of ['arc','arcTo','quadraticCurveTo','bezierCurveTo','ellipse']){const o=P[f];P[f]=function(){this.__curvy=true;return o.apply(this,arguments)}}
 P.beginPath=function(){this.__curvy=false;return bp.apply(this,arguments)};
 P.stroke=function(){if(this.__curvy&&this.getLineDash().length){const m=/at (\S+)/.exec((new Error().stack.split('\n')[2]||''));const k=m?m[1]:'?';window.__sites[k]=(window.__sites[k]||0)+1}return st.apply(this,arguments)}};
(async()=>{const {b,pg,errs}=await open({file:process.argv[2],init:INIT});let bad=0;
 const styles=process.argv[3]?process.argv[3].split(','):await pg.evaluate(()=>Object.keys(window.__rail.SKINS));
 for(const k of styles){const all={};await pg.evaluate(k=>window.__rail.setSkin(k),k);
  for(const [s,l] of [[1,1],[2,3],[2,14],[3,14],[4,14],[7,14],[8,14],[10,3],[11,3],[5,18],[6,7],[6,18],[0,9],[12,9]]){
   await pg.evaluate(([s,l])=>{const R=window.__rail;R.loadLevel(s,l,true);window.__sites={}},[s,l]);await pg.waitForTimeout(50);
   await pg.evaluate(()=>{const R=window.__rail;for(let i=0;i<120;i++)R.hint();R.startRun()});await pg.waitForTimeout(260);
   const q=await pg.evaluate(()=>window.__sites);for(const x in q)all[x]=(all[x]||0)+q[x]}
  const odd=Object.keys(all).filter(x=>!(x==='stk'&&k==='boat'));if(odd.length)bad++;console.log(k,odd.length?'DASHES ALONG CURVES: '+JSON.stringify(all):'ok')}
 console.log('bad',bad,'page errors',errs.length);await b.close();process.exit(bad||errs.length?1:0)})();
