const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { inspect, sync, flowLayout, gradientPaint, validColor } = require('./code.js');
const data = JSON.parse(fs.readFileSync(__dirname+'/layouts.json','utf8'));
const inventory = JSON.parse(fs.readFileSync(__dirname+'/inventory.json','utf8'));

// Mô phỏng phần Plugin API cần dùng để kiểm tra giữ dữ liệu và khôi phục khi lỗi.
function fixture(options={}) {
    const nodes=new Map(),loaded=new Set(),styles=new Map(),variables=[],collections=[];let next=800000,failSvg=options.failSvg||false,failCommit=options.failCommit||false;
    function node(type,id=String(next++)) {
        const n={type,id,name:id,parent:null,children:[],x:0,y:0,width:100,height:100,fills:[],visible:true,layoutMode:'NONE',fontName:{family:'Be Vietnam Pro',style:'Regular'},
            appendChild(child){if(child.parent)child.parent.children=child.parent.children.filter(c=>c!==child);child.parent=this;this.children.push(child);},
            resizeWithoutConstraints(w,h){assert.ok(Number.isFinite(w)&&w>0&&Number.isFinite(h)&&h>0);if(failCommit&&this.id==='41:2'){failCommit=false;throw Error('Commit failure fixture');}this.width=w;this.height=h;},
            resize(w,h){this.resizeWithoutConstraints(w,h);},
            remove(){for(const child of[...this.children])child.remove();if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);nodes.delete(this.id);this.removed=true;},
            findAll(predicate){return this.children.flatMap(c=>[...(predicate(c)?[c]:[]),...c.findAll(predicate)]);},
            findAllWithCriteria({types}){return this.findAll(n=>types.includes(n.type));},
            getStyledTextSegments(){return[{fontName:this.fontName}];},
            async setTextStyleIdAsync(id){const style=styles.get(id);assert.ok(style);this.fontName=style.fontName;this.textStyleId=id;},
            addComponentProperty(name,type,value){return name+'#'+this.id;},
            createInstance(){const instance=clone(this,'INSTANCE');instance.mainComponent=this;return instance;}
        };
        if(type==='TEXT'){
            let value='';Object.defineProperty(n,'characters',{get:()=>value,set:text=>{assert.ok(loaded.has(n.fontName.family+'/'+n.fontName.style),'Load font before edit');value=text;},enumerable:true});
        }
        let fills=[];
        Object.defineProperty(n,'fills',{get:()=>fills,set:value=>{
            for(const paint of value){
                if(paint.type==='SOLID')assert.ok(validColor(paint.color),'Figma only accepts color channels between 0 and 1');
                if(paint.type==='GRADIENT_LINEAR')for(const stop of paint.gradientStops)assert.ok(validColor(stop.color),'Gradient color must be normalized');
            }
            fills=value;
        },enumerable:true});
        nodes.set(id,n);return n;
    }
    function clone(original,type=original.type){
        const copy=node(type);for(const key of Object.keys(original))if(!['id','type','parent','children','characters'].includes(key)&&typeof original[key]!=='function')copy[key]=original[key];
        if(type==='TEXT')copy.characters=original.characters;
        for(const child of original.children)copy.appendChild(clone(child));return copy;
    }
    const page=node('PAGE',data.pageId),root=node('SECTION','117:4174');root.width=34000;root.height=24000;page.appendChild(root);
    for(const group of inventory.groups){const section=node('SECTION',group.id);section.name=group.name;root.appendChild(section);
        for(const f of group.frames){const frame=node('FRAME',f.id);frame.name=f.name;frame.width=f.width;frame.height=f.height;section.appendChild(frame);
            const old=node('FRAME','old-'+f.id);old.name='Nội dung cũ';frame.appendChild(old);}
    }
    const api={fileKey:data.fileKey,currentPage:page,
        getNodeByIdAsync:async id=>nodes.get(id)||null,setCurrentPageAsync:async p=>{api.currentPage=p;},
        listAvailableFontsAsync:async()=>['Thin','ExtraLight','Light','Regular','Medium','SemiBold','Bold','ExtraBold','Black','Italic'].filter(style=>style!==options.missingFont).map(style=>({fontName:{family:'Be Vietnam Pro',style}})),
        loadFontAsync:async font=>loaded.add(font.family+'/'+font.style),
        createFrame:()=>{const n=node('FRAME');page.appendChild(n);return n;},createSection:()=>{const n=node('SECTION');page.appendChild(n);return n;},
        createText:()=>{const n=node('TEXT');page.appendChild(n);return n;},createComponent:()=>{const n=node('COMPONENT');page.appendChild(n);return n;},
        createComponentFromNode:n=>{n.type='COMPONENT';return n;},
        createNodeFromSvg:svg=>{if(failSvg)throw Error('Invalid SVG fixture');assert.ok(svg.includes('<svg'));const n=node('FRAME');n.appendChild(node('VECTOR'));return n;},
        getLocalTextStylesAsync:async()=>[...styles.values()],createTextStyle:()=>{const s={id:'style-'+next++};styles.set(s.id,s);return s;},
        base64Decode:bytes=>new Uint8Array(Buffer.from(bytes,'base64')),createImage:bytes=>{assert.ok(bytes.length);return{hash:'image-'+bytes.length};},
        variables:{getLocalVariableCollectionsAsync:async()=>collections,getLocalVariablesAsync:async()=>variables,
            createVariableCollection:name=>{const c={id:'collection-'+next++,name,defaultModeId:'default'};collections.push(c);return c;},
            createVariable:(name,collection)=>{const v={id:'variable-'+next++,name,variableCollectionId:collection.id,setValueForMode(mode,value){this.value=value;}};variables.push(v);return v;},
            setBoundVariableForPaint:(paint,field,variable)=>({...paint,boundVariables:{[field]:{id:variable.id,type:'VARIABLE_ALIAS'}}})},
        viewport:{scrollAndZoomIntoView:()=>{}}
    };
    return{api,nodes,page,root,setFailSvg:value=>{failSvg=value;}};
}

test('Nguồn đủ cặp desktop/mobile, đúng viewport, không lỗi runtime/API và không có ảnh chụp giao diện làm layer',async()=>{
    const f=fixture();const checked=await inspect(f.api,data);assert.equal(data.screens.length,118);assert.equal(checked.targets.size,94);
    for(const screen of data.screens){assert.equal(screen.width,screen.device==='desktop'?1440:390);assert.equal(screen.documentWidth,screen.width);}
    assert.ok(Object.values(data.assets).every(asset=>['image/png','image/jpeg'].includes(asset.mime)));
    assert.ok(!Object.values(data.assets).some(asset=>Object.keys(asset).some(key=>key.includes('screenshot'))));
});

test('Đồng bộ giữ 94 ID cũ, tạo 24 frame mới, sao lưu và căn đủ 59 cặp; chạy lại không trùng frame',async()=>{
    const f=fixture();const originals=new Map(inventory.groups.flatMap(g=>g.frames.map(frame=>[frame.id,f.nodes.get(frame.id).children[0]])));
    const result=await sync(f.api,data);assert.equal(result.pairs,59);assert.equal(result.screens.length,118);
    assert.ok(result.reused.components>20);assert.ok(result.reused.textStyles>5);assert.ok(result.reused.autoLayoutContainers>50);assert.equal(result.reused.colorVariables,10);
    const backup=f.nodes.get(result.backupSectionId);assert.equal(backup.visible,false);assert.equal(backup.children.length,94);
    for(const[id,old]of originals){assert.ok(f.nodes.has(id));assert.equal(old.parent.parent,backup);assert.ok(f.nodes.get(id).findAllWithCriteria({types:['TEXT']}).length>5);}
    for(const screen of result.screens){const frame=f.nodes.get(screen.id);assert.equal(frame.width,screen.device==='desktop'?1440:390);}
    for(const group of inventory.groups){const section=f.nodes.get(group.id);const frames=section.children.filter(n=>n.type==='FRAME');
        for(const desktop of frames.filter(n=>n.width===1440)){const mobile=frames.find(n=>n.width===390&&n.name.slice(0,3)===desktop.name.slice(0,3));
            assert.ok(mobile);assert.equal(desktop.x+desktop.width/2,mobile.x+mobile.width/2);assert.ok(mobile.y>desktop.y+desktop.height);assert.ok(mobile.y+mobile.height<=section.height);}
    }
    const firstIds=result.screens.map(s=>s.id);const again=await sync(f.api,data);assert.deepEqual(again.screens.map(s=>s.id),firstIds);
    for(const group of inventory.groups)assert.equal(f.nodes.get(group.id).children.filter(n=>n.type==='FRAME').length,data.screens.filter(s=>s.sectionId===group.id).length);
});

test('Sai file, thiếu cặp hoặc thiếu ảnh phải dừng trước khi sửa frame',async()=>{
    for(const mode of['file','pair','image']){
        const f=fixture(),input=structuredClone(data);if(mode==='file')f.api.fileKey='another-file';if(mode==='pair')input.screens.pop();if(mode==='image')input.assets={};
        await assert.rejects(()=>sync(f.api,input));for(const group of inventory.groups)for(const frame of group.frames)assert.equal(f.nodes.get(frame.id).children[0].id,'old-'+frame.id);
    }
});

test('Thiếu font hoặc lỗi dựng SVG không làm mất nội dung cũ',async()=>{
    for(const options of[{missingFont:'SemiBold'},{failSvg:true}]){
        const f=fixture(options);await assert.rejects(()=>sync(f.api,data));
        for(const group of inventory.groups)for(const frame of group.frames)assert.equal(f.nodes.get(frame.id).children[0].id,'old-'+frame.id);
    }
});

test('Lỗi khi đang thay frame phải đưa nội dung và kích thước cũ về lại đúng ID',async()=>{
    const f=fixture({failCommit:true});await assert.rejects(()=>sync(f.api,data),/Commit failure/);
    for(const group of inventory.groups)for(const original of group.frames){const frame=f.nodes.get(original.id);
        assert.equal(frame.children[0].id,'old-'+original.id);assert.equal(frame.width,original.width);assert.equal(frame.height,original.height);assert.equal(frame.name,original.name);}
});

test('Chỉ chuyển các hàng/cột không chồng lấn sang Auto Layout',()=>{
    const source={x:0,y:0,width:200,height:40,layout:{direction:'HORIZONTAL',wrap:'nowrap'},children:[{x:10,y:10,width:40,height:20},{x:60,y:10,width:40,height:20}]};
    assert.equal(flowLayout(source).gap,10);assert.equal(flowLayout(source).centered,true);
    source.children[1].x=30;assert.equal(flowLayout(source),null);
});

test('UI đóng gói chứa đúng payload và JavaScript hợp lệ',()=>{
    const html=fs.readFileSync(__dirname+'/ui.html','utf8');
    const source=html.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1];
    const payload=JSON.parse(source);assert.equal(payload.screens.length,data.screens.length);assert.equal(payload.fileKey,data.fileKey);
    new (require('node:vm').Script)(html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>')));
    assert.ok(!html.includes('__PAYLOAD__'));assert.ok(!html.includes('__PAIRS__'));
});

test('Màu xanh vượt 1 bị chặn trước khi sửa frame; gradient dùng màu sRGB đã chuẩn hóa',async()=>{
    const f=fixture(),input=structuredClone(data);
    input.screens[0].tree[0].background={r:0.001,g:0.0001,b:1.0185607843137254,a:1};
    await assert.rejects(()=>sync(f.api,input),/Màu nguồn không hợp lệ/);
    assert.equal(f.nodes.get(input.screens[0].id).children[0].id,'old-'+input.screens[0].id);
    const gradient=gradientPaint({angle:90,stops:[{position:0,color:{r:0.2,g:0.3,b:0.4,a:0.5}},{position:1,color:{r:1,g:1,b:1,a:1}}]});
    assert.ok(gradient.gradientStops.every(stop=>validColor(stop.color)));
});

test('Màu xám OKLCH của Tailwind được chuyển đúng sang sRGB',()=>{
    const screen=data.screens.find(screen=>screen.key==='S18'&&screen.device==='desktop');let found=false;
    function visit(node){
        if(node.type==='text'&&[node.font.color.r,node.font.color.g,node.font.color.b].map(value=>Math.round(value*255)).join(',')==='153,161,175')found=true;
        for(const child of node.children||[])visit(child);
    }
    screen.tree.forEach(visit);assert.ok(found,'Tailwind gray-400 must remain gray after export');
});
