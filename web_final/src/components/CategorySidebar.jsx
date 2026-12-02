import { STORE_CATEGORIES } from '../data/games';
import { CategoryGlyph } from './Icons';

export default function CategorySidebar({
  activeCategory,
  onSelectCategory,
  priceFilter,
  onSelectPriceFilter,
  onResetFilters,
}) {
  const priceOptions = [
    { id: 'all', label: 'ทุกช่วงราคา' },
    { id: 'free', label: 'เกมเล่นฟรี' },
    { id: 'under500', label: 'ต่ำกว่า ฿500' },
    { id: 'discount', label: 'กำลังลดราคา' },
  ];

  const handleCategoryClick = (catId) => {
    onSelectCategory(catId);
    const el = document.getElementById('game-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside className="store-sidebar" aria-label="ตัวกรองร้านค้า">
      <div className="sidebar-promo-card">
        <div className="promo-orb" aria-hidden="true" />
        <span className="promo-kicker">COMSUE GIFT CARD</span>
        <h4>ส่งต่อความสนุกให้เพื่อน</h4>
        <p>บัตรเติมเงินและของขวัญเกมดิจิทัล เริ่มต้นที่ ฿150</p>
        <button
          type="button"
          className="sidebar-promo-btn"
          onClick={() => handleCategoryClick('all')}
        >
          ดูเกมน่าส่งเป็นของขวัญ
        </button>
      </div>

      <div className="sidebar-box">
        <div className="sidebar-box-header">
          <h3>หมวดหมู่ยอดนิยม</h3>
          {activeCategory !== 'all' && (
            <button type="button" className="sidebar-reset" onClick={onResetFilters}>
              ล้าง
            </button>
          )}
        </div>
        <ul className="sidebar-list">
          {STORE_CATEGORIES.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                className={`sidebar-item-btn ${activeCategory === cat.id ? 'is-active' : ''}`}
                onClick={() => handleCategoryClick(cat.id)}
              >
                <span className="sidebar-item-icon">
                  <CategoryGlyph name={cat.icon} size={16} />
                </span>
                <span>{cat.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-box">
        <div className="sidebar-box-header">
          <h3>กรองตามราคา</h3>
        </div>
        <div className="sidebar-price-pills">
          {priceOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`price-filter-pill ${priceFilter === opt.id ? 'is-active' : ''}`}
              onClick={() => {
                onSelectPriceFilter(opt.id);
                const el = document.getElementById('game-catalog');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
