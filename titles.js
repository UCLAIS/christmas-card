const brand=new Path2D('M1 83 L32 30 Q34 27 36 30 L66 79 H90 V50 H56 L53 46 H95 V89 H59 L34 44 L15 80 H41 L49 89 H4 Q-2 89 1 83 Z M56 44 H94 V32 H92 C92 22 88 15 78 10 V4 H76 V0 H73 V4 H71 V10 C60 16 58 23 58 32 H56 Z M59 49 H63 V61 L59 55 Z M67 49 H71 V77 H67 Z M75 49 H79 V77 H75 Z M83 49 H87 V77 H83 Z');
const fitted=new Map();
function letter(p,photo,o,seconds=6,still=false){
 const W=p.canvas.width,H=p.canvas.height,k=H/W,compact=k<1.51;
 const w=photo.videoWidth||photo.naturalWidth||photo.width,h=photo.videoHeight||photo.naturalHeight||photo.height;
 if(!w||!h)return;
 p.save();p.setTransform(W/720,0,0,W/720,0,0);
 // On tall phones the scene keeps its framing and dissolves into the night colour below it.
 const height=720*k,scale=Math.min(Math.max(720/w,height/h),Math.max(720/w*1.13,k<16/9?height/h:0)),tall=h*scale<height-1,v=o.film==='campus'?.32:o.film==='duck'&&!compact?1:o.film==='aurora'?.47:.4;
 if(tall){p.fillStyle='#100d24';p.fillRect(0,0,720,height)}
 p.drawImage(photo,(720-w*scale)*.5,tall?0:(height-h*scale)*v,w*scale,h*scale);
 if(tall){
 const end=h*scale,fade=p.createLinearGradient(0,end-330,0,end-4);
 fade.addColorStop(0,'#100d2400');fade.addColorStop(.6,'#100d24b0');fade.addColorStop(1,'#100d24');
 p.fillStyle=fade;p.fillRect(0,end-330,720,height-end+330)
 }
 const ease=t=>{let f=Math.max(0,Math.min(1,t));return f*f*(3-2*f)};
 if(seconds<.58){p.restore();return}
 // fold: 0 shows the letter, 1 leaves only the greeting and signature.
 const f=ease(o.fold||0),shown=1-ease((o.fold||0)*1.8),mix=(a,b)=>a+(b-a)*f;
 const shade=p.createLinearGradient(0,height*mix(tall?.47:.405,.6),0,height);
 shade.addColorStop(0,'#08091c00');shade.addColorStop(.47,'#09081fb8');shade.addColorStop(.8,'#0d0b20ec');shade.addColorStop(1,'#100d24fa');
 p.globalAlpha=ease((seconds-.58)/.86);
 p.fillStyle=shade;p.fillRect(0,0,720,height);
 p.textAlign='center';p.textBaseline='alphabetic';
 function font(n,italic=false){p.font=(italic?'italic ':'')+n+'px Card,Georgia,serif'}
 function text(s,y,n,col,delay,italic=false,max=640,alpha=1){
 if(!s||!alpha)return;
 font(n,italic);
 let a=ease((seconds-delay)/.72);p.globalAlpha=a*alpha;p.fillStyle=col;
 p.shadowColor='#06040cb0';p.shadowBlur=5;p.shadowOffsetY=2;
 p.fillText(s,360,y+17*(1-a),max);
 }
 function wrap(s,limit){
 const rows=[''];
 for(const word of s.split(' ')){
 const j=rows.length-1,candidate=(rows[j]+' '+word).trim();
 if(rows[j]&&p.measureText(candidate).width>limit)rows.push(word);else rows[j]=candidate
 }
 return rows
 }
 function fit(s,initial,limit,maxLines,italic=false){
 const ready=document.fonts.check('60px Card')&&document.fonts.check('italic 60px Card'),id=[s,initial,limit,maxLines].join('|');
 if(ready&&fitted.has(id))return fitted.get(id);
 let n=initial,rows=[];
 if(!s)return {rows,n};
 do{
 font(n,italic);rows=wrap(s,limit);
 if(rows.length<=maxLines&&rows.every(a=>p.measureText(a).width<=limit))break;
 n-=2
 }while(n>25);
 if(rows.length>maxLines)rows=[...rows.slice(0,maxLines-1),rows.slice(maxLines-1).join(' ')];
 // Even out the lines so no word is left on its own.
 else for(let l=limit-10;l>200&&rows.length>1;l-=10){const next=wrap(s,l);if(next.length>rows.length||next.some(r=>p.measureText(r).width>l))break;rows=next}
 const result={rows,n};
 if(ready){if(fitted.size>60)fitted.clear();fitted.set(id,result)}
 return result
 }
 const ivory='#fff9ee',gold='#ffe1a2';
 let note=fit(o.note,compact?29:34,620,5),who=fit(addressee(o),compact?42:47,630,2,true),hi=hello(o);
 let foot=height-(compact?43:tall?104:75),y=foot;
 let lineH=note.n*1.18;
 let fSize=compact?29:35;
 y-=note.rows.length?fSize+(compact?17:34):0;
 const notesEnd=y; y-=Math.max(0,note.rows.length-1)*lineH;
 const hiAt=y-lineH-(compact?3:7);if(hi)y=hiAt;
 if(who.rows.length)y-=(note.rows.length?note.n:fSize)*.8+(compact?17:30);
 let addressed=y;y-=(Math.max(who.rows.length-1,0))*who.n*1.05;
 let titleEnd=y-(who.rows.length?who.n:note.rows.length?note.n:fSize)-(compact?(who.rows.length?19:26):/greet/.test(o.g)?52:30);
 if(compact){
 const full=o.g;let n=87;
 for(;n>54;n--){font(n);if(p.measureText(full).width<=638)break}
 text(full,titleEnd,n,ivory,.76,false,642)
 }else{
 const parts=o.g.split(' '),first=parts.shift(),second=parts.join(' ');
 const big=titleEnd>height*.7?1:0,folded=foot-fSize-(/greet/.test(o.g)?64:46),size=mix(big,1);
 titleEnd=mix(titleEnd,folded);
 if(o.film==='duck'){
 // Ease the lettering down in size when a long message would reach the duck's feet.
 const feet=(tall?0:(height-h*scale)*v)+h*scale*.545+12,top=titleEnd-100-22*size-(90+18*size)*.66,s=Math.max(.74,Math.min(1,(foot-feet)/(foot-top)));
 p.translate(360,foot);p.scale(s,s);p.translate(-360,-foot)
 }
 text(first,titleEnd-100-22*size,90+18*size,ivory,.74);
 text(second,titleEnd,123+29*size,gold,.9,true)
 }
 who.rows.forEach((l,i)=>text(l,addressed-(who.rows.length-1-i)*who.n*1.05,who.n,gold,1.12,true,640,shown));
 text(hi,hiAt,note.n,ivory,1.26,false,640,shown);
 note.rows.forEach((l,i)=>text(l,notesEnd-(note.rows.length-1-i)*lineH,note.n,ivory,1.26,false,640,shown));
 // Society mark sits beside the signature.
 const ink=who.rows.length||note.rows.length?'#f1dcbd':ivory,mh=fSize*.96,mw=mh*96/90,gap=fSize*.36;
 font(fSize);
 const fw=Math.min(p.measureText(o.from).width,560),left=(720-fw-mw-gap)/2,a=ease((seconds-1.35)/.72);
 p.globalAlpha=a;p.fillStyle=ink;
 p.fillText(o.from,left+mw+gap+fw/2,foot+17*(1-a),560);
 p.translate(left,foot+17*(1-a)-mh*.86);p.scale(mh/90,mh/90);p.fill(brand);
 p.restore()
}
