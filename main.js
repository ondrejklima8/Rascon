'use strict';
// Preserve v6's two-step transition. Swap text only when the old word is invisible.
const rotatingWord = document.getElementById('rotating-word');
let words = translations.cs.words;
// On small or touch screens with reduced motion, reveal each part in place.
const motionPreference=(()=>{
 const system=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width:720px), (pointer:coarse)');
 const mode=new URL(location.href).searchParams.get('motion');
 const root=document.documentElement;
 const state=new EventTarget();
 function sync(){
   const reduced=system.matches && mode!=='on';
   const gentle=reduced && mobile.matches && mode!=='off';
   const disabled=mode==='off'||(reduced&&!gentle);
   const next=disabled?'off':gentle?'gentle':'on';
   const previous=root.dataset.motion;
   state.matches=disabled||gentle;
   state.gentle=gentle;
   state.autoplay=!disabled;
   root.dataset.motion=next;
   if(disabled||system.matches)root.classList.remove('intro');
   if(previous && previous!==next)state.dispatchEvent(new Event('change'));
 }
 sync();
 for(const query of [system,mobile]){
   if(query.addEventListener)query.addEventListener('change',sync);
   else query.addListener(sync);
 }
 return state;
})();

let wordIndex = 0, rotationTimer, transitionTimer;

function scheduleRotation(delay = 2790) {
  clearTimeout(rotationTimer);
  if (motionPreference.autoplay && !document.hidden) {
    rotationTimer = setTimeout(rotateWord, delay);
  }
}
function rotateWord() {
  if (!motionPreference.autoplay || document.hidden) return;
  rotatingWord.classList.add('leaving');
  transitionTimer = setTimeout(() => {
    wordIndex = (wordIndex + 1) % words.length;
    rotatingWord.textContent = words[wordIndex];
    fitWord();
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
  if (!motionPreference.autoplay) {
    wordIndex = 0;
    rotatingWord.textContent = words[0];
    fitWord();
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
const wrap = (n, length) => (n + length) % length;
let slide = 0;
const slideProject = () => projectFor(Number(slides[slide].dataset.id));
function moveSlide(step) {
  if(step)finishPhoto();
  slide = wrap(slide + step, slides.length);
  slides.forEach((s,i) => {
    s.classList.toggle('active', i === slide);
    s.setAttribute('aria-hidden', String(i !== slide));
  });
  $('#slide-index').textContent = String(slide+1).padStart(2,'0');
  $('#slide-name').textContent = titleFor(slideProject());
  $(".task").textContent = $("figcaption span",slideProject().closest("figure")).textContent;
  queueCorners();
  $('.progress').style.setProperty('--p', ((slide+1) / slides.length * 100) + '%');
}

let selected;
let fromStage;
let shot = 0;
const photosFor = project => albumText[document.documentElement.lang][project.dataset.album];
function showProject(project, position = 0) {
  selected = project;
  shot = position;
  const set = photosFor(project);
  const image = new Image();
  image.src = set ? project.href.replace(/-1\.webp$/, '-' + (shot+1) + '.webp') : project.href;
  image.alt = set ? set[shot] : $('img',project).alt;
  photo.replaceChildren(image);
  $('.detail-copy h2').textContent = titleFor(project);
  const caption = $('figcaption span', project.closest('figure')).textContent;
  $('.detail-copy p').textContent = set ? caption + ' — ' + project.dataset.desc : project.dataset.desc;
  const meta = $('.shot-time');
  if (project.dataset.source) {
    const source = document.createElement('a');
    source.href = project.dataset.source;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = albumText[document.documentElement.lang].credit + ' · ' + project.dataset.credit + ' ↗';
    meta.replaceChildren(set ? (shot+1) + ' / ' + set.length + ' · ' + image.alt + '　' : '', source);
  } else {
    meta.textContent = locale.ui[14] + ' ' + project.dataset.time;
  }
  if (!detail.open) detail.showModal();
}
function moveDetail(step) {
  if (fromStage) {
    moveSlide(step);
    showProject(slideProject());
    return;
  }
  const next = shot + step;
  const set = photosFor(selected);
  if (set && next >= 0 && next < set.length) {
    showProject(selected, next);
    return;
  }
  const project = projects[wrap(projects.indexOf(selected)+step,projects.length)];
  showProject(project,step < 0 ? (photosFor(project)?.length || 1)-1 : 0);
}
for (const project of projects) {
  project.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !detail.showModal) return;
    e.preventDefault();
    fromStage = false;
    const pos = $$('img',project).indexOf(e.target);
    showProject(project,Math.max(0,pos));
  });
  $('figcaption',project.closest('figure')).addEventListener('click', () => project.click());
}
$('.close').addEventListener('click', () => detail.close());
function expand() {
  fromStage = true;
  if (!detail.showModal) return slideProject().click();
  showProject(slideProject());
}
$('.expand').addEventListener('click', expand);
const galleryStage = $('.stage');
galleryStage.addEventListener('click', expand);
function syncStage(){
  if(narrow.matches){
    galleryStage.setAttribute('role','button');
    galleryStage.setAttribute('aria-haspopup','dialog');
    galleryStage.setAttribute('aria-label',locale.ui[5]);
    galleryStage.tabIndex=0;
  }else{
    for(const attr of ['role','aria-haspopup','aria-label','tabindex'])galleryStage.removeAttribute(attr);
  }
}
narrow.addEventListener('change',syncStage);
galleryStage.addEventListener('keydown',e=>{
  if(!narrow.matches || (e.key!=='Enter' && e.key!==' '))return;
  e.preventDefault();
  if(!e.repeat)expand();
});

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
controls(showcase, galleryStage, moveSlide);
controls(detail, photo, moveDetail);

const views = $$('[data-view]');
for (const view of views) {
  view.addEventListener('click', () => {
    gallery.classList.toggle('list', view.dataset.view === 'list');
    for (const v of views) v.setAttribute('aria-pressed',String(v === view));
    for (const item of $$('figure',gallery)) item.classList.remove('waiting');
  });
}
// Reveal INTERSPORT once. Count only the area visible below the fixed header.
const drawing = $('.drawing');
let photoFrame = 0;
function finishPhoto(){
  drawing.hidden = true;
  drawing.classList.remove('reveal-photo');
  window.removeEventListener('scroll',updatePhoto);
  window.removeEventListener('resize',updatePhoto);
  motionPreference.removeEventListener('change',updatePhoto);
}
function revealPhoto(){
  photoFrame = 0;
  if(drawing.hidden)return;
  if(motionPreference.matches)return finishPhoto();
  if(drawing.classList.contains('reveal-photo'))return;
  const rect=galleryStage.getBoundingClientRect();
  const top=$('header').offsetHeight;
  const visible=Math.min(innerHeight,rect.bottom)-Math.max(top,rect.top);
  const target=Math.min(rect.height,innerHeight-top);
  if(target>0 && visible>=target*.60)drawing.classList.add('reveal-photo');
}
function updatePhoto(){
  if(!drawing.hidden && !photoFrame)photoFrame=requestAnimationFrame(revealPhoto);
}
drawing.addEventListener('animationend',e=>{
  if(e.target===drawing)finishPhoto();
});
window.addEventListener('scroll',updatePhoto,{passive:true});
window.addEventListener('resize',updatePhoto);
motionPreference.addEventListener('change',updatePhoto);
updatePhoto();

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
      if(u===1){el.removeAttribute('opacity');el.removeAttribute('transform');continue}
      if(motionPreference.gentle){
        el.removeAttribute('transform');
        el.setAttribute('opacity',eased(u).toFixed(3));
        continue;
      }
      const flight=(1-u)**3*(1+2*u);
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
  const length=kind===2 ? 9.78 : kind===0 ? 7.12 : 5.8;
  function paint(time){
    const t=Math.max(0,Math.min(time,length));
    stage(kind===2?Math.min(7.12,8.17-t):t);
    return time>=length;
  }
  function still(){paint(length)}
  return {paint,still};
}

const animationNames={
 cs:['Animace stavby','Animace služby','Přehrát znovu'],
 en:['Building animation','Service animation','Replay'],
 de:['Gebäudeanimation','Animation der Leistung','Erneut abspielen'],
 hu:['Épületanimáció','A szolgáltatás animációja','Újra lejátszás'],
 pl:['Animacja budowy','Animacja usługi','Odtwórz ponownie'],
 sv:['Byggnadsanimation','Animation av tjänsten','Spela upp igen']
};
// One pass per selection, starting when the illustration enters the viewport.
function playDrawing(button,models,hero=false){
  let current=0,visible=false,enabled=true,frame=0,last=null;
  let delay=hero && document.documentElement.classList.contains('intro')?1.26:hero?0:.35;
  let elapsed=0,manual=false,done=false;
  const reduced=()=>!motionPreference.autoplay&&!manual;
  function describe(){
    const code=document.documentElement.lang;
    const names=animationNames[code]||animationNames.cs;
    const text=hero?names[0]:names[1]+' – '+translations[code].services[current];
    const action=names[2];
    button.setAttribute('aria-label',action+' · '+text);
    button.dataset.state=done||reduced()?'complete':'playing';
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
    if(visible && !document.hidden && !done && !reduced() && enabled)frame=requestAnimationFrame(tick);
  }
  function choose(i,active){
    if(i===current && active===enabled){describe();return}
    const restart=current!==i||!enabled;
    current=i;enabled=active;
    if(restart){
      elapsed=0;delay=.3;manual=false;done=false;
      models[current].paint(0);
    }
    update();
  }
  button.addEventListener('click',()=>{
    if(!enabled)selectTrade(current);
    manual=true;done=false;elapsed=0;delay=0;
    models[current].paint(0);
    update();
  });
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
    manual=false;done=false;elapsed=0;delay=hero?0:.18;
    if(motionPreference.autoplay)models[current].paint(0);
    update();
  });
  models[0].paint(0);update();
  return {choose,describe};
}
const pavilionMotion=playDrawing($('.model'),[assembly($('.model svg'),-1)],true);
const sketches = $$('.sketch');
const roomMotion=playDrawing($('.machine'),sketches.map((scene,i)=>
  scene.matches('canvas.office') ? officeDrawing(scene,motionPreference) : assembly(scene,i)
));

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
 syncStage();
 syncCorners();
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
 const hash=topLink.hash;
 const down=hash==='#fotografie';
 const top=down?showcase.getBoundingClientRect().top+scrollY-$('header').offsetHeight:0;
 (down?showcase:$('#obsah')).focus({preventScroll:true});
 try{history.replaceState(null,'',hash)}catch{}
 window.scrollTo({top,behavior:motionPreference.matches?'instant':'smooth'});
});

// The href drives the icon as well as native link actions such as opening a new tab.
const pageTools=$('.page-tools');
const readingBlocks=$$('.story,.scope,.trade-list,.person,.networks,.projects-head');
const storefront=$('.slide[data-id="4"]');
function obscuresCopy(){
 const controls=topLink.getBoundingClientRect();
 // Fade floating controls while they cross the shop sign.
 if(storefront.classList.contains('active')){
   const front=storefront.getBoundingClientRect();
   if(front.top+front.height*.18<controls.bottom && front.top+front.height*.30>controls.top)return true;
 }
 return readingBlocks.some(block=>{
   const rect=block.getBoundingClientRect();
   return rect.top<controls.bottom+4 && rect.bottom>controls.top-4;
 });
}
let cornerFrame;
function syncCorners(){
 const mobile=narrow.matches;
 const down=mobile&&scrollY<48;
 const target=down?'#fotografie':'#uvod';
 const label=down?locale.ui[8]:locale.contact.back;
 if(topLink.getAttribute('href')!==target)topLink.setAttribute('href',target);
 if(topLink.title!==label){
   topLink.setAttribute('aria-label',label);
   topLink.title=label;
 }
 const limit=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 pageTools.classList.toggle('at-footer',limit-scrollY<12);
 pageTools.classList.toggle('over-copy',mobile && obscuresCopy());
 if(!mobile){
   pageTools.style.setProperty('--progress',Math.max(0,Math.min(1,scrollY/limit)).toFixed(4));
 }
 topLink.classList.toggle('visible',mobile||scrollY>Math.min(innerHeight*.58,460));
}
function queueCorners(){if(!cornerFrame)cornerFrame=requestAnimationFrame(()=>{cornerFrame=0;syncCorners()})}
window.addEventListener('scroll',queueCorners,{passive:true});
window.addEventListener('resize',queueCorners);
window.addEventListener('pageshow',queueCorners);
if('ResizeObserver' in window){
 const resize=new ResizeObserver(queueCorners);
 for(const el of [document.body,...readingBlocks])resize.observe(el);
}
queueCorners();

// Service index and linked architectural drawings.
const clientTitles={cs:['Reference','Naši klienti'],en:['Clients','Our clients'],de:['Referenzen','Unsere Kunden'],pl:['Referencje','Nasi klienci'],hu:['Referenciák','Ügyfeleink'],sv:['Referenser','Våra kunder']};
for(const [id,t] of Object.entries(translations))t.nav.splice(3,0,clientTitles[id][0]);
const clientLinks=$$('button[data-client]');
clientLinks.forEach(link=>link.addEventListener('click',()=>projectFor(Number(link.dataset.client)).click()));
const trades = $$('.trade');
const tradeVisual=$('.trade-visual');
const locales = Object.keys(translations);
let locale = translations.cs;
let chosenTrade = 0;
let drawn = 0;
const sceneControl=$('.machine');
// Use the same player at both breakpoints, keeping the replay action and current frame.
function placeDrawing(){
  const target=narrow.matches?$('.art-slot',trades[drawn]):tradeVisual;
  if(sceneControl.parentElement!==target)target.append(sceneControl);
}
narrow.addEventListener('change',placeDrawing);
function updateDrawing(i) {
  drawn = i;
  placeDrawing();
  pavilionMotion.describe();
  roomMotion.choose(i,chosenTrade!==-1);
  sketches.forEach((s,j) => s.classList.toggle('current',i===j));
}
function selectTrade(i) {
  chosenTrade = i;
  trades.forEach((t,j) => {
    const active = j===i;
    t.classList.toggle('active',active);
    $('button',t).setAttribute('aria-expanded',String(active));
    $('.answer',t).setAttribute('aria-hidden',String(!active));
  });
  updateDrawing(i===-1 ? drawn : i);
}
trades.forEach((trade,i) => {
  const button = $('button',trade);
  button.addEventListener('click',()=>{
    selectTrade(i===chosenTrade ? -1 : i);
    if(chosenTrade<0)return;
    // Measure the destination without the height of the answer that is closing.
    const top=$('.trade-list').getBoundingClientRect().top;
    const inset=$('header').offsetHeight+8;
    let delta=0;
    if(narrow.matches){
      const offset=trades.slice(0,i).reduce((sum,t)=>sum+$('h3',t).getBoundingClientRect().height+1,0);
      const heading=top+offset;
      const end=heading+button.offsetHeight+$('.answer>div',trade).scrollHeight;
      if(heading<inset || end>innerHeight-12)delta=heading-inset;
    }else if(top<inset || top+sceneControl.offsetHeight>innerHeight){
      delta=top-inset;
    }
    if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:motionPreference.matches?'instant':'smooth'});
  });
  button.addEventListener('keydown',e=>{
    const jump={ArrowDown:(i+1)%trades.length,ArrowUp:(i+trades.length-1)%trades.length,Home:0,End:trades.length-1}[e.key];
    if(jump===undefined)return;
    e.preventDefault();
    $('button',trades[jump]).focus();
  });
});
const requestedView=new URL(location.href).searchParams.get('sluzba');
const serviceIds=['retail','stavby','demolice'];
selectTrade(Math.max(0,serviceIds.indexOf(requestedView==='interiery'?'stavby':requestedView)));

// Keep the first line and the space for the second line fixed during rotation.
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
function fitWord(){
  sizeLine(rotatingWord,[rotatingWord.textContent],$('.word-line').clientWidth*.985);
}
function fitHeadings(){
  const hero=$('.hero h1'), w=hero.clientWidth;
  sizeLine(hero,[locale.title,words[0]],w*(narrow.matches ? .988 : .944));
  fitWord();
  const coverage=$('.stats .coverage');
  sizeLine($('strong',coverage),[locale.stats[3][0]],coverage.clientWidth*.98);
  const title=$('.trade-title');
  sizeLine(title,[locale.serviceTitle+'.'],$('.trade-list').clientWidth*.99);
  const about=$('.about h2');
  sizeLine(about,[locale.about[0],locale.about[1]+'.'],about.clientWidth);
  const heading=$('#client-heading');
  sizeLine(heading,[heading.textContent],heading.clientWidth);
  const portfolio=$('.projects-head h2');
  sizeLine(portfolio,[locale.work[0]+'.'],portfolio.clientWidth);
  if(narrow.matches)sizeLine($('.hero-claim'),[locale.claim.join('')],hero.clientWidth*.99);
  else $('.hero-claim').style.fontSize='';
  updatePhoto();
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
  $('meta[name=description]').content='RASCON Construction – '+t.description;
  setText('.skip',t.ui[0]);
  aria('.logo','RASCON Construction — '+t.ui[1]);
  aria('#nav',t.ui[2]);
  translateControls(code,t);
  menu(false);
  links.forEach((a,i)=>a.firstChild.nodeValue=t.nav[i]);
  $('.contact-link').firstChild.nodeValue=t.nav[4]+' ';
  $('#client-heading').replaceChildren(clientTitles[code][1],tag('span','.'));
  clientLinks.forEach(btn=>btn.setAttribute('aria-label',t.ui[10]+' '+$('img',btn).alt));
  $$('.section .label').forEach((el,i)=>el.replaceChildren(el.querySelector('span'),' '+t.nav[i]));
  setText('.hero-intro',t.intro);
  setText('.hero h1>span:first-child b',t.title);
  words=t.words;
  if(save){
    wordIndex=0;
    resetRotation();
  }
  rotatingWord.textContent=words[wordIndex];
  aria('h1',t.title+' '+t.words.join(' '));
  const pencil=$('.hero-claim .pencil');
  pencil.replaceChildren(t.claim[1],$('svg',pencil));
  $('.hero-claim').replaceChildren(t.claim[0],pencil,t.claim[2]);
  $('.hero-foot .link').firstChild.nodeValue=t.work[0]+' ';
  $('.story h2').replaceChildren(t.about[0],tag('br'),t.about[1],tag('span','.'));
  setText('.story p',t.about[2]);
  setText('.story p+p',t.about[3]);
  $$('.stats li').forEach((item,i)=>{
    const [value,label]=t.stats[i];
    $('strong',item).textContent=value;
    $('span',item).textContent=label;
  });
  $$('.entrance').forEach((el,i)=>el.setAttribute('aria-label',t.entrances[i]));
  setText('.scope p',t.scope);
  setText('.scope p+p',t.team);
  aria('.trades',t.nav[1]);
  $('.trade-title').replaceChildren(t.serviceTitle,tag('span','.'));
  trades.forEach((item,i)=>{
    $('button span',item).textContent=t.services[i];
    const paragraphs=t.answers[i].map(line=>{
      if(typeof line==='string')return tag('p',line);
      const p=tag('p',line.text+' ');
      // In each locale the last two words name the final flower.
      const phrase=line.emphasis.split(' ');
      const flower=tag('span',phrase.splice(-2).join(' '));
      flower.className='pencil';
      flower.append($('svg',pencil).cloneNode(true));
      const emphasis=tag('strong',phrase.join(' ')+' ');
      emphasis.append(flower);
      p.append(emphasis);
      return p;
    });
    $('.answer-copy',item).replaceChildren(...paragraphs);
  });
  updateDrawing(drawn);
  $('.projects-head h2').replaceChildren(t.work[0],tag('span','.'));
  views.forEach((button,i)=>button.lastChild.nodeValue=t.work[i+1]);
  const [requestTitle,requestNote,requestLabel,subject]=t.referenceRequest;
  setText('.reference-request h3',requestTitle);
  setText('.reference-request p',requestNote);
  setText('.reference-request a span',requestLabel);
  const requestLink=$('.reference-request a');
  requestLink.href=requestLink.href.split('?')[0]+'?subject='+encodeURIComponent(subject);
  projects.forEach((p)=>{
    const i=Number(p.dataset.project);
    p.setAttribute('aria-label',t.ui[10]+' '+titleFor(p));
    p.dataset.desc=t.projects[i][1];
    $('figcaption span',p.closest('figure')).textContent=t.projects[i][0].replaceAll(' · ', '\u00a0· ');
    const caption = $('figcaption',p.closest('figure'));
    const note = $('.case-note', caption);
    if(note) note.textContent = p.dataset.desc;
    const alts = albumText[code][p.dataset.album];
    $$('img',p).forEach((img,j)=>img.alt = alts ? alts[j] : photoAlts[code][i]);
  });
  slides.forEach(s => $('img',s).alt=photoAlts[code][s.dataset.id]);
  moveSlide(0);
  aria('.expand',t.ui[5]);aria('.prev',t.ui[6]);aria('.next',t.ui[7]);
  aria('.showcase',t.ui[8]);showcase.setAttribute('aria-roledescription',t.ui[16]);
  aria('.view-switch',t.ui[9]);aria('#detail',t.ui[11]);aria('.close',t.ui[12]);
  const contact=t.contact;
  const enquiry=$('.brief h2 a');
  enquiry.replaceChildren(contact.title.slice(0,-1),tag('span','.'));
  const meeting=$('.meeting');
  meeting.firstChild.nodeValue=contact.meeting+' ';
  setText('.brief p',contact.start);
  setText('.brief p+p',contact.project);
  setText('.enquiries h3',contact.enquiries);
  setText('.position',contact.position);
  const office=$('.contact-grid address');
  office.replaceChildren('RASCON Construction s.r.o.',tag('br'),'Hlučkova 813/12',tag('br'),'199 00 Praha 9 – Letňany',tag('br'),contact.companyId+' 14280299',tag('br'),contact.vatId+' CZ14280299');
  $('.foot-top').firstChild.nodeValue=contact.back+' ';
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
