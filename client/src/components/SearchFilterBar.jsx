import { RESOURCE_CATEGORIES } from '../data/verifiedResources';

export default function SearchFilterBar({
  searchValue,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  onClearAll,
}) {
  const filterOptions = ['All', ...RESOURCE_CATEGORIES];

  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <section className="directory-controls" aria-label="Search and filter resources">
      <div className="container">
        <search>
          <form onSubmit={handleSubmit} className="search-row">
            <div className="form-field" style={{ marginBlockEnd: 0 }}>
              <label htmlFor="resource-search" className="form-label">
                Search by title or description
              </label>
              <span id="resource-search-hint" className="form-hint">
                Try keywords such as maternity, domestic violence, legal aid, or 181.
              </span>
              <input
                id="resource-search"
                name="search"
                type="search"
                className="form-control"
                aria-describedby="resource-search-hint"
                placeholder="Search verified rights, schemes, helplines, or organizations..."
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                autoCorrect="off"
                spellCheck="false"
              />
            </div>

            {(searchValue || activeCategory !== 'All') && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onClearAll}
              >
                Clear Filters
              </button>
            )}
          </form>
        </search>

        <div
          className="filter-tabs"
          role="group"
          aria-label="Filter resources by category"
        >
          {filterOptions.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`filter-tab ${isSelected ? 'filter-tab--active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onCategoryChange(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
