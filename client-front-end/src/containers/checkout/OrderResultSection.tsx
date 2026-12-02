// Hiển thị kết quả đặt hàng, chờ nhân viên xác nhận và cho phép tiếp tục/đối soát thanh toán VNPay.
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Alert, App, Button, Result, Skeleton, Tag } from 'antd';
import {
  CheckCircleFilled,
  ClockCircleOutlined,
  CloseCircleFilled,
  CreditCardOutlined,
  EnvironmentOutlined,
  ExclamationCircleFilled,
  HomeOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import orderService from '../../services/orderService';
import LotPriceDetails from '../../components/LotPriceDetails';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { logout } from '../../store/slices/authSlice';
import { clearAuth, getSavedAccessToken } from '../../utils/authStorage';
import { getErrorMessage } from '../../utils/errorMessage';
import { formatPrice } from '../../utils/format';
import { ROUTES } from '../../utils/constants';
import type { CheckoutOrder } from '../../types/order';
import DeliveryProgress from '../../components/DeliveryProgress';
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from '../../utils/orderStatus';

const formatDate = (value: string) => new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

const OrderResultSection = () => {
  const { code = '' } = useParams();
  const sessionToken = useAppSelector((state) => state.auth.accessToken);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { message } = App.useApp();
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    order: CheckoutOrder;
  } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const requestKey = JSON.stringify([sessionToken, code, retry]);
  const order = result?.key === requestKey ? result.order : null;
  const errorMessage = error?.key === requestKey ? error.message : '';

  // Tải dữ liệu lần đặt theo mã URL; phiên hết hạn thì chuyển đăng nhập cùng đường quay lại.
  useEffect(() => {
    if (!sessionToken) return;
    let outdated = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    orderService
      .getOrder(code)
      .then((data) => {
        if (!outdated) setResult({ key: requestKey, order: data });
      })
      .catch((reason: unknown) => {
        if (outdated) return;
        if (axios.isAxiosError(reason) && reason.response?.status === 401) {
          clearAuth();
          dispatch(logout());
          navigate(ROUTES.LOGIN, { state: { returnTo: location.pathname } });
        } else setError({ key: requestKey, message: getErrorMessage(reason) });
      });
    return () => {
      outdated = true;
    };
  }, [code, requestKey, sessionToken, navigate, dispatch, location.pathname]);

  const isPending =
    order?.payment_method === 'VNPAY' && order.payment_status === 'UNPAID' && order.status === 'CONFIRMED';
  const awaitingConfirmation = order?.status === 'PENDING';
  const isInProgress = !!order && !['COMPLETED', 'CANCELLED', 'RETURNED'].includes(order.status);
  // Khi đơn còn xử lý/chờ xác nhận, kiểm tra lại theo chu kỳ để cập nhật trạng thái và quyền tiếp tục trả tiền.
  useEffect(() => {
    if (!isInProgress) return;
    let outdated = false;
    const timer = window.setInterval(
      () => {
        if (document.hidden) return;
        orderService
          .getOrder(code)
          .then((data) => {
            if (!outdated && getSavedAccessToken() === sessionToken) setResult({ key: requestKey, order: data });
          })
          .catch(() => undefined);
      },
      isPending || awaitingConfirmation ? 5000 : 30000,
    );
    return () => {
      outdated = true;
      window.clearInterval(timer);
    };
  }, [code, isPending, awaitingConfirmation, isInProgress, requestKey, sessionToken]);

  // Yêu cầu backend đối soát với VNPay rồi cập nhật dữ liệu đơn thay vì tự tin tham số URL.
  const checkPayment = async () => {
    setIsBusy(true);
    try {
      const data = await orderService.checkPayment(code);
      if (getSavedAccessToken() !== sessionToken) return;
      setResult({ key: requestKey, order: data });
      if (data.payment_status !== 'PAID' && data.status !== 'CANCELLED')
        message.info('Giao dịch đang chờ xác nhận. Vui lòng kiểm tra lại sau.');
    } catch (reason) {
      message.error(getErrorMessage(reason));
    } finally {
      setIsBusy(false);
    }
  };

  // Xin URL thanh toán khi backend xác nhận đơn đã đủ điều kiện và còn thời hạn.
  const resumePayment = async () => {
    setIsBusy(true);
    try {
      const data = await orderService.getPaymentUrl(code);
      if (getSavedAccessToken() === sessionToken) window.location.assign(data.redirectUrl);
    } catch (reason) {
      message.error(getErrorMessage(reason));
    } finally {
      setIsBusy(false);
    }
  };

  const reviewRequired = order?.status === 'CANCELLED' && order.payment_status === 'PAID';
  const cancelled = order?.status === 'CANCELLED';
  const isCod = order?.payment_method === 'COD';
  const hasCancelledOrder = !!order?.orders.some((entry) => entry.status === 'CANCELLED');
  const totalToShow = isCod && hasCancelledOrder ? order?.amount_due : order?.total;
  const expired = !!order?.payment_expires_at && new Date(order.payment_expires_at) <= new Date();
  const heading = order?.status === 'RETURNED'
    ? (order.return_info?.refund_status === 'COMPLETED' ? 'Đã hoàn đơn và hoàn tiền' : 'Đã hoàn đơn, đang chờ hoàn tiền')
    : reviewRequired
    ? 'Đơn hàng cần được kiểm tra'
    : cancelled
      ? 'Đơn hàng đã hủy'
      : awaitingConfirmation
        ? 'Chờ nhân viên xác nhận đơn hàng'
        : isPending
          ? 'Đơn đã xác nhận, mời bạn thanh toán'
          : order?.status === 'COMPLETED'
            ? 'Giao hàng thành công!'
            : order?.status === 'SHIPPING'
              ? 'Đơn hàng đang được giao'
              : order?.status === 'CONFIRMED'
                ? 'Đơn hàng đang được chuẩn bị'
                : isCod
                  ? 'Đặt hàng thành công!'
                  : 'Thanh toán thành công!';

  return (
    <div className="flex flex-1 items-start justify-center bg-page-gray px-4 py-12 sm:py-20 lg:py-24">
      {!sessionToken ? (
        <Result
          title="Đăng nhập để xem đơn hàng"
          subTitle="Thông tin đơn hàng chỉ hiển thị trong tài khoản đã đặt mua."
          extra={
            <Button
              type="primary"
              onClick={() =>
                navigate(ROUTES.LOGIN, {
                  state: { returnTo: location.pathname },
                })
              }
            >
              Đăng nhập
            </Button>
          }
        />
      ) : errorMessage ? (
        <Result
          status="warning"
          title="Chưa tải được đơn hàng"
          subTitle={errorMessage}
          extra={
            <Button type="primary" onClick={() => setRetry((value) => value + 1)}>
              Thử lại
            </Button>
          }
        />
      ) : !order ? (
        <div className="w-full max-w-2xl rounded-2xl bg-white p-8">
          <Skeleton active paragraph={{ rows: 12 }} />
        </div>
      ) : (
        <section className="w-full max-w-2xl rounded-2xl border border-white bg-[#f8fcfa] p-5 shadow-sm sm:p-8">
          <div className="text-center">
            <span
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl ${reviewRequired || isPending || awaitingConfirmation ? 'bg-amber-50 text-amber-500' : cancelled ? 'bg-red-50 text-red-500' : 'bg-primary/10 text-primary'}`}
            >
              {reviewRequired ? (
                <ExclamationCircleFilled />
              ) : cancelled ? (
                <CloseCircleFilled />
              ) : isPending || awaitingConfirmation ? (
                <ClockCircleOutlined />
              ) : (
                <CheckCircleFilled />
              )}
            </span>
            <h1 className="mt-5 text-xl font-bold text-gray-900 sm:text-2xl">{heading}</h1>
            <p data-order-total className="mt-3 text-3xl font-bold text-gray-900">
              {formatPrice(totalToShow ?? order.total)}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              {order.status === 'RETURNED'
                ? order.return_info?.refund_status === 'COMPLETED'
                  ? 'Cửa hàng đã xác nhận hoàn tiền cho đơn hàng này.'
                  : 'Cửa hàng đã ghi nhận hoàn đơn và đang xử lý hoàn tiền cho bạn.'
                : reviewRequired
                ? 'Đơn đã hủy nhưng hệ thống có ghi nhận thanh toán. Vui lòng liên hệ cửa hàng để kiểm tra và hỗ trợ hoàn tiền.'
                : cancelled
                  ? 'Đơn hàng đã kết thúc. Bạn có thể quay lại cửa hàng để chọn mua sản phẩm.'
                  : awaitingConfirmation
                    ? 'Cửa hàng sẽ gọi điện xác nhận thông tin mua hàng. Nếu chọn VNPay, bạn chỉ thanh toán sau khi nhân viên duyệt đơn. Trang này sẽ tự cập nhật.'
                    : isPending
                      ? 'Nhân viên đã xác nhận đơn. Bạn có 15 phút từ lúc duyệt để thanh toán qua VNPay.'
                      : order.status === 'COMPLETED'
                        ? 'Cảm ơn bạn đã mua sắm tại Chợ Gần Nhà. Chúc bạn có những bữa ăn ngon!'
                        : order.status === 'SHIPPING'
                          ? 'Đơn hàng đang trên đường đến bạn. Vui lòng giữ liên lạc để nhận hàng.'
                          : isCod
                            ? 'Cảm ơn bạn đã đặt hàng. Vui lòng thanh toán khi nhận hàng.'
                            : 'Cảm ơn bạn! Giao dịch đã được xác nhận và đơn hàng đang được xử lý.'}
            </p>
          </div>

          <div className="mt-7 rounded-xl bg-white px-2 py-5 sm:px-4">
            {hasCancelledOrder && !cancelled && (
              <Alert
                className="mb-5"
                type="warning"
                showIcon
                title="Một phần đơn hàng đã hủy"
                description={
                  isCod
                    ? 'Bạn chỉ thanh toán tiền các kiện hàng còn lại. Giá trị các kiện đã hủy được trừ ở phần tổng tiền bên dưới.'
                    : 'Vui lòng liên hệ cửa hàng để đối soát khoản thanh toán và phần tiền cần hoàn cho các kiện đã hủy.'
                }
              />
            )}
            <DeliveryProgress status={order.status} />
            {order.orders.length > 1 && (
              <div className="mt-5 space-y-3 border-t border-gray-100 pt-4 text-sm">
                <p className="font-semibold">Tiến độ từng kiện hàng</p>
                {order.orders.map((entry) => (
                  <div key={entry.code} className="flex flex-wrap justify-between gap-2">
                    <span>{entry.code}</span>
                    <Tag color={ORDER_STATUSES[entry.status].color}>{ORDER_STATUSES[entry.status].label}</Tag>
                  </div>
                ))}
              </div>
            )}
          </div>

          <dl className="mt-7 space-y-4 border-y border-gray-200 py-6 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-gray-500">Mã giao dịch / đơn hàng</dt>
              <dd className="max-w-full break-all font-semibold text-gray-800">{order.checkout_code}</dd>
            </div>
            {order.transaction_code && (
              <div className="flex justify-between gap-3">
                <dt className="text-gray-500">Mã giao dịch VNPay</dt>
                <dd className="break-all font-semibold">{order.transaction_code}</dd>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-gray-500">{order.paid_at ? 'Thời gian thanh toán' : 'Thời gian đặt hàng'}</dt>
              <dd className="font-semibold">{formatDate(order.paid_at || order.created_at)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Phương thức</dt>
              <dd className="font-semibold">{PAYMENT_METHODS[order.payment_method]}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Thanh toán</dt>
              <dd className="font-semibold">{PAYMENT_STATUSES[order.payment_status]}</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-gray-500">Người nhận</dt>
              <dd className="font-semibold">
                {order.shipping_address.recipient_name} · {order.shipping_address.phone}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="text-gray-500">Email liên hệ</dt>
              <dd className="break-all font-semibold">{order.shipping_address.email}</dd>
            </div>
          </dl>

          <div className="flex gap-2 border-b border-gray-200 py-5 text-sm leading-6 text-gray-600">
            <EnvironmentOutlined className="mt-1 shrink-0 text-primary" />
            <p>{order.shipping_address.address_line}</p>
          </div>
          <ul className="space-y-3 border-b border-gray-200 py-5 text-sm">
            {order.items.map((item, index) => (
              <li key={item.variant_id + index} className="flex justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-gray-800">{item.name}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {item.variant_name} · {item.quantity.toLocaleString('vi-VN')} {item.unit}
                  </p>
                </div>
                <div><LotPriceDetails parts={item.price_breakdown} unit={item.unit} /><span className="shrink-0 font-medium text-gray-700">{formatPrice(item.line_total)}</span></div>
              </li>
            ))}
          </ul>
          <dl className="space-y-3 py-5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Tạm tính ({order.items.length} sản phẩm)</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            {order.discount_amount - (order.coupon?.discount_amount || 0) > 0 && (
              <div className="flex justify-between gap-3">
                <dt className="text-gray-500">Ưu đãi sản phẩm</dt>
                <dd className="text-primary">
                  −{formatPrice(order.discount_amount - (order.coupon?.discount_amount || 0))}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Phí giao hàng</dt>
              <dd>{formatPrice(order.shipping_fee)}</dd>
            </div>
            {order.coupon && (
              <div className="flex justify-between gap-3">
                <dt className="min-w-0 break-all text-gray-500">Mã {order.coupon.code}</dt>
                <dd className="shrink-0 text-primary">−{formatPrice(order.coupon.discount_amount)}</dd>
              </div>
            )}
            {isCod && hasCancelledOrder && (
              <div className="flex justify-between gap-3">
                <dt className="text-gray-500">Các kiện hàng đã hủy</dt>
                <dd className="text-primary">−{formatPrice(order.cancelled_amount)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3 border-t border-dashed border-gray-200 pt-5 font-bold text-gray-900">
              <dt>Tổng cộng</dt>
              <dd>{formatPrice(totalToShow ?? order.total)}</dd>
            </div>
          </dl>
          {order.note && (
            <p className="mb-5 rounded-lg bg-white p-3 text-sm leading-6 text-gray-500">
              <span className="font-semibold">Ghi chú: </span>
              {order.note}
            </p>
          )}
          {isPending && (
            <>
              {expired && (
                <Alert
                  className="mb-4"
                  type="warning"
                  showIcon
                  title="Phiên thanh toán đã hết hạn"
                  description="Kiểm tra trạng thái giao dịch để cập nhật kết quả từ VNPay."
                />
              )}
              <div className="mb-3 grid gap-3 sm:grid-cols-2">
                <Button
                  size="large"
                  icon={<ReloadOutlined />}
                  disabled={isBusy}
                  loading={isBusy}
                  onClick={checkPayment}
                >
                  Kiểm tra thanh toán
                </Button>
                <Button
                  type="primary"
                  size="large"
                  icon={<CreditCardOutlined />}
                  disabled={isBusy || expired || !order.can_pay}
                  onClick={resumePayment}
                >
                  Tiếp tục với VNPay
                </Button>
              </div>
            </>
          )}
          {awaitingConfirmation && (
            <Alert
              className="mb-4"
              type="info"
              showIcon
              title="Đơn hàng đã được ghi nhận"
              description="Vui lòng giữ liên lạc để nhân viên gọi điện xác nhận. Bạn có thể quay lại mục Kiểm tra đơn hàng để xem kết quả."
            />
          )}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Link to={cancelled && !reviewRequired ? ROUTES.CART : ROUTES.SHOP}>
              <Button size="large" block>
                {cancelled && !reviewRequired ? 'Về giỏ hàng' : 'Tiếp tục mua sắm'}
              </Button>
            </Link>
            <Link to={ROUTES.HOME}>
              <Button
                type="primary"
                size="large"
                block
                icon={<HomeOutlined />}
                className="bg-linear-to-b from-primary to-primary-dark font-semibold"
              >
                Về trang chủ
              </Button>
            </Link>
          </div>
          <Link
            to={ROUTES.ORDERS}
            className="mt-5 block text-center text-sm font-semibold text-primary hover:underline"
          >
            Theo dõi tất cả đơn hàng
          </Link>
        </section>
      )}
    </div>
  );
};

export default OrderResultSection;
