// A shared, adaptive palette keeps the paper colour stable through the animation.
function gifWriter(w,h){
 let bytes=[],lut,palette,previous,dict=new Int32Array(4096*256);
 function byte(n){bytes.push(n&255)}
 function short(n){byte(n);byte(n>>8)}
 function ascii(s){for(let c of s)byte(c.charCodeAt(0))}
 function index(d,i){return (d[i]>>3)*1024+(d[i+1]>>3)*32+(d[i+2]>>3)}
 function init(d){
 let counts=new Uint32Array(32768);
 for(let i=0;i<d.length;i+=4)counts[index(d,i)]++;
 let cells=[];
 counts.forEach((v,i)=>{if(v)cells.push([8*(i>>10)+4,8*(i>>5&31)+4,8*(i&31)+4,v])});
 function box(c){
 let range=-1,axis=0;
 for(let k=0;k<3;k++){let lo=256,hi=0;for(let rgb of c){lo=Math.min(lo,rgb[k]);hi=Math.max(hi,rgb[k])}if(hi-lo>range){range=hi-lo;axis=k}}
 let count=c.reduce((v,it)=>v+Math.sqrt(it[3]),0);
 return {c,count,axis,score:range*count**.45}
 }
 let boxes=[box(cells)];
 while(boxes.length<255){
 boxes.sort((a,b)=>b.score-a.score);if(!boxes[0].score)break;
 let {c,axis,count}=boxes.shift();c.sort((a,b)=>a[axis]-b[axis]);
 let k=0,n=0;while(n<count/2&&k<c.length-1)n+=Math.sqrt(c[k++][3]);
 boxes.push(box(c.slice(0,k)),box(c.slice(k)))
 }
 palette=boxes.map(({c})=>[0,1,2].map(k=>Math.round(c.reduce((n,col)=>n+col[k]*col[3],0)/c.reduce((n,col)=>n+col[3],0))));
 lut=new Uint8Array(32768);
 for(let i=0;i<32768;i++){
 let r=8*(i>>10)+4,g=8*(i>>5&31)+4,b=8*(i&31)+4,best=Infinity;
 for(let j=0;j<palette.length;j++){let v=palette[j],dist=2*(r-v[0])**2+3*(g-v[1])**2+(b-v[2])**2;
 if(dist<best){best=dist;lut[i]=j}}
 }
 ascii('GIF89a');short(w);short(h);byte(247);short(0);
 for(let i=0;i<256;i++)for(let v of palette[i]||[0,0,0])byte(v)
 }
 function push(d,delay){
 if(!lut)init(d);
 let idx=new Uint8Array(w*h),x0=w,x1=0,y0=h,y1=0;
 for(let i=0;i<idx.length;i++){
 idx[i]=lut[index(d,i*4)];if(previous&&idx[i]!==previous[i]){let a=palette[previous[i]],b=palette[idx[i]];if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<=18)idx[i]=previous[i]}
 if(!previous||previous[i]!==idx[i]){
 let x=i%w,y=i/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y
 }}
 if(x0>x1)x0=x1=y0=y1=0;
 byte(33);byte(249);byte(4);byte(5);short(delay);byte(255);byte(0);
 byte(44);short(x0);short(y0);short(x1-x0+1);short(y1-y0+1);byte(0);byte(8);
 let next=258,bits=9,buff=0,len=0,chunk=[];
 function flush(){if(chunk.length){byte(chunk.length);bytes.push(...chunk);chunk=[]}}
 function code(v){buff|=v<<len;len+=bits;while(len>=8){chunk.push(buff&255);if(chunk.length===255)flush();buff>>>=8;len-=8}}
 dict.fill(0);code(256);let prefix=-1;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 let i=y*w+x,z=previous&&previous[i]===idx[i]?255:idx[i];
 if(prefix<0){prefix=z;continue}
 let key=prefix*256+z;
 if(dict[key]){prefix=dict[key];continue}
 code(prefix);
 if(next===(1<<bits)&&bits<12)bits++;
 if(next<4096){dict[key]=next++}else{code(256);bits=9;next=258;dict.fill(0)}
 prefix=z
 }
 code(prefix);if(next===(1<<bits)&&bits<12)bits++;code(257);if(len)chunk.push(buff&255);flush();byte(0);previous=idx
 }
 return {push,end:()=>new Uint8Array([...bytes,59])}
}
async function gif(render,canvas,progress=async()=>{}){
 const {width:w,height:h}=canvas,writer=gifWriter(w,h),p=canvas.getContext('2d',{willReadFrequently:true});
 for(let i=0;i<=26;i++){
 render(canvas,i/26);writer.push(p.getImageData(0,0,w,h).data,i===0?25:14);await progress((i+1)/27)
 }
 return writer.end()
}
function base64(data){
 let s='';for(let i=0;i<data.length;i+=24576)s+=btoa(String.fromCharCode(...data.subarray(i,i+24576)));return s
}
function email(o,bytes){
 const encode=s=>base64(new TextEncoder().encode(s)),wrap=s=>s.match(/.{1,76}/g).join('\r\n');
 const plain=o.g+(o.who?', '+o.who:'')+'!',txt=[plain,hello(o),o.note,o.from].filter(Boolean).join('\r\n\r\n');
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let blocks=[''];for(let ch of plain){if(encode(blocks.at(-1)+ch).length>52)blocks.push('');blocks[blocks.length-1]+=ch}
 const header=blocks.map(x=>'=?UTF-8?B?'+encode(x)+'?=').join('\r\n ');
 const html='<!doctype html><html><body style="margin:0;padding:12px"><table role="presentation" align="center" width="100%" style="max-width:540px"><tr><td align="center"><img src="cid:winter-card@local.invalid" width="540" style="width:100%;max-width:540px;height:auto;display:block" alt="'+esc([plain,addressee(o),hello(o),o.note,o.from].filter(Boolean).join(' '))+'"></td></tr></table></body></html>';
 return ['X-Unsent: 1','Subject: '+header,'Date: '+new Date().toUTCString(),'MIME-Version: 1.0','Content-Type: multipart/alternative; boundary="ucl-card-alt"','','--ucl-card-alt','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap(encode(txt)),'--ucl-card-alt','Content-Type: multipart/related; boundary="ucl-card-parts"','','--ucl-card-parts','Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',wrap(encode(html)),'--ucl-card-parts','Content-Type: image/gif; name="Winter.gif"','Content-Transfer-Encoding: base64','Content-ID: <winter-card@local.invalid>','Content-Disposition: inline; filename="Winter.gif"','',wrap(base64(bytes)),'--ucl-card-parts--','--ucl-card-alt--',''].join('\r\n')
}
