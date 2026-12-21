// Animace Retail a Demolice na podstránkách služeb (postup.js od kreativního týmu, Sluzby-pro-Claude.zip).
// Vrstvy SVG nesou data-fit="start trvání x y", svítidla data-light, rozvody data-trace/data-run,
// podklady data-docs. paint(t, fáze, průběh) nakreslí stav pro polohu t. Neměnit bez kreativního týmu.
const $=(s,r)=>r.querySelector(s), $$=(s,r)=>[...r.querySelectorAll(s)]
export function shopSequence(svg,retail){
 const layers=$$('[data-fit]',svg).map(el=>{
   const [start,duration,x,y]=el.dataset.fit.split(' ').map(Number)
   return {el,start,duration,x,y,last:null}
 })
 const lamps=$$('[data-light]',svg)
 const lines=$$('[data-trace]',svg).map(el=>{
   const [start,stop]=el.dataset.trace.split(' ').map(Number)
   return {el,start,stop,paths:$$('[data-run]',el)}
 })
 const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
 const set=(el,key,v)=>el.setAttribute(key,v)
 const docs=$('[data-docs]',svg)
 function paint(t,k=0,progress=1) {
   for(const p of layers){
     let u=smooth((t-p.start)/p.duration)
     if(u===p.last)continue
     p.last=u
     set(p.el,'opacity',Math.min(1,u*2.35))
     if(!u||u===1)p.el.removeAttribute('transform')
     else set(p.el,'transform','translate('+p.x*(1-u)+' '+p.y*(1-u)+')')
   }
   for(const el of lamps)set(el,'opacity',smooth((t-Number(el.dataset.light))/.42))
   if(!retail)return
   for(const {el,start,stop,paths} of lines){
     const u=smooth((t-start)/(stop-start))
     const persistent=['vzduch','zlaby'].includes(el.dataset.line)
     const buried=el.dataset.line==='pokladna'
     const progressOut=persistent?0:buried?smooth((t-4.31)/.36):smooth((t-4.12)/.58)
     const construction=k>=3
     const visible=construction?u*(1-progressOut):0
     set(el,'opacity',visible)
     if(!visible)continue
     set(el,'stroke',u<1?el.dataset.tint:'currentColor')
     el.style.color=u<1?el.dataset.tint:''
     for(const p of paths){
       set(p,'stroke-dasharray','1')
       set(p,'stroke-dashoffset',1-u)
     }
   }
   const atStart=k===0,atEnd=k===5
   const show=atStart||atEnd?smooth((progress-(atStart?.2:.31))/.38):0
   set(docs,'opacity',show)
   set($('[data-paper]',docs),'transform','translate('+((show-1)*11)+' 0) rotate('+((show-1)*12)+' 20 40)')
   set($('[data-checklist]',docs),'transform','translate(0 '+((1-show)*12)+')')
   for(const el of $$('[data-check]',docs)){
     const check=atEnd?smooth((progress-.63-el.dataset.check*.116)/.127):0
     set(el,'stroke-dasharray','1')
     set(el,'stroke-dashoffset',1-check)
     set(el,'opacity',Math.min(1,check*8))
   }
 }
 return {paint}
}
