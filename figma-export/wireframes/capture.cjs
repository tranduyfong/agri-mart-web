const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const WebSocket=require('../../back-end/node_modules/ws');
const data=require('./wireframes.json');
const {server}=require('./preview.cjs');
const root=__dirname,delay=ms=>new Promise(r=>setTimeout(r,ms));
let browser,socket,seq=0,pending=new Map();
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
const evaluate=async expression=>{
 const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
 return r.result.value;
};
const app=server();
(async()=>{
 await new Promise(r=>app.listen(5487,'127.0.0.1',r));
 try{
  browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--no-sandbox','--disable-gpu-sandbox','--disable-gpu','--no-first-run','--remote-debugging-port=9389','--user-data-dir='+path.join(root,'edge'),'about:blank'],{windowsHide:true,stdio:'ignore'});
  let targets;
  for(let i=0;i<80;i++){
   try{targets=await(await fetch('http://127.0.0.1:9389/json/list')).json();if(targets.some(t=>t.type==='page'))break;}catch{}
   await delay(100);
  }
  if(!targets)throw Error('Cannot start preview browser');
  socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>socket.once('open',r));
  socket.on('message',raw=>{const m=JSON.parse(raw);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(p)m.error?p.reject(m.error):p.resolve(m.result);}});
  await send('Page.enable');
  const checks=[];
  for(const screen of data.screens){
   await send('Emulation.setDeviceMetricsOverride',{width:screen.width,height:screen.height,deviceScaleFactor:1,mobile:false});
   await send('Page.navigate',{url:'http://127.0.0.1:5487/?screen='+screen.key+'&device='+screen.device});
   for(let i=0;i<60;i++){if(await evaluate('document.readyState === "complete" && !!document.querySelector("[data-node]")'))break;await delay(50);}
   await evaluate('document.fonts.ready.then(()=>true)');
   const check=await evaluate(`(()=>{
     const errors=[]; const texts=[...document.querySelectorAll('[data-kind="text"], [data-label]')];
     for(const el of texts){const range=document.createRange();range.selectNodeContents(el);const r=range.getBoundingClientRect(),b=el.getBoundingClientRect();
       if(r.width>b.width+1 || r.height>b.height+1)errors.push({id:el.dataset.node||el.parentElement.dataset.node,text:el.textContent,w:b.width,h:b.height,textW:r.width,textH:r.height});}
     return {errors,font:getComputedStyle(document.body).fontFamily,width:document.documentElement.clientWidth};
   })()`);
   checks.push({key:screen.key,device:screen.device,...check});
   if(check.errors.length)console.log('Text overflow '+screen.key+'/'+screen.device+': '+JSON.stringify(check.errors));
   if(['A01','S02','C01','C03','C09','S23','C20','A07','S18','C17'].includes(screen.key)){
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
    fs.writeFileSync(path.join(root,'previews',screen.key+'-'+screen.device+'.png'),Buffer.from(shot.data,'base64'));
   }
  }
  fs.writeFileSync(path.join(root,'source-checks.json'),JSON.stringify({status:'local_wireframe_preview_not_figma_render',screens:checks},null,2));
  console.log(JSON.stringify({screens:checks.length,textOverflow:checks.reduce((n,s)=>n+s.errors.length,0),font:'Be Vietnam Pro'}));
 }finally{
  if(socket){try{await send('Browser.close');}catch{}socket.close();}
  if(browser&&!browser.killed)browser.kill();app.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1;app.close();});
