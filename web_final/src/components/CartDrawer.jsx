import { formatTHB, getFinalPrice } from '../data/games';
import { CartIcon, CheckCircleIcon, CloseIcon, TrashIcon } from './Icons';

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onRemoveItem,
  onClearCart,
  onCheckout,
  checkoutSuccess,
  isCheckingOut,
  checkoutError,
  lastOrderId,
}) {
  if (!isOpen) return null;

  const originalTotal = items.reduce((sum, g) => sum + g.priceTHB, 0);
  const finalTotal = items.reduce((sum, g) => sum + getFinalPrice(g), 0);
  const totalSavings = Math.max(0, originalTotal - finalTotal);

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="ตะกร้าสินค้า">
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <div className="cart-header-title">
            <CartIcon size={20} />
            <h2>ตะกร้าสินค้าของคุณ</h2>
            <span className="pill-badge pill-badge-blue">{items.length}</span>
          </div>
          <button type="button" className="drawer-close-btn" onClick={onClose} aria-label="ปิดตะกร้า">
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {checkoutSuccess ? (
            <div className="checkout-success-box">
              <div className="success-icon-circle">
                <CheckCircleIcon size={34} />
              </div>
              <h3>ชำระเงินเรียบร้อยแล้ว!</h3>
              {lastOrderId && (
                <span className="tag-pill">เลขคำสั่งซื้อ #CG-{lastOrderId}</span>
              )}
              <p>เกมทั้งหมดถูกบันทึกเข้าสู่คลังเกมของคุณในฐานข้อมูล Comsue Gaming แล้ว</p>
              <button type="button" className="btn-steam-blue" onClick={onClose}>
                เลือกดูเกมเพิ่มเติม
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="cart-empty-box">
              <p>ยังไม่มีเกมในตะกร้าสินค้า</p>
              <span>ลองเลือกเกมที่ถูกใจจากหน้าร้านเพื่อเพิ่มลงตะกร้าได้เลย</span>
            </div>
          ) : (
            <ul className="cart-items-list">
              {items.map((game) => {
                const finalPrice = getFinalPrice(game);
                return (
                  <li key={game.id} className="cart-item-card">
                    <img src={game.coverImage} alt={game.title} className="cart-item-thumb" />
                    <div className="cart-item-info">
                      <h4>{game.title}</h4>
                      <div className="cart-item-price-row">
                        {game.discountPercent > 0 && (
                          <span className="discount-badge-sm">-{game.discountPercent}%</span>
                        )}
                        {game.discountPercent > 0 && (
                          <span className="price-original">{formatTHB(game.priceTHB)}</span>
                        )}
                        <span className="price-final">{formatTHB(finalPrice)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => onRemoveItem(game.id)}
                      disabled={isCheckingOut}
                      aria-label={`ลบ ${game.title} ออกจากตะกร้า`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {!checkoutSuccess && items.length > 0 && (
          <div className="cart-drawer-footer">
            {checkoutError && (
              <div className="auth-error-box" role="alert">
                {checkoutError}
              </div>
            )}

            <div className="cart-summary-rows">
              {totalSavings > 0 && (
                <div className="cart-summary-line is-savings">
                  <span>ประหยัดทั้งหมด</span>
                  <span>-{formatTHB(totalSavings)}</span>
                </div>
              )}
              <div className="cart-summary-line is-total">
                <span>ยอดรวมสุทธิ</span>
                <strong>{finalTotal === 0 ? '฿0 (เล่นฟรี)' : formatTHB(finalTotal)}</strong>
              </div>
            </div>

            <div className="cart-footer-actions">
              <button
                type="button"
                className="btn-ghost-pill"
                onClick={onClearCart}
                disabled={isCheckingOut}
              >
                ล้างตะกร้า
              </button>
              <button
                type="button"
                className="btn-steam-green cart-checkout-btn"
                onClick={onCheckout}
                disabled={isCheckingOut}
              >
                {isCheckingOut
                  ? 'กำลังไปหน้า Stripe...'
                  : finalTotal === 0
                    ? 'รับเกมฟรีเข้าคลัง'
                    : `ชำระผ่าน Stripe (${formatTHB(finalTotal)})`}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
