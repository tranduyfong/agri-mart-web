// Thông báo các dòng thiếu giá vốn/mốc lịch sử để người xem không hiểu nhầm số liệu chưa đầy đủ.
import { Alert } from 'antd';
import type { RevenueReport } from '../types/admin';
const ReportQuality = ({ quality }: { quality: RevenueReport['quality'] }) => (
  <div className="space-y-3">
    {quality.missing_expiry_cost_lots > 0 && <Alert type="warning" showIcon title={`${quality.missing_expiry_cost_lots} lô hết hạn thiếu giá vốn; chưa tính được lợi nhuận đầy đủ.`} />}
    {quality.missing_recovered_cost_orders > 0 && <Alert type="warning" showIcon title={`${quality.missing_recovered_cost_orders} đơn nhập lại thiếu giá vốn lịch sử.`} />}
    {quality.unknown_voucher_scope_orders > 0 && <Alert type="info" showIcon title={`${quality.unknown_voucher_scope_orders} đơn cũ có mã chưa xác định được nhóm; tổng tiền voucher vẫn được tính.`} />}
    {quality.missing_cost_lines > 0 && (
      <Alert
        type="warning"
        showIcon
        title={`Có ${quality.missing_cost_lines} dòng hàng chưa đủ giá vốn lịch sử.`}
        description="Giá vốn và lợi nhuận để trống khi chưa đủ dữ liệu. Các đơn mới lưu giá vốn theo đúng lô khi đặt hàng."
      />
    )}
    {quality.legacy_completion_dates > 0 && (
      <Alert
        type="info"
        showIcon
        title={`${quality.legacy_completion_dates} đơn cũ chưa lưu thời điểm hoàn tất; báo cáo dùng ngày tạo đơn cho các đơn này.`}
      />
    )}
  </div>
);
export default ReportQuality;
