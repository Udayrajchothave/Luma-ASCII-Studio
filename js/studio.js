const trail=new Map();let pen=null
const $=id=>document.getElementById(id), paths={
 upload:'M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
 save:'M12 3v13m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 cursor:'M4 3l6 17 2-7 7-2Z M13 13l7 7',pause:'M8 6v12M16 6v12',play:'M6 4v16l13-8Z',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6', replay:'M4 10a8 8 0 1 1 1 7M4 4v6h6M12 8v5l3 2',
 burst:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3M11 12h2',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',swap:'M3 8h17l-4-4M21 16H4l4 4',
 drift:'M2 8q5-5 10-1t10-1M2 13q5-5 10-1t10-1M2 18q5-5 10-1t10-1',
 orbit:'M19 5a9 9 0 1 0 1 12M2 18C-2 14 21 1 22 6S3 22 2 18Z',
 pulse:'M1 12h5l4-9 4 18 4-9h5',close:'M6 6l12 12M6 18 18 6'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" style="'+(k==='pause'?'stroke-width:4':k==='play'?'fill:currentColor':'')+'"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>{e.insertAdjacentHTML('afterbegin',icon(e.dataset.i));if(e.title)e.ariaLabel=e.title})
const logo=$('logo').getContext('2d')
logo.fillStyle='#ffbd59'
for(let i=0;i<60;i++){let a=i*2.4,r=5.9*Math.sqrt(i);logo.beginPath();logo.arc(50+r*Math.cos(a),50+r*Math.sin(a),5.6-i*.052,0,7);logo.fill()}
const view=$('view'),ctx=view.getContext('2d',{alpha:false}),sample=document.createElement('canvas'),sc=sample.getContext('2d',{willReadFrequently:true}),atlas=document.createElement('canvas'),ac=atlas.getContext('2d')
const opts={},defaults={}, palette=[['White','#fffaf4'],['Amber','#ffb347'],['Aqua','#42dfef'],['Iris','#a68bff'],['Rose','#ff619b'],['Mint','#59edaa']]
let media,video=false,demo=true,mode='drift',playing=true,t=0,start=-10,fly=-10,seed=1,points=[],W,H,ratio,sw,sh,x0,y0,sx,sy,dirty=true,atlasDirty=true,last=0,lastFrame=-1,noticeTimer,sourceUrl,request=0
function tell(msg){$('notice').hidden=false;$('notice').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3500)}
function color(hex,title,el){opts.color=hex;$('colour').textContent=title;for(const b of $('colors').children)b.classList.toggle('on',b===el);atlasDirty=true}
for(const [title,hex] of palette){let b=document.createElement('button');b.title=b.ariaLabel=title;b.style.background=hex;b.onclick=()=>color(hex,title,b);$('colors').insertBefore(b,$('custom').parentElement)}
$('custom').oninput=e=>color(e.target.value,e.target.value,e.target.parentElement)
for(const [key,label,min,max,step,val,unit] of [['density','Columns',40,260,1,142,''],['size','Contrast',50,220,1,125,'%'],['glow','Brightness',-45,45,1,4,'%'],['speed','Speed',.2,2,.1,1,'×']]){
let d=document.createElement('div');d.className='slider';d.innerHTML='<div class="row"><label for="'+key+'">'+label+'</label><output></output></div><input type="range" id="'+key+'">'
$(key==='speed'?'motion':'appearance').append(d);let el=$(key);Object.assign(el,{min,max,step});defaults[key]=val
el.oninput=()=>{opts[key]=+el.value;el.style.setProperty('--p',100*(opts[key]-min)/(max-min)+'%');d.querySelector('output').textContent=opts[key].toFixed(step===1?0:1)+unit;if(key==='density')dirty=true;else if(key==='speed'){if(video&&demo)media.playbackRate=opts.speed}else atlasDirty=true}}
for(const el of $('modes').children)el.onclick=()=>{mode=el.dataset.i;for(const b of $('modes').children)b.classList.toggle('on',el===b)}
$('reset').onclick=()=>{for(let k in defaults){$(k).value=defaults[k];$(k).oninput()}$('colors').firstElementChild.click();$('modes').firstElementChild.click();trail.clear();release();start=fly=-10}
$('reset').click()

// Resize the display canvas without changing the dimensions of an active recording.
function resize(){if(recording)return;ratio=Math.min(2,1600/view.clientWidth,1400/view.clientHeight);W=view.width=Math.round(view.clientWidth*ratio);H=view.height=Math.round(view.clientHeight*ratio);dirty=atlasDirty=true}
let recording=false
new ResizeObserver(resize).observe(view);resize()
let g,style=0,s,previouslyMoving=true

// Sample the current frame, advance the cursor trail and paint the ASCII canvas.
function draw(now){
 requestAnimationFrame(draw)
 if(!media||!W||!H||now-last<16)return
 const dt=Math.min(.06,(now-last)/1000);last=now
 if(playing)t+=dt*(video&&!demo?1:opts.speed)
 const next=['drift','orbit','pulse'].indexOf(mode)
 if(next!==style){style=next;dirty=true}
 const moving=!!(trail.size||t-start<1.9||t-fly<2.6)
 if(!moving&&!previouslyMoving&&!dirty&&!atlasDirty&&!video&&!recording)return
 previouslyMoving=moving
 if(dirty){trail.clear();release()}
 if(dirty||atlasDirty){
 let w=video?media.videoWidth:media.naturalWidth,h=video?media.videoHeight:media.naturalHeight
 let side=Math.min(W*.97,H*.83*w/h)
 g=grid(side,side*h/w,w,h,Math.min(opts.density, Math.max(1,Math.floor(340*w/h))))
 g.left+=(W-side)/2;g.top+=Math.max(0,H*.46-side*h/w/2)
 s=glyphs(atlas,g,style,opts.color);lastFrame=-1;dirty=atlasDirty=false
 }
 if(lastFrame<0||video&&Math.abs(media.currentTime-lastFrame)>.025){
 points=readGrid(sample,media,g,opts.size,opts.glow,style)
 $('count').textContent=points.length.toLocaleString('en-US')+' symbols';lastFrame=video?media.currentTime:0
 }
 updateTrail(now,dt)
 let f=Math.max(0,1-(t-start)/1.9)**3+(t-fly<2.6?Math.sin((t-fly)/2.6*Math.PI)**2:0)
 paint(ctx,atlas,s,points,f||trail.size?({x,y,key})=>{
 const v=trail.get(key)
 if(f){const a=Math.sin(x*34.71+y*21.31)*6653;x+=W*f*Math.cos(a)*.55;y+=H*f*Math.sin(a)*.55}
 return v?{x:x+v.dx,y:y+v.dy}:{x,y}
 }:null)
}
requestAnimationFrame(draw)
// The cursor picks up only the grid cells it crosses. The keys stay
// stable when a video frame changes the glyph at a given location.
function release(){pen=null}
function trace(x,y,now){
 if(!g)return
 const prev=pen
 pen={x,y,now}
 if(!prev||now-prev.now>120)return
 const dx=x-prev.x,dy=y-prev.y
 const steps=Math.ceil(Math.max(Math.abs(dx/g.cw),Math.abs(dy/g.ch))*2)
 if(!steps)return
 for(let i=0;i<=steps;i++){
  const col=Math.floor((prev.x+dx*i/steps-g.left)/g.cw)
  const row=Math.floor((prev.y+dy*i/steps-g.top)/g.ch)
  if(col<0||row<0||col>=g.cols||row>=g.rows)continue
  const key=row*g.cols+col
  let v=trail.get(key)
  if(!v){v={x:g.left+(col+.5)*g.cw,y:g.top+(row+.5)*g.ch,dx:0,dy:0};trail.set(key,v)}
  v.time=now;v.tx=x;v.ty=y
 }
 for(const v of trail.values())if(now-v.time<115){v.tx=x;v.ty=y}
}
function updateTrail(now,dt){
 for(const [key,v] of trail){
  const age=now-v.time,follow=age<=115
  let dx=v.tx-v.x,dy=v.ty-v.y
  const limit=Math.min(1,6*g.cw/Math.max(1,Math.hypot(dx,dy)))
  const k=1-Math.exp(-(follow?25:12)*dt)
  v.dx+=((follow?dx*limit:0)-v.dx)*k
  v.dy+=((follow?dy*limit:0)-v.dy)*k
  if(age>650||(!follow&&Math.abs(v.dx)+Math.abs(v.dy)<.1))trail.delete(key)
 }
}
function point(e){
 const r=view.getBoundingClientRect()
 for(const p of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){
  trace((p.clientX-r.left)*W/r.width,(p.clientY-r.top)*H/r.height,performance.now())
 }
}
view.onpointermove=view.onpointerdown=point
view.onpointerleave=view.onpointercancel=view.onpointerup=release
if(matchMedia('(pointer:coarse)').matches)$('tip').lastChild.textContent='Drag to pull symbols along your path'
function play(on){playing=on;$('pause').innerHTML=icon(on?'pause':'play');$('pause').ariaLabel=$('pause').title=on?'Pause':'Play';$('live').textContent=on?'LIVE':'PAUSED';if(video){if(on)media.play().catch(()=>tell('Press play to start the video'));else media.pause()}}
$('pause').onclick=()=>play(!playing)
$('burst').onclick=()=>{play(true);fly=t;start=-10}
$('replay').onclick=()=>{if(video)media.currentTime=0;play(true);start=t;fly=-10}
$('expand').onclick=()=>$('stage').classList.toggle('full')
document.onkeydown=e=>{if(e.key==='Escape')$('stage').classList.remove('full');if(e.code==='Space'&&e.target===document.body){e.preventDefault();play(!playing)}}

// Change only the uploaded video playback rate.
function setClipRate(rate){
 const slider=$('clipSpeed')
 slider.value=rate
 const value=Number(slider.value)
 slider.style.setProperty('--p',100*(value-Number(slider.min))/(Number(slider.max)-Number(slider.min))+'%')
 slider.setAttribute('aria-valuetext',value+' times normal speed')
 $('rateValue').textContent=value+'×'
 if(video&&!demo)media.playbackRate=value
}
$('clipSpeed').oninput=e=>setClipRate(e.target.value)
$('normalRate').onclick=()=>setClipRate(1)
$('reset').addEventListener('click',()=>setClipRate(1))

// Accept a local File or fall back to the bundled eye animation.
function load(f){
 const id=++request,isVideo=!f||f.type.startsWith('video/'),src=f?URL.createObjectURL(f):'assets/eyes.webm',m=isVideo?document.createElement('video'):new Image()
 if(isVideo){m.muted=true;m.loop=true;m.playsInline=true}
 m.onerror=()=>{if(f)URL.revokeObjectURL(src);tell('Could not open this file. Try a JPG, PNG, MP4 or WebM.')}
 m[isVideo?'onloadeddata':'onload']=()=>{
 m.onloadeddata=null;if(id!==request){if(f)URL.revokeObjectURL(src);return}
 if(video)media.pause();if(sourceUrl)URL.revokeObjectURL(sourceUrl)
 media=m;video=!!isVideo;demo=!f;sourceUrl=f?src:null;dirty=true;start=f?t-.24:-10;fly=-10
 $('name').textContent=f?f.name:'Eyes.webm'
 let w=video?m.videoWidth:m.naturalWidth,h=video?m.videoHeight:m.naturalHeight,s=Math.min(w,h)
 $('meta').textContent=(demo?'Demo video':video?'Video':'Image')+' · '+w+' × '+h
 let c=$('thumb').getContext('2d');c.clearRect(0,0,100,100);c.drawImage(m,(w-s)/2,(h-s)/2,s,s,0,0,100,100)
 const uploadedVideo=video&&!demo
 $('ratePanel').hidden=!uploadedVideo
 $('ratePanel').parentElement.classList.toggle('withRate',uploadedVideo)
 $('stage').classList.toggle('withRate',uploadedVideo)
 $('motion').hidden=uploadedVideo
 if(uploadedVideo)setClipRate(1)
 else if(video)m.playbackRate=opts.speed
 play(true)}
 m.src=src
}
load()
$('file').onchange=e=>{if(e.target.files[0])load(e.target.files[0]);e.target.value=''}
$('upload').onclick=()=>$('file').click()
document.ondragover=e=>{e.preventDefault();document.body.classList.add('over')}
document.ondragleave=()=>document.body.classList.remove('over')
document.ondrop=e=>{e.preventDefault();document.body.classList.remove('over');if(e.dataTransfer.files.length)load(e.dataTransfer.files[0])}
$('closeBtn').onclick=()=>$('modal').close()
function menu(title,desc,items){
 $('heading').textContent=title;$('desc').textContent=desc;$('actions').replaceChildren()
 for(let [label,fn] of items){let b=document.createElement('button');b.textContent=label;b.className='outline';b.onclick=()=>{$('modal').close();fn()};$('actions').append(b)}
 $('modal').showModal()
}
$('swap').onclick=()=>menu('Source','Images and videos are processed locally in your browser.',[['Upload image or video',()=>$('file').click()],['Use eye video',()=>load()]])
function save(blob,extension){
 if(!blob?.size)return tell('Export failed. Please try again.')
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Luma-'+Date.now()+'.'+extension;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
let recorder

// Capture the canvas for up to ten seconds. Audio is excluded.
function record(){
 let chunks=[],stream
 try{
 stream=view.captureStream(30);recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:9000000})
 recorder.ondataavailable=e=>chunks.push(e.data)
 let elapsed=0
 recorder.onstop=()=>{clearInterval(recording);recording=false;stream.getTracks().forEach(track=>track.stop());$('exportBtn').innerHTML=icon('save')+'Export';save(new Blob(chunks,{type:'video/webm'}),'webm');resize()}
 recorder.start();play(true);$('exportBtn').textContent='Stop · 0s'
 recording=setInterval(()=>{elapsed++;$('exportBtn').textContent='Stop · '+elapsed+'s';if(elapsed===10)recorder.stop()},1000)
 }catch{stream?.getTracks().forEach(track=>track.stop());tell('WebM recording is unavailable in this browser. Try Chrome.')}
}
$('exportBtn').onclick=()=>{
 if(recording){if(recorder.state==='recording')recorder.stop();return}
 menu('Export artwork',W+' × '+H+' pixels. Save the current frame or record up to 10 seconds of live animation without audio.',[['Save image · PNG',()=>view.toBlob(blob=>save(blob,'png'))],['Start recording · WebM',record]])}
