// Bản xem trước dùng đúng hình học/token của wireframes.json; đây chưa phải ảnh render từ Figma.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const data=require('./wireframes.json');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const color=k=>data.colors[k]||'transparent';
function render(s){
 const pos=`position:absolute;left:${s.x||0}px;top:${s.y||0}px;width:${s.w}px;height:${s.h}px;`;
 let css=pos,body='';
 if(s.type==='text'){
  css+=`font-size:${s.size}px;font-weight:${s.weight};line-height:${s.size*1.5}px;color:${color(s.color||'ink')};text-align:${(s.align||'LEFT').toLowerCase()};white-space:pre-wrap;overflow:visible;`;
  body=esc(s.text);
 }else if(s.type==='button'||s.type==='input'){
  const dark=['primary','selected'].includes(s.style),nav=s.style==='nav',input=s.type==='input';
  css+=`display:flex;align-items:center;justify-content:${nav||input||s.style==='selected'?'flex-start':'center'};padding:0 12px;background:${color(dark?'primary':nav?'sidebar':input?'page':'surface')};color:${color(dark?'surface':input?'muted':'primary')};border:${nav?'0':'1px solid '+color(input?'line':'primary')};border-radius:3px;font-size:14px;font-weight:${input?400:600};line-height:21px;`;
  body=`<span data-label>${esc(s.text)}</span>`;
 }else if(s.type==='placeholder'){
  css+=`background:${color(s.fill)};border:1px solid ${color('line')};border-radius:3px;overflow:hidden;`;
  body=`<svg width="${s.w}" height="${s.h}" style="position:absolute;inset:0"><path d="M8 8L${s.w-8} ${s.h-8}M${s.w-8} 8L8 ${s.h-8}" stroke="${color('line')}" fill="none"/></svg>`;
  if(s.w>=100)body+=`<span style="position:absolute;left:10px;right:10px;top:${(s.h-42)/2}px;height:42px;font-size:12px;line-height:18px;text-align:center;color:${color('muted')};display:flex;align-items:center;justify-content:center">${esc(s.text)}</span>`;
 }else{
  css+=`background:${color(s.fill)};${s.border?'border:1px solid '+color('line')+';':''}${s.opacity!=null?'opacity:'+s.opacity+';':''}`;
  body=(s.children||[]).map(render).join('');
 }
 return `<div class="node" data-node="${s.id}" data-kind="${s.type}" style="${css}">${body}</div>`;
}
function html(screen){
 const faces=[400,600].map(weight=>fs.readFileSync(path.join(__dirname,'../../client-front-end/node_modules/@fontsource/be-vietnam-pro',weight+'.css'),'utf8').replaceAll("'Be Vietnam Pro'",'Be').replaceAll('./files/','/font/')).join('');
 return `<!doctype html><html><meta charset="utf-8"><title>${esc(screen.key+' '+screen.name)}</title><style>${faces}*{box-sizing:border-box}html,body{margin:0;width:${screen.width}px;height:${screen.height}px;background:${color('page')};font-family:Be,sans-serif}body{overflow:hidden}</style><body>${render(screen.tree)}</body></html>`;
}
function server(){return http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/font/')){
  const name=path.basename(url.pathname);const file=path.join(__dirname,'../../client-front-end/node_modules/@fontsource/be-vietnam-pro/files',name);
  if(!/^be-vietnam-pro-[a-z-]+-(400|600)-normal\.woff2$/.test(name)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
  res.setHeader('Content-Type','font/woff2');return res.end(fs.readFileSync(file));
 }
 const key=url.searchParams.get('screen')||'A01',device=url.searchParams.get('device')||'desktop';
 const screen=data.screens.find(s=>s.key===key&&s.device===device);
 if(!screen){res.writeHead(404);return res.end('Unknown screen');}
 res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html(screen));
});}
if(require.main===module)server().listen(5487,'127.0.0.1',()=>console.log('Wireframe previews: http://127.0.0.1:5487'));
module.exports={html,server,render};
