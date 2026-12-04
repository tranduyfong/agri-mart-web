import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Input, type InputRef } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import Typed from 'typed.js';
import productService from '../services/productService';
import type { ProductListItem } from '../types/product';
import { getProductDetailPath } from '../utils/constants';
import { getFileUrl } from '../utils/fileUrl';

const hint = 'Bạn đang tìm sản phẩm gì?';
interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  categoryId?: string;
  onSale?: boolean;
  animate?: boolean;
}

export default function ProductSearchBox({ id, value, onChange, onSearch, categoryId, onSale, animate }: Props) {
  const inputRef = useRef<InputRef>(null);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [result, setResult] = useState<{ key: string; items: ProductListItem[] }>();
  const term = value.trim();
  const key = JSON.stringify([term, categoryId, onSale]);
  const open = focused && !dismissed && !!term;
  const animateHint = animate && !focused && !value;

  useEffect(() => {
    const input = inputRef.current?.input;
    if (!input || !animateHint || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    input.placeholder = '';
    const typing = new Typed(input, {
      attr: 'placeholder', strings: ['Tìm rau cải xanh', 'Tìm cà chua', 'Tìm trái cây theo mùa'],
      typeSpeed: 55, backSpeed: 28, backDelay: 1800, loop: true, showCursor: false,
    });
    return () => { typing.destroy(); input.placeholder = hint; };
  }, [animateHint]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await productService.getProducts({ keyword: term, category_id: categoryId, on_sale: onSale, pageSize: 5 }, controller.signal);
        if (!controller.signal.aborted) setResult({ key, items: response.data });
      } catch { /* The full search remains available on failure. */ }
    }, 350);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [open, term, categoryId, onSale, key]);

  return (
    <div className="relative" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
    }} onKeyDown={(event) => { if (event.key === 'Escape') { inputRef.current?.focus(); setDismissed(true); } }}>
      <Input id={id} ref={inputRef} size="large" prefix={<SearchOutlined />} aria-label="Tìm sản phẩm"
        autoComplete="off" value={value} placeholder={hint}
        onFocus={() => { setFocused(true); setDismissed(false); }}
        onChange={(event) => { setResult(undefined); setDismissed(false); onChange(event.target.value); }}
        onPressEnter={(event) => { if (!event.nativeEvent.isComposing) { setDismissed(true); onSearch(); } }} />
      {open && result?.key === key && (
        <ul aria-label="Sản phẩm gợi ý" className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-auto rounded-xl border border-green-100 bg-white p-1 shadow-lg">
          {result.items.map((item) => (
            <li key={item.id}>
              <Link className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-900 hover:bg-green-50 focus:bg-green-50" to={getProductDetailPath(item.slug)}>
                {item.thumbnail_url && <img className="size-9 shrink-0 rounded-md object-contain" alt="" src={getFileUrl(item.thumbnail_url) || undefined} />}
                {item.name}
              </Link>
            </li>
          ))}
          {!result.items.length && <li className="p-3 text-sm text-gray-500">Không tìm thấy sản phẩm phù hợp.</li>}
        </ul>
      )}
    </div>
  );
}
