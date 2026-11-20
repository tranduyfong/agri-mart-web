import { useCallback, useState } from 'react';
import { Alert, Button, Dropdown, Table } from 'antd';
import { Link, useSearchParams } from 'react-router-dom';
import useData from '../../hooks/useData';
import reportService from '../../services/reportService';
import PageHeader from '../../components/PageHeader';
import { ReportHighlights, ReportBreakdown } from '../../components/ReportSummary';
import LoadingCard from '../../components/LoadingCard';
import Panel from '../../components/Panel';
import ReportFilters from '../../components/ReportFilters';
import ReportQuality from '../../components/ReportQuality';
import RevenueChart from '../../components/RevenueChart';
import ColumnChart from '../../components/ColumnChart';
import { formatPrice } from '../../utils/format';
import { downloadCsv } from '../../utils/exportCsv';
import { getReportPeriod } from '../../utils/reportRange';
import { groupReportDays } from '../../utils/reportChart';

const money = (value: number | null) => value === null ? 'Chưa đủ dữ liệu' : formatPrice(value);
const RevenueSection = ({ overview = false }: { overview?: boolean }) => {
  const [params] = useSearchParams();
  const [range, setRange] = useState(() => ({
    from: params.get('from') || getReportPeriod().from,
    to: params.get('to') || getReportPeriod().to,
  }));
  const load = useCallback(() => reportService.getRevenue(range), [range]);
  const { data, error, reload } = useData(load);
  const stats = data?.stats;
  const metrics = stats ? [
    { label: 'Doanh thu ròng trong kỳ', value: stats.net_revenue, hint: 'Đơn hoàn tất trừ giá trị hoàn đơn phát sinh trong kỳ', money: true },
    { label: 'Đơn hoàn tất', value: stats.order_count, hint: 'Đã giao và ghi nhận thanh toán', money: false },
    { label: 'Tổng tiền nhập hàng', value: stats.import_amount, hint: stats.receipt_count + ' phiếu nhập đã ghi nhận', money: true },
    { label: 'Lợi nhuận theo số liệu ghi nhận', value: stats.net_profit, hint: 'Đã trừ giá vốn, hoàn đơn và tồn hết hạn', money: true },
    ...(overview ? [
      { label: 'Đơn đặt trong kỳ', value: stats.created_order_count, hint: 'Bao gồm các trạng thái', money: false },
      { label: 'Đơn chờ xác nhận', value: stats.pending_order_count, hint: 'Cần xử lý hiện tại', money: false },
      { label: 'Sản phẩm', value: data!.overview.products, hint: 'Toàn bộ danh mục cửa hàng', money: false },
      { label: 'Khách hàng', value: data!.overview.customers, hint: 'Tài khoản khách hàng', money: false },
      { label: 'Yêu cầu sản phẩm chờ duyệt', value: data!.overview.pending_changes, hint: 'Thêm, sửa và nhập hàng', money: false },
      { label: 'Email đăng ký', value: data!.overview.subscribers, hint: 'Đang nhận bản tin', money: false },
      { label: 'Nhà cung cấp', value: data!.overview.suppliers, hint: 'Đang lưu trong hệ thống', money: false },
      { label: 'Đơn hoàn trong kỳ', value: stats.return_count, hint: 'Theo thời điểm nhận hoàn', money: false },
    ] : [
      { label: 'Tiền mặt', value: stats.cash_amount, hint: 'Tiền của đơn COD hoàn tất trong kỳ', money: true },
      { label: 'Thanh toán điện tử', value: stats.transfer_amount, hint: 'Tiền của đơn VNPay/điện tử hoàn tất', money: true },
      { label: 'Giảm giá tự động', value: stats.product_discount_amount, hint: 'Khuyến mãi sản phẩm, tách mã voucher', money: true },
      { label: 'Voucher giảm giá sản phẩm', value: stats.voucher_discount_amount, hint: 'Mã áp dụng vào tiền hàng', money: true },
      { label: 'Voucher giảm phí giao', value: stats.shipping_voucher_amount, hint: 'Mã áp dụng vào phí giao hàng', money: true },
      { label: 'Tổng tiền voucher đã dùng', value: stats.voucher_amount, hint: stats.voucher_count + ' đơn đã dùng mã', money: true },
      { label: 'Phí giao thu của khách', value: stats.shipping_fee, hint: 'Sau mã giảm phí giao, trước hoàn đơn', money: true },
      { label: 'Giá vốn xuất bán ròng', value: stats.cost, hint: 'Trừ giá vốn hàng hoàn đã nhập lại', money: true },
      { label: 'Giá trị tồn hết hạn', value: data!.quality.missing_expiry_cost_lots ? null : stats.expired_loss, hint: 'Phần tồn còn lại của lô hết hạn trong kỳ', money: true },
      { label: 'Giá trị nhận hoàn đơn', value: stats.return_amount, hint: 'Ghi nhận theo ngày nhận hoàn', money: true },
      { label: 'Đã hoàn tiền', value: stats.refund_amount, hint: 'Theo ngày thực xác nhận hoàn tiền', money: true },
      { label: 'Còn chờ hoàn tiền', value: stats.pending_refund_amount, hint: 'Các đơn nhận hoàn trong kỳ chưa trả tiền', money: true },
    ]),
  ] : [];
  // Nhóm số liệu thay cho hàng loạt ô riêng, vẫn giữ đầy đủ các khoản trong báo cáo/xuất CSV.
  const summaryMetric = (index: number) => {
    const item = metrics[index];
    return { label: item.label, hint: item.hint,
      value: item.money ? money(item.value) : (item.value || 0).toLocaleString('vi-VN') };
  };
  const groups = overview ? [
    { title: 'Đơn hàng và công việc cần xử lý', indexes: [4, 5, 8, 11] },
    { title: 'Sản phẩm và khách hàng', indexes: [6, 7, 9, 10] },
  ] : [
    { title: 'Thanh toán và giao hàng', indexes: [4, 5, 10] },
    { title: 'Khuyến mãi và voucher', indexes: [6, 7, 8, 9] },
    { title: 'Giá vốn và hàng hết hạn', indexes: [11, 12] },
    { title: 'Hoàn đơn và hoàn tiền', indexes: [13, 14, 15] },
  ];
  const exportReport = (type: string) => {
    if (!data) return;
    downloadCsv('bao-cao-' + type + '-' + data.from, type === 'daily'
      ? data.daily.map((row) => ({ Ngày: row.date, 'Doanh thu': row.revenue, 'Tiền nhập': row.import_amount, 'Hoàn tiền': row.refund_amount, 'Đơn hoàn tất': row.order_count }))
      : metrics.map((item) => ({ 'Chỉ số': item.label, 'Giá trị': item.value, 'Ghi chú': item.hint })));
  };
  return <>
    <PageHeader title={overview ? 'Tổng quan hoạt động' : 'Báo cáo doanh thu'}
      description={overview ? 'Theo dõi đơn hàng, nhập hàng và tình hình cửa hàng trong kỳ.' : 'Doanh thu, vốn nhập, voucher, giao hàng, hoàn đơn và hàng hết hạn.'}
      actions={!overview && <Dropdown trigger={['click']} menu={{ items: [{ key: 'summary', label: 'CSV tổng hợp' }, { key: 'daily', label: 'CSV theo ngày' }], onClick: ({ key }) => exportReport(key) }}>
        <Button disabled={!data}>Xuất báo cáo ↓</Button>
      </Dropdown>} />
    <ReportFilters {...range} onChange={(from, to) => setRange({ from, to })} />
    {!data ? <LoadingCard error={error} onRetry={reload} /> : <div className="space-y-6">
      <ReportHighlights primary={[summaryMetric(0), summaryMetric(3)]} secondary={[summaryMetric(1), summaryMetric(2)]} />
      <ReportQuality quality={data.quality} />
      <RevenueChart data={data.daily} />
      {overview && <ColumnChart title="Đơn hoàn tất trong kỳ" data={groupReportDays(data.daily)}
        series={[{ key: 'orders', label: 'Đơn hoàn tất', color: '#4088bc' }]} />}
      <ReportBreakdown groups={groups.map((group) => ({ title: group.title, items: group.indexes.map(summaryMetric) }))} />
      <Alert type="info" showIcon title="Cách tính lợi nhuận"
        description="Doanh thu đã trừ voucher nên không trừ lại mã lần nữa. Lợi nhuận = doanh thu ròng − giá vốn xuất bán ròng − giá trị tồn hết hạn. Tổng tiền nhập là khoản riêng vì hàng chưa bán vẫn còn trong kho. Phí giao hàng chỉ thống kê tiền thu từ khách; chưa có chi phí vận chuyển/vận hành." />
      <Panel title="Kết quả kinh doanh">
        <Table rowKey={() => 'store'} dataSource={[data.stats]} scroll={{ x: 850 }} pagination={false} columns={[
          { title: 'Đơn hoàn tất', dataIndex: 'order_count' }, { title: 'Doanh thu ròng', dataIndex: 'net_revenue', render: formatPrice },
          { title: 'Giá vốn ròng', dataIndex: 'cost', render: money }, { title: 'Lợi nhuận ghi nhận', dataIndex: 'net_profit', render: money },
          ...(overview ? [{ title: 'Xem', render: () => <Link to={'/reports/revenue?from=' + range.from + '&to=' + range.to}>Chi tiết →</Link> }] : []),
        ]} />
      </Panel>
      {!overview && <Panel title="Đối chiếu thanh toán">
        <Table rowKey="method" dataSource={data.payments} pagination={false} scroll={{ x: 650 }} columns={[
          { title: 'Phương thức', dataIndex: 'method' }, { title: 'Lần mua hoàn tất', dataIndex: 'paid_count' },
          { title: 'Số tiền trước hoàn', dataIndex: 'paid_amount', render: formatPrice },
          { title: 'Chưa thanh toán tạo trong kỳ', dataIndex: 'pending_count' },
        ]} />
      </Panel>}
    </div>}
  </>;
};
export default RevenueSection;
