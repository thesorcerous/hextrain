// The installed games: the main and test versions both open with no internet after one visit, side by side; each opens as itself;
// and each clears only its own old saved copies, never the other's or My Railway's.
// usage: node tests/pwa_test.js
const {ROOT,path,fs}=require('./common.js');const http=require('http');
let playwright;try{playwright=require('playwright')}catch(e){playwright=require('/opt/npm-tools/node_modules/playwright')}
const TYPES={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
let bad=0;const check=(name,ok,...more)=>{console.log((ok?'ok   ':'BAD  ')+name,...(ok?[]:more));if(!ok)bad++};
(async()=>{let up=true;
 // served at /hextrain/, as on the website
 const srv=http.createServer((q,r)=>{if(!up){q.socket.destroy();return}let p=decodeURIComponent(q.url.split('?')[0]);if(!p.startsWith('/hextrain/')){r.writeHead(404);r.end();return}p=p.slice(9);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
 await new Promise(k=>srv.listen(0,k));const site=`http://localhost:${srv.address().port}/hextrain/`,exe=process.env.CHROME||'/usr/bin/google-chrome';
 const b=await playwright.chromium.launch(Object.assign({args:['--disable-background-networking','--disable-component-update']},fs.existsSync(exe)?{executablePath:exe}:{})),pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 // old saved copies, left by earlier versions, from before either game is opened
 await pg.goto(site+'README.md');await pg.evaluate(async()=>{for(const k of ['railway-main-v1','railway-beta-v1','hextrain-main-v0','hextrain-beta-v0'])await (await caches.open(k)).put('/x',new Response('x'))});
 const visit=dir=>pg.goto(site+dir).then(()=>pg.evaluate(async()=>{await navigator.serviceWorker.ready;for(let i=0;i<40;i++){const r=await navigator.serviceWorker.getRegistration('./');if(r&&r.scope===new URL('./',location).href&&r.active&&r.active.state==='activated')break;await new Promise(k=>setTimeout(k,100))}await new Promise(k=>setTimeout(k,400));return caches.keys()}));
 let kept=await visit('');check('the main version clears only its own old copy',kept.sort().join(' ')==='hextrain-beta-v0 hextrain-main-v1 railway-beta-v1 railway-main-v1',kept);
 kept=await visit('beta/');check('the test version clears only its own old copy',kept.sort().join(' ')==='hextrain-beta-v1 hextrain-main-v1 railway-beta-v1 railway-main-v1',kept);
 // every file the page and its manifest name is there
 for(const dir of ['','beta/']){await pg.goto(site+dir);const miss=await pg.evaluate(async()=>{const out=[],m=document.querySelector('link[rel=manifest]').href,j=await (await fetch(m)).json();
   for(const u of [...document.querySelectorAll('link[href]')].map(x=>x.href).concat(j.icons.map(i=>new URL(i.src,m).href),[new URL(j.start_url,m).href]))if(!(await fetch(u)).ok)out.push(u);return [out,j.name,j.id]});check((dir||'main')+': icons and manifest are all there ('+miss[1]+')',!miss[0].length&&miss[2]==='/hextrain/'+dir,miss)}
 up=false;
 for(const [dir,want] of [['','My Railway on Hexagons'],['?a=1','My Railway on Hexagons'],['beta/','My Railway on Hexagons (test)'],['beta/?a=1','My Railway on Hexagons (test)'],['beta/index.html','My Railway on Hexagons (test)']]){
  let t='';try{await pg.goto(site+dir);await pg.waitForTimeout(300);t=await pg.evaluate(()=>window.__rail&&window.__rail.LV?document.title:'did not start')}catch(e){t=e.message.split('\n')[0]}check('no internet: /hextrain/'+dir+' opens as '+(/test/.test(want)?'the test version':'the main version'),t===want,t)}
 check('no page errors',!errs.length,errs);console.log('bad',bad);await b.close();srv.close();process.exit(bad?1:0)})();
