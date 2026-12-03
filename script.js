(function(){
var faces=[
 ['M30 38l12 -3M60 36l12 2M34 46c4-3 9-2 11 1M60 47c4-3 9-2 11 1M52 48v30c-3 3-3 6 1 6M42 88c6 2 14 2 20 0M40 96l22 2','Brow, eyes, nose, mouth. One pass.'],
 ['M30 40l8 22M72 40l-8 22M40 62l12 14l12-14M36 86l30 4M40 92l24 0','Heavy pencil: the nose becomes a shadow.'],
 ['M36 42c6-4 12-3 14 2M60 40c6-3 14-3 18 1M52 46c2 14 0 24-6 32M46 78c6 3 10 1 14-2M40 100c5-3 8 0 12 2l8-4l-8-4','The line never lifts.'],
 ['M20 70c0-40 12-58 34-58s34 18 34 58s-14 62-34 62s-34-22-34-62M34 60l16-6M62 56l18 4M40 70c4-5 9-4 12 0M66 70c4-5 9-4 12 0M56 76v26c-3 3-3 5 2 5M44 118c8 3 20 3 28-2M46 124c6 2 18 2 24 0','The most careful one.']
];
var fr=document.getElementById('frames'),cap=document.getElementById('cap');
faces.forEach(function(f,i){
 var b=document.createElement('button');b.className='frame';b.style.setProperty('--i',i);b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Traced face '+(i+1));
 b.innerHTML='<svg viewBox="0 0 108 '+(i==3?140:108)+'" preserveAspectRatio="xMidYMid slice"><path pathLength="1" d="'+f[0]+'"/></svg><span class="tag">'+f[1]+'</span>';
 b.onclick=function(){[].forEach.call(fr.children,function(c){c.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');cap.textContent='Face '+(i+1)+': '+f[1]};
 fr.appendChild(b);
});

var cv=document.getElementById('cv'),ctx=cv.getContext('2d'),paper=document.getElementById('paper'),hint=document.getElementById('hint');
var tool='pencil',col='#2f4fa8',mirror=false,strokes=[],cur=null,dpr=window.devicePixelRatio||1;
function size(){var r=paper.getBoundingClientRect();cv.width=r.width*dpr;cv.height=r.height*dpr;draw()}
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}
function R(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function seg(p,q,fn){var dx=q[0]-p[0],dy=q[1]-p[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));for(var k=0;k<n;k++)fn(p[0]+dx*k/n,p[1]+dy*k/n)}
function line(a,b,ox,oy){ctx.beginPath();ctx.moveTo(a[0]+ox,a[1]+oy);ctx.lineTo(b[0]+ox,b[1]+oy);ctx.stroke()}
function trace(P){ctx.beginPath();P.forEach(function(pt,i){i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1])});ctx.stroke()}
function brush(s,P){
 if(P.length<2)P=[P[0],[P[0][0]+.1,P[0][1],P[0][2]]];
 var t=s.tool,ink=css('--ink'),w=0,sd=0,i,j,a,b,dx,dy,d,v,g,dark=matchMedia('(prefers-color-scheme:dark)').matches;
 ctx.lineCap=ctx.lineJoin='round';ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 if(t==='pencil'){
  [[1.6,.55],[.8,.9]].forEach(function(p){ctx.strokeStyle=ink;ctx.globalAlpha=p[1];ctx.lineWidth=p[0];trace(P)});
 }else if(t==='eraser'){
  ctx.globalCompositeOperation='destination-out';ctx.lineWidth=22;trace(P);
 }else if(t==='charcoal'){
  ctx.strokeStyle=ink;ctx.globalAlpha=.07;ctx.lineWidth=13;trace(P);
  ctx.fillStyle=ink;
  for(i=1;i<P.length;i++)seg(P[i-1],P[i],function(x,y){
   sd++;
   for(var q=0;q<7;q++){var an=R(sd*7+q)*6.283,r=Math.sqrt(R(sd*13+q))*6.5;ctx.globalAlpha=.1+R(sd*5+q)*.32;ctx.fillRect(x+Math.cos(an)*r,y+Math.sin(an)*r,.8+R(sd*3+q)*1.7,.8+R(sd*3+q+.5)*1.7)}
  });
 }else{
  for(i=1;i<P.length;i++){
   a=P[i-1];b=P[i];dx=b[0]-a[0];dy=b[1]-a[1];d=Math.hypot(dx,dy)||1;v=d/Math.max(4,b[2]-a[2]);
   if(t==='paint'){
    g=Math.max(7,19-v*6);w=w?w*.85+g*.15:g;
    ctx.strokeStyle=s.col;ctx.globalAlpha=.93;ctx.lineWidth=w;line(a,b,0,0);
    ctx.lineWidth=1.1;
    [[-.38,'rgba(0,0,0,.16)'],[-.14,'rgba(255,255,255,.3)'],[.12,'rgba(255,255,255,.22)'],[.3,'rgba(0,0,0,.14)']].forEach(function(br,n){
     ctx.strokeStyle=br[1];ctx.globalAlpha=.5+R(i*4+n)*.5;line(a,b,-dy/d*w*br[0],dx/d*w*br[0]);
    });
   }else{
    g=Math.max(.9,3.6-v*1.4);w=w?w*.8+g*.2:g;
    ctx.strokeStyle=dark?'#b9c8f2':'#1b2a5c';ctx.globalAlpha=1;ctx.lineWidth=w;line(a,b,0,0);
   }
  }
 }
}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cv.width,cv.height);
 var W=cv.width/dpr;
 strokes.forEach(function(s){brush(s,s);if(mirror)brush(s,s.map(function(p){return [W-p[0],p[1],p[2]]}))});
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function pos(e){var r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top,e.timeStamp]}
cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);cur=[pos(e)];cur.tool=tool;cur.col=col;strokes.push(cur);hint.style.display='none';draw()});
cv.addEventListener('pointermove',function(e){if(!cur)return;cur.push(pos(e));draw()});
['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(){cur=null})});
document.getElementById('undo').onclick=function(){strokes.pop();draw();if(!strokes.length)hint.style.display=''};
document.getElementById('clear').onclick=function(){strokes=[];draw();hint.style.display=''};
window.addEventListener('resize',size);size();

var vid=document.getElementById('vid'),camBtn=document.getElementById('cam'),stream=null;
camBtn.onclick=function(){
 if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null;paper.classList.remove('cam');camBtn.textContent='Show my camera behind the paper';return}
 try{
  navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}}).then(function(s){stream=s;vid.srcObject=s;vid.play();paper.classList.add('cam');camBtn.textContent='Turn camera off'}).catch(function(){camBtn.textContent='Camera unavailable. Draw from memory.'});
 }catch(err){camBtn.textContent='Camera unavailable. Draw from memory.'}
};

var qs=['What do you notice first about my face?','Does it feel different to be drawn by touch than by sight?','What did you leave out, and why?','When do you feel most recognized by a friend?','What does being perceived ask of you?','Which feature of yours did you not want me to draw?','What would a friendship look like if it were a drawing?'];
var qi=-1,pr=document.getElementById('prompt');
function nextQ(){qi=(qi+1)%qs.length;pr.textContent=qs[qi]}
document.getElementById('next').onclick=nextQ;nextQ();

var bars=document.getElementById('bars');
for(var i=0;i<56;i++){var el=document.createElement('i');el.style.setProperty('--h',(10+Math.abs(Math.sin(i*.7)*Math.cos(i*.23))*90)+'%');el.style.animationDelay=(i*37%900)+'ms';bars.appendChild(el)}
var aud=document.getElementById('aud');
document.getElementById('file').onchange=function(e){var f=e.target.files[0];if(!f)return;aud.src=URL.createObjectURL(f);aud.hidden=false;aud.play().catch(function(){})};
aud.onplay=function(){bars.classList.add('live')};aud.onpause=aud.onended=function(){bars.classList.remove('live')};

/* friend selfie + eyes closed */
var fp=document.getElementById('fpaper'),fcv=document.getElementById('fcv'),fcx=fcv.getContext('2d'),fs=[],fcur=null,fimg=document.getElementById('fimg'),fh=document.getElementById('fhint'),eb=document.getElementById('eyes'),eb2=document.getElementById('eyes2');
function fdraw(){
 fcx.setTransform(dpr,0,0,dpr,0,0);fcx.clearRect(0,0,fcv.width,fcv.height);
 fcx.strokeStyle=css('--blue');fcx.lineWidth=2.6;fcx.lineCap=fcx.lineJoin='round';
 fs.forEach(function(s){fcx.beginPath();s.forEach(function(p,i){i?fcx.lineTo(p[0],p[1]):fcx.moveTo(p[0],p[1])});fcx.stroke()});
}
function fsz(){var r=fp.getBoundingClientRect();fcv.width=r.width*dpr;fcv.height=r.height*dpr;fdraw()}
function fpos(e){var r=fcv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
fcv.addEventListener('pointerdown',function(e){fcv.setPointerCapture(e.pointerId);fcur=[fpos(e)];fs.push(fcur);fh.style.display='none';fdraw()});
fcv.addEventListener('pointermove',function(e){if(fcur){fcur.push(fpos(e));fdraw()}});
['pointerup','pointercancel'].forEach(function(n){fcv.addEventListener(n,function(){fcur=null})});
document.getElementById('fundo').onclick=function(){fs.pop();fdraw()};
document.getElementById('fclear').onclick=function(){fs=[];fdraw()};
document.getElementById('selfie').onchange=function(e){var f=e.target.files[0];if(!f)return;fimg.src=URL.createObjectURL(f);fimg.hidden=false;fh.style.display='none'};
addEventListener('resize',fsz);fsz();
function eyes(on){
 document.body.classList.toggle('closed',on);
 eb.setAttribute('aria-checked',on);eb2.setAttribute('aria-checked',on);
 eb.textContent='Eyes closed: '+(on?'on':'off');toast(on?'Eyes closed. Press Esc to open':'Eyes open');
}
eb.onclick=function(){eyes(!document.body.classList.contains('closed'))};
eb2.onclick=function(){eyes(false)};
addEventListener('keydown',function(e){if(e.key==='Escape')eyes(false)});

/* stranger prototype (simulated) */
var mt=document.getElementById('meet'),mbtn=document.getElementById('match'),lg=document.getElementById('log'),chips=document.getElementById('chips'),tp=document.getElementById('tpaper'),tcv=document.getElementById('tcv'),tcx=tcv.getContext('2d'),ts=[],tcur=null,asked=0,msgIn=document.getElementById('msg');
var names=['Marisol','Theo','Anh','Dara','Jun','Noor'];
var canned=[['feel','It felt strange at first, then calming. I stopped worrying about getting it right.'],['recogn','When you traced my forehead I thought: oh, that is how I hold my face.'],['leave out','I skipped my mouth. It felt like too much to look at.'],['friend','Friends who notice small things make me feel known. This felt like that.'],['perceiv','Being drawn slowly felt gentler than being photographed.'],['touch','Drawing by touch made me slow down. My hand knew things my eyes did not.']];
var generic=['Hard to explain. It was quiet, and I liked that.','I kept wanting to look at the sheet, but I tried to just feel.','It made me curious about you too.'];
var theirQs=['What did you notice about my nose?','Did you trace me the way you would trace a friend?'];
function say(t,c){var d=document.createElement('div');d.className='msg '+c;d.textContent=t;lg.appendChild(d);lg.scrollTop=lg.scrollHeight;return d}
function ask(t){
 t=t.trim();if(!t)return;done('stranger');say(t,'me');
 var ty=say('typing…','them typing'),l=t.toLowerCase(),r=null;
 canned.forEach(function(c){if(!r&&l.indexOf(c[0])>-1)r=c[1]});
 if(!r)r=generic[asked%generic.length];
 asked++;
 setTimeout(function(){
  ty.className='msg them';ty.textContent=r;
  if(asked===2||asked===4)setTimeout(function(){say(theirQs[asked/2-1],'them')},900);
 },1100+Math.random()*900);
}
function tdraw(){
 tcx.setTransform(dpr,0,0,dpr,0,0);tcx.clearRect(0,0,tcv.width,tcv.height);
 tcx.strokeStyle=css('--blue');tcx.lineWidth=2.4;tcx.lineCap=tcx.lineJoin='round';
 ts.forEach(function(s){tcx.beginPath();s.forEach(function(p,i){i?tcx.lineTo(p[0],p[1]):tcx.moveTo(p[0],p[1])});tcx.stroke()});
}
function tsz2(){var r=tp.getBoundingClientRect();tcv.width=r.width*dpr;tcv.height=r.height*dpr;tdraw()}
function tpos(e){var r=tcv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
tcv.addEventListener('pointerdown',function(e){tcv.setPointerCapture(e.pointerId);tcur=[tpos(e)];ts.push(tcur);tdraw()});
tcv.addEventListener('pointermove',function(e){if(tcur){tcur.push(tpos(e));tdraw()}});
['pointerup','pointercancel'].forEach(function(n){tcv.addEventListener(n,function(){tcur=null})});
document.getElementById('tclear').onclick=function(){ts=[];tdraw()};
addEventListener('resize',function(){if(!mt.hidden)tsz2()});
document.getElementById('send').onclick=function(){ask(msgIn.value);msgIn.value=''};
msgIn.addEventListener('keydown',function(e){if(e.key==='Enter'){ask(msgIn.value);msgIn.value=''}});
mbtn.onclick=function(){
 mbtn.disabled=true;mbtn.textContent='Finding someone with a sheet up…';
 setTimeout(function(){
  var n=Math.floor(Math.random()*faces.length),nm=names[Math.floor(Math.random()*names.length)];
  document.getElementById('tpath').setAttribute('d',faces[n][0]);
  document.getElementById('who').textContent=nm+' just finished their sheet. Trace over it.';
  lg.innerHTML='';asked=0;ts=[];
  say('Hi, I’m '+nm+'. Ask me anything about drawing.','them');
  chips.innerHTML='';
  qs.slice(0,4).forEach(function(q){var b=document.createElement('button');b.className='b';b.textContent=q;b.onclick=function(){ask(q)};chips.appendChild(b)});
  mt.hidden=false;tsz2();mbtn.disabled=false;mbtn.textContent='Find another stranger';
 },1500);
};

/* navigation, reveal, toast, lightbox, shortcuts */
document.documentElement.classList.add('js');
var tt;
function toast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},1800)}
function done(id){var a=document.querySelector('#links a[href="#'+id+'"],nav a[href="#'+id+'"]');if(a)a.dataset.done='1'}
cv.addEventListener('pointerdown',function(){done('try')});
fcv.addEventListener('pointerdown',function(){done('friend')});
var secs=[].slice.call(document.querySelectorAll('main section')),navs=document.querySelectorAll('nav a');
secs.forEach(function(s){s.classList.add('rv')});
if('IntersectionObserver' in window){
 var rvo=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');rvo.unobserve(en.target)}})},{threshold:.06});
 secs.forEach(function(s){rvo.observe(s)});
 var spy=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting)[].forEach.call(navs,function(a){a.setAttribute('aria-current',a.getAttribute('href')==='#'+en.target.id)})})},{rootMargin:'-40% 0px -55% 0px'});
 secs.forEach(function(s){if(s.id)spy.observe(s)});
}else secs.forEach(function(s){s.classList.add('in')});
var bar=document.getElementById('bar');
addEventListener('scroll',function(){var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?scrollY/h:0)+')'},{passive:true});

var lb=document.getElementById('lb'),li=0;
function lbShow(i){var c=fr.children;li=(i+c.length)%c.length;var f=c[li];document.getElementById('lbimg').innerHTML=f.querySelector('svg,img').outerHTML;document.getElementById('lbcap').textContent=(f.querySelector('.tag')||{}).textContent||''}
fr.addEventListener('click',function(e){var f=e.target.closest('.frame');if(!f)return;lbShow([].indexOf.call(fr.children,f));if(!lb.open)lb.showModal()});
document.getElementById('lbp').onclick=function(){lbShow(li-1)};
document.getElementById('lbn').onclick=function(){lbShow(li+1)};
document.getElementById('lbx').onclick=function(){lb.close()};
lb.addEventListener('click',function(e){if(e.target===lb)lb.close()});
lb.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')lbShow(li-1);if(e.key==='ArrowRight')lbShow(li+1)});

addEventListener('keydown',function(e){
 var tg=e.target.tagName;
 if(tg==='INPUT'||tg==='TEXTAREA'||e.metaKey||e.ctrlKey||e.altKey||lb.open)return;
 var r=paper.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
 var k=e.key.toLowerCase(),i='12345'.indexOf(k);
 if(k.length===1&&i>-1){tbs[i].click();toast(tbs[i].textContent)}
 else if(k==='z')document.getElementById('undo').click();
 else if(k==='m')mb.click();
 else if(k==='c')document.getElementById('clear').click();
});

/* tools */
var tl=document.getElementById('tools'),tn=document.getElementById('tnote'),tbs=tl.querySelectorAll('[data-tool]'),sws=tl.querySelectorAll('.sw');
var notes={pencil:'Graphite. Light lines build into shade.',charcoal:'Crumbly and soft. Go slowly for dark.',paint:'Wet bristles. Slow strokes go thick.',pen:'Ink. Fast strokes thin out.',eraser:'Lifts whatever is beneath it.'};
[].forEach.call(tbs,function(b){b.onclick=function(){tool=b.dataset.tool;tl.dataset.t=tool;[].forEach.call(tbs,function(o){o.setAttribute('aria-pressed',o===b)});tn.textContent=notes[tool]}});
[].forEach.call(sws,function(b){b.style.background=b.dataset.c;b.onclick=function(){col=b.dataset.c;[].forEach.call(sws,function(o){o.setAttribute('aria-pressed',o===b)})}});

/* mirror + add to wall */
var mb=document.getElementById('mir');
mb.onclick=function(){mirror=!mirror;mb.setAttribute('aria-pressed',mirror);draw();toast(mirror?'Mirror on':'Mirror off')};
var wall=document.querySelector('.wall');
document.getElementById('add').onclick=function(){
 if(!strokes.length){toast('Draw something first');return}
 var t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;
 var x=t.getContext('2d');x.fillStyle=css('--paper');x.fillRect(0,0,t.width,t.height);x.drawImage(cv,0,0);
 var b=document.createElement('button');b.className='frame';b.setAttribute('aria-label','Your traced face');
 b.innerHTML='<img alt="Your drawing" src="'+t.toDataURL('image/png')+'"><span class="tag">Yours, added just now.</span>';
 b.onclick=function(){cap.textContent='Your face, traced by you.'};
 fr.appendChild(b);cap.textContent='Added to the wall.';toast('Added to the wall');
 strokes=[];draw();hint.style.display='';
 wall.scrollIntoView({behavior:'smooth',block:'center'});
};

/* wall tilt */
wall.addEventListener('pointermove',function(e){
 if(e.pointerType==='touch')return;
 [].forEach.call(fr.children,function(c){
  var r=c.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/r.width,dy=(e.clientY-(r.top+r.height/2))/r.height;
  c.style.transform='rotateY('+(Math.max(-1,Math.min(1,dx/3))*12)+'deg) rotateX('+(Math.max(-1,Math.min(1,-dy/3))*10)+'deg)';
 });
});
wall.addEventListener('pointerleave',function(){[].forEach.call(fr.children,function(c){c.style.transform=''})});

/* pencil trail that follows the cursor */
var tc=document.getElementById('trail'),tx=tc.getContext('2d'),lx=null,ly=null,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function tsz(){tc.width=innerWidth;tc.height=innerHeight}tsz();addEventListener('resize',tsz);
if(!calm){
 addEventListener('pointermove',function(e){
  if(e.pointerType==='touch')return;
  if(lx!==null){tx.strokeStyle=css('--blue');tx.lineWidth=.8;tx.globalAlpha=.5;
   for(var k=0;k<3;k++){tx.beginPath();tx.moveTo(lx+Math.random()*3-1.5,ly+Math.random()*3-1.5);tx.lineTo(e.clientX+Math.random()*3-1.5,e.clientY+Math.random()*3-1.5);tx.stroke()}}
  lx=e.clientX;ly=e.clientY;
 });
 (function fade(){tx.globalCompositeOperation='destination-out';tx.globalAlpha=.05;tx.fillRect(0,0,tc.width,tc.height);tx.globalCompositeOperation='source-over';requestAnimationFrame(fade)})();
}

/* generated pencil-on-paper sound */
var ac,an,run=false,pb=document.getElementById('pencil');
function anim(){
 if(!run)return;
 var a=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(a);
 [].forEach.call(bars.children,function(el,i){el.style.height=(6+a[i%a.length]/255*94)+'%'});
 requestAnimationFrame(anim);
}
pb.onclick=function(){
 try{
  if(run){run=false;ac.suspend();pb.textContent='Hear the pencil';pb.setAttribute('aria-pressed','false');[].forEach.call(bars.children,function(el){el.style.height=''});return}
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   var buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);
   for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   var src=ac.createBufferSource();src.buffer=buf;src.loop=true;
   var f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=2800;f.Q.value=.8;
   var g=ac.createGain();g.gain.value=0;an=ac.createAnalyser();an.fftSize=128;
   src.connect(f);f.connect(g);g.connect(an);an.connect(ac.destination);src.start();
   (function scratch(){
    if(run){var t=ac.currentTime;g.gain.setTargetAtTime(Math.random()*.22,t,.05);f.frequency.setTargetAtTime(1800+Math.random()*3200,t,.08)}
    setTimeout(scratch,150+Math.random()*320);
   })();
  }
  ac.resume();run=true;pb.textContent='Stop the pencil';pb.setAttribute('aria-pressed','true');anim();
 }catch(err){pb.textContent='Audio unavailable'}
};
})();