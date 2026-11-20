// Bộ chọn khoảng ngày dùng chung cho báo cáo; chuyển giá trị thành ngày mà API hiểu.
import { DatePicker, Select } from 'antd';
import dayjs from 'dayjs';
import { getReportPeriod, REPORT_PERIODS } from '../utils/reportRange';
const ReportFilters = ({
  from,
  to,
  onChange,
}: {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}) => (
  <div className="mb-6 flex flex-wrap gap-3">
    <Select className="w-full sm:w-56" aria-label="Chọn kỳ báo cáo"
      value={REPORT_PERIODS.find((period) => { const range = getReportPeriod(period.value); return range.from === from && range.to === to; })?.value || 'custom'}
      options={[...REPORT_PERIODS, { value: 'custom', label: 'Khoảng ngày tùy chọn' }]}
      onChange={(period) => { if (period !== 'custom') { const range = getReportPeriod(period); onChange(range.from, range.to); } }} />
    <DatePicker.RangePicker
      aria-label="Khoảng thời gian báo cáo"
      className="w-full sm:w-auto"
      allowClear={false}
      format="DD/MM/YYYY"
      value={[dayjs(from), dayjs(to)]}
      onChange={(dates) => {
        if (dates?.[0] && dates[1]) onChange(dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD'));
      }}
    />
  </div>
);
export default ReportFilters;
