import ColumnChart from './ColumnChart';
import type { RevenueReport } from '../types/admin';
import { formatPrice } from '../utils/format';
import { groupReportDays } from '../utils/reportChart';

const RevenueChart = ({ data }: { data: RevenueReport['daily'] }) => {
  return <ColumnChart title="Doanh thu, tiền nhập và hoàn tiền trong kỳ" data={groupReportDays(data)}
    formatValue={formatPrice} series={[
      { key: 'revenue', label: 'Doanh thu đơn hoàn tất', color: '#287b32' },
      { key: 'imports', label: 'Tiền nhập hàng', color: '#71a9d7' },
      { key: 'refunds', label: 'Đã hoàn tiền', color: '#e0a04b' },
    ]} note="Di chuột/chạm vào cột để xem giá trị. Khoảng dài được cộng theo tuần/tháng; tổng tiền giữ nguyên." />;
};
export default RevenueChart;
