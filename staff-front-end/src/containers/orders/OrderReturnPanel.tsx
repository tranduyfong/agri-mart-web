import { useState } from 'react';
import { Alert, App, Button, Checkbox, Form, Input, Modal, Select } from 'antd';
import Panel from '../../components/Panel';
import orderService from '../../services/orderService';
import type { OrderDetail } from '../../types/staff';
import { formatPrice } from '../../utils/format';
import { getErrorMessage } from '../../utils/errorMessage';

const OrderReturnPanel = ({ order, onSaved }: { order: OrderDetail; onSaved: () => void }) => {
  const [action, setAction] = useState<'return' | 'refund' | null>(null);
  const [busy, setBusy] = useState(false);
  const [form] = Form.useForm();
  const { message } = App.useApp();
  if (!['COMPLETED', 'RETURNED'].includes(order.status)) return null;
  const info = order.return_info;
  const open = (type: 'return' | 'refund') => { form.resetFields(); setAction(type); };
  const submit = async () => {
    let values;
    try { values = await form.validateFields(); } catch { return; }
    if (busy) return;
    setBusy(true);
    try {
      if (action === 'return') {
        await orderService.updateStatus(order.id, { status: 'RETURNED', expected_status: 'COMPLETED', note: values.reason, restock: !!values.restock });
        message.success('Đã ghi nhận hoàn đơn. Tiền chỉ được đánh dấu đã hoàn sau khi xác nhận riêng.');
      } else {
        await orderService.confirmRefund(order.id, { confirmed: values.confirmed, method: values.method, reference: values.reference || '' });
        message.success('Đã ghi nhận hoàn tiền');
      }
      setAction(null);
      onSaved();
    } catch (error) { message.error(getErrorMessage(error)); }
    finally { setBusy(false); }
  };
  return (
    <Panel title="Hoàn đơn và hoàn tiền">
      {order.status === 'COMPLETED' ? (
        <>
          <p className="mb-4 text-sm text-muted">Hoàn toàn bộ đơn đã giao. Chỉ nhập lại kho nếu đã kiểm tra chất lượng và hàng còn hạn.</p>
          <Button danger onClick={() => open('return')}>Hoàn đơn hàng</Button>
        </>
      ) : (
        <div className="space-y-4">
          <Alert showIcon type={info?.refund_status === 'COMPLETED' ? 'success' : 'warning'}
            title={info?.refund_status === 'COMPLETED' ? 'Đã hoàn tiền cho khách' : 'Đã nhận hoàn đơn, chờ hoàn tiền'}
            description={`${info?.reason || ''} · ${info?.restocked ? 'Đã nhập lại đúng lô' : 'Không nhập lại kho'}`} />
          <p>Số tiền hoàn: <strong>{formatPrice(info?.refund_amount || 0)}</strong></p>
          {info?.refunded_at && <p className="text-sm text-muted">Xác nhận lúc {new Date(info.refunded_at).toLocaleString('vi-VN')} · {info.refund_method === 'CASH' ? 'Tiền mặt' : 'Chuyển khoản'} · {info.refund_reference}</p>}
          {info?.refund_status === 'PENDING' && <Button type="primary" onClick={() => open('refund')}>Xác nhận đã hoàn tiền</Button>}
        </div>
      )}
      <Modal open={!!action} title={action === 'return' ? 'Hoàn toàn bộ đơn hàng' : 'Xác nhận tiền đã trả cho khách'}
        okText={action === 'return' ? 'Ghi nhận hoàn đơn' : 'Ghi nhận đã hoàn tiền'} cancelText="Quay lại"
        confirmLoading={busy} cancelButtonProps={{ disabled: busy }} closable={!busy} maskClosable={false}
        onCancel={() => setAction(null)} onOk={() => void submit()}>
        <p className="mb-4">Tổng tiền: <strong>{formatPrice(order.final_amount)}</strong> (gồm phí giao đã thu, sau giảm giá).</p>
        <Form form={form} layout="vertical" disabled={busy} initialValues={{ restock: false, method: 'CASH', confirmed: false }}>
          {action === 'return' ? (
            <>
              <Form.Item name="reason" label="Lý do hoàn đơn" rules={[{ required: true, whitespace: true, message: 'Nhập lý do hoàn đơn.' }]}>
                <Input.TextArea rows={3} maxLength={1000} />
              </Form.Item>
              <Form.Item name="restock" valuePropName="checked"><Checkbox>Đã kiểm tra chất lượng, nhập lại hàng còn hạn vào đúng lô</Checkbox></Form.Item>
              <Alert type="info" showIcon title="Bước này chưa xác nhận tiền đã được hoàn cho khách." />
            </>
          ) : (
            <>
              <Alert className="mb-4" type="warning" showIcon title="Chỉ xác nhận sau khi đã thực trả tiền. Hệ thống không tự chuyển tiền qua VNPay/ngân hàng." />
              <Form.Item name="method" label="Phương thức hoàn tiền"><Select options={[{ value: 'CASH', label: 'Tiền mặt' }, { value: 'BANK_TRANSFER', label: 'Chuyển khoản' }]} /></Form.Item>
              <Form.Item noStyle shouldUpdate={(old, next) => old.method !== next.method}>
                {() => <Form.Item name="reference" label="Mã giao dịch / ghi chú" rules={[{ required: form.getFieldValue('method') === 'BANK_TRANSFER', whitespace: true, message: 'Nhập mã giao dịch chuyển khoản.' }]}>
                  <Input maxLength={200} />
                </Form.Item>}
              </Form.Item>
              <Form.Item name="confirmed" valuePropName="checked" rules={[{ validator: (_, value) => value ? Promise.resolve() : Promise.reject(new Error('Cần xác nhận đã thực trả tiền.')) }]}>
                <Checkbox>Tôi xác nhận đã hoàn đủ tiền cho khách</Checkbox>
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </Panel>
  );
};
export default OrderReturnPanel;
