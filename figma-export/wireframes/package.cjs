// Bản xem trước độc lập, không cần backend và không sử dụng ảnh chụp toàn UI làm layer Figma.
const fs=require('node:fs'),path=require('node:path');
const data=require('./wireframes.json'),{render}=require('./preview.cjs');
const root=__dirname,fontRoot=path.join(root,'../../client-front-end/node_modules/@fontsource/be-vietnam-pro');
const fontCss=[400,600].map(weight=>fs.readFileSync(path.join(fontRoot,weight+'.css'),'utf8').replaceAll("'Be Vietnam Pro'",'Be').replace(/url\(\.\/files\/([^)]+)\)/g,(_,file)=>'url(data:font/'+(file.endsWith('woff2')?'woff2':'woff')+';base64,'+fs.readFileSync(path.join(fontRoot,'files',file)).toString('base64')+')')).join('');
const gallery=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agri-Mart · Bộ phác thảo đơn giản</title>
<style>body{margin:0;background:#cdd5ce;color:#24312a;font:15px/1.6 system-ui,sans-serif}header{padding:20px 32px;background:#202923;color:white}h1{font-size:22px;margin:0 0 6px}p{margin:6px 0}nav{display:flex;gap:12px;flex-wrap:wrap;margin-top:16px}select{padding:9px;max-width:100%;font:inherit}main{padding:24px}section{margin:0 auto 40px;max-width:1440px}h2{font-size:17px;font-weight:500}iframe{border:0;display:block;transform-origin:top left;background:white}#phone{margin:auto}</style>
<header><h1>Agri-Mart · Phác thảo đơn giản</h1><p>59 cặp màn · Máy tính 1440px ở trên / Điện thoại 390px ở dưới</p><p>Đây là bản xem trước bố cục nguồn; chưa phải ảnh render từ Figma. Plugin tạo page mới và giữ nguyên thiết kế cũ.</p>
<nav><select id="role"><option value="ADMIN">Quản trị viên</option><option value="STAFF">Nhân viên</option><option value="CUSTOMER">Khách hàng</option></select><select id="screen"></select></nav></header>
<main><section><h2 id="desktop-title"></h2><div id="desktop"><iframe title="Máy tính"></iframe></div></section><section><h2 id="mobile-title"></h2><div id="phone"><iframe title="Điện thoại"></iframe></div></section></main>
<script>const data=${JSON.stringify(data).replace(/</g,'\\u003c')};const fontCss=${JSON.stringify(fontCss)};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');const color=k=>data.colors[k]||'transparent';const render=${render.toString()};
const role=document.getElementById('role'),picker=document.getElementById('screen');
function populate(){picker.innerHTML=data.screens.filter(s=>s.role===role.value&&s.device==='desktop').map(s=>'<option value="'+s.key+'">'+s.key+' · '+s.name+'</option>').join('');show();}
function show(){for(const device of ['desktop','mobile']){const s=data.screens.find(s=>s.key===picker.value&&s.device===device);const slot=document.getElementById(device==='desktop'?'desktop':'phone'),frame=slot.querySelector('iframe');const scale=Math.min(1,(innerWidth-48)/s.width);slot.style.width=s.width*scale+'px';slot.style.height=s.height*scale+'px';frame.width=s.width;frame.height=s.height;frame.style.transform='scale('+scale+')';frame.srcdoc='<!doctype html><meta charset="utf-8"><style>'+fontCss+'*{box-sizing:border-box}body{margin:0;font-family:Be,sans-serif;width:'+s.width+'px;height:'+s.height+'px;overflow:hidden}</style>'+render(s.tree);document.getElementById(device+'-title').textContent=s.key+' · '+s.name+' · '+(device==='desktop'?'Máy tính':'Điện thoại');}}
role.onchange=populate;picker.onchange=show;onresize=show;populate();</script></html>`;
fs.writeFileSync(path.join(root,'xem-truoc.html'),gallery);
const checks=JSON.parse(fs.readFileSync(path.join(root,'source-checks.json'),'utf8'));
if(checks.screens.length!==118||checks.screens.some(s=>s.errors.length))throw Error('Bản xem trước chưa đạt kiểm tra');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
if(manifest.name!=='Agri-Mart · Phác thảo đơn giản')throw Error('Sai plugin');
const state={task:'wireframes-2026-11-12',fileKey:data.fileKey,sessionId:'63142d22-a168-4dcb-a00b-baafb8feed14',
 status:'prepared_offline_plugin_not_applied',reason:'Figma MCP Starter call limit',libraryDiscovery:'blocked_by_mcp_limit_not_assumed_empty',
 pageName:data.pageName,pairs:59,screens:118,roles:{ADMIN:14,STAFF:25,CUSTOMER:20},
 colors:data.colors,font:data.font,previewTextOverflow:0,mockTests:7,
 nativeRenderVerified:false,existingDesignsMutatedByAgent:false,
 assets:{newLocalTokens:true,newReusableControls:true,rasterUiLayers:0},
 appliedNodeIds:[],pendingValidation:['Run plugin in Figma; inspect new page at normal scale; download result JSON.']};
fs.writeFileSync(path.join(root,'validation.json'),JSON.stringify(state,null,2));
console.log(JSON.stringify({galleryBytes:Buffer.byteLength(gallery),pairs:59,status:state.status}));
