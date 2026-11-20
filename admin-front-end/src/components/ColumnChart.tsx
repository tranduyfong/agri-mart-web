import { useEffect, useRef, useState } from 'react';
import { Empty, Tooltip } from 'antd';
import Panel from './Panel';

export interface ChartSeries { key: string; label: string; color: string }
export interface ChartRow { label: string; [key: string]: string | number }
interface Props {
  title: string;
  data: ChartRow[];
  series: ChartSeries[];
  formatValue?: (value: number) => string;
  note?: string;
}

// Biểu đồ cột dùng lại cho tiền, số đơn và lượng hàng. Giữ cả trục âm khi có điều chỉnh/hoàn đơn.
const ColumnChart = ({ title, data, series, formatValue = (value) => value.toLocaleString('vi-VN'), note }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(900);
  // Đo khung thực tế để biểu đồ luôn phủ hết chiều ngang, kể cả sau khi đổi kích thước cửa sổ.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => setContainerWidth(container.clientWidth));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  const values = data.flatMap((row) => series.map((item) => Number(row[item.key]) || 0));
  const max = Math.max(1, ...values), min = Math.min(0, ...values);
  const width = Math.max(280, containerWidth, 150 + data.length * Math.max(80, series.length * 28));
  const height = containerWidth >= 768 ? 460 : 390;
  const left = 115, plotHeight = height - 110, plotWidth = width - left - 35;
  const y = (value: number) => 30 + (max - value) / (max - min) * plotHeight;
  const groupWidth = plotWidth / Math.max(1, data.length);
  const barWidth = Math.min(64, groupWidth * 0.75 / series.length);
  return (
    <Panel>
      <h2 className="mb-4 text-center text-lg font-semibold sm:text-xl">{title}</h2>
      <div className="mb-6 flex flex-wrap justify-center gap-4 text-sm">
        {series.map((item) => <span key={item.key} className="flex items-center gap-2"><i className="h-3 w-3 rounded" style={{ background: item.color }} />{item.label}</span>)}
      </div>
      <div ref={containerRef} className="w-full min-w-0">
      {!data.length ? <Empty description="Chưa có dữ liệu trong kỳ" /> : (
        <div className="w-full overflow-x-auto" tabIndex={0} aria-label={title}>
          <svg className="mx-auto block" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
            <title>{title}</title>
            {Array.from({ length: 5 }, (_, index) => {
              const value = min + (max - min) * index / 4;
              return <g key={index}><line x1={left} x2={width - 35} y1={y(value)} y2={y(value)} stroke="#e6ece5" />
                <text x={left - 12} y={y(value) + 4} textAnchor="end" fontSize="12" fill="#737d72">{formatValue(Math.round(value))}</text></g>;
            })}
            {data.map((row, index) => (
              <g key={index}>
                {series.map((item, position) => {
                  const value = Number(row[item.key]) || 0;
                  const x = left + groupWidth * (index + 0.5) + (position - series.length / 2) * barWidth;
                  return <Tooltip key={item.key} title={`${row.label} · ${item.label}: ${formatValue(value)}`}>
                    <rect tabIndex={0} aria-label={`${row.label} · ${item.label}: ${formatValue(value)}`}
                      x={x} y={Math.min(y(0), y(value))} width={Math.max(3, barWidth - 3)}
                      height={Math.max(2, Math.abs(y(value) - y(0)))} rx={4} fill={item.color} />
                  </Tooltip>;
                })}
                <text x={left + groupWidth * (index + 0.5)} y={height - 45} textAnchor="middle" fontSize="13" fill="#737d72">
                  {String(row.label).length > 16 ? String(row.label).slice(0, 15) + '…' : row.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
      </div>
      {note && <p className="mt-3 text-center text-xs leading-6 text-muted">{note}</p>}
    </Panel>
  );
};
export default ColumnChart;
