const fs = require('node:fs');
const path = require('node:path');
const directory = __dirname;
const inventory = JSON.parse(fs.readFileSync(path.join(directory,'inventory.json'),'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(directory,'catalog.json'),'utf8'));
const assetSources = JSON.parse(fs.readFileSync(path.join(directory,'assets.json'),'utf8'));
const assets = {};
for(const asset of Object.values(assetSources))assets[asset.key]={mime:asset.mime,bytes:fs.readFileSync(path.join(directory,'assets',asset.file)).toString('base64')};
const screens = catalog.flatMap(entry=>['desktop','mobile'].map(device=>{
    const screen = JSON.parse(fs.readFileSync(path.join(directory,'screens',entry.key+'-'+device+'.json'),'utf8'));
    delete screen.text; delete screen.sourceRuntimeErrors;
    return screen;
}));
const data={version:2,fileKey:'AVHxdgKfgepM7o7kBjah5d',pageId:inventory.pageId,groups:inventory.groups.map(({frames,...group})=>group),screens,assets};
const counts = {ADMIN:0,STAFF:0,CUSTOMER:0};
const report = {version:2,preparedOn:'2026-11-06',status:'prepared_not_applied_mcp_starter_limit',pairs:screens.length/2,screens:[],assets:Object.keys(assets).length};
for(const screen of screens){
    counts[screen.role]++;
    const layers={frame:0,text:0,svg:0,contentImages:0};let invalidColors=0;
    function visit(node){
        layers[node.type]++;if(node.image)layers.contentImages++;
        const colors=[node.background,node.font?.color,...(node.borders||[]).map(border=>border.color),...(node.gradient?.stops||[]).map(stop=>stop.color)].filter(Boolean);
        for(const color of colors)if(!require('./code.js').validColor(color))invalidColors++;
        for(const child of node.children||[])visit(child);
    }
    screen.tree.forEach(visit);
    if(invalidColors)throw new Error(screen.key+'-'+screen.device+': '+invalidColors+' invalid colors');
    report.screens.push({key:screen.key,role:screen.role,device:screen.device,name:screen.name,existingId:screen.id,width:screen.width,height:screen.height,documentWidth:screen.documentWidth,
        runtimeErrors:screen.runtimeErrors,failedRequests:screen.failedRequests,invalidColors,layers});
}
const payload=JSON.stringify(data).replace(/</g,'\\u003c');
const html=fs.readFileSync(path.join(directory,'ui.template.html'),'utf8').replace('__PAYLOAD__',payload)
    .replaceAll('__PAIRS__',String(screens.length/2)).replace('__COUNTS__',`${counts.ADMIN/2} quản trị viên · ${counts.STAFF/2} nhân viên · ${counts.CUSTOMER/2} khách hàng`);
fs.writeFileSync(path.join(directory,'ui.html'),html);
fs.writeFileSync(path.join(directory,'layouts.json'),JSON.stringify(data));
fs.writeFileSync(path.join(directory,'source-checks.json'),JSON.stringify(report,null,2));
fs.writeFileSync(path.join(directory,'manifest.json'),JSON.stringify({name:'Agri-Mart · Cập nhật giao diện v2',id:'agri-mart-sync-current-v2-local',api:'1.0.0',main:'code.js',ui:'ui.html',editorType:['figma'],documentAccess:'dynamic-page',networkAccess:{allowedDomains:['none']}},null,2));
console.log(JSON.stringify({pairs:report.pairs,roles:counts,assets:report.assets,uiBytes:Buffer.byteLength(html),sourceValid:report.screens.every(s=>!s.runtimeErrors.length&&!s.failedRequests.length&&s.width===s.documentWidth)}));
