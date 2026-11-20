// Chỉ tạo page/biến/component mới. Không tìm, di chuyển hoặc sửa frame thiết kế cũ.
const FILE_KEY = 'AVHxdgKfgepM7o7kBjah5d';
const rgb = hex => ({r:parseInt(hex.slice(1,3),16)/255,g:parseInt(hex.slice(3,5),16)/255,b:parseInt(hex.slice(5,7),16)/255});
const walk = (node,callback) => { callback(node); for(const child of node.children||[])walk(child,callback); };

function preflight(api,data,pageName){
    if(api.fileKey && api.fileKey!==FILE_KEY)throw Error('Hãy mở đúng file Agri-Mart trước khi chạy.');
    if(data.fileKey!==FILE_KEY || data.screens?.length!==118)throw Error('Nguồn phác thảo chưa đủ 59 cặp màn.');
    if(typeof pageName!=='string' || !pageName.trim() || pageName.length>150)throw Error('Tên page không hợp lệ.');
    if(api.root.children.some(page=>page.name===pageName.trim()))throw Error('Page này đã tồn tại. Chọn tên mới để không ghi đè bất kỳ thiết kế nào.');
    const keys=new Set();
    for(const s of data.screens){
        if(s.width!==(s.device==='desktop'?1440:390))throw Error('Sai viewport '+s.key);
        if(keys.has(s.key+'/'+s.device))throw Error('Trùng màn '+s.key);
        keys.add(s.key+'/'+s.device);
        walk(s.tree,n=>{
            if(!['frame','text','rect','button','input','placeholder'].includes(n.type))throw Error('Layer không được hỗ trợ: '+n.type);
            if(![n.w,n.h].every(v=>Number.isFinite(v)&&v>0))throw Error('Kích thước không hợp lệ: '+n.name);
            if(n.fill && !data.colors[n.fill])throw Error('Thiếu màu '+n.fill);
            for(const c of n.children||[]){
                if(c.x<-.1 || c.y<-.1 || c.x+c.w>n.w+.6 || c.y+c.h>n.h+.6)throw Error('Vùng nội dung vượt khung: '+s.key+' / '+c.name);
            }
        });
    }
    for(const s of data.screens)if(!keys.has(s.key+'/'+(s.device==='desktop'?'mobile':'desktop')))throw Error('Thiếu cặp '+s.key);
    for(const color of Object.values(data.colors))if(!/^#[0-9a-f]{6}$/i.test(color))throw Error('Màu không hợp lệ.');
}

async function createWireframes(api,data,pageName,progress=()=>{}){
    preflight(api,data,pageName);
    const available=await api.listAvailableFontsAsync();
    const normalize=s=>s.replace(/\s/g,'').toLowerCase();
    const fonts={};
    for(const [key,style] of [['regular','Regular'],['bold','SemiBold']]){
        const found=available.find(f=>f.fontName.family===data.font && normalize(f.fontName.style)===normalize(style));
        if(!found)throw Error('Thiếu font '+data.font+' '+style+'. Cài font rồi mở lại Figma; chưa tạo page.');
        fonts[key]=found.fontName;
    }
    await Promise.all(Object.values(fonts).map(font=>api.loadFontAsync(font)));
    let page;const assets=[],created=[],components=new Map(),styles=new Map(),tokens={};
    const collect=n=>{created.push(n.id);return n;};
    const scope='Wireframe / '+pageName.trim();
    try{
        page=collect(api.createPage());page.name=pageName.trim();
        await api.setCurrentPageAsync(page);
        const collection=api.variables.createVariableCollection(scope);assets.push(collection);
        for(const [key,hex] of Object.entries(data.colors)){
            const primitive=api.variables.createVariable('primitive/'+key,collection,'COLOR');assets.push(primitive);
            primitive.scopes=[];primitive.setValueForMode(collection.defaultModeId,rgb(hex));
            primitive.setVariableCodeSyntax('WEB','var(--wf-'+key+')');
            const variable=api.variables.createVariable('color/'+key,collection,'COLOR');assets.push(variable);
            variable.scopes=['FRAME_FILL','SHAPE_FILL','TEXT_FILL','STROKE_COLOR'];
            variable.setValueForMode(collection.defaultModeId,{type:'VARIABLE_ALIAS',id:primitive.id});
            variable.setVariableCodeSyntax('WEB','var(--wf-color-'+key+')');tokens[key]=variable;
        }
        for(const [name,value,scopes] of [['space/sm',12,['GAP']],['space/md',20,['GAP']],['space/lg',28,['GAP']],['radius',3,['CORNER_RADIUS']]]){
            const variable=api.variables.createVariable(name,collection,'FLOAT');assets.push(variable);variable.scopes=scopes;
            variable.setValueForMode(collection.defaultModeId,value);variable.setVariableCodeSyntax('WEB','var(--wf-'+name.replace('/','-')+')');tokens[name]=variable;
        }
        const paint=(key,opacity=1)=>api.variables.setBoundVariableForPaint({type:'SOLID',color:rgb(data.colors[key]),opacity},'color',tokens[key]);
        function applyPaint(n,key,border=false,opacity=1){
            n.fills=key?[paint(key,opacity)]:[];
            if(border){n.strokes=[paint('line')];n.strokeWeight=1;}
            if('cornerRadius' in n){n.cornerRadius=3;n.setBoundVariable('cornerRadius',tokens.radius);}
        }
        async function text(s){
            const n=collect(api.createText());
            n.name=s.name;n.fontName=s.weight>=600?fonts.bold:fonts.regular;n.fontSize=s.size;
            n.characters=s.text;n.lineHeight={unit:'PIXELS',value:s.size*1.5};n.textAlignHorizontal=s.align||'LEFT';
            n.textAutoResize='NONE';n.resize(s.w,s.h);n.fills=[paint(s.color||'ink')];
            const key=s.size+'/'+(s.weight>=600?'600':'400');
            if(!styles.has(key)){
                const style=api.createTextStyle();assets.push(style);style.name=scope+'/Text/'+key;
                style.fontName=n.fontName;style.fontSize=n.fontSize;style.lineHeight=n.lineHeight;styles.set(key,style);
            }
            await n.setTextStyleIdAsync(styles.get(key).id);
            return n;
        }
        function layout(n,s){
            n.resize(s.w,s.h);n.clipsContent=false;
            if(s.layout){
                n.layoutMode=s.layout;n.primaryAxisSizingMode='FIXED';n.counterAxisSizingMode='FIXED';
                n.itemSpacing=s.gap||0;n.paddingTop=s.pad||0;n.paddingBottom=s.pad||0;n.paddingLeft=s.pad||0;n.paddingRight=s.pad||0;
                n.counterAxisAlignItems=s.align||'MIN';
                for(const [prop,value] of [['itemSpacing',s.gap],['paddingLeft',s.pad],['paddingRight',s.pad],['paddingTop',s.pad],['paddingBottom',s.pad]]){
                    const token=value===12?tokens['space/sm']:value===20?tokens['space/md']:value===28?tokens['space/lg']:null;
                    if(token)n.setBoundVariable(prop,token);
                }
            }
        }
        const library=collect(api.createFrame());library.name='Wireframe / Thành phần dùng lại';library.visible=false;page.appendChild(library);
        library.x=80;library.y=80;library.resize(1440,500);library.fills=[];
        async function control(s){
            const style=s.type==='input'?'input':s.style;
            const key=s.type+'/'+style+'/'+s.w;
            if(!components.has(key)){
                const main=collect(api.createComponent());main.name='Wireframe/'+s.type+'/'+style+'/'+s.w;
                library.appendChild(main);main.resize(s.w,s.h);main.layoutMode='HORIZONTAL';main.primaryAxisSizingMode='FIXED';main.counterAxisSizingMode='FIXED';
                main.primaryAxisAlignItems=style==='nav'||style==='selected'||style==='input'?'MIN':'CENTER';main.counterAxisAlignItems='CENTER';
                main.paddingLeft=12;main.paddingRight=12;main.setBoundVariable('paddingLeft',tokens['space/sm']);main.setBoundVariable('paddingRight',tokens['space/sm']);
                const dark=style==='primary'||style==='selected';
                applyPaint(main,dark?'primary':style==='nav'?'sidebar':style==='input'?'page':'surface',style!=='nav');
                if(s.type==='button'&&style!=='nav')main.strokes=[paint('primary')];
                const label=await text({name:'Nhãn',text:s.text,w:s.w-24,h:24,size:14,weight:s.type==='button'?600:400,color:dark?'surface':style==='input'?'muted':'primary',align:style==='nav'||style==='selected'||style==='input'?'LEFT':'CENTER'});
                main.appendChild(label);
                const prop=main.addComponentProperty('Nhãn','TEXT',s.text);
                label.componentPropertyReferences={characters:prop};
                main.description='Thành phần phác thảo đơn giản; nhãn có thể chỉnh bằng thuộc tính Text. Không dùng thay component của giao diện chi tiết.';
                components.set(key,{main,prop});
            }
            const {main,prop}=components.get(key),instance=collect(main.createInstance());
            instance.setProperties({[prop]:s.text});instance.name=s.name;instance.resize(s.w,s.h);return instance;
        }
        async function build(s){
            let n;
            if(s.type==='text')return text(s);
            if(s.type==='button'||s.type==='input')return control(s);
            if(s.type==='rect'){
                n=collect(api.createRectangle());n.resize(s.w,s.h);applyPaint(n,s.fill||'placeholder',false,s.opacity??1);
            }else if(s.type==='placeholder'){
                n=collect(api.createFrame());n.resize(s.w,s.h);applyPaint(n,s.fill||'sidebar',true);n.clipsContent=true;
                const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+s.w+'" height="'+s.h+'" viewBox="0 0 '+s.w+' '+s.h+'"><path d="M8 8 L'+(s.w-8)+' '+(s.h-8)+' M'+(s.w-8)+' 8 L8 '+(s.h-8)+'" stroke="'+data.colors.line+'" stroke-width="1" fill="none"/></svg>';
                const vector=collect(api.createNodeFromSvg(svg));n.appendChild(vector);vector.x=0;vector.y=0;vector.name='Vạch chéo / Ảnh chưa chi tiết';
                if(s.w>=100){const label=await text({name:s.text,text:s.text,w:s.w-20,h:42,size:12,weight:400,color:'muted',align:'CENTER'});n.appendChild(label);label.x=10;label.y=Math.max(0,(s.h-42)/2);}
            }else{
                n=collect(api.createFrame());layout(n,s);applyPaint(n,s.fill,s.border);
                for(const child of s.children||[]){const c=await build(child);n.appendChild(c);c.x=child.x;c.y=child.y;}
            }
            n.name=s.name;return n;
        }
        const groups=[],frames=[];let groupY=100;
        for(const [role,name] of [['ADMIN','01 · Quản trị viên'],['STAFF','02 · Nhân viên'],['CUSTOMER','03 · Khách hàng']]){
            const items=data.screens.filter(s=>s.role===role),keys=[...new Set(items.map(s=>s.key))];
            const maxDesktop=Math.max(...items.filter(s=>s.device==='desktop').map(s=>s.height));
            const maxMobile=Math.max(...items.filter(s=>s.device==='mobile').map(s=>s.height));
            const section=collect(api.createSection());section.name='Agri-Mart / Phác thảo / '+name;page.appendChild(section);
            section.x=100;section.y=groupY;section.resizeWithoutConstraints(keys.length*1640+120,maxDesktop+maxMobile+480);
            section.fills=[paint('sidebar')];groups.push(section.id);
            for(let col=0;col<keys.length;col++){
                for(const device of ['desktop','mobile']){
                    const source=items.find(s=>s.key===keys[col]&&s.device===device);
                    const frame=await build(source.tree);section.appendChild(frame);
                    frame.x=80+col*1640+(device==='mobile'?(1440-390)/2:0);
                    frame.y=device==='desktop'?100:maxDesktop+280;frame.clipsContent=true;
                    frames.push({id:frame.id,key:source.key,device,width:frame.width,height:frame.height,groupId:section.id});
                    progress({completed:frames.length,total:data.screens.length,key:source.key,device});
                }
            }
            groupY+=section.height+240;
        }
        library.x=100;library.y=groupY+200;
        let textCount=0,instanceCount=0,autoLayoutCount=0;
        for(const groupId of groups){const group=await api.getNodeByIdAsync(groupId);walk(group,n=>{if(n.type==='TEXT')textCount++;if(n.type==='INSTANCE')instanceCount++;if(n.layoutMode&&n.layoutMode!=='NONE')autoLayoutCount++;});}
        const allNodeIds=[];walk(page,n=>allNodeIds.push(n.id));
        const result={pageId:page.id,pageName:page.name,pairs:59,frames,groups,createdNodeIds:allNodeIds,
            assets:assets.map(a=>a.id),components:components.size,textStyles:styles.size,textCount,instanceCount,autoLayoutCount,
            fonts:Object.values(fonts),images:0,previousDesignsModified:false};
        if(api.viewport)api.viewport.scrollAndZoomIntoView([await api.getNodeByIdAsync(groups[0])]);
        return result;
    }catch(error){
        if(page&&!page.removed)page.remove();
        for(const asset of [...assets].reverse())try{asset.remove();}catch{}
        throw error;
    }
}
if(typeof module!=='undefined')module.exports={createWireframes,preflight,rgb};
if(typeof figma!=='undefined'){
    figma.showUI(__html__,{width:440,height:430});let running=false;
    figma.ui.onmessage=async msg=>{
        if(msg.type!=='create'||running)return;running=true;
        try{
            const result=await createWireframes(figma,msg.data,msg.pageName,p=>figma.ui.postMessage({type:'progress',...p}));
            figma.ui.postMessage({type:'done',result});
        }catch(error){figma.ui.postMessage({type:'error',message:error.message});}
        finally{running=false;}
    };
}
