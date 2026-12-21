// Přehrávač architektonických výkresů ze SVG dílů (budova v úvodu, Retail, Demolice).
// Každý díl má data-fit="začátek délka posunX posunY" (v sekundách a jednotkách výkresu),
// světla data-light="čas rozsvícení". Stejné souřadnice slouží ke složení i rozebrání.
import { motionPreference } from '../core/motion.js';
import { $$ } from '../core/dom.js';

// Délka přehrávání jednotlivých výkresů v sekundách (kind: -1 budova v úvodu, 0 Retail, 2 Demolice).
export const SCENE_LENGTH = { building: 5.8, retail: 7.12, demolition: 9.78 };
// Demolice přehrává sestavu Retailu pozpátku: od plně vybavené prodejny (7.12 s) do Shell & Core.
export const DEMOLITION_START = 8.17;

export function assembly(svg,kind) {
  const members=$$('[data-fit]',svg).map(el=>{
    const [at,duration,x,y]=el.dataset.fit.split(' ').map(Number);
    return {el,at,duration,x,y,previous:-1};
  });
  const bulbs=$$('[data-light]',svg).map(el=>({el,at:+el.dataset.light,previous:-1}));
  const clamp=x=>Math.max(0,Math.min(x,1));
  const eased=x=>x*x*(3-2*x);
  let previousPosition=-1;
  // progress(piece) vrací 0 (díl chybí) až 1 (díl osazen); výchozí je časová osa stavby.
  function stage(position,progress) {
    if(!progress&&position===previousPosition)return;
    previousPosition=progress?-1:position;
    for(const piece of members){
      const {el,at,duration,x,y}=piece;
      const u=progress?clamp(progress(piece)):clamp((position-at)/duration);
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
  const length=kind===2 ? SCENE_LENGTH.demolition : kind===0 ? SCENE_LENGTH.retail : SCENE_LENGTH.building;
  function paint(time){
    const t=Math.max(0,Math.min(time,length));
    stage(kind===2?Math.min(SCENE_LENGTH.retail,DEMOLITION_START-t):t);
    return time>=length;
  }
  function still(){paint(length)}
  // Vlastní pořadí dílů (rozebrání budovy v mobilním úvodu). Žárovky zůstávají podle polohy.
  function pose(progress,position=length){stage(position,progress)}
  return {paint,still,pose,members};
}
