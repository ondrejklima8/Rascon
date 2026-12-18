'use strict';
// Preserve v6's two-step transition. Swap text only when the old word is invisible.
const rotatingWord = document.getElementById('rotating-word');
let words = ['důvěře.', 'férovosti.', 'odbornosti.', 'termínech.'];
// The normal page follows the device. A direct animation preview can opt in via its URL.
const motionPreference=(()=>{
 const system=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 const mode=new URL(location.href).searchParams.get('motion');
 const state=new EventTarget();
 function setMotion(disabled){
   const previous=state.matches;
   state.matches=disabled;
   root.dataset.motion=disabled?'off':'on';
   if(disabled || system.matches)root.classList.remove('intro');
   if(previous!==undefined && previous!==disabled)state.dispatchEvent(new Event('change'));
 }
 setMotion(mode==='off'||(mode!=='on'&&system.matches));
 const followSystem=()=>setMotion(system.matches);
 if(system.addEventListener)system.addEventListener('change',followSystem);
 else system.addListener(followSystem);
 return state;
})();

let wordIndex = 0, rotationTimer, transitionTimer;

function scheduleRotation(delay = 2790) {
  clearTimeout(rotationTimer);
  if (!motionPreference.matches && !document.hidden) {
    rotationTimer = setTimeout(rotateWord, delay);
  }
}
function rotateWord() {
  if (motionPreference.matches || document.hidden) return;
  rotatingWord.classList.add('leaving');
  transitionTimer = setTimeout(() => {
    wordIndex = (wordIndex + 1) % words.length;
    rotatingWord.textContent = words[wordIndex];
    rotatingWord.classList.remove('leaving');
    rotatingWord.classList.add('arriving');
    requestAnimationFrame(() => requestAnimationFrame(() => rotatingWord.classList.remove('arriving')));
    scheduleRotation();
  }, 280);
}
function resetRotation() {
  clearTimeout(rotationTimer);
  clearTimeout(transitionTimer);
  rotatingWord.classList.remove('leaving', 'arriving');
  if (motionPreference.matches) {
    wordIndex = 0;
    rotatingWord.textContent = words[0];
  } else {
    scheduleRotation();
  }
}
motionPreference.addEventListener('change', resetRotation);
document.addEventListener('visibilitychange', resetRotation);
scheduleRotation(document.documentElement.classList.contains('intro') ? 3950 : 2750);

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Do not block a visitor who starts navigating during the opening sequence.
const skipIntro = () => document.documentElement.classList.remove('intro');
for (const event of ['pointerdown', 'touchstart', 'keydown', 'wheel']) {
  window.addEventListener(event, skipIntro, {once:true, passive:true});
}
setTimeout(skipIntro, 2450);

const toggle = $('.mobile-toggle');
const nav = $('#nav');
const narrow = matchMedia('(max-width:720px)');
function menu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  $('span', toggle).textContent = open ? locale.ui[4] : locale.ui[3];
}
toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && !toggle.contains(e.target)) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
narrow.addEventListener('change', () => menu(false));

const links = $$('.nav a');
const sections = links.map(a => $(a.hash));
let current = -1;
function markSection() {
  const pos = $('header').getBoundingClientRect().bottom + 15;
  const active = sections.findIndex(section => {
    const rect = section.getBoundingClientRect();
    return rect.top <= pos && rect.bottom > pos;
  });
  if (active === current) return;
  if (current >= 0) links[current].removeAttribute('aria-current');
  if (active >= 0) links[active].setAttribute('aria-current', 'location');
  current = active;
}
markSection();
window.addEventListener('scroll', markSection, {passive:true});
window.addEventListener('resize', markSection);

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px 65px'});
  for (const item of $$('.reveal')) {
    if (item.getBoundingClientRect().top >= window.innerHeight) item.classList.add('waiting');
    observer.observe(item);
  }
}

// The hero gallery and the portfolio share captions, sources and full views.
const showcase = $('.showcase');
const slides = $$('.slide');
const projects = $$('.project');
const gallery = $('.gallery');
const detail = $('#detail');
const photo = $('.photo');
const projectFor = i => projects.find(p => Number(p.dataset.project) === i);
const titleFor = p => $('h3', p.closest('figure')).textContent;
const wrap = n => (n + slides.length) % slides.length;
let slide = 0;
function moveSlide(step) {
  slide = wrap(slide + step);
  slides.forEach((s,i) => {
    s.classList.toggle('active', i === slide);
    s.setAttribute('aria-hidden', String(i !== slide));
  });
  $('#slide-index').textContent = String(slide+1).padStart(2,'0');
  $('#slide-name').textContent = titleFor(projectFor(slide));
  $(".task").textContent = $("figcaption span",projectFor(slide).closest("figure")).textContent;
  $('.progress').style.setProperty('--p', ((slide+1) / slides.length * 100) + '%');
}

let selected;
let fromStage;
function showProject(project) {
  selected = project;
  const image = new Image();
  image.src = project.href;
  image.alt = $('img',project).alt;
  photo.replaceChildren(image);
  $('.detail-copy h2').textContent = titleFor(project);
  $('.detail-copy p').textContent = project.dataset.desc;
  $(".shot-time").textContent = locale.ui[14] + " " + project.dataset.time;
  if (!detail.open) detail.showModal();
}
function moveDetail(step) {
  if (fromStage) {
    moveSlide(step);
    showProject(projectFor(slide));
  } else {
    showProject(projects[wrap(projects.indexOf(selected)+step)]);
  }
}
for (const project of projects) {
  project.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !detail.showModal) return;
    e.preventDefault();
    fromStage = false;
    showProject(project);
  });
  $('figcaption',project.closest('figure')).addEventListener('click', () => project.click());
}
$('.close').addEventListener('click', () => detail.close());
function expand() {
  fromStage = true;
  if (!detail.showModal) return projectFor(slide).click();
  showProject(projectFor(slide));
}
$('.expand').addEventListener('click', expand);
$('.stage').addEventListener('click', expand);

function controls(root, area, move) {
  $('.next',root).addEventListener('click', () => move(1));
  $('.prev',root).addEventListener('click', () => move(-1));
  root.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    move(e.key === 'ArrowRight' ? 1 : -1);
  });
  let origin;
  area.addEventListener('touchstart', e => {
    origin = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  area.addEventListener('touchcancel', () => { origin = null; });
  area.addEventListener('touchend', e => {
    if (!origin || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    origin = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (e.cancelable) e.preventDefault();
      move(dx < 0 ? 1 : -1);
    }
  }, {passive:false});
}
controls(showcase, $('.stage'), moveSlide);
controls(detail, photo, moveDetail);

const views = $$('[data-view]');
for (const view of views) {
  view.addEventListener('click', () => {
    gallery.classList.toggle('list', view.dataset.view === 'list');
    for (const v of views) v.setAttribute('aria-pressed',String(v === view));
    for (const item of $$('figure',gallery)) item.classList.remove('waiting');
  });
}
// These are the local capture times in the original site photographs.
$('.night').addEventListener('click', () => {
  fromStage = false;
  showProject(projects.find(project => project.dataset.time === '22:30'));
});

// Translate the elevation into the real view as it enters the viewport.
const drawing = $('.drawing');
let scheduled = false;
function revealPhoto(){
  scheduled = false;
  const length = Math.max(1,showcase.offsetTop - $('header').offsetHeight);
  const progress = Math.min(1, Math.max(0,window.scrollY/length));
  const amount = narrow.matches ? .41 : .50;
  const visible = motionPreference.matches ? 0 : amount * (1 - Math.min(1,progress * 1.28)) ** 1.4;
  drawing.style.clipPath = 'inset(0 ' + (100 - visible*100) + '% 0 0)';
}
function updatePhoto(){
  if(scheduled) return;
  scheduled = true;
  requestAnimationFrame(revealPhoto);
}
revealPhoto();
window.addEventListener('scroll',updatePhoto,{passive:true});
window.addEventListener('resize',updatePhoto);
motionPreference.addEventListener('change',updatePhoto);

// The pendants and the heading can be in separate columns or stacked.
// Position beams using the projected SVG lens coordinates and the actual type.
function interiorLights(){
  const section=$('.trades'),label=$('#service-3 span'),svg=$$('.sketch')[3];
  const lenses=$$('[data-light]',svg);
  const local=$$('.local-light',svg);
  const shades=$$('.lamp-shade',svg);
  const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
  layer.classList.add('light-field');
  layer.setAttribute('aria-hidden','true');
  layer.setAttribute('focusable','false');
  layer.innerHTML=`<defs>
    <linearGradient id="spill" x1="0" x2="1" y1="0" y2="0">
      <stop stop-color="#ffed58" stop-opacity=".75"/><stop offset=".20" stop-color="#ffe453" stop-opacity=".24"/>
      <stop offset=".68" stop-color="#ffe782" stop-opacity=".12"/><stop offset=".86" stop-color="#fff28a" stop-opacity=".17"/>
      <stop offset="1" stop-color="#ffdf4f" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="bounce"><stop stop-color="#fff372" stop-opacity=".54"/><stop offset=".52" stop-color="#ffdb29" stop-opacity=".21"/><stop offset="1" stop-color="#ffd900" stop-opacity="0"/></radialGradient>
    <filter id="feather-ray" x="-.18" y="-.55" width="1.36" height="2.1" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3" /></filter>
  </defs>
  <g fill="url(#spill)" filter="url(#feather-ray)"><path/><path/></g>
  <ellipse fill="url(#bounce)"/>`;
  section.append(layer);
  const glow=$('ellipse',layer), beams=$$('path',layer);
  const angles=[0,0];
  let progress=0,lastPaint=-1;
  function geometry(){
    const area=section.getBoundingClientRect(),title=label.getBoundingClientRect();
    const cx=title.x-area.x+title.width*.48,cy=title.y-area.y+title.height*.5;
    const mobile=area.width<=720;
    layer.setAttribute('viewBox','0 0 '+area.width+' '+area.height);
    for(const [key,value] of Object.entries({cx,cy,rx:title.width*.78,ry:title.height*1.03}))glow.setAttribute(key,value);
    lenses.forEach((g,i)=>{
      const m=g.getScreenCTM();
      if(!m)return;
      const x=m.e-area.left,y=m.f-area.top;
      const target=cx+(i===0?-.22:.22)*title.width;
      const dx=target-x,dy=cy-y,length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
      angles[i]=angle-90;
      const width=mobile?title.width*.36:title.height*.9;
      const beam=beams[i];
      beam.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')');
      const nose=length+width*1.22;
      beam.setAttribute('d','M0 -3L'+nose+' '+(-width)+'V'+width+'L0 3Z');
    });
    lastPaint=-1;
  }
  function show(n){
    progress=n;
    if(lastPaint===n)return;
    if(n>0&&lastPaint<=0)geometry();
    lastPaint=n;
    layer.style.opacity=n*(innerWidth<=720 ? .74 : .89);
    layer.style.visibility=n>0?'visible':'hidden';
    local.forEach(node=>node.setAttribute('opacity',(1-.70*n).toFixed(3)));
    shades.forEach((node,i)=>node.setAttribute('transform','rotate('+(angles[Math.floor(i/2)]*.84*n).toFixed(2)+' 0 -7)'));
    const strength=n*n*(3-2*n);
    glow.setAttribute('opacity',strength*.66);
    if(n>0){
      label.style.color='rgb('+Math.round(251+4*strength)+','+Math.round(248-7*strength)+','+Math.round(242-82*strength)+')';
      label.style.textShadow='0 0 .28em rgba(255,221,56,'+(.58*strength)+'),0 0 .86em rgba(255,218,49,'+(.37*strength)+')';
    }else{
      label.style.removeProperty('color');
      label.style.removeProperty('text-shadow');
    }
  }
  function reflow(){if(progress>0){geometry();show(progress)}}
  if('ResizeObserver' in window){
    const resize=new ResizeObserver(reflow);
    [section,label,svg,$('.trade-side')].forEach(el=>resize.observe(el));
  }
  window.addEventListener('resize',reflow);
  section.addEventListener('transitionend',e=>{if(e.propertyName==='grid-template-rows'||e.target===svg)reflow()});
  show(0);
  return {show,reflow};
}
const spill=interiorLights();

// Thin warm-air currents. Every point moves up and drifts with altitude.
function chimneyPlume(node){
  const paths=$$('path',node);
  let frame=-1;
  return function plume(t){
    if(t<0){node.setAttribute('opacity','0');frame=-1;return}
    const k=Math.floor(t*28);
    if(frame===k)return;
    frame=k;
    const length=47*Math.min(1,t/1.76);
    node.setAttribute('opacity',Math.min(1,t*1.78).toFixed(2));
    paths.forEach((path,j)=>{
      let d='';
      for(let i=0;i<27;i++){
        const h=i*length/26,f=h/47,tau=t-h*.056;
        const x=(j===2?2:-1)+f*f*15+(1.1+f*4.4)*Math.sin(tau*2.7+j*.71)*Math.min(1,f*4)
                  +f*2.3*Math.sin(tau*4.3+.82*j)+1.4*f*Math.cos(t*1.22);
        d+=(i?'L':'M')+x.toFixed(2)+' '+(-h).toFixed(2);
      }
      path.setAttribute('d',d);
    });
  };
}

// Orthographic architectural pieces. One clock per illustration, in seconds.
// The same coordinates are used to put a piece in place and to take it away.
function assembly(svg,kind) {
  const members=$$('[data-fit]',svg).map(el=>{
    const [at,duration,x,y]=el.dataset.fit.split(' ').map(Number);
    return {el,at,duration,x,y,previous:-1};
  });
  const bulbs=$$('[data-light]',svg).map(el=>({el,at:+el.dataset.light,previous:-1}));
  const clamp=x=>Math.max(0,Math.min(x,1));
  const eased=x=>x*x*(3-2*x);
  const chimney=$('[data-smoke]',svg);
  const smoke=chimney?chimneyPlume(chimney):null;
  let previousPosition=-1;
  function stage(position) {
    if(position===previousPosition)return;
    previousPosition=position;
    for(const piece of members){
      const {el,at,duration,x,y}=piece;
      const u=clamp((position-at)/duration);
      if(piece.previous===u)continue;
      piece.previous=u;
      if(u===0){el.setAttribute('opacity','0');continue}
      const flight=(1-u)**3*(1+2*u);
      if(u===1){el.removeAttribute('opacity');el.removeAttribute('transform');continue}
      el.setAttribute('opacity',eased(clamp(u*2.35)).toFixed(3));
      el.setAttribute('transform','translate('+(x*flight).toFixed(2)+' '+(y*flight).toFixed(2)+')');
    }
    for(const bulb of bulbs){
      const amount=eased(clamp((position-bulb.at)/.56));
      if(bulb.previous===amount)continue;
      bulb.previous=amount;
      bulb.el.setAttribute('opacity',amount.toFixed(3));
    }
  }
  // Only the demolition scene runs the shop sequence in reverse.
  const length=[7.12,5.25,9.78,7.36][kind]||5.8;
  function paint(time,still=false){
    const t=Math.max(0,Math.min(time,length));
    stage(kind===2?Math.min(7.12,8.17-t):t);
    if(kind===3)spill.show(eased(clamp((t-6.1)/1.14)));
    if(smoke)smoke(still?2.45:time-5.22);
    return !smoke&&time>=length;
  }
  function still(){paint(length,true)}
  return {paint,still};
}

const animationNames={
 cs:['Animace stavby','Animace služby','Pozastavit','Pokračovat','Přehrát znovu'],
 en:['Building animation','Service animation','Pause','Resume','Replay'],
 de:['Gebäudeanimation','Animation der Leistung','Pausieren','Fortsetzen','Erneut abspielen'],
 hu:['Épületanimáció','A szolgáltatás animációja','Szünet','Folytatás','Újra lejátszás'],
 pl:['Animacja budowy','Animacja usługi','Wstrzymaj','Wznów','Odtwórz ponownie'],
 sv:['Byggnadsanimation','Animation av tjänsten','Pausa','Fortsätt','Spela upp igen']
};
// One pass per selection, starting when the illustration enters the viewport.
// The smoke remains live until paused, hidden or the service is changed.
function playDrawing(button,models,hero=false){
  let current=0,visible=false,paused=false,enabled=true,frame=0,last=null;
  let delay=hero && document.documentElement.classList.contains('intro')?1.26:hero?0:.35;
  let elapsed=0,manual=false,done=false;
  const reduced=()=>motionPreference.matches&&!manual;
  function describe(){
    const code=document.documentElement.lang;
    const names=animationNames[code]||animationNames.cs;
    const text=hero?names[0]:names[1]+' – '+translations[code].services[current];
    const action=names[done||reduced()?4:paused?3:2];
    button.setAttribute('aria-label',action+' · '+text);
    button.classList.toggle('paused',paused&&!done&&!reduced());
    button.classList.toggle('finished',done||reduced());
    button.dataset.state=done||reduced()?'complete':paused?'paused':'playing';
  }
  const tick=stamp=>{
    if(last!==null)elapsed+=Math.min(.1,(stamp-last)/1000);
    last=stamp;
    if(hero && !document.documentElement.classList.contains('intro') && elapsed<delay)delay=0;
    done=models[current].paint(Math.max(0,elapsed-delay));
    if(done){describe();return}
    frame=requestAnimationFrame(tick);
  };
  function update(){
    cancelAnimationFrame(frame);
    last=null;
    if(reduced() && enabled)models[current].still();
    describe();
    if(visible && !document.hidden && !paused && !done && !reduced() && enabled)frame=requestAnimationFrame(tick);
  }
  function choose(i,active){
    if(i===current && active===enabled){describe();return}
    const restart=current!==i||!enabled;
    if(current===3)spill.show(0);
    current=i;enabled=active;
    if(restart){
      elapsed=0;delay=.3;paused=false;manual=false;done=false;
      models[current].paint(0);
    }
    update();
  }
  function togglePlay(){
    if(!enabled)return;
    if(done||reduced()){
      manual=true;done=false;paused=false;elapsed=0;delay=0;
      models[current].paint(0);
    }else paused=!paused;
    update();
  }
  button.addEventListener('click',togglePlay);
  if('IntersectionObserver' in window){
    const watch=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      visible=entry.isIntersecting&&entry.intersectionRatio>=.2;
      update();
    },{threshold:[0,.2,.4],rootMargin:'-65px 0px 0px 0px'});
    watch.observe(button);
  }else visible=true;
  document.addEventListener('visibilitychange',update);
  motionPreference.addEventListener('change',()=>{
    manual=false;paused=false;done=false;elapsed=0;delay=hero?0:.18;
    if(!motionPreference.matches)models[current].paint(0);
    update();
  });
  models[0].paint(0);update();
  return {choose,describe};
}
const pavilionMotion=playDrawing($('.model'),[assembly($('.model svg'),-1)],true);
const roomMotion=playDrawing($('.machine'),$$('.sketch').map(assembly));

// The same language choices open below the desktop header and within thumb reach on mobile.
const languageButton=$('.locale');
const languagePanel=$('#languages');
const languageChoices=$$('#languages [data-code]');
const cookiePanel=$('#cookies');
const topLink=$('.back');
const cookieButton=$('.cookie-button');
function translateControls(code,t){
 const [close,heading,main,pref,social]=privacyCopy[code];
 setText('#language-title',t.ui[15]);
 for(const el of languageChoices){
   if(el.dataset.code===code){
     el.setAttribute('aria-current','true');
     const name=$('.language-name',el).textContent;
     languageButton.setAttribute('aria-label',t.ui[15]+' · '+name);
   } else el.removeAttribute('aria-current');
 }
 aria('.sheet .dismiss',close);
 $('.cookie-text').textContent=heading;
 $('#cookie-title').replaceChildren(heading,tag('span','.'));
 setText('.cookie-main',main);
 setText('.cookie-lang',pref);
 setText('.cookie-social',social);
 cookieButton.setAttribute('aria-label',heading);
 cookieButton.title=heading;
 topLink.dataset.up=t.contact[4];
 topLink.dataset.down=t.work[0];
 labelTopLink();
}
// On phones the corner arrow first leads down to the photos, then back to the top.
function labelTopLink(){
 const name=topLink.classList.contains('down')?topLink.dataset.down:topLink.dataset.up;
 if(!name)return;
 topLink.setAttribute('aria-label',name);
 topLink.title=name;
}
// Re-anchor the part the visitor is reading when translated paragraphs change height.
function readingAnchor(){
 if(scrollY<=1)return null;
 const root=$('main');
 const shift=root.getBoundingClientRect().top+scrollY-root.offsetTop;
 const readingLine=$('header').offsetHeight+Math.min(96,innerHeight*.16)+shift;
 const node=Array.from(document.querySelectorAll('main>section,footer')).find(el=>{
   const rect=el.getBoundingClientRect();
   return rect.top<=readingLine && rect.bottom>readingLine;
 });
 return node?{node,top:node.getBoundingClientRect().top}:null;
}
for(const sheet of [languagePanel,cookiePanel]){
 $('.dismiss',sheet).addEventListener('click',()=>sheet.close());
 let outside=false;
 sheet.addEventListener('pointerdown',e=>outside=e.target===sheet);
 sheet.addEventListener('click',e=>{if(e.target===sheet&&outside)sheet.close()});
}
function measureLanguagePanel(){
 if(languagePanel.open)document.body.style.setProperty('--menu-depth',languagePanel.offsetHeight+'px');
}
if('ResizeObserver' in window)new ResizeObserver(measureLanguagePanel).observe(languagePanel);
languageButton.addEventListener('click',()=>{
 menu(false);
 languageButton.setAttribute('aria-expanded','true');
 const selected=$('[aria-current]',languagePanel);
 for(const item of languageChoices)item.toggleAttribute('autofocus',item===selected);
 languagePanel.showModal();
 measureLanguagePanel();
 selected.focus({preventScroll:true});
 selected.scrollIntoView({block:'nearest',behavior:'instant'});
});
languagePanel.addEventListener('close',()=>languageButton.setAttribute('aria-expanded','false'));
languageChoices.forEach((choice,k)=>{
 choice.addEventListener('click',()=>{
   languagePanel.close();
   if(choice.dataset.code!==document.documentElement.lang)setLocale(choice.dataset.code,true);
 });
 choice.addEventListener('keydown',e=>{
   const n=languageChoices.length;
   const dest={Home:0,End:n-1,ArrowRight:(k+1)%n,ArrowDown:(k+1)%n,ArrowLeft:(k+n-1)%n,ArrowUp:(k+n-1)%n}[e.key];
   if(dest===undefined)return;
   e.preventDefault();
   languageChoices[dest].focus();
 });
});
$$('[aria-controls="cookies"]').forEach(opener=>opener.addEventListener('click',()=>{
 menu(false);cookiePanel.showModal();cookiePanel.scrollTop=0;
}));
topLink.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(topLink.classList.contains('down')){
   const top=showcase.getBoundingClientRect().top+scrollY-$('header').offsetHeight;
   showcase.focus({preventScroll:true});
   window.scrollTo({top:Math.max(0,top),behavior:motionPreference.matches?'instant':'smooth'});
   return;
 }
 $('#obsah').focus({preventScroll:true});
 try{history.replaceState(null,'','#uvod')}catch{}
 window.scrollTo({top:0,behavior:motionPreference.matches?'instant':'smooth'});
});

// The bar and cookie share one viewport anchor, including when Safari hides its toolbar.
const pageTools=$('.page-tools');
const blueSection=$('#sluzby'),contactSection=$('#kontakt');
let cornerFrame;
function syncCorners(){
 cornerFrame=0;
 const limit=document.documentElement.scrollHeight-innerHeight;
 const progress=Math.max(0,Math.min(1,scrollY/Math.max(1,limit)));
 const mobile=narrow.matches;
 const reading=mobile && scrollY>64;
 const baseline=innerHeight-pageTools.offsetHeight;
 const serviceRect=blueSection.getBoundingClientRect();
 const dark=contactSection.getBoundingClientRect().top<=baseline;
 const blue=serviceRect.top<=baseline && serviceRect.bottom>=baseline;
 // Where the initial viewport ends in the headline or work link, avoid intercepting it.
 const covered=mobile&&!reading&&showcase.getBoundingClientRect().top>baseline-4;
 pageTools.classList.toggle('covered',covered);
 pageTools.classList.toggle('reading',reading);
 pageTools.classList.toggle('on-blue',reading&&blue);
 pageTools.classList.toggle('on-dark',reading&&dark);
 pageTools.style.setProperty('--progress',progress.toFixed(4));
 const down=mobile&&scrollY<=48;
 if(topLink.classList.contains('down')!==down){topLink.classList.toggle('down',down);labelTopLink()}
 topLink.classList.toggle('visible',mobile||scrollY>Math.min(innerHeight*.58,460));
}
function queueCorners(){if(!cornerFrame)cornerFrame=requestAnimationFrame(syncCorners)}
window.addEventListener('scroll',queueCorners,{passive:true});
window.addEventListener('resize',queueCorners);
if('ResizeObserver' in window)new ResizeObserver(queueCorners).observe(document.body);
queueCorners();

// Service index and linked architectural drawings.
const clientTitles={cs:['Reference','Naši klienti'],en:['Clients','Our clients'],de:['Referenzen','Unsere Kunden'],pl:['Referencje','Nasi klienci'],hu:['Referenciák','Ügyfeleink'],sv:['Referenser','Våra kunder']};
for(const [id,t] of Object.entries(translations))t.nav.splice(3,0,clientTitles[id][0]);
const clientLinks=$$('button[data-client]');
clientLinks.forEach(link=>link.addEventListener('click',()=>projectFor(Number(link.dataset.client)).click()));
const trades = $$('.trade');
const sketches = $$('.sketch');
const planButton = $('.blueprint');
const locales = Object.keys(translations);
let locale = translations.cs;
let chosenTrade = 0;
let drawn = 0;
const sceneControl=$('.machine');
function updateDrawing(i) {
  drawn = i;
  pavilionMotion.describe();
  roomMotion.choose(i,chosenTrade!==-1);
  sketches.forEach((s,j) => s.classList.toggle('current',i===j));
  $('.number').textContent = String(i+1).padStart(2,'0');
  planButton.style.setProperty('--length',((i+1)*25)+'%');
  const next = chosenTrade===-1 ? i : (i+1)%4;
  planButton.setAttribute('aria-label',locale.ui[13]+' – '+locale.services[next]);
}
function selectTrade(i) {
  chosenTrade = i;
  trades.forEach((t,j) => {
    const active = j===i;
    t.classList.toggle('active',active);
    $('button',t).setAttribute('aria-expanded',String(active));
    $('.answer',t).setAttribute('aria-hidden',String(!active));
  });
  sceneControl.disabled=i===-1;
  updateDrawing(i===-1 ? drawn : i);
}
trades.forEach((trade,i) => {
  const button = $('button',trade);
  button.addEventListener('click',()=>{
    selectTrade(i===chosenTrade ? -1 : i);
    if(chosenTrade<0)return;
    const panelTop=sceneControl.getBoundingClientRect().top;
    const navHeight=$('header').offsetHeight;
    if(panelTop<navHeight-10&&window.innerHeight>520){
      const labelTop=$('.trade-title').getBoundingClientRect().top;
      const room=innerHeight-navHeight-(narrow.matches?56:0);
      const end=trades[i].getBoundingClientRect().top+button.offsetHeight+$('.answer p',trade).offsetHeight;
      const destination=end-labelTop<room-20?labelTop:panelTop;
      window.scrollBy({top:destination-navHeight-10,behavior:motionPreference.matches?'instant':'smooth'});
    }
  });
  button.addEventListener('keydown',e=>{
    const jump={ArrowDown:(i+1)%4,ArrowUp:(i+3)%4,Home:0,End:3}[e.key];
    if(jump===undefined)return;
    e.preventDefault();
    $('button',trades[jump]).focus();
  });
});
planButton.addEventListener('click',()=>selectTrade(chosenTrade===-1?drawn:(chosenTrade+1)%4));
const requestedView=new URL(location.href).searchParams.get('sluzba');
selectTrade(Math.max(0,['retail','stavby','demolice','interiery'].indexOf(requestedView)));

// Measure the entire set once so each translated headline keeps one size.
const meter=document.createElement('span');
meter.setAttribute('aria-hidden','true');
meter.style.cssText='position:fixed;left:0;top:0;width:max-content;white-space:nowrap;visibility:hidden;pointer-events:none;line-height:1';
document.body.append(meter);
function sizeLine(node,strings,limit,extra=0) {
  node.style.fontSize='';
  const c=getComputedStyle(node),size=parseFloat(c.fontSize);
  for(const key of ['fontFamily','fontSize','fontWeight','letterSpacing','wordSpacing','textTransform'])meter.style[key]=c[key];
  const widest=Math.max(...strings.map(s=>{
    meter.textContent=s;
    return meter.getBoundingClientRect().width;
  }))+extra*size;
  if(widest>limit)node.style.fontSize=(size*limit/widest*.99)+'px';
  meter.textContent='';
}
function fitHeadings(){
  const hero=$('.hero h1'), w=hero.clientWidth;
  sizeLine(hero,[locale.title,...words],w*(narrow.matches ? .988 : .944));
  const categories=$('.hero-categories');
  sizeLine(categories,[categories.textContent],categories.clientWidth,3.8);
  const title=$('.trade-title'), titleBox=$('.trade-side');
  sizeLine(title,[locale.serviceTitle+'.'],narrow.matches?titleBox.clientWidth-$('.blueprint').offsetWidth-12:titleBox.clientWidth*.946);
  const contact=$('.contact h2');
  sizeLine(contact,[locale.contact[1]],contact.clientWidth,1.22);
  const about=$('.about h2');
  sizeLine(about,[locale.about[0],locale.about[1]+'.'],about.clientWidth);
  const heading=$('#client-heading');
  sizeLine(heading,[heading.textContent],heading.clientWidth);
  const portfolio=$('.projects-head h2');
  sizeLine(portfolio,[locale.work[0]+'.'], $('.projects-head').clientWidth-(narrow.matches?0:$('.view-switch').offsetWidth+28));
  if(narrow.matches)sizeLine($('.hero-claim'),[locale.claim.join('')],$('.hero-categories').clientWidth*.99);
  else $('.hero-claim').style.fontSize='';
  updatePhoto();
  spill.reflow();
}
const tag=(name,value)=>{const el=document.createElement(name);if(value)el.textContent=value;return el};
const aria=(sel,label)=>$$(sel).forEach(el=>el.setAttribute('aria-label',label));
const setText=(sel,value)=>$(sel).textContent=value;
function setLocale(code,save=false){
  const t=translations[code];
  locale=t;
  const before=save?readingAnchor():null;
  document.documentElement.lang=code;
  setText('.locale span',code==='cs'?'CZ':code.toUpperCase());
  document.title='RASCON Construction — '+t.title+' '+t.words[0];
  $('meta[name=description]').content='RASCON Construction – '+t.ui[17];
  setText('.skip',t.ui[0]);
  aria('.logo','RASCON Construction — '+t.ui[1]);
  aria('#nav',t.ui[2]);
  translateControls(code,t);
  menu(false);
  links.forEach((a,i)=>a.textContent=t.nav[i]);
  $('.contact-link').firstChild.nodeValue=t.nav[4]+' ';
  $('#client-heading').replaceChildren(clientTitles[code][1],tag('span','.'));
  clientLinks.forEach(btn=>btn.setAttribute('aria-label',t.ui[10]+' '+$('img',btn).alt));
  $$('.section .label').forEach((el,i)=>el.replaceChildren(el.querySelector('span'),' '+t.nav[i]));
  const categories=$('.hero-categories');
  categories.replaceChildren();
  t.services.forEach((s,i)=>{if(i)categories.append(' ',tag('i','/'),' ');categories.append(s)});
  setText('.hero h1>span:first-child b',t.title);
  words=t.words;
  if(save){
    wordIndex=0;
    resetRotation();
  }
  rotatingWord.textContent=words[wordIndex];
  aria('h1',t.title+' '+t.words.join(' '));
  const pencil=$('.pencil');
  pencil.replaceChildren(t.claim[1],$('svg',pencil));
  $('.hero-claim').replaceChildren(t.claim[0],pencil,t.claim[2]);
  $('.hero-foot .link').firstChild.nodeValue=t.work[0]+' ';
  const paragraph=$('.about p'),night=$('.night');
  night.textContent=t.about[3];
  aria('.night',t.about[3]+' – '+t.ui[5]+' · Hamleys');
  paragraph.replaceChildren(t.about[2],night,t.about[4]);
  $('.about h2').replaceChildren(t.about[0],tag('br'),t.about[1],tag('span','.'));
  setText('.about p+p',t.about[5]);
  $('.about .link').firstChild.nodeValue=t.about[6]+' ';
  aria('.trades',t.nav[1]);
  $('.trade-title').replaceChildren(t.serviceTitle,tag('span','.'));
  trades.forEach((item,i)=>{
    $('button span',item).textContent=t.services[i];
    $('p',item).textContent=t.answers[i];
  });
  updateDrawing(drawn);
  $('.projects-head h2').replaceChildren(t.work[0],tag('span','.'));
  views.forEach((button,i)=>button.lastChild.nodeValue=t.work[i+1]);
  projects.forEach((p)=>{
    const i=Number(p.dataset.project);
    p.setAttribute('aria-label',t.ui[10]+' '+titleFor(p));
    p.dataset.desc=t.projects[i][1];
    $('figcaption span',p.closest('figure')).textContent=t.projects[i][0];
    $('img',p).alt=photoAlts[code][i];
    $('img',slides[i]).alt=photoAlts[code][i];
  });
  moveSlide(0);
  aria('.expand',t.ui[5]);aria('.prev',t.ui[6]);aria('.next',t.ui[7]);
  aria('.showcase',t.ui[8]);showcase.setAttribute('aria-roledescription',t.ui[16]);
  aria('.view-switch',t.ui[9]);aria('#detail',t.ui[11]);aria('.close',t.ui[12]);
  $('.contact h2 a').replaceChildren(t.contact[0],tag('br'),t.contact[1]+' ',$('.contact h2 svg'));
  const office=$('.contact-grid address');
  office.replaceChildren('RASCON Construction s.r.o.',tag('br'),'Hlučkova 813/12',tag('br'),'199 00 Praha 9 – Letňany',tag('br'),t.contact[2]+' 14280299',tag('br'),t.contact[3]+' CZ14280299');
  $('.foot-top').firstChild.nodeValue=t.contact[4]+' ';
  fitHeadings();
  if(save){
    if(before){
      const offset=before.node.getBoundingClientRect().top-before.top;
      if(Math.abs(offset)>1)scrollBy({top:offset,behavior:'instant'});
    }
    const url=new URL(location.href);
    url.searchParams.set('lang',code);
    try{history.replaceState(null,'',url)}catch{/* Some local file viewers disallow URL changes. */}
    markSection();
  }
}
setLocale([new URL(location.href).searchParams.get('lang'),'cs'].find(code=>locales.includes(code)));
document.fonts.ready.then(fitHeadings);
let resizeFrame;
window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(fitHeadings)});
