import { Fingerprint } from './fingerprint.js?v=21';
import { Drip } from './pact-hand.js?v=21';

const CARD=Object.freeze({width:1080,height:1920,margin:112});
const DISPLAY='"Invitation Display", "Arial Narrow", Arial, sans-serif';
const TEXT='"Helvetica Neue", Helvetica, Arial, sans-serif';

function loadImage(path){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`No se pudo cargar ${path}`));
    image.src=new URL(path,import.meta.url).href;
  });
}

function fit(ctx,text,font,size,width){
  ctx.font=`400 ${size}px ${font}`;
  const measured=ctx.measureText(text).width;
  return measured>width?size*width/measured:size;
}

/** The prints keep their arrangement from the gesture, scaled into the card. */
function placePrints(prints,drip,area){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  const reach=drip?new Drip(drip.seed,true).reach:0;
  prints.forEach((print,index)=>{
    const half=Math.max(print.size,print.size*print.ratio)*.52;
    const tail=drip&&index===drip.index?print.size*print.ratio*reach:0;
    minX=Math.min(minX,print.x-half);maxX=Math.max(maxX,print.x+half);
    minY=Math.min(minY,print.y-half);maxY=Math.max(maxY,print.y+half+tail);
  });
  const largest=Math.max(...prints.map(print=>print.size));
  const scale=Math.min(area.w/(maxX-minX),area.h/(maxY-minY),600/largest);
  const offsetX=area.x+(area.w-(maxX-minX)*scale)/2-minX*scale;
  const offsetY=area.y+(area.h-(maxY-minY)*scale)/2-minY*scale;
  return prints.map(print=>({...print,cx:offsetX+print.x*scale,cy:offsetY+print.y*scale,w:print.size*scale,h:print.size*print.ratio*scale}));
}

/** A vertical card for stories and messages: your print is the only ink on it. */
export async function drawCard(pact,{when='',host=location.host}={}){
  const canvas=document.createElement('canvas');
  canvas.width=CARD.width;canvas.height=CARD.height;
  const ctx=canvas.getContext('2d'),m=CARD.margin,inner=CARD.width-m*2;
  const [wordmark,symbol]=await Promise.all([
    loadImage('./assets/brand/prohibido-wordmark-red.webp'),
    loadImage('./assets/brand/prohibido-symbol.svg?v=21'),
    document.fonts.load(`400 120px ${DISPLAY}`),
  ]);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,CARD.width,CARD.height);
  ctx.drawImage(wordmark,m,m,360,360*wordmark.naturalHeight/wordmark.naturalWidth);
  ctx.fillStyle='#000';ctx.textBaseline='alphabetic';
  ctx.font=`400 26px ${TEXT}`;ctx.textAlign='right';
  ctx.fillText(`Huella ${pact.code}`,CARD.width-m,m+44);ctx.textAlign='left';

  // The call, set like the opening: a short lead and one word as wide as the margins allow.
  const lead='TE';
  const word='NECESITAMOS';
  const leadSize=fit(ctx,lead,DISPLAY,104,inner),wordSize=fit(ctx,word,DISPLAY,400,inner);
  let y=m+160+leadSize;
  ctx.font=`400 ${leadSize}px ${DISPLAY}`;ctx.fillText(lead,m,y);
  y+=wordSize*.98;ctx.font=`400 ${wordSize}px ${DISPLAY}`;ctx.fillText(word,m,y);

  const area={x:m,y:y+70,w:inner,h:1530-(y+70)};
  const placed=placePrints(pact.prints,pact.drip,area);
  const drip=pact.drip?new Drip(pact.drip.seed,true):null;
  placed.forEach((print,index)=>{
    const fingerprint=new Fingerprint(print.seed,print.w,print.h);
    const pool=drip&&index===pact.drip.index?drip.pool(print.angle,print.ratio):null;
    ctx.save();ctx.translate(print.cx,print.cy);ctx.rotate(print.angle);
    ctx.drawImage(fingerprint.develop(print.ink,pool),-print.w/2,-print.h/2,print.w,print.h);
    ctx.restore();
  });
  if(drip){
    const print=placed[pact.drip.index];
    drip.draw(ctx,print.cx,print.cy,print.w,print.h,print.angle);
  }

  ctx.fillStyle='#000';ctx.fillRect(m,1590,inner,2);
  ctx.font=`500 44px ${TEXT}`;ctx.fillText('Una invitación a intervenir.',m,1668);
  ctx.font=`400 32px ${TEXT}`;
  if(when)ctx.fillText(when,m,1724);
  ctx.fillStyle='#555';ctx.font=`400 26px ${TEXT}`;ctx.fillText(host,m,when?1774:1724);
  // The symbol SVG declares width and height: Firefox refuses to draw an SVG without them.
  const symbolWidth=64;
  ctx.drawImage(symbol,CARD.width-m-symbolWidth,1630,symbolWidth,symbolWidth*symbol.naturalHeight/symbol.naturalWidth);
  return canvas;
}

/** Card states in the reading: empty (no print yet), making, ready. */
export class CardMaker {
  constructor(section,{when=()=>''}={}){
    Object.assign(this,{section,when});
    this.preview=section.querySelector('.pact-card-preview');
    this.shareButton=section.querySelector('.pact-share');
    this.saveButton=section.querySelector('.pact-save');
    this.token=0;this.url='';this.file=null;
    this.saveButton.addEventListener('click',()=>this.save());
    this.shareButton.addEventListener('click',()=>this.share());
    this.empty();
  }
  empty(){this.token++;this.section.dataset.state='empty';}
  async make(pact){
    const token=++this.token;this.section.dataset.state='making';
    try{
      const canvas=await drawCard(pact,{when:this.when()});
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(token!==this.token)return;
      if(!blob)throw new Error('Card unavailable');
      if(this.url)URL.revokeObjectURL(this.url);
      this.url=URL.createObjectURL(blob);
      this.file=new File([blob],'huella-prohibido-prohibir.png',{type:'image/png'});
      this.preview.src=this.url;
      this.shareButton.hidden=!navigator.canShare?.({files:[this.file]});
      this.section.dataset.state='ready';
    }catch{
      if(token===this.token)this.section.dataset.state='failed';
    }
  }
  save(){
    if(!this.url)return;
    const link=document.createElement('a');
    link.href=this.url;link.download=this.file.name;document.body.append(link);link.click();link.remove();
  }
  async share(){
    if(!this.file)return;
    try{await navigator.share({files:[this.file],title:'Prohibido Prohibir!',text:'Te necesitamos.'});}
    catch{/* Closing the share sheet is not an error. */}
  }
}
