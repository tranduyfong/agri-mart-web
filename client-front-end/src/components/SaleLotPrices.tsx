import { sortSaleLots, type SaleLot } from '../utils/lotPricing';
import { formatPrice } from '../utils/format';

// Hiện tất cả giá còn bán, kể cả khi lượng đang chọn chỉ lấy từ một lô.
const SaleLotPrices = ({ lots = [], unit, discount = 0 }: { lots?: SaleLot[]; unit: string; discount?: number }) => {
  if (lots.length < 2) return null;
  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-gray-900">Giá theo hạn sử dụng</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-gray-500">
            <tr>
              <th className="pb-2 pr-3 font-medium">Hạn sử dụng</th>
              <th className="pb-2 pr-3 font-medium">Còn hàng</th>
              <th className="pb-2 text-right font-medium">Giá / {unit}</th>
            </tr>
          </thead>
          <tbody>
            {sortSaleLots(lots).map((lot) => (
              <tr key={lot.batch_code} className="border-t border-gray-100">
                <td className="py-2 pr-3 whitespace-nowrap">{new Date(lot.expiry_date).toLocaleDateString('vi-VN')}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{lot.quantity.toLocaleString('vi-VN')} {unit}</td>
                <td className="py-2 text-right whitespace-nowrap font-semibold text-primary">
                  {formatPrice(Math.round(lot.list_price * (1 - discount / 100)))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs leading-5 text-gray-500">Lô gần hết hạn được lấy trước. Nếu mua qua nhiều lô, tổng tiền tính theo giá của từng lô.</p>
    </div>
  );
};
export default SaleLotPrices;
