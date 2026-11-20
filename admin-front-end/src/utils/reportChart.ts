import dayjs from 'dayjs';
import type { RevenueReport } from '../types/admin';

// Nhóm kỳ dài theo tuần/tháng; dùng chung cho biểu đồ tiền và số đơn, giữ nguyên tổng.
export const groupReportDays = (data: RevenueReport['daily']) => {
  const groups = new Map<string, { label: string; revenue: number; imports: number; refunds: number; orders: number }>();
  for (const [index, item] of data.entries()) {
    const label = data.length > 92 ? dayjs(item.date).format('MM/YYYY')
      : data.length > 31 ? 'Từ ' + dayjs(data[Math.floor(index / 7) * 7].date).format('DD/MM')
      : dayjs(item.date).format('DD/MM');
    if (!groups.has(label)) groups.set(label, { label, revenue: 0, imports: 0, refunds: 0, orders: 0 });
    const group = groups.get(label)!;
    group.revenue += item.revenue;
    group.imports += item.import_amount;
    group.refunds += item.refund_amount;
    group.orders += item.order_count;
  }
  return [...groups.values()];
};
