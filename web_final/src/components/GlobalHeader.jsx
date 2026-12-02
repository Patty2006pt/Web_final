import { CartIcon, ComsueLogo, HeartIcon, LogOutIcon } from './Icons';

export default function GlobalHeader({
  currentUser,
  cartCount,
  wishlistCount,
  onOpenCart,
  onResetFilters,
  showWishlistOnly,
  onToggleWishlistFilter,
  onLogout,
}) {
  const initials = (currentUser?.username || 'CG').slice(0, 2).toUpperCase();

  return (
    <header className="global-header">
      <div className="global-header-inner">
        <div className="header-left">
          <button
            type="button"
            className="brand-logo"
            onClick={onResetFilters}
            aria-label="กลับหน้าหลัก Comsue Gaming"
          >
            <ComsueLogo size={36} />
            <div className="brand-text">
              <span className="brand-name">COMSUE</span>
              <span className="brand-sub">GAMING</span>
            </div>
          </button>

          <nav className="global-nav" aria-label="เมนูหลัก">
            <a href="#store-top" className="global-nav-link is-active" onClick={onResetFilters}>
              ร้านค้า
            </a>
            <a href="#special-offers" className="global-nav-link">
              ดีลลดราคา
            </a>
            <a href="#browse-categories" className="global-nav-link">
              หมวดหมู่
            </a>
            <a href="#game-catalog" className="global-nav-link">
              อันดับเกม
            </a>
          </nav>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`header-pill-btn ${showWishlistOnly ? 'is-active' : ''}`}
            onClick={onToggleWishlistFilter}
            title="ดูรายการเกมที่อยากได้"
          >
            <HeartIcon size={16} filled={showWishlistOnly} />
            <span>อยากได้</span>
            {wishlistCount > 0 && <span className="pill-badge">{wishlistCount}</span>}
          </button>

          <button
            type="button"
            className="header-pill-btn header-cart-btn"
            onClick={onOpenCart}
          >
            <CartIcon size={17} />
            <span>ตะกร้าสินค้า</span>
            <span className="pill-badge pill-badge-blue">{cartCount}</span>
          </button>

          <div className="user-chip" title={currentUser?.email || 'บัญชีผู้เล่น'}>
            <span className="user-avatar">{initials}</span>
            <span className="user-label">{currentUser?.username || 'Player_TH'}</span>
          </div>

          <button
            type="button"
            className="header-logout-btn"
            onClick={onLogout}
            title="ออกจากระบบ"
            aria-label="ออกจากระบบ"
          >
            <LogOutIcon size={16} />
            <span className="logout-label">ออก</span>
          </button>
        </div>
      </div>
    </header>
  );
}
