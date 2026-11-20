import { App, Button } from 'antd';
import { CopyOutlined } from '@ant-design/icons';

// Dùng chung ở thẻ ưu đãi và mã đã áp dụng khi thanh toán.
const CopyCodeButton = ({ code, onImage = false }: { code: string; onImage?: boolean }) => {
  const { message } = App.useApp();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      message.success('Sao chép thành công');
    } catch {
      message.error('Chưa sao chép được. Bạn có thể chọn và sao chép mã bên cạnh.');
    }
  };
  return (
    <Button type="text" size="small" icon={<CopyOutlined />} aria-label={'Sao chép mã ' + code}
      title="Sao chép mã" className={onImage ? 'text-white! hover:bg-white/15!' : undefined} onClick={copy} />
  );
};
export default CopyCodeButton;
