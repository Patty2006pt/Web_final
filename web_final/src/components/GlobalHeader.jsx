import { CartIcon, ComsueLogo, HeartIcon, LogOutIcon } from './Icons';

export default function GlobalHeader({
  currentUser,
  activeView,
  onChangeView,
  ownedCount,
  cartCount,
  wishlistCount,
  onOpenCart,
  onResetFilters,
  showWishlistOnly,
  onToggleWishlistFilter,
  setCurrentPage,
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
            onClick={() => {
              setCurrentPage('home');
              onChangeView('store');
              onResetFilters();
            }}
            aria-label="กลับหน้าหลัก Comsue Gaming"
          >
            <ComsueLogo size={36} />
            <div className="brand-text">
              <span className="brand-name">COMSUE</span>
              <span className="brand-sub">GAMING</span>
            </div>
          </button>

          <nav className="global-nav" aria-label="เมนูหลัก">
            <button
              type="button"
              className={`global-nav-link ${activeView === 'store' ? 'is-active' : ''}`}
              onClick={() => {
                setCurrentPage('home');
                onChangeView('store');
                onResetFilters();
              }}
            >
              ร้านค้า
            </button>
            <button
              type="button"
              className={`global-nav-link ${activeView === 'library' ? 'is-active' : ''}`}
              onClick={() => {
                setCurrentPage('home');
                onChangeView('library');
              }}
            >
              คลังเกมของฉัน
              {ownedCount > 0 && <span className="nav-count-pill">{ownedCount}</span>}
            </button>
            <a
              href="#special-offers"
              className="global-nav-link"
              onClick={() => {
                setCurrentPage('home');
                onChangeView('store');
              }}
            >
              ดีลลดราคา
            </a>
            <a
              href="#browse-categories"
              className="global-nav-link"
              onClick={() => {
                setCurrentPage('home');
                onChangeView('store');
              }}
            >
              หมวดหมู่
            </a>
          </nav>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`header-pill-btn header-library-pill ${activeView === 'library' ? 'is-active' : ''}`}
            onClick={() => {
              setCurrentPage('home');
              onChangeView(activeView === 'library' ? 'store' : 'library');
            }}
            title="ดูคลังเกมที่ชำระเงินแล้ว"
          >
            <span>คลังเกม</span>
            <span className="pill-badge">{ownedCount}</span>
          </button>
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
            <button
              type="button"
              className="user-chip-btn"
              onClick={() => setCurrentPage('profile')}
            >
              <span className="user-avatar">
                {currentUser?.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.username}
                    className="user-avatar-img"
                  />
                ) : (
                  initials
                )}
              </span>
              <span className="user-label">{currentUser?.username || 'Player_TH'}</span>
            </button>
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
