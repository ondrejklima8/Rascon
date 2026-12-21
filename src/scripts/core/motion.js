// Nastavení pohybu: ?motion=off v adrese nebo systémové „omezit pohyb“ animace vypne,
// na mobilu s omezeným pohybem se části jen jemně objeví (režim gentle).
// Všechny animace čtou tento jeden objekt.
export const motionPreference=(()=>{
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
   if(disabled||system.matches)root.classList.remove('intro','hero-build');
   if(previous && previous!==next)state.dispatchEvent(new Event('change'));
 }
 sync();
 for(const query of [system,mobile]){
   if(query.addEventListener)query.addEventListener('change',sync);
   else query.addListener(sync);
 }
 return state;
})();
