'use strict';
const $=s=>document.getElementById(s);
const icons={down1:'M6 9l6 6 6-6',images:'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15 8h.5v.5H15z',play:'M6 4L20 12 6 20Z',pause:'M8 5v14M16 5v14',replay:'M3 11a9 9 0 1 1 2.6 7M3 4v7h7',x:'M5 5l14 14M19 5L5 19',pen:'M4 16L16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4M12 20h9',right:'M9 5l7 7-7 7',link:'M9 14l6-6M14 4l1-1a5 5 0 0 1 7 7l-4 4a5 5 0 0 1-6 1M10 20l-1 1a5 5 0 0 1-7-7l4-4a5 5 0 0 1 6-1',down:'M12 2v13M6 10l6 6 6-6M3 15v5h18v-5',share:'M12 15V2M7 7l5-5 5 5M7 10H4v11h16V10h-3',mail:'M2 5h20v14H2ZM2 5l10 8L22 5',check:'M4 12l5 5L20 6',file:'M6 2h8l5 5v15H6zM14 2v6h5M9 13h7M9 17h5',movie:'M2 6h13v12H2z M15 10l7-4v12l-7-4Z'};
function icon(id){return '<svg viewBox="0 0 24 24" fill="'+(id==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const films={campus:'The Quad',market:'Market lights',express:'Last train',orrery:'Clockwork',aurora:'Sky whale',ribbon:'Gold ribbon',ice:'First frost',duck:'Knitted duck'};
const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1)),edit=document.documentElement.classList.contains('compose');
let key=Object.hasOwn(films,q.get('film'))?q.get('film'):'campus',g=greetings[Number(q.get('g'))]||greetings[0];
$('to').value=clean(q.get('to')||h.get('to'),40);$('org').value=clean(h.get('org'),40);$('note').value=known[Number(h.get('m'))-1]||(h.has('msg')?clean(h.get('msg'),180):h.has('note')||!edit?mend(clean(h.get('note'),180)):message);$('from').value=clean(h.get('from'),48)||(edit?signature:'UCL AI Society');$('ident').checked=q.get('intro')==='1';
const state=()=>({film:key,g,who:clean($('to').value,40),org:clean($('org').value,40),from:clean($('from').value,48)||'UCL AI Society',note:clean($('note').value,180),intro:$('ident').checked});
const desc=o=>[o.g,addressee(o),hello(o),o.note,o.from].filter(Boolean).join(' · ');
const fonts=Promise.all([document.fonts.load('italic 60px Card'),document.fonts.load('60px Card')]).catch(()=>{});
const stills={};
function poster(k){
 if(!stills[k]){
 let im=new Image();im.src='scenes/'+k+'.jpg';
 stills[k]=im.decode().catch(()=>{im.src='reels/'+k+'.jpg';return im.decode()}).then(()=>im)
 }
 return stills[k]
}
let gen=0,notifyId,copyId,chosen=false;
function notify(s){clearTimeout(notifyId);$('toast').textContent=s;$('toast').hidden=false;notifyId=setTimeout(()=>$('toast').hidden=true,2900)}
function renderCover(){
 let id=++gen,o=state(),a=$('cover');
 $('clear').hidden=!$('to').value;a.setAttribute('aria-label',desc(o));
 const width=Math.max(a.clientWidth,1),height=a.clientHeight;
 if(!edit||!height)return;
 let k=height/width;
 poster(o.film).then(photo=>{
 if(id!==gen)return;
 if(a.width!==900||a.height!==Math.round(900*k)){a.width=900;a.height=Math.round(900*k)}
 letter(a.getContext('2d'),photo,o);
 });
}
function resetLink(){
 $('manual').hidden=true;
 $('copy').querySelector('span').textContent='Copy card link';$('copy').querySelector('i').innerHTML=icon('link');clearTimeout(copyId)
}
function update(){
 resetLink();renderCover();
 document.querySelectorAll('#grid button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===key));
 document.querySelectorAll('#audience button').forEach(b=>b.setAttribute('aria-pressed',Object.values(wishes).some(x=>x[0]===b.textContent&&x[1]===$('note').value)));
 document.querySelectorAll('#options button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===g));
}
function link(){
 const o=state(),u=new URL('./',location.href),p=u.searchParams,privatePart=new URLSearchParams();
 p.set('card','1');
 if(o.film!=='campus')p.set('film',o.film);
 if(o.who)privatePart.set('to',o.who);
 if(o.org)privatePart.set('org',o.org);
 if(o.g!==greetings[0])p.set('g',greetings.indexOf(o.g));
 if(o.intro)p.set('intro','1');
 if(o.from!=='UCL AI Society')privatePart.set('from',o.from);
 const m=known.indexOf(o.note)+1;
 if(m)privatePart.set('m',m);else if(o.note)privatePart.set('msg',o.note);
 u.hash=privatePart.toString();return u.href
}
async function copy(){
 let href=link();
 try{await navigator.clipboard.writeText(href)}catch{
 openMessages(href);return
 }
 $('copy').querySelector('span').textContent='Link copied';$('copy').querySelector('i').innerHTML=icon('check');
 openMessages(href);clearTimeout(copyId);copyId=setTimeout(resetLink,3600)
}
let draft,kind='chat';
function openMessages(href){draft=drafts(state(),href);showDraft();openDialog('messages')}
function showDraft(){
 const mail=kind==='mail';
 document.querySelectorAll('#kinds button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
 $('subjectField').hidden=!mail;$('subject').value=draft.subject;$('body').value=draft[kind];
 $('copyBody').querySelector('span').textContent='Copy message';
 $('openApp').querySelector('span').textContent=mail?'Open email':'Open WhatsApp';aim()
}
function aim(){
 const e=encodeURIComponent;
 $('openApp').href=kind==='mail'?'mailto:?subject='+e(draft.subject)+'&body='+e(draft.mail.replace(/\n/g,'\r\n')):'https://wa.me/?text='+e(draft.chat)
}
const player=$('source'),screen=$('screen'),cinema=$('cinema'),prefersStill=matchMedia('(prefers-reduced-motion:reduce)');
let run=0,raf=0,media,playing=false,stopped=false;
function source(o,quality=false){return (o.intro?'reels':quality?'scenes':'quick')+'/'+o.film+'.mp4'}
function playbackState(){
 let paused=player.paused||player.ended;
 cinema.classList.toggle('paused',paused);
 let action=paused?(player.ended?'replay':'play'):'pause';
 $('play').setAttribute('aria-label',action==='replay'?'Replay':action==='play'?'Play':'Pause');$('play').innerHTML=icon(action)
}
function previewFrame(){
 if(cinema.hidden||!media||player.readyState<2)return;
 const seconds=player.currentTime-(media.intro?3.375:0);
 if(seconds>1.7||player.ended)$('fold').classList.add('ready');
 letter(screen.getContext('2d'),player,media,seconds);
}
function repaint(){player.readyState>1&&player.currentTime?previewFrame():freeze()}
// Folding hides the letter and leaves the greeting, so the whole scene can be seen.
let foldRaf=0;
function setFold(closed,instant){
 cancelAnimationFrame(foldRaf);
 $('fold').setAttribute('aria-expanded',!closed);$('fold').setAttribute('aria-label',closed?'Show message':'Hide message');$('fold').querySelector('span').innerHTML=(closed?'Show':'Hide')+'<b> message</b>';
 const from=media.fold||0,to=closed?1:0,start=performance.now();
 if(instant||prefersStill.matches){media.fold=to;if(!instant)repaint();return}
 const step=now=>{
 const t=Math.max(0,Math.min(1,(now-start)/520));media.fold=from+(to-from)*t;repaint();
 if(t<1)foldRaf=requestAnimationFrame(step)
 };
 foldRaf=requestAnimationFrame(step)
}
$('fold').onclick=()=>setFold($('fold').getAttribute('aria-expanded')==='true');
function loop(){previewFrame();if(!player.paused&&!cinema.hidden)raf=requestAnimationFrame(loop)}
function freeze(){
 cancelAnimationFrame(raf);let id=run;
 poster(key).then(img=>{if(id===run&&player.paused&&!cinema.hidden){if(prefersStill.matches||player.error)$('fold').classList.add('ready');letter(screen.getContext('2d'),img,media)}})
}
function fitScreen(){
 const w=innerWidth,h=innerHeight,k=w<=600&&h>w?Math.max(1.52,Math.min(2.3,h/w)):16/9;
 const width=Math.min(1080,Math.max(720,Math.round(Math.min(w,h/k)*(devicePixelRatio||1)))),height=Math.round(width*k);
 if(screen.width!==width||screen.height!==height){screen.width=width;screen.height=height}
 screen.style.width='min(100vw,'+(100/k).toFixed(3)+'dvh)'
}
addEventListener('resize',()=>{if(cinema.hidden||!media)return;fitScreen();repaint()});
function openCard(){
 const id=++run;media=state();cinema.hidden=false;fitScreen();cinema.dataset.film=media.film;cinema.style.setProperty('--still','url(scenes/'+media.film+'.jpg)');$('editor').inert=true;
 $('fold').hidden=!(media.note||addressee(media));$('fold').classList.remove('ready');setFold(false,true);
 screen.setAttribute('aria-label',desc(media));screen.getContext('2d').clearRect(0,0,screen.width,screen.height);
 if(edit)$('back').focus({preventScroll:true});
 player.muted=true;player.playsInline=true;
 player.src=source(media);player.preload='auto';player.load();
 freeze();playbackState();
 if(prefersStill.matches)return;
 stopped=false;begin()
}
// Phones can refuse to start a video, for example in Low Power Mode or while the page is in the background.
// Try again when the card is shown or touched, unless the viewer paused it.
function begin(){const id=run;return player.play().catch(()=>{if(id===run&&player.paused)freeze()})}
function resume(){if(!cinema.hidden&&media&&!document.hidden&&!prefersStill.matches&&!stopped&&!player.error&&player.paused&&!player.ended)begin()}
function closeCard(){
 if(!edit)return;
 run++;cancelAnimationFrame(raf);cancelAnimationFrame(foldRaf);player.pause();cinema.hidden=true;$('editor').inert=false;
 $('preview').focus({preventScroll:true});renderCover()
}
function toggle(){
 stopped=!player.paused;
 if(stopped)return player.pause();
 if(player.ended)player.currentTime=0;
 player.play().catch(()=>{freeze();notify('Video unavailable. Showing the still card.')})
}
player.onplaying=()=>{cancelAnimationFrame(raf);playbackState();loop()};
player.onpause=player.onended=()=>{playbackState();previewFrame()};
player.onerror=()=>{freeze();$('play').hidden=true};
$('back').onclick=closeCard;$('play').onclick=screen.onclick=toggle;
for(const e of ['visibilitychange','click'])document.addEventListener(e,resume);
addEventListener('pageshow',resume);
let activeTask=null,outputUrl=null,exported;
function cancel(){if(activeTask){activeTask.abort();activeTask=null}}
function openDialog(id){$(id).showModal();$(id).scrollTop=0}
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>d.close());
 d.addEventListener('click',e=>{if(e.target!==d)return;let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 d.onclose=()=>{cancel();update()}
});
document.addEventListener('keydown',e=>{
 if(!cinema.hidden&&e.key==='Escape')closeCard();
 if(!cinema.hidden&&e.key===' '&&e.target===document.body){e.preventDefault();toggle()}
});
function makeCanvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function waitEvent(target,event,signal,ms=30000){
 return new Promise((resolve,reject)=>{
 const finish=err=>{clearTimeout(timer);target.removeEventListener(event,pass);target.removeEventListener('error',fail);signal.removeEventListener('abort',fail);err?reject(err):resolve()};
 const pass=()=>finish(),fail=()=>finish(Error('Unavailable')),timer=setTimeout(fail,ms);
 target.addEventListener(event,pass);target.addEventListener('error',fail);signal.addEventListener('abort',fail);
 if(signal.aborted)fail()
 })
}
const mime=typeof MediaRecorder!=='undefined'&&screen.captureStream&&['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp8','video/webm'].find(s=>MediaRecorder.isTypeSupported(s));
async function exportVideo(o,signal,progress){
 let vid=document.createElement('video'),animation,rec,stream;
 vid.setAttribute('playsinline','');vid.muted=true;vid.preload='auto';vid.className='hiddenMedia';document.body.appendChild(vid);
 try{
 const loaded=waitEvent(vid,'loadeddata',signal);vid.src=source(o,true);vid.load();await loaded;
 const hd=!o.intro&&['campus','duck'].includes(o.film),cv=makeCanvas(hd?1080:720,hd?1920:1280),ctx=cv.getContext('2d');
 const frame=()=>{letter(ctx,vid,o,vid.currentTime-(o.intro?3.375:0));progress(vid.currentTime/vid.duration)};
 frame();stream=cv.captureStream(24);rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:hd?9800000:6200000});
 let parts=[];rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
 const tick=()=>{frame();if(!signal.aborted&&!vid.ended)animation=requestAnimationFrame(tick)};
 rec.start();await vid.play();tick();await waitEvent(vid,'ended',signal,45000);frame();
 const stopped=waitEvent(rec,'stop',signal,7000);rec.stop();await stopped;
 if(!parts.length)throw Error('No recording');return new Blob(parts,{type:mime.split(';')[0]})
 }finally{
 cancelAnimationFrame(animation);if(rec&&rec.state!=='inactive')rec.stop();
 if(stream)stream.getTracks().forEach(t=>t.stop());vid.pause();vid.removeAttribute('src');vid.load();vid.remove()
 }
}
async function gifClip(o,signal,progress){
 const a=makeCanvas(288,512),ctx=a.getContext('2d',{willReadFrequently:true}),writer=gifWriter(a.width,a.height);
 let local;const vid=document.createElement('video');vid.muted=true;vid.playsInline=true;vid.preload='auto';vid.className='hiddenMedia';document.body.appendChild(vid);
 try{
 // Load the whole clip first, otherwise early seeks can all land on the same frame.
 const clip=await fetch('quick/'+o.film+'.mp4',{signal});if(!clip.ok)throw Error('Unavailable');
 local=URL.createObjectURL(await clip.blob());
 let load=waitEvent(vid,'loadeddata',signal);vid.src=local;vid.load();await load;
 for(let i=0;i<23;i++){
 if(signal.aborted)throw Error('Cancelled');
 let ready=waitEvent(vid,'seeked',signal,10000);vid.currentTime=2.5+i*3.37/22;await ready;
 letter(ctx,vid,o);writer.push(ctx.getImageData(0,0,a.width,a.height).data,i===22?56:15);
 progress((i+1)/23)
 }
 return writer.end()
 }finally{vid.removeAttribute('src');vid.load();vid.remove();if(local)URL.revokeObjectURL(local)}
}
function page(tab){for(const k of ['working','choices','finished'])$(k).hidden=k!==tab;$('exports').scrollTop=0}
function formats(){cancel();page('choices');$('etitle').textContent='Export card'}
function finish(blob,ext,o){
 if(!blob||!blob.size)throw Error('Empty file');
 const name='UCL-'+o.film+(o.who?'-'+o.who.replace(/[^\p{L}\p{N}-]+/gu,'_'):'')+'.'+ext;
 if(outputUrl)URL.revokeObjectURL(outputUrl);
 outputUrl=URL.createObjectURL(blob);exported=new File([blob],name,{type:blob.type});
 $('download').href=outputUrl;$('download').download=name;
 let share=false;try{share=!!navigator.canShare?.({files:[exported]})}catch{}
 $('sendFile').hidden=!share;
 $('download').className=(share?'secondary':'primary')+' done';
 page('finished');$('etitle').textContent='Ready to send';
 $('info').textContent=ext.toUpperCase()+' · '+(blob.size/1048576).toFixed(1)+' MB'+(ext==='eml'?' · Open in your email app. If it opens read-only, use the GIF.':ext==='gif'?' · Insert this image in your email.':'');
}
async function save(fmt){
 if(activeTask)return;
 const task=new AbortController(),signal=task.signal,o=state();activeTask=task;
 page('working');$('etitle').textContent='Preparing your card';$('stage').textContent='Loading…';$('progress').value=0;
 function progress(f){if(!signal.aborted){$('progress').value=f;$('stage').textContent=(fmt==='gif'||fmt==='eml'?'Making animation':'Keep this tab open')+' · '+Math.round(f*100)+'%'}}
 try{
 await fonts;let blob,ext=fmt;
 if(fmt==='gif'||fmt==='eml'){
 const bytes=await gifClip(o,signal,progress);blob=fmt==='eml'?new Blob([email(o,bytes)],{type:'message/rfc822'}):new Blob([bytes],{type:'image/gif'})
 }else if(fmt==='video'||fmt==='html'){
 blob=await exportVideo(o,signal,progress);ext=blob.type.includes('mp4')?'mp4':'webm';
 if(fmt==='html'){ext='html';blob=new Blob(['<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Winter card</title><body style="margin:0;background:#08080a;display:grid;place-items:center;height:100svh"><video playsinline muted controls autoplay style="max-width:100vw;max-height:100svh" src="data:'+blob.type+';base64,'+base64(new Uint8Array(await blob.arrayBuffer()))+'"></video>'],{type:'text/html'})}
 }else{
 const image=await poster(key),card=makeCanvas(1080,1920);
 letter(card.getContext('2d'),image,o);
 blob=await new Promise(r=>card.toBlob(r,'image/'+fmt,.95));ext=blob.type.split('/')[1]
 }
 if(!signal.aborted)finish(blob,ext,o)
 }catch(e){if(!signal.aborted){$('etitle').textContent='Export interrupted';$('stage').textContent='Try again with this tab open, or choose a still image.';$('cancel').textContent='Back to formats'}}
 finally{if(activeTask===task)activeTask=null}
}
function editor(){
 document.querySelector('.hero').style.setProperty('--still','url(reels/'+key+'.jpg)');
 for(const [k,name] of Object.entries(films)){
 let b=document.createElement('button'),img=new Image();img.alt='';img.src='reels/'+k+'.jpg';
 b.dataset.k=k;b.append(img,name);
 b.onclick=()=>{chosen=true;key=k;document.querySelector('.hero').style.setProperty('--still','url(reels/'+k+'.jpg)');update();$('styles').close()};
 $('grid').append(b)
 }
 for(const word of greetings){
 let b=document.createElement('button');b.textContent=word;b.onclick=()=>{g=word;update()};$('options').append(b)
 }
 for(const k of ['partner','speaker','builders','members','crew','friend','general']){
 let b=document.createElement('button');b.textContent=wishes[k][0];
 b.onclick=()=>{$('note').value=wishes[k][1];g=greetings[k==='speaker'?1:0];update()};
 $('audience').append(b)
 }
 $('design').onclick=()=>openDialog('styles');$('preview').onclick=$('cover').onclick=openCard;
 $('words').onclick=()=>openDialog('greetings');
 document.querySelectorAll('#kinds button').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;showDraft()});
 $('body').oninput=()=>{draft[kind]=$('body').value;aim()};$('subject').oninput=()=>{draft.subject=$('subject').value;aim()};
 $('copyBody').onclick=async()=>{
 try{await navigator.clipboard.writeText(draft[kind]);$('copyBody').querySelector('span').textContent='Message copied'}
 catch{$('body').focus();$('body').select()}
 };
 $('copy').onclick=copy;$('native').hidden=!navigator.share;
 $('native').onclick=async()=>{try{await navigator.share({title:state().g,url:link()})}catch(e){if(e.name!=='AbortError')await copy()}};
 for(const id of ['to','org','from','note','ident'])$(id).oninput=()=>{update();if((id==='to'||id==='org')&&matchMedia('(max-width:820px)').matches)requestAnimationFrame(()=>{if($('to').getBoundingClientRect().top>230&&window.visualViewport?.height<500)$('to').scrollIntoView({block:'center'})})};
 $('to').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('org').focus()};
 $('org').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('org').blur()};
 $('clear').onclick=()=>{$('to').value='';update();$('to').focus()};
 $('export').onclick=()=>{formats();$('exports').querySelector('details').open=false;openDialog('exports')};
 $('again').onclick=formats;$('cancel').onclick=formats;
 $('sendFile').onclick=async()=>{try{await navigator.share({files:[exported]})}catch(e){if(e.name!=='AbortError')$('info').textContent='Download the file to share it from your device.'}};
 for(const [fmt,ic,name,help,more] of [
 ['png','images','Still card','PNG · save to photos'],
 ['video','movie','Video',mime&&mime.includes('mp4')?'MP4 · share in a chat':'WebM · share in a chat'],
 ['gif','images','Animated GIF','Insert into an email'],
 ['eml','mail','Email with animation','EML · open in a mail app'],
 ['jpeg','file','JPEG','Smaller image',1],['webp','file','WebP','Image for the web',1],['html','movie','Offline player','HTML · open in a browser',1]]){
 if(!mime&&(fmt==='video'||fmt==='html'))continue;
 let b=document.createElement('button');b.className='format';b.innerHTML='<i>'+icon(ic)+'</i><span>'+name+'<small>'+help+'</small></span><i>'+icon('right')+'</i>';
 b.onclick=()=>{$('cancel').textContent='Cancel';save(fmt)};$(more?'more':'formats').append(b)
 }
 new ResizeObserver(renderCover).observe($('cover'));update();fonts.then(renderCover)
}
// Keeps casual visitors out of the editor. It isn't security: this code is public. Cards open without it.
const teamHash='789780ef8db54d8207cede9863138a6aea6bcd3493f528bdb807e1f27029ab29';
async function matches(key){
 const code=new TextEncoder(),base=await crypto.subtle.importKey('raw',code.encode(key),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:code.encode('uclai-cards'),iterations:300000},base,256);
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')===teamHash
}
async function enter(key){
 key=(key||'').trim().toLowerCase();
 if(!key||!await matches(key))return false;
 try{localStorage.setItem('cardTeam',key)}catch{}
 $('gate').remove();document.documentElement.classList.remove('locked');editor();return true
}
async function gate(){
 const given=h.get('team');let saved;
 try{saved=localStorage.getItem('cardTeam')}catch{}
 if(given){try{history.replaceState(null,'',location.pathname)}catch{}}
 for(const key of [given,saved])if(key&&await enter(key).catch(()=>false))return;
 $('gate').hidden=false;$('pass').focus();
 $('enter').onsubmit=async e=>{
 e.preventDefault();$('wrong').textContent='';
 if(!await enter($('pass').value).catch(()=>false)){$('wrong').textContent='That password isn’t right. Try again.';$('pass').select()}
 };
 addEventListener('hashchange',()=>{if($('gate'))location.reload()})
}
if(edit)gate();else{document.title=g+' · '+state().from;openCard();addEventListener('hashchange',()=>location.reload())}
