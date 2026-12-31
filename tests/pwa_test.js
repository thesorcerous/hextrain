// The installed game: it opens with no internet after one visit, and clears only its own old saved copies.
// usage: node tests/pwa_test.js [folder, default beta]
const {ROOT,path,fs}=require('./common.js');const http=require('http');
let playwright;try{playwright=require('playwright')}catch(e){playwright=require('/opt/npm-tools/node_modules/playwright')}
const TYPES={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'};
(async()=>{const dir=process.argv[2]||'beta';let up=true;
 const srv=http.createServer((q,r)=>{if(!up){q.socket.destroy();return}let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
 await new Promise(k=>srv.listen(0,k));const url=`http://localhost:${srv.address().port}/${dir}/`,exe=process.env.CHROME||'/usr/bin/google-chrome';
 const b=await playwright.chromium.launch(Object.assign({args:['--disable-background-networking','--disable-component-update']},fs.existsSync(exe)?{executablePath:exe}:{})),pg=await b.newPage(),errs=[];pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto(url);
 // My Railway's saved copies, and an old one of this game's: only the old one may go
 await pg.evaluate(async()=>{for(const k of ['railway-main-v1','railway-beta-v1','hextrain-beta-v0'])await (await caches.open(k)).put('/x',new Response('x'));const r=await navigator.serviceWorker.getRegistration();if(r)await r.unregister();await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});
 await pg.waitForTimeout(800);const kept=await pg.evaluate(()=>caches.keys());
 up=false;await pg.goto(url);await pg.waitForTimeout(500);const plays=await pg.evaluate(()=>!!(window.__rail&&window.__rail.LV));
 await pg.goto(url+'?a=1');const plays2=await pg.evaluate(()=>!!(window.__rail&&window.__rail.LV));
 const ok=plays&&plays2&&kept.includes('railway-main-v1')&&kept.includes('railway-beta-v1')&&!kept.includes('hextrain-beta-v0')&&!errs.length;
 console.log('opens with no internet:',plays,plays2,'| saved copies left:',kept.join(' '),'| page errors',errs.length);console.log(ok?'ok':'BAD');await b.close();srv.close();process.exit(ok?0:1)})();
