import { Table } from 'antd';
import Panel from '../../components/Panel';
import { ReportHighlights } from '../../components/ReportSummary';
import type { InventoryMeta } from '../../types/admin';
import { formatPrice } from '../../utils/format';

const number = (value: number) => value.toLocaleString('vi-VN');

// Tiền nhập được tổng hợp riêng; số lượng đối chiếu theo từng đơn vị để không cộng kg với gói, bó...
const InventorySummary = ({ meta, total }: { meta: InventoryMeta; total: number }) => <>
  <ReportHighlights primary={[
    { label: 'Giá trị hàng nhập trong kỳ', value: formatPrice(meta.import_amount), hint: 'Giá vốn nhập theo kỳ và danh mục; không lọc theo từ khóa hoặc đơn vị' },
    { label: 'Phiếu nhập đã ghi nhận', value: number(meta.receipt_count), hint: 'Phiếu có dòng hàng thuộc kỳ và danh mục đã chọn' },
  ]} secondary={[
    { label: 'Quy cách sản phẩm trong kết quả', value: number(total) + ' SKU', hint: 'Bao gồm toàn bộ các trang kết quả' },
    { label: 'Đơn vị được thống kê', value: meta.movements.map((row) => row.unit).join(', ') || 'Chưa có dữ liệu', hint: 'Mỗi đơn vị được tính riêng' },
  ]} />
  <Panel title="Biến động hàng hóa trong kỳ">
    <Table rowKey="unit" size="middle" pagination={false} dataSource={meta.movements} scroll={{ x: 680 }} columns={[
      { title: 'Đơn vị', dataIndex: 'unit', render: (unit: string) => <span className="font-semibold">{unit}</span> },
      { title: 'Nhập hàng', dataIndex: 'imported_quantity', align: 'right', render: number },
      { title: 'Xuất bán', dataIndex: 'sold_quantity', align: 'right', render: number },
      { title: 'Khách hoàn', dataIndex: 'returned_quantity', align: 'right', render: number },
      { title: 'Chuyển hết hạn', dataIndex: 'expired_quantity', align: 'right', render: (value: number) =>
        <span className={value > 0 ? 'font-medium text-amber-700' : ''}>{number(value)}</span> },
    ]} />
    <p className="mt-4 text-xs leading-6 text-muted">Số lượng của toàn bộ kết quả lọc, tách riêng từng đơn vị. Xuất bán tính theo ngày giao xong; khách hoàn tính theo ngày nhận hoàn. Hết hạn là phần còn trong kho của lô chuyển hết hạn trong kỳ.</p>
  </Panel>
</>;

export default InventorySummary;
