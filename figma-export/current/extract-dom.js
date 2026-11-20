// Đọc chữ, vector và ảnh nội dung riêng lẻ; không dùng ảnh chụp trang làm thiết kế.
(() => {
  const palette = new Map();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const color = text => {
    if (palette.has(text)) return palette.get(text);
    // Để trình duyệt đổi cả OKLCH/OKLab/color-mix của Tailwind sang sRGB, không đọc nhầm góc hue thành màu xanh.
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = text || 'transparent';
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    const value = { r:r/255, g:g/255, b:b/255, a:a/255 };
    palette.set(text, value);
    return value;
  };
  const matchingParen = (text, start) => {
    let depth = 0;
    for (let index = start; index < text.length; index++) {
      if (text[index] === '(') depth++;
      if (text[index] === ')' && --depth === 0) return index;
    }
    return text.length - 1;
  };
  const gradient = text => {
    const start = text.indexOf('linear-gradient(');
    if (start < 0) return undefined;
    const open = start + 'linear-gradient'.length;
    const body = text.slice(open + 1, matchingParen(text, open));
    const parts = []; let depth = 0, from = 0;
    for (let index = 0; index < body.length; index++) {
      if (body[index] === '(') depth++;
      if (body[index] === ')') depth--;
      if (body[index] === ',' && depth === 0) { parts.push(body.slice(from,index).trim()); from = index + 1; }
    }
    parts.push(body.slice(from).trim());
    const header = /^(to |in |[-\d.]+(?:deg|turn|rad))/.test(parts[0]) ? parts.shift() : '';
    const directions = { 'to top':0, 'to right':90, 'to bottom':180, 'to left':270 };
    const direction = Object.keys(directions).find(value => header.startsWith(value));
    let angle = direction ? directions[direction] : parseFloat(header);
    if (!Number.isFinite(angle)) angle = 180;
    if (header.includes('turn')) angle *= 360;
    if (header.includes('rad')) angle *= 180 / Math.PI;
    const stops = parts.map((part,index) => {
      const end = /^[a-z-]+\(/i.test(part) ? matchingParen(part,part.indexOf('(')) + 1 : part.search(/\s/);
      const cssColor = end < 0 ? part : part.slice(0,end);
      const position = end < 0 ? NaN : parseFloat(part.slice(end).trim());
      return { color:color(cssColor), position:Number.isFinite(position) ? Math.max(0,Math.min(1,position/100)) : index / Math.max(1,parts.length-1) };
    });
    return stops.length > 1 ? { angle, stops } : undefined;
  };
  const svgColors = text => text.replace(/(?:oklch|oklab|color)\([^)]*\)/g, css => {
    const value = color(css);
    return `rgba(${Math.round(value.r*255)},${Math.round(value.g*255)},${Math.round(value.b*255)},${value.a})`;
  });
  const bounds = element => {
    const r = element.getBoundingClientRect();
    return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
  };
  const font = style => ({ family: 'Be Vietnam Pro', weight: Number(style.fontWeight) || 400, italic: style.fontStyle === 'italic',
    size: parseFloat(style.fontSize) || 16, lineHeight: parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.4,
    letterSpacing: parseFloat(style.letterSpacing) || 0, color: color(style.color), align: style.textAlign });
  const textNode = (node, style) => {
    const value = node.textContent.replace(/\s+/g, ' ').trim();
    if (!value) return null;
    const range = document.createRange(); range.selectNodeContents(node);
    const r = range.getBoundingClientRect(); if (!r.width || !r.height) return null;
    const f = font(style), lineCount = range.getClientRects().length;
    return { type: 'text', name: value.slice(0, 60), text: value, x: r.x + scrollX,
      y: r.y + scrollY - (lineCount === 1 ? Math.max(0, f.lineHeight - r.height) / 2 : 0),
      width: r.width + 1, height: Math.max(r.height, f.lineHeight), font: f };
  };
  function visit(element) {
    if (element.nodeType === Node.TEXT_NODE) return textNode(element, getComputedStyle(element.parentElement));
    if (element.nodeType !== Node.ELEMENT_NODE || ['SCRIPT','STYLE','LINK','META','NOSCRIPT'].includes(element.tagName)) return null;
    const s = getComputedStyle(element), r = bounds(element);
    if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || element.getAttribute('aria-hidden') === 'true' || r.width <= 0 || r.height <= 0) return null;
    if (element.closest('.slick-slide[aria-hidden="true"]')) return null;
    const tag = element.tagName.toLowerCase();
    if (tag === 'svg') {
      const clone = element.cloneNode(true);
      clone.setAttribute('xmlns','http://www.w3.org/2000/svg'); clone.setAttribute('width',r.width); clone.setAttribute('height',r.height);
      clone.setAttribute('color',s.color); clone.setAttribute('font-family','Be Vietnam Pro');
      if (!clone.hasAttribute('viewBox')) clone.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);
      let markup = svgColors(new XMLSerializer().serializeToString(clone).replace(/currentColor/g,s.color));
      if (element.getAttribute('role') === 'img' && element.querySelector('text')) {
        clone.querySelectorAll('text').forEach(node=>node.remove());
        const vectors = { type:'svg',name:'Biểu đồ / Cột và trục',...r,markup:svgColors(new XMLSerializer().serializeToString(clone).replace(/currentColor/g,s.color)) };
        const labels = [...element.querySelectorAll('text')].map(node=>({type:'text',name:node.textContent,text:node.textContent,...bounds(node),font:font(getComputedStyle(node))})).filter(node=>node.width>0&&node.height>0);
        return {type:'frame',name:element.getAttribute('aria-label'),tag:'chart',...r,background:color('transparent'),opacity:1,clip:false,radius:[0,0,0,0],borders:[0,0,0,0].map(()=>({width:0,color:color('transparent')})),children:[vectors,...labels]};
      }
      return { type: 'svg', name: element.getAttribute('aria-label') || 'Icon / ' + (element.closest('[aria-label]')?.getAttribute('aria-label') || 'vector'), ...r, markup };
    }
    const bg = /url\(["']?([^"')]+)["']?\)/.exec(s.backgroundImage)?.[1];
    const borders = ['Top','Right','Bottom','Left'].map(edge => ({ width: parseFloat(s['border'+edge+'Width']) || 0, color: color(s['border'+edge+'Color']) }));
    const result = { type: 'frame', name: element.getAttribute('aria-label') || element.getAttribute('alt') || tag,
      tag, ...r, background: color(s.backgroundColor), opacity: Number(s.opacity),
      clip: ['hidden','auto','scroll','clip'].includes(s.overflowX) || ['hidden','auto','scroll','clip'].includes(s.overflowY),
      radius: [s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomRightRadius,s.borderBottomLeftRadius].map(v=>parseFloat(v)||0), borders,
      children: [], image: tag === 'img' ? element.currentSrc || element.src : bg || undefined,
      imageMode: (tag === 'img' ? s.objectFit : s.backgroundSize) === 'contain' ? 'FIT' : 'FILL',
      gradient: gradient(s.backgroundImage),
      layout: s.display === 'flex' || s.display === 'inline-flex' ? { direction: s.flexDirection.startsWith('column') ? 'VERTICAL' : 'HORIZONTAL',
        wrap: s.flexWrap, gap: parseFloat(s.gap) || 0, justify: s.justifyContent, align: s.alignItems,
        padding: [s.paddingTop,s.paddingRight,s.paddingBottom,s.paddingLeft].map(v=>parseFloat(v)||0) } : undefined,
      reusable: tag === 'button' || tag === 'input' || tag === 'img' || element.getAttribute('role') === 'button',
    };
    if (['input','textarea'].includes(tag)) {
      if (['checkbox','radio','file','hidden'].includes(element.type)) {
        if (['checkbox','radio'].includes(element.type) && element.checked) result.children.push({ type:'text', name:'Checked', text:'✓', x:r.x+2, y:r.y, width:r.width, height:r.height, font:{...font(s),size:12,color:color('#287a32')} });
      } else if (element.value || element.placeholder) {
        const f = font(s); if (!element.value) f.color={r:0.62,g:0.65,b:0.61,a:1};
        const value = element.type === 'password' && element.value ? '••••••••' : element.value || element.placeholder;
        result.children.push({type:'text',name:'Value',text:value,x:r.x+(parseFloat(s.paddingLeft)||0),y:r.y+Math.max(0,(r.height-f.lineHeight)/2),width:Math.max(1,r.width-(parseFloat(s.paddingLeft)||0)-(parseFloat(s.paddingRight)||0)),height:f.lineHeight,font:f});
      }
    } else if (tag !== 'img') {
      result.children = [...element.childNodes].map(visit).filter(Boolean);
    }
    if (!result.children.length && !result.image && !result.background.a && !borders.some(b=>b.width&&b.color.a)) return null;
    return result;
  }
  const tree = visit(document.body);
  tree.x = 0; tree.y = 0; tree.width = innerWidth; tree.height = Math.max(document.documentElement.scrollHeight,innerHeight);
  return { width: innerWidth, height: tree.height, documentWidth: document.documentElement.scrollWidth, tree:[tree],
    text: document.body.innerText, images:[...document.images].filter(img=>img.complete&&img.naturalWidth).length };
})()
