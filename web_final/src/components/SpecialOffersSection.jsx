import { formatTHB, getFinalPrice } from '../data/games';
import { CartIcon, HeartIcon } from './Icons';

export default function SpecialOffersSection({
  games,
  cartIds,
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
  onSelectGame,
}) {
  if (!games.length) return null;

  // Classic Steam Bento layout: first 2 tall spotlight cards + next 2 stacked horizontal cards
  const spotlightGames = games.slice(0, 2);
  const stackedGames = games.slice(2, 4);

  const renderCard = (game, variant) => {
    const finalPrice = getFinalPrice(game);
    const inCart = cartIds.includes(game.id);
    const inWishlist = wishlistIds.includes(game.id);

    return (
      <article
        key={game.id}
        className={`offer-card offer-card-${variant}`}
        onClick={() => onSelectGame(game)}
      >
        <div className="offer-img-wrap">
          <img src={game.coverImage} alt={game.title} />
          <div className="offer-img-gradient" />
          <div className="offer-top-badges">
            {game.offerLabel && <span className="offer-label-pill">{game.offerLabel}</span>}
            <button
              type="button"
              className={`offer-wish-btn ${inWishlist ? 'is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(game.id);
              }}
              aria-label="เพิ่มในรายการอยากได้"
            >
              <HeartIcon size={15} filled={inWishlist} />
            </button>
          </div>
        </div>

        <div className="offer-body">
          <div className="offer-meta">
            <h3 className="offer-title">{game.title}</h3>
            <p className="offer-deadline">{game.offerEndsIn || 'ข้อเสนอเวลาจำกัด'}</p>
          </div>

          <div className="offer-footer">
            <div className="price-box">
              <span className="discount-badge-lg">-{game.discountPercent}%</span>
              <div className="price-values">
                <span className="price-original">{formatTHB(game.priceTHB)}</span>
                <span className="price-final">{formatTHB(finalPrice)}</span>
              </div>
            </div>

            <button
              type="button"
              className={`offer-cart-btn ${inCart ? 'is-added' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(game.id);
              }}
              title={inCart ? 'อยู่ในตะกร้าแล้ว' : 'หยิบใส่ตะกร้า'}
            >
              <CartIcon size={16} />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="section-block" id="special-offers">
      <div className="section-header-row">
        <div>
          <h2 className="section-title">โปรโมชันพิเศษ</h2>
          <p className="section-subtitle">ดีลเด็ดประจำสัปดาห์ ลดสูงสุดถึง 70% ในเวลาจำกัด</p>
        </div>
      </div>

      <div className="offers-bento-grid">
        {spotlightGames.map((game) => renderCard(game, 'spotlight'))}
        {stackedGames.length > 0 && (
          <div className="offers-stacked-col">
            {stackedGames.map((game) => renderCard(game, 'compact'))}
          </div>
        )}
      </div>
    </section>
  );
}
