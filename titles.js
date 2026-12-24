function letter(p,photo,o,seconds=6,still=false){
 const W=p.canvas.width,H=p.canvas.height,k=H/W,compact=k<1.51;
 const w=photo.videoWidth||photo.naturalWidth||photo.width,h=photo.videoHeight||photo.naturalHeight||photo.height;
 if(!w||!h)return;
 p.save();p.setTransform(W/720,0,0,W/720,0,0);
 const height=720*k,scale=Math.max(720/w,height/h),v=o.film==='campus'?.32:o.film==='aurora'?.47:.4;
 p.drawImage(photo,(720-w*scale)*.5,(height-h*scale)*v,w*scale,h*scale);
 const ease=t=>{let f=Math.max(0,Math.min(1,t));return f*f*(3-2*f)};
 if(seconds<.58){p.restore();return}
 const shade=p.createLinearGradient(0,height*.405,0,height);
 shade.addColorStop(0,'#08091c00');shade.addColorStop(.47,'#09081fb8');shade.addColorStop(.8,'#0d0b20ec');shade.addColorStop(1,'#100d24fa');
 p.globalAlpha=ease((seconds-.58)/.86);
 p.fillStyle=shade;p.fillRect(0,0,720,height);
 p.textAlign='center';p.textBaseline='alphabetic';
 function font(n,italic=false){p.font=(italic?'italic ':'')+n+'px Card,Georgia,serif'}
 function text(s,y,n,col,delay,italic=false,max=640){
 if(!s)return;
 font(n,italic);
 let a=ease((seconds-delay)/.72);p.globalAlpha=a;p.fillStyle=col;
 p.shadowColor='#06040cb0';p.shadowBlur=5;p.shadowOffsetY=2;
 p.fillText(s,360,y+17*(1-a),max);
 }
 function fit(s,initial,limit,maxLines){
 let n=initial,rows=[];
 if(!s)return {rows,n};
 do{
 font(n);rows=[''];
 for(const word of s.split(' ')){
 const j=rows.length-1,candidate=(rows[j]+' '+word).trim();
 if(rows[j]&&p.measureText(candidate).width>limit)rows.push(word);else rows[j]=candidate
 }
 if(rows.length<=maxLines&&rows.every(a=>p.measureText(a).width<=limit))break;
 n-=2
 }while(n>25);
 if(rows.length>maxLines)rows=[...rows.slice(0,maxLines-1),rows.slice(maxLines-1).join(' ')];
 return {rows,n}
 }
 const ivory='#fff9ee',gold='#ffe1a2';
 let note=fit(o.note,compact?32:36,630,compact?2:3),who=fit(o.who?'For '+o.who:'',compact?45:50,625,2);
 let foot=height-(compact?43:75),y=foot;
 let lineH=note.n*1.14;
 let fSize=compact?29:35;
 y-=note.rows.length?fSize+13:0;
 const notesEnd=y; y-=Math.max(0,note.rows.length-1)*lineH;
 if(who.rows.length)y-=who.n*.85+14;
 let addressed=y;y-=(Math.max(who.rows.length-1,0))*who.n;
 let titleEnd=y-(who.rows.length?who.n:note.rows.length?note.n:fSize)-19;
 if(compact){
 const full=o.g;let n=87;
 for(;n>54;n--){font(n);if(p.measureText(full).width<=638)break}
 text(full,titleEnd,n,ivory,.76,false,642)
 }else{
 const parts=o.g.split(' '),first=parts.shift(),second=parts.join(' ');
 const large=titleEnd>height*.7;
 text(first,titleEnd-(large?105:86),large?108:90,ivory,.74);
 text(second,titleEnd,large?152:123,gold,.9,true)
 }
 who.rows.forEach((l,i)=>text(l,addressed-(who.rows.length-1-i)*who.n,who.n,compact?gold:ivory,1.12,true));
 note.rows.forEach((l,i)=>text(l,notesEnd-(note.rows.length-1-i)*lineH,note.n,ivory,1.26));
 text(o.from,foot,fSize,who.rows.length||note.rows.length?'#f1dcbd':ivory,1.35,false,604);
 p.restore()
}
