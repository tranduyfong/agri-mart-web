// Đồng bộ các layer chỉnh sửa được vào file Agri-Mart, có bản sao và giữ ID frame đã có.
const FILE_KEY = 'AVHxdgKfgepM7o7kBjah5d';
const COLORS = {
    'Quản lý/Chính': '#287a32', 'Quản lý/Đậm': '#20652a', 'Quản lý/Nền nhạt': '#edf7e9',
    'Khách hàng/Chính': '#12b80a', 'Khách hàng/Đậm': '#0b7d05', 'Nền/Trang': '#f6f8f4',
    'Nền/Trắng': '#ffffff', 'Chữ/Chính': '#253124', 'Chữ/Phụ': '#7a8577', 'Viền': '#e0e7dc'
};

function walk(nodes, callback) {
    for (const node of nodes) { callback(node); walk(node.children || [], callback); }
}
function fontStyle(font) {
    const names = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };
    const weight = Math.max(100, Math.min(900, Math.round(font.weight / 100) * 100));
    return font.italic ? (weight === 400 ? 'Italic' : names[weight] + ' Italic') : names[weight];
}
function colorKey(color) { return [color.r, color.g, color.b].map(v => Math.round(v * 255)).join('-'); }
function validColor(color) {
    return color && ['r','g','b','a'].every(key => Number.isFinite(color[key] ?? (key === 'a' ? 1 : NaN)) &&
        (color[key] ?? 1) >= 0 && (color[key] ?? 1) <= 1);
}
function hash(text) {
    let result = 2166136261;
    for (let index = 0; index < text.length; index++) result = Math.imul(result ^ text.charCodeAt(index), 16777619);
    return (result >>> 0).toString(16);
}
function signature(source, origin = source) {
    const { x, y, children, ...rest } = source;
    return { ...rest, x: Math.round((x - origin.x) * 10) / 10, y: Math.round((y - origin.y) * 10) / 10,
        children: (children || []).map(child => signature(child, source)) };
}
function gradientPaint(source) {
    if (source && typeof source === 'object') {
        const angle = source.angle * Math.PI / 180;
        const dx = Math.sin(angle), dy = -Math.cos(angle), length = Math.abs(dx) + Math.abs(dy);
        return { type:'GRADIENT_LINEAR', gradientStops:source.stops,
            gradientTransform:[[dx/length,dy/length,0.5-(dx+dy)/(2*length)],[-dy,dx,0.5+(dy-dx)/2]] };
    }
    const text = source;
    const matches = [...text.matchAll(/rgba?\(([^)]+)\)\s*([\d.]+%)?/g)];
    const stops = matches.map((match, index) => {
        const values = match[1].split(',').map(Number);
        return { position: match[2] ? parseFloat(match[2]) / 100 : index / Math.max(1, matches.length - 1),
            color: { r: values[0] / 255, g: values[1] / 255, b: values[2] / 255, a: values[3] ?? 1 } };
    });
    const angle = Number(/linear-gradient\(\s*([-\d.]+)deg/.exec(text)?.[1] || 180) * Math.PI / 180;
    const dx = Math.sin(angle), dy = -Math.cos(angle), length = Math.abs(dx) + Math.abs(dy);
    return stops.length > 1 ? { type: 'GRADIENT_LINEAR', gradientStops: stops,
        gradientTransform: [[dx / length, dy / length, 0.5 - (dx + dy) / (2 * length)], [-dy, dx, 0.5 + (dy - dx) / 2]] } : null;
}

async function inspect(api, data) {
    if (api.fileKey && api.fileKey !== FILE_KEY) throw new Error('Hãy mở đúng file Agri-Mart cũ trước khi chạy.');
    if (data.fileKey !== FILE_KEY || !data.screens?.length || !data.assets) throw new Error('Gói cập nhật không hợp lệ.');
    const keys = new Set(), targets = new Map(), groups = new Map();
    for (const group of data.groups) {
        const section = await api.getNodeByIdAsync(group.id);
        if (section?.type !== 'SECTION') throw new Error('Không tìm thấy nhóm ' + group.name + '. Chưa sửa giao diện.');
        groups.set(group.id, section);
    }
    for (const screen of data.screens) {
        const key = screen.key + '/' + screen.device;
        if (keys.has(key)) throw new Error('Màn hình bị trùng: ' + key);
        keys.add(key);
        if (![1440, 390].includes(screen.width) || screen.width !== screen.documentWidth || !screen.tree?.length ||
            screen.runtimeErrors.length || screen.failedRequests.length) throw new Error('Nguồn chưa đạt kiểm tra: ' + key);
        walk(screen.tree, node => {
            if (!['frame','svg','text'].includes(node.type) || ![node.x,node.y,node.width,node.height].every(Number.isFinite) || node.width <= 0 || node.height <= 0)
                throw new Error('Layer không hợp lệ: ' + key);
            if (node.image && !data.assets[node.image]) throw new Error('Thiếu ảnh nội dung: ' + key);
            const colors = [node.background,node.font?.color,...(node.borders||[]).map(border=>border.color),
                ...(node.gradient?.stops||[]).map(stop=>stop.color)].filter(Boolean);
            if (colors.some(color=>!validColor(color))) throw new Error('Màu nguồn không hợp lệ tại ' + key + ' / ' + node.name + '. Hãy dùng gói cập nhật v2.');
        });
        const section = groups.get(screen.sectionId);
        if (!section) throw new Error('Sai nhóm màn hình: ' + key);
        const current = screen.id ? await api.getNodeByIdAsync(screen.id) : section.children.find(node =>
            node.type === 'FRAME' && node.name.startsWith(screen.key + ' · ') && node.width === screen.width);
        if (screen.id && (current?.type !== 'FRAME' || current.parent !== section || !current.name.startsWith(screen.key + ' · ')))
            throw new Error('ID màn hình cũ không còn đúng: ' + key + '. Chưa sửa giao diện.');
        if (current) targets.set(key, current);
    }
    for (const screen of data.screens) if (!keys.has(screen.key + '/' + (screen.device === 'desktop' ? 'mobile' : 'desktop')))
        throw new Error('Thiếu màn hình tương ứng: ' + screen.key);
    return { targets, groups };
}

async function prepareFonts(api, data, targets) {
    const available = await api.listAvailableFontsAsync(), required = new Map();
    for (const screen of data.screens) walk(screen.tree, node => {
        if (node.type !== 'text') return;
        const style = fontStyle(node.font);
        const found = available.find(item => item.fontName.family === node.font.family &&
            item.fontName.style.replace(/ /g, '').toLowerCase() === style.replace(/ /g, '').toLowerCase());
        if (!found) throw new Error('Figma thiếu font ' + node.font.family + ' ' + style + '. Chưa thay đổi nội dung cũ.');
        required.set(node.font.family + '/' + style, found.fontName);
    });
    for (const target of targets.values()) for (const text of target.findAllWithCriteria({ types: ['TEXT'] }))
        for (const segment of text.getStyledTextSegments(['fontName']))
            required.set(segment.fontName.family + '/' + segment.fontName.style, segment.fontName);
    await Promise.all([...required.values()].map(font => api.loadFontAsync(font)));
    return required;
}

// Chuyển các hàng/cột flex đơn giản sang Auto Layout; các phần phủ ảnh/modal vẫn giữ vị trí đo từ web.
function flowLayout(source) {
    if (!source.layout || source.layout.wrap !== 'nowrap' || !source.children?.length) return null;
    const horizontal = source.layout.direction === 'HORIZONTAL', children = source.children;
    const start = horizontal ? 'x' : 'y', size = horizontal ? 'width' : 'height', cross = horizontal ? 'y' : 'x';
    const crossSize = horizontal ? 'height' : 'width';
    const gaps = children.slice(1).map((child, index) => child[start] - children[index][start] - children[index][size]);
    if (gaps.some(gap => gap < -1 || Math.abs(gap - gaps[0]) > 2)) return null;
    if (children.some(child => child[start] < source[start] - 1 || child[start] + child[size] > source[start] + source[size] + 2)) return null;
    const centers = children.map(child => child[cross] - source[cross] + child[crossSize] / 2);
    const centered = centers.every(value => Math.abs(value - source[crossSize] / 2) < 2);
    const starts = children.map(child => child[cross] - source[cross]);
    if (!centered && !starts.every(value => Math.abs(value - starts[0]) < 2)) return null;
    return { horizontal, gap: Math.max(0, gaps[0] || 0), start: Math.max(0, children[0][start] - source[start]),
        end: Math.max(0, source[start] + source[size] - children[children.length - 1][start] - children[children.length - 1][size]),
        crossStart: centered ? 0 : Math.max(0, starts[0]), centered };
}

async function createRenderer(api, data, library, fonts, affected) {
    const images = new Map();
    for (const [key, asset] of Object.entries(data.assets)) images.set(key, api.createImage(api.base64Decode(asset.bytes)).hash);
    const collections = await api.variables.getLocalVariableCollectionsAsync();
    const collection = collections.find(item => item.name === 'Agri-Mart / Màu giao diện') || api.variables.createVariableCollection('Agri-Mart / Màu giao diện');
    const variables = await api.variables.getLocalVariablesAsync('COLOR');
    const colors = new Map();
    for (const [name, hex] of Object.entries(COLORS)) {
        const value = { r: parseInt(hex.slice(1,3),16)/255, g:parseInt(hex.slice(3,5),16)/255, b:parseInt(hex.slice(5,7),16)/255 };
        let variable = variables.find(item => item.variableCollectionId === collection.id && item.name === name);
        if (!variable) { variable = api.variables.createVariable(name, collection, 'COLOR'); variable.scopes = ['FRAME_FILL','SHAPE_FILL','TEXT_FILL','STROKE_COLOR']; }
        variable.setValueForMode(collection.defaultModeId, value); colors.set(colorKey(value), variable);
    }
    const styles = new Map((await api.getLocalTextStylesAsync()).map(style=>[style.name,style]));
    const components = new Map(library.children.filter(node=>node.type==='COMPONENT').map(node=>[node.name.split(' / ').pop(),node]));
    let componentIndex = components.size, flowCount = 0;
    function paint(color) {
        let value = { type:'SOLID', color:{ r:color.r,g:color.g,b:color.b }, opacity:color.a ?? 1 };
        const variable = colors.get(colorKey(color));
        if (variable) value = api.variables.setBoundVariableForPaint(value,'color',variable);
        return value;
    }
    async function render(source, parent, origin, useComponents=true, inFlow=false) {
        const reusable = useComponents && (source.reusable || source.type === 'svg' && source.name.startsWith('Icon /'));
        if (reusable) {
            const key = hash(JSON.stringify(signature(source)));
            let main = components.get(key);
            if (!main) {
                main = await render(source,library,source,false,false);
                // Nút, trường nhập, ảnh và icon được dùng lại thành component cùng nguồn.
                if (main.type !== 'COMPONENT') main = api.createComponentFromNode(main);
                affected.push(main.id);
                main.name = 'Agri-Mart / ' + (source.tag || 'Icon') + ' / ' + key;
                main.description = 'Đồng bộ từ giao diện Agri-Mart. Chỉnh sửa component hoặc override nội dung tại instance.';
                main.x = componentIndex % 5 * 360; main.y = Math.floor(componentIndex / 5) * 240;
                componentIndex++;
                const labels = main.findAllWithCriteria({types:['TEXT']});
                if (source.tag === 'button' && labels.length === 1) {
                    const label = main.addComponentProperty('Nhãn','TEXT',labels[0].characters);
                    labels[0].componentPropertyReferences = { characters:label };
                }
                components.set(key,main);
            }
            const instance = main.createInstance(); affected.push(instance.id); parent.appendChild(instance);
            if (!inFlow) { instance.x=source.x-origin.x;instance.y=source.y-origin.y; }
            return instance;
        }
        let node;
        if (source.type === 'text') {
            node = api.createText(); affected.push(node.id);
            const styleName = 'Agri-Mart / ' + source.font.size + ' / ' + fontStyle(source.font) + ' / ' + source.font.lineHeight;
            let style = styles.get(styleName);
            if (!style) {
                style = api.createTextStyle(); style.name=styleName;
                style.fontName=fonts.get(source.font.family+'/'+fontStyle(source.font)); style.fontSize=source.font.size;
                style.lineHeight={unit:'PIXELS',value:source.font.lineHeight}; style.letterSpacing={unit:'PIXELS',value:source.font.letterSpacing}; styles.set(styleName,style);
            }
            await node.setTextStyleIdAsync(style.id);
            node.characters=source.text; node.fills=[paint(source.font.color)];
            node.textAutoResize='HEIGHT'; node.resize(Math.max(1,source.width),Math.max(1,source.height));
            node.textAlignHorizontal='LEFT'; node.name=source.name;
        } else if (source.type === 'svg') {
            node=api.createNodeFromSvg(source.markup); affected.push(node.id); node.name=source.name;
            node.resizeWithoutConstraints(source.width,source.height);
        } else {
            node = !useComponents && source.reusable ? api.createComponent() : api.createFrame(); affected.push(node.id);
            node.resizeWithoutConstraints(source.width,source.height); node.name=source.name; node.opacity=source.opacity;
            node.clipsContent=source.clip;
            node.fills=source.background.a?[paint(source.background)]:[];
            if(source.image)node.fills=[...node.fills,{type:'IMAGE',imageHash:images.get(source.image),scaleMode:source.imageMode}];
            const gradient=source.gradient&&gradientPaint(source.gradient);if(gradient)node.fills=[...node.fills,gradient];
            const radius=source.radius.map(value=>Math.min(value,source.width/2,source.height/2));
            [node.topLeftRadius,node.topRightRadius,node.bottomRightRadius,node.bottomLeftRadius]=radius;
            const border=source.borders.find(edge=>edge.width>0&&edge.color.a>0);
            node.strokes=border?[paint(border.color)]:[];node.strokeAlign='INSIDE';
            [node.strokeTopWeight,node.strokeRightWeight,node.strokeBottomWeight,node.strokeLeftWeight]=source.borders.map(edge=>edge.width);
        }
        parent.appendChild(node);
        if(!inFlow){node.x=source.x-origin.x;node.y=source.y-origin.y;}
        const flow=source.type==='frame'&&flowLayout(source);
        if(flow){
            node.layoutMode=flow.horizontal?'HORIZONTAL':'VERTICAL';node.primaryAxisSizingMode='FIXED';node.counterAxisSizingMode='FIXED';
            node.primaryAxisAlignItems='MIN';node.counterAxisAlignItems=flow.centered?'CENTER':'MIN';node.itemSpacing=flow.gap;
            node.paddingLeft=flow.horizontal?flow.start:flow.crossStart;node.paddingRight=flow.horizontal?flow.end:0;
            node.paddingTop=flow.horizontal?flow.crossStart:flow.start;node.paddingBottom=flow.horizontal?0:flow.end;flowCount++;
        }
        for(const child of source.children||[])await render(child,node,source,true,!!flow);
        return node;
    }
    return { render, stats:()=>({components:componentIndex,textStyles:styles.size,autoLayoutContainers:flowCount,contentImages:images.size,colorVariables:colors.size}) };
}

function arrange(groups, screens, targets) {
    let groupY=100;
    for(const [id,section]of groups){
        const items=screens.filter(screen=>screen.sectionId===id),keys=[...new Set(items.map(screen=>screen.key))].sort();
        const desktopHeight=Math.max(...items.filter(s=>s.device==='desktop').map(s=>s.height));
        const mobileHeight=Math.max(...items.filter(s=>s.device==='mobile').map(s=>s.height));
        const mobileY=160+desktopHeight+160;
        for(const [index,key]of keys.entries())for(const device of['desktop','mobile']){
            const screen=items.find(s=>s.key===key&&s.device===device),frame=targets.get(key+'/'+device);
            frame.x=100+index*1680+(device==='mobile'?525:0);frame.y=device==='desktop'?160:mobileY;
        }
        const labels=section.children.filter(n=>n.type==='TEXT');
        for(const label of labels){label.x=100;label.y=label.name.endsWith('mobile')?mobileY-70:70;}
        section.resizeWithoutConstraints(200+keys.length*1680,mobileY+mobileHeight+100);section.x=100;section.y=groupY;
        groupY+=section.height+240;
    }
    const wrapper=[...groups.values()][0].parent;
    if(wrapper?.type==='SECTION')wrapper.resizeWithoutConstraints(Math.max(...[...groups.values()].map(s=>s.width))+200,groupY);
}

async function sync(api,data,onProgress=()=>{}) {
    const page=await api.getNodeByIdAsync(data.pageId);if(page?.type!=='PAGE')throw new Error('Không tìm thấy trang đích.');
    await api.setCurrentPageAsync(page);
    onProgress('Kiểm tra file, frame, ảnh và font...');
    const {targets,groups}=await inspect(api,data),fonts=await prepareFonts(api,data,targets);
    for(const section of groups.values())for(const text of section.children.filter(n=>n.type==='TEXT'))
        for(const segment of text.getStyledTextSegments(['fontName']))await api.loadFontAsync(segment.fontName);
    let right=Math.max(0,...page.children.map(n=>n.x+n.width))+300;
    let library=page.children.find(n=>n.type==='SECTION'&&n.name==='Agri-Mart / Thành phần dùng lại');
    if(!library){library=api.createSection();library.name='Agri-Mart / Thành phần dùng lại';library.x=right;library.y=0;library.resizeWithoutConstraints(2000,1000);right+=2400;}
    const staging=api.createSection();staging.name='Agri-Mart / Đang dựng bản cập nhật';staging.x=right;staging.y=0;
    library.visible=false;
    const originalComponents=new Set(library.children.map(node=>node.id));
    const affected=[library.id,staging.id],staged=[],committed=[];
    let backup;
    try{
        const renderer=await createRenderer(api,data,library,fonts,affected);
        for(const [index,screen]of data.screens.entries()){
            onProgress('Dựng '+(index+1)+'/'+data.screens.length+': '+screen.key+' · '+(screen.device==='desktop'?'Máy tính':'Điện thoại'));
            const frame=api.createFrame();affected.push(frame.id);staging.appendChild(frame);frame.resizeWithoutConstraints(screen.width,screen.height);
            frame.name=screen.key+' · '+screen.name+' · '+(screen.device==='desktop'?'Máy tính':'Điện thoại');frame.fills=[];frame.clipsContent=true;
            for(const source of screen.tree)await renderer.render(source,frame,{x:0,y:0});
            staged.push({screen,frame});await new Promise(resolve=>setTimeout(resolve,0));
        }
        backup=api.createSection();backup.name='Agri-Mart / Sao lưu trước cập nhật / '+new Date().toISOString();backup.x=right;backup.y=0;backup.visible=false;affected.push(backup.id);
        for(const {screen,frame}of staged){
            const key=screen.key+'/'+screen.device;let target=targets.get(key);
            if(target){
                const previous=api.createFrame();backup.appendChild(previous);previous.name=target.name;previous.resizeWithoutConstraints(target.width,target.height);previous.fills=target.fills;affected.push(previous.id);
                const commit={target,previous,name:target.name,width:target.width,height:target.height,fills:target.fills,clipsContent:target.clipsContent,created:false};committed.push(commit);
                for(const child of[...target.children])previous.appendChild(child);
            }else{target=api.createFrame();groups.get(screen.sectionId).appendChild(target);targets.set(key,target);committed.push({target,created:true});affected.push(target.id);}
            target.resizeWithoutConstraints(screen.width,screen.height);target.name=frame.name;target.fills=[];target.clipsContent=true;
            for(const child of[...frame.children])target.appendChild(child);frame.remove();affected.push(target.id);
        }
        arrange(groups,data.screens,targets);staging.remove();library.visible=false;
        const rows=data.screens.map(screen=>{const frame=targets.get(screen.key+'/'+screen.device);const counts={};
            for(const node of frame.findAll(()=>true))counts[node.type]=(counts[node.type]||0)+1;
            return {key:screen.key,device:screen.device,id:frame.id,width:frame.width,height:frame.height,counts};});
        api.viewport.scrollAndZoomIntoView([[...groups.values()][0]]);
        return {appliedAt:new Date().toISOString(),fileKey:FILE_KEY,screens:rows,pairs:data.screens.length/2,backupSectionId:backup.id,
            reused:renderer.stats(),createdOrMutatedNodeIds:[...new Set(affected)]};
    }catch(error){
        for(const entry of committed.reverse()){
            if(entry.created){entry.target.remove();continue;}
            for(const child of[...entry.target.children])child.remove();
            for(const child of[...entry.previous.children])entry.target.appendChild(child);
            entry.target.name=entry.name;entry.target.resizeWithoutConstraints(entry.width,entry.height);entry.target.fills=entry.fills;entry.target.clipsContent=entry.clipsContent;
        }
        if(backup)backup.remove();
        for(const node of [...library.children])if(!originalComponents.has(node.id))node.remove();
        if(!staging.removed)staging.remove();throw error;
    }
}

if(typeof figma!=='undefined'){
    figma.showUI(__html__,{width:460,height:480});
    figma.ui.onmessage=async message=>{
        if(message.type!=='sync')return;
        try{const result=await sync(figma,message.data,text=>figma.ui.postMessage({type:'progress',text}));
            figma.ui.postMessage({type:'done',text:'Đã cập nhật '+result.pairs+' cặp màn hình.',result});
        }catch(error){figma.ui.postMessage({type:'error',text:error.message});}
    };
}
if(typeof module!=='undefined')module.exports={inspect,sync,flowLayout,gradientPaint,fontStyle,validColor};
