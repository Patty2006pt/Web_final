import { useMemo, useState } from 'react';
import { formatTHB } from '../data/games';
import { CheckCircleIcon, PlatformIcons, SearchIcon } from './Icons';

function formatThaiDate(isoString) {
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

export default function LibraryView({
  username,
  libraryGames,
  orders,
  onSelectGame,
  onBackToStore,
  onPlayGame,
}) {
  const [subTab, setSubTab] = useState('games'); // 'games' | 'orders'
  const [query, setQuery] = useState('');

  const filteredLibrary = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return libraryGames;
    return libraryGames.filter((g) =>
      [g.title, g.developer, ...(g.tags || [])].join(' ').toLowerCase().includes(q)
    );
  }, [libraryGames, query]);

  return (
    <div className="library-page">
      <section className="library-hero-card">
        <div className="library-hero-left">
          <span className="library-kicker">MY GAME LIBRARY</span>
          <h1>คลังเกมของ {username}</h1>
          <p>รวมเกมทั้งหมดที่คุณชำระเงินเรียบร้อยแล้ว พร้อมประวัติใบเสร็จจาก Comsue Gaming</p>
        </div>

        <div className="library-hero-right">
          <div className="library-stat-pill">
            <strong>{libraryGames.length}</strong>
            <span>เกมในคลัง</span>
          </div>
          <div className="library-stat-pill">
            <strong>{orders.length}</strong>
            <span>ใบเสร็จ</span>
          </div>
          <button type="button" className="btn-steam-blue" onClick={onBackToStore}>
            กลับไปหน้าร้านค้า
          </button>
        </div>
      </section>

      <div className="library-toolbar">
        <div className="tabs-pill-bar" role="tablist" aria-label="สลับมุมมองคลังเกม">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'games'}
            className={`tab-pill-btn ${subTab === 'games' ? 'is-active' : ''}`}
            onClick={() => setSubTab('games')}
          >
            เกมที่ซื้อแล้ว ({libraryGames.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'orders'}
            className={`tab-pill-btn ${subTab === 'orders' ? 'is-active' : ''}`}
            onClick={() => setSubTab('orders')}
          >
            ประวัติการชำระเงิน ({orders.length})
          </button>
        </div>

        {subTab === 'games' && libraryGames.length > 0 && (
          <div className="subnav-search-box library-search-box">
            <input
              type="text"
              className="subnav-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาเกมในคลังของคุณ..."
              aria-label="ค้นหาเกมในคลัง"
            />
            <span className="subnav-search-icon">
              <SearchIcon size={16} />
            </span>
          </div>
        )}
      </div>

      {subTab === 'games' ? (
        libraryGames.length === 0 ? (
          <div className="empty-catalog-box">
            <h3>ยังไม่มีเกมที่ชำระเงินในคลังของคุณ</h3>
            <p>เมื่อชำระเงินผ่าน Stripe หรือรับเกมฟรีเสร็จแล้ว เกมทั้งหมดจะมาแสดงในหน้านี้ทันที</p>
            <button type="button" className="btn-steam-green" onClick={onBackToStore}>
              ไปเลือกซื้อเกมในร้านค้า
            </button>
          </div>
        ) : filteredLibrary.length === 0 ? (
          <div className="empty-catalog-box">
            <h3>ไม่พบเกมที่ค้นหาในคลัง</h3>
            <button type="button" className="btn-steam-blue" onClick={() => setQuery('')}>
              แสดงเกมในคลังทั้งหมด
            </button>
          </div>
        ) : (
          <div className="library-games-grid">
            {filteredLibrary.map((game) => (
              <article key={game.id} className="library-game-card">
                <div
                  className="library-game-media"
                  onClick={() => onSelectGame(game)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectGame(game);
                    }
                  }}
                >
                  <img src={game.coverImage} alt={game.title} />
                  <div className="offer-img-gradient" />
                  <span className="library-owned-badge">
                    <CheckCircleIcon size={14} />
                    <span>ชำระเงินแล้ว</span>
                  </span>
                </div>

                <div className="library-game-body">
                  <div className="library-game-head">
                    <h3 onClick={() => onSelectGame(game)}>{game.title}</h3>
                    <PlatformIcons platforms={game.platforms} />
                  </div>
                  <p className="library-game-dev">{game.developer}</p>
                  <p className="library-purchased-at">
                    เพิ่มเข้าคลังเมื่อ {formatThaiDate(game.purchasedAt)}
                  </p>

                  <div className="library-card-actions">
                    <button
                      type="button"
                      className="btn-steam-green library-play-btn"
                      onClick={() => onPlayGame(game)}
                    >
                      ติดตั้ง / เล่นเกม
                    </button>
                    <button
                      type="button"
                      className="btn-ghost-pill"
                      onClick={() => onSelectGame(game)}
                    >
                      รายละเอียด
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : orders.length === 0 ? (
        <div className="empty-catalog-box">
          <h3>ยังไม่มีประวัติการชำระเงิน</h3>
          <p>รายการคำสั่งซื้อที่ชำระเงินเสร็จสมบูรณ์จะถูกบันทึกไว้ที่นี่</p>
        </div>
      ) : (
        <div className="orders-history-list">
          {orders.map((order) => (
            <div key={order.id} className="order-history-card">
              <div className="order-history-left">
                <span className="payment-order-pill">#CG-{order.id}</span>
                <div>
                  <strong>{order.paymentMethod}</strong>
                  <p>
                    {formatThaiDate(order.createdAt)} · {order.itemCount} เกม
                  </p>
                </div>
              </div>
              <div className="order-history-right">
                <span className="order-paid-badge">ชำระเงินแล้ว</span>
                <strong className="order-total-price">
                  {order.totalTHB === 0 ? '฿0 (ฟรี)' : formatTHB(order.totalTHB)}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

