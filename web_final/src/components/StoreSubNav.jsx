import { CloseIcon, SearchIcon } from './Icons';

export default function StoreSubNav({
  searchQuery,
  onSearchChange,
  onSelectTab,
  onSelectPriceFilter,
}) {
  const scrollToCatalog = () => {
    const el = document.getElementById('game-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="store-subnav-wrap" id="store-top">
      <div className="store-subnav">
        <div className="subnav-links">
          <button
            type="button"
            className="subnav-link"
            onClick={() => {
              onSelectTab('top_sellers');
              scrollToCatalog();
            }}
          >
            ร้านค้าของคุณ
          </button>
          <button
            type="button"
            className="subnav-link"
            onClick={() => {
              onSelectTab('new_releases');
              scrollToCatalog();
            }}
          >
            มาใหม่และน่าจับตา
          </button>
          <button
            type="button"
            className="subnav-link"
            onClick={() => {
              const el = document.getElementById('browse-categories');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            หมวดหมู่
          </button>
          <button
            type="button"
            className="subnav-link"
            onClick={() => {
              onSelectPriceFilter('discount');
              onSelectTab('specials');
              scrollToCatalog();
            }}
          >
            โปรโมชันพิเศษ
          </button>
          <button
            type="button"
            className="subnav-link"
            onClick={() => {
              onSelectTab('free');
              scrollToCatalog();
            }}
          >
            เล่นฟรี
          </button>
        </div>

        <div className="subnav-search-box">
          <input
            type="text"
            className="subnav-search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาเกม แท็ก หรือผู้พัฒนา..."
            aria-label="ค้นหาเกม"
          />
          {searchQuery ? (
            <button
              type="button"
              className="subnav-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="ล้างคำค้นหา"
            >
              <CloseIcon size={15} />
            </button>
          ) : (
            <span className="subnav-search-icon">
              <SearchIcon size={16} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
