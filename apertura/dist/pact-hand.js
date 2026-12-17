import { Fingerprint,hashSeed,random } from './fingerprint.js?v=21';

const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
const settle=(value,target,dt,speed)=>value+(target-value)*(1-Math.exp(-dt*speed));
// Browsers refuse vibration before the visitor has touched the page; don't ask until then.
const buzz=pattern=>{if(navigator.vibrate&&navigator.userActivation?.hasBeenActive!==false)navigator.vibrate(pattern);};

/** Seconds of pressure that seal the pact with one finger, and that fully ink one print. */
export const PACT_TIMING=Object.freeze({hold:2.6,ink:2.1,decay:.3});
const MAX_PRINTS=6;
// Where the photographed palm is, as a fraction of the square image.
const PALM=Object.freeze({x:.42,y:.715});
const RED='#ec1d25';

/**
 * Wet ink keeps running after the pact: it pools where the main print's rim
 * hangs lowest, then one viscous drop leaves the pool, thinning behind a
 * heavy, rounded front. The trail stays where the front has passed.
 */
class Drip {
  constructor(seed,still){
    const rand=random(seed^0x9e3779b9);
    this.length=.55+rand()*.45;this.width=.085+rand()*.025;this.shift=(rand()-.5)*.3;
    this.phase=rand()*Math.PI*2;this.time=still?60:0;
  }
  get progress(){return 1-Math.exp(-this.time/1.9);}
  get moving(){return this.progress<.997;}
  /** How far below the print the finished drop reaches, in print heights. */
  get reach(){return this.length;}
  step(dt){this.time+=dt;}
  /**
   * Gravity ignores the print's rotation, so the pool sits on the stretch of
   * rim that hangs lowest once the print is turned. In -1…1 print units, for
   * Fingerprint.develop; ratio is the print's height over its width.
   */
  pool(angle,ratio){
    const around=Math.atan2(ratio*Math.cos(angle),Math.sin(angle))+this.shift;
    return {u:Math.cos(around)*.8,v:Math.sin(around)*.8,around,along:.55,across:.3,amount:2.2};
  }
  /** x, y: print centre; w, h: print size; angle: print rotation. */
  draw(ctx,x,y,w,h,angle){
    const {u,v}=this.pool(angle,h/w),progress=this.progress;
    const lx=u*w/2,ly=v*h/2;
    const sx=x+lx*Math.cos(angle)-ly*Math.sin(angle),sy=y+lx*Math.sin(angle)+ly*Math.cos(angle);
    const width=this.width*w,radius=width*(.95+.2*(1-progress));
    const full=Math.max(width,y+h*(.5+this.length)-width*1.08-sy),run=full*progress;
    if(run<radius*.4)return;
    const sway=d=>Math.sin(d/(width*6)+this.phase)*width*.35*Math.min(1,d/(width*8));
    // Wide where the ink leaves the pool, then a thinning neck behind the drop.
    const half=d=>{const t=Math.max(0,d)/full;return width*(.55+.55*Math.max(0,1-t/.2)**2)*(1-.2*t);};
    const end=run-radius*1.05,steps=Math.max(8,Math.ceil(Math.abs(end)/(width*.6)));
    const side=(i,direction)=>{const d=end*i/steps;return [sx+sway(d)+direction*half(d),sy+d];};
    const hx=sx+sway(run),hy=sy+run,top=half(0);
    ctx.save();ctx.fillStyle=RED;ctx.beginPath();
    // A rounded top, so nothing straight shows through the pool's ridges.
    ctx.moveTo(sx+top,sy);ctx.quadraticCurveTo(sx,sy-top*1.2,sx-top,sy);
    for(let i=1;i<=steps;i++)ctx.lineTo(...side(i,-1));
    // The meniscus: narrow where it hangs, round and heavy at the front.
    ctx.bezierCurveTo(hx-radius*.92,hy-radius*.45,hx-radius*1.06,hy+radius*.48,hx-radius*.55,hy+radius*.86);
    ctx.bezierCurveTo(hx-radius*.18,hy+radius*1.08,hx+radius*.46,hy+radius*1.02,hx+radius*.76,hy+radius*.6);
    ctx.bezierCurveTo(hx+radius*1.06,hy+radius*.08,hx+radius*.82,hy-radius*.5,...side(steps,1));
    for(let i=steps-1;i>=0;i--)ctx.lineTo(...side(i,1));
    ctx.closePath();ctx.fill();
    const wet=ctx.createRadialGradient(hx-radius*.3,hy-radius*.15,radius*.05,hx,hy+radius*.2,radius*1.2);
    wet.addColorStop(0,'#fc353b');wet.addColorStop(.55,RED);wet.addColorStop(1,'#a6020c');
    ctx.fillStyle=wet;ctx.beginPath();
    ctx.ellipse(hx,hy+radius*.12,radius*.86,radius*.92,0,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
}

/**
 * Your fingers on the photographed hand: pressure develops a red print under
 * each contact, and holding long enough seals the pact. Releasing early keeps
 * the prints but lets the tension fall.
 */
export class HandPact {
  constructor(frame,{motion,onSeal=()=>{},onChange=()=>{}}={}){
    Object.assign(this,{frame,motion,onSeal,onChange});
    this.surface=frame.querySelector('.pact-surface');
    this.hand=frame.querySelector('.pact-hand');
    this.image=frame.querySelector('.pact-hand-image');
    this.canvas=frame.querySelector('.pact-prints');
    this.ctx=this.canvas.getContext('2d');
    this.pointers=new Map();this.reset();this.bind();
  }
  reset(){
    this.pointers.clear();this.key=null;this.keyCode='';this.sealKey='';this.contacts=[];
    this.active=false;this.sealed=false;this.pressedOnce=false;
    this.charge=0;this.time=0;this.shake=0;this.pulse=0;this.drip=null;this.dirty=true;
    this.baseSeed=hashSeed(Date.now(),Math.random()*1e9,performance.now());
    if(this.surface)this.surface.style.transform='';
  }
  get code(){return (this.baseSeed%1679616).toString(36).toUpperCase().padStart(4,'0');}
  get pressing(){return this.contacts.filter(contact=>contact.pressed).length;}
  activate(){this.active=true;this.resize();}
  deactivate(){this.release();this.active=false;this.surface.style.transform='';}
  bind(){
    const frame=this.frame;
    frame.addEventListener('pointerdown',event=>{
      if(!this.active||this.sealed||event.target.closest('button:not(.pact-hand),a'))return;
      if(event.pointerType==='mouse'&&event.button!==0)return;
      event.preventDefault();
      try{frame.setPointerCapture(event.pointerId);}catch{/* Synthetic or already released. */}
      const contact=this.touch(event.clientX,event.clientY,event.pointerType==='touch');
      contact.pressed=true;this.pointers.set(event.pointerId,contact);this.onChange();
    });
    const lift=event=>{
      const contact=this.pointers.get(event.pointerId);
      if(!contact)return;
      this.pointers.delete(event.pointerId);
      if(![...this.pointers.values()].includes(contact)&&contact!==this.key)contact.pressed=false;
      this.onChange();
    };
    for(const name of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(name,lift);
    // A long press must not open the system menu or start a drag of the photograph.
    frame.addEventListener('contextmenu',event=>{if(this.active)event.preventDefault();});
    frame.addEventListener('dragstart',event=>event.preventDefault());
    this.hand.addEventListener('keydown',event=>{
      if(!this.active||this.sealed||!['Space','Enter'].includes(event.code))return;
      event.preventDefault();
      if(event.repeat||this.key)return;
      const rect=this.frame.getBoundingClientRect(),box=this.box();
      this.key=this.touch(rect.left+box.x+box.w*PALM.x,rect.top+box.y+box.h*PALM.y,false);
      this.keyCode=event.code;this.key.pressed=true;this.onChange();
    });
    this.hand.addEventListener('keyup',event=>{
      if(!this.key||!['Space','Enter'].includes(event.code))return;
      event.preventDefault();this.releaseKey();
    });
    this.hand.addEventListener('blur',()=>this.releaseKey());
    // Assistive technology may activate the control without key or pointer events.
    this.hand.addEventListener('click',event=>{
      if(event.detail!==0||!this.active||this.sealed||this.key)return;
      const rect=this.frame.getBoundingClientRect(),box=this.box();
      const contact=this.touch(rect.left+box.x+box.w*PALM.x,rect.top+box.y+box.h*PALM.y,false);
      contact.ink=1;this.seal();
    });
  }
  releaseKey(){
    if(!this.key)return;
    if(![...this.pointers.values()].includes(this.key))this.key.pressed=false;
    this.key=null;this.onChange();
  }
  release(){
    for(const contact of this.contacts)contact.pressed=false;
    for(const id of this.pointers.keys()){
      try{if(this.frame.hasPointerCapture(id))this.frame.releasePointerCapture(id);}catch{/* Already released. */}
    }
    this.pointers.clear();this.key=null;
  }
  /** The hand image box in frame coordinates; prints are anchored to it. */
  box(){
    const frame=this.frame.getBoundingClientRect(),image=this.image.getBoundingClientRect();
    return {x:image.left-frame.left,y:image.top-frame.top,w:image.width||1,h:image.height||1};
  }
  position(contact,box=this.box()){
    const w=contact.size*box.w;
    return {x:box.x+contact.x*box.w,y:box.y+contact.y*box.h,w,h:w*contact.ratio};
  }
  touch(clientX,clientY,finger){
    const frame=this.frame.getBoundingClientRect(),box=this.box();
    const x=clientX-frame.left,y=clientY-frame.top;
    // Pressing again on a print keeps developing it instead of stacking a new one.
    let nearest=null,distance=Infinity;
    for(const contact of this.contacts){
      const p=this.position(contact,box),d=Math.hypot(p.x-x,p.y-y);
      if(d<distance){distance=d;nearest=contact;}
    }
    if(nearest&&(distance<this.position(nearest,box).w*.45||this.contacts.length>=MAX_PRINTS))return nearest;
    const base=Math.min(this.width,this.height);
    const w=finger?clamp(base*.17,58,104):clamp(base*.19,92,160);
    const seed=hashSeed(this.baseSeed,this.contacts.length,x,y);
    const rand=random(seed),dpr=Math.min(devicePixelRatio||1,2);
    const contact={
      x:(x-box.x)/box.w,y:(y-box.y)/box.h,size:w/box.w,ratio:1.28,seed,
      angle:this.fan(x,y,finger)+(rand()-.5)*.24,ink:.05,pressed:false,
      print:new Fingerprint(seed,w*dpr,w*1.28*dpr),
    };
    this.contacts.push(contact);this.pressedOnce=true;this.dirty=true;
    return contact;
  }
  /** Fingers fan out from a palm below them; a cursor or a key presses straight. */
  fan(x,y,finger){
    if(!finger)return 0;
    const points=[...new Set(this.pointers.values())].map(contact=>this.position(contact)).concat({x,y});
    const centre=points.reduce((sum,point)=>sum+point.x,0)/points.length;
    const palm=Math.max(...points.map(point=>point.y))+Math.min(this.width,this.height)*.22;
    return Math.atan2(x-centre,palm-y)*.9;
  }
  resize(){
    const rect=this.frame.getBoundingClientRect();
    this.width=rect.width||1;this.height=rect.height||1;
    this.dpr=Math.min(devicePixelRatio||1,2);
    this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr);
    this.dirty=true;this.draw();
  }
  step(dt){
    if(!this.active)return;
    this.time+=dt;
    const pressing=this.pressing;
    for(const contact of this.contacts){
      if(contact.pressed&&contact.ink<1){contact.ink=Math.min(1,contact.ink+dt/PACT_TIMING.ink);this.dirty=true;}
    }
    if(!this.sealed){
      if(pressing)this.charge=Math.min(1,this.charge+dt/PACT_TIMING.hold*(1+.25*(pressing-1)));
      else this.charge=Math.max(0,this.charge-dt*PACT_TIMING.decay);
      if(this.charge>=1)this.seal();
    }else if(this.drip?.moving&&!this.motion.matches){this.drip.step(dt);this.dirty=true;}
    this.vibrate(dt,pressing);this.tremble(dt,pressing);this.draw();
  }
  vibrate(dt,pressing){
    if(!navigator.vibrate||this.sealed||!pressing){this.pulse=0;return;}
    this.pulse-=dt;
    if(this.pulse<=0){buzz(Math.round(8+24*this.charge));this.pulse=.44-.32*this.charge;}
  }
  tremble(dt,pressing){
    if(this.motion.matches||this.sealed){this.shake=0;this.surface.style.transform='';return;}
    this.shake=settle(this.shake,pressing?.35+this.charge*this.charge*3.2:0,dt,pressing?6:9);
    if(this.shake<.03){this.surface.style.transform='';return;}
    const t=this.time;
    const x=(Math.sin(t*47)*.6+Math.sin(t*83+1.7)*.4)*this.shake;
    const y=(Math.sin(t*59+.8)*.6+Math.sin(t*97+2.9)*.4)*this.shake;
    this.surface.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  }
  seal(){
    if(this.sealed)return;
    // The key that sealed is usually still down; the act needs to know until it is released.
    this.sealKey=this.key?this.keyCode:'';
    this.release();this.sealed=true;this.charge=1;this.shake=0;this.surface.style.transform='';
    // Every finger that touched leaves a readable mark.
    for(const contact of this.contacts)contact.ink=Math.max(contact.ink,.55);
    const main=this.main;
    if(main)this.drip=new Drip(main.seed,this.motion.matches);
    buzz([30,50,110]);
    this.dirty=true;this.draw();this.onSeal(this.snapshot());
  }
  get main(){return this.contacts.reduce((best,contact)=>!best||contact.ink>best.ink?contact:best,null);}
  /** Everything the card needs to draw the same prints again. */
  snapshot(){
    const main=this.main;
    return {
      code:this.code,
      prints:this.contacts.map(({x,y,size,ratio,angle,seed,ink})=>({x,y,size,ratio,angle,seed,ink})),
      drip:main?{index:this.contacts.indexOf(main),seed:main.seed}:null,
    };
  }
  draw(){
    if(!this.dirty)return;
    this.dirty=false;
    const {ctx}=this,box=this.box();
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
    const main=this.main;
    for(const contact of this.contacts){
      if(contact.ink<=.001)continue;
      const p=this.position(contact,box);
      const pool=this.drip&&contact===main?this.drip.pool(contact.angle,contact.ratio):null;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(contact.angle);
      ctx.drawImage(contact.print.develop(contact.ink,pool),-p.w/2,-p.h/2,p.w,p.h);
      ctx.restore();
    }
    if(this.drip&&main){
      const p=this.position(main,box);
      this.drip.draw(ctx,p.x,p.y,p.w,p.h,main.angle);
    }
  }
}

export { Drip };
