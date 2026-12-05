import { useEffect } from 'react';
import { formatTHB } from '../data/games';
import { CheckCircleIcon, CloseIcon } from './Icons';

function formatThaiDateTime(isoString) {
  if (!isoString) return '-';
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function PaymentSuccessModal({
  isVerifying,
  receipt,
  username,
  onClose,
  onGoToLibrary,
}) {
  useEffect(() => {
    if (!receipt) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [receipt, onClose]);

  if (!isVerifying && !receipt) return null;

  return (
    <div
      className="modal-backdrop payment-modal-backdrop"
      onClick={receipt ? onClose : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="สถานะการชำระเงิน"
    >
      <div className="payment-success-card" onClick={(e) => e.stopPropagation()}>
        {isVerifying ? (
          <div className="payment-verifying-state">
            <div className="payment-spinner" aria-hidden="true" />
            <h2>กำลังตรวจสอบการชำระเงินกับ Stripe...</h2>
            <p>กรุณารอสักครู่ ระบบกำลังยืนยันใบเสร็จและเพิ่มเกมเข้าคลังของคุณ</p>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="ปิดหน้าต่างใบเสร็จ"
            >
              <CloseIcon size={20} />
            </button>

            <div className="payment-success-hero">
              <div className="payment-success-ring">
                <CheckCircleIcon size={40} />
              </div>
              <span className="payment-order-pill">ใบเสร็จ #CG-{receipt.orderId}</span>
              <h2>ชำระเงินเสร็จสมบูรณ์!</h2>
              <p>
                ขอบคุณสำหรับการสั่งซื้อ เกมทั้งหมดถูกบันทึกลงคลังเกมของบัญชี{' '}
                <strong>{username}</strong> เรียบร้อยแล้ว
              </p>
            </div>

            <div className="payment-meta-grid">
              <div>
                <span>วิธีชำระเงิน</span>
                <strong>{receipt.paymentMethod}</strong>
              </div>
              <div>
                <span>วันที่ทำรายการ</span>
                <strong>{formatThaiDateTime(receipt.paidAt)}</strong>
              </div>
              <div>
                <span>อีเมลรับใบเสร็จ</span>
                <strong>{receipt.customerEmail || '-'}</strong>
              </div>
            </div>

            {Array.isArray(receipt.items) && receipt.items.length > 0 && (
              <div className="payment-items-box">
                <h3>รายการเกมที่ได้รับ ({receipt.items.length} เกม)</h3>
                <ul className="payment-items-list">
                  {receipt.items.map((item) => (
                    <li key={item.id} className="payment-item-row">
                      <img src={item.coverImage} alt={item.title} className="payment-item-thumb" />
                      <div className="payment-item-info">
                        <strong>{item.title}</strong>
                        <span className="payment-owned-tag">เพิ่มเข้าคลังเกมแล้ว</span>
                      </div>
                      <span className="payment-item-price">
                        {formatTHB(item.pricePaidTHB)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="payment-total-bar">
              <span>ยอดชำระสุทธิ</span>
              <strong>
                {receipt.totalTHB === 0 ? '฿0 (รับฟรี)' : formatTHB(receipt.totalTHB)}
              </strong>
            </div>

            <div className="payment-actions">
              <button
                type="button"
                className="btn-steam-green payment-done-btn"
                onClick={onGoToLibrary}
              >
                ไปที่คลังเกมของฉัน
              </button>
              <button type="button" className="btn-ghost-pill payment-done-btn" onClick={onClose}>
                กลับไปหน้าร้านค้า
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
