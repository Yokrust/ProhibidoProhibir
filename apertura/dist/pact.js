import { HandPact } from './pact-hand.js?v=21';
import { Censor } from './censor.js?v=21';
import { CardMaker } from './pact-card.js?v=21';

/** Milliseconds. The hand waits for the visitor; nothing else waits for anyone. */
export const PACT_ACTS=Object.freeze({black:180,title:1900,prompt:700,sealedCopy:380,sealed:3600});
const MOVING=new Set(['black','title','hand','print']);
const coarse=matchMedia('(pointer: coarse)');

/**
 * The invitation as an act: a call on black, a hand that waits for yours, a
 * print that survives the cut to white, censored details to rub off and a
 * card that carries the print further. The root is the invitation's own page,
 * or the layer that opens it over the white field and the project.
 */
export class Pact {
  constructor(root,{motion=matchMedia('(prefers-reduced-motion: reduce)')}={}){
    Object.assign(this,{root,motion});
    this.page=root===document.body;
    this.frame=root.querySelector('.pact-frame');this.info=root.querySelector('.pact-info');
    this.content=root.querySelector('#invitation-content');this.next=root.querySelector('.pact-next');
    this.status=root.querySelector('.pact-status');this.code=root.querySelector('.pact-code');
    this.promptMain=root.querySelector('.pact-prompt-main');this.promptHelp=root.querySelector('.pact-prompt-help');
    this.censorCopy=root.querySelector('.pact-censor-copy');this.uncensor=root.querySelector('.pact-uncensor');
    this.censorText=this.censorCopy.textContent;
    this.act='';this.time=0;this.last=0;this.frameId=0;this.token=0;this.pact=null;this.heldKey='';
    root.classList.add('pact-js');
    this.hand=new HandPact(this.frame,{motion,onSeal:pact=>this.sealed(pact),onChange:()=>this.prompt()});
    this.censor=new Censor(this.content,{onComplete:()=>this.uncensored()});
    this.card=new CardMaker(root.querySelector('.pact-card'),{
      when:()=>root.querySelector('[data-card="when"]')?.textContent.trim()||'',
    });
    this.next.addEventListener('click',()=>this.forward());
    this.uncensor.addEventListener('click',()=>this.censor.revealAll(motion.matches));
    root.querySelector('.pact-again').addEventListener('click',()=>this.again());
    document.addEventListener('keydown',event=>{
      if(!['Shift','Control','Alt','Meta'].includes(event.key))root.dataset.input='keyboard';
    });
    // The key that sealed the pact is still held when focus moves on: its repeats and its
    // release must not activate whatever now has focus, or the sealed act is skipped.
    document.addEventListener('keydown',event=>{
      if(this.heldKey&&event.code===this.heldKey)event.preventDefault();
    },true);
    document.addEventListener('keyup',event=>{
      if(this.heldKey&&event.code===this.heldKey){event.preventDefault();this.heldKey='';}
    },true);
    // A release outside the window never reaches the page; don't swallow the next press.
    window.addEventListener('blur',()=>{this.heldKey='';});
    document.addEventListener('pointerdown',event=>{
      root.dataset.input=event.pointerType==='touch'?'touch':'pointer';
    },true);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){this.hand.release();cancelAnimationFrame(this.frameId);this.frameId=0;this.last=0;}
      else this.schedule();
    });
    motion.addEventListener('change',()=>{if(MOVING.has(this.act))this.setAct(this.act);});
    window.addEventListener('resize',()=>{if(this.act==='hand'||this.act==='print')this.hand.resize();},{passive:true});
  }
  ready(){
    if(!this.loading)this.loading=Promise.all([
      this.root.querySelector('.pact-hand-image').decode(),
      document.fonts.load('80px "Invitation Display"'),
    ]).then(()=>true,()=>false);
    return this.loading;
  }
  /** Every opening is a new act: no print yet, and the details censored again. */
  async start(){
    this.stop();const token=this.token;
    this.hand.reset();this.pact=null;this.heldKey='';this.card.empty();
    this.censor.reset();this.censorCopy.textContent=this.censorText;this.uncensor.hidden=false;
    this.frame.hidden=false;this.info.hidden=true;this.scrollTop();
    // Black holds until the hand and the display face are decoded, so no cut arrives half-drawn.
    this.act='black';this.time=0;this.root.dataset.act='black';this.next.hidden=true;this.theme('#000000');
    this.frame.focus({preventScroll:true});
    const ready=await this.ready();
    if(token!==this.token)return;
    if(!ready){this.showInfo();return;}
    if(this.motion.matches)this.setAct('title');
    else this.schedule();
  }
  /** Leaves the act where it is, with nothing running. */
  stop(){
    this.token++;cancelAnimationFrame(this.frameId);this.frameId=0;this.last=0;
    this.hand.deactivate();this.act='';
  }
  scrollTop(){if(this.page)window.scrollTo(0,0);else this.root.scrollTop=0;}
  theme(color){document.querySelector('meta[name="theme-color"]').content=color;}
  say(text){this.status.textContent=text;}
  setAct(act){
    const reduced=this.motion.matches;
    this.act=act;this.time=0;this.root.dataset.act=act;
    const label={title:reduced?'Continuar':'',hand:'Ver la invitación',print:'Ver la invitación'}[act]||'';
    this.next.textContent=label;this.next.hidden=!label;
    this.theme(act==='print'?'#ffffff':'#000000');
    if(act==='title')this.say('Te necesitamos.');
    if(act==='hand'){
      this.hand.activate();this.root.dataset.prompt=reduced?'shown':'hidden';this.prompt();
      this.hand.hand.focus({preventScroll:true});
      this.say('Pon tu mano. Mantén pulsada la mano de la imagen, o mantén Espacio, para dejar tu huella.');
    }
    if(act==='print'){
      this.root.dataset.copy=reduced?'shown':'hidden';this.hand.resize();
      this.next.focus({preventScroll:true});
    }
    this.schedule();
  }
  schedule(){
    if(!this.frameId&&MOVING.has(this.act)&&!document.hidden)this.frameId=requestAnimationFrame(now=>this.tick(now));
  }
  tick(now){
    this.frameId=0;
    const dt=this.last?Math.min(now-this.last,100):0;
    this.last=now;this.time+=dt;
    const {act,time}=this,reduced=this.motion.matches;
    if(act==='black'&&time>=PACT_ACTS.black)this.setAct('title');
    else if(act==='title'&&!reduced&&time>=PACT_ACTS.title)this.setAct('hand');
    else if(act==='hand'){
      if(this.root.dataset.prompt!=='shown'&&time>=PACT_ACTS.prompt)this.root.dataset.prompt='shown';
      this.hand.step(dt/1000);
      if(this.act==='hand')this.prompt();
    }else if(act==='print'){
      if(this.root.dataset.copy!=='shown'&&time>=PACT_ACTS.sealedCopy)this.root.dataset.copy='shown';
      this.hand.step(dt/1000);
      if(!reduced&&time>=PACT_ACTS.sealed){this.showInfo();return;}
    }
    this.schedule();
  }
  /** The prompt speaks in commands, like the call; help text depends on the input in use. */
  prompt(){
    if(this.act!=='hand')return;
    const {pressing,charge,pressedOnce}=this.hand;
    const main=pressing?(charge<.5?'Mantén.':'No sueltes.'):pressedOnce&&charge>0?'Otra vez.':'Pon tu mano.';
    const help=this.root.dataset.input==='keyboard'?'Mantén pulsada la barra espaciadora.'
      :coarse.matches?'Apoya los dedos sobre la mano y no los levantes.':'Mantén pulsado sobre la mano.';
    if(this.promptMain.textContent!==main)this.promptMain.textContent=main;
    if(this.promptHelp.textContent!==help)this.promptHelp.textContent=help;
    this.hand.hand.setAttribute('aria-pressed',String(pressing>0));
  }
  sealed(pact){
    this.pact=pact;this.heldKey=this.hand.sealKey;this.code.textContent=`Huella ${pact.code}`;
    this.setAct('print');
    this.say(`Huella ${pact.code} registrada. Esto ya no se borra.`);
    this.card.make(pact);
  }
  forward(){
    if(this.act==='title')this.setAct('hand');
    else if(this.act==='hand'||this.act==='print')this.showInfo();
  }
  showInfo(){
    this.stop();this.act='info';this.root.dataset.act='info';
    this.frame.hidden=true;this.info.hidden=false;this.theme('#ffffff');
    if(!this.pact)this.card.empty();
    this.scrollTop();this.censor.layout();
    this.content.focus({preventScroll:true});
  }
  /** From the reading, a visitor who skipped the hand can still leave a print. */
  again(){
    this.hand.reset();this.pact=null;this.heldKey='';
    this.info.hidden=true;this.frame.hidden=false;this.scrollTop();
    this.setAct('hand');
  }
  uncensored(){
    const focused=document.activeElement===this.uncensor;
    this.censorCopy.textContent='Ya no queda nada prohibido.';
    this.uncensor.hidden=true;
    if(focused)this.content.focus({preventScroll:true});
  }
}
