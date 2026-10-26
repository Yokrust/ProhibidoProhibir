/** Keep the white field and its trace alive while the project is read. */
export class ProjectReading {
  constructor({scene,root,link,signature,motion,pause,resume}){
    Object.assign(this,{scene,root,link,signature,motion,pause,resume});
    this.url=new URL(link.href);this.entryURL=location.href;
    this.open=false;this.token=0;this.loading=null;this.prepared=false;
    this.title=document.title;this.scroll=0;this.animations=[];
    history.replaceState(this.historyState('experience'),'',location.href);
    link.addEventListener('click',event=>{
      if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();this.show();
    });
    root.addEventListener('click',event=>{
      const anchor=event.target.closest('a');
      if(!anchor||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const url=new URL(anchor.href);
      if(url.origin===location.origin&&url.pathname.endsWith('/index.html')){
        event.preventDefault();
        history.pushState(this.historyState('experience'),'',this.entryURL);this.restore();
      }
    });
    window.addEventListener('popstate',()=>{
      if(location.pathname.endsWith('/invitacion.html'))return;
      if(location.pathname===this.url.pathname){if(!this.open)this.show(false);}
      else if(this.open)this.restore();
    });
    // A hidden tab or a resize can finish an in-flight composition safely.
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.finish?.();});
    window.addEventListener('resize',()=>this.finish?.(),{passive:true});
    motion.addEventListener('change',()=>{if(motion.matches)this.finish?.();});
    this.prepare();
  }
  historyState(surface){
    return {...(history.state&&typeof history.state==='object'?history.state:{}),ppSurface:surface};
  }
  prepare(){
    if(this.prepared)return Promise.resolve(true);
    if(this.loading)return this.loading;
    this.loading=(async()=>{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),10000);
      try{
        const response=await fetch(this.url,{signal:controller.signal});
        if(!response.ok)throw new Error('Project unavailable');
        const doc=new DOMParser().parseFromString(await response.text(),'text/html');
        if(!doc.querySelector('#contenido')||!doc.querySelector('.cover-title img'))throw new Error('Project unavailable');
        this.projectTitle=doc.title;
        // Only the local editorial body is mounted; scripts are never imported.
        this.root.replaceChildren(...Array.from(doc.body.children).filter(node=>node.tagName!=='SCRIPT'));
        for(const img of this.root.querySelectorAll('img')){
          img.src=new URL(img.getAttribute('src'),this.url).href;
        }
        for(const anchor of this.root.querySelectorAll('a[href="./index.html"]'))anchor.textContent='Volver a la experiencia';
        const marks=Array.from(this.root.querySelectorAll('.project-cover img'));
        await Promise.all(marks.map(img=>img.decode()));
        this.prepared=true;this.root.dataset.prepared='true';return true;
      }catch{return false;}
      finally{clearTimeout(timeout);this.loading=null;}
    })();
    return this.loading;
  }
  clearAnimation(){
    this.finish=null;
    for(const animation of this.animations)animation.cancel();
    this.animations=[];this.ghost?.remove();this.ghost=null;
    this.root.classList.remove('project-entering','has-moving-mark');
    document.documentElement.classList.remove('project-transition');
  }
  async show(push=true){
    if(this.open||this.link.getAttribute('aria-busy')==='true')return;
    const request=++this.token;
    this.link.setAttribute('aria-busy','true');
    const ready=await this.prepare();
    this.link.removeAttribute('aria-busy');
    // Escape or a visibility change during loading must not open the project.
    if(request!==this.token||(push&&this.scene.dataset.mode!=='white'))return;
    if(!ready){location.assign(this.url.href);return;}
    this.clearAnimation();
    const from=this.signature.getBoundingClientRect();
    this.pause();this.open=true;
    this.root.hidden=false;this.root.inert=false;
    document.documentElement.classList.add('project-open');
    window.scrollTo(0,push?0:this.scroll);
    document.title=this.projectTitle;
    document.querySelector('meta[name="theme-color"]').content='#ffffff';
    if(push)history.pushState(this.historyState('project'),'',this.url);
    this.root.querySelector('#contenido').focus({preventScroll:true});
    this.scene.inert=true;
    const title=this.root.querySelector('.cover-title img');
    const to=title.getBoundingClientRect();
    const animated=!this.motion.matches&&typeof title.animate==='function'&&from.width>0&&to.width>0;
    const finish=()=>{
      if(request!==this.token)return;
      this.scene.hidden=true;this.scene.classList.remove('reading-exit');
      this.clearAnimation();this.root.dataset.transition='complete';
    };
    this.finish=finish;
    if(!animated){finish();return;}
    this.root.dataset.transition='entering';
    document.documentElement.classList.add('project-transition');
    if(to.top<0||to.bottom>innerHeight){
      const animation=this.root.animate([{opacity:0},{opacity:1}],{duration:600,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
      this.animations.push(animation);this.scene.classList.add('reading-exit');
      animation.finished.then(finish,()=>{});return;
    }
    this.root.classList.add('project-entering','has-moving-mark');
    this.ghost=this.signature.cloneNode();this.ghost.alt='';this.ghost.setAttribute('aria-hidden','true');
    this.ghost.className='reading-mark';
    Object.assign(this.ghost.style,{left:`${from.x}px`,top:`${from.y}px`,width:`${from.width}px`,height:`${from.height}px`});
    document.body.append(this.ghost);
    const animation=this.ghost.animate([
      {transform:'translate(0,0) scale(1)'},
      {transform:`translate(${to.x-from.x}px,${to.y-from.y}px) scale(${to.width/from.width})`},
    ],{duration:900,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
    this.animations.push(animation);
    this.scene.classList.add('reading-exit');
    animation.finished.then(finish,()=>{});
  }
  restore(){
    const request=++this.token;this.scroll=window.scrollY;
    this.clearAnimation();this.open=false;
    this.root.inert=true;
    document.title=this.title;
    this.scene.hidden=false;this.scene.inert=false;this.scene.classList.remove('reading-exit');
    window.scrollTo(0,0);this.resume();
    const control=this.link.hidden?this.scene.querySelector('#enter'):this.link;
    control.focus({preventScroll:true});
    const finish=()=>{
      if(request!==this.token)return;
      this.root.hidden=true;document.documentElement.classList.remove('project-open');
      this.clearAnimation();this.root.dataset.transition='closed';
    };
    this.finish=finish;
    if(this.motion.matches||typeof this.scene.animate!=='function'){finish();return;}
    document.documentElement.classList.add('project-transition');
    const animation=this.scene.animate([{opacity:0},{opacity:1}],{duration:420,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    this.animations.push(animation);animation.finished.then(finish,()=>{});
  }
}
