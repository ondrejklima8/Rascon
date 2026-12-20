'use strict';

// The service player owns visibility, replay and the animation clock.
function officeDrawing(canvas, motion) {
  const end = 19.9;
  const services = canvas.closest('.trades');
  let lastOffset = 1;
  const c = canvas.getContext('2d');
  const sections = {
    cs: ['Vzduchotechnika', 'Podhled'],
    en: ['Ventilation', 'Suspended ceiling'],
    de: ['Lüftung', 'Unterdecke'],
    hu: ['Szellőzés', 'Álmennyezet'],
    pl: ['Wentylacja', 'Sufit podwieszany'],
    sv: ['Ventilation', 'Undertak']
  };
  let position = -1;
  let pen = 1;

  function redraw() {
    const labels = sections[document.documentElement.lang] || sections.cs;
    drawOfficeFrame(c, position, pen, motion.gentle, labels);
  }
  function resize() {
    const width = Math.min(canvas.clientWidth, canvas.clientHeight * 1200 / 820);
    if (!width) return;
    // Keep fine lines legible at phone sizes and bound the backing store on large screens.
    const pixels = Math.min(1800, Math.round(width * Math.max(2, window.devicePixelRatio || 1)));
    pen = Math.min(1.95, Math.max(1, Math.sqrt(900 / width)));
    canvas.width = pixels;
    canvas.height = Math.round(pixels * 820 / 1200);
    if (position >= 0) redraw();
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else {
    resize();
    window.addEventListener('resize', resize);
  }
  function paint(time) {
    const t = Math.min(end, time);
    // Avoid painting every refresh on high frame rate screens. Always draw the last frame.
    if (position === t || (t > position && t < end && t - position < 1 / 32)) return t === end;
    position = t;
    redraw();
    // Keep the pencil stroke in sync even when the canvas is paused or replayed.
    const offset = Math.min(1, Math.max(0, (end - t) / .55));
    if (offset !== lastOffset) {
      services.style.setProperty('--flower-offset', offset);
      lastOffset = offset;
    }
    return t === end;
  }
  return {paint, still: () => paint(end)};
}

// Isometric office refurbishment. Time is in seconds.
function drawOfficeFrame(c, t, pen, gentle, labels) {
 const canvas=c.canvas;
 const ink='#fbfaf5',shade='#5185a6',top='#8eb4c9',side='#699cb9',pale='#b4cfdc',hair='#dcebf1',shadow='#346789';
 const pi=Math.PI,sin=Math.sin,cos=Math.cos,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),at=(a,d)=>ease((t-a)/d);
 const lit=1-at(1.34,.4)+at(16.59,.78),blind=at(15.53,1.12);
 c.setTransform(canvas.width/1200,0,0,canvas.height/820,0,0);
 c.clearRect(0,0,1200,820);
 c.lineJoin='round';c.lineCap='round';
 // Project the 16 × 10 floor plate and vertical elevations in the same view.
 let P=([x,y,z=0])=>[78+42*x+37*y,500-18*x+22*y-44*z];
 function path(pts,close=false){c.beginPath();for(let i=0;i<pts.length;i++){const [x,y]=P(pts[i]);if(i)c.lineTo(x,y);else c.moveTo(x,y)}if(close)c.closePath()}
 function paint(fill,w=1.6,color=ink){if(fill){c.fillStyle=fill;c.fill()}if(w){c.lineWidth=w*pen;c.strokeStyle=color;c.stroke()}}
 function poly(pts,fill,w=1.6,color=ink){path(pts,true);paint(fill,w,color)}
 function line(pts,w=1.35,color=ink){path(pts);paint(null,w,color)}
 function layer(op,draw,dy=0){if(op<=0)return;c.save();c.globalAlpha*=op;c.translate(0,dy);draw();c.restore()}
 function appear(k,draw,dy=-42){layer(gentle?k:cl(k*2),draw,gentle?0:dy*(1-k)**2)}
 const flat=(x,y,z,a,b)=>[[x,y,z],[x+a,y,z],[x+a,y+b,z],[x,y+b,z]];
 const wall=(x,y,z,a,b,h)=>[[x,y,z],[x+a,y+b,z],[x+a,y+b,z+h],[x,y,z+h]];
 function box(x,y,z,a,b,h,f=side,s=shade,u=top,w=1.45){
   poly(wall(x,y+b,z,a,0,h),f,w);
   poly(wall(x,y,z,0,b,h),s,w);
   poly(flat(x,y,z+h,a,b),u,w);
 }
 function disc(x,y,z,r,fill,w=1.3,rx=1){
  const pts=Array.from({length:32},(_,i)=>[x+r*rx*cos(i*pi/16),y+r*sin(i*pi/16),z]);poly(pts,fill,w);
 }
 function glow(x,y,z,rx,ry,color){
  let [px,py]=P([x,y,z]);c.save();c.translate(px,py);c.scale(rx,ry);
  let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,215,95,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function dim(){
  layer(.57,()=>{
   for(let [x,y] of [[0,0],[16,0],[16,10],[0,10]]){
    const h=(x===0&&y===10)?.32:4.48;
    line([[x,y,-.92],[x,y,h]],1);
    for(let z of h<1?[0]:[0,4]){line([[x-.56,y,z],[x+.56,y,z]],1);line([[x,y-.55,z],[x,y+.55,z]],1)}
   }
   for(let z of [-.35,-.65]){
    line([[-.65,0,z],[-.65,10.6,z],[16,10.6,z]],.95);
    for(let [x,y] of [[-.65,0],[-.65,10.6],[16,10.6]]){
     line([[x-.09,y,z+.13],[x+.09,y,z-.13]],2);
    }
   }
   for(let x=0;x<=16;x++)line([[x,10.6,-.65],[x,10.6,x%4?-.58:-.49]],.85);
   for(let y=0;y<10;y++)line([[-.65,y,-.65],[-.65,y,y%2?-.58:-.49]],.85);
  });
 }
 // Existing slab and the two window elevations.
 dim();box(-.12,-.12,-.29,16.24,10.24,.29,side,shade,'#759fb7',2);
 function windowBay(x,y,dx,dy,i){
  let A=(k,z)=>[x+dx*k,y+dy*k,z];
  const quad=(l,b,r,h)=>[A(l,b),A(r,b),A(r,h),A(l,h)];
  poly(quad(0,.29,1,3.83),dx?'#5c8fae':'#507f9e',1.45);
  line([A(0,3.18),A(1,3.18)],1.2);
  if(i%2===0)for(let k of [.28,.38])line([A(k,1.05),A(k+.28,1.97)],1.25,hair);
  const a=cl(blind*1.24-i*.03);
  if(a>0){
    c.save();path(quad(0,3.24-2.85*a,1,3.74),true);c.clip();
    poly(quad(0,.3,1,3.75),dx?'#98bcce':'#81a9c1',0);
    for(let z=3.68;z>.3;z-=.184)line([A(0,z),A(1,z)],1.23,'#e4f0f3');
    for(let j of [.16,.84])line([A(j,3.7),A(j,.32)],.7,hair);c.restore();
    line([A(0,3.24-2.85*a),A(1,3.24-2.85*a)],2.5);
  }
  line([A(0,.29),A(0,3.83)],2);
 }
 box(0,-.16,0,16,.16,4,'#6496b3',shade,top,2);
 box(16,0,0,.16,10,4,side,shade,top,2);
 for(let i=0;i<8;i++)windowBay(.15+i*1.965,.01,1.965,0,i);
 for(let i=0;i<3;i++)windowBay(15.99,.1+i*1.8,0,1.8,i);
 // The reception wall is installed with the new fittings.
 if(t<12.16)for(let i=0;i<2;i++)windowBay(15.99,5.5+i*2.15,0,2.15,i+3);
 for(let i=0;i<9;i++)line([[.15+i*1.965,0,.25],[.15+i*1.965,0,3.89]],1.9);
 function logo(){
   box(15.8,5.42,0,.18,4.52,3.98,side,shade,top);
   for(let y=5.56;y<9.91;y+=.18)line([[15.78,y,.08],[15.78,y,3.95]],1.2,'#b1d1e0');
 }
 // Floor finishes. Individual elements lift or settle along a diagonal front.
 function tile(x,y,a,b,shade,old=false,stroke=1){
  const f=cl(((x+a*.5)/16+1-(y+b*.5)/10)*.5);
  const k=old ? 1-at(3.08+f*1.27,.39):at(5.15+(1-f)*1.84,.39);
  if(k<=0)return;
  layer(cl(k*1.6),()=>{
    const z=gentle ? .065 : .065+.53*(1-k);
    poly(flat(x,y,z,a,b),shade,stroke,old?'#dcebf4':'#e9f4f6');
    if(k<1)poly(wall(x,y+b,z-.06,a,0,.06),'#6390ac',.8);
  });
 }
 for(let i=1;i<4;i++)line([[i*4,0,.008],[i*4,10,.008]],.8,'#92b7cc');
 line([[0,5,.008],[16,5,.008]],.8,'#92b7cc');
 if(t<4.8){
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)tile(2*i,2*j,2,2,(i+j)%2?'#6290ad':'#6998b4',true,1.46);
 }else{
  for(let i=0;i<16;i++)for(let j=0;j<10;j++){
    const lobby=i>=6&&j>=5;
    tile(i,j,1,1,lobby?'#a1c3d1':(i+j)%2?'#678fac':'#7ba7c0',false,lobby?1.14:.82);
  }
 }
 line([[0,0,.065],[0,10,.065],[16,10,.065]],2);
 function chair(x,y,dir=1){
  const z=.11;
  for(let i=0;i<5;i++){
    let a=pi*.4*i;let X=x+cos(a)*.38,Y=y+sin(a)*.38;
    line([[x,y,.29],[X,Y,.18],[X,Y,z]],1.48);
  }
  line([[x,y,.18],[x,y,.61]],2.5);
  box(x-.36,y-.32,.58,.72,.64,.105,shade,shadow,side,1.3);
  const a=y+.33*dir;
  poly([[x-.31,a,.72],[x+.31,a,.72],[x+.37,a+dir*.1,1.48],[x-.37,a+dir*.1,1.48]],'#477b99',1.64);
  line([[x-.27,a+dir*.05,1.31],[x+.27,a+dir*.05,1.31]],.84,hair);
  for(let u of [-.35,.35])line([[x+u,y+.19*dir,.67],[x+u,y+.19*dir,.94],[x+u,y-.18*dir,.94]],1.52);
 }
 function screen(x,y,z){
  box(x-.23,y-.13,z,.46,.29,.04,shade,side,top,.89);
  line([[x,y,z],[x,y,z+.48]],3);
  box(x-.55,y-.06,z+.22,1.1,.09,.66,shadow,shade,top,1.55);
  poly(wall(x-.496,y+.04,z+.29,.99,0,.53),'#447795',.85);
  line([[x-.39,y+.05,z+.68],[x+.02,y+.05,z+.68]],1);
  line([[x-.39,y+.05,z+.59],[x-.14,y+.05,z+.59]],.77);
  poly(flat(x-.37,y+.31,z+.026,.74,.21),shade,1);
 }
 function desk(x,y,w=2.84,computer=true){
  const l=x-w/2;
  for(let u of [l+.13,l+w-.13]){
   line([[u,y-.5,1.05],[u,y-.5,.09],[u,y+.5,.09],[u,y+.5,1.05]],2);
  }
  box(l,y-.61,1.03,w,1.22,.105,side,shade,'#abc8d6',1.85);
  if(computer)screen(x,y-.22,1.15);
  else {poly(flat(x-.58,y-.15,1.16,.52,.52),side,1.04);line([[x+.14,y-.2,1.16],[x+.68,y-.2,1.16]],2)}
 }
 function workstation(x,y){desk(x,y);chair(x,y+1.04)}
 function meeting(x,y){
  for(let dx of [-.78,.78])chair(x+dx,y-1.08,-1);
  desk(x,y,3.12,false);
  for(let dx of [.78,-.78])chair(x+dx,y+1.08);
 }
 function plant(x,y,r=1,growth=1){
  const a=.31*r;
  poly([[x-a,y+a,.65*r],[x+a,y+a,.65*r],[x+a*.73,y+a*.73,.09],[x-a*.73,y+a*.73,.09]],side,1.24);
  poly([[x-a,y+a,.65*r],[x-a,y-a,.65*r],[x-a*.73,y-a*.73,.09],[x-a*.73,y+a*.73,.09]],shade,1.24);
  poly(flat(x-a,y-a,.65*r,2*a,2*a),shadow,1.34);
  for(let i=0;i<9;i++){
   const open=cl(growth*1.2-i*.025);
   if(!open)continue;
   const k=i*2.39,X=r*.58*cos(k),Y=r*.59*sin(k),Z=r*(1.46+.47*cos(i*4.4));
   const q=(a,b,z)=>P([x+(X*a+Y*b)*open,y+(Y*a-X*b)*open,.65*r+(z-.65*r)*open]);
   c.beginPath();c.moveTo(...q(0,0,.65*r));c.quadraticCurveTo(...q(.38,.28,Z+.03),...q(1,0,Z));c.quadraticCurveTo(...q(.38,-.24,Z-.38*r),...q(0,0,.65*r));paint(i%2?shade:side,1.12);
  }
 }
 // Keep each pot in its own depth layer, including the ones behind glass.
 function greenery(i,x,y,r){
   const start=17.62+i*.15;
   appear(at(start,.22),()=>plant(x,y,r,gentle?1:at(start+.12,.5)),-8);
 }
 function storage(x,y,w){
   box(x,y,.09,w,.75,1.26,side,shade,top,1.5);
   for(let i=1;i<4;i++)line([[x+i*w/4,y+.75,.12],[x+i*w/4,y+.75,1.33]],1.18);
   for(let i=0;i<4;i++)line([[x+(i+.5)*w/4-.1,y+.75,1.1],[x+(i+.5)*w/4+.1,y+.75,1.1]],1.48);
 }
 function reception(){
   chair(12.66,6.91,-1);
   desk(12.52,7.88,3.98,false);
   screen(12.45,7.55,1.15);
   box(10.21,8.35,.1,4.52,.42,1.32,'#5b87a4',shade,top,1.6);
   box(10.19,6.62,.1,.4,2.16,1.32,side,shade,pale,1.5);
   box(10.09,6.58,1.42,.61,2.2,.12,side,shade,top);
   box(10.09,8.24,1.42,4.75,.6,.12,side,shade,pale);
   line([[10.27,8.78,.37],[14.65,8.78,.37]],2);
   poly(wall(11.13,8.8,.47,2.7,0,.68),'#447594',1.25);
   c.save();c.transform(.42,-.18,0,.44,...P([12.48,8.81,.65]));c.fillStyle=ink;c.font='bold 46px Arial';c.textAlign='center';c.fillText('RASCON',0,0);c.restore();
 }
 // The two offices on the left have independent doors onto the lobby.
 function partition(x,y,a,b,doorIndex=-1){
  const d=a||b,h=3.26;
  const q=(s,z)=>[x+a*s/d,y+b*s/d,z];
  const quad=(l,z,r,u)=>[q(l,z),q(r,z),q(r,u),q(l,u)];
  poly(quad(0,.086,d,h),'rgba(143,196,219,.26)',2.35);
  const count=4,s=d/count;
  for(let i=1;i<count;i++)line([q(s*i,.095),q(s*i,h)],1.5);
  for(let i=0;i<count;i++){
    let l=i*s;
    if(i===doorIndex){
     poly(quad(l+.075,.12,l+s-.07,2.87),'rgba(52,103,137,.32)',2.45);
     const grip=b&&i===0?l+s-.25:l+.26;
     line([q(grip,1.05),q(grip,1.7)],3.3);
    }else{
     for(let j of [.22,.34])line([q(l+j,2.12),q(l+j+.29,2.73)],1.15,hair);
    }
  }
  line([q(0,h-.09),q(d,h-.09)],.9);line([q(0,.16),q(d,.16)],.93);
 }
 function lamp(x,y,z=2.94,w=2.38){
  for(let u of [x-w*.37,x+w*.37])line([[u,y,3.26],[u,y,z+.1]],1.06);
  layer(lit,()=>{
    const a=P([x,y,z]),b=P([x,y,1.09]);
    let g=c.createLinearGradient(...a,...b);
    g.addColorStop(0,'rgba(255,221,83,.57)');g.addColorStop(.85,'rgba(255,219,83,.10)');g.addColorStop(1,'rgba(255,220,86,.04)');
    poly([[x-w*.42,y,z],[x+w*.42,y,z],[x+w*.69,y,1.18],[x-w*.69,y,1.18]],g,0);
    glow(x,y,1.18,68,22,'rgba(255,225,92,.61)');
  });
  box(x-w/2,y-.13,z,w,.26,.12,side,shade,top,1.42);
  layer(lit,()=>{
    c.save();c.shadowBlur=14*canvas.width/1200;c.shadowColor='#ffd32c';
    for(let i=0;i<2;i++)line([[x-w*.47,y+.12,z-.04],[x+w*.47,y+.12,z-.04]],5.8,'#ffde59');
    line([[x-w*.47,y+.12,z-.04],[x+w*.47,y+.12,z-.04]],2.8,'#fffbd3');c.restore();
  });
 }
 // Coffee point and waiting area behind reception.
 function lounge(){
  const y=.33;
  const x=11.77,w=3.12;
  const rise=(start,draw)=>appear(at(start,.52),draw,-35);
  function cup(x,y,z,r){
   const h=r*1.35;
   const [u,v]=P([x,y,z+h*.5]);
   c.beginPath();c.ellipse(u+r*49,v-r*9,r*23,r*19,-.4,0,2*pi);paint(null,1.7);
   disc(x,y,z,r*1.24,top,.97);
   c.beginPath();c.moveTo(u-55*r,v-h*22);c.bezierCurveTo(u-r*55,v+h*37,u+r*55,v+h*37,u+55*r,v-h*22);
   paint('#bbd2df',1.45);
   disc(x,y,z+h,r,'#705341',1.55);
  }
  function coffeeBar(){
   let a=0,b=0;
   box(a+.07,b,.09,1.56,.8,.99,'#4e7995','#406b85',top,1.6);
   box(a,b-.02,1.08,1.72,.91,.11,'#6895b1',shade,'#bad0da',1.55);
   line([[a+.84,b+.807,.13],[a+.84,b+.807,1.07]],1.2);
   for(let dx of [.60,.99])line([[a+dx,b+.81,.94],[a+dx+.14,b+.81,.94]],1.8);
   box(a+.12,b+.08,1.2,.96,.58,.82,'#365c73','#4c7a96','#7ca3bc',1.45);
   box(a+.12,b+.08,1.81,.96,.72,.26,shade,'#486f8a','#a7c3d3',1.27);
   box(a+.15,b+.65,1.2,.91,.22,.07,shade,shade,top,1.07);
   for(let d of [.30,.47,.86]){let [u,v]=P([a+d,b+.822,1.932]);c.beginPath();c.arc(u,v,1.78,0,pi*2);paint('#ffe38e',0)}
   line([[a+.65,b+.72,1.8],[a+.65,b+.72,1.62]],3.35);
   box(a+.24,b+.2,2.08,.61,.32,.14,shade,shadow,side,1);
   cup(a+.64,b+.73,1.29,.116);
   cup(a+1.41,b+.46,1.2,.145);
  }
  function couch(){
   for(let a of [x+.2,x+w-.2])for(let b of [y+.12,y+1.09])line([[a,b,.085],[a,b,.32]],3,'#405f77');
   box(x,y,.23,w,1.16,.27,'#355e7a','#446b84',side,1.6);
   box(x,y,.5,w,.23,.90,'#487490',shadow,top,1.6);
   box(x+w-.25,y+.05,.51,.26,1.14,.42,shade,shadow,top,1.4);
   const cushion='#71a1b9';
   for(let i=1;i>=0;i--){
    const a=x+.25+i*1.31;
    box(a,y+.36,.49,1.30,.84,.21,cushion,shade,'#9cc0cf',1.6);
    const panel=(p)=>[[p,y+.5,.7],[p,y+.34,1.43],[p,y+.115,1.43],[p,y+.2,.7]];
    const l=panel(a),r=panel(a+1.29);
    poly([l[0],r[0],r[1],l[1]],'#598cac',1.6);
    poly([l[1],l[2],r[2],r[1]],top,1.3);poly(l,shade,1.2);
    line([[a+.1,y+.36,1.34],[a+1.19,y+.36,1.34]],.77,hair);
   }
   box(x,y+.05,.5,.26,1.15,.42,shade,shadow,top,1.6);
   poly([[x+.35,y+.68,.72],[x+.95,y+.6,.75],[x+.84,y+.42,1.24],[x+.27,y+.46,1.28]],'#b1ccdb',1.42);
  }
  function table(){
   const a=13.81,b=2.44;
   disc(a,b,.12,.31,'#598199',1.4);line([[a,b,.12],[a,b,.56]],4);
   disc(a,b,.55,.615,'#6892ad',1.2);disc(a,b,.63,.625,'#abc8d9',1.48);
   cup(a-.14,b+.09,.66,.129);cup(a+.22,b-.12,.66,.121);
  }
  rise(13.69,()=>{poly(flat(x-.21,y-.07,.075,3.64,3.44),'#527f9a',1.3);poly(flat(x-.10,y+.04,.077,3.42,3.22),'#5a89a4',.96,hair)});
  rise(13.86,couch);
  rise(14.03,table);
  rise(14.27,()=>{const project=P;P=([x,y,z])=>project([15.86-y,4.7-x,z]);coffeeBar();P=project;});
  greenery(3,15.28,.9,.83);
  layer(at(14.85,.54),()=>{
   for(let i=0;i<2;i++){
    const [u,py]=P([15.4,3.29,1.49]);const dy=4*sin(4*t+i*.7),ux=u+i*5;
    c.beginPath();c.moveTo(ux,py);c.bezierCurveTo(ux-8,py-10,ux+9,py-14,ux+1,py-25+dy);paint(null,1.55,'#f8f6df');
   }
  });
 }
 // Existing furnished open-plan office.
 if(t<3.12){
   const old=(i,draw)=>appear(1-at(1.53+i*.085,.62),draw,-56);
   old(7,()=>storage(10.5,.4,4.64));old(6,()=>plant(15.05,2.1,1.15));
   old(5,()=>workstation(11.9,3.47));old(5,()=>workstation(8.95,3.47));
   old(4,()=>plant(7.05,1.08,1.2));
   old(3,()=>workstation(5,2.65));old(3,()=>workstation(2,2.65));
   old(2,()=>meeting(10.92,7.56));old(2,()=>storage(.5,5.75,4.32));
   old(1,()=>plant(1.02,8.76,1.14));old(1,()=>plant(14.86,8.98,1.3));
   old(0,()=>{lamp(3.55,2.65,3,4);lamp(10.45,3.4,3,4);lamp(10.92,7.56,3,3)});
 }
 if(t>=7.32){
   const build=(i,draw)=>appear(at(7.32+.226*i,.65),draw,-62);
   const fit=(i,draw)=>appear(at(11.52+i*.185,.64),draw,-46);
   fit(0,logo);
   lounge();
   // Floor-plan swing arcs disappear when the furniture arrives.
   layer(at(8.35,.43)*(1-at(11.45,.54)),()=>{
     c.save();c.setLineDash([4,3]);
     for(const sign of [-1,1]){
       const hinge=5+sign*.08;
       line(Array.from({length:29},(_,i)=>[6-1.10*sin(i*pi/56),hinge+sign*1.10*cos(i*pi/56),.10]),1.8);
     }
     line(Array.from({length:29},(_,i)=>[9.66-1.10*cos(i*pi/56),5-1.10*sin(i*pi/56),.10]),1.8);
     c.restore();
     line([[9.66,5,.1],[9.66,3.90,.1]],2);
     for(const sign of [-1,1])line([[6,5+sign*.08,.1],[4.9,5+sign*.08,.1]],2);
   });
   fit(1,()=>workstation(8.42,2.38));
   greenery(2,10.36,2.25,.84);
   build(0,()=>partition(10.98,0,0,5));
   build(1,()=>partition(6,5,4.98,0,2));
   fit(2,()=>lamp(8.42,2.38));
   build(2,()=>partition(6,0,0,5,3));
   fit(2,()=>storage(.54,.24,3.8));
   fit(3,()=>workstation(2.92,2.52));
   greenery(0,.79,1.97,.80);
   build(3,()=>partition(.08,5,5.92,0));
   fit(4,()=>lamp(2.92,2.52));
   build(4,()=>partition(6,5,0,4.98,0));
   fit(4,()=>storage(.5,5.21,3.46));
   greenery(1,.79,6.86,.8);
   fit(5,()=>workstation(2.95,7.53));
   fit(6,()=>lamp(2.95,7.53));
   greenery(4,15.24,9.34,1.07);
   fit(6,reception);
   greenery(5,8.66,8.76,.97);
   fit(8,()=>lamp(12.37,8.08,2.85,2.87));
   // Last fitting, a small vase at the guest end of the counter.
   appear(at(19.08,.24),()=>{
    const x=11.11,y=8.51,z=1.55;
    box(x-.113,y-.11,z,.226,.22,.28,side,shade,top,1);
    for(let i=-1;i<=1;i++){
      const bloom=at(19.19+(i===0 ? .12 : 0),.34);
      if(!bloom)continue;
      const end=[x+i*.185*bloom,y,z+.28+(.56-Math.abs(i)*.16)*bloom];
      line([[x,y,z+.28],end],1.3);
      c.beginPath();c.arc(...P(end),4.45*bloom,0,2*pi);paint('#ffdf84',1.15)
    }
   },-8);
 }
 // Vertical section: suspension and tiles are always below the metal duct.
 const lift=1-at(2.4,.74)+at(9.14,1.42);
 const closed=1-at(2.25,.36)+at(10.49,.62);
 const base=3.26,thick=.09,ductBottom=3.59;
 function panel(x,y,w,d,k){
   if(k<=0)return;
   const z=gentle ? base : base-(1-k)*1.32;
   layer(cl(k*2.35),()=>box(x,y,z,w,d,thick,'#d7e5ea','#92b7cc','#9fc3d5',1.33));
 }
 // Move upwards on hangers, first at the junction, then towards both ends.
 layer(lift*(1-closed),()=>{
    for(let i=0;i<10;i++){
     let x=1.27+1.6*i,y=1.84;
     line([[x,y,4],[x,y,base+thick]],1.21);
    }
    for(let y=2.32;y<10;y+=1.38)line([[14.62,y,4],[14.62,y,base+thick]],1.21);
 });
 for(let i=9;i>=0;i--)panel(1.6*i,0,1.6,2.1,ease(lift*2.1-(9-i)*.12));
 for(let j=0;j<6;j++)panel(14.45,2.10+j*1.315,1.55,1.315,ease(lift*2.1-j*.21));
 // The upper network remains exposed until the fascia has closed.
 layer(1-closed,()=>{
    box(.22,.31,ductBottom,15.3,.81,.35,shade,shadow,top,1.45);
    for(let x=1.5;x<15.2;x+=1.55)line([[x,.32,3.94],[x,1.13,3.94],[x,1.13,ductBottom]],1.1);
    box(14.86,1.12,ductBottom,.66,8.36,.35,shade,shadow,top);
    for(let y=2;y<9.5;y+=1.44)line([[14.86,y,ductBottom],[14.86,y,3.94],[15.51,y,3.94]]);
    for(let x of [2.4,7.87,11.5]){
     box(x,1.12,ductBottom,.89,.76,.35,shade,shadow,top);
     for(let i=0;i<3;i++)line([[x+.07,1.89,3.66+.08*i],[x+.82,1.89,3.66+.08*i]],.95);
    }
 });
 layer(closed,()=>{
  // A continuous vertical edge conceals the service void in the finished view.
  poly(wall(0,2.1,base+thick,14.45,0,(4-base-thick)*closed),'#5785a2',1.48);
  poly(wall(14.45,2.1,base+thick,0,7.89,(4-base-thick)*closed),'#4a7896',1.48);
  poly(wall(0,0,base+thick,0,2.1,(4-base-thick)*closed),'#4d7996',1.35);
  poly(wall(14.45,9.99,base+thick,1.55,0,(4-base-thick)*closed),'#6b96b1',1.35);
  const corners=[[0,0,4],[16,0,4],[16,9.99,4],[14.45,9.99,4],[14.45,2.1,4],[0,2.1,4]];
  poly(corners,'#7fa8c0',1.42);
  for(let x of [1.73,6.53,11.33])for(let n=0;n<3;n++)line([[x,2.11,3.55+n*.092],[x+1.84,2.11,3.55+n*.092]],1,'#c7dee7');
 });
 // A temporary cross-section lets the viewer see underneath from the same camera.
 const cut=at(8.81,.38)*(1-at(10.98,.49));
 layer(cut,()=>{
    c.save();c.translate(25,28);
    const rule=(x,y,u,w,color=ink,weight=1.1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,w);paint(null,weight,color)};
    const rect=(x,y,w,h,col)=>{c.beginPath();c.rect(x,y,w,h);paint(col,1.36)};
    const [duct,ceiling]=labels;
    const text=(s,y)=>{
      c.fillStyle='#102939';
      c.font='600 38px "Geist Variable",Arial,sans-serif';
      c.fillText(s,211,y,350);
    };
    const Y=gentle?110:146-53*lift;
    rule(0,6,168,6,ink,2.4);
    for(let x=6;x<163;x+=11)rule(x,5,x+6,-2,hair,1);
    for(let x of [28,135])rule(x,6,x,Y);
    for(let x of [50,113])rule(x,6,x,30);
    rect(43,30,78,40,'#447996');rect(50,36,64,28,shade);
    rule(50,36,114,64,hair);rule(114,36,50,64,hair);
    rule(123,50,201,50);text(duct,60);
    rect(1,Y,163,9,'#dcebf1');rule(166,Y+4,201,Y+4);
    text(ceiling,Y+16);
    for(let x of [27,82,136])rule(x,Y,x,Y+9,'#5d85a2');
    c.restore();
 });
}
