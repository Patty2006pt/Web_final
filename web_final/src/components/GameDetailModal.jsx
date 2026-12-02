import { useEffect, useState } from 'react';
import { formatTHB, getFinalPrice } from '../data/games';
import { CartIcon, CloseIcon, HeartIcon, PlatformIcons } from './Icons';

export default function GameDetailModal({
  game,
  inCart,
  inWishlist,
  onClose,
  onAddToCart,
  onToggleWishlist,
}) {
  const [activeShotIdx, setActiveShotIdx] = useState(0);

  useEffect(() => {
    if (!game) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [game, onClose]);

  if (!game) return null;

  const finalPrice = getFinalPrice(game);
  const activeShot = game.screenshots[activeShotIdx] || {
    src: game.coverImage,
    pos: '50% 50%',
    zoom: 1,
    label: game.title,
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={game.title}>
      <div className="game-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="ปิดหน้าต่าง"
        >
          <CloseIcon size={20} />
        </button>

        <div className="modal-grid">
          <div className="modal-gallery-col">
            <div className="modal-hero-frame">
              <img
                src={activeShot.src}
                alt={activeShot.label}
                style={{
                  objectPosition: activeShot.pos || '50% 50%',
                  transform: `scale(${activeShot.zoom || 1})`,
                }}
              />
              <span className="shot-caption-pill">{activeShot.label}</span>
            </div>

            <div className="modal-thumbs-row">
              {game.screenshots.map((shot, idx) => (
                <button
                  key={`${game.id}-modal-shot-${idx}`}
                  type="button"
                  className={`modal-thumb-btn ${idx === activeShotIdx ? 'is-active' : ''}`}
                  onClick={() => setActiveShotIdx(idx)}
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
          </div>

          <div className="modal-details-col">
            <div className="modal-title-head">
              <h2>{game.title}</h2>
              <PlatformIcons platforms={game.platforms} />
            </div>

            <p className="modal-desc">{game.description}</p>

            <div className="modal-meta-box">
              <div>
                <span>ผู้พัฒนา</span>
                <strong>{game.developer}</strong>
              </div>
              <div>
                <span>วันวางจำหน่าย</span>
                <strong>{game.releaseDate}</strong>
              </div>
              <div>
                <span>บทวิจารณ์</span>
                <strong className="review-highlight">{game.reviewScore}</strong>
              </div>
            </div>

            <div className="modal-tags-wrap">
              {game.tags.map((tag) => (
                <span key={tag} className="tag-pill">
                  {tag}
                </span>
              ))}
            </div>

            {game.specs && (
              <div className="modal-specs-box">
                <h4>ความต้องการระบบขั้นต่ำ</h4>
                <ul>
                  <li><strong>OS:</strong> {game.specs.os}</li>
                  <li><strong>CPU:</strong> {game.specs.cpu}</li>
                  <li><strong>RAM:</strong> {game.specs.ram}</li>
                  <li><strong>GPU:</strong> {game.specs.gpu}</li>
                  <li><strong>พื้นที่:</strong> {game.specs.storage}</li>
                </ul>
              </div>
            )}

            <div className="modal-purchase-bar">
              <div className="price-box">
                {game.discountPercent > 0 && (
                  <span className="discount-badge-lg">-{game.discountPercent}%</span>
                )}
                <div className="price-values">
                  {game.discountPercent > 0 && (
                    <span className="price-original">{formatTHB(game.priceTHB)}</span>
                  )}
                  <span className="price-final price-final-lg">{formatTHB(finalPrice)}</span>
                </div>
              </div>

              <div className="modal-btn-group">
                <button
                  type="button"
                  className={`wishlist-icon-btn ${inWishlist ? 'is-active' : ''}`}
                  onClick={() => onToggleWishlist(game.id)}
                  aria-label="เพิ่มในรายการอยากได้"
                >
                  <HeartIcon size={18} filled={inWishlist} />
                </button>
                <button
                  type="button"
                  className={`btn-steam-green ${inCart ? 'is-added' : ''}`}
                  onClick={() => onAddToCart(game.id)}
                >
                  <CartIcon size={17} />
                  <span>{inCart ? 'อยู่ในตะกร้าแล้ว' : 'หยิบใส่ตะกร้า'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
