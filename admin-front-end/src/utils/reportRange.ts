import dayjs from 'dayjs';

export const REPORT_PERIODS = [
  { value: 'today', label: 'Ngày hôm nay' },
  { value: '3days', label: '3 ngày gần nhất' },
  { value: '7days', label: '7 ngày gần nhất' },
  { value: 'month', label: '1 tháng gần nhất' },
  { value: 'quarter', label: '1 quý gần nhất' },
  { value: 'year', label: '1 năm gần nhất' },
];

// Ngày kết thúc theo Việt Nam; cả ngày đầu và cuối đều được tính trong kỳ.
export const getReportPeriod = (period = 'today') => {
  const today = dayjs(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()));
  let start = today;
  if (period === '3days') start = today.subtract(2, 'day');
  if (period === '7days') start = today.subtract(6, 'day');
  if (period === 'month') start = today.subtract(1, 'month').add(1, 'day');
  if (period === 'quarter') start = today.subtract(3, 'month').add(1, 'day');
  if (period === 'year') start = today.subtract(1, 'year').add(1, 'day');
  return { from: start.format('YYYY-MM-DD'), to: today.format('YYYY-MM-DD') };
};
