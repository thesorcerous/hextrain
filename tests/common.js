// shared by the tests: where the game is, its level code, the ES2015 parser, and a browser to play it in
const path=require('path'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..');
// 'beta' (the default), 'main', or the path of any copy of the game
function game(a){return !a||a==='beta'?path.join(ROOT,'beta','index.html'):a==='main'?path.join(ROOT,'index.html'):path.resolve(a)}
const need=(name,...also)=>{for(const n of [name].concat(also))try{return require(n)}catch(e){}throw new Error('npm install '+name)};
const parser=()=>need('acorn','/opt/node-tools/node_modules/acorn');
// the part of the game that makes and checks levels, on its own
function logic(file){
 const h=fs.readFileSync(game(file),'utf8'),code=h.split('//#LOGIC-START')[1].split('//#LOGIC-END')[0];
 const names=['genLevel','boardOf','cellOf','exitFor','pairsOf','spinOK','turned','SPIN','simSearch','settled','startsOf','kindOf','cuts','workNeeded','sameSet','DX','DY','opp','HUB','CAR','WHEELS','TRAIN_V','BOND'];
 return new Function(code+'\n;return {'+names.join(',')+'}')();
}
const LEARN={0:{learn:{what:'letters',max:10,lcase:'lower',dots:false}},12:{learn:{what:'bonds',max:10,dots:false}}};
// opens the game with its own fresh storage; collects page errors and anything it asks the network for.
// save: saved progress to start from. fresh: nothing saved at all. date: what day the device thinks it is.
async function open(o){
 o=Object.assign({w:390,h:763,dpr:1},o);
 const {chromium}=need('playwright','/opt/npm-tools/node_modules/playwright'),exe=process.env.CHROME||'/usr/bin/google-chrome';
 const b=await chromium.launch(Object.assign({args:['--disable-background-networking','--disable-component-update']},fs.existsSync(exe)?{executablePath:exe}:{}));
 const cx=await b.newContext({viewport:{width:o.w,height:o.h},deviceScaleFactor:o.dpr}),pg=await cx.newPage(),errs=[],net=[];
 pg.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,500)));
 pg.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))net.push(r.url())});
 if(o.init)await cx.addInitScript(o.init);
 if(o.date)await pg.clock.setFixedTime(new Date(o.date));
 if(!o.fresh)await cx.addInitScript(s=>{for(const k of ['hextrain-beta-v1','hextrain-v1'])if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(Object.assign({prog:{1:1},stars:{},skin:'rail',muted:true,seen:{},cur:null},s)))},o.save||{});
 await pg.goto('file://'+game(o.file));
 if(!o.home)await pg.evaluate(()=>document.getElementById('title').classList.remove('on'));
 return {b,cx,pg,errs,net};
}
module.exports={ROOT,game,parser,logic,LEARN,open,fs,path};
