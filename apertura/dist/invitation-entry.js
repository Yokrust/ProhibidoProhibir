import { InvitationSequence,InvitationSurface } from './invitation.js?v=18';

if(document.body.classList.contains('invitation-document')){
  new InvitationSequence(document.body,matchMedia('(prefers-reduced-motion: reduce)')).start();
}else{
  new InvitationSurface();
}
