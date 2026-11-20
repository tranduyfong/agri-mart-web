import { useCallback, useState } from 'react';
import { Alert, Input, Table } from 'antd';
import useData from '../../hooks/useData';
import newsletterService from '../../services/newsletterService';
import Panel from '../../components/Panel';
import { tablePagination } from '../../utils/tablePagination';
import { formatDate } from '../../utils/format';

const SubscriberList = () => {
  const [query, setQuery] = useState({ keyword: '', pageNumber: 0, pageSize: 10 });
  const load = useCallback(() => newsletterService.getSubscribers(query), [query]);
  const { data, loading, error } = useData(load);
  return (
    <Panel title={`Khách hàng đang đăng ký nhận tin (${data?.totalElements || 0})`}>
      <Input.Search className="mb-4 max-w-md" placeholder="Tìm email đăng ký" allowClear
        onSearch={(keyword) => setQuery({ ...query, keyword, pageNumber: 0 })} />
      {error && <Alert type="error" title={error} className="mb-4" />}
      <Table rowKey="id" loading={loading} dataSource={data?.data || []} scroll={{ x: 550 }}
        pagination={tablePagination(query.pageNumber, data?.totalElements || 0, (pageNumber) => setQuery({ ...query, pageNumber }))}
        columns={[
          { title: 'Khách hàng', dataIndex: 'full_name', render: (name: string | null) => name || 'Email chưa có tài khoản' },
          { title: 'Email', dataIndex: 'email' },
          { title: 'Ngày đăng ký', dataIndex: 'created_at', render: formatDate },
        ]} />
      <p className="mt-3 text-sm text-muted">Bản tin gửi đến tất cả email còn đăng ký tại thời điểm gửi.</p>
    </Panel>
  );
};
export default SubscriberList;
