/**
 * Procedural fingerprints. Ridges are level sets of a phase field shaped as a
 * loop or a whorl and warped by low-frequency noise, so every seed gives a
 * different print that stays identical at any resolution. Ink develops from
 * the ridge centres outward as pressure accumulates.
 */
const TAU=Math.PI*2;
const RED=[236,29,37];
const clamp=(value,min=0,max=1)=>value<min?min:value>max?max:value;
const smooth=(from,to,value)=>{const t=clamp((value-from)/(to-from));return t*t*(3-2*t);};

export function random(seed){
  let state=seed>>>0;
  return ()=>{
    state=(state+0x6d2b79f5)>>>0;
    let t=Math.imul(state^(state>>>15),1|state);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}

export function hashSeed(...values){
  let hash=2166136261;
  for(const value of values){
    hash^=Math.round(Number(value)*1000)|0;
    hash=Math.imul(hash,16777619)>>>0;
  }
  return hash>>>0;
}

function valueNoise(rand){
  const perm=new Uint8Array(512),grad=new Float32Array(256);
  for(let i=0;i<256;i++){perm[i]=i;grad[i]=rand()*2-1;}
  for(let i=255;i>0;i--){const j=Math.floor(rand()*(i+1)),t=perm[i];perm[i]=perm[j];perm[j]=t;}
  perm.copyWithin(256,0,256);
  return (x,y)=>{
    const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,X=xi&255,Y=yi&255;
    const a=grad[perm[X+perm[Y]]],b=grad[perm[X+1+perm[Y]]];
    const c=grad[perm[X+perm[Y+1]]],d=grad[perm[X+1+perm[Y+1]]];
    const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
  };
}

/** Pattern parameters are drawn before any per-pixel work, so they never depend on size. */
export function printPattern(seed){
  const rand=random(seed);
  const [warpX,warpY,edge,grain,pores,breaks,patches]=Array.from({length:7},()=>valueNoise(rand));
  return {
    warpX,warpY,edge,grain,pores,breaks,patches,
    whorl:rand()<.36,
    cx:(rand()-.5)*.22,cy:-.08+(rand()-.5)*.18,
    spin:rand()<.5?-1:1,side:rand()<.5?-1:1,slope:.22+rand()*.3,
    ridges:12+rand()*2.6,warp:.045+rand()*.03,
  };
}

function phase(p,u0,v0){
  const u=u0+p.warp*p.warpX(u0*1.7+3.1,v0*1.7-2.3);
  const v=v0+p.warp*p.warpY(u0*1.7-5.7,v0*1.7+1.9);
  const du=u-p.cx,dv=v-p.cy;
  let field;
  if(p.whorl){
    // Elliptical turns; one revolution adds exactly one ridge, so the spiral closes.
    field=Math.hypot(du,dv*.88)+p.spin*Math.atan2(dv,du)/(TAU*p.ridges);
  }else{
    // Hairpins around a ray that leaves the core sideways and slightly down.
    const length=Math.hypot(1,p.slope),dx=p.side/length,dy=p.slope/length;
    const t=Math.max(0,du*dx+dv*dy);
    field=Math.hypot(du-dx*t,(dv-dy*t)*1.05);
  }
  // Towards the crease the ridges follow the fingertip's outline; the seam reads as a delta.
  const flat=dv+.16*u*u;
  const blend=smooth(p.cy+.25,p.cy+1.05,v);
  return (field*(1-blend)+flat*blend)*p.ridges+.1*p.breaks(u0*16,v0*16);
}

export class Fingerprint {
  constructor(seed,width,height){
    this.seed=seed>>>0;
    this.width=Math.max(2,Math.round(width));this.height=Math.max(2,Math.round(height));
    const p=printPattern(this.seed),count=this.width*this.height;
    this.ridge=new Float32Array(count);this.press=new Float32Array(count);
    this.grain=new Float32Array(count);this.mask=new Float32Array(count);this.body=new Float32Array(count);
    for(let y=0,i=0;y<this.height;y++){
      const v0=(y+.5)/this.height*2-1;
      for(let x=0;x<this.width;x++,i++){
        const u0=(x+.5)/this.width*2-1;
        // A fingertip: rounded above, cut flatter where the finger bends.
        const outline=Math.hypot(u0*(1+.05*v0),v0)+.05*p.edge(u0*2.6+9,v0*2.6-4)+.03*p.edge(u0*9-2,v0*9+6);
        // The rim is not blurred: pressure falls there, so ridges thin out and break.
        const mask=(1-smooth(.94,.985,outline))*(1-smooth(.9,.96,v0));
        if(mask<=0)continue;
        this.body[i]=mask;this.mask[i]=p.pores(u0*38,v0*38)>.72?mask*.15:mask;
        this.ridge[i]=.5+.5*Math.cos(TAU*phase(p,u0,v0));
        const centre=1-smooth(0,1,Math.hypot(u0*.9,(v0+.05)*.85));
        const rim=(1-smooth(.7,.97,outline))*(1-smooth(.68,.93,v0));
        this.press[i]=(.36+.5*centre)*(.7+.3*p.patches(u0*2.4+4,v0*2.4-1))*(.3+.7*rim);
        this.grain[i]=p.grain(u0*7+1,v0*7-3)*.1+p.grain(u0*23-8,v0*23+5)*.07+p.grain(u0*61+2,v0*61-9)*.07;
      }
    }
    this.canvas=document.createElement('canvas');
    this.canvas.width=this.width;this.canvas.height=this.height;
    this.ctx=this.canvas.getContext('2d');
    this.image=this.ctx.createImageData(this.width,this.height);
    const data=this.image.data;
    for(let i=0;i<count;i++){data[i*4]=RED[0];data[i*4+1]=RED[1];data[i*4+2]=RED[2];}
    this.key='';
  }
  /**
   * Ink level 0 leaves nothing; 1 is a full, heavily inked impression.
   * A pool ({u,v,around,along,across,amount}, in -1…1 print units) floods the
   * ridges where wet ink gathers: they thicken, then merge into solid ink.
   */
  develop(level,pool=null){
    level=clamp(level);
    const key=pool?[level,pool.u,pool.v,pool.amount].map(value=>value.toFixed(3)).join():level.toFixed(3);
    if(key===this.key)return this.canvas;
    this.key=key;
    const {ridge,press,grain,mask,body,width,height}=this,data=this.image.data;
    const texture=Math.min(1,level*4)*(1-level*.5);
    const ca=pool?Math.cos(pool.around):0,sa=pool?Math.sin(pool.around):0;
    for(let y=0,i=0;y<height;y++){
      const v0=(y+.5)/height*2-1;
      for(let x=0;x<width;x++,i++){
        let m=mask[i];
        if(!body[i]){data[i*4+3]=0;continue;}
        let local=level*press[i]+grain[i]*texture;
        if(pool){
          const du=(x+.5)/width*2-1-pool.u,dv=v0-pool.v;
          const distance=Math.hypot((du*ca+dv*sa)/pool.across,(dv*ca-du*sa)/pool.along)+grain[i]*.9;
          const flood=pool.amount*(1-smooth(0,1,distance));
          // Pores close under the pool: wet ink fills them first.
          if(flood>0){local+=flood;m+=(body[i]-m)*clamp(flood);}
        }
        data[i*4+3]=clamp((ridge[i]-1.1+local*.92)*6+.5)*m*255;
      }
    }
    this.ctx.putImageData(this.image,0,0);
    return this.canvas;
  }
}
