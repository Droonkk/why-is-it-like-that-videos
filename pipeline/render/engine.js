// Shared Shorts engine: timing, captions, brand corner, rendering.
// A video page defines LINES ([sentence, scene, options]), KEYS (words to highlight) and DRAW (scene functions), then calls boot().
const CX=540,W=1080,H=1920,Y='#ffd21f',INK='#0f141c',RED='#e63b2e';
const cv=document.getElementById('c'),x=cv.getContext('2d');

// ---- helpers ----
const ease=p=>p<0?0:p>1?1:p*p*(3-2*p);
const rr=(X,Yy,w,h,r)=>{x.beginPath();x.roundRect(X,Yy,w,h,r)};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const dots=[];for(let i=0;i<120;i++)dots.push([rnd(),rnd(),rnd()]);
function label(txt,X,Yy,col=Y,size=46,align='center'){
 x.font=`${size}px Anton`;x.textAlign=align;x.textBaseline='middle';
 x.lineWidth=10;x.strokeStyle=INK;x.lineJoin='round';x.strokeText(txt,X,Yy);
 x.fillStyle=col;x.fillText(txt,X,Yy);
}
function bgDiagram(T){
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#13202f');g.addColorStop(1,'#0b1119');
 x.fillStyle=g;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=2;
 for(let i=0;i<=W;i+=90){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}
 for(let j=0;j<=H;j+=90){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}
}
function sky(X,Yy,w,h,T){
 const g=x.createLinearGradient(0,Yy,0,Yy+h);g.addColorStop(0,'#2f86d1');g.addColorStop(.7,'#9fd3f5');g.addColorStop(1,'#e8f5ff');
 x.fillStyle=g;x.fillRect(X,Yy,w,h);
 const off=(T*40)%600;
 x.fillStyle='rgba(255,255,255,.95)';
 for(let k=-1;k<3;k++){
  const cx=X+k*600-off+300;
  [[0,0,170,50],[110,-25,120,45],[-120,10,140,40],[220,20,160,38]].forEach(([a,b,rx,ry])=>{x.beginPath();x.ellipse(cx+a,Yy+h*.8+b,rx,ry,0,0,7);x.fill()});
 }
}

function boot(LINES,KEYS,DRAW){
// ---- timing: words -> chunks -> scenes ----
const words=[];let t=0.15;
const VT=window.VOICE_TIMING;
LINES.forEach((L,li)=>{
 const ws=L[0].split(' ');
 if(VT){
  // spread the line's real spoken time over its words, by length
  const wt=ws.map(w=>w.replace(/[^a-z0-9]/gi,'').length+2+(/,$/.test(w)?3:0));
  const sum=wt.reduce((a,b)=>a+b,0);let c=VT[li][0];
  ws.forEach((w,i)=>{const d=(VT[li][1]-VT[li][0])*wt[i]/sum;words.push({w,li,s:c,e:c+d});c+=d});
  t=VT[li][1];return;
 }
 ws.forEach((w,wi)=>{
  const letters=w.replace(/[^a-z]/gi,'').length;
  const d=0.2+0.026*letters;
  words.push({w,li,s:t,e:t+d});
  t+=d;
  if(/[,]$/.test(w))t+=0.14;
 });
 t+=0.32;
});
const TOTAL=VT?t+0.45:t;
const chunks=[];
LINES.forEach((L,li)=>{
 const ws=words.filter(o=>o.li===li);
 let i=0;
 while(i<ws.length){
  let n=Math.min(4,ws.length-i);
  if(ws.length-i-n===1)n=3;
  const g=ws.slice(i,i+n);
  // break chunk after a comma
  const ci=g.findIndex(o=>/,$/.test(o.w));
  const gg=ci>=0&&ci<g.length-1?g.slice(0,ci+1):g;
  chunks.push({words:gg,s:gg[0].s,e:gg[gg.length-1].e});
  i+=gg.length;
 }
});
chunks.forEach((c,i)=>{c.e=i<chunks.length-1?chunks[i+1].s:TOTAL});
const scenes=[];
LINES.forEach((L,li)=>{
 const ws=words.filter(o=>o.li===li);
 const s=li===0?0:ws[0].s-0.15,e=li===LINES.length-1?TOTAL:words.find(o=>o.li===li+1).s-0.15;
 const last=scenes[scenes.length-1];
 if(last&&last.type===L[1]&&JSON.stringify(last.o)===JSON.stringify(L[2]))last.e=e;
 else scenes.push({type:L[1],o:L[2],s,e});
});
window.TOTAL=TOTAL;window.CHUNKS=chunks;

// ---- captions ----
function caption(T){
 const c=chunks.find(c=>T>=c.s&&T<c.e);if(!c)return;
 const ws=c.words.map(o=>o.w.toUpperCase());
 const keyIdx=c.words.findIndex(o=>KEYS.includes(o.w.toLowerCase().replace(/[^a-z]/g,'')));
 const size=104;x.font=`${size}px Anton`;x.textBaseline='middle';x.textAlign='left';
 const sp=x.measureText(' ').width;
 // wrap
 const lines=[[]];let lw=0;
 ws.forEach((w,i)=>{const ww=x.measureText(w).width;if(lw+ww>900&&lines[lines.length-1].length){lines.push([]);lw=0}lines[lines.length-1].push(i);lw+=ww+sp});
 const pop=Math.min(1,(T-c.s)/0.12);const sc=0.85+0.15*pop;
 const baseY=1390-(lines.length-1)*60;
 x.save();x.translate(CX,baseY);x.scale(sc,sc);x.translate(-CX,-baseY);
 lines.forEach((ln,li)=>{
  const total=ln.reduce((a,i)=>a+x.measureText(ws[i]).width,0)+sp*(ln.length-1);
  let cx=CX-total/2;const cy=baseY+li*120;
  ln.forEach(i=>{
   const w=ws[i],ww=x.measureText(w).width;
   const spoken=T>=c.words[i].s;
   if(i===keyIdx){x.fillStyle=Y;rr(cx-14,cy-62,ww+28,124,10);x.fill();x.fillStyle=INK;x.fillText(w,cx,cy+4)}
   else{x.lineWidth=16;x.lineJoin='round';x.strokeStyle=INK;x.strokeText(w,cx,cy+4);x.fillStyle=spoken?'#fff':'rgba(255,255,255,.55)';x.fillText(w,cx,cy+4)}
   cx+=ww+sp;
  });
 });
 x.restore();
}
function brand(){
 x.save();x.translate(110,150);
 x.fillStyle=INK;x.beginPath();x.arc(0,0,52,0,7);x.fill();
 x.rotate(Math.PI/4);x.fillStyle=Y;rr(-30,-30,60,60,6);x.fill();x.rotate(-Math.PI/4);
 x.fillStyle=INK;x.font='46px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText('?',0,3);
 x.restore();
 label('WHY IS IT LIKE THAT?',185,152,'#fff',48,'left');
}

window.render=T=>{
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
 const s=scenes.find(s=>T>=s.s&&T<s.e)||scenes[scenes.length-1];
 const lt=T-s.s,dur=s.e-s.s;
 const intro=Math.min(1,lt/0.25);
 x.save();const z=1.04-0.04*ease(intro);x.translate(CX,H/2);x.scale(z,z);x.translate(-CX,-H/2);
 DRAW[s.type](T,lt/dur,s.o,dur,lt);
 x.restore();
 // bottom shade for captions + UI
 const g=x.createLinearGradient(0,1150,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.35,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,.8)');
 x.fillStyle=g;x.fillRect(0,1150,W,H-1150);
 brand();
 caption(T);
 return cv.toDataURL('image/jpeg',.9);
};
window.ready=document.fonts.load('104px Anton').then(()=>true);
}
