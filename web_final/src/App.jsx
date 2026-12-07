import { useEffect, useMemo, useState } from 'react';
import './App.css';
import AuthGate from './components/AuthGate';
import CartDrawer from './components/CartDrawer';
import CategoryBrowser from './components/CategoryBrowser';
import CategorySidebar from './components/CategorySidebar';
import FeaturedCarousel from './components/FeaturedCarousel';
import GameDetailModal from './components/GameDetailModal';
import GlobalHeader from './components/GlobalHeader';
import { ComsueLogo } from './components/Icons';
import LibraryView from './components/LibraryView';
import PaymentSuccessModal from './components/PaymentSuccessModal';
import SpecialOffersSection from './components/SpecialOffersSection';
import StoreSubNav from './components/StoreSubNav';
import Profile from './components/Profile';
import TabbedGamesSection from './components/TabbedGamesSection';
import { GAMES, STORE_CATEGORIES, getFinalPrice } from './data/games';
import {
  getCurrentUser,
  getUserLibraryData,
  logoutUser,
  saveUserLibraryData,
} from './utils/auth';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [activeView, setActiveView] = useState('store'); // 'store' | 'library'
  const [games, setGames] = useState(GAMES);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('top_sellers');
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState("home");

  const [cartIds, setCartIds] = useState(
    () => getUserLibraryData(getCurrentUser()?.id).cartIds
  );
  const [wishlistIds, setWishlistIds] = useState(
    () => getUserLibraryData(getCurrentUser()?.id).wishlistIds
  );
  const [selectedGame, setSelectedGame] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [lastOrderId, setLastOrderId] = useState(null);
  const [ownedGameIds, setOwnedGameIds] = useState([]);
  const [libraryGames, setLibraryGames] = useState([]);
  const [paidOrders, setPaidOrders] = useState([]);
  const [libraryRefreshKey, setLibraryRefreshKey] = useState(0);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [pendingSessionId, setPendingSessionId] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('checkout') === 'success' ? params.get('session_id') || '' : '';
  });
  const [toastMsg, setToastMsg] = useState(() => {
    const status = new URLSearchParams(window.location.search).get('checkout');
    return status === 'cancelled' ? 'ยกเลิกการชำระเงินแล้ว เกมยังอยู่ในตะกร้าสินค้า' : '';
  });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/games')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.games) && data.games.length > 0) {
          setGames(data.games);
        }
      })
      .catch(() => {
        // Fallback to bundled GAMES if API server is not running
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    if (currentUser?.id) {
      saveUserLibraryData(currentUser.id, { cartIds, wishlistIds });
    }
  }, [currentUser?.id, cartIds, wishlistIds]);

  useEffect(() => {
    if (!currentUser?.id) return undefined;
    let cancelled = false;
    fetch(`/api/library/${currentUser.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok) {
          setOwnedGameIds(data.ownedGameIds || []);
          setLibraryGames(data.libraryGames || []);
          setPaidOrders(data.orders || []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, libraryRefreshKey]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'cancelled') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!currentUser?.id || !pendingSessionId) return undefined;

    let cancelled = false;
    fetch('/api/checkout/verify-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: pendingSessionId }),
    })
      .then((res) => res.json().catch(() => null))
      .then((data) => {
        if (cancelled) return;
        window.history.replaceState({}, '', window.location.pathname);
        setPendingSessionId('');
        if (data?.ok) {
          setOwnedGameIds(data.ownedGameIds || []);
          setLibraryRefreshKey((k) => k + 1);
          setCartIds((prev) => prev.filter((id) => !(data.addedGameIds || []).includes(id)));
          setLastOrderId(data.orderId || null);
          setCheckoutError('');
          setIsCartOpen(false);
          setPaymentReceipt(
            data.receipt || {
              orderId: data.orderId,
              totalTHB: data.totalTHB ?? 0,
              paymentMethod: 'Stripe Checkout',
              paidAt: new Date().toISOString(),
              customerEmail: currentUser.email,
              items: [],
            }
          );
          setToastMsg('ชำระเงินผ่าน Stripe สำเร็จ! เพิ่มเกมเข้าคลังแล้ว');
        } else {
          setToastMsg(data?.error || 'ไม่สามารถยืนยันการชำระเงินได้');
        }
      })
      .catch(() => {
        if (!cancelled) {
          window.history.replaceState({}, '', window.location.pathname);
          setPendingSessionId('');
          setToastMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อตรวจสอบการชำระเงินได้');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, currentUser?.email, pendingSessionId]);

  const showToast = (msg) => {
    setToastMsg(msg);
  };

  const handleAuthSuccess = (user) => {
    const prefs = getUserLibraryData(user.id);
    setCurrentUser(user);
    setCartIds(prefs.cartIds);
    setWishlistIds(prefs.wishlistIds);
    setSelectedGame(null);
    setIsCartOpen(false);
    setCheckoutSuccess(false);
    showToast(`ยินดีต้อนรับ, ${user.username}!`);
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setActiveView('store');
    setSelectedGame(null);
    setIsCartOpen(false);
    setOwnedGameIds([]);
    setLibraryGames([]);
    setPaidOrders([]);
    setShowWishlistOnly(false);
    setSearchQuery('');
    setActiveCategory('all');
    setPriceFilter('all');
    setToastMsg('');
  };

  const handleAddToCart = (gameId) => {
    const target = games.find((g) => g.id === gameId);
    if (!target) return;

    if (ownedGameIds.includes(gameId)) {
      showToast(`คุณมีเกม "${target.title}" อยู่ในคลังเกมแล้ว`);
      return;
    }

    if (cartIds.includes(gameId)) {
      setCheckoutSuccess(false);
      setCheckoutError('');
      setIsCartOpen(true);
      return;
    }

    setCartIds((prev) => [...prev, gameId]);
    setCheckoutSuccess(false);
    setCheckoutError('');
    showToast(`เพิ่ม "${target.title}" ลงตะกร้าแล้ว`);
  };

  const handleRemoveFromCart = (gameId) => {
    setCartIds((prev) => prev.filter((id) => id !== gameId));
  };

  const handleToggleWishlist = (gameId) => {
    const target = games.find((g) => g.id === gameId);
    if (!target) return;

    setWishlistIds((prev) => {
      const exists = prev.includes(gameId);
      showToast(
        exists
          ? `นำ "${target.title}" ออกจากรายการอยากได้แล้ว`
          : `บันทึก "${target.title}" ไว้ในรายการอยากได้แล้ว`
      );
      return exists ? prev.filter((id) => id !== gameId) : [...prev, gameId];
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
    setPriceFilter('all');
    setShowWishlistOnly(false);
  };

  const handleCheckout = async () => {
    if (!currentUser?.id || cartIds.length === 0 || isCheckingOut) return;
    setIsCheckingOut(true);
    setCheckoutError('');

    try {
      const res = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          gameIds: cartIds,
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        setCheckoutError(data?.error || 'ไม่สามารถเริ่มการชำระเงินผ่าน Stripe ได้');
        setIsCheckingOut(false);
        return;
      }

      if (data.freeClaimed) {
        setCartIds([]);
        setOwnedGameIds(data.ownedGameIds || []);
        setLibraryRefreshKey((k) => k + 1);
        setLastOrderId(data.orderId || null);
        setIsCartOpen(false);
        setIsCheckingOut(false);
        setPaymentReceipt(data.receipt || null);
        showToast('รับเกมฟรีเข้าคลังเกมเรียบร้อยแล้ว!');
        return;
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      setCheckoutError('ไม่ได้รับลิงก์หน้าชำระเงินจาก Stripe');
      setIsCheckingOut(false);
    } catch {
      setCheckoutError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณารัน npm run dev:all');
      setIsCheckingOut(false);
    }
  };

  const featuredGames = useMemo(() => games.filter((g) => g.featured), [games]);
  const specialOfferGames = useMemo(() => games.filter((g) => g.specialOffer), [games]);
  const cartGames = useMemo(
    () => cartIds.map((id) => games.find((g) => g.id === id)).filter(Boolean),
    [cartIds, games]
  );

  const filteredGames = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const hasCustomFilter =
      Boolean(query) ||
      activeCategory !== 'all' ||
      priceFilter !== 'all' ||
      showWishlistOnly;

    return games.filter((game) => {
      if (!hasCustomFilter && !game.tabs.includes(activeTab)) {
        return false;
      }

      if (showWishlistOnly && !wishlistIds.includes(game.id)) {
        return false;
      }

      if (activeCategory !== 'all' && !game.categories.includes(activeCategory)) {
        return false;
      }

      const finalPrice = getFinalPrice(game);
      if (priceFilter === 'free' && !game.isFree) return false;
      if (priceFilter === 'under500' && (game.isFree || finalPrice >= 500)) return false;
      if (priceFilter === 'discount' && game.discountPercent === 0) return false;

      if (query) {
        const haystack = [
          game.title,
          game.tagline,
          game.developer,
          ...game.tags,
          ...game.categories,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [games, activeTab, activeCategory, priceFilter, searchQuery, showWishlistOnly, wishlistIds]);

  const activeCategoryLabel =
    STORE_CATEGORIES.find((c) => c.id === activeCategory)?.label || 'ทั้งหมด';

  if (!currentUser) {
    return <AuthGate onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app-wrapper">
      <GlobalHeader
        currentUser={currentUser}
        setCurrentPage={setCurrentPage}
        activeView={activeView}
        onChangeView={setActiveView}
        ownedCount={ownedGameIds.length}
        cartCount={cartIds.length}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => {
          setCheckoutSuccess(false);
          setIsCartOpen(true);
        }}
        onResetFilters={handleResetFilters}
        showWishlistOnly={showWishlistOnly}
        onToggleWishlistFilter={() => {
          setActiveView('store');
          setShowWishlistOnly((prev) => !prev);
          const el = document.getElementById('game-catalog');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onLogout={handleLogout}
      />
      {currentPage === 'profile' ? (
        <Profile
          currentUser={currentUser}
          libraryGames={libraryGames}
          onBack={() => setCurrentPage('home')}
          onUserUpdated={(updatedUser) => {
            setCurrentUser(updatedUser);
            showToast('อัปเดตข้อมูลโปรไฟล์เรียบร้อยแล้ว');
          }}
        />
      ): activeView === 'library' ? (
        <div className="library-shell">
          <LibraryView
            username={currentUser.username}
            libraryGames={libraryGames}
            orders={paidOrders}
            onSelectGame={setSelectedGame}
            onBackToStore={() => setActiveView('store')}
            onPlayGame={(game) => showToast(`กำลังเตรียมดาวน์โหลดและเปิดเกม "${game.title}"...`)}
          />
        </div>
      ) : (
        <>
          <StoreSubNav
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
            }}
            onSelectTab={setActiveTab}
            onSelectPriceFilter={setPriceFilter}
          />

          <div className="store-shell">
            <CategorySidebar
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              priceFilter={priceFilter}
              onSelectPriceFilter={setPriceFilter}
              onResetFilters={handleResetFilters}
            />

            <main className="store-main">
              <FeaturedCarousel
                games={featuredGames}
                cartIds={cartIds}
                wishlistIds={wishlistIds}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                onSelectGame={setSelectedGame}
              />

              <SpecialOffersSection
                games={specialOfferGames}
                cartIds={cartIds}
                wishlistIds={wishlistIds}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                onSelectGame={setSelectedGame}
              />

              <CategoryBrowser
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
              />

              <TabbedGamesSection
                games={filteredGames}
                activeTab={activeTab}
                onSelectTab={(tabId) => {
                  setActiveTab(tabId);
                  if (tabId === 'free') setPriceFilter('all');
                }}
                activeCategoryLabel={activeCategoryLabel}
                searchQuery={searchQuery}
                priceFilter={priceFilter}
                showWishlistOnly={showWishlistOnly}
                onResetFilters={handleResetFilters}
                cartIds={cartIds}
                wishlistIds={wishlistIds}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
                onSelectGame={setSelectedGame}
              />
            </main>
          </div>
        </>
      )}

      <footer className="store-footer">
        <div className="store-footer-inner">
          <div className="footer-brand">
            <ComsueLogo size={28} />
            <div>
              <strong>Comsue Gaming</strong>
              <p>ร้านค้าเกมดิจิทัลสไตล์ Steam ที่ออกแบบทุกกล่องให้โค้งมนทันสมัย</p>
            </div>
          </div>
          <div className="footer-links">
            <a href="#store-top">หน้าแรก</a>
            <a href="#special-offers">โปรโมชัน</a>
            <a href="#browse-categories">หมวดหมู่</a>
            <a href="#game-catalog">คลังเกม</a>
          </div>
        </div>
      </footer>

      <GameDetailModal
        key={selectedGame?.id || 'modal-empty'}
        game={selectedGame}
        inCart={selectedGame ? cartIds.includes(selectedGame.id) : false}
        inWishlist={selectedGame ? wishlistIds.includes(selectedGame.id) : false}
        onClose={() => setSelectedGame(null)}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartGames}
        onClose={() => {
          setIsCartOpen(false);
          setCheckoutError('');
        }}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={() => {
          setCartIds([]);
          setCheckoutError('');
        }}
        onCheckout={handleCheckout}
        checkoutSuccess={checkoutSuccess}
        isCheckingOut={isCheckingOut}
        checkoutError={checkoutError}
        lastOrderId={lastOrderId}
      />

      <PaymentSuccessModal
        isVerifying={Boolean(pendingSessionId)}
        receipt={paymentReceipt}
        username={currentUser.username}
        onClose={() => setPaymentReceipt(null)}
        onGoToLibrary={() => {
          setPaymentReceipt(null);
          setActiveView('library');
        }}
      />

      {toastMsg && (
        <div className="store-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
