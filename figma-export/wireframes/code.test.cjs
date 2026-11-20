const test=require('node:test'),assert=require('node:assert/strict');
const {createWireframes,preflight,rgb}=require('./code.js');
const data=require('./wireframes.json');

function fixture(options={}){
 let seq=0,svgCalls=0;const nodes=new Map(),assets=new Map(),loaded=new Set();
 function make(type){
  const n={id:'node-'+(++seq),type,name:type,width:100,height:100,x:0,y:0,children:[],removed:false,
   appendChild(c){if(c.parent){const i=c.parent.children.indexOf(c);if(i>=0)c.parent.children.splice(i,1);}this.children.push(c);c.parent=this;},
   resize(w,h){assert.ok(Number.isFinite(w)&&w>0&&Number.isFinite(h)&&h>0);this.width=w;this.height=h;},
   resizeWithoutConstraints(w,h){this.resize(w,h);},
   setBoundVariable(prop,v){assert.ok(assets.has(v.id));},
   async setTextStyleIdAsync(id){assert.ok(assets.has(id));this.textStyleId=id;},
   remove(){for(const c of [...this.children])c.remove();if(this.parent){const i=this.parent.children.indexOf(this);if(i>=0)this.parent.children.splice(i,1);}this.removed=true;nodes.delete(this.id);},
   addComponentProperty(name,type,value){const id=name+'#'+this.id;this.properties={...(this.properties||{}),[id]:value};return id;},
   setProperties(values){const visit=n=>{if(n.type==='TEXT'){const key=n.componentPropertyReferences?.characters;if(key in values)n.characters=values[key];}for(const c of n.children)visit(c);};visit(this);},
   setVariableCodeSyntax(){},
  };
  Object.defineProperty(n,'fills',{get(){return this._fills||[];},set(value){for(const p of value){if(p.color)for(const c of Object.values(p.color))assert.ok(c>=0&&c<=1);if(p.opacity!=null)assert.ok(p.opacity>=0&&p.opacity<=1);}this._fills=value;}});
  if(type==='TEXT')Object.defineProperty(n,'characters',{get(){return this._chars||'';},set(value){assert.ok(loaded.has(this.fontName?.family+'/'+this.fontName?.style),'Font must be loaded');this._chars=value;}});
  n.createInstance=()=>{
   const clone=(source,root=false)=>{const c=make(root?'INSTANCE':source.type);for(const k of ['name','fontName','fontSize','componentPropertyReferences','textStyleId','width','height'])if(k in source)c[k]=source[k];
    if(source.type==='TEXT')c.characters=source.characters;for(const child of source.children)c.appendChild(clone(child));return c;};
   return clone(n,true);
  };
  nodes.set(n.id,n);return n;
 }
 const root=make('DOCUMENT'),oldPage=make('PAGE');oldPage.name='Thiết kế chi tiết — giữ nguyên';root.appendChild(oldPage);
 const oldFrame=make('FRAME');oldFrame.name='A01 · Tổng quan · Máy tính';oldPage.appendChild(oldFrame);
 const oldChild=make('RECTANGLE');oldChild.name='Nội dung cũ';oldFrame.appendChild(oldChild);
 const original=()=>JSON.stringify(oldPage,(key,value)=>['parent','_fills'].includes(key)?undefined:typeof value==='function'?undefined:value);
 const oldSnapshot=original();
 const asset=(name)=>{const a={id:'asset-'+(++seq),name,setValueForMode(){},setVariableCodeSyntax(){},remove(){assets.delete(this.id);}};assets.set(a.id,a);return a;};
 const api={root,currentPage:oldPage,fileKey:data.fileKey,
  listAvailableFontsAsync:async()=>['Regular','Semi Bold'].filter(s=>s!==options.missingFont).map(style=>({fontName:{family:'Be Vietnam Pro',style}})),
  loadFontAsync:async font=>loaded.add(font.family+'/'+font.style),
  setCurrentPageAsync:async p=>{assert.equal(p.type,'PAGE');api.currentPage=p;},
  getNodeByIdAsync:async id=>nodes.get(id)||null,
  createPage:()=>{const p=make('PAGE');root.appendChild(p);return p;},
  createFrame:()=>{const n=make('FRAME');api.currentPage.appendChild(n);return n;},
  createSection:()=>{const n=make('SECTION');api.currentPage.appendChild(n);return n;},
  createRectangle:()=>{const n=make('RECTANGLE');api.currentPage.appendChild(n);return n;},
  createText:()=>{const n=make('TEXT');api.currentPage.appendChild(n);return n;},
  createComponent:()=>{const n=make('COMPONENT');api.currentPage.appendChild(n);return n;},
  createNodeFromSvg:svg=>{if(++svgCalls===options.failSvgAt)throw Error('SVG failure fixture');assert.match(svg,/<svg.*width=/);const n=make('FRAME');n.appendChild(make('VECTOR'));return n;},
  createTextStyle:()=>asset('Text'),
  variables:{createVariableCollection:name=>({...asset(name),defaultModeId:'mode'}),createVariable:name=>asset(name),setBoundVariableForPaint:(paint,key,variable)=>({...paint,boundVariables:{[key]:{id:variable.id}}})},
  viewport:{scrollAndZoomIntoView:()=>{}},
 };
 return{api,nodes,assets,oldPage,oldSnapshot,original};
}
test('Dữ liệu đủ 59 cặp, 37 kiểu bố cục, đúng viewport và không vượt khung',()=>{
 const f=fixture();preflight(f.api,data,data.pageName);assert.equal(data.screens.length,118);
 assert.equal(new Set(data.screens.map(s=>s.tree.kind)).size,37);
 assert.deepEqual(Object.fromEntries(['ADMIN','STAFF','CUSTOMER'].map(role=>[role,data.screens.filter(s=>s.role===role).length])),{ADMIN:28,STAFF:50,CUSTOMER:40});
});
test('Tạo mới 118 frame, giữ toàn bộ thiết kế cũ; có instance, Auto Layout, biến và đúng font',async()=>{
 const f=fixture(),r=await createWireframes(f.api,data,data.pageName);
 assert.equal(f.original(),f.oldSnapshot);assert.equal(f.api.root.children.length,2);
 assert.equal(r.frames.length,118);assert.equal(r.groups.length,3);assert.equal(r.images,0);
 assert.ok(r.components>20);assert.ok(r.instanceCount>200);assert.ok(r.textCount>1000);assert.ok(r.autoLayoutCount>400);
 assert.ok(r.fonts.every(font=>font.family==='Be Vietnam Pro'));assert.equal(r.previousDesignsModified,false);
 for(const group of r.groups){const frames=r.frames.filter(s=>s.groupId===group);for(const desktop of frames.filter(s=>s.device==='desktop')){
  const mobile=frames.find(s=>s.key===desktop.key&&s.device==='mobile');
  const d=f.nodes.get(desktop.id),m=f.nodes.get(mobile.id);assert.ok(m.y>d.y+d.height);assert.equal(m.x+m.width/2,d.x+d.width/2);
 }}
 const before=f.api.root.children.length;assert.throws(()=>preflight(f.api,data,data.pageName),/đã tồn tại/);assert.equal(f.api.root.children.length,before);
});
test('Thiếu font được chặn trước khi tạo page hoặc tài nguyên',async()=>{
 const f=fixture({missingFont:'Semi Bold'});await assert.rejects(()=>createWireframes(f.api,data,data.pageName),/Thiếu font/);
 assert.equal(f.api.root.children.length,1);assert.equal(f.assets.size,0);assert.equal(f.original(),f.oldSnapshot);
});
test('Lỗi giữa lúc dựng chỉ xóa page và tài nguyên mới, giữ màn cũ',async()=>{
 const f=fixture({failSvgAt:3});await assert.rejects(()=>createWireframes(f.api,data,data.pageName),/SVG failure/);
 assert.equal(f.api.root.children.length,1);assert.equal(f.assets.size,0);assert.equal(f.original(),f.oldSnapshot);
});
test('Sai file, màu hoặc thiếu cặp đều bị từ chối trước mutation',async()=>{
 const f=fixture();assert.throws(()=>preflight({...f.api,fileKey:'wrong'},data,data.pageName),/đúng file/);
 assert.throws(()=>preflight(f.api,{...data,colors:{...data.colors,primary:'rgb(12,30,40)'}},data.pageName),/Màu/);
 assert.throws(()=>preflight(f.api,{...data,screens:data.screens.slice(1)},data.pageName),/59 cặp/);
 assert.equal(f.api.root.children.length,1);assert.equal(f.original(),f.oldSnapshot);
 for(const h of Object.values(data.colors))for(const v of Object.values(rgb(h)))assert.ok(v>=0&&v<=1);
});
test('Popup mới có nút đóng phủ góc trái ảnh, biểu mẫu email và HSD vẫn có vùng đúng',()=>{
 const popup=data.screens.find(s=>s.key==='C20'&&s.device==='desktop');
 let found;const visit=n=>{if(n.name==='Popup ảnh / Nút đóng góc trái')found=n;for(const c of n.children||[])visit(c);};visit(popup.tree);
 assert.ok(found);assert.equal(found.children[1].text,'×');assert.equal(found.children[1].x,12);assert.equal(found.children[1].y,12);
 const textFor=key=>JSON.stringify(data.screens.find(s=>s.key===key).tree);
 assert.match(textFor('A09'),/Email/);assert.match(textFor('S07'),/Giá vốn/);assert.match(textFor('S07'),/Giá niêm yết/);assert.match(textFor('S23'),/Hạn sử dụng/);
});
test('UI đóng gói được nhúng nguồn, plugin không dùng ảnh chụp UI làm layer',()=>{
 const fs=require('node:fs');const html=fs.readFileSync(__dirname+'/ui.html','utf8');
 assert.ok(!html.includes('/*DATA*/'));assert.ok(html.includes('Tạo bộ phác thảo mới'));
 const code=fs.readFileSync(__dirname+'/code.js','utf8');assert.ok(!code.includes('createImage('));assert.ok(!code.includes('getLocalTextStylesAsync'));
});
