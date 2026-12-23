// usage: node render.js page.html out.mp4 [--preview t1,t2,...]   (env VOICE=prefix uses prefix.wav + prefix.json)
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');const path=require('path');
(async()=>{
 const [,,page,out,flag,times]=process.argv;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:+(process.env.VW||1080),height:+(process.env.VH||1920)}});
 const errs=[];const V=process.env.VOICE;if(V)await p.addInitScript(`window.VOICE_TIMING=${fs.readFileSync(V+'.json','utf8')}`);p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(page));await p.evaluate(()=>window.ready);
 const total=await p.evaluate(()=>window.TOTAL);console.log('duration',total.toFixed(2),'s');
 if(flag==='--preview'){
  for(const t of times.split(',')){const d=await p.evaluate(t=>render(+t),t);fs.writeFileSync(`${out}-${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
 }else{
  const fps=+(process.env.FPS||30),n=Math.ceil(total*fps);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-',...(V?['-i',V+'.wav','-af','apad','-ar','48000','-ac','2']:['-f','lavfi','-i','anullsrc=r=48000:cl=stereo']),'-shortest','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
  for(let i=0;i<n;i++){const d=await p.evaluate(t=>render(t),i/fps);if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('frames',n);
 }
 console.log('errors',errs);await b.close();
})();
