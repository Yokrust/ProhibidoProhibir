import { InvitationSurface } from './invitation.js?v=21';
import { Pact } from './pact.js?v=21';

// At its own address the invitation plays on the page; elsewhere it opens over the page.
if(document.body.classList.contains('invitation-document'))new Pact(document.body).start();
else new InvitationSurface();
