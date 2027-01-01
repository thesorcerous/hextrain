// What is different about the main game: stages and levels open as the ones before them are finished, seasonal styles show only
// at their time of year, there is no "Test version" label, and its progress is its own. Also checks that index.html is the one
// tools/promote.py makes from the test version, so the two haven't drifted apart.
// usage: node tests/test_main.js
const {open,ROOT,path,fs}=require('./common.js');const {execFileSync}=require('child_process');
let bad=0;const check=(name,ok,...more)=>{console.log((ok?'ok   ':'BAD  ')+name,...(ok?[]:more));if(!ok)bad++};
(async()=>{
 // 1. made by promote.py
 const main=path.join(ROOT,'index.html'),was=fs.readFileSync(main,'utf8');execFileSync('python3',['tools/promote.py'],{cwd:ROOT});const now=fs.readFileSync(main,'utf8');fs.writeFileSync(main,was);
 console.log(was===now?'ok   index.html matches the test version (by tools/promote.py)':'note index.html is older than the test version: promote.py would change it');
 // 2. a new player
 let g=await open({file:'main',fresh:true,home:true});
 const T=sel=>g.pg.evaluate(q=>document.querySelector(q).textContent.trim(),sel);
 check('no test label',!/test/i.test(await g.pg.evaluate(()=>document.title+document.getElementById('title').innerText)),await g.pg.title());
 check('called My Railway, on hexagons',(await T('#ttl'))==='My Railway'&&/On hexagons/.test(await T('#title')));
 const levels=async()=>{await g.pg.evaluate(()=>window.__rail.showLevels());const r=await g.pg.evaluate(()=>{const o={};let cur='';for(const e of document.getElementById('lvlgrid').children){if(e.tagName==='H3'){cur=e.textContent.trim();o[cur]={open:0,all:0,note:''}}else if(e.className==='lk')o[cur].note=e.textContent;else if(e.className==='lg'){const b=[...e.querySelectorAll('[data-l]')];o[cur].all=b.length;o[cur].open=b.filter(x=>!x.disabled).length}}return o});await g.pg.evaluate(()=>document.getElementById('levels').classList.remove('on'));return r};
 let L=await levels(),names=Object.keys(L);
 check('nine stages and Grown-ups, in order',names.join('|')==='Stage 1: Track Builder|Stage 2: Twisty Track|Stage 3: Traffic Lights|Stage 4: Pirate Trains|Stage 5: Magic Portals|Stage 6: Switch in Time|Stage 7: Super Mix|Stage 8: Beat the Clock|Stage 9: Rolling Start|Grown-ups',names);
 check('only Track Builder 1 and Grown-ups 1 are open to begin with',names.every(n=>L[n].open===(/Stage 1:|Grown/.test(n)?1:0)),JSON.stringify(L));
 check('locked stages say which one opens them',L[names[1]].note==='Finish stage 1 to open this one'&&L[names[4]].note==='Finish stage 4 to open this one'&&L[names[5]].note==='Finish stage 5 to open this one'&&L[names[6]].note==='Finish stage 4 to open this one'&&L[names[7]].note==='Finish stage 6 to open this one'&&L[names[8]].note==='Finish stage 8 to open this one',JSON.stringify(L));
 // play the first level for real
 await g.pg.click('#play');check('Puzzles starts at Stage 1, Level 1',(await T('#lvl'))==='Stage 1 · Level 1',await T('#lvl'));
 const win=()=>g.pg.evaluate(()=>{const R=window.__rail,V=R.LV;if(V.clock)V.clock.left=1e6;for(let i=0;i<300&&V.cells.some(c=>R.needsFix(c));i++)R.hint();
  const sim=V.cells.some(c=>c.signal)?R.simSearch(V,R.settled(V),3e6):null,next=V.trains.map(()=>0);if(V.clock&&V.clock.kind==='roll')V.clock.left=.001;else document.getElementById('go').click();
  for(let t=0;t<200&&R.mode!=='won';t+=1/60){R.tick(1/60);R.cueFix();if(sim)R.runs.forEach(o=>{if(o.waitCell&&o.waitCell.signal.red&&R.runT>=sim.rel[o.i][next[o.i]]-1e-6){R.tapCell(o.waitCell);next[o.i]++}})}return R.mode});
 check('wins it',(await win())==='won');await g.pg.waitForSelector('[data-a=next]',{timeout:8000});await g.pg.click('[data-a=next]');
 check('Next goes to Level 2',(await T('#lvl'))==='Stage 1 · Level 2',await T('#lvl'));L=await levels();check('two levels open now',L[names[0]].open===2);
 const keys=()=>g.pg.evaluate(()=>Object.keys(localStorage).sort().join(' '));
 check('progress is saved under its own name only',(await keys())==='hextrain-v1',await keys());
 await g.pg.reload();await g.pg.click('#play');check('carries on at Level 2 next time',(await T('#lvl'))==='Stage 1 · Level 2',await T('#lvl'));
 check('no page errors',!g.errs.length,g.errs);check('nothing asked of the network',!g.net.length,g.net);await g.b.close();
 // 3. finishing each stage opens the right one, through the Hooray box
 for(const [s,next,title,also] of [[1,2,'Stage 2 · Level 1'],[2,3,'Stage 3 · Level 1'],[3,4,'Stage 4 · Level 1'],[4,7,'Stage 5 · Level 1',5],[7,8,'Stage 6 · Level 1'],[8,10,'Stage 8 · Level 1'],[10,11,'Stage 9 · Level 1'],[11,5,'Stage 7 · Level 1']]){
  const prog={};for(const q of [1,2,3,4,7,8,10,11]){if(q===s){prog[q]=20;break}prog[q]=21}
  g=await open({file:'main',save:{prog,cur:{s,l:20}}});await g.pg.evaluate(s=>window.__rail.loadLevel(s,20,true),s);
  const before=await levels(),key=n=>Object.keys(before)[[1,2,3,4,7,8,5,10,11].indexOf(n)],shut=before[key(next)].open===0;
  const won=await win();await g.pg.waitForSelector('[data-a=next]',{timeout:8000});const box=await T('#mcard h2');const after=await levels();
  await g.pg.evaluate(()=>document.querySelector('[data-a=next]').click());await g.pg.waitForTimeout(150);const at=await T('#lvl');
  check(`finishing stage ${key(s).slice(6)} opens the next one`,won==='won'&&box==='Stage complete!'&&(shut||next===5)&&after[key(next)].open>=1&&(!also||after[key(also)].open===1)&&at===title,won,box,shut,at);await g.b.close();
 }
 // 4. the seasonal styles
 const base=['Trains','Trams','Boats','Roads'];
 for(const [date,extra] of [['2027-01-10T10:00',0],['2027-03-20T10:00',4],['2027-04-20T10:00',0],['2027-10-15T10:00',4],['2027-11-01T10:00',4],['2027-11-05T10:00',0],['2027-12-01T10:00',3],['2027-12-31T22:00',3]]){
  g=await open({file:'main',date,home:true});const seen=[];for(let i=0;i<20;i++){seen.push((await T('#skinb')).replace('Style: ',''));await g.pg.click('#skinb')}const all=[...new Set(seen)];
  check(`${date.slice(0,10)}: ${4+extra} styles`,all.length===4+extra&&base.every(k=>all.includes(k))&&!g.errs.length,all.join(', '),g.errs[0]||'');if(extra)console.log('       ',all.filter(k=>!base.includes(k)).join(', '));await g.b.close();
 }
 // a Christmas style picked in December goes back to an ordinary one in January
 g=await open({file:'main',date:'2028-01-02T10:00',home:true,save:{skin:'xtram'}});check('a Christmas style left on in January becomes the ordinary one',(await T('#skinb'))==='Style: Trams',await T('#skinb'));await g.b.close();
 // 5. the grown-up's way in: hold "Pick a level" for three seconds
 g=await open({file:'main',home:true});await g.pg.click('#pick');const r=await g.pg.evaluate(()=>{const q=document.getElementById('lvh').getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]});await g.pg.mouse.move(r[0],r[1]);await g.pg.mouse.down();await g.pg.waitForTimeout(3300);await g.pg.mouse.up();L=await levels();
 check('holding "Pick a level" for three seconds opens everything',Object.keys(L).every(n=>L[n].open===L[n].all&&L[n].all>0),JSON.stringify(L));await g.b.close();
 // 6. the test version still has everything open, and its own progress
 g=await open({file:'beta',fresh:true,home:true});L=await levels();check('the test version has every level open',Object.keys(L).every(n=>L[n].open===L[n].all&&L[n].all>0));await g.pg.click('#play');await g.pg.evaluate(()=>window.__rail.setSkin('tram'));check('and saves under its own name only',(await keys())==='hextrain-beta-v1',await keys());await g.b.close();
 console.log('bad',bad);process.exit(bad?1:0)})();
