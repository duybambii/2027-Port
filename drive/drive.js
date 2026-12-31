{
const $=s=>document.querySelector(s),B=document.body,panel=$('#panel'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a),0,1),mod=(a,n)=>(a%n+n)%n;
const io3=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out3=t=>1-(1-t)**3,outX=t=>t>=1?1:1-2**(-10*t);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- sound: small synthesised mechanical parts ---------- */
let ac,soundOn=true;
const wake=()=>{try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}};
addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);
let lastClick=0;
function nav(){ // a soft key press: a hair of filtered noise over a short, low knock
  const T=performance.now();if(!soundOn||!ac||ac.state!=='running'||T-lastClick<140)return;lastClick=T;
  const t=ac.currentTime,n=ac.sampleRate*.012|0,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n)**4;
  const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),k=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=2100;q.Q.value=.9;g.gain.value=.11;s.connect(q).connect(g).connect(ac.destination);s.start(t);
  o.frequency.setValueAtTime(210,t);o.frequency.exponentialRampToValueAtTime(120,t+.03);k.gain.setValueAtTime(.05,t);k.gain.exponentialRampToValueAtTime(.0004,t+.04);o.connect(k).connect(ac.destination);o.start(t);o.stop(t+.05)}
$('#sound').onclick=e=>{soundOn=!soundOn;e.currentTarget.setAttribute('aria-pressed',soundOn);nav()};


/* ---------- state ---------- */
const card=$('#card'),page=$('#page'),doc=$('#doc'),index=$('#index'),floor=$('#floor'),small=()=>innerWidth<=860;
let ready=false,paged=false,dir=0,file=0,active=null,dirty=true,touched=false,dialTurn=0,flipped=false,yaw=0,yawTo=0,pitch=0,mouse={x:0,y:0},down=null,moved=0,dialDrag=null,muteScroll=0;
// what makes the drive feel alive: disk speed, swipe, layers, cable, sleep
let rpm=0,push=0,menu=false,menuI=0,over=null,openV=0,openTo=0,hot=null,cut=0,cutTo=0,off=false,mountAt=-1e9,napping=false,nap=0,napV=0,bob=0,lastMove=performance.now(),tau=260,vel=0,lastX=0,shake=-1e9;
const peelTo={};let local=()=>null;
/* ---------- memory: what this browser saw last time ---------- */
let mem={};try{mem=JSON.parse(localStorage.getItem('jdn-drive'))||{}}catch{}mem.read=mem.read||{};mem.tried=mem.tried||{};
const store=()=>{try{localStorage.setItem('jdn-drive',JSON.stringify(mem))}catch{}},since=mem.last;
const ago=ms=>{const m=ms/6e4;if(m<1)return'moments ago';if(m<60)return(m|0)+' minute'+(m<2?'':'s')+' ago';if(m<1440)return(m/60|0)+' hour'+(m<120?'':'s')+' ago';return m<2880?'yesterday':(m/1440|0)+' days ago'};
const lastSeen=since?'Last mounted '+ago(Date.now()-since):'First time mounted';mem.last=Date.now();store();
const tried=()=>{};
function alive(){lastMove=performance.now();if(napping){napping=false;dirty=true}}
for(const n of['pointermove','pointerdown','wheel','keydown','touchmove'])addEventListener(n,alive,{passive:true,capture:true});
const rev=(d,most=1)=>{if(off||still)return;rpm=clamp(rpm+Math.abs(d)*.0009,0,most);push=clamp(push+d*.012,-1.6,1.6);if(rpm>.45)tried('scroll')};
const slug=x=>x.id||x.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-'),nick=x=>x.short||x.name;
const two=s=>esc(s).replace(/\*(.+?)\*/g,'<b>$1</b>');

/* ---------- pages ---------- */
const shotTag=(o,name)=>o.video?`<video class="${o.fit||''}" src="media/${o.src}.mp4" poster="media/${o.src}.jpg" muted loop playsinline preload="none" aria-label="${esc(o.alt||name)}"></video>`:`<img src="media/${o.src}.jpg" loading="lazy" alt="${esc(o.alt||name)}">`;
const shots=x=>x.src?[{src:x.src,video:x.video,ar:x.ar||1.42},...(x.more||[])]:[];
let navH=0,navAt=null;
function draw(){
  const f=FOLDERS[dir];
  index.innerHTML=`<div class="list">${FOLDERS.map((d,i)=>`<a class="sec${i===dir?' on':''}" href="#${d.id}" ${i===dir?'aria-current="page"':''}><i></i><span>${esc(d.name)}</span></a>${i===dir?d.files.map((x,j)=>`<a class="sub" href="#${d.id}/${slug(x)}" data-i="${j}"><i></i><span>${esc(nick(x))}</span></a>`).join(''):''}`).join('')}</div>`;navH=index.firstChild.offsetHeight;
  doc.innerHTML=`<div class="hd"><button class="back" aria-label="Back to the drive">${arrow}</button><h1>${esc(f.name==='Work'?'Projects and work':f.name)}</h1></div>`+(f.files.length?'':`<section class="file"><h2>No entries yet</h2><p class="one">This folder is mounted and waiting for its first piece of writing.</p></section>`)+f.files.map((x,i)=>{
    const m=shots(x),cards=[];m.forEach((o,j)=>{cards.push(`<li class="shot" style="--ar:${o.ar||1.42}">${shotTag({...o,fit:x.id==='dial'?'fit':''},x.name)}</li>`);
      if(j===0&&x.stats?.length)cards.push(`<li class="facts"><dl>${x.stats.map(([a,b])=>`<div><dt>${esc(b)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl></li>`)});
    if(m.length){if(x.text)cards.push(`<li class="words">${x.text.map(t=>`<p>${esc(t)}</p>`).join('')}</li>`);if(x.url)cards.push(`<li class="more"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.cta)}<b aria-hidden="true">↗</b></a></li>`)}
    const few=cards.length<4&&!small();if(few)cards.push(...cards.splice(0,1)); // a short gallery ends on its picture, so that is what bends into the glass
    return`<section class="file" data-i="${i}" style="--r:${Math.min(i,2)}"><div class="cap"><h2>${esc(x.meta?x.name:x.title)}</h2>${x.meta?`<p class="one">${esc(x.title)}. <span>${esc(x.meta)}.</span></p>`:''}</div>${m.length?`<div class="bow"><ul class="strip${few?' few':''}" tabindex="0" aria-label="${esc(x.name)} gallery">${cards.map((c,j)=>c.replace('<li ',`<li data-j="${j}" `)).join('')}</ul><div class="melt" aria-hidden="true"><i></i><i></i><i></i></div></div>`:`<div class="cap">${(x.text||[]).map(t=>`<p class="txt">${esc(t)}</p>`).join('')}${x.todo?`<p class="todo">${esc(x.todo)}</p>`:''}${x.url?`<a class="go" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.cta)}</a>`:''}</div>`}</section>`}).join('');
  bow();play.disconnect();doc.querySelectorAll('video').forEach(v=>play.observe(v));doc.querySelectorAll('.strip').forEach(s=>{let L=0;s.addEventListener('scroll',()=>{bend(s);rev(s.scrollLeft-L,.7);L=s.scrollLeft;reading()},{passive:true});drag(s);bend(s)});mark(file,true);setTimeout(reading,still?60:900);
}
const arrow='<svg viewBox="0 0 24 24"><path d="M14.500 6l-6 6 6 6"/></svg>';
function bend(s){ // cards swing towards you as they reach the edge of the page, harder and harder
  const W=s.clientWidth;if(!W)return;const X=s.scrollLeft,most=bowed?20:40;for(const c of s.children){const u=(c.offsetLeft-X)/W,k=still||small()?0:clamp((u-.4)/.6,0,1)**1.4;c.style.setProperty('--b',(-most*k).toFixed(2)+'deg')}}
// The last stretch of every gallery is bent like a lens. A picture of how far to move each pixel drives an SVG filter, so photos, videos and text all curve together.
// Safari is too slow at this, so there the cards only swing.
const bowed=!/^((?!chrome|chromium|android|crios).)*safari/i.test(navigator.userAgent);
const bowS=document.createElementNS('http://www.w3.org/2000/svg','svg');bowS.setAttribute('width',0);bowS.setAttribute('height',0);bowS.style.position='absolute';bowS.setAttribute('aria-hidden','true');B.append(bowS);let bowKey='';
function bow(){const s=doc.querySelector('.bow');if(!s||!bowed||small()){B.classList.remove('bent');return}const W=s.offsetWidth,H=s.offsetHeight,key=W+'x'+H;B.classList.add('bent');if(key===bowKey||!W)return;bowKey=key;
  // eight bits are too coarse for a smooth curve, so a second picture carries what the first one rounds away
  const S=200,Q=S/255,make=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');return{c,g,I:g.createImageData(W,H)}},A=make(),F=make(),put=(i,k,v)=>{const q=Math.round(127.5+v/Q);A.I.data[i+k]=q;F.I.data[i+k]=127.5+(v-(q-127.5)*Q)/2*255};
  for(let x=0;x<W;x++){const t=clamp((x/W-.68)/.32,0,1),m=1+.45*t**2,dx=-58*t**2;for(let y=0;y<H;y++){const i=(y*W+x)*4;put(i,0,dx);put(i,1,(y-H/2)*(1/m-1));A.I.data[i+3]=F.I.data[i+3]=255}}
  for(const o of[A,F])o.g.putImageData(o.I,0,0);const im=(o,r)=>`<feImage href="${o.c.toDataURL()}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" result="${r}"/>`,mv=(a,b,s)=>`<feDisplacementMap in="${a}" in2="${b}" scale="${s}" xChannelSelector="R" yChannelSelector="G"`;
  bowS.innerHTML=`<filter id="bow" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">${im(A,'a')}${im(F,'f')}${mv('SourceGraphic','a',S)} result="b"/>${mv('b','f',2)}/></filter>`}
addEventListener('resize',()=>setTimeout(bow,60));$('#panel').addEventListener('transitionend',e=>{if(e.target===panel&&paged){bow();doc.querySelectorAll('.strip').forEach(bend)}});
let pulled=false;function drag(s){let x=null,l=0,v=0,id=0;s.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;v=0;pulled=false;cancelAnimationFrame(id)});
  addEventListener('pointermove',e=>{if(x===null||!s.isConnected)return;const d=e.clientX-x;if(Math.abs(d)>3||pulled){if(!pulled){pulled=true;s.classList.add('drag')}s.scrollLeft-=d;v=d;x=e.clientX}});
  addEventListener('pointerup',()=>{if(x===null)return;x=null;const f=()=>{v*=.93;s.scrollLeft-=v;if(Math.abs(v)>.5)id=requestAnimationFrame(f);else s.classList.remove('drag')};f()});s.addEventListener('dragstart',e=>e.preventDefault());s.addEventListener('click',e=>{if(pulled){e.preventDefault();pulled=false}},true)}
const play=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!still?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.35});
function mark(i,quiet){ // highlight the file being read, on the index and on the drive
  const ch=i!==file;file=i;dirty=true;if(ch&&!quiet){dialTurn+=Math.PI/8}
  index.querySelectorAll('.sub').forEach((a,j)=>{a.classList.toggle('on',j===i);j===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
}
// how much of each case study has been read: half scrolling past it, half its gallery
const keyOf=i=>FOLDERS[dir].id+'/'+slug(FOLDERS[dir].files[i]),readOf=i=>mem.read[keyOf(i)]||0;
function reading(){if(!paged)return;const top=panel.getBoundingClientRect().top,H=panel.clientHeight,end=panel.scrollTop+H>=panel.scrollHeight-4;
  doc.querySelectorAll('.file[data-i]').forEach((e,i)=>{const r=e.getBoundingClientRect(),s=e.querySelector('.strip'),room=s?s.scrollWidth-s.clientWidth:0,v=end?1:clamp((top+H*.8-r.top)/Math.max(1,Math.min(r.height,H*.8)),0,1),p=room>40?v*.25+clamp(s.scrollLeft/room,0,1)*.75:v,was=readOf(i);
    if(p>was+.004){const n=p>.985?1:p;mem.read[keyOf(i)]=n;dirty=true;clearTimeout(reading.t);reading.t=setTimeout(store,400)}})}
let lastTop=0;panel.addEventListener('scroll',()=>{const y=panel.scrollTop;rev((y-lastTop)*1.3);lastTop=y;reading()},{passive:true});
panel.addEventListener('scroll',()=>{if(!paged||performance.now()<muteScroll)return;const y=panel.clientHeight*.4,s=[...doc.querySelectorAll('.file')];let i=0;const top=panel.getBoundingClientRect().top;s.forEach((e,j)=>{if(e.getBoundingClientRect().top-top<y)i=j});if(s.length&&i!==file)mark(i)},{passive:true});
function jump(i,smooth=true){const e=doc.querySelector(`.file[data-i="${i}"]`);if(!e)return;mark(i);muteScroll=performance.now()+(smooth&&!still?850:80);
  const to=i===0?0:e.offsetTop-(small()?14:Math.min(90,panel.clientHeight*.1)),from=panel.scrollTop,t1=performance.now(),d=smooth&&!still?800:1;cancelAnimationFrame(jump.r);const f=n=>{const k=seg(n,t1,t1+d);panel.scrollTop=lerp(from,to,io3(k));if(k<1)jump.r=requestAnimationFrame(f)};jump.r=requestAnimationFrame(f)}
panel.addEventListener('wheel',()=>{cancelAnimationFrame(jump.r);muteScroll=0},{passive:true});panel.addEventListener('touchstart',()=>{cancelAnimationFrame(jump.r);muteScroll=0},{passive:true});

const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));let trip=0;
async function route(){ // one place decides what is on screen, from the address
  const[a,b]=location.hash.slice(1).split('/'),d=FOLDERS.findIndex(f=>f.id===a),k=++trip;hide();setMenu(false);
  if(d<0){if(!paged)return;if(flipped)turn(false);dialTurn-=Math.PI*1.5;B.classList.add('leaving');await wait(160);if(k!==trip)return;B.classList.remove('paged');btn.me?.setAttribute('aria-label',spot('me').label);paged=false;dirty=true;await wait(420);if(k!==trip)return;page.hidden=index.hidden=true;panel.scrollTop=0;B.classList.remove('leaving');return}
  const i=Math.max(0,FOLDERS[d].files.findIndex(x=>slug(x)===b));
  if(paged&&d===dir){jump(i);return}
  if(off)replug();setOpen(0);
  touched=true;if(flipped)turn(false);
  if(!paged){dir=d;file=i;paged=true;dirty=true;dialTurn+=Math.PI*1.5;B.classList.add('leaving');await wait(240);if(k!==trip)return;
    page.style.setProperty('--d',still?'0s':'.22s');page.hidden=index.hidden=false;draw();B.classList.add('fresh');panel.scrollTop=0;B.classList.add('paged');btn.me?.setAttribute('aria-label','Back to the home page');B.classList.remove('leaving');await wait(1500);B.classList.remove('fresh')}
  else{nav();B.classList.add('swap');dir=d;file=i;dirty=true;dialTurn+=Math.PI;await wait(190);if(k!==trip)return;page.style.setProperty('--d','0s');draw();panel.scrollTop=0;B.classList.remove('swap');await wait(450)}
  if(k===trip){if(i)jump(i);doc.focus({preventScroll:true})}
}
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
addEventListener('hashchange',()=>ready&&route());
doc.addEventListener('click',e=>{if(e.target.closest('.back')){nav();go('drive')}});
index.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;nav();if(menu)setMenu(false);if(a.getAttribute('href')===location.hash){e.preventDefault();jump(+a.dataset.i||0)}});
function setMenu(v){menu=v;menuI=dir;over=null;dirty=true} // the section list, opened over the page you are on
function step(n){touched=true;dirty=true;dialTurn+=n*Math.PI/8;nav();if(menu){menuI=mod(menuI+n,FOLDERS.length);return}if(!paged){hide();dir=mod(dir+n,FOLDERS.length);file=0;return}
  const L=FOLDERS[dir].files.length,k=file+n;if(k>=0&&k<L)jump(k);else go(FOLDERS[mod(dir+n,FOLDERS.length)].id)}
/* ---------- pull to open: six layers, one section each ---------- */
const lays=$('#layers');lays.innerHTML=FOLDERS.map((f,i)=>`<button data-l="${i}"><i></i><b>${esc(f.name)}</b></button>`).join('');const layB=[...lays.children];
function setOpen(v){if(v&&(paged||off||!ready))return;if(v&&!openTo){tried('open')}openTo=v;if(v&&flipped)turn(false);hide();hot=null;lays.hidden=!v;B.classList.toggle('open',!!v);$('#open').setAttribute('aria-pressed',!!v);dirty=true}
$('#open').onclick=()=>setOpen(openTo?0:1);
const heat=i=>{if(hot===i)return;hot=i;layB.forEach((b,j)=>b.classList.toggle('on',i===j))};
lays.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b)heat(+b.dataset.l)});lays.addEventListener('pointerleave',()=>heat(null));lays.addEventListener('focusin',e=>heat(+e.target.dataset.l));lays.addEventListener('focusout',()=>heat(null));
lays.addEventListener('click',e=>{const b=e.target.closest('button');if(b){nav();go(FOLDERS[+b.dataset.l].id)}});
/* ---------- the cable ---------- */
const gone=$('#gone');
function unplug(){if(off||paged)return;off=true;cutTo=.8;setOpen(0);hide();rpm*=.5;shake=performance.now();gone.hidden=false;B.classList.add('off');$('#home').inert=true;tried('unplug');dirty=true}
function replug(){if(!off)return;off=false;cutTo=0;mountAt=performance.now()+(still?-9e9:160);setTimeout(()=>{shake=performance.now();rpm=.9},still?0:160);gone.hidden=true;B.classList.remove('off');$('#home').inert=false;dirty=true}
$('#replug').onclick=replug;
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!ready)skip();else if(active)hide();else if(openTo)setOpen(0);else if(paged)go('drive')});

/* ---------- physical hotspots ---------- */
const SX=0,SY=1.04,SW=3.7,CW=1024,CH=918,SH=SW*CH/CW,rowY=i=>150+i*122;
const SPOTS=[{id:'hdr',label:'Back to all folders',x:SX,y:SY+SH/2-75/CH*SH,w:SW-.1,h:130/CH*SH,r:0,side:'f'},
 ...[0,1,2,3,4,5].map(i=>({id:'row'+i,row:i,label:'',x:SX,y:SY+SH/2-(rowY(i)+58)/CH*SH,w:SW-.16,h:118/CH*SH,r:0,side:'f'})),
 {id:'dial',label:'Dial. Drag to turn, press to open',x:-1.05,y:-1.68,w:1.14,h:1.14,r:0,side:'f',z:.62},
 {id:'prev',label:'Previous',x:.14,y:-1.2,w:.44,h:.44,r:0,side:'f'},{id:'next',label:'Next',x:.72,y:-1.2,w:.44,h:.44,r:0,side:'f'},
 {id:'plug',label:'USB-C cable. Pull to unplug',x:.1,y:-3.36,w:.95,h:.8,r:0,side:'f',z:0},
 ...STICKERS.map(s=>({...s,label:(s.id==='cloud'?'':'Fun fact: ')+s.say.replace(/\*/g,''),card:1}))];
const spots=$('#spots');spots.innerHTML=SPOTS.map(s=>`<button data-s="${s.id}" aria-label="${esc(s.label)}"></button>`).join('');
const btn=Object.fromEntries([...spots.children].map(b=>[b.dataset.s,b])),spot=id=>SPOTS.find(s=>s.id===id),press={},art={};
const rowFor=i=>paged&&!menu?FOLDERS[dir].files[i]:FOLDERS[i];
function relabel(){for(let i=0;i<6;i++){const x=rowFor(i);btn['row'+i].hidden=!x;if(x)btn['row'+i].setAttribute('aria-label','Open '+(x.name))}btn.hdr.hidden=!paged;btn.hdr.setAttribute('aria-label',menu?'Back to the start':'All sections')}

/* ---------- hover cards ---------- */
// live weather for the cloud sticker. If it can't be reached, the card shows the time alone.
let sky=null;const SKY=[[0,'clear'],[2,'partly cloudy'],[3,'cloudy'],[48,'foggy'],[57,'drizzling'],[67,'raining'],[77,'snowing'],[82,'showery'],[86,'snowing'],[99,'stormy']];
async function weather(){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PLACE.lat}&longitude=${PLACE.lon}&current=temperature_2m,weather_code&temperature_unit=fahrenheit`);if(!r.ok)return;const c=(await r.json()).current;if(!Number.isFinite(c?.temperature_2m))return;sky={t:Math.round(c.temperature_2m),is:(SKY.find(k=>c.weather_code<=k[0])||SKY[2])[1]};if(active==='cloud'&&!peelTo.cloud){active=null;show('cloud')}}catch{}}
setTimeout(weather,1500);setInterval(weather,9e5);
let cyc;const drv='<svg viewBox="0 0 18 18"><path d="M3 1h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm1 3v6h10V4zm1 8.500v2h2v-2z" fill-rule="evenodd"/></svg>';
function clock(){
  const n=new Date(new Date().toLocaleString('en-US',{timeZone:STATUS.zone})),h=n.getHours()+n.getMinutes()/60,R=(a,x,y1,y2,w,c)=>`<path d="M50 ${y1}V${y2}" transform="rotate(${a} 50 50)" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,X=4+h/24*192,C=x=>30-22*Math.exp(-(((x-104)/42)**2));
  let t='';for(let i=0;i<60;i++)t+=R(i*6,0,6,i%5?10:15,i%5?.7:1.7,i%5?'#77777b':'#fff');let p='';for(let x=2;x<=198;x+=4)p+=(p?'L':'M')+x+' '+C(x).toFixed(1);
  return`<div class="fact"><div class="tile"><svg viewBox="0 0 100 100" width="126"><g fill="#fff" font-size="12" font-weight="600" text-anchor="middle"><text x="50" y="30">12</text><text x="77" y="54.500">3</text><text x="50" y="80">6</text><text x="23" y="54.500">9</text><text x="50" y="66" font-size="7" fill="#a0a0a4">Pacific</text></g>${t}${R(h*30,0,50,29,3.4,'#fff')}${R(n.getMinutes()*6,0,50,16,2.4,'#fff')}<g>${still?'':`<animateTransform attributeName="transform" type="rotate" from="${n.getSeconds()*6} 50 50" to="${n.getSeconds()*6+360} 50 50" dur="60s" repeatCount="indefinite"/>`}${R(still?n.getSeconds()*6:0,0,58,11,1,'#ff9cc6')}</g><circle cx="50" cy="50" r="2.600" fill="#171717" stroke="#ff9cc6" stroke-width="1.500"/></svg></div><div><p><b>${n.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</b> in ${esc(PLACE.name)}.${sky?` It's <b>${sky.t}°F</b> and ${sky.is}.`:''}</p><svg class="day" viewBox="0 0 200 44"><path d="M0 26H200" stroke="#3b3b3e"/><path d="${p}" fill="none" stroke="#8d8d91" stroke-width="2"/><circle cx="${X}" cy="${C(X)}" r="5" fill="#ff9cc6"/></svg></div></div>`}
let later;
function peek(f){
  const pill=`<div class="pill">${drv}<span>jdn/<b>${esc(f.id)}</b></span></div>`,t=f.files.filter(x=>x.src).slice(0,4);
  if(t.length<2)return`<div class="peek short">${pill}<p class="note">${two(f.id==='contact'?'Plug in and *say hello*.':f.id==='journal'?'Writing and observations. *No entries yet.*':f.note)}</p></div>`;
  return`<div class="peek">${pill}${t.map((x,i)=>`<figure data-k="${i}"><img src="media/${x.src}.jpg" alt=""><figcaption>${esc(nick(x))}</figcaption></figure>`).join('')}</div>`}
function shuffle(k){const F=[...card.querySelectorAll('figure')],n=F.length;F.forEach((e,i)=>{const p=mod(i-k,n);e.dataset.p=p===0?'0':p===1?'1':p===n-1?'-1':'x'})}
function show(id){
  if(active===id)return;const s=spot(id);clearTimeout(later);if(s.row!=null){if(paged||!HOVER_CARDS)return hide();if(nap>.3){later=setTimeout(()=>over===s.row&&show(id),250);return}}if(active&&active!==id)peelTo[active]=0;active=id;clearInterval(cyc);
  B.classList.toggle('peeking',s.row!=null);card.innerHTML=s.row!=null?peek(FOLDERS[s.row]):under(s)||(id==='cloud'?clock():'')||`<div class="fact"><div class="tile">${s.photo?`<img src="media/${s.photo}.jpg" alt="">`:`<img class="st" src="${art[id]}" alt="">`}</div><p>${two(s.say)}<small>${id==='me'&&paged?'Click to go home':'Peel it'}</small></p></div>`;

  if(card.querySelector('figure')){let k=0;shuffle(0);if(!still)cyc=setInterval(()=>shuffle(++k),1500)}
  card.hidden=false;card.classList.remove('in');seat=null;void card.offsetWidth;place();card.classList.add('in');dirty=true}
const under=s=>peelTo[s.id]?`<div class="fact found"><div class="tile"><img class="${s.photo2?'':'st'}" src="${s.photo2?`media/${s.photo2}.jpg`:art[s.id]}" alt=""></div><div><p>${two(s.under)}</p>${s.list?`<ul>${s.list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div></div>`:'';
function hide(){if(active&&peelTo[active]&&!(down&&down.k==='peel'))peelTo[active]=0;active=null;clearInterval(cyc);clearTimeout(later);card.hidden=true;B.classList.remove('peeking');dirty=true}
let seat=null,place=()=>{};const pts={};
let lastType='mouse',wasOpen=false;
spots.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(!b||e.pointerType!=='mouse'||down||dialDrag||!ready||off||openTo)return;const s=spot(b.dataset.s);touched=true;dirty=true;over=s.row??null;if(s.row!=null&&!paged){dir=s.row;show(s.id)}else if(s.card)show(s.id);else hide()});
spots.addEventListener('pointerout',e=>{over=null;dirty=true;if(e.pointerType==='mouse'&&!down&&!peelTo[active]&&!e.relatedTarget?.closest?.('#spots'))hide()});
spots.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;const s=spot(e.target.dataset.s);if(s.row!=null&&!paged){touched=true;dir=s.row}if(s.row!=null||s.card)show(s.id)});spots.addEventListener('focusout',hide);
const angle=e=>{const r=btn.dial.getBoundingClientRect();return Math.atan2((e.clientY-r.top-r.height/2)*r.width/r.height,e.clientX-r.left-r.width/2)};
spots.addEventListener('pointerdown',e=>{lastType=e.pointerType;moved=0;wasOpen=active===e.target.dataset.s;if(e.target===btn.dial){dialDrag={a:angle(e),sum:0};btn.dial.setPointerCapture(e.pointerId)}else grab(e,e.target.dataset.s)});
btn.dial.addEventListener('pointermove',e=>{if(!dialDrag)return;const a=angle(e);let d=a-dialDrag.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;dialDrag.a=a;dialDrag.sum+=d;moved+=Math.abs(d)*30;while(Math.abs(dialDrag.sum)>.42){const n=Math.sign(dialDrag.sum);dialDrag.sum-=n*.42;step(n)}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{dialDrag=null;drop(e);down=null;floor.classList.remove('drag')});
let wheelSum=0;addEventListener('wheel',e=>{if(!ready||e.target.closest?.('#panel'))return;e.preventDefault();rev(e.deltaY);if(off||openTo)return;if(e.target===btn.dial||!paged){wheelSum+=e.deltaY;dialTurn+=e.deltaY*.002;if(Math.abs(wheelSum)>150){step(Math.sign(wheelSum));wheelSum=0}}else{muteScroll=0;cancelAnimationFrame(jump.r);panel.scrollTop+=e.deltaY}},{passive:false});
spots.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||(moved>7&&e.detail)||!ready)return;const s=spot(b.dataset.s);press[s.id]=performance.now();
  if(s.id==='plug')return off?replug():unplug();if(off)return;
  if(s.id==='prev'||s.id==='next'){nav();return off?0:step(s.id==='next'?1:-1)}
  if(s.id==='hdr'){nav();const at=e.detail?hitX():null;return menu||(paged&&at!=null&&at<faceTo)?go('drive'):setMenu(true)}
  if(s.id==='dial'){nav();return paged?menu?pick(menuI):setMenu(true):go(FOLDERS[dir].id)}
  if(s.id==='me'&&paged){nav();return go('drive')} // the face is the way home from any open page
  if(s.card)return wasOpen&&lastType!=='mouse'?hide():show(s.id);
  nav();paged?menu?pick(s.row):jump(s.row):go(FOLDERS[s.row].id)});
function pick(i){const same=i===dir;setMenu(false);if(!same)go(FOLDERS[i].id)}

/* ---------- drag to turn, flip to the back ---------- */
function turn(b){tau=260;flipped=b;const base=Math.round((yawTo-(b?0:Math.PI))/(2*Math.PI))*2*Math.PI;yawTo=b?base+Math.PI+.72:base+(yawTo>base+Math.PI?2*Math.PI:0);pitch=0;hide();0}
$('#flip').onclick=()=>turn(!flipped);
// where you grab decides what moves: glass swipes, metal turns, stickers peel, the cable pulls
function grab(e,id){if(!ready)return;const s=id&&spot(id);down={t0:e.timeStamp,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.pointerType,id,k:null,at:s&&(s.row!=null||id==='hdr')?'glass':id==='plug'?'plug':s?.peel?'peel':onGlass(e)?'glass':'metal',o0:openTo};if(s?.peel){down.p={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1};down.g=local(down.p,0,s);if(!down.g)down.at='metal'}vel=0;lastX=e.timeStamp;moved=0;floor.classList.add('drag')}
let hitX=()=>null;const faceTo=256;let onGlass=()=>false,scale=100;let hand=0,poke=-1e9;const from={x:0,y:0};for(const n of['pointerdown','pointermove'])addEventListener(n,e=>{poke=performance.now();from.x=e.clientX/innerWidth*2-1;from.y=e.clientY/innerHeight*2-1},{passive:true,capture:true});
function pull(e){const D=down,dx=e.clientX-D.x,dy=e.clientY-D.y,X=e.clientX-D.x0,Y=e.clientY-D.y0,n=e.timeStamp;D.x=e.clientX;D.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved<=7&&!D.k)return;
  if(!D.k){hide();const side=Math.abs(X)>Math.abs(Y);
    D.k=openTo?'open':D.at==='plug'||(off&&D.at==='plug')?'plug':off?'turn':D.at==='peel'?'peel':side?(D.at==='glass'&&!flipped?'hand':'turn'):paged||flipped?'turn':'open';if(D.k==='peel'){peelTo[D.id]=0}}
  if(D.k==='turn'){tau=60;yawTo+=dx*.0085;pitch=clamp(pitch+dy*.004,-.4,.4);const dt=Math.max(4,n-lastX);vel=vel*.6+dx*.0085/dt*.4;lastX=n;flipped=Math.cos(yawTo-.36)<0}
  else if(D.k==='hand')hand=Math.tanh(X/scale/1.6)
  else if(D.k==='open'){openV=openTo=clamp(D.o0-Y/(innerHeight*.3),.001,1);if(lays.hidden){lays.hidden=false;B.classList.add('open')}}
  else if(D.k==='plug'){cut=cutTo=clamp((off?.8:0)+Y/scale,0,1.1);if(!off&&cut>.42)unplug(),cutTo=cut;else if(off&&cut<.2){replug();down=null}}
  else if(D.k==='peel')D.p={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1}
}
function drop(e){const D=down;if(!D||!D.k)return;const n=e.timeStamp;
  if(D.k==='turn'){if(n-lastX>130)vel=0;tau=260;if(Math.abs(vel)>.0022){ // a flick keeps its weight, then lands on the other side
      const from=yaw,dirn=Math.sign(vel),was=D.f0,goal=yaw+vel*620,face=!D.back;let base=face?Math.PI+.72:0,k=Math.round((goal-base)/(2*Math.PI)),to=base+k*2*Math.PI;while((to-from)*dirn<1.2)to+=dirn*2*Math.PI;yawTo=to;flipped=face;tau=clamp((to-from)/vel,300,900);rpm=Math.max(rpm,.5);tried('flick')}
    else if(flipped)turn(true)}
  else if(D.k==='hand'){const X=e.clientX-D.x0,far=Math.abs(X)/scale,quick=far/Math.max(1,n-D.t0)>.0038;if(e.type!=='pointercancel'&&(far>.55||(quick&&far>.15)))step(-Math.sign(X))}
  else if(D.k==='open')setOpenFrom(D.o0);
  else if(D.k==='plug'){if(!off)cutTo=0;else cutTo=.8}
  else if(D.k==='peel'){const f=peeled(D.id);if(f.part>.27){peelTo[D.id]=f.L;down=null;show(D.id)}}}
let peeled=()=>({part:0,L:0});
function setOpenFrom(o){const v=o?openTo>.8:openTo>.22;openTo=o?1:0;if(!v&&!o){openTo=.01}setOpen(v?1:0)}
floor.addEventListener('pointerdown',e=>{hide();grab(e);if(down)down.back=flipped});floor.addEventListener('click',()=>{if(openTo&&moved<=7)setOpen(0)});
spots.addEventListener('pointerdown',()=>{if(down)down.back=flipped});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mouse={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1};if(down)pull(e);else if(active&&peelTo[active]&&pts[active]){const p=pts[active],x=(p[0][0]+p[2][0])/2,y=(p[0][1]+p[2][1])/2;if(Math.hypot(e.clientX-x,e.clientY-y)>Math.max(130,Math.abs(p[1][0]-p[0][0])*1.3))hide()}});

// headline: parts of the sentence throw their pictures onto the page
const say=$('#home h1'),pop=$('#pop');let said=null;
function toss(ph){if(ph===said)return;said?.classList.remove('on');said=ph;$('#home').classList.toggle('tossed',!!ph);if(!ph){pop.classList.remove('in');return}
  // they hang from the bottom of that part's own little picture, and grow out of it
  ph.classList.add('on');const im=ph.querySelector('img'),H=$('#home').getBoundingClientRect();let t=0,l=0;for(let e=im;e&&e!==$('#home');e=e.offsetParent){t+=e.offsetTop;l+=e.offsetLeft}
  const names=ph.dataset.p.split(','),w=pop.offsetWidth,c=l+im.offsetWidth/2,x=clamp(c-w/2,12,Math.max(12,H.width-w-20)),top=t+im.offsetHeight*1.18+8;
  pop.classList.remove('in');pop.style.left=x+'px';pop.style.top=top+'px';pop.innerHTML=names.map((n,i)=>`<img src="media/${n}.jpg" alt="" style="--i:${i}">`).join('');
  [...pop.children].forEach(e=>{e.style.setProperty('--x',Math.round(c-x-e.offsetLeft-e.offsetWidth/2)+'px');e.style.setProperty('--y',Math.round(t+im.offsetHeight/2-top-e.offsetTop-e.offsetHeight/2)+'px')});void pop.offsetWidth;pop.classList.add('in')}
say.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')toss(e.target.closest('.ph'))});say.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')toss(null)});
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const p=e.target.closest?.('.ph');toss(p===said?null:p)});
say.addEventListener('pointermove',e=>{if(said&&!still){pop.style.setProperty('--mx',(e.clientX/innerWidth*4-1).toFixed(3));pop.style.setProperty('--my',(e.clientY/innerHeight*4-1).toFixed(3))}});
let t0=performance.now(),snapped,spun;
function boot(){if(off)replug();setOpen(0);mountAt=-1e9;ready=false;hide();B.classList.add('booting');yaw=yawTo=pitch=0;flipped=false;snapped=spun=false;t0=performance.now()}
function finish(){if(ready)return;ready=true;B.classList.remove('booting');lastMove=performance.now();dir=file=0;dirty=true;if(FOLDERS.some(f=>f.id===location.hash.slice(1).split('/')[0]))route()}
function skip(){t0=Math.min(t0,performance.now()-7000)}
$('#skip').onclick=skip;$('#replay').onclick=()=>{nav();if(!still)boot()};

/* ---------- 3D device ---------- */
async function build(){
const T=THREE,W=4.3,H=5.9,F=.36;
try{await Promise.race([Promise.all(['400 60px Barlow','800 60px Barlow','600 60px Barlow','600 60px Inter','500 60px Barlow'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))])}catch{}
const pics={};await Promise.all(STICKERS.filter(s=>s.img).map(s=>new Promise(r=>{const i=new Image;i.onload=()=>{pics[s.id]=i;r()};i.onerror=r;i.src=`media/${s.img}.webp`;art[s.id]=i.src})));
const R=new T.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
const aniso=R.capabilities.getMaxAnisotropy(),scene=new T.Scene(),cam=new T.PerspectiveCamera(22,1,1,100);cam.position.z=22;
// studio: dark room with softboxes, so the metal has something to reflect
{const env=new T.Scene();env.background=new T.Color(.2,.2,.21);
 const box=(x,y,z,w,h,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
 box(-9,1,3,4,10,3.4);box(8,2,5,2.2,11,4.2);box(-2,10,3,12,3,4.4);box(3,-8,5,8,2,1.1);box(-5.5,7,7,2.2,7,3);box(1.5,2,10,.8,12,1.6);
 const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(env,.025).texture;p.dispose()}
const key=new T.DirectionalLight(0xffffff,1.5);key.position.set(-4,7,9);scene.add(key);
const rig=new T.Group(),d=new T.Group();rig.add(d);scene.add(rig);

// six layers from the glass to the port. Parts are added to whichever one is current.
const L=[0,1,2,3,4,5].map(()=>{const g=new T.Group();d.add(g);return g});let into=L[0];
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,data)=>{const t=new T.CanvasTexture(c);t.anisotropy=aniso;if(!data)t.colorSpace=T.SRGBColorSpace;return t};
const brushed=canvas(1024,1024,(g,w,h)=>{g.fillStyle='#969696';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=90+Math.random()*130|0;g.fillStyle=`rgba(${v},${v},${v},.22)`;g.fillRect(Math.random()*w*1.4-w*.4,Math.random()*h,120+Math.random()*700,.6+Math.random()*1.1)}});
const bt=tex(brushed,1);bt.wrapS=bt.wrapT=T.RepeatWrapping;bt.repeat.set(.22,.165);bt.offset.set(.5,.5);
const alu=new T.MeshPhysicalMaterial({color:0xc6c8cc,metalness:1,roughness:.52,roughnessMap:bt,bumpMap:bt,bumpScale:.35,anisotropy:.75});
const dark=new T.MeshStandardMaterial({color:0x3a3c40,metalness:.95,roughness:.38}),core=new T.MeshStandardMaterial({color:0x101113,metalness:.6,roughness:.6});
const slab=(w,h,z0,dep,r,b,m)=>{const s=new T.Shape(),x=w/2-b,y=h/2-b;r-=b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI);
 const g=new T.ExtrudeGeometry(s,{depth:dep-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:18});const e=new T.Mesh(g,m);e.position.z=z0+b;into.add(e);return e};
slab(W,H,F-.13,.13,.34,.022,alu);into=L[5];slab(W,H,-F,.13,.34,.022,alu);into=d;const solid=slab(W-.18,H-.18,-F+.05,2*F-.1,.28,.01,core);
const bedZ=i=>-F+.165+(4-i)*.105,beds=[];for(let i=1;i<5;i++){into=L[i];beds[i]=slab(W-.03,H-.03,bedZ(i),.06,.33,.012,dark)}into=L[0];

const flat=(w,h,m,x,y,z,r=0)=>{const e=new T.Mesh(new T.PlaneGeometry(w,h),m);e.position.set(x,y,z);e.rotation.z=r;into.add(e);return e};

// engraving on the metal
const ink='#1a1b1d',face=(side,f)=>{const g=canvas(1376,1888,(g)=>{const u=320;g.fillStyle=g.strokeStyle=ink;g.textBaseline='middle';f(g,x=>(x+W/2)*u,y=>(H/2-y)*u)});const m=new T.MeshStandardMaterial({map:tex(g),transparent:true,metalness:.3,roughness:.7});const e=flat(W,H,m,0,0,F+.002);if(side==='b')back.add(e)};
const back=new T.Group();back.rotation.y=Math.PI;L[5].add(back);const parts={};
let seedN=9;const rnd=()=>(seedN=(seedN*16807)%2147483647)/2147483647;
const used=(g,X,Y,n)=>{ // hairline scratches, worn corners and a few dings from being carried around
  g.save();g.beginPath();g.roundRect(8,8,1360,1872,100);g.clip();g.lineCap='round';for(let i=0;i<n;i++){const x=rnd()*1376,y=rnd()*1888,a=.6+rnd()*rnd()*2.4,l=20+rnd()*rnd()*420,c=rnd()>.35;g.strokeStyle=c?`rgba(255,255,255,${.1+rnd()*.3})`:`rgba(20,20,24,${.08+rnd()*.2})`;g.lineWidth=.8+rnd()*1.8;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+rnd()*20,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(const[cx,cy]of[[30,30],[1346,30],[30,1858],[1346,1858]])for(let i=0;i<26;i++){const a=rnd()*6.3,r=rnd()*rnd()*150;g.fillStyle=rnd()>.5?`rgba(255,255,255,${.2+rnd()*.4})`:`rgba(24,24,28,${.12+rnd()*.3})`;g.beginPath();g.ellipse(cx+Math.cos(a)*r,cy+Math.sin(a)*r,2+rnd()*9,1+rnd()*3,rnd()*3,0,7);g.fill()}
  for(let i=0;i<7;i++){const x=rnd()*1300+30,y=rnd()*1800+40,r=4+rnd()*8;g.fillStyle='rgba(20,20,24,.32)';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(x+r*.3,y+r*.35,r*.7,0,7);g.fill()}
  g.restore()};
face('f',(g,X,Y)=>{for(let i=0;i<=24;i++){const a=Math.PI*.75+i/24*Math.PI*1.5,r1=.66*320,r2=(i%6?.71:.75)*320;g.lineWidth=i%6?3:5;g.beginPath();g.moveTo(X(-1.05)+Math.cos(a)*r1,Y(-1.68)+Math.sin(a)*r1);g.lineTo(X(-1.05)+Math.cos(a)*r2,Y(-1.68)+Math.sin(a)*r2);g.stroke()}
used(g,X,Y,70)});
face('b',(g,X,Y)=>{g.font='500 46px Barlow, sans-serif';g.fillText('S/N JDN-2027-001',X(-1.85),Y(-2.55));g.textAlign='right';g.fillText('Personal storage',X(1.85),Y(-2.55));used(g,X,Y,120)});

const holoVS='varying vec2 u;varying vec3 p;varying vec3 tx;varying vec3 ty;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;tx=normalize(mat3(modelMatrix)*vec3(1,0,0));ty=normalize(mat3(modelMatrix)*vec3(0,1,0));gl_Position=projectionMatrix*viewMatrix*w;}';
/* The screen's colour. Home is plain white. Opening a section spreads its colour out from the word you pressed, with a soft edge, and the lettering turns white as the colour reaches it. */
const WAVES=5,paperFS=`varying vec2 u;uniform float on;uniform vec3 base,wc[5];uniform vec3 wo[5];void main(){vec2 p=(u-.5)*vec2(3.66,3.28),v=abs(p)-vec2(1.83,1.64)+.27;float e=length(max(v,0.))+min(max(v.x,v.y),0.)-.27;
vec3 c=base*base;for(int i=0;i<5;i++){float k=smoothstep(-1.2,1.2,wo[i].z-length(p-wo[i].xy));c=mix(c,wc[i]*wc[i],k);} // squared, so the halfway colours stay clean instead of going grey
c=sqrt(c)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
gl_FragColor=vec4(c*(1.-.06*smoothstep(-.16,0.,e))*on+vec3(.010,.009,.010),smoothstep(.006,-.006,e));}`;
// glass display, drawn live
const scr=canvas(CW,CH,()=>{}),sg=scr.getContext('2d'),st=tex(scr,1);
let bz;const bezel=canvas(1024,918,(g,w,h)=>{g.fillStyle='#050506';g.beginPath();g.roundRect(0,0,w,h,88);g.fill()});
bz=flat(SW+.12,SH+.12,new T.MeshPhysicalMaterial({map:tex(bezel),transparent:true,roughness:.08,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.45}),SX,SY,F+.004);
const rgb=h=>new T.Vector3(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)),HOME=FOLDERS.length,hues=[...FOLDERS.map(f=>rgb(f.screen)),rgb('#f7f6f2')];
const paperU={on:{value:0},base:{value:hues[HOME].clone()},wc:{value:Array.from({length:WAVES},()=>new T.Vector3())},wo:{value:Array.from({length:WAVES},()=>new T.Vector3())}},paperM=flat(SW-.04,SH-.04,new T.ShaderMaterial({uniforms:paperU,vertexShader:holoVS,fragmentShader:paperFS,transparent:true,toneMapped:false}),SX,SY,F+.008);
const picked=()=>paged&&!menu?FOLDERS[dir].files[file]:FOLDERS[menu?menuI:dir],waves=[],FADE=1050;let hue=HOME,wordX=170;
const onScreen=(cx,cy)=>({x:(cx/CW-.5)*SW,y:(.5-cy/CH)*SH});
function tint(now,dt,ease){
  const want=paged&&!menu?dir:HOME,end=waves.length?waves[waves.length-1].i:hue;
  if(want!==end&&waves.length<WAVES){let o;
    if(want===HOME)o=onScreen(faceX+60,92);else if(end===HOME)o=onScreen(wordX,rowY(want)+62);
    else if(now-poke<900&&(o=local(from,0)))o={x:o.x-SX,y:o.y-SY};else o=onScreen(170,92);
    const x=clamp(o.x,-1.8,1.8),y=clamp(o.y,-1.6,1.6);waves.push({i:want,x,y,t:now,R:Math.hypot(Math.abs(x)+1.9,Math.abs(y)+1.7)})}
  while(waves.length&&(still||now-waves[0].t>FADE))hue=waves.shift().i;
  paperU.base.value.copy(hues[hue]);inkU.bw.value=+(hue!==HOME);
  for(let i=0;i<WAVES;i++){const w=waves[i],o=paperU.wo.value[i];if(!w){o.z=-99;continue}const t=clamp((now-w.t)/FADE,0,1);o.set(w.x,w.y,-1.1+(w.R+2.3)*(t*t*(3-2*t)*.55+t*(2-t)*.45));paperU.wc.value[i].copy(hues[w.i]);inkU.ww.value[i]=+(w.i!==HOME)}
  if(!(down&&down.k==='hand'))hand-=hand*ease(110);
  inkU.idle.value=off?0:seg(nap,.4,.95);if(!still&&nap>.3)inkU.clock.value+=dt/1000;inkU.dark.value=awake*(off?.1:1)>.45?0:1}
// Lettering is drawn dark, then turned white wherever the screen behind it is coloured or asleep. `keep` is the logo, which is never recoloured.
st.premultiplyAlpha=true;const inkU={m:{value:st},wall:{value:null},idle:{value:0},clock:{value:0},dark:{value:1},bw:{value:0},ww:{value:[0,0,0,0,0]},wo:paperU.wo,keep:{value:new T.Vector4()}};
// The idle wall: a masonry of pictures on one seamless sheet. The shader leans it back in perspective, drifts each column at its own pace and melts the bottom edge like thick glass.
const wallC=canvas(1280,2048,()=>{}),wallT=tex(wallC);wallT.colorSpace=T.NoColorSpace;wallT.wrapS=wallT.wrapT=T.RepeatWrapping;wallT.minFilter=T.LinearMipmapLinearFilter;wallT.anisotropy=aniso;inkU.wall.value=wallT;
Promise.all(WALL.map(n=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=`media/${n}.jpg`}))).then(I=>{I=I.filter(Boolean);const g=wallC.getContext('2d'),C=5,cw=256,gap=20,H=2048;g.fillStyle='#f7f6f2';g.fillRect(0,0,1280,H);if(!I.length)return;
  const cuts=[[.27,.2,.31,.22],[.21,.33,.2,.26],[.3,.23,.19,.28],[.2,.28,.24,.28],[.25,.2,.32,.23]];let n=0;
  for(let c=0;c<C;c++){let y=c*137%H;cuts[c].forEach((f,j)=>{const im=I[n++%I.length],h=f*H-gap,w=cw-gap,x=c*cw+gap/2;for(const Y of[y,y-H]){g.save();g.beginPath();g.roundRect(x,Y+gap/2,w,h,18);g.clip();const k=Math.max(w/im.width,h/im.height);g.drawImage(im,x+w/2-im.width*k/2,Y+gap/2+h/2-im.height*k/2,im.width*k,im.height*k);g.restore()}y+=f*H})}
  wallT.needsUpdate=true});
const wallFS=`uniform sampler2D wall;uniform float idle,clock;
vec2 lean(vec2 p){float r=.16+.03*sin(clock*.11),a=-.44+.05*sin(clock*.13),b=.30+.06*sin(clock*.09);vec3 X=vec3(cos(r)*cos(b),sin(r),-cos(r)*sin(b)),Y=vec3(-sin(r),cos(r)*cos(a),sin(a));X=normalize(X);Y=normalize(Y-X*dot(X,Y));vec3 n=cross(X,Y),c=vec3(0.,0.,4.6),d=vec3(p,-4.6),h=c-d*dot(c,n)/dot(d,n);vec2 q=vec2(dot(h,X),dot(h,Y));q.x+=.035*q.y*q.y;return q;}
vec3 tile(vec2 p){vec2 q=lean(p);float f=q.x/1.12+40.,c=mod(floor(f),5.),s=mod(c,2.)<.5?.030:.021;vec2 g=vec2(f/5.,q.y/8.96);return textureGrad(wall,vec2((c+fract(f))/5.,g.y-clock*(s+c*.0022)),dFdx(g),dFdy(g)).rgb;}
vec4 idleWall(vec2 p){vec2 v=abs(p)-vec2(1.83,1.64)+.27;float e=length(max(v,0.))+min(max(v.x,v.y),0.)-.27,k=1.-smoothstep(0.,.78,p.y+1.64);k=k*k*(3.-2.*k);vec3 o;
 if(k<.004)o=tile(p);else{vec3 s=vec3(0.);float W=0.;vec2 c=p+vec2(0.,k*.22);for(int i=0;i<30;i++){float r=sqrt((float(i)+.5)/30.),t=float(i)*2.39996;vec2 j=vec2(cos(t)*.11,sin(t)*.24)*r*k;float w=1.-.6*r;s.r+=tile(c+j*1.15+vec2(.035,.03)*k).r*w;s.g+=tile(c+j).g*w;s.b+=tile(c+j*.9-vec2(.035,.03)*k).b*w;W+=w;}o=s/W;o+=.05*k;}
 o*=1.-.05*smoothstep(-.16,0.,e);float a=idle*smoothstep(.006,-.006,e);return vec4(o*a,a);}`;
const panelM=flat(SW,SH,new T.ShaderMaterial({uniforms:inkU,transparent:true,premultipliedAlpha:true,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:wallFS+'varying vec2 u;uniform sampler2D m;uniform float dark,bw,ww[5];uniform vec3 wo[5];uniform vec4 keep;void main(){vec4 c=texture2D(m,u);vec2 p=(u-.5)*vec2(3.7,3.317);float w=bw;for(int i=0;i<5;i++)w=mix(w,ww[i],smoothstep(-.05,.5,wo[i].z-length(p-wo[i].xy)));w=max(w,dark);if((u.x>keep.x&&u.x<keep.z&&u.y>keep.y&&u.y<keep.w))w=0.;gl_FragColor=vec4(mix(c.rgb,vec3(c.a),w),c.a);if(idle>.001){vec4 o=idleWall(p);gl_FragColor=o+gl_FragColor*(1.-o.a);}}'}),SX,SY,F+.012);
parts.screen=[bz,paperM,panelM];
// the face, with a thin white edge so it reads on any colour
const mug=await new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src='media/face.svg'}),FR=1199/1316;
const edged=(w,b)=>canvas(w+2*b,Math.round(w*FR)+2*b,g=>{if(!mug)return;const h=w*FR,q=canvas(w+2*b,Math.round(h)+2*b,k=>{k.drawImage(mug,b,b,w,h);k.globalCompositeOperation='source-in';k.fillStyle='#fdfdfb';k.fillRect(0,0,w+2*b,h+2*b)});for(let a=0;a<40;a++)g.drawImage(q,Math.cos(a*.157)*b*.9,Math.sin(a*.157)*b*.9);g.drawImage(mug,b,b,w,h)});
const logo=edged(520,16);let faceX=72;
hitX=()=>{const o=local(from,0);return o?((o.x-SX)/SW+.5)*CW:null}; // where on the glass the last press landed
function drawLogo(g,x,y,w){const h=w*logo.height/logo.width;g.drawImage(logo,x,y,w,h);inkU.keep.value.set(x/CW,1-(y+h)/CH,(x+w)/CW,1-y/CH)}
const GREY=[138,138,144],tones=FOLDERS.map(f=>[1,3,5].map(i=>parseInt(f.screen.slice(i,i+2),16))),INK='#151515';let wasOpened=false,openedAt=-1e9,rowMove=false,rowT=0;
const rowA=[0,0,0,0,0,0];let listKey='',listAt=0,factOf=null,factAt=0;
const pacific=()=>new Date().toLocaleTimeString('en-US',{timeZone:STATUS.zone,hour:'numeric',minute:'2-digit'});
function screen(now,t,lit){
 const g=sg;g.clearRect(0,0,CW,CH);if(lit<=0)return void(st.needsUpdate=true);g.globalAlpha=lit;if(off){g.fillStyle='#ffffffb0';g.font='400 50px Barlow, sans-serif';g.textAlign='center';g.fillText('Drive disconnected',CW/2,CH/2);g.textAlign='left';g.globalAlpha=1;st.needsUpdate=true;return}
 // going to sleep the menu fades out, then the wall of pictures fades in; waking is the same in reverse
 if(nap>.5){st.needsUpdate=true;return}
 if(nap>0){lit*=1-seg(nap,.05,.45);g.globalAlpha=lit}
 const mt=now-mountAt;if(mt<1500){const p=clamp(mt/1200,0,1);g.fillStyle=INK;g.font='400 52px Barlow, sans-serif';g.fillText(p<1?'Remounting…':'Welcome back',60,360);for(let i=0;i<36;i++){g.fillStyle=i<p*36?INK:'#15151524';g.fillRect(60+(i%18)*50.5,450+(i/18|0)*56,42,46)}g.globalAlpha=1;st.needsUpdate=true;return}
 g.textBaseline='middle';g.fillStyle=INK;
 if(!ready&&t<7){const p=seg(t,2.4,6.4);drawLogo(g,52,84,210);g.font='400 46px Barlow, sans-serif';g.fillText(p<1?'Mounting personal drive…':'Ready',60,360);g.fillStyle='#151515b4';g.font='400 38px Barlow, sans-serif';g.textAlign='right';g.fillText(lastSeen,CW-64,86);g.textAlign='left';g.fillStyle=INK;
  for(let i=0;i<108;i++){g.fillStyle=i<p*108?INK:'#15151524';g.fillRect(60+(i%18)*50.5,450+(i/18|0)*56,42,46)}g.fillStyle=INK;g.font='400 46px Barlow, sans-serif';g.fillText(Math.round(p*100)+'%',60,842)}
 else{const f=FOLDERS[dir],opened=paged&&!menu;if(opened!==wasOpened){wasOpened=opened;openedAt=now}
  // when a section opens, its name stays put for a moment while the colour grows out of it
  const go=opened&&!still?clamp((now-openedAt)/520,0,1):1,going=opened&&go<1,inn=opened&&!going,rows=inn?f.files:FOLDERS,cur=inn?file:menu?menuI:dir,key=inn+'/'+(inn?dir:'');if(key!==listKey){listKey=key;listAt=now;if(inn||!going)rowA.fill(0)}
  const dtr=Math.min(60,now-rowT),come=i=>still?1:1-(1-clamp((now-listAt-i*38)/320,0,1))**3;rowT=now;rowMove=going;g.save();g.translate(hand*70,0);g.fillStyle=INK;
  const fx=paged?118:72;faceX=still?fx:faceX+(fx-faceX)*(1-Math.exp(-dtr/90));if(Math.abs(fx-faceX)>.4)rowMove=true;
  g.font='500 52px Barlow, sans-serif';if(paged){g.globalAlpha=lit*clamp((faceX-72)/46,0,1);g.fillText('‹',72,92)}g.globalAlpha=lit;drawLogo(g,faceX,30,128);if(inn){g.globalAlpha=lit*come(0);g.fillText(f.name,faceX+148,94);g.globalAlpha=lit}
  if(!rows.length){g.globalAlpha=lit*.75;g.font='400 54px Barlow, sans-serif';g.fillText('No entries yet',72,rowY(0)+62);g.globalAlpha=lit}
  rows.forEach((x,i)=>{const y=rowY(i),on=i===cur,q=come(i);const e=(on?1:0)-rowA[i];rowA[i]=still?+on:rowA[i]+e*(1-Math.exp(-dtr/110));if(Math.abs(e)>.02)rowMove=true;const m=rowA[i];
   g.fillStyle=inn?INK:`rgb(${GREY.map((c,j)=>Math.round(c+(tones[i][j]-c)*m))})`;g.globalAlpha=lit*q*(inn?.74+.26*m:going&&!on?1-go:1);g.font=(on?600:400)+' 58px Barlow, sans-serif';const word=inn?nick(x):x.name,wx=72+m*18-(1-q)*46;g.fillText(word,wx,y+62);if(on&&!inn)wordX=wx+g.measureText(word).width/2});g.restore();g.globalAlpha=lit;g.fillStyle=INK;
  // one line about the page, and its first number, sit at the bottom right above the status corner
  const x=going?null:picked(),fact=x?.stats?.[0];if(x!==factOf){factOf=x;factAt=now}const q=still?1:clamp((now-factAt)/620,0,1),roll=1-(1-q)**3;if(x){const L=[];let l='';g.font='400 38px Barlow, sans-serif';for(const k of(fact?fact[1]:x.todo||x.note||(x.title===x.name?'':x.title||'')).split(' ')){if(l&&g.measureText(l+' '+k).width>400){L.push(l);l=k}else l=l?l+' '+k:k}L.push(l);
   const y=758-(Math.min(L.length,4)-1)*46;g.globalAlpha=lit*q*.8;L.slice(0,4).forEach((k,i)=>g.fillText(k,562,y+i*46));g.globalAlpha=lit;if(fact){g.font='500 104px Barlow, sans-serif';g.fillText(fact[0].replace(/\d+/,m=>Math.round(m*roll)),558,y-82)}}
  g.beginPath();g.arc(571,836,7,0,7);g.fill();g.font='500 30px Barlow, sans-serif';const tm=pacific(),sub=STATUS.open||STATUS.now;g.fillText(tm,590,837);if(sub){const w=g.measureText(tm).width;g.globalAlpha=lit*.6;g.font='400 30px Barlow, sans-serif';g.fillText(sub,590+w+14,837,CW-64-590-w-14)}}
 g.globalAlpha=1;st.needsUpdate=true}

// milled dial with a knurled rim, two milled buttons
const spun1=canvas(512,512,g=>{g.fillStyle='#999';g.fillRect(0,0,512,512);for(let i=0;i<900;i++){const v=110+Math.random()*110|0;g.strokeStyle=`rgba(${v},${v},${v},.35)`;g.lineWidth=.6+Math.random();g.beginPath();g.arc(256,256,Math.random()*256,0,7);g.stroke()}});
const topC=canvas(512,512,g=>{const q=g.createConicGradient(.5,256,256);['#d9dadd','#84868b','#ecedee','#7b7d82','#d2d3d6','#93959a','#f1f1f2','#808287','#d9dadd'].forEach((c,i)=>q.addColorStop(i/8,c));g.fillStyle=q;g.fillRect(0,0,512,512)});
const topM=new T.MeshStandardMaterial({map:tex(topC),roughnessMap:tex(spun1,1),bumpMap:tex(spun1,1),bumpScale:.4,metalness:.75,roughness:.5}),sideM=new T.MeshStandardMaterial({color:0x8f9196,metalness:1,roughness:.32});
flat(1.3,1.3,new T.MeshBasicMaterial({map:tex(canvas(256,256,g=>{const q=g.createRadialGradient(128,128,90,128,128,126);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,256,256)})),transparent:true,depthWrite:false}),-1.03,-1.71,F+.006);
const dial=new T.Group();dial.position.set(-1.05,-1.68,F);into.add(dial);
{const s=new T.Shape(),N=72;for(let i=0;i<=N*2;i++){const a=i/(N*2)*Math.PI*2,r=i%2?.545:.523;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const rim=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false}),sideM);dial.add(rim);
 const cap=new T.Mesh(new T.CylinderGeometry(.47,.515,.05,72),sideM);cap.rotation.x=Math.PI/2;cap.position.z=.225;dial.add(cap)}
const dtop=new T.Mesh(new T.CircleGeometry(.47,72),topM);dtop.position.set(-1.05,-1.68,F+.252);into.add(dtop); // the sheen stays put while the dial turns
const notch=new T.Mesh(new T.PlaneGeometry(.05,.2),new T.MeshBasicMaterial({color:0x111114}));notch.position.set(0,.33,.255);dial.add(notch);
const knob=x=>{const g=new T.Group();g.position.set(x,-1.2,F);const ring=new T.Mesh(new T.RingGeometry(.185,.215,48),new T.MeshBasicMaterial({color:0x0c0c0e}));ring.position.z=.004;const b=new T.Mesh(new T.CylinderGeometry(.18,.185,.07,48),sideM);b.rotation.x=Math.PI/2;b.position.z=.035;const t=new T.Mesh(new T.CircleGeometry(.178,48),topM);t.position.z=.0712;g.add(ring,b,t);
 const tri=new T.Shape(),k=x<.4?-1:1;tri.moveTo(-.045*k,.06);tri.lineTo(.06*k,0);tri.lineTo(-.045*k,-.06);const m=new T.Mesh(new T.ShapeGeometry(tri),new T.MeshBasicMaterial({color:0x111114,side:2}));m.position.z=.074;g.add(m);into.add(g);return g};
const kPrev=knob(.14),kNext=knob(.72);

const S=id=>STICKERS.find(s=>s.id===id);
const holoFS=`varying vec2 u;varying vec3 p;varying vec3 tx;varying vec3 ty;uniform sampler2D m;uniform vec2 asp;uniform float amt,glit,cool;
float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.55);}
void main(){vec4 k=texture2D(m,u);vec3 v=normalize(cameraPosition-p);float a=dot(v,tx)*2.6+dot(v,ty)*2.+u.x*asp.x*.42+u.y*asp.y*.3;
vec3 c=.5+.5*cos(6.2832*(a+vec3(0.,.33,.67)));c=mix(vec3(.82,.85,.90),c,.34);c=mix(c,vec3(.62,.83,.88)+.17*cos(6.2832*(a*.8+vec3(.5,.2,0.))),cool);
float band=pow(.5+.5*cos(6.2832*a*.7),6.);c+=band*.3;
vec2 g=floor(u*asp*95.);float s=h(g);c+=glit*pow(.5+.5*cos(6.2832*(s*7.+a*3.)),24.)*.75;c-=glit*(s-.5)*.07;
gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),k.a*amt*k.r);
#include <colorspace_fragment>
}`;

// What each sticker is made of: skin paints it, mat is how it takes the light.
const gray=(w,h,f)=>{const t=tex(canvas(w/2|0,h/2|0,g=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);g.scale(.5,.5);f(g)}),1);return t};
const crack=(g,w,h,n,f)=>{for(let i=0;i<n;i++){let x=rnd()*w,y=rnd()*h,a=rnd()*6.3;g.beginPath();g.moveTo(x,y);for(let j=0;j<5+rnd()*9;j++){a+=(rnd()-.5)*1.5;x+=Math.cos(a)*w*.028;y+=Math.sin(a)*w*.028;g.lineTo(x,y)}f(g,i);g.stroke()}};
const CELL=5.618,EDGE=5.056; // the chicken's pixel grid, in hundredths of its width
const FEEL={
 paper:{skin(g,w,h){g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(222,200,150,.2)';g.fillRect(0,0,w,h);
   for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?`rgba(255,250,238,${rnd()*.34})`:`rgba(70,48,24,${rnd()*.2})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.4,1+rnd()*2.4)}
   for(let i=0;i<150;i++){g.strokeStyle=rnd()<.6?'rgba(255,250,235,.4)':'rgba(90,66,40,.22)';g.lineWidth=1.2;const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=8+rnd()*26;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+.7)*l*1.5,y+Math.sin(a+.7)*l*1.5);g.stroke()}g.restore()},
  mat:(w,h)=>({roughness:.98,envMapIntensity:.32,bumpScale:2.4,bumpMap:gray(w,h,g=>{for(let i=0;i<16000;i++){const v=90+rnd()*90|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*4,2+rnd()*4)}})})},
 stitch:{skin(g,w,h,k,o){const c=CELL*k,x0=o+EDGE*k,y0=h*.0455+EDGE*k;g.save();g.globalCompositeOperation='source-atop';g.lineCap='round';
   // one cross-stitch per pixel of the art, and a corded rim
   for(let y=-2;y<20;y++)for(let x=-2;x<19;x++){const X=x0+x*c,Y=y0+y*c;g.fillStyle='rgba(40,20,6,.07)';g.fillRect(X,Y,c,c);
    for(const[a,b,e,f]of[[.16,.16,.84,.84],[.84,.16,.16,.84]]){g.lineWidth=c*.36;g.strokeStyle='rgba(30,14,4,.2)';g.beginPath();g.moveTo(X+a*c+2,Y+b*c+3);g.lineTo(X+e*c+2,Y+f*c+3);g.stroke();g.lineWidth=c*.24;g.strokeStyle='rgba(255,248,230,.5)';g.beginPath();g.moveTo(X+a*c,Y+b*c);g.lineTo(X+e*c,Y+f*c);g.stroke()}}g.restore()},
  mat:(w,h,k,o)=>({roughness:.86,envMapIntensity:.4,bumpScale:2.2,bumpMap:gray(w,h,g=>{const c=CELL*k,x0=o+EDGE*k,y0=h*.0455+EDGE*k;g.lineCap='round';g.fillStyle='#303030';g.fillRect(0,0,w,h);for(let y=-2;y<20;y++)for(let x=-2;x<19;x++)for(const[a,b,e,f]of[[.16,.16,.84,.84],[.84,.16,.16,.84]])for(const[l,v]of[[.36,'#8a8a8a'],[.16,'#e8e8e8']]){g.lineWidth=c*l;g.strokeStyle=v;g.beginPath();g.moveTo(x0+(x+a)*c,y0+(y+b)*c);g.lineTo(x0+(x+e)*c,y0+(y+f)*c);g.stroke()}})})},
 cracked:{skin(g,w,h){g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(226,196,128,.2)';g.fillRect(0,0,w,h);g.lineJoin='round';
   crack(g,w,h,70,(g,i)=>{g.strokeStyle='rgba(60,40,24,.4)';g.lineWidth=5+i%3});g.restore();g.save();g.globalCompositeOperation='source-atop';
   crack(g,w,h,52,(g,i)=>{g.strokeStyle='#efe9da';g.lineWidth=1.5+i%4});
   for(let i=0;i<34;i++){const x=rnd()*w,y=rnd()*h,r=w*(.006+rnd()*rnd()*.034);g.fillStyle='#eee7d6';g.beginPath();for(let a=0;a<6.28;a+=.7)g.lineTo(x+Math.cos(a)*r*(.5+rnd()),y+Math.sin(a)*r*(.5+rnd()));g.fill()}g.restore()},
  mat:(w,h)=>({roughness:.5,envMapIntensity:.65,bumpScale:3,bumpMap:gray(w,h,g=>crack(g,w,h,120,(g,i)=>{g.strokeStyle='#202020';g.lineWidth=2+i%4}))})},
 gloss:{mat:()=>({roughness:.22,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.1})}};
// rubbed edges, folds and scuffs
function tear(g,w,h,n){const q=6,W=w/q|0,H=h/q|0,m=canvas(W,H,k=>k.drawImage(g.canvas,0,0,W,H)).getContext('2d').getImageData(0,0,W,H).data,on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&m[(y*W+x)*4+3]>128,E=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(on(x,y)&&!(on(x-1,y)&&on(x+1,y)&&on(x,y-1)&&on(x,y+1)))E.push([x*q,y*q]);if(!E.length)return;
  g.save();g.globalCompositeOperation='source-atop';
  for(let i=0;i<Math.floor(n*2.9);i++){const x=w*(i?.8:.2),y=h*(i?.72:.3),a=rnd()*3.1;for(const[o,c,l]of[[7,'rgba(50,40,30,.16)',18],[0,'rgba(250,246,236,.5)',3]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x-Math.cos(a)*w+o,y-Math.sin(a)*w+o);g.quadraticCurveTo(x+w*.05,y,x+Math.cos(a)*w+o,y+Math.sin(a)*w+o);g.stroke()}}
  for(let i=0;i<n*110;i++){g.strokeStyle=`rgba(246,241,229,${.25+rnd()*.5})`;g.lineWidth=.8+rnd()*2.6;const x=rnd()*w,y=rnd()*h,a=.5+rnd()*.9,l=rnd()*rnd()*w*.24;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  g.globalCompositeOperation='destination-out';for(let i=0;i<n*260;i++){const e=E[rnd()*E.length|0],r=w*(.001+rnd()*rnd()*rnd()*.02),a=rnd()*3;g.beginPath();g.ellipse(e[0]+rnd()*q,e[1]+rnd()*q,r*2.2,r,a,0,7);g.fill()}
  for(let i=0;i<Math.round(n*4);i++){const e=E[rnd()*E.length|0];g.beginPath();for(let a=0;a<6.28;a+=.5){const r=w*.045*(.45+rnd()*.7);g.lineTo(e[0]+Math.cos(a)*r,e[1]+Math.sin(a)*r)}g.fill()}g.restore()}

function sticker(id,px,draw0,mask,o={}){
  const s=S(id),w=s.w*1.1,h=s.h*1.1,cw=px*1.1|0,ch=cw*h/w|0,ox=cw*.0455,k=px/100,put=e=>{if(s.side==='b')back.add(e);(parts[id]=parts[id]||[]).push(e);return e};
  const geo=new T.PlaneGeometry(w,h,26,26),mk=(m,z)=>{const e=new T.Mesh(geo,m);e.position.set(s.x,s.y,F+z);e.rotation.z=s.r;(s.side==='b'?back:L[0]).add(e);(parts[id]=parts[id]||[]).push(e);return e};
  const paint=(g,f)=>{g.save();g.translate(ox,ch*.0455);g.scale(k,k);f(g);g.restore()};const ac0=canvas(cw,ch,g=>{paint(g,draw0);if(s.feel)FEEL[s.feel].skin?.(g,cw,ch,k,ox);if(s.worn)tear(g,cw,ch,s.worn);if(!s.img&&!s.worn)age(g,cw,ch)});if(!s.img){const c2=canvas(cw,ch,g=>{g.drawImage(ac0,0,0);if(o.over)paint(g,o.over)});art[id]=c2.toDataURL()}
  // what is left on the metal: a paler, sticky outline
  const mark=canvas(cw/2|0,ch/2|0,g=>{g.drawImage(ac0,0,0,cw/2,ch/2);g.globalCompositeOperation='source-in';g.fillStyle='#e9e6dc';g.fillRect(0,0,cw,ch);g.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.6})`;g.fillRect(rnd()*cw/2,rnd()*ch/2,1+rnd()*14,1+rnd()*4)}});
  const ghost=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex(mark),transparent:true,opacity:.6,roughness:.9,depthWrite:false}));ghost.position.set(s.x,s.y,F+.006);ghost.rotation.z=s.r;(s.side==='b'?back:L[0]).add(ghost);parts[id]=[ghost];
  const tx0=tex(ac0);mk(new T.MeshPhysicalMaterial({map:tx0,transparent:true,alphaTest:.06,...(o.shine?{roughness:.16,metalness:.55,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.5}:s.feel?FEEL[s.feel].mat(cw,ch,k,ox):{roughness:.62,envMapIntensity:.5})}),.01);
  mk(new T.MeshStandardMaterial({color:0xf1ede2,alphaMap:tex(canvas(cw/2|0,ch/2|0,g=>{g.fillStyle='#000';g.fillRect(0,0,cw,ch);const t=canvas(cw/2|0,ch/2|0,q=>{q.drawImage(ac0,0,0,cw/2,ch/2);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,cw,ch)});g.drawImage(t,0,0)}),1),alphaTest:.4,side:T.BackSide,roughness:.8}),.01);
  if(mask)mk(new T.ShaderMaterial({vertexShader:holoVS,fragmentShader:holoFS,transparent:true,depthWrite:false,uniforms:{m:{value:tex(canvas(cw,ch,g=>{paint(g,mask);if(!o.shine)wearMask(g,cw,ch)}),1)},asp:{value:new T.Vector2(w,h)},amt:{value:o.amt??1},glit:{value:o.glit??.2},cool:{value:o.cool??0}}}),.014);
  if(o.over)mk(new T.MeshBasicMaterial({map:tex(canvas(cw,ch,g=>paint(g,o.over))),transparent:true,depthWrite:false,toneMapped:false}),.018);
  curl[id]={geo,flat:geo.attributes.position.array.slice(),w,h,x:-s.peel[0]*.7,y:-s.peel[1]*.7,L:0,said:0,rest:.05+rnd()*.06,round:s.id==='ball'};
}
const curl={};
// The sheet rolls over a small cylinder. x,y is the way the hand pulls, l how far the fold has come from the edge behind it.
const reach=(c,x,y)=>c.round?c.w/2.2:(c.w*Math.abs(x)+c.h*Math.abs(y))/2; // from the middle to the edge in one direction
function bendTo(id,l,x,y){
  const c=curl[id],key=l.toFixed(3)+x.toFixed(3)+y.toFixed(3);if(c.v===key)return;c.v=key;const A=c.geo.attributes.position.array,O=c.flat,dx=-x,dy=-y,M=reach(c,x,y),r=.04+.11*Math.min(1,l/.9);
  for(let i=0;i<A.length;i+=3){const x=O[i],y=O[i+1],q=M-(x*dx+y*dy),e=l-q;let u=0,z=0;if(e>0){const th=e/r;if(th<Math.PI){u=e-r*Math.sin(th);z=r*(1-Math.cos(th))}else{u=e+(e-Math.PI*r);z=2*r}}A[i]=x-dx*u;A[i+1]=y-dy*u;A[i+2]=z}
  c.geo.attributes.position.needsUpdate=true;c.geo.computeVertexNormals()}
// drawn stickers get the same hard life as the printed ones
function age(g,w,h){g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(214,196,150,.16)';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(244,240,228,${.25+rnd()*.5})`;g.lineWidth=.8+rnd()*2;const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=rnd()*rnd()*w*.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<3;i++){const x=rnd()*w,y=rnd()*h,a=rnd()*3;for(const[o,c,l]of[[5,'rgba(60,50,40,.16)',12],[0,'rgba(248,244,232,.75)',3]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x-Math.cos(a)*w+o,y-Math.sin(a)*w+o);g.quadraticCurveTo(x+w*.06,y,x+Math.cos(a)*w+o,y+Math.sin(a)*w+o);g.stroke()}}
  g.globalCompositeOperation='destination-out';for(let i=0;i<14;i++){const x=rnd()*w,y=rnd()*h;for(let j=0;j<16;j++){g.fillStyle=`rgba(0,0,0,${rnd()*.7})`;g.beginPath();g.arc(x+(rnd()-.5)*w*.09,y+(rnd()-.5)*w*.09,.6+rnd()*w*.006,0,7);g.fill()}}g.restore()}
function wearMask(g,w,h){g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<90;i++){g.strokeStyle=`rgba(0,0,0,${.3+rnd()*.6})`;g.lineWidth=.8+rnd()*2.4;const x=rnd()*w,y=rnd()*h,a=rnd()*6.3,l=rnd()*rnd()*w*.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}for(let i=0;i<420;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.9})`;g.beginPath();g.arc(rnd()*w,rnd()*h,rnd()*rnd()*w*.007,0,7);g.fill()}g.restore()}
const P=d=>new Path2D(d);
const die=(g,paths,w)=>{g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle=g.fillStyle='#fdfdfb';g.lineWidth=w;g.shadowColor='#0007';g.shadowBlur=9;g.shadowOffsetY=3;paths.forEach(p=>g.stroke(p));g.shadowColor='#0000';paths.forEach(p=>{g.stroke(p);g.fill(p)});g.restore()};
if(mug)sticker('me',760,g=>{g.save();g.shadowColor='#0006';g.shadowBlur=9;g.shadowOffsetY=3;const a=edged(1000,46);g.drawImage(a,2,2,96,96*a.height/a.width);g.restore()});
for(const s of STICKERS)if(pics[s.id])sticker(s.id,s.w>1.5?1000:760,g=>g.drawImage(pics[s.id],0,0,100,100*s.h/s.w),...(s.id==='cloud'?[g=>{g.filter='brightness(1.5)';g.drawImage(pics.cloud,0,0,100,100*s.h/s.w);g.filter='none';g.globalCompositeOperation='source-atop';g.fillStyle='#ffffff40';g.fillRect(0,0,100,100)},{shine:1,amt:.8,glit:.12}]:[]));
// owner: iridescent cut-vinyl initials in Old English (100 x 46.7)
const glyph=(s,x,y)=>{const p=new Path2D;p.addPath(P(s),new DOMMatrix([.0258,0,0,.0258,x,y]));return p};
const J=glyph('M364 28C356 31 343 38 338 42C335 44 331 47 328 48C324 50 307 63 299 71C296 74 291 77 288 79C278 85 248 117 244 125C243 127 241 131 239 134C237 137 235 142 234 144C233 146 231 151 229 154C227 157 223 165 221 173C218 180 212 192 208 199C202 211 196 226 194 234C191 243 193 257 198 257C201 257 214 247 216 242C224 226 251 201 264 199C266 198 271 197 275 195C296 189 330 194 374 209C381 212 393 216 402 218L418 222 445 222C474 222 512 221 519 219C523 218 541 218 543 219C545 220 544 222 533 231C510 249 507 252 504 256C502 258 497 262 492 265C485 270 476 278 468 285C467 286 460 292 453 299C436 313 420 328 415 335C413 338 410 341 409 342C408 343 406 346 404 349C402 352 399 356 397 359C394 363 386 378 385 382C384 383 382 388 380 391C378 396 376 401 375 407C375 411 373 417 372 420C368 428 365 441 364 453C363 459 362 466 362 470C362 474 361 482 360 489C359 508 358 509 337 512C316 514 294 522 288 529C287 530 283 534 280 536C277 538 274 541 272 543C271 545 267 549 264 552C262 555 259 559 258 561C257 563 254 569 251 574C244 586 237 606 236 619C235 624 234 633 233 638C228 655 227 660 226 672C225 679 224 690 224 697C224 710 225 710 227 712C232 716 239 712 243 704C250 690 266 675 287 664C296 659 348 659 359 664C364 666 364 667 366 720C366 748 368 746 346 749C327 751 300 767 297 779C296 781 293 786 291 789C285 798 274 824 272 837C271 842 269 848 268 852C266 858 264 873 261 895C260 900 259 907 259 912C258 921 259 925 263 925C267 925 275 919 279 914C283 907 287 903 295 897C304 890 308 889 322 886C333 885 332 884 361 888C369 889 373 891 374 896C375 897 377 901 378 905C382 914 383 925 383 949C383 971 383 978 380 981C377 984 368 986 354 987C327 989 307 996 297 1008C284 1022 289 1028 308 1022L317 1020 325 1021C329 1022 335 1023 339 1023C348 1023 351 1024 362 1032C374 1041 380 1050 383 1062C387 1080 384 1131 378 1147C367 1173 368 1173 329 1157C322 1154 313 1151 309 1150C304 1149 298 1147 295 1146C282 1143 236 1144 221 1148C199 1154 167 1172 153 1186C149 1190 143 1196 140 1199C133 1205 121 1217 117 1223C115 1226 113 1229 112 1230C111 1231 109 1233 107 1236C105 1239 102 1243 100 1245C98 1248 96 1251 96 1253C95 1256 93 1261 91 1265C87 1271 86 1276 76 1303C74 1309 71 1316 70 1317C69 1320 63 1342 60 1356C60 1359 58 1366 56 1370C52 1381 52 1392 56 1396C62 1400 64 1398 78 1382C87 1370 100 1358 109 1354C111 1352 117 1348 120 1345C124 1342 128 1339 130 1338C131 1338 136 1336 140 1335C144 1333 150 1331 153 1330C164 1326 201 1324 215 1327C218 1328 226 1330 231 1332C236 1334 243 1336 246 1337C250 1338 254 1339 257 1341C259 1342 263 1344 265 1345C270 1346 289 1357 300 1365C304 1367 309 1370 312 1371C315 1373 319 1376 321 1377C323 1379 329 1384 335 1388C341 1391 348 1396 350 1399C358 1406 362 1406 375 1398C378 1395 382 1393 382 1393C383 1393 387 1391 391 1388C395 1386 403 1381 409 1378C415 1374 425 1368 432 1364C438 1360 445 1356 446 1355C449 1353 459 1346 464 1342C465 1340 469 1338 473 1336C476 1335 480 1332 483 1330C485 1329 488 1326 491 1325C500 1321 515 1310 538 1292C541 1290 547 1286 551 1283C556 1280 561 1276 563 1275C568 1271 589 1257 596 1254C598 1252 603 1248 607 1245C610 1243 618 1236 625 1232C642 1220 676 1185 686 1170C689 1166 693 1160 696 1157C699 1153 703 1147 705 1142C708 1137 712 1129 715 1125C718 1120 721 1112 723 1108C725 1103 728 1097 730 1093C734 1086 736 1080 737 1074C738 1072 740 1065 743 1058C745 1049 748 1040 749 1032C750 1024 751 1017 752 1016C752 1014 753 1010 754 1007C754 1003 755 994 757 987C762 954 763 885 758 809C758 800 757 785 756 776C756 766 754 748 754 736C753 724 752 698 751 677C750 656 750 637 749 634C748 626 747 619 744 529C743 516 742 493 742 479C741 464 741 420 741 372C741 292 741 290 743 278C744 271 745 263 745 260C745 258 746 253 747 250C747 247 749 240 751 234C756 212 760 199 764 190C767 184 770 178 770 175C771 172 776 162 781 154C785 145 791 135 792 131C794 127 797 122 799 118C802 115 807 107 810 101C814 95 820 86 824 80C830 70 831 68 832 62C835 43 827 40 806 53C793 61 767 71 750 75C746 75 739 78 735 79C729 81 724 82 716 83C709 83 702 84 700 85C685 88 588 86 577 82C576 81 570 80 565 79C554 78 525 71 514 68C510 67 506 66 504 65C499 65 466 54 455 50C404 30 376 23 364 28M704 153C703 154 698 156 694 159C690 162 684 166 681 167C678 168 672 171 669 173C666 175 658 179 651 183C645 186 636 192 632 194C628 197 622 201 619 204C608 210 607 211 576 240C567 249 560 256 558 259C557 262 555 265 553 266C546 271 523 311 521 321C520 325 519 331 518 336C512 356 511 409 517 458C518 468 520 489 521 504C522 531 523 549 525 567C526 572 526 585 527 596C528 606 528 618 529 622C529 625 529 636 530 645C531 654 531 663 532 664C532 668 534 690 535 727C536 744 537 761 538 763C538 765 539 779 540 793C541 807 542 830 542 843C544 877 544 947 542 958C540 969 536 991 534 1000C531 1019 518 1054 510 1067C508 1070 505 1075 504 1078C499 1091 480 1116 459 1136C454 1140 446 1147 442 1152C437 1157 430 1163 427 1165C423 1168 419 1171 418 1172C417 1174 411 1177 406 1180C396 1185 394 1187 395 1192C396 1195 411 1208 419 1213C423 1216 429 1220 432 1223C434 1225 438 1228 441 1229C443 1230 449 1235 453 1239C467 1252 480 1256 498 1255L510 1254 521 1248C537 1239 538 1238 543 1228C546 1223 550 1216 552 1212C554 1209 556 1202 557 1197C559 1192 561 1184 562 1179C569 1156 570 1150 572 1140C572 1134 574 1124 575 1119C576 1114 577 1106 578 1101C578 1096 579 1087 580 1080C580 1072 582 1059 582 1049C587 991 589 944 587 874C586 845 586 815 585 807C584 741 583 699 581 680C581 667 580 648 580 637C579 626 578 611 578 603C577 594 576 567 576 542C575 516 575 478 574 457C571 362 575 321 588 298C590 294 594 286 596 282C602 270 616 251 627 241C631 237 638 230 642 226C645 222 651 217 654 213C657 210 664 204 669 200C674 195 683 187 689 181C695 175 702 169 704 167C716 159 716 148 704 153',9.5,5.2),
 D=glyph('M81 54C75 60 77 94 84 115C85 119 87 125 88 129C88 133 90 139 92 144C93 149 96 156 97 160C98 163 101 169 103 173C105 176 108 182 110 186C111 190 114 195 115 197C117 199 120 204 123 209C127 218 149 240 157 246C159 247 163 250 166 253C169 255 174 259 177 260C181 262 186 265 189 267C192 269 196 271 199 272C201 273 205 275 208 276C218 281 236 287 246 288C250 289 257 290 260 291C266 292 290 296 302 297C307 298 315 298 320 299C340 302 359 303 370 303C395 303 446 305 449 307C456 312 455 316 444 318C427 321 388 339 382 346C380 348 378 350 374 351C372 352 364 357 358 362C323 386 315 392 304 405C300 408 296 413 293 415C288 418 283 424 270 445C267 449 263 454 261 457C259 459 255 465 253 469C251 474 248 479 247 481C244 487 235 515 234 525C233 530 232 539 231 546C230 552 229 559 229 561C228 564 228 570 228 575C228 590 225 592 204 592C199 592 196 593 191 595C188 597 185 598 184 598C180 598 155 618 152 624C151 626 149 629 147 631C145 632 142 637 140 640C138 644 136 649 134 651C133 653 131 658 129 663C128 668 126 673 125 675C123 679 113 722 113 731C112 735 112 741 111 745C111 748 110 758 109 766L109 782 111 784C116 789 118 788 135 769C139 764 145 758 148 756C150 754 154 751 156 749C158 748 164 745 169 743L179 739 200 738C221 738 222 738 225 740C232 745 235 756 236 783C236 791 236 806 237 815C240 866 236 905 226 928C225 931 223 936 218 952C214 961 194 1002 190 1007C189 1009 186 1013 184 1017C182 1020 178 1025 175 1027C171 1031 169 1035 164 1043C160 1052 158 1055 155 1058C150 1062 133 1084 127 1094C125 1098 122 1102 121 1104C119 1106 117 1109 116 1111C115 1113 112 1118 109 1121C107 1124 103 1129 101 1133C99 1137 96 1142 94 1145C92 1147 90 1152 88 1155C87 1158 85 1162 84 1164C71 1180 64 1204 69 1209C73 1213 76 1212 83 1204C87 1200 92 1195 94 1193C96 1192 101 1187 105 1183C112 1175 130 1160 136 1158C138 1158 143 1155 148 1152C163 1142 205 1123 220 1120C225 1119 232 1117 235 1116C243 1113 262 1108 266 1108C267 1108 276 1107 284 1105C332 1097 416 1099 449 1109C452 1110 459 1111 464 1112C468 1113 478 1114 485 1116C492 1118 501 1119 505 1120C514 1122 542 1131 553 1135C557 1137 566 1140 573 1142C580 1144 590 1148 595 1150C599 1152 605 1154 607 1155C609 1156 615 1159 621 1162C627 1164 633 1167 634 1167C635 1168 639 1170 641 1171C648 1175 656 1175 662 1170C671 1164 682 1155 687 1151C690 1148 694 1145 697 1144C699 1143 704 1138 709 1133C714 1129 723 1122 729 1118C735 1115 743 1109 747 1106C751 1103 761 1095 771 1089C780 1082 791 1074 796 1070C802 1065 809 1060 827 1049C830 1048 835 1045 837 1043C840 1041 846 1037 850 1035C854 1033 859 1030 862 1029C871 1023 902 1005 910 1002C914 1000 919 997 922 996C924 994 927 993 929 992C938 989 952 981 955 978C960 974 960 970 957 961C951 942 949 865 951 715C953 512 952 472 943 434C941 428 939 419 938 415C937 410 935 403 934 400C932 397 929 388 926 381C920 366 912 347 908 341C907 339 904 334 902 329C900 324 895 317 892 312C878 292 873 285 869 281C867 279 864 275 862 272C856 263 830 238 820 231C818 230 814 227 812 225C810 223 806 219 804 218C801 216 796 213 793 210C783 203 749 185 729 176C716 172 705 167 703 165C701 164 694 161 686 159C678 157 664 153 654 150C644 147 633 144 629 143C626 142 618 141 612 140C606 138 596 136 589 136C582 135 575 134 575 134C575 133 570 133 565 132C560 132 550 130 543 130C523 127 506 126 480 125C466 124 452 124 448 123C441 122 406 121 340 119C299 118 278 117 252 113C247 113 239 112 233 111C226 110 218 109 214 108C209 106 203 105 200 104C180 100 133 85 120 78C114 75 111 72 104 65C100 60 95 55 94 54C91 51 83 51 81 54M507 320C494 321 493 322 493 337C493 342 493 349 492 353C491 359 490 891 491 912C491 928 490 927 516 929C541 930 569 934 577 936C588 939 606 944 610 945C613 945 622 948 641 954C645 955 654 957 661 959C669 961 678 964 682 965C686 967 695 970 703 973C710 976 717 979 719 980C721 981 725 983 729 984C732 985 739 988 744 991C753 995 767 1000 771 1000C771 1000 773 999 774 998L776 997 776 806C776 682 776 606 775 591C774 577 774 565 774 564C774 526 763 478 749 457C747 454 745 451 745 450C745 448 741 442 739 440C739 439 736 436 734 433C732 430 728 425 725 421C722 417 718 413 716 411C715 408 712 405 710 404C708 402 704 399 702 396C700 393 695 389 690 386C686 383 680 379 677 376C665 367 651 359 637 354C633 352 627 349 624 348C621 346 614 344 609 343C604 342 598 340 595 338C586 335 576 331 570 329C566 328 559 326 555 325C540 320 525 319 507 320M448 340C446 341 442 344 440 345C421 355 421 355 404 385C403 387 402 392 401 397C400 402 399 409 398 413C390 444 389 580 396 610C396 613 397 619 397 622C397 626 398 635 399 643C401 661 401 727 399 743C398 755 393 775 389 789C388 794 386 802 385 807C380 823 364 858 358 865C356 867 351 873 347 878C344 883 335 894 328 902C320 911 314 919 312 922C311 924 306 929 302 933C298 937 293 942 291 944C288 950 275 964 265 973C258 979 255 984 257 986C259 987 274 982 282 978C286 976 290 974 290 974C291 974 295 972 299 970C305 965 319 960 331 958C334 957 339 956 342 954C345 953 351 951 356 950C360 948 367 946 371 944C381 940 383 939 399 937C406 936 416 934 421 932C426 931 433 929 442 929C457 927 460 926 460 923C463 912 461 370 459 351C457 337 454 334 448 340M548 570C545 571 543 576 543 588C542 601 541 606 537 609C527 618 534 627 545 619C554 613 553 613 636 614L712 614 720 617C733 621 737 618 736 607C735 602 736 600 741 594C746 589 746 584 743 581C741 579 740 579 725 582C712 585 632 587 607 584C598 584 588 583 583 583C572 583 569 582 562 575C559 572 555 570 555 570C554 570 553 570 552 570C551 569 549 570 548 570M546 727C544 730 544 731 544 735C545 745 544 750 542 760C538 772 538 776 541 777C545 779 549 777 555 771C561 763 563 763 575 760C590 757 612 757 658 758C705 759 709 760 719 764C731 770 735 769 735 757C735 751 735 749 733 745L730 739 732 735C739 726 735 724 718 727C708 729 707 729 643 729C608 728 575 728 572 727C552 724 549 725 546 727',34.2,5.2),
 N=glyph('M756 87C755 88 750 93 745 98C741 104 734 110 731 112C723 118 710 131 706 137C704 140 701 144 699 145C695 148 678 164 675 168C674 170 666 179 656 189C625 221 622 224 617 230C609 239 604 246 601 252C599 255 596 260 593 262C588 268 588 273 591 276C596 281 604 277 624 263C636 255 642 253 658 253C672 253 683 255 691 258C694 260 700 262 704 264C714 268 725 273 740 282C747 287 755 292 758 294C761 295 766 299 768 301C771 303 775 305 778 306C781 307 784 309 786 311L791 316 791 414C791 523 791 517 784 519C775 521 770 520 767 516C763 511 762 510 756 508C749 506 683 504 676 505C674 506 669 506 665 505C654 504 650 508 653 518C657 535 658 536 668 533C675 531 716 532 733 535C738 535 747 536 753 537C762 538 764 538 768 541C771 543 773 544 778 544C785 544 789 545 791 548C792 550 793 602 794 736C795 767 795 787 796 793C798 807 795 816 790 813C787 812 778 798 777 793C776 791 774 787 772 784C770 782 768 779 768 779C768 777 759 758 755 752C752 747 745 734 743 728C742 726 740 723 738 721C737 718 733 712 731 707C728 702 724 693 721 689C718 684 713 675 710 669C707 662 703 656 702 654C701 651 699 648 698 646C697 643 692 634 687 625C683 616 678 606 676 603C675 599 673 595 671 593C669 591 667 586 665 582C658 566 655 558 652 555C651 554 649 550 648 547C647 545 644 539 641 533C638 528 635 522 634 520C633 517 632 513 630 511C627 507 624 501 617 487C615 483 612 478 611 476C610 474 608 470 607 468C603 459 589 433 587 430C585 426 569 396 567 392C566 390 563 384 560 378C557 373 552 365 550 360C548 355 545 350 544 348C542 346 537 337 533 328C528 319 519 302 513 290C507 279 501 268 500 266C499 265 494 256 490 248C485 239 480 229 478 226C476 223 472 217 471 213C469 209 466 204 464 202C462 200 459 196 458 194C457 191 454 187 451 184C449 181 443 173 439 167C434 161 429 154 428 152C423 147 397 125 391 121C387 118 384 116 383 115C381 114 378 112 375 111C372 110 365 107 359 104C352 101 342 98 330 94L313 90 288 89L264 89 249 92C228 98 215 103 206 109C203 110 199 112 197 113C189 116 181 122 160 140C158 142 155 144 153 145C149 148 129 169 127 173C126 175 124 178 122 179C110 190 89 232 86 252C85 257 83 263 82 266C78 276 80 285 87 288C92 290 95 288 98 281C100 276 103 272 114 260C118 255 132 243 136 242C137 241 140 239 143 238C146 236 150 234 152 233C158 231 180 230 190 230C201 231 233 239 239 243C241 244 245 246 248 248C254 251 256 253 258 262C259 266 260 268 259 270C258 272 258 318 257 382C257 518 257 519 254 522C252 525 245 526 223 526C209 526 199 528 193 532C190 534 186 537 183 538C178 541 170 551 167 558C166 561 164 566 162 569C160 573 159 578 158 583C158 587 157 591 155 593C152 597 138 639 136 650C135 658 133 665 130 680C128 693 129 705 133 707C136 707 144 703 153 696C162 690 179 681 188 679C197 676 239 677 250 680C255 681 256 684 258 696C260 709 258 889 255 923C254 933 253 937 248 938C234 941 190 967 170 984C165 988 160 992 158 995C156 997 152 1000 149 1002C145 1004 140 1009 136 1013C132 1017 125 1022 120 1026C108 1035 106 1037 103 1044C101 1047 97 1054 93 1059C89 1064 85 1070 84 1072C83 1074 78 1079 74 1084C69 1088 65 1093 64 1094C63 1096 62 1100 60 1103C53 1119 61 1125 77 1114C81 1111 86 1108 89 1107C91 1106 96 1104 98 1103C101 1101 107 1098 113 1096C119 1094 125 1091 127 1090C131 1088 131 1088 155 1085C181 1083 217 1086 239 1092C271 1101 297 1111 307 1117C309 1119 314 1121 318 1122C325 1124 328 1126 343 1135C353 1141 363 1148 371 1155C380 1163 387 1161 399 1144C402 1140 406 1135 409 1131C413 1128 416 1123 417 1121C418 1119 423 1113 428 1109C432 1104 438 1098 441 1094C451 1080 463 1067 477 1053C481 1049 487 1043 489 1040C493 1034 516 1009 528 997C541 985 538 983 509 982C490 981 487 981 482 979C479 978 472 976 467 975C462 975 453 973 449 971C427 964 416 961 402 958C394 956 382 952 376 950C370 948 360 945 355 944C342 942 322 937 320 936C320 935 319 933 318 932C317 928 318 871 320 849C321 841 321 809 322 778C323 714 323 717 330 715C333 714 335 714 340 715C358 720 374 721 431 722C481 722 483 722 487 716C489 714 493 710 495 707C501 702 501 698 498 694C496 693 494 693 460 693C425 693 424 693 412 691C404 689 395 687 390 686C386 686 377 683 371 681C355 676 346 675 336 676C326 676 323 675 323 669C321 659 321 446 322 411C323 391 323 367 323 357C323 338 323 335 327 335C331 335 334 338 335 342C337 349 344 365 347 368C348 371 352 378 356 386C360 393 365 403 368 408C371 412 374 418 375 420C376 422 378 426 379 429C381 431 383 436 385 439C386 443 388 446 388 447C389 448 391 452 393 456C397 464 398 466 404 476C406 479 412 489 416 499C421 509 426 520 429 523C435 532 443 548 456 573C461 583 466 594 467 596C469 598 472 605 474 610C477 615 481 622 483 625C485 627 487 630 487 630C487 631 488 634 490 638C492 641 494 646 496 649C497 651 499 654 500 655C500 656 505 664 509 673C514 682 521 695 525 702C531 714 539 729 554 760C566 783 576 804 579 810C583 815 602 852 628 904C630 906 633 913 635 918C637 923 640 929 641 931C643 933 647 940 650 947C653 954 657 961 658 962C659 964 661 968 663 971C664 975 667 980 669 984C672 988 675 994 677 998C679 1001 682 1007 684 1009C688 1014 693 1026 694 1032C695 1034 697 1037 699 1039C701 1042 705 1048 708 1055C711 1061 716 1070 719 1075C723 1080 728 1088 731 1092C733 1097 737 1102 739 1104C749 1114 765 1128 774 1137C780 1141 788 1148 791 1151C794 1153 798 1157 801 1158C803 1159 807 1161 810 1163C820 1170 826 1168 833 1154C834 1150 837 1146 839 1145C841 1143 844 1139 846 1136C852 1128 863 1113 869 1107C871 1105 874 1100 876 1098C878 1096 882 1090 886 1085C890 1080 894 1075 896 1073C900 1068 918 1048 922 1044C924 1043 930 1037 936 1031C950 1017 960 1009 969 1003C989 990 986 979 966 988C959 990 943 993 934 993C928 993 925 992 920 988C918 986 914 984 912 983C906 981 900 976 890 966C876 953 875 951 874 929C873 896 873 701 875 697C877 692 881 689 889 689C903 687 907 685 907 676C907 666 903 663 890 662C882 661 878 659 876 655C874 652 873 492 873 372L873 341 875 337C877 335 880 330 883 325C886 321 890 316 892 314C893 312 897 307 900 304C902 300 907 294 910 291C913 288 916 284 918 282C919 280 923 275 927 272C930 268 935 262 937 259C942 252 956 236 957 235C958 235 960 232 961 229C963 226 966 223 967 223C968 222 972 218 976 214C979 209 985 203 988 199C991 196 994 193 994 192C994 192 996 189 999 186C1005 179 1007 175 1007 170C1007 161 1001 160 990 165C978 170 966 173 958 171C954 171 944 170 936 169C919 168 907 165 894 160C872 150 850 138 841 132C839 130 836 129 833 128C831 127 827 125 825 123C823 121 818 118 813 116C808 114 802 110 800 108C797 106 791 101 785 98C779 95 773 92 770 90C766 86 761 85 756 87',62.5,4.6);
sticker('owner',1500,g=>{die(g,[J,D,N],7.500);g.fillStyle='#d5dae6';for(const p of[J,D,N])g.fill(p,'evenodd');g.fillStyle='#fdfdfb'},g=>{g.fillStyle='#fff';for(const p of[J,D,N])g.fill(p,'evenodd')},{glit:.08});
// holographic crystals (100 x 114)
const c1=P('M34 4L56 24L60 78L42 108L22 88L17 30Z'),f1=P('M34 4L30 34L17 30M30 34L46 33L56 24M30 34L35 86L22 88M46 33L50 82L60 78M35 86L50 82M35 86L42 108L50 82'),c2=P('M78 44L93 58L91 86L76 100L65 86L66 58Z'),f2=P('M78 44L76 62L66 58M76 62L93 58M76 62L77 84L65 86M77 84L91 86M77 84L76 100');
sticker('lab',800,g=>{die(g,[c1,c2],10);for(const p of[c1,c2]){g.fillStyle='#cfe3e6';g.fill(p)}},g=>{g.fillStyle='#fff';g.fill(c1);g.fill(c2)},{glit:.75,cool:.9,over:g=>{g.lineJoin='round';g.strokeStyle='#5f7fa6';g.lineWidth=1.7;for(const p of[c1,f1,c2,f2])g.stroke(p);g.fillStyle='#ffffff66';g.fill(P('M34 4L30 34L17 30Z'));g.fill(P('M78 44L76 62L66 58Z'));g.fillStyle='#3f6f9a33';g.fill(P('M46 33L56 24L60 78L50 82Z'))}});

// film camera (100 x 80)
const cb=P('M8 24H30L36 12H64L70 24H92V70H8Z');
sticker('camera',900,g=>{die(g,[cb],10);g.fillStyle='#c9cbd0';g.fill(cb);g.fillStyle='#24242a';g.fillRect(8,34,84,26);g.fillStyle='#8e9198';g.fillRect(13,18,12,6);g.fillStyle='#b0112c';g.fillRect(76,19,9,5);g.fillStyle='#fff';g.fillRect(43,16,14,9);g.fillStyle='#86a9c9';g.fillRect(44.5,17.5,11,6);
 for(const[r,c]of[[21,'#e3e4e7'],[18,'#17171b'],[14,'#34343c'],[10,'#0d0d14']]){g.fillStyle=c;g.beginPath();g.arc(50,46,r,0,7);g.fill()}const q=g.createRadialGradient(46,42,1,50,46,10);q.addColorStop(0,'#b9b3ff');q.addColorStop(.5,'#3d4a9a');q.addColorStop(1,'#10122a');g.fillStyle=q;g.beginPath();g.arc(50,46,8.5,0,7);g.fill();g.fillStyle='#fffd';g.beginPath();g.ellipse(46.5,42,2.3,1.6,-.6,0,7);g.fill();g.fillStyle='#f5bd1f';g.fillRect(14,64,20,2.4)});

// status light
const led=new T.Mesh(new T.CylinderGeometry(.05,.05,.03,28),new T.MeshStandardMaterial({color:0x1c2a20,emissive:0x2bff7a,emissiveIntensity:0,roughness:.3}));led.rotation.x=Math.PI/2;led.position.set(-1.82,-2.66,F+.006);into.add(led);
const glow=flat(.5,.5,new T.MeshBasicMaterial({map:tex(canvas(128,128,g=>{const q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(60,255,140,.9)');q.addColorStop(.3,'rgba(40,220,110,.28)');q.addColorStop(1,'rgba(40,220,110,0)');g.fillStyle=q;g.fillRect(0,0,128,128)})),transparent:true,depthWrite:false,opacity:0,toneMapped:false}),-1.82,-2.66,F+.022);

// USB-C port, plug and cable
const PX=.1,pill=(w,h,dep,m)=>{const r=h/2,s=new T.Shape();s.absarc(w/2-r,0,r,-Math.PI/2,Math.PI/2);s.absarc(-w/2+r,0,r,Math.PI/2,1.5*Math.PI);const e=new T.Mesh(new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:16}),m);e.rotation.x=Math.PI/2;return e};
const chrome=new T.MeshStandardMaterial({color:0xc9cbce,metalness:1,roughness:.2});
const rim=pill(.66,.27,.03,chrome);rim.position.x=PX;rim.position.y=-H/2+.05;L[5].add(rim);const hole=pill(.56,.18,.02,new T.MeshBasicMaterial({color:0x020202}));hole.position.x=PX;hole.position.y=-H/2+.015;L[5].add(hole);
const cable=new T.Group();L[5].add(cable);cable.position.x=PX;const tip=pill(.5,.14,.3,chrome);tip.position.y=-H/2+.16;cable.add(tip);
const bodyM=new T.MeshPhysicalMaterial({color:0x9c1029,roughness:.5,envMapIntensity:.6}),plug=pill(.72,.32,.55,bodyM);plug.position.y=-H/2-.1;cable.add(plug);
const neck=new T.Mesh(new T.CylinderGeometry(.115,.09,.3,24),bodyM);neck.position.y=-H/2-.78;cable.add(neck);
const curve=new T.CatmullRomCurve3([[0,-.8,0],[0,-1.4,0],[-.25,-2.2,.1],[-1.1,-3.1,.2],[-2.1,-4.3,.1],[-2.3,-7,0]].map(([x,y,z])=>new T.Vector3(x,-H/2+y,z)));
const cordA=curve.getPoints(6),cordB=[[0,-.9],[.02,-1.3],[.42,-1.72],[1.15,-1.8],[2.2,-1.62],[4,-1.3],[8,-.7]].map(([x,y])=>new T.Vector3(x,-H/2+y,0)),cord=new T.Mesh(new T.TubeGeometry(curve,90,.078,14),bodyM);cable.add(cord);let cordK=0;
// on the home page the cable hangs down. On open pages it bends off to the right, clear of the menu
function bendCord(k){if(Math.abs(k-cordK)<.002&&!(k===0&&cordK))return;cordK=k;cord.geometry.dispose();cord.geometry=new T.TubeGeometry(k?new T.CatmullRomCurve3(cordA.map((p,i)=>p.clone().lerp(cordB[i],k))):curve,90,.078,14)}

const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex(canvas(256,256,g=>{const q=g.createRadialGradient(128,128,20,128,128,128);q.addColorStop(0,'rgba(0,0,0,.42)');q.addColorStop(.55,'rgba(0,0,0,.17)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,256,256)})),transparent:true,depthWrite:false,toneMapped:false}));shade.scale.set(6.6,8,1);shade.position.set(.3,-.5,-2.7);rig.add(shade);


parts.led=[led,glow];
// fingerprints and a scratch on the glass
flat(SW,SH,new T.MeshBasicMaterial({map:tex(canvas(1024,918,g=>{for(const[x,y,r]of[[830,770,.4],[180,640,-.5],[905,560,.2]]){g.save();g.translate(x,y);g.rotate(r);for(let i=1;i<11;i++){g.strokeStyle='rgba(255,255,255,.055)';g.lineWidth=3;g.setLineDash([18+i*3,5,9,4]);g.beginPath();g.ellipse(0,i*2,i*5.500,i*7.500,0,0,7);g.stroke()}g.restore()}g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1.500;g.beginPath();g.moveTo(700,40);g.lineTo(812,190);g.moveTo(742,60);g.lineTo(800,130);g.stroke()})),transparent:true,depthWrite:false}),SX,SY,F+.016);

/* ---------- what is inside ---------- */
const gut=[null,null,null,null,null,null],inner=(i,f)=>{const g=new T.Group();g.position.z=bedZ(i)+.062;L[i].add(g);gut[i]=g;into=g;f(g);into=L[0]};
const print=(w,h,f)=>flat(w,h,new T.MeshStandardMaterial({map:tex(canvas(w*200|0,h*200|0,f)),transparent:true,metalness:.35,roughness:.55}),0,0,.004);
const metal=(c,r=.3)=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:r}),puck=(r,h,m,x,y,z)=>{const e=new T.Mesh(new T.CylinderGeometry(r,r,h,72),m);e.rotation.x=Math.PI/2;e.position.set(x,y,z+h/2);into.add(e);return e},brick=(w,h,z,m,x,y)=>{const e=new T.Mesh(new T.BoxGeometry(w,h,z),m);e.position.set(x,y,z/2);into.add(e);return e};
inner(1,()=>{brick(W-.5,H-.6,.05,metal(0x1b1c20,.4),0,0);for(let i=0;i<20;i++){const c=new T.Color(FOLDERS[1+i*3%5].screen);puck(.36,.14+(i*7%4)*.05,new T.MeshStandardMaterial({color:c,roughness:.45}),-1.35+(i%4)*.9,2-(i/4|0)*1,.05)}});
inner(2,()=>{print(W-.4,H-.4,(g,w,h)=>{g.strokeStyle='#ffffff30';g.lineWidth=3;g.strokeRect(20,20,w-40,h-40)});const cu=metal(0xd9824a,.28);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const c=new T.Mesh(new T.TorusGeometry(.33,.1,12,36),cu);c.position.set(Math.cos(a)*1.25,-1.05+Math.sin(a)*1.25,.1);into.add(c);puck(.17,.22,metal(0x55585f),Math.cos(a)*1.25,-1.05+Math.sin(a)*1.25,0)}puck(.62,.3,metal(0xe2508c,.3),0,-1.05,0);puck(.28,.42,metal(0xd8dade,.15),0,-1.05,0)});
inner(3,()=>{print(W-.2,H-.2,(g,w,h)=>{g.fillStyle='#0f5a43';g.beginPath();g.roundRect(0,0,w,h,56);g.fill();g.strokeStyle='#43b58a';g.lineWidth=4;for(let i=0;i<34;i++){const y=60+i*32,x=40+(i*137)%260;g.beginPath();g.moveTo(x,y);g.lineTo(x+120+(i*71)%240,y);g.lineTo(x+160+(i*71)%240,y+40);g.lineTo(x+160+(i*71)%240,y+90);g.stroke();g.fillStyle='#e7c768';g.beginPath();g.arc(x,y,7,0,7);g.fill()}});const chip=metal(0x15161a,.45);for(const[x,y]of[[-1,1.7],[.35,1.7],[-1,.35],[.35,.35]])brick(1.1,1.05,.16,chip,x,y);brick(2.4,.7,.12,metal(0x26272c,.4),-.35,-1.1);for(let i=0;i<9;i++)brick(.16,.42,.07,metal(0xe7c768,.25),-1.4+i*.35,-2.35);for(let i=0;i<4;i++)puck(.16,.3,metal(0xb9bcc3,.2),1.55,2+-i*.55,0)});
inner(4,()=>{print(W-.4,H-.4,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);[[0,'#9ff0e6'],[.35,'#c9c4ff'],[.65,'#ffc2dd'],[1,'#fff0b8']].forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.beginPath();g.roundRect(0,0,w,h,48);g.fill();g.fillStyle='#17171a';g.textAlign='center';g.textBaseline='middle';g.font='800 330px Barlow, sans-serif';g.fillText('JDN',w/2,h*.66);g.font='500 58px Barlow, sans-serif';g.fillText('Jerry Nguyen',w/2,h*.83);g.fillText('Product designer',w/2,h*.89)})});
for(let i=1;i<5;i++)for(const[x,y]of[[-1,1],[1,1],[1,-1],[-1,-1]]){into=gut[i];puck(.07,.05,metal(0xb9bcc3,.25),x*(W/2-.25),y*(H/2-.25),0)}into=L[0];
L.forEach((g,i)=>{const l=[];g.traverse(o=>o.isMesh&&l.push(o));parts['lay'+i]=l});

/* ---------- layout and frame loop ---------- */
let vw=1,vh=1,unit=1,grab0,shot;
const post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{m:{value:null},k:{value:0}},depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;uniform float k;void main(){vec4 c=texture2D(m,u);float g=dot(c.rgb,vec3(.3,.59,.11));gl_FragColor=vec4(mix(c.rgb,vec3(mix(g,c.a,.74)),k),mix(c.a,c.a*.9+min(c.a,.1),k));}'})),ps=new T.Scene(),pc=new T.Camera();post.frustumCulled=false;ps.add(post);
scene.traverse(o=>o.isLight&&o.layers.enable(1));R.autoClear=false;
function size(){vw=innerWidth;vh=innerHeight;R.setSize(vw,vh,false);cam.aspect=vw/vh;cam.updateProjectionMatrix();unit=2*22*Math.tan(11*Math.PI/180)/vh;const p=R.getPixelRatio();shot?.dispose();shot=new T.FramebufferTexture(vw*p|0,vh*p|0);post.material.uniforms.m.value=shot;if(paged)mark(file,true);dirty=true}
addEventListener('resize',size);size();
const v=new T.Vector3(),org=new T.Vector2();
const quad=(s,m)=>{const c=Math.cos(s.r),n=Math.sin(s.r),z=s.z??F+.02;return[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>{const a=i*s.w/2,b=j*s.h/2;v.set(s.x+a*c-b*n,s.y+a*n+b*c,z).applyMatrix4(m).project(cam);return[(v.x+1)/2*vw,(1-v.y)/2*vh]})};
function target(){ // where the drive rests, given how wide the page is
  if(small()){const h=paged?0:vh*.48;return{x:vw/2-vw*.14*openV,...(paged?{y:vh*.595+Math.min(vw*.84,vh*.42)*.69,w:Math.min(vw*.84,vh*.42)}:{y:vh-h*.5-6,w:Math.min(vw*.56,vh*.48*.6)*(1-.36*openV)})}}
  const l=vw*(paged?(vw<=1180?.72:.72):.5),s=vw-l;if(paged){const w=Math.min(s*.84,(vh-navH-92)/1.42),top=(vh-w*1.4-40-navH)/2;return{x:l+s*.5,y:top+w*.7,w}}
  const w=Math.min(s*.66,vh*.53);return{x:l+s*(.5-.06*openV),y:vh*(.465+.03*openV),w:lerp(w,Math.min(s*.38,vh*.33),openV)}}
place=()=>{if(!active||!pts[active])return;const p=pts[active],s=spot(active),a=p,X=a.reduce((q,b)=>q+b[0],0)/4,t=Math.min(...a.map(b=>b[1])),b=Math.max(...a.map(b=>b[1])),w=card.offsetWidth,h=card.offsetHeight;
    if(s.row!=null&&!small()){const L=Math.min(p[0][0],p[3][0]),cy=(p[0][1]+p[3][1])/2,y=clamp(cy-h*.4,12,vh-h-12);card.className=card.className.replace('below','').replace('side','').trim()+' side';card.style.left=Math.max(12,L-w-24)+'px';card.style.top=y+'px';card.style.setProperty('--ny',cy-y+'px');card.style.setProperty('--ox','100%');card.style.setProperty('--oy',cy-y+'px');return}card.classList.remove('side');
  if(!seat)seat=t-h-18>8?'above':'below';const x=clamp(X-w*.5,12,vw-w-12),y=clamp(seat==='above'?t-h-16:b+16,8,vh-h-8),nx=clamp(X-x,44,w-44);card.style.left=x+'px';card.style.top=y+'px';card.style.setProperty('--nx',nx+'px');card.style.setProperty('--ox',nx+'px');card.style.setProperty('--oy',seat==='above'?'100%':'0%');card.classList.toggle('below',seat==='below')};
const REST={x:-.2,y:-.36,z:-.045};let plug1=0,sway={x:0,y:0},lastDraw=0,dialA=0,at=null,awake=0,fade=0,lit=null,wasPaged=null,prev=performance.now();
const msg=$('#bootmsg'),say=m=>{if(msg.textContent!==m)msg.textContent=m};
const slip=[0,0,0,0,0,0],mx=()=>small()?mouse.x:clamp((mouse.x+1)/2*vw-at.x,-vw*.5,vw*.5)/(vw*.5);
const ray=new T.Raycaster(),im=new T.Matrix4(),nd=new T.Vector2();
local=(m,z,s)=>{const g=s&&s.side==='b'?back:L[0];nd.set(m.x,-m.y);ray.setFromCamera(nd,cam);ray.ray.applyMatrix4(im.copy(g.matrixWorld).invert());const o=ray.ray.origin,q=ray.ray.direction;if(Math.abs(q.z)<.05)return null;const k=(F-o.z)/q.z;let x=o.x+q.x*k,y=o.y+q.y*k;if(s){x-=s.x;y-=s.y;const a=Math.cos(-s.r),b=Math.sin(-s.r);[x,y]=[x*a-y*b,x*b+y*a]}return{x,y}};
peeled=id=>{const c=curl[id];return{L:c.L,part:c.L/(2*reach(c,c.x,c.y))}};
onGlass=e=>{if(flipped||!ready)return false;const p=local({x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1},0);return!!p&&Math.abs(p.x-SX)<SW/2&&Math.abs(p.y-SY)<SH/2};
function live(now,t,dt,ease){
  // asleep after a while with nobody around
  if(!napping&&ready&&!off&&!openTo&&!active&&!down&&now-lastMove>(paged?60000:22000))napping=true;// falls asleep and wakes on a slow curve with no start or stop you can feel
  if(still){nap=napping?1:0}else{const w=napping?2.8:3.4,h=dt/1000;napV+=((napping-nap)*w*w-napV*2*w)*h;nap=clamp(nap+napV*h,0,1);if(!napping&&nap<.002)nap=napV=0}bob+=dt/lerp(1900,1500,nap);
  // the magnet settles, and the dial rides along with it
  rpm*=Math.exp(-dt/(off?380:900));if(rpm<.002)rpm=0;push*=Math.exp(-dt/90);if(!still)dialTurn+=rpm*rpm*.006*dt;
  tint(now,dt,ease);paperU.on.value=awake*(off?.1:1);
  // layers
  openV+=(openTo-openV)*ease(down&&down.k==='open'?40:230);if(openTo===0&&openV<.002)openV=0;const e=io3(openV);solid.visible=openV<.004;
  L.forEach((g,i)=>{slip[i]+=((hot===i&&openTo?1:0)-slip[i])*ease(110);g.position.z=(2.5-i)*1.36*e*(1+(still?0:Math.sin(now/1600+i*.8)*.012));g.position.x=slip[i]*.7;if(gut[i])gut[i].scale.z=Math.max(.02,e)});
  // cable and stickers
  cut+=(cutTo-cut)*ease(off?170:70);
  for(const id in curl){const c=curl[id],s=spot(id),held=down&&down.k==='peel'&&down.id===id;let L=c.rest,x=-s.peel[0]*.7,y=-s.peel[1]*.7,q=130;
    if(held){const p=local(down.p,0,s);if(p){const vx=p.x-down.g.x,vy=p.y-down.g.y,l=Math.hypot(vx,vy);if(l>.02){x=vx/l;y=vy/l;const a=Math.max(.02,reach(c,x,y)+down.g.x*x+down.g.y*y);L=a*(1-Math.exp(-l/(.3*a+.04)))+l/2;L=Math.min(L,reach(c,x,y)*1.75);q=38}else{L=c.L;x=c.x;y=c.y}}}
    else if(peelTo[id]){L=peelTo[id];x=c.x;y=c.y}
    else if(c.L>.12){L=c.rest;x=c.x;y=c.y} // settling back the way it came
    else if((active===id||(down&&down.id===id))&&!small()){const p=local(mouse,0,s);if(p){const l=Math.hypot(p.x,p.y)||1;x=-p.x/l;y=-p.y/l;L=.13}}
    else if(!still&&!napping)L+=Math.max(0,Math.sin(now/2600+c.w*40))**24*.07;
    const e=ease(q);c.x+=(x-c.x)*e;c.y+=(y-c.y)*e;const n=Math.hypot(c.x,c.y)||1;c.L+=(L-c.L)*e;if(held&&Math.abs(c.L-c.said)>.12){c.said=c.L;0}bendTo(id,c.L,c.x/n,c.y/n)}
}
function tags(){layB.forEach((b,i)=>{let bx=-1e9,by=0;for(const[x,y]of[[W/2,H/2],[W/2,-H/2]]){v.set(x,y,(i===0?F:i===5?-F+.1:bedZ(i))).applyMatrix4(L[i].matrixWorld).project(cam);const X=(v.x+1)/2*vw;if(X>bx){bx=X;by=(1-v.y)/2*vh}}
  const cx=small()?vw-114:Math.min(vw-128,at.x+at.w*1.32);b.style.transform=`translate(${cx}px,${by-22}px)`;b.style.setProperty('--ln',Math.max(8,cx-bx-4)+'px');b.style.opacity=seg(openV,.55,.95)})}
function frame(now){
  requestAnimationFrame(frame);const t=(now-t0)/1000,dt=Math.min(50,now-prev);prev=now;const ease=(ms)=>still?1:1-Math.exp(-dt/ms);
  scale=at?at.w/W:100;const slide=outX(seg(t,0,1.35)),plugIn=seg(t,1.35,2)**3,go4=io3(seg(t,6.8,7.9)),z=1+.1*Math.sin(Math.PI*seg(t,3.3,6.8)),spin=-.2+io3(seg(t,3.3,6.8))*(Math.PI*2-.16);
  const mid={x:vw/2,y:vh*.45,w:Math.min(vw*.62,vh*.54)*z},goal=target();if(!at)at={...goal};
  if(!ready)at={...goal};else for(const k in at)at[k]+=(goal[k]-at[k])*ease(210);
  const m=still?0:1;if(!(down&&down.id&&down.at==='peel')){sway.x+=((ready&&!down?mouse.y*.11*m*(1-openV):0)-sway.x)*ease(220);sway.y+=((ready&&!down?mx()*.2*m*(1-openV):0)-sway.y)*ease(220);}
  if(ready){if(!down){if(!flipped)yawTo+=(Math.round(yawTo/(2*Math.PI))*2*Math.PI-yawTo)*(still?1:.03);pitch*=.95}yaw+=(yawTo-yaw)*ease(tau);if(tau>260&&Math.abs(yawTo-yaw)<.05)tau=260}
  if(paged){const k=small()?'':[goal.x-goal.w/2|0,goal.y+goal.w*.7+40|0].join();if(k!==navAt){navAt=k;const[a,b]=k.split(',');index.style.left=k?a+'px':'';index.style.top=k?b+'px':'';index.style.width=k?goal.w+'px':''}}
  live(now,t,dt,ease);const e3=io3(openV);
  const swing=Math.min(1,Math.abs(yawTo-yaw)/3),kick=t>2?Math.exp(-(t-2)*7)*Math.sin((t-2)*30)*.09:0;
  const X=lerp(mid.x+(1-slide)*vw,at.x,go4),Y=lerp(mid.y,at.y,go4),k=lerp(mid.w,at.w*(1-.1*Math.sin(Math.PI*swing)),go4)*unit/W;
  rig.position.set((X-vw/2)*unit,(vh/2-Y)*unit,0);rig.scale.setScalar(k);
  const sk=now-shake,jolt=still?0:Math.exp(-sk/140)*Math.sin(sk/18)*.05,br=ready&&!still?Math.sin(bob):0;
  d.rotation.set(lerp(lerp(-.2,REST.x,go4),-1.02,e3)+pitch+sway.x+nap*.2,lerp(lerp(spin,REST.y+Math.PI*2,go4)+yaw+sway.y+(1-slide)*-1.1,Math.PI*2*Math.round((yaw+Math.PI*2)/(2*Math.PI)),e3),lerp(REST.z*go4+(1-slide)*.2,-.5,e3)+jolt-nap*.05);d.position.y=kick+jolt+br*(.035+nap*.03)-nap*.12;d.scale.setScalar(1+br*.006*(1+nap));
  plug1+=((paged?1:0)-plug1)*ease(paged?170:260);cable.position.y=(1-plugIn)*-3.2-cut-e3*9;cable.rotation.z=still?0:Math.sin(now/900)*.05*Math.min(1,cut);bendCord(plug1<.003?0:plug1>.997?1:plug1);cable.visible=openV<.9;shade.material.opacity=slide*.8;
  if(t>2&&!snapped){snapped=true;0}if(t>2.35&&!spun){spun=true;0}
  const on=t>2.35?seg(t,2.35,2.9):0;const lv=off?0:on*(1-.6*nap);led.material.emissiveIntensity=lv*2.4;glow.material.opacity=lv*.7;
  dialA+=(-dialTurn-dialA)*ease(130);dial.rotation.z=dialA;
  for(const[id,g]of[['prev',kPrev],['next',kNext]])g.position.z=F-.045*Math.max(0,1-(now-(press[id]??-1e9))/180);const dz=.05*Math.max(0,1-(now-(press.dial??-1e9))/200);dial.position.z=F-dz;dtop.position.z=F+.252-dz;
  if(ready&&!touched&&!still&&!napping&&!off&&!openTo&&now-lastDraw>60){const i=Math.floor(now/6500)%FOLDERS.length;if(i!==dir)dir=i}
  awake+=((off&&now-shake>1400?.0:ready?1:on)-awake)*ease(110);if(now-lastDraw>(nap>.01&&nap<.97?0:nap>.5?900:now-listAt<560||rowMove||now-factAt<640||Math.abs(hand)>.01?0:50)||dirty){lastDraw=now;dirty=false;screen(now,t,awake)}
  if(wasPaged!==paged+'/'+dir+menu){wasPaged=paged+'/'+dir+menu;relabel()}
  if(!ready)say(t<2?'Connecting':t<3.3?'Mounting personal drive…':t<6.8?'Scanning':'Ready');if(t>=6.9&&!ready){finish()}
  d.updateWorldMatrix(true,true);const fz=v.setFromMatrixColumn(d.matrixWorld,2).normalize().z;
  for(const s of SPOTS){const b=btn[s.id],away=s.side==='f'?fz<.2:fz>-.2;if(s.id==='plug'){s.y=-3.36-cut;b.classList.toggle('away',paged||openV>.05);if(paged||openV>.05)continue}else b.classList.toggle('away',away||openV>.05||(off&&!s.peel));if(!away&&(openV>.05||(off&&!s.peel))){if(active===s.id)hide();continue}if(away){if(active===s.id)hide();continue}
   const p=pts[s.id]=quad(s,s.side==='b'?back.matrixWorld:s.id==='plug'?L[5].matrixWorld:d.matrixWorld),xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),a=Math.min(...xs),c=Math.min(...ys);b.style.transform=`translate(${a}px,${c}px)`;b.style.width=Math.max(...xs)-a+'px';b.style.height=Math.max(...ys)-c+'px'}
  place();if(!lays.hidden)tags();
  R.clear();cam.layers.enableAll();R.render(scene,cam);
  // everything but the hovered object drains to pale grey
  const on2=active?(spot(active).row!=null?'screen':active):hot!==null&&openV>.6?'lay'+hot:null;if(on2){const g=on2;if(lit!==g){lit&&parts[lit].forEach(e=>e.layers.set(0));lit=g;parts[g].forEach(e=>e.layers.enable(1))}}
  fade+=(((on2&&!(down&&down.k==='peel'))?1:0)-fade)*ease(90);floor.style.opacity=1;
  if(fade>.01){R.copyFramebufferToTexture(org,shot);post.material.uniforms.k.value=fade;R.render(ps,pc);R.clearDepth();cam.layers.set(1);R.render(scene,cam);cam.layers.enableAll()}
}
const deep=FOLDERS.some(f=>f.id===location.hash.slice(1).split('/')[0]);t0=performance.now()-(still||deep?60000:0);requestAnimationFrame(frame);
addEventListener('visibilitychange',()=>{if(!document.hidden&&!ready)t0=Math.max(t0,performance.now()-8000)});
}
build().catch(e=>{console.error(e);B.classList.add('nogl');finish()});
}
