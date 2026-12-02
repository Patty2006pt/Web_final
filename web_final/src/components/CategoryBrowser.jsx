import { STORE_CATEGORIES } from '../data/games';
import { CategoryGlyph } from './Icons';

export default function CategoryBrowser({ activeCategory, onSelectCategory }) {
  const categories = STORE_CATEGORIES.filter((cat) => cat.id !== 'all');

  const handleClick = (catId) => {
    const next = activeCategory === catId ? 'all' : catId;
    onSelectCategory(next);
    const el = document.getElementById('game-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="section-block" id="browse-categories">
      <div className="section-header-row">
        <div>
          <h2 className="section-title">เลือกดูตามหมวดหมู่</h2>
          <p className="section-subtitle">สำรวจเกมตามแนวที่คุณชื่นชอบได้ง่าย ๆ ในคลิกเดียว</p>
        </div>
        {activeCategory !== 'all' && (
          <button
            type="button"
            className="clear-filter-pill"
            onClick={() => onSelectCategory('all')}
          >
            แสดงทั้งหมด
          </button>
        )}
      </div>

      <div className="category-tiles-grid">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={`category-tile ${isActive ? 'is-active' : ''}`}
              style={{ '--tile-gradient': cat.gradient }}
              onClick={() => handleClick(cat.id)}
            >
              <span className="category-tile-glow" aria-hidden="true" />
              <span className="category-tile-icon">
                <CategoryGlyph name={cat.icon} size={24} />
              </span>
              <span className="category-tile-label">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
