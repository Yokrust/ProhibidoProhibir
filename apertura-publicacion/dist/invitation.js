export const INVITATION_TIMING=Object.freeze({title:180,image:1900,info:4200});
export function invitationActAt(ms){
  return ms<INVITATION_TIMING.title?'black':ms<INVITATION_TIMING.image?'title':ms<INVITATION_TIMING.info?'image':'info';
}

/** Static impressions and hard cuts. No audio or movement inside an impression. */
export class InvitationSequence {
  constructor(root,motion){
    this.root=root;this.motion=motion;this.frame=0;this.token=0;
    this.stage=root.querySelector('.invitation-frame');
    this.info=root.querySelector('.invitation-info');
    this.button=root.querySelector('.invitation-continue');
    this.button.addEventListener('click',()=>{
      if(this.motion.matches&&this.root.dataset.act==='title')this.setAct('image');
      else this.showInfo();
    });
    document.addEventListener('visibilitychange',()=>{
      if(!this.active)return;
      this.last=0;
      if(document.hidden){cancelAnimationFrame(this.frame);this.frame=0;}
      else this.schedule();
    });
    motion.addEventListener('change',()=>{
      if(!this.active)return;
      if(motion.matches){
        cancelAnimationFrame(this.frame);this.frame=0;
        if(this.root.dataset.act==='black')this.setAct('title');
        else this.setAct(this.root.dataset.act);
      }else{this.last=0;this.schedule();}
    });
  }
  ready(){
    if(!this.loading)this.loading=Promise.all([
      this.root.querySelector('.invitation-image').decode(),
      document.fonts.load('80px "Invitation Display"'),
    ]).then(()=>true,()=>false);
    return this.loading;
  }
  setAct(act){
    this.root.dataset.act=act;
    this.button.textContent=this.motion.matches&&act==='title'?'Continuar':'Ver la invitación';
  }
  async start(){
    this.stop();const token=++this.token;
    this.active=true;this.time=0;this.last=0;this.stage.hidden=false;this.info.hidden=true;
    this.setAct('black');this.root.scrollTop=0;
    document.querySelector('meta[name="theme-color"]').content='#000000';
    this.stage.focus({preventScroll:true});
    const ready=await this.ready();
    if(token!==this.token||!this.active)return;
    if(!ready){this.showInfo();return;}
    if(this.motion.matches)this.setAct('title');
    else this.schedule();
  }
  schedule(){
    if(!this.frame&&this.active&&!this.motion.matches&&!document.hidden)this.frame=requestAnimationFrame(now=>{
      this.frame=0;
      if(!this.active)return;
      this.time+=this.last?Math.min(now-this.last,100):0;this.last=now;
      this.root.dataset.elapsed=String(Math.round(this.time));
      const act=invitationActAt(this.time);
      if(act==='info'){this.showInfo();return;}
      if(act!==this.root.dataset.act)this.setAct(act);
      this.schedule();
    });
  }
  showInfo(){
    this.stop();this.setAct('info');this.stage.hidden=true;this.info.hidden=false;
    this.root.scrollTop=0;
    document.querySelector('meta[name="theme-color"]').content='#ffffff';
    this.root.querySelector('#invitation-content').focus({preventScroll:true});
  }
  stop(){this.active=false;this.token++;cancelAnimationFrame(this.frame);this.frame=0;}
}

/** A black surface can interrupt either the white field or its editorial reading. */
export class InvitationSurface {
  constructor({motion=matchMedia('(prefers-reduced-motion: reduce)'),pause=()=>{},resume=()=>{}}={}){
    Object.assign(this,{motion,pause,resume});this.opened=false;this.token=0;
    this.url=new URL('./invitacion.html',import.meta.url);
    this.root=document.createElement('div');this.root.className='invitation invitation-overlay';
    this.root.id='invitation';this.root.hidden=true;this.root.inert=true;this.root.dataset.act='black';
    document.body.append(this.root);
    document.addEventListener('click',event=>{
      const anchor=event.target.closest('a');
      if(!anchor||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      if(anchor.hasAttribute('data-invitation-return')&&this.root.contains(anchor)){
        event.preventDefault();this.return();return;
      }
      const url=new URL(anchor.href);
      if(url.origin===this.url.origin&&url.pathname===this.url.pathname){event.preventDefault();this.show();}
    });
    // Restore the underlying state before the editorial history handler runs.
    window.addEventListener('popstate',()=>{
      if(location.pathname===this.url.pathname){if(!this.opened)this.show(false);}
      else if(this.opened)this.close();
    },true);
    document.addEventListener('keydown',event=>{
      if(this.opened&&event.code==='Escape'&&!event.repeat){event.preventDefault();this.return();}
    });
    this.prepare();
  }
  prepare(){
    if(this.sequence)return Promise.resolve(true);
    if(this.loading)return this.loading;
    this.loading=(async()=>{
      const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
      try{
        const response=await fetch(this.url,{signal:controller.signal});
        if(!response.ok)throw new Error('Invitation unavailable');
        const doc=new DOMParser().parseFromString(await response.text(),'text/html');
        if(!doc.querySelector('#invitation-content')||!doc.querySelector('.invitation-frame'))throw new Error('Invitation unavailable');
        this.root.replaceChildren(...Array.from(doc.body.children).filter(node=>!['SCRIPT','NOSCRIPT'].includes(node.tagName)));
        for(const img of this.root.querySelectorAll('img'))img.src=new URL(img.getAttribute('src'),this.url).href;
        for(const anchor of this.root.querySelectorAll('[data-invitation-return]'))anchor.textContent='Volver';
        this.sequence=new InvitationSequence(this.root,this.motion);
        await this.sequence.ready();this.root.dataset.prepared='true';return true;
      }catch{return false;}
      finally{clearTimeout(timeout);this.loading=null;}
    })();
    return this.loading;
  }
  async show(push=true){
    if(this.opened)return;
    const token=++this.token;this.opened=true;
    this.originTitle=document.title;this.originTheme=document.querySelector('meta[name="theme-color"]').content;
    this.originFocus=document.activeElement;
    this.returnURL=push?location.href:history.state?.ppInvitationReturn||this.returnURL||new URL('./proyecto.html',this.url).href;
    this.snapshot=this.pause();
    if(this.sequence){this.sequence.stop();this.sequence.stage.hidden=false;this.sequence.info.hidden=true;}
    this.backgrounds=Array.from(document.body.children).filter(node=>node!==this.root).map(node=>({node,inert:node.inert}));
    for(const {node} of this.backgrounds)node.inert=true;
    this.root.dataset.act='black';this.root.hidden=false;this.root.inert=false;this.root.scrollTop=0;
    document.documentElement.classList.add('invitation-open');
    document.title='La invitación — Prohibido Prohibir!';
    document.querySelector('meta[name="theme-color"]').content='#000000';
    if(push)history.pushState({...(history.state||{}),ppSurface:'invitation',ppInvitationReturn:this.returnURL},'',this.url);
    const ready=await this.prepare();
    if(token!==this.token||!this.opened)return;
    if(!ready){location.assign(this.url.href);return;}
    this.sequence.start();
  }
  return(){
    if(history.state?.ppSurface==='invitation')history.back();
    else{history.replaceState(history.state,'',this.returnURL);this.close();}
  }
  close(){
    this.token++;this.sequence?.stop();this.opened=false;
    this.root.hidden=true;this.root.inert=true;
    document.documentElement.classList.remove('invitation-open');
    for(const {node,inert} of this.backgrounds||[])node.inert=inert;
    document.title=this.originTitle;
    document.querySelector('meta[name="theme-color"]').content=this.originTheme;
    this.resume(this.snapshot);
    if(this.originFocus?.isConnected&&!this.originFocus.closest('[hidden],[inert]'))this.originFocus.focus({preventScroll:true});
  }
}
