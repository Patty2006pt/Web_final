import { useState } from 'react';
import { STORE_TABS, formatTHB, getFinalPrice } from '../data/games';
import { CartIcon, HeartIcon, PlatformIcons } from './Icons';

export default function TabbedGamesSection({
  games,
  activeTab,
  onSelectTab,
  activeCategoryLabel,
  searchQuery,
  priceFilter,
  showWishlistOnly,
  onResetFilters,
  cartIds,
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  onSelectGame,
}) {
  const [hoveredId, setHoveredId] = useState(games[0]?.id || null);

  const previewGame = games.find((g) => g.id === hoveredId) || games[0] || null;
  const hasExternalFilters =
    Boolean(searchQuery.trim()) ||
    activeCategoryLabel !== 'ทั้งหมด' ||
    priceFilter !== 'all' ||
    showWishlistOnly;

  return (
    <section className="section-block" id="game-catalog">
      <div className="section-header-row">
        <div>
          <h2 className="section-title">สำรวจคลังเกม Comsue Gaming</h2>
          <p className="section-subtitle">
            {hasExternalFilters
              ? `กำลังแสดงผลลัพธ์ ${games.length} เกมตามตัวกรองที่เลือก`
              : 'ชี้ที่รายการเกมเพื่อดูตัวอย่างและคะแนนรีวิวทางด้านขวา'}
          </p>
        </div>

        {hasExternalFilters && (
          <button type="button" className="clear-filter-pill" onClick={onResetFilters}>
            ล้างตัวกรองทั้งหมด
          </button>
        )}
      </div>

      <div className="tabs-pill-bar" role="tablist" aria-label="หมวดรายชื่อเกม">
        {STORE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`tab-pill-btn ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {games.length === 0 ? (
        <div className="empty-catalog-box">
          <h3>ไม่พบเกมที่ตรงกับตัวกรอง</h3>
          <p>ลองเปลี่ยนคำค้นหา หมวดหมู่ หรือล้างตัวกรองเพื่อดูเกมทั้งหมดในร้าน</p>
          <button type="button" className="btn-steam-blue" onClick={onResetFilters}>
            ดูเกมทั้งหมด
          </button>
        </div>
      ) : (
        <div className="tabbed-split-layout">
          <div className="game-rows-list">
            {games.map((game) => {
              const isSelected = previewGame?.id === game.id;
              const finalPrice = getFinalPrice(game);
              const inCart = cartIds.includes(game.id);

              return (
                <article
                  key={game.id}
                  className={`game-list-row ${isSelected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setHoveredId(game.id)}
                  onClick={() => onSelectGame(game)}
                >
                  <div className="game-row-thumb">
                    <img src={game.coverImage} alt={game.title} />
                  </div>

                  <div className="game-row-main">
                    <h3 className="game-row-title">{game.title}</h3>
                    <div className="game-row-meta">
                      <PlatformIcons platforms={game.platforms} />
                      <span className="game-row-tags">
                        {game.tags.slice(0, 3).join(' · ')}
                      </span>
                    </div>
                  </div>

                  <div className="game-row-right">
                    <div className="price-box">
                      {game.discountPercent > 0 && (
                        <span className="discount-badge-sm">-{game.discountPercent}%</span>
                      )}
                      <div className="price-values">
                        {game.discountPercent > 0 && (
                          <span className="price-original">{formatTHB(game.priceTHB)}</span>
                        )}
                        <span className={`price-final ${game.isFree ? 'is-free' : ''}`}>
                          {formatTHB(finalPrice)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`row-quick-cart ${inCart ? 'is-added' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart(game.id);
                      }}
                      title={inCart ? 'อยู่ในตะกร้าแล้ว' : 'หยิบใส่ตะกร้า'}
                      aria-label={`เพิ่ม ${game.title} ลงตะกร้า`}
                    >
                      <CartIcon size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {previewGame && (
            <aside className="hover-preview-panel" aria-label="ตัวอย่างเกมที่เลือก">
              <div className="preview-panel-header">
                <h3>{previewGame.title}</h3>
                <span className="preview-dev">{previewGame.developer}</span>
              </div>

              <div className="preview-review-box">
                <span className="preview-review-label">บทวิจารณ์จากผู้เล่น:</span>
                <strong className="preview-review-score">{previewGame.reviewScore}</strong>
                {previewGame.reviewPercent > 0 && (
                  <span className="preview-review-pct">
                    ({previewGame.reviewPercent}% จาก {previewGame.reviewCount})
                  </span>
                )}
              </div>

              <div className="preview-tags-wrap">
                {previewGame.tags.map((tag) => (
                  <span key={tag} className="tag-pill">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="preview-shots-stack">
                {previewGame.screenshots.slice(0, 2).map((shot, idx) => (
                  <div key={`${previewGame.id}-prev-${idx}`} className="preview-shot-frame">
                    <img
                      src={shot.src}
                      alt={shot.label}
                      style={{
                        objectPosition: shot.pos || '50% 50%',
                        transform: `scale(${shot.zoom || 1})`,
                      }}
                    />
                  </div>
                ))}
              </div>

              <p className="preview-desc">{previewGame.tagline}</p>

              <div className="preview-actions">
                <button
                  type="button"
                  className="btn-steam-blue"
                  onClick={() => onSelectGame(previewGame)}
                >
                  ดูรายละเอียดเกม
                </button>
                <button
                  type="button"
                  className={`wishlist-icon-btn ${wishlistIds.includes(previewGame.id) ? 'is-active' : ''}`}
                  onClick={() => onToggleWishlist(previewGame.id)}
                  aria-label="เพิ่มในรายการอยากได้"
                >
                  <HeartIcon size={17} filled={wishlistIds.includes(previewGame.id)} />
                </button>
              </div>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}
