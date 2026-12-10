import { Pact } from './pact.js?v=20';

/**
 * The invitation interrupts either the white field or its editorial reading:
 * it opens as a layer of its own and closes back to what was underneath.
 */
export class InvitationSurface {
  constructor({motion=matchMedia('(prefers-reduced-motion: reduce)'),pause=()=>{},resume=()=>{}}={}){
    Object.assign(this,{motion,pause,resume});this.opened=false;this.token=0;
    this.url=new URL('./invitacion.html',import.meta.url);
    this.root=document.createElement('div');this.root.className='invitation invitation-overlay pact';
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
    if(this.pact)return Promise.resolve(true);
    if(this.loading)return this.loading;
    this.loading=(async()=>{
      const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
      try{
        const response=await fetch(this.url,{signal:controller.signal});
        if(!response.ok)throw new Error('Invitation unavailable');
        const doc=new DOMParser().parseFromString(await response.text(),'text/html');
        if(!doc.querySelector('#invitation-content')||!doc.querySelector('.pact-frame'))throw new Error('Invitation unavailable');
        this.root.replaceChildren(...Array.from(doc.body.children).filter(node=>!['SCRIPT','NOSCRIPT'].includes(node.tagName)));
        for(const img of this.root.querySelectorAll('img[src]'))img.src=new URL(img.getAttribute('src'),this.url).href;
        for(const anchor of this.root.querySelectorAll('[data-invitation-return]'))anchor.textContent='Volver';
        this.pact=new Pact(this.root,{motion:this.motion});
        await this.pact.ready();this.root.dataset.prepared='true';return true;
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
    this.pact?.stop();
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
    this.pact.start();
  }
  return(){
    if(history.state?.ppSurface==='invitation')history.back();
    else{history.replaceState(history.state,'',this.returnURL);this.close();}
  }
  close(){
    this.token++;this.pact?.stop();this.opened=false;
    this.root.hidden=true;this.root.inert=true;
    document.documentElement.classList.remove('invitation-open');
    for(const {node,inert} of this.backgrounds||[])node.inert=inert;
    document.title=this.originTitle;
    document.querySelector('meta[name="theme-color"]').content=this.originTheme;
    this.resume(this.snapshot);
    if(this.originFocus?.isConnected&&!this.originFocus.closest('[hidden],[inert]'))this.originFocus.focus({preventScroll:true});
  }
}
