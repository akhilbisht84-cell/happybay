/* ═══════════════════════════════════════════
   UTILITIES
   ═══════════════════════════════════════════ */
const $ = id => document.getElementById(id);
const make = (tag,cls,style) => { const el = document.createElement(tag); if(cls) el.className = cls; if(style) Object.assign(el.style,style); return el; };
const rnd = (a,b) => a + Math.random()*(b-a);
const rndInt = (a,b) => Math.floor(rnd(a,b+1));
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* ═══════════════════════════════════════════
   CURSOR GLOW
   ═══════════════════════════════════════════ */
const cursorGlow = $('cursor-glow');
document.addEventListener('mousemove', e => {
  gsap.to(cursorGlow, { x: e.clientX, y: e.clientY, duration: .18, ease: 'power2.out' });
});

/* ═══════════════════════════════════════════
   SCENE MANAGER
   ═══════════════════════════════════════════ */
const TOTAL = 6;
let currentScene = 1;
let transitioning = false;

// Build dots
const dotsEl = $('dots');
for(let i=1;i<=TOTAL;i++){
  const d = make('div','dot'+(i===1?' active':''));
  dotsEl.appendChild(d);
}
function updateDots(){
  dotsEl.querySelectorAll('.dot').forEach((d,i)=>{
    d.className = 'dot'+(i+1===currentScene?' active':'');
  });
}

function goTo(n, exitClass='exit-scale'){
  if(transitioning || n===currentScene) return;
  transitioning = true;
  const prev = $('s'+currentScene);
  const next = $('s'+n);
  spawnPetalRain();
  prev.classList.add(exitClass);
  setTimeout(()=>{
    prev.classList.remove('active',exitClass);
    next.classList.add('active');
    currentScene = n;
    updateDots();
    onSceneEnter(n);
    setTimeout(()=>{ transitioning=false; }, 800);
  }, 500);
}

function nextScene(){
  const n = currentScene<TOTAL ? currentScene+1 : 1;
  const cls = currentScene===1?'exit-scale':currentScene===2?'exit-scale':currentScene===3?'exit-up':'exit-left';
  goTo(n, cls);
}

function onSceneEnter(n){
  if(n===2) startBloom();
  if(n===3) initPassword();
  if(n===5) initMemoryWall();
  if(n===6) initGift();
}

/* ═══════════════════════════════════════════
   PETAL RAIN (TRANSITION FX)
   ═══════════════════════════════════════════ */
function spawnPetalRain(){
  const petals=['🌸','🌺','✿','❀','🌷','💮'];
  for(let i=0;i<18;i++){
    const p = make('div','trans-petal');
    p.textContent = pick(petals);
    p.style.left = rnd(5,95)+'%';
    p.style.top = rnd(-5,10)+'%';
    p.style.animationDelay = rnd(0,.6)+'s';
    p.style.fontSize = rnd(14,28)+'px';
    p.style.setProperty('--dx',(rnd(-80,80))+'px');
    document.body.appendChild(p);
    setTimeout(()=>p.remove(), 1500);
  }
}

/* ═══════════════════════════════════════════
   SCENE 1: ENVELOPE
   ═══════════════════════════════════════════ */
(function initScene1(){
  // Floating particles
  const container = $('s1-particles');
  const colors=['#d4a574','#e8c4b0','#c8956c','#f0d8c0','#b88850'];
  for(let i=0;i<55;i++){
    const p = make('div','s1-particle');
    const size = rnd(2,7);
    p.style.cssText = `width:${size}px;height:${size}px;left:${rnd(0,100)}%;bottom:${rnd(-10,5)}%;background:${pick(colors)};opacity:${rnd(.15,.5)};animation-duration:${rnd(7,16)}s;animation-delay:${rnd(0,10)}s;border-radius:${Math.random()>.5?'50%':'2px'};--dx:${rnd(-60,60)}px;transform:rotate(${rnd(0,360)}deg)`;
    container.appendChild(p);
  }
  // Floating petals bg
  for(let i=0;i<18;i++){
    const p = make('div','s1-petal');
    p.style.cssText = `width:${rnd(6,16)}px;height:${rnd(3,8)}px;left:${rnd(0,100)}%;top:${rnd(0,100)}%;border-radius:50% 0 50% 0;background:rgba(${Math.random()>.5?'220,160,150':'240,200,190'},.22);--r0:${rnd(0,360)}deg;--r1:${rnd(0,360)}deg;animation-duration:${rnd(7,14)}s;animation-delay:${rnd(0,6)}s`;
    $('s1').appendChild(p);
  }

  // Typewriter effect for letter
  const letterText = $('letter-text');
  const text = 'I gathered every petal, every memory, every moment we shared — and made them into something beautiful. Just for you.';

  let opened = false;
  $('s1').addEventListener('click', ()=>{
    if(opened) return;
    opened = true;
    $('s1-hint').style.display='none';
    gsap.to('#env-flap',{rotationX:180,duration:.7,ease:'power2.inOut',transformOrigin:'50% 0%'});
    gsap.to('#letter',{y:-160,opacity:1,duration:.9,ease:'back.out(1.3)',delay:.3});
    // Typewriter
    let idx=0;
    letterText.textContent='';
    const tw = setInterval(()=>{
      if(idx<text.length){ letterText.textContent+=text[idx++]; }
      else { clearInterval(tw); }
    },28);
    gsap.to('#envelope-wrap',{scale:.88,opacity:0,y:60,duration:.7,ease:'power2.in',delay:3.5});
    setTimeout(()=>nextScene(), 4200);
  });

  // Parallax on mouse
  $('s1').addEventListener('mousemove', e=>{
    const cx=window.innerWidth/2, cy=window.innerHeight/2;
    const dx=(e.clientX-cx)/cx, dy=(e.clientY-cy)/cy;
    gsap.to('#envelope-wrap',{x:dx*12,y:dy*8,duration:.6,ease:'power2.out'});
  });
})();

/* ═══════════════════════════════════════════
   SCENE 2: FLOWER BLOOM (Canvas)
   ═══════════════════════════════════════════ */
let bloomAnim=null;
function startBloom(){
  const canvas=$('bloom-canvas');
  canvas.width=window.innerWidth;
  canvas.height=window.innerHeight;
  const ctx=canvas.getContext('2d');
  const cx=canvas.width/2, cy=canvas.height/2;
  const diag=Math.hypot(cx,cy);

  const COLORS=[
    {c:'#f9b8c8',p:'#fadadd'},{c:'#f4a0b8',p:'#fce4ea'},
    {c:'#ffffff',p:'#fdf6f8'},{c:'#f7c4d4',p:'#fdeef2'},
    {c:'#e87898',p:'#f9c6d5'},{c:'#ffd0dc',p:'#fff0f5'},
    {c:'#c87890',p:'#f0c0d0'},{c:'#ffb8cc',p:'#fff4f7'},
  ];

  const flowers=[], petals=[];
  let t=0, called=false;

  function spawnFlower(){
    const wave=Math.floor(t/16);
    const r=wave*52+rnd(0,60);
    const a=rnd(0,Math.PI*2);
    const col=pick(COLORS);
    flowers.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,vx:rnd(-.3,.3),vy:rnd(-.3,.3),
      maxSize:rnd(28,72),size:0,age:0,maxAge:rnd(90,160),color:col.c,petal:col.p,
      angle:rnd(0,Math.PI*2),angVel:rnd(-.012,.012),type:rndInt(0,3),bloom:0,opacity:0});
  }

  function spawnPetal(){
    const col=pick(COLORS);
    const a=rnd(0,Math.PI*2);
    petals.push({x:cx+rnd(-250,250),y:cy+rnd(-250,250),vx:Math.cos(a)*(rnd(2,5)),vy:Math.sin(a)*(rnd(2,5))-1,
      size:rnd(8,22),age:0,maxAge:rnd(80,160),color:col.p,angle:rnd(0,Math.PI*2),angVel:rnd(-.08,.08),opacity:.8});
  }

  function drawFlower(f){
    const np=f.type===0?5:f.type===1?6:8;
    ctx.save(); ctx.globalAlpha=f.opacity; ctx.translate(f.x,f.y); ctx.rotate(f.angle);
    for(let i=0;i<np;i++){
      const pa=(i/np)*Math.PI*2, pr=f.size*.52*f.bloom;
      const px=Math.cos(pa)*pr, py=Math.sin(pa)*pr;
      ctx.save(); ctx.translate(px,py); ctx.rotate(pa+Math.PI/2);
      ctx.beginPath(); ctx.ellipse(0,0,f.size*.3*f.bloom,f.size*.48*f.bloom,0,0,Math.PI*2);
      const g=ctx.createRadialGradient(0,-f.size*.1,0,0,0,f.size*.5);
      g.addColorStop(0,f.petal); g.addColorStop(1,f.color+'aa');
      ctx.fillStyle=g; ctx.fill(); ctx.restore();
    }
    const cg=ctx.createRadialGradient(0,0,0,0,0,f.size*.22*f.bloom);
    cg.addColorStop(0,'#fffaee'); cg.addColorStop(.5,f.color); cg.addColorStop(1,f.color+'88');
    ctx.beginPath(); ctx.arc(0,0,f.size*.22*f.bloom,0,Math.PI*2); ctx.fillStyle=cg; ctx.fill();
    if(f.bloom>.5) for(let i=0;i<6;i++){
      const sa=(i/6)*Math.PI*2;
      ctx.beginPath(); ctx.arc(Math.cos(sa)*f.size*.12*f.bloom,Math.sin(sa)*f.size*.12*f.bloom,1.5*f.bloom,0,Math.PI*2);
      ctx.fillStyle='#f4c430'; ctx.fill();
    }
    ctx.restore();
  }

  function tick(){
    t++;
    ctx.fillStyle=`rgba(253,240,245,${t<20?.3:.16})`;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    if(t<200&&t%6===0) spawnFlower();
    if(t>30&&t<260&&t%4===0) spawnPetal();
    if(t>80&&t<260&&t%3===0) spawnPetal();

    for(const f of flowers){
      f.age++; f.x+=f.vx; f.y+=f.vy; f.angle+=f.angVel;
      const p=f.age/f.maxAge;
      f.bloom=Math.min(1,p*3); f.opacity=p<.1?p*10:p>.85?(1-p)*6.67:1;
      f.size=f.maxSize*Math.min(1,p*2);
      drawFlower(f);
    }
    flowers.splice(0,flowers.length,...flowers.filter(f=>f.age<f.maxAge));

    for(const p of petals){
      p.age++; p.x+=p.vx; p.y+=p.vy; p.vy+=.04; p.vx*=.995; p.angle+=p.angVel; p.opacity=Math.max(0,p.opacity-.008);
      ctx.save(); ctx.globalAlpha=p.opacity*.7; ctx.translate(p.x,p.y); ctx.rotate(p.angle);
      ctx.beginPath(); ctx.ellipse(0,0,p.size*.4,p.size*.8,0,0,Math.PI*2);
      ctx.fillStyle=p.color; ctx.fill(); ctx.restore();
    }
    petals.splice(0,petals.length,...petals.filter(p=>p.age<p.maxAge&&p.opacity>0));

    if(t>180){
      const ca=Math.min(1,(t-180)/80), r=diag*1.5*ca;
      const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
      g.addColorStop(0,`rgba(253,230,240,${ca*.95})`);
      g.addColorStop(.6,`rgba(255,240,248,${ca*.8})`);
      g.addColorStop(1,`rgba(255,248,252,${ca*.4})`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill();
    }

    if(t>270&&!called){ called=true; nextScene(); }
    bloomAnim=requestAnimationFrame(tick);
  }
  if(bloomAnim) cancelAnimationFrame(bloomAnim);
  called=false; t=0;
  bloomAnim=requestAnimationFrame(tick);
}

/* ═══════════════════════════════════════════
   SCENE 3: PASSWORD
   ═══════════════════════════════════════════ */
const PASSWORD='0308';
let pinInput='', pinLocked=false;

function initPassword(){
  const sc=$('s3-stars');
  sc.innerHTML='';
  for(let i=0;i<40;i++){
    const s=make('div','star-el');
    const sz=rnd(8,22);
    s.innerHTML=`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" fill="hsl(${rnd(300,360)},70%,85%)" stroke="none"/></svg>`;
    s.style.cssText=`left:${rnd(0,100)}%;top:${rnd(0,70)}%;animation-duration:${rnd(2,4)}s;animation-delay:${rnd(0,3)}s`;
    sc.appendChild(s);
  }
  const cc=$('s3-clouds');
  cc.innerHTML='';
  const cloudPositions=[{t:5,l:-5},{t:12,r:-3,s:.7},{t:28,l:5,s:.6},{b:20,r:8,s:.8},{b:8,l:15,s:.5}];
  cloudPositions.forEach((cp,i)=>{
    const c=make('div','cloud');
    c.style.cssText=`--cs:${cp.s||1};${cp.t!==undefined?'top:'+cp.t+'%':''};${cp.b!==undefined?'bottom:'+cp.b+'%':''};${cp.l!==undefined?'left:'+cp.l+'%':''};${cp.r!==undefined?'right:'+cp.r+'%':''};animation-duration:${rnd(10,18)}s;animation-delay:${i*.8}s`;
    c.innerHTML=`<svg width="200" height="80" viewBox="0 0 200 80"><ellipse cx="100" cy="55" rx="85" ry="25" fill="rgba(255,255,255,.75)"/><ellipse cx="70" cy="45" rx="45" ry="35" fill="rgba(255,255,255,.8)"/><ellipse cx="130" cy="48" rx="38" ry="28" fill="rgba(255,255,255,.75)"/><ellipse cx="100" cy="40" rx="35" ry="32" fill="rgba(255,255,255,.85)"/></svg>`;
    cc.appendChild(c);
  });
  const ff=$('s3-flowers');
  ff.innerHTML='';
  const emojis=['✿','❀','🌸','✾','❁','💮','🌺','✽','❃','🌼','✤','❋'];
  const pos=[[5,85],[92,82],[15,75],[80,90],[3,60],[88,70],[20,92],[75,65],[10,95],[85,78],[25,88],[70,72]];
  emojis.forEach((e,i)=>{
    const el=make('div','flower-float');
    el.textContent=e;
    el.style.cssText=`left:${pos[i][0]}%;top:${pos[i][1]}%;--fs:${rnd(10,22)}px;animation-duration:${rnd(3,6)}s;animation-delay:${i*.25}s`;
    ff.appendChild(el);
  });
  pinInput=''; pinLocked=false;
  document.querySelectorAll('.pin-dot').forEach(d=>{d.classList.remove('filled','wrong','right');});
  $('s3-title').textContent='Enter the secret key';
  $('s3-hint').textContent='hint: a special date (DDMM)';
}

document.getElementById('pin-pad').addEventListener('click', e=>{
  const btn=e.target.closest('.pin-btn');
  if(!btn||pinLocked) return;
  const k=btn.dataset.k;
  if(k==='flower') return;
  if(k==='back'){ pinInput=pinInput.slice(0,-1); updateDotsFill(); return; }
  if(pinInput.length>=4) return;
  pinInput+=k;
  updateDotsFill();
  gsap.fromTo(btn,{scale:.88},{scale:1,duration:.25,ease:'back.out(2)'});
  if(pinInput.length===4){
    pinLocked=true;
    if(pinInput===PASSWORD){
      document.querySelectorAll('.pin-dot').forEach(d=>d.classList.add('right'));
      $('s3-title').textContent='♡ Opening for you ♡';
      $('s3-hint').textContent='';
      gsap.to('#lock-body',{y:8,opacity:.6,duration:.4});
      const fx=$('s3-unlock-fx');
      fx.style.display='block';
      const items=['🌸','✿','❀','💕','✨','🌺','💗','⭐','🌙','💮'];
      for(let i=0;i<30;i++){
        const el=make('div','unlock-emoji');
        el.textContent=pick(items);
        const tx=rnd(-300,300),ty=rnd(-250,250),tr=rnd(-180,180);
        el.style.cssText=`left:50%;top:50%;--tx:${tx}px;--ty:${ty}px;--tr:${tr}deg;font-size:${rnd(16,30)}px;animation-delay:${rnd(0,.3)}s`;
        fx.appendChild(el);
      }
      setTimeout(()=>nextScene(), 1800);
    } else {
      document.querySelectorAll('.pin-dot').forEach(d=>d.classList.add('wrong'));
      gsap.to('#s3-inner',{x:[-8,8,-6,6,-4,4,0],duration:.5,onComplete:()=>{
        pinInput=''; pinLocked=false;
        document.querySelectorAll('.pin-dot').forEach(d=>d.classList.remove('filled','wrong'));
      }});
    }
  }
});

function updateDotsFill(){
  document.querySelectorAll('.pin-dot').forEach((d,i)=>{
    d.classList.toggle('filled',i<pinInput.length);
  });
}

$('s3').addEventListener('mousemove',e=>{
  const cx=window.innerWidth/2,cy=window.innerHeight/2;
  const dx=(e.clientX-cx)/cx,dy=(e.clientY-cy)/cy;
  gsap.to('#s3-inner',{x:dx*8,y:dy*5,duration:.6,ease:'power2.out'});
  gsap.to('#s3-moon',{x:dx*15,y:dy*10,duration:.8,ease:'power2.out'});
});

/* ═══════════════════════════════════════════
   SCENE 4: SCRAPBOOK
   ═══════════════════════════════════════════ */
(function buildScrapbook(){
  const container=$('s4-items');
  const polaroids=[
    {x:'5%',y:'6%',w:170,r:-8,bg:'linear-gradient(135deg,#f9c6d5,#f0a0b8)',label:'first doodle',z:3,emoji:'🌸',img:'images/Screenshot_2025-10-29-23-12-35-57_1c337646f29875672b5a61192b9010f9.jpg',delay:.2},
    {x:'42%',y:'8%',w:180,r:5,bg:'linear-gradient(135deg,#c8e0f8,#a0c4e8)',label:'looking good together',z:2,emoji:'✨',img:'images/Screenshot_2025-10-29-23-23-14-45_1c337646f29875672b5a61192b9010f9.jpg',delay:.4},
    {x:'62%',y:'15%',w:165,r:-4,bg:'linear-gradient(135deg,#d4f0d4,#a8d8a8)',label:'Cutuu',z:4,emoji:'☀️',img:'images/IMG_20251115_145103_575.jpg',delay:.6},
    {x:'4%',y:'52%',w:160,r:6,bg:'linear-gradient(135deg,#e8d4f8,#c8a8e8)',label:'👽',z:3,emoji:'🌙',img:'images/Screenshot_2025-11-13-22-56-25-85_1c337646f29875672b5a61192b9010f9.jpg',delay:.5},
    {x:'80%',y:'6%',w:155,r:12,bg:'linear-gradient(135deg,#fde8b8,#f8c878)',label:'Love u❤️',z:5,emoji:'😄',img:'images/IMG_20260327_205430.jpg',delay:.2},
    {x:'78%',y:'50%',w:190,r:-7,bg:'linear-gradient(135deg,#f8c8c8,#e89898)',label:'mwehehehe',z:2,emoji:'💕',img:'images/VID_20260413_105107_568.mp4',delay:.7},
  ];
  polaroids.forEach(p=>{
    const el=make('div','polaroid');
    el.style.cssText=`left:${p.x};top:${p.y};width:${p.w}px;padding:10px 10px 30px;z-index:${p.z};--pr:${p.r}deg;animation-duration:${rnd(4,7)}s;animation-delay:${p.delay}s`;
    
    let polImgContent = '';
    if (p.img) {
      if (p.img.endsWith('.mp4')) {
        polImgContent = `<video src="${p.img}" autoplay loop muted playsinline style="width:100%; height:100%; object-fit:cover; position:absolute; inset:0; display:block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"></video>`;
      } else {
        polImgContent = `<img src="${p.img}" alt="${p.label}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`;
      }
    }
    const fallbackEmoji = `<div class="fallback-emoji" style="display:${p.img ? 'none' : 'flex'}; width:100%; height:100%; align-items:center; justify-content:center;">${p.emoji}</div>`;
    el.innerHTML=`<div class="pol-img" style="background:${p.bg}">${polImgContent}${fallbackEmoji}</div><div class="pol-label">${p.label}</div>`;
    
    gsap.from(el,{opacity:0,scale:.7,rotation:p.r-10,duration:.6,delay:p.delay,ease:'back.out(1.3)'});
    container.appendChild(el);
    const tape=make('div','tape');
    tape.style.cssText=`width:${rnd(45,70)}px;height:17px;left:calc(${p.x} + ${Math.round(p.w/2)}px);top:calc(${p.y} - 4px);transform:rotate(${p.r}deg) translateX(-50%)`;
    container.appendChild(tape);
  });

  const notes=[
    {x:'23%',y:'22%',w:200,r:-2,text:'"Every love story is beautiful, but ours is my favorite ✿"'},
    {x:'44%',y:'44%',w:180,r:3,text:'a million tiny moments that made me fall 💕'},
    {x:'38%',y:'74%',w:185,r:-5,text:'you + me = everything 🌸'},
  ];
  notes.forEach(n=>{
    const el=make('div','torn-paper');
    el.style.cssText=`left:${n.x};top:${n.y};width:${n.w}px;z-index:5;transform:rotate(${n.r}deg)`;
    el.innerHTML=`<div class="torn-top"><svg viewBox="0 0 200 10" preserveAspectRatio="none"><path d="M0,9 Q10,1 20,8 Q30,2 40,9 Q50,1 60,8 Q70,2 80,9 Q90,1 100,7 Q110,2 120,9 Q130,1 140,8 Q150,2 160,9 Q170,1 180,7 Q190,2 200,9 L200,10 L0,10 Z" fill="rgba(245,230,205,.95)"/></svg></div><div class="torn-paper-inner">${n.text}</div><div class="torn-bottom"><svg viewBox="0 0 200 10" preserveAspectRatio="none"><path d="M0,1 Q10,9 20,2 Q30,8 40,1 Q50,9 60,2 Q70,8 80,1 Q90,9 100,3 Q110,8 120,1 Q130,9 140,2 Q150,8 160,1 Q170,9 180,3 Q190,8 200,1 L200,0 L0,0 Z" fill="rgba(245,230,205,.95)"/></svg></div>`;
    gsap.from(el,{opacity:0,y:20,duration:.7,delay:.8,ease:'power2.out'});
    container.appendChild(el);
    const tape=make('div','tape');
    tape.style.cssText=`width:55px;height:16px;left:calc(${n.x} + ${Math.round(n.w/2)}px);top:calc(${n.y} - 4px);transform:rotate(${n.r}deg) translateX(-50%);z-index:10`;
    container.appendChild(tape);
  });

  const pfPositions=[{x:300,y:185,r:-25},{x:520,y:65,r:15},{x:700,y:205,r:-10},{x:100,y:325,r:30},{x:860,y:285,r:-20},{x:450,y:355,r:12}];
  pfPositions.forEach(pf=>{
    const el=make('div','pressed-flower');
    el.style.cssText=`left:${pf.x}px;top:${pf.y}px;--pfr:${pf.r}deg;animation-duration:${rnd(5,9)}s;animation-delay:${rnd(0,3)}s`;
    el.innerHTML=`<svg width="55" height="55" viewBox="0 0 60 60" opacity=".75">${[0,72,144,216,288].map((a,i)=>`<ellipse cx="${30+Math.cos(a*Math.PI/180)*16}" cy="${30+Math.sin(a*Math.PI/180)*16}" rx="10" ry="7" transform="rotate(${a+90},${30+Math.cos(a*Math.PI/180)*16},${30+Math.sin(a*Math.PI/180)*16})" fill="${i%2===0?'#d4a0b0':'#e8c4c8'}" opacity=".7"/>`).join('')}<circle cx="30" cy="30" r="7" fill="#f9e0a0"/></svg>`;
    container.appendChild(el);
  });

  const mc=make('div','music-card');
  mc.style.cssText='left:20%;bottom:10%;z-index:8';
  mc.innerHTML=`<div class="mc-art">🎵</div><div class="mc-info"><div class="mc-title">Thinking of You</div><div class="mc-sub">AP Dhillon</div><div class="mc-controls"><span>⏮</span><span>▶</span><span>⏭</span><div class="mc-bar"><div class="mc-bar-fill"></div></div></div></div>`;
  gsap.from(mc,{opacity:0,y:20,duration:.7,delay:1,ease:'power2.out'});
  container.appendChild(mc);

  // Audio Player Logic
  const audio = new Audio('Thinking of You_spotdown.org.mp3');
  audio.loop = true;
  const prevBtn = mc.querySelector('.mc-controls span:nth-child(1)');
  const playBtn = mc.querySelector('.mc-controls span:nth-child(2)');
  const nextBtn = mc.querySelector('.mc-controls span:nth-child(3)');
  const barFill = mc.querySelector('.mc-bar-fill');

  let isPlaying = false;
  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPlaying) {
      audio.pause();
      playBtn.textContent = '▶';
    } else {
      audio.play().catch(err => console.log('Audio play failed:', err));
      playBtn.textContent = '❚❚';
      barFill.style.animation = 'none';
    }
    isPlaying = !isPlaying;
  });

  prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.currentTime = 0;
  });

  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.currentTime = 0;
  });

  audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
      const pct = (audio.currentTime / audio.duration) * 100;
      barFill.style.width = pct + '%';
    }
  });

  const mp=make('div','map-card');
  mp.style.cssText='right:20%;bottom:12%;width:170px;height:140px;z-index:7';
  mp.innerHTML=`<svg style="position:absolute;inset:0;opacity:.15" width="100%" height="100%"><line x1="0" y1="40%" x2="100%" y2="35%" stroke="#a0b8a0" stroke-width="1"/><line x1="0" y1="65%" x2="100%" y2="70%" stroke="#a0b8a0" stroke-width="1"/><line x1="30%" y1="0" x2="28%" y2="100%" stroke="#a0b8a0" stroke-width="1"/><line x1="65%" y1="0" x2="68%" y2="100%" stroke="#a0b8a0" stroke-width="1"/><circle cx="52%" cy="48%" r="4" fill="none" stroke="#e87070" stroke-width="1.5"/></svg><div style="position:relative;z-index:1;padding:12px"><div style="font-size:10px;letter-spacing:1.5px;color:#8a4f6e;font-family:'Crimson Text',serif;text-transform:uppercase;font-weight:bold">Where it all started</div><div style="margin-top:12px;display:flex;align-items:center;justify-content:center;"><svg viewBox="0 0 24 24" width="28" height="28" stroke="#e1306c" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 2px 4px rgba(225,48,108,0.2));"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></div><div style="font-size:14px;color:#c13584;font-family:'Dancing Script',cursive;margin-top:10px;text-align:center;font-weight:bold">Instagram DMs</div></div>`;
  gsap.from(mp,{opacity:0,scale:.8,duration:.7,delay:1.1,ease:'power2.out'});
  container.appendChild(mp);

  const decoChars=['♡','✿','~','·','×','◦','○','♪','❀','·','♡','✾','❁','✦','◦','♩','✿','~'];
  const decoPos=[[15,40],[25,65],[38,35],[48,75],[55,52],[62,42],[70,68],[42,85],[33,78],[52,90],[65,48],[20,55],[30,95],[58,30],[45,45],[68,80],[22,72],[72,38]];
  decoChars.forEach((c,i)=>{
    const el=make('div','deco-char');
    el.textContent=c;
    el.style.cssText=`left:${decoPos[i][0]}%;top:${decoPos[i][1]}%;font-size:${rnd(8,14)}px;animation-duration:${rnd(3,6)}s;animation-delay:${i*.2}s`;
    container.appendChild(el);
  });

  $('s4-next').addEventListener('click',()=>nextScene());
})();

/* ═══════════════════════════════════════════
   SCENE 5: MEMORY WALL
   ═══════════════════════════════════════════ */
const MEM_ITEMS=[
  {type:'photo',x:'5%',y:'8%',r:-6,z:3,color:'linear-gradient(135deg,#f9c6d5,#f0a0b8)',label:'',detail:'The moment everything changed',emoji:'🌸',img:'images/IMG_20251031_003947_205.jpg',w:190,h:190},
  {type:'note',x:'22%',y:'5%',r:3,z:2,color:'#fef9e7',label:'Note to you',detail:'You make ordinary days feel like magic ♡',emoji:'✍️',w:170,h:120},
  {type:'photo',x:'42%',y:'3%',r:-3,z:4,color:'linear-gradient(135deg,#c8d8f8,#a0b8e8)',label:'',detail:'I never want to forget this',emoji:'✨',img:'images/VID_20260113_052513_675.mp4',w:190,h:190},
  {type:'photo',x:'70%',y:'5%',r:-5,z:3,color:'linear-gradient(135deg,#fde8b8,#f8c878)',label:'',detail:'You looked beautiful',emoji:'🌅',img:'images/IMG_20251217_224009_596.jpg',w:190,h:190},
  {type:'postcard',x:'4%',y:'40%',r:5,z:4,color:'linear-gradient(135deg,#f8d4e8,#e8a4c8)',label:'From: My heart',detail:'Wish you were here, always',emoji:'💌',w:200,h:150},
  {type:'note',x:'22%',y:'42%',r:-7,z:2,color:'#fdf5e6',label:'Things I love',detail:'Your laugh · your eyes · the way you say my name',emoji:'📝',w:170,h:120},
  {type:'photo',x:'40%',y:'38%',r:4,z:5,color:'linear-gradient(135deg,#e8d4f8,#c8a8e8)',label:'',detail:'Every dream has you in it',emoji:'🌙',img:'images/IMG_20251218_223820_650.jpg',w:190,h:190},
  {type:'photo',x:'60%',y:'36%',r:-8,z:3,color:'linear-gradient(135deg,#f0e8c8,#d8c898)',label:'',detail:'We laughed until our sides hurt',emoji:'😂',img:'images/IMG_20251218_231233_886.jpg',w:190,h:190},
  {type:'note',x:'82%',y:'38%',r:-4,z:4,color:'#fff9f0',label:'Promise',detail:"I'll always choose you, every time",emoji:'🤝',w:170,h:120},
  {type:'postcard',x:'8%',y:'72%',r:-9,z:3,color:'linear-gradient(135deg,#d4f4e8,#a8e0c8)',label:'From: The future',detail:'It only gets better from here',emoji:'🔮',w:200,h:150},
  {type:'photo',x:'26%',y:'74%',r:7,z:2,color:'linear-gradient(135deg,#f8c0c8,#f09098)',label:'',detail:'My favorite person in the world',emoji:'💕',img:'images/IMG_20260203_133635_307.jpg',w:190,h:190},
  {type:'strip',x:'63%',y:'68%',r:5,z:3,color:'#1a1a2e',label:'Photo strip',detail:'4 frames, 1 story',emoji:'📷',w:140,h:250},
  {type:'photo',x:'80%',y:'72%',r:-6,z:2,color:'linear-gradient(135deg,#e4d4f8,#c4a8e4)',label:'Us again',detail:'My favorite subject',emoji:'🎨',img:'images/IMG_20260216_195355_668.jpg',w:190,h:190},
];
const PIN_COLORS=['#e87878','#e8c078','#78c8e8','#78e898','#e878c8','#9878e8'];
let memInited=false;

function initMemoryWall(){
  if(memInited) return;
  memInited=true;
  const bulbs=$('lights-bulbs');
  for(let i=0;i<24;i++){
    const x=(i/23)*1200, y=8+Math.sin((i/23)*Math.PI)*20;
    const color=`hsl(${i*37},75%,72%)`;
    bulbs.innerHTML+=`<line x1="${x}" y1="${y-2}" x2="${x}" y2="${y+8}" stroke="#c8a060" stroke-width="1" opacity=".5"/><ellipse cx="${x}" cy="${y+13}" rx="5" ry="7" fill="${color}" opacity=".85"/><ellipse cx="${x}" cy="${y+11}" rx="3" ry="2" fill="rgba(255,255,255,.5)"/>`;
  }
  gsap.to('#lights-svg',{opacity:[.7,1,.7],duration:2,repeat:-1,ease:'sine.inOut'});
  const container=$('s5-items');
  MEM_ITEMS.forEach((item,i)=>{
    const pinColor=PIN_COLORS[i%PIN_COLORS.length];
    const el=make('div','mem-item');
    el.style.cssText=`left:${item.x};top:${item.y};width:${item.w}px;height:${item.h}px;z-index:${item.z};transform:rotate(${item.r}deg)`;
    el.dataset.detail=item.detail; el.dataset.label=item.label; el.dataset.emoji=item.emoji;
    if(item.type==='photo'){
      el.className='mem-item mem-photo';
      let imgContent = '';
      if (item.img) {
        if (item.img.endsWith('.mp4')) {
          imgContent = `<video src="${item.img}" autoplay loop muted playsinline style="width:100%; height:100%; object-fit:cover; position:absolute; inset:0; display:block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"></video>`;
        } else {
          imgContent = `<img src="${item.img}" alt="${item.label}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`;
        }
      }
      const fallbackEmoji = `<div class="fallback-emoji" style="display:${item.img ? 'none' : 'flex'}; width:100%; height:100%; align-items:center; justify-content:center;">${item.emoji}</div>`;
      el.innerHTML=`<div class="mem-photo-img" style="background:${item.color};height:${item.h-32}px;position:relative;overflow:hidden">${imgContent}${fallbackEmoji}</div><div class="mem-photo-label">${item.label}</div>`;
    } else if(item.type==='note'){
      el.className='mem-item mem-note'; el.style.background=item.color;
      el.innerHTML=`<div class="mem-note-label">${item.label}</div><div class="mem-note-text">${item.detail}</div>`;
    } else if(item.type==='ticket'){
      el.className='mem-item mem-ticket'; el.style.background=item.color;
      el.innerHTML=`<div class="t-icon">${item.emoji}</div><div><div class="t-title">${item.label}</div><div class="t-sub">${item.detail}</div></div>`;
    } else if(item.type==='postcard'){
      el.className='mem-item mem-postcard'; el.style.background=item.color;
      el.innerHTML=`<div class="pc-header">✦ postcard ✦</div><div class="pc-body">${item.detail}</div><div class="pc-from">${item.label}</div>`;
    } else if(item.type==='strip'){
      el.className='mem-item mem-strip';
      const frames=['linear-gradient(135deg,#f9c6d5,#f4a0b8)','linear-gradient(135deg,#c8d8f8,#a0b8e8)','linear-gradient(135deg,#d4f0d4,#a8d8a8)','linear-gradient(135deg,#fde8b8,#f8c878)'];
      const femojis=['🌸','✨','💕','🌙'];
      const fimgs=['images/IMG_20260310_192203_839.jpg','images/IMG_20260410_200321_637.jpg','images/IMG-20260419-WA0027.jpg','images/IMG_20251110_234333_096.jpg'];
      el.innerHTML=frames.map((f,fi)=>{
        let imgHtml = '';
        if (fimgs[fi]) {
          if (fimgs[fi].endsWith('.mp4')) {
            imgHtml = `<video src="${fimgs[fi]}" autoplay loop muted playsinline style="width:100%; height:100%; object-fit:cover; position:absolute; inset:0; display:block;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"></video>`;
          } else {
            imgHtml = `<img src="${fimgs[fi]}" alt="strip" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`;
          }
        }
        const fallbackEmoji = `<div class="fallback-emoji" style="display:${fimgs[fi] ? 'none' : 'flex'}; width:100%; height:100%; align-items:center; justify-content:center;">${femojis[fi]}</div>`;
        return `<div class="strip-frame" style="background:${f};position:relative;overflow:hidden">${imgHtml}${fallbackEmoji}</div>`;
      }).join('');
    }
    el.addEventListener('mouseenter',()=>{ el.style.transform=`rotate(0deg) scale(1.1)`; el.style.zIndex=200; });
    el.addEventListener('mouseleave',()=>{ el.style.transform=`rotate(${item.r}deg) scale(1)`; el.style.zIndex=item.z; });
    gsap.from(el,{opacity:0,scale:.7,rotation:item.r-8,duration:.6,delay:i*.04,ease:'back.out(1.3)'});
    container.appendChild(el);
    const pin=make('div','pin');
    pin.style.cssText=`left:calc(${item.x} + ${Math.round(item.w/2-7)}px);top:calc(${item.y} - 6px)`;
    pin.innerHTML=`<div class="pin-head" style="width:14px;height:14px;background:${pinColor};box-shadow:0 2px 6px ${pinColor}88"></div><div class="pin-stem"></div>`;
    container.appendChild(pin);
  });
  $('s5-next').addEventListener('click',()=>nextScene());
}

/* ═══════════════════════════════════════════
   SCENE 6: GIFT
   ═══════════════════════════════════════════ */
let confettiAnim=null, giftOpened=false;

function initGift(){
  giftOpened=false;
  $('gift-box').textContent='🎁';
  $('s6-message').style.display='none';
  $('confetti-canvas').style.display='none';
  $('s6-subtitle').textContent='tap the gift to open ♡';
  gsap.to('#gift-lid',{rotationX:0,duration:.01});
  const hc=$('s6-hearts');
  hc.innerHTML='';
  const hEmojis=['💕','💗','💝','♡','💖','🌸','✨','💮'];
  for(let i=0;i<20;i++){
    const h=make('div','heart-float');
    h.textContent=pick(hEmojis);
    h.style.cssText=`left:${rnd(5,90)}%;bottom:${rnd(5,40)}%;--hfs:${rnd(16,32)}px;animation-duration:${rnd(3,6)}s;animation-delay:${rnd(0,4)}s`;
    hc.appendChild(h);
  }
  const dc=$('s6-decos-wrap');
  dc.innerHTML='';
  const dChars=['✿','❀','✾','❁','✦','◦','·','○','◇','✤'];
  for(let i=0;i<40;i++){
    const d=make('div','s6-decos');
    d.textContent=pick(dChars);
    d.style.cssText=`left:${rnd(0,100)}%;top:${rnd(0,100)}%;--dfs:${rnd(8,16)}px;animation-duration:${rnd(6,14)}s;animation-delay:${rnd(0,5)}s`;
    dc.appendChild(d);
  }
  const rc=$('gift-ribbons');
  rc.innerHTML='';
  ['#e87898','#c8a0e0','#80b0e8','#f0c860','#98d898'].forEach((c,i)=>{
    const r=make('div','ribbon');
    r.style.cssText=`height:${30+i*8}px;background:linear-gradient(180deg,${c},transparent)`;
    rc.appendChild(r);
  });
}

$('gift-wrap').addEventListener('click',()=>{
  if(giftOpened) return;
  giftOpened=true;
  gsap.to('#gift-lid',{rotationX:-130,duration:.85,ease:'back.out(1.2)',transformOrigin:'50% 100%'});
  gsap.to('#gift-float-anim',{y:-20,duration:.5,ease:'power2.out',yoyo:true,repeat:1});
  $('gift-box').textContent='🌸';
  $('s6-subtitle').textContent='made with love, just for you';
  startConfetti();
  setTimeout(()=>{ $('s6-message').style.display='block'; },800);
});

function startConfetti(){
  const canvas=$('confetti-canvas');
  canvas.style.display='block';
  canvas.width=window.innerWidth; canvas.height=window.innerHeight;
  const ctx=canvas.getContext('2d');
  const CONF_COLORS=['#f9b8c8','#fce4ea','#f4a0b8','#ffffff','#ffd0dc','#c8a0e0','#a0c8f0','#f0c860','#e87898'];
  const pieces=Array.from({length:200},()=>({
    x:rnd(0,canvas.width), y:-20-rnd(0,200),
    vx:rnd(-1.5,1.5), vy:rnd(2,5), size:rnd(6,14),
    color:pick(CONF_COLORS), rot:rnd(0,Math.PI*2), rotV:rnd(-.1,.1),
    shape:rndInt(0,2), wobble:rnd(0,Math.PI*2)
  }));
  function cf(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const p of pieces){
      p.x+=p.vx+Math.sin(p.wobble)*.5; p.y+=p.vy; p.vy+=.04;
      p.rot+=p.rotV; p.wobble+=.04;
      if(p.y>canvas.height+20){ p.y=-20; p.x=rnd(0,canvas.width); p.vy=rnd(2,5); }
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillStyle=p.color;
      if(p.shape===0) ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.5);
      else if(p.shape===1){ ctx.beginPath(); ctx.arc(0,0,p.size*.4,0,Math.PI*2); ctx.fill(); }
      else{ ctx.beginPath(); for(let i=0;i<10;i++){ const a=i*Math.PI/5-Math.PI/2; ctx.lineTo(Math.cos(a)*(i%2?p.size*.2:p.size*.5),Math.sin(a)*(i%2?p.size*.2:p.size*.5)); } ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    confettiAnim=requestAnimationFrame(cf);
  }
  if(confettiAnim) cancelAnimationFrame(confettiAnim);
  cf();
}

$('s6-restart').addEventListener('click',()=>{
  if(confettiAnim){ cancelAnimationFrame(confettiAnim); confettiAnim=null; }
  $('confetti-canvas').style.display='none';
  goTo(1,'exit-scale');
});

/* ═══════════════════════════════════════════
   EXTRAS
   ═══════════════════════════════════════════ */
gsap.to('#s1-shimmer',{x:'200%',y:'200%',duration:5,ease:'none',repeat:-1});

document.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key===' ') nextScene();
  if(e.key==='ArrowLeft') goTo(Math.max(1,currentScene-1),'exit-left');
});

let touchStartX=0;
document.addEventListener('touchstart',e=>{ touchStartX=e.touches[0].clientX; },{passive:true});
document.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-touchStartX;
  if(Math.abs(dx)>60){ if(dx<0) nextScene(); else goTo(Math.max(1,currentScene-1),'exit-left'); }
});

setInterval(()=>{
  if(currentScene===5){
    const bulb=document.querySelector('#lights-bulbs ellipse');
    if(bulb) gsap.to(bulb,{opacity:rnd(.3,1),duration:.3});
  }
},400);

$('s4').addEventListener('mousemove',e=>{
  const items=document.querySelectorAll('.polaroid');
  const cx=window.innerWidth/2,cy=window.innerHeight/2;
  const dx=(e.clientX-cx)/cx,dy=(e.clientY-cy)/cy;
  items.forEach((el,i)=>{
    const depth=(i%3+1)*.5;
    gsap.to(el,{x:dx*depth*10,y:dy*depth*6,duration:.8,ease:'power2.out',overwrite:'auto'});
  });
});
