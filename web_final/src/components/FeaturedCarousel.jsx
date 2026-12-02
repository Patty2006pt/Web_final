import { useEffect, useState } from 'react';
import { formatTHB, getFinalPrice } from '../data/games';
import { CartIcon, ChevronLeft, ChevronRight, HeartIcon, PlatformIcons } from './Icons';

export default function FeaturedCarousel({
  games,
  cartIds,
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  onSelectGame,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredShotIndex, setHoveredShotIndex] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || games.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % games.length);
      setHoveredShotIndex(null);
    }, 6500);
    return () => clearInterval(timer);
  }, [games.length, isPaused]);

  if (!games.length) return null;

  const game = games[activeIndex % games.length];
  const activeShot =
    hoveredShotIndex !== null && game.screenshots[hoveredShotIndex]
      ? game.screenshots[hoveredShotIndex]
      : { src: game.coverImage, pos: '50% 50%', zoom: 1, label: game.title };

  const finalPrice = getFinalPrice(game);
  const inCart = cartIds.includes(game.id);
  const inWishlist = wishlistIds.includes(game.id);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + games.length) % games.length);
    setHoveredShotIndex(null);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % games.length);
    setHoveredShotIndex(null);
  };

  return (
    <section
      className="section-block"
      aria-label="เกมแนะนำและโดดเด่น"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setHoveredShotIndex(null);
      }}
    >
      <div className="section-header-row">
        <div>
          <h2 className="section-title">เกมแนะนำและโดดเด่น</h2>
          <p className="section-subtitle">คัดสรรเกมฮิตระดับ AAA และอินดี้คุณภาพเยี่ยมเพื่อคุณ</p>
        </div>
      </div>

      <div className="featured-shell">
        <button
          type="button"
          className="carousel-arrow carousel-arrow-left"
          onClick={goPrev}
          aria-label="เกมก่อนหน้า"
        >
          <ChevronLeft size={24} />
        </button>

        <div className="featured-card">
          <div
            className="featured-media"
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
            <img
              src={activeShot.src}
              alt={activeShot.label || game.title}
              className="featured-main-img"
              style={{
                objectPosition: activeShot.pos || '50% 50%',
                transform: `scale(${activeShot.zoom || 1})`,
              }}
            />
            <div className="featured-media-overlay" />
            <div className="featured-media-badges">
              <span className="glass-badge">แนะนำสำหรับคุณ</span>
              {game.discountPercent > 0 && (
                <span className="discount-pill">-{game.discountPercent}%</span>
              )}
            </div>
            {hoveredShotIndex !== null && (
              <span className="shot-caption-pill">{activeShot.label}</span>
            )}
          </div>

          <div className="featured-info">
            <div className="featured-info-top">
              <div className="featured-title-row">
                <h3
                  className="featured-game-title"
                  onClick={() => onSelectGame(game)}
                >
                  {game.title}
                </h3>
                <PlatformIcons platforms={game.platforms} />
              </div>

              <p className="featured-tagline">{game.tagline}</p>

              <div className="featured-shots-grid">
                {game.screenshots.slice(0, 4).map((shot, idx) => (
                  <button
                    key={`${game.id}-shot-${idx}`}
                    type="button"
                    className={`featured-shot-thumb ${hoveredShotIndex === idx ? 'is-active' : ''}`}
                    onMouseEnter={() => setHoveredShotIndex(idx)}
                    onMouseLeave={() => setHoveredShotIndex(null)}
                    onClick={() => onSelectGame(game)}
                    aria-label={`ดูภาพตัวอย่าง ${shot.label}`}
                  >
                    <img
                      src={shot.src}
                      alt={shot.label}
                      style={{
                        objectPosition: shot.pos || '50% 50%',
                        transform: `scale(${shot.zoom || 1})`,
                      }}
                    />
                  </button>
                ))}
              </div>

              <div className="featured-tags">
                {game.tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="tag-pill">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="featured-bottom">
              <div className="featured-review-meta">
                <span className="review-highlight">{game.reviewScore}</span>
                <span className="review-count">({game.reviewCount} รีวิว)</span>
              </div>

              <div className="featured-cta-row">
                <div className="price-box">
                  {game.discountPercent > 0 && (
                    <span className="discount-badge-sm">-{game.discountPercent}%</span>
                  )}
                  <div className="price-values">
                    {game.discountPercent > 0 && (
                      <span className="price-original">{formatTHB(game.priceTHB)}</span>
                    )}
                    <span className="price-final">{formatTHB(finalPrice)}</span>
                  </div>
                </div>

                <div className="featured-btn-group">
                  <button
                    type="button"
                    className={`wishlist-icon-btn ${inWishlist ? 'is-active' : ''}`}
                    onClick={() => onToggleWishlist(game.id)}
                    aria-label="เพิ่มในรายการอยากได้"
                    title="เพิ่มในรายการอยากได้"
                  >
                    <HeartIcon size={18} filled={inWishlist} />
                  </button>
                  <button
                    type="button"
                    className={`btn-steam-green ${inCart ? 'is-added' : ''}`}
                    onClick={() => onAddToCart(game.id)}
                  >
                    <CartIcon size={16} />
                    <span>{inCart ? 'อยู่ในตะกร้าแล้ว' : 'หยิบใส่ตะกร้า'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="carousel-arrow carousel-arrow-right"
          onClick={goNext}
          aria-label="เกมถัดไป"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      <div className="carousel-dots" role="tablist" aria-label="เลือกสไลด์เกมเด่น">
        {games.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`carousel-dot ${idx === activeIndex ? 'is-active' : ''}`}
            onClick={() => {
              setActiveIndex(idx);
              setHoveredShotIndex(null);
            }}
            aria-label={`สไลด์ที่ ${idx + 1}: ${item.title}`}
          />
        ))}
      </div>
    </section>
  );
}
