import { useCallback, useState } from 'react';
import { Button, Drawer, Input, Modal, Space, Table } from 'antd';
import PageHeader from '../../components/PageHeader';
import Panel from '../../components/Panel';
import LoadingCard from '../../components/LoadingCard';
import useData from '../../hooks/useData';
import supplierService from '../../services/supplierService';
import { formatPrice } from '../../utils/format';
import { tablePagination } from '../../utils/tablePagination';
import type { Supplier } from '../../types/supplier';
import SupplierForm from './SupplierForm';
import SupplierDetailSection from './SupplierDetailSection';
import ReportFilters from '../../components/ReportFilters';
import ColumnChart from '../../components/ColumnChart';
import MetricCard from '../../components/MetricCard';
import { getReportPeriod } from '../../utils/reportRange';

const SupplierListSection = () => {
  const [query, setQuery] = useState({ ...getReportPeriod(), keyword: '', pageNumber: 0, pageSize: 10 });
  const [editing, setEditing] = useState<Supplier | null>(null), [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Supplier | null>(null);
  const load = useCallback(() => supplierService.getSuppliers(query), [query]);
  const { data, error, reload } = useData(load);
  const loadReport = useCallback(() => supplierService.getReport({ from: query.from, to: query.to }), [query.from, query.to]);
  const report = useData(loadReport);
  return <>
    <PageHeader title="Quản lý nhà cung cấp" description="Thông tin liên hệ và giá trị hàng đã nhập từ từng nhà cung cấp."
      actions={<Button type="primary" onClick={() => { setEditing(null); setOpen(true); }}>+ Thêm nhà cung cấp</Button>} />
    <ReportFilters from={query.from} to={query.to} onChange={(from, to) => setQuery({ ...query, from, to, pageNumber: 0 })} />
    {report.data ? <div className="mb-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <MetricCard label="Tiền nhập từ nhà cung cấp trong kỳ" value={formatPrice(report.data.items.reduce((sum, item) => sum + item.amount, 0))} hint="Chỉ tính phiếu nhập đã ghi nhận" />
        <MetricCard label="Nhà cung cấp có nhập hàng" value={report.data.items.filter((item) => item.receipt_count > 0).length} hint="Theo khoảng thời gian đã chọn" />
      </div>
      <ColumnChart title="Giá trị nhập hàng theo nhà cung cấp" formatValue={formatPrice}
        data={report.data.items.map((item) => ({ label: item.name, amount: item.amount }))}
        series={[{ key: 'amount', label: 'Tiền nhập hàng', color: '#287b32' }]} />
    </div> : <LoadingCard error={report.error} onRetry={report.reload} />}
    <Input.Search className="mb-6 w-full! sm:w-96!" placeholder="Tìm mã, tên hoặc số điện thoại" allowClear
      onSearch={keyword => setQuery({ ...query, keyword, pageNumber: 0 })} />
    {!data ? <LoadingCard error={error} onRetry={reload} /> : <Panel title="Danh sách nhà cung cấp">
      <Table rowKey="id" dataSource={data.data} scroll={{ x: 900 }}
        pagination={tablePagination(query.pageNumber, data.totalElements, pageNumber => setQuery({ ...query, pageNumber }))} columns={[
          { title: 'Mã', dataIndex: 'code' }, { title: 'Tên nhà cung cấp', dataIndex: 'name' },
          { title: 'Điện thoại', dataIndex: 'phone', render: value => value || '—' },
          { title: 'Phiếu nhập trong kỳ', dataIndex: 'receipt_count' }, { title: 'Giá trị nhập trong kỳ', dataIndex: 'total_amount', render: formatPrice },
          { title: 'Thao tác', render: (_, supplier) => <Space>
            <Button type="link" onClick={() => setSelected(supplier)}>Chi tiết</Button>
            <Button type="link" onClick={() => { setEditing(supplier); setOpen(true); }}>Chỉnh sửa</Button>
          </Space> },
        ]} />
    </Panel>}
    <Modal open={open} title={editing ? 'Chỉnh sửa nhà cung cấp' : 'Thêm nhà cung cấp'} footer={null} destroyOnHidden onCancel={() => setOpen(false)}>
      {open && <SupplierForm key={editing?.id || 'new'} supplier={editing} onSaved={() => { setOpen(false); reload(); report.reload(); }} />}
    </Modal>
    <Drawer open={!!selected} title={selected?.name} onClose={() => setSelected(null)} size="large" destroyOnHidden>
      {selected && <SupplierDetailSection key={selected.id} id={selected.id} />}
    </Drawer>
  </>;
};
export default SupplierListSection;
