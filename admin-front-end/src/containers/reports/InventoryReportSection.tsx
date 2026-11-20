// Báo cáo nhập/bán/tồn theo SKU và đơn vị; có bộ lọc, cảnh báo dữ liệu và xuất CSV.
import { useCallback, useState } from 'react';
import { Alert, App, Button, Input, Select, Table, Tabs } from 'antd';
import PageHeader from '../../components/PageHeader';
import Panel from '../../components/Panel';
import ReportFilters from '../../components/ReportFilters';
import InventorySummary from './InventorySummary';
import LoadingCard from '../../components/LoadingCard';
import useData from '../../hooks/useData';
import adminService from '../../services/adminService';
import reportService from '../../services/reportService';
import { tablePagination } from '../../utils/tablePagination';
import { getErrorMessage } from '../../utils/errorMessage';
import { downloadCsv } from '../../utils/exportCsv';
import { getReportPeriod } from '../../utils/reportRange';
import ColumnChart from '../../components/ColumnChart';
// Biểu diễn số hoặc giá trị chưa có dữ liệu mà không biến thiếu dữ liệu thành số 0.
const number = (value: number) => value.toLocaleString('vi-VN');
const InventoryReportSection = () => {
  const { message } = App.useApp();
  const [query, setQuery] = useState({
    ...getReportPeriod(),
    category_id: '',
    keyword: '',
    unit: '',
    sort: 'sold_desc',
    pageNumber: 0,
    pageSize: 10,
  });
  const [exporting, setExporting] = useState(false);
  const [chartUnit, setChartUnit] = useState('');
  const [activeTab, setActiveTab] = useState('inventory');
  const { data: lookups } = useData(adminService.getLookups);
  const load = useCallback(() => reportService.getInventory(query), [query]);
  const { data, error, reload } = useData(load);
  const units = data?.meta.movements.map((row) => row.unit).sort((a, b) => a.localeCompare(b, 'vi')) || [];
  const selectedUnit = units.includes(chartUnit) ? chartUnit : units[0] || '';
  const movement = data?.meta.movements.find((row) => row.unit === selectedUnit);
  const bestSellers = data?.meta.best_sellers.filter((row) => row.unit === selectedUnit) || [];
  // Tải dữ liệu báo cáo cần xuất và đổi thành CSV theo SKU/đơn vị.
  const exportReport = async () => {
    setExporting(true);
    try {
      const first = await reportService.getInventory({
        ...query,
        pageNumber: 0,
        pageSize: 100,
      });
      const rows = [...first.data];
      for (let page = 1; page < first.totalPages; page++) {
        const next = await reportService.getInventory({
          ...query,
          pageNumber: page,
          pageSize: 100,
        });
        rows.push(...next.data);
      }
      downloadCsv(
        'nhap-ban-ton-' + query.from,
        rows.map((row) => ({
          'Từ ngày': query.from,
          'Đến ngày': query.to,
          'Sản phẩm': row.name,
          SKU: row.sku,
          'Đơn vị': row.unit,
          'Nhập trong kỳ': row.imported_quantity,
          'Bán hoàn tất trong kỳ': row.sold_quantity,
          'Hoàn đơn trong kỳ': row.returned_quantity,
          'Tồn hết hạn trong kỳ': row.expired_quantity,
          'Đang phân bổ hiện tại': row.reserved_quantity,
          'Tồn sổ hiện tại': row.stock_quantity,
          'Còn hạn hiện tại': row.available_quantity,
        })),
      );
    } catch (reason) {
      void message.error(getErrorMessage(reason));
    } finally {
      setExporting(false);
    }
  };
  return (
    <>
      <PageHeader
        title="Báo cáo nhập – bán – tồn"
        description="Theo dõi lượng nhập, lượng bán và tồn kho theo từng quy cách, đơn vị."
        actions={
          <Button onClick={() => void exportReport()} loading={exporting} disabled={!data}>
            Xuất CSV ↓
          </Button>
        }
      />
      <ReportFilters
        from={query.from}
        to={query.to}
        onChange={(from, to) => setQuery({ ...query, from, to, pageNumber: 0 })}
      />
      <div className="mb-6 flex flex-wrap gap-3">
        <Select className="w-full sm:w-44" aria-label="Đơn vị báo cáo" value={query.unit}
          options={[{ value: '', label: 'Tất cả đơn vị' }, ...(data?.meta.units || []).map((unit) => ({ value: unit, label: unit }))]}
          onChange={(unit) => setQuery({ ...query, unit, pageNumber: 0 })} />
        <Input.Search
          allowClear
          className="w-full! sm:w-80!"
          placeholder="Tìm tên hoặc SKU"
          onSearch={(keyword) => setQuery({ ...query, keyword, pageNumber: 0 })}
        />
        <Select
          className="w-full sm:w-64"
          allowClear
          placeholder="Tất cả danh mục"
          options={lookups?.categories.map((item) => ({ value: item.id, label: item.name }))}
          onChange={(category_id) => setQuery({ ...query, category_id: category_id || '', pageNumber: 0 })}
        />
      </div>
      {!data ? (
        <LoadingCard error={error} onRetry={reload} />
      ) : (
        <div className="space-y-6">
          <InventorySummary meta={data.meta} total={data.totalElements} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Phân tích hàng hóa</h2>
              <p className="mt-1 text-sm text-muted">Chọn đơn vị để xem biểu đồ và sản phẩm bán chạy.</p>
            </div>
            <Select className="w-full sm:w-48" aria-label="Đơn vị biểu đồ" placeholder="Chọn đơn vị" value={selectedUnit || undefined}
              options={units.map((unit) => ({ value: unit, label: 'Đơn vị: ' + unit }))} onChange={setChartUnit} />
          </div>
          <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
            { key: 'inventory', label: 'Nhập – bán – tồn', children: <div className="space-y-6">
              <ColumnChart title={`Biến động hàng hóa (${selectedUnit || 'chưa có đơn vị'})`}
                data={movement ? [{ label: selectedUnit, ...movement }] : []}
                series={[
                  { key: 'imported_quantity', label: 'Nhập hàng', color: '#71a9d7' },
                  { key: 'sold_quantity', label: 'Xuất bán', color: '#287b32' },
                  { key: 'returned_quantity', label: 'Khách hoàn', color: '#a98bc4' },
                  { key: 'expired_quantity', label: 'Chuyển hết hạn', color: '#d98555' },
                ]} note="Các cột dùng cùng một đơn vị và cùng khoảng thời gian; đổi đơn vị ở phía trên để xem nhóm hàng khác." />
              <Alert
                type="info"
                showIcon
                title="Nhập và bán lọc theo kỳ; các cột tồn kho là số liệu hiện tại."
                description="Hệ thống chưa có sổ điều chỉnh kho theo thời gian, nên không suy đoán tồn đầu hoặc tồn cuối quá khứ. Tồn sổ đã trừ lượng phân bổ cho đơn, vẫn gồm hàng hết hạn chưa xử lý."
              />
              <Panel title="Chi tiết nhập – bán – tồn theo SKU">
                <Table
                  rowKey="id"
                  dataSource={data.data}
                  scroll={{ x: 1100 }}
                  pagination={tablePagination(query.pageNumber, data.totalElements, (pageNumber) =>
                    setQuery({ ...query, pageNumber }),
                  )}
                  columns={[
                    {
                      title: 'Sản phẩm / SKU',
                      render: (_, row) => (
                        <div className="font-medium">
                          {row.name}
                          <p className="mt-1 text-xs font-normal text-muted">{row.sku}</p>
                        </div>
                      ),
                    },
                    { title: 'Đơn vị', dataIndex: 'unit' },
                    { title: 'Trong kỳ đã chọn', children: [
                      { title: 'Nhập hàng', dataIndex: 'imported_quantity', align: 'right', render: number },
                      { title: 'Xuất bán', dataIndex: 'sold_quantity', align: 'right', render: number },
                      { title: 'Khách hoàn', dataIndex: 'returned_quantity', align: 'right', render: number },
                      { title: 'Chuyển hết hạn', dataIndex: 'expired_quantity', align: 'right', render: number },
                    ] },
                    { title: 'Tồn kho hiện tại', children: [
                      { title: 'Đang phân bổ', dataIndex: 'reserved_quantity', align: 'right', render: number },
                      { title: 'Tồn sổ', dataIndex: 'stock_quantity', align: 'right', render: number },
                      { title: 'Còn hạn', align: 'right',
                        dataIndex: 'available_quantity',
                        render: (value: number) => <span className="font-medium text-primary">{number(value)}</span>,
                      },
                    ] },
                  ]}
                />
                <p className="mt-4 text-xs text-muted">
                  Cập nhật tồn lúc {new Date(data.meta.as_of).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} (giờ Việt Nam).
                </p>
              </Panel>
            </div> },
            { key: 'bestsellers', label: 'Sản phẩm bán chạy', children: <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">So sánh lượng bán của các SKU cùng đơn vị, đã loại đơn hoàn.</p>
                <Select className="w-full sm:w-60" aria-label="Sắp xếp bán chạy" value={query.sort}
                  options={[{ value: 'sold_desc', label: 'Bán chạy: cao → thấp' }, { value: 'sold_asc', label: 'Bán chạy: thấp → cao' }]}
                  onChange={(sort) => setQuery({ ...query, sort, pageNumber: 0 })} />
              </div>
              <ColumnChart title={`Sản phẩm bán chạy (${selectedUnit || 'chưa có đơn vị'})`}
                data={bestSellers.map((row) => ({ label: row.name + ' · ' + row.sku, sold: row.retained_sales_quantity }))}
                series={[{ key: 'sold', label: 'Lượng bán giữ lại', color: '#287b32' }]}
                note="Tối đa 30 SKU trong cùng đơn vị, theo thứ tự đã chọn; di chuột/chạm vào cột để xem đầy đủ tên, SKU và số lượng." />
              <Panel title="Xếp hạng sản phẩm theo lượng bán">
                <Table rowKey="id" dataSource={bestSellers} pagination={{ pageSize: 10, showSizeChanger: false }} scroll={{ x: 600 }} columns={[
                  { title: 'Sản phẩm', dataIndex: 'name' }, { title: 'SKU', dataIndex: 'sku' },
                  { title: 'Đơn vị', dataIndex: 'unit' }, { title: 'Lượng bán giữ lại', dataIndex: 'retained_sales_quantity', align: 'right', render: number },
                ]} />
              </Panel>
            </div> },
          ]} />
          {!!data.meta.legacy_receipt_lines && (
            <Alert
              type="warning"
              showIcon
              title={`${data.meta.legacy_receipt_lines} dòng phiếu cũ chưa lưu đơn vị; báo cáo dùng đơn vị hiện tại của SKU.`}
            />
          )}
        </div>
      )}
    </>
  );
};
export default InventoryReportSection;
