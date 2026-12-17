import { hashSeed,random } from './fingerprint.js?v=21';

const REVEAL_AT=.55;

/**
 * Black marker bars over parts of the invitation. Rubbing a bar scratches the
 * censorship off; underneath, the text was always there, set in red. The text
 * stays in the document, so assistive technology reads it without rubbing.
 */
export class Censor {
  constructor(container,{onReveal=()=>{},onComplete=()=>{}}={}){
    Object.assign(this,{container,onReveal,onComplete});
    this.timers=[];
    this.layer=document.createElement('div');
    this.layer.className='censor-layer';this.layer.setAttribute('aria-hidden','true');
    container.append(this.layer);
    this.items=Array.from(container.querySelectorAll('.censored'),(span,index)=>{
      const canvas=document.createElement('canvas');
      canvas.className='censor-bar';this.layer.append(canvas);
      const item={span,canvas,ctx:canvas.getContext('2d',{willReadFrequently:true}),index,
        revealed:false,strokes:[],bars:[],origin:{x:0,y:0},total:0,moves:0,dpr:1};
      this.bind(item);return item;
    });
    this.observer=new ResizeObserver(()=>this.layout());this.observer.observe(container);
    document.fonts?.ready.then(()=>this.layout());
  }
  get done(){return this.items.every(item=>item.revealed);}
  get progress(){return this.items.filter(item=>item.revealed).length;}
  /** Each new opening of the invitation starts under marker again. */
  reset(){
    // A staggered reveal still pending from the last opening must not reach this one.
    for(const timer of this.timers)clearTimeout(timer);
    this.timers=[];
    for(const item of this.items){
      item.revealed=false;item.strokes=[];item.moves=0;delete item.span.dataset.revealed;
    }
    this.layout();
  }
  bind(item){
    const {canvas}=item;let pointer=null,last=null;
    canvas.addEventListener('pointerdown',event=>{
      if(item.revealed||(event.pointerType==='mouse'&&event.button!==0))return;
      event.preventDefault();pointer=event.pointerId;
      try{canvas.setPointerCapture(event.pointerId);}catch{/* Synthetic or already released. */}
      last=this.local(item,event);this.erase(item,last,last);
    });
    canvas.addEventListener('pointermove',event=>{
      if(event.pointerId!==pointer||item.revealed)return;
      const point=this.local(item,event);this.erase(item,last,point);last=point;
    });
    const end=event=>{
      if(event.pointerId!==pointer)return;
      pointer=null;last=null;this.check(item);
    };
    for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
  }
  local(item,event){
    const rect=item.canvas.getBoundingClientRect();
    return {x:event.clientX-rect.left,y:event.clientY-rect.top};
  }
  /** Bars follow each line the text occupies, so wrapped phrases are covered line by line. */
  layout(){
    const base=this.container.getBoundingClientRect();
    if(!base.width)return;
    const dpr=Math.min(devicePixelRatio||1,2),pad=7;
    for(const item of this.items){
      if(item.revealed){item.canvas.hidden=true;continue;}
      const rects=Array.from(item.span.getClientRects()).filter(rect=>rect.width>0&&rect.height>0);
      if(!rects.length){item.canvas.hidden=true;continue;}
      const left=Math.min(...rects.map(rect=>rect.left))-base.left-pad;
      const top=Math.min(...rects.map(rect=>rect.top))-base.top-pad;
      const width=Math.max(...rects.map(rect=>rect.right))-base.left+pad-left;
      const height=Math.max(...rects.map(rect=>rect.bottom))-base.top+pad-top;
      Object.assign(item.canvas.style,{left:`${left}px`,top:`${top}px`,width:`${width}px`,height:`${height}px`});
      item.canvas.hidden=false;item.canvas.width=Math.round(width*dpr);item.canvas.height=Math.round(height*dpr);
      item.origin={x:left,y:top};item.dpr=dpr;
      item.bars=rects.map(rect=>({x:rect.left-base.left-left,y:rect.top-base.top-top,w:rect.width,h:rect.height}));
      this.paint(item);
    }
  }
  paint(item){
    const {ctx,dpr}=item;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,item.canvas.width,item.canvas.height);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';
    const rand=random(hashSeed(item.index,29));
    for(const bar of item.bars)this.marker(ctx,bar,rand);
    item.total=this.opaque(item);
    for(const stroke of item.strokes){
      const shift=point=>({x:point.x-item.origin.x,y:point.y-item.origin.y});
      this.scrub(item,shift(stroke.from),shift(stroke.to),stroke.radius);
    }
  }
  /** A felt-tip bar: slightly uneven edges, ends pushed past the words. */
  marker(ctx,{x,y,w,h},rand){
    const jitter=amount=>(rand()-.5)*2*amount;
    const top=y-2,bottom=y+h+2,left=x-4,right=x+w+4,steps=Math.max(2,Math.round(w/22));
    ctx.beginPath();ctx.moveTo(left+jitter(2),top+jitter(1));
    for(let i=1;i<=steps;i++)ctx.lineTo(left+(right-left)*i/steps+jitter(1.5),top+jitter(1.4));
    ctx.lineTo(right+2+jitter(2),(top+bottom)/2+jitter(2));
    for(let i=steps;i>=0;i--)ctx.lineTo(left+(right-left)*i/steps+jitter(1.5),bottom+jitter(1.4));
    ctx.lineTo(left-2+jitter(2),(top+bottom)/2+jitter(2));
    ctx.closePath();ctx.fill();
  }
  erase(item,from,to){
    const radius=Math.max(11,(item.bars[0]?.h||18)*.72);
    item.strokes.push({from:{x:from.x+item.origin.x,y:from.y+item.origin.y},to:{x:to.x+item.origin.x,y:to.y+item.origin.y},radius});
    this.scrub(item,from,to,radius);
    if(++item.moves%6===0)this.check(item);
  }
  scrub(item,from,to,radius){
    const {ctx}=item;
    ctx.save();ctx.globalCompositeOperation='destination-out';
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=radius*2;
    ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x+.01,to.y);ctx.stroke();
    // Scratched-off marker has a torn edge, not a clean brush outline.
    const rand=random(hashSeed(from.x,from.y,to.x,to.y));
    for(let i=0;i<6;i++){
      const t=rand(),angle=rand()*Math.PI*2,distance=radius*(.78+rand()*.5);
      ctx.beginPath();
      ctx.arc(from.x+(to.x-from.x)*t+Math.cos(angle)*distance,from.y+(to.y-from.y)*t+Math.sin(angle)*distance,radius*(.16+rand()*.24),0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }
  /** Opaque samples left on the bar, every third device pixel. */
  opaque(item){
    const {width,height}=item.canvas;
    if(!width||!height)return 0;
    const data=item.ctx.getImageData(0,0,width,height).data;let count=0;
    for(let i=3;i<data.length;i+=12)if(data[i]>40)count++;
    return count;
  }
  check(item){
    if(item.revealed||!item.total)return;
    if(1-this.opaque(item)/item.total>=REVEAL_AT)this.reveal(item);
  }
  reveal(item){
    if(item.revealed)return;
    item.revealed=true;item.canvas.hidden=true;item.span.dataset.revealed='true';
    this.onReveal(item.span);
    if(this.done)this.onComplete();
  }
  /** Keyboard and switch users lift the censorship with one control; cuts stay dry. */
  revealAll(immediate=false){
    const pending=this.items.filter(item=>!item.revealed);
    if(immediate){pending.forEach(item=>this.reveal(item));return;}
    this.timers.push(...pending.map((item,index)=>setTimeout(()=>this.reveal(item),index*110)));
  }
}
