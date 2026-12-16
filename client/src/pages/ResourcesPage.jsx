import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ResourceCard from '../components/ResourceCard';
import SearchFilterBar from '../components/SearchFilterBar';
import { RESOURCE_CATEGORIES } from '../data/verifiedResources';
import { fetchResources } from '../services/api';

export default function ResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category');
  const validInitialCategory =
    initialCategory && RESOURCE_CATEGORIES.includes(initialCategory)
      ? initialCategory
      : 'All';

  const [activeCategory, setActiveCategory] = useState(validInitialCategory);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Keep state aligned when clicking category links in the Navbar or Footer
  useEffect(() => {
    const paramCat = searchParams.get('category');
    const nextCat =
      paramCat && RESOURCE_CATEGORIES.includes(paramCat) ? paramCat : 'All';
    const nextSearch = searchParams.get('search') || '';
    setActiveCategory(nextCat);
    setSearchTerm(nextSearch);
  }, [searchParams]);

  useEffect(() => {
    document.title =
      activeCategory === 'All'
        ? 'Resources Directory | Samata'
        : `${activeCategory} | Samata`;
  }, [activeCategory]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const { resources: list } = await fetchResources({
          category: activeCategory,
          search: searchTerm,
        });
        if (active) {
          setResources(list);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load resources right now.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeCategory, searchTerm]);

  function updateUrlParams(nextCategory, nextSearch) {
    const next = new URLSearchParams();
    if (nextCategory && nextCategory !== 'All') {
      next.set('category', nextCategory);
    }
    if (nextSearch.trim()) {
      next.set('search', nextSearch.trim());
    }
    setSearchParams(next, { replace: true });
  }

  function handleCategoryChange(category) {
    setActiveCategory(category);
    updateUrlParams(category, searchTerm);
  }

  function handleSearchChange(value) {
    setSearchTerm(value);
    updateUrlParams(activeCategory, value);
  }

  function handleClearAll() {
    setActiveCategory('All');
    setSearchTerm('');
    setSearchParams({}, { replace: true });
  }

  const leadItem = resources[0];
  const remainingItems = resources.slice(1);

  return (
    <>
      <section className="page-masthead">
        <div className="container">
          <span className="eyebrow">Verified Archive</span>
          <h1 className="page-masthead__title">
            {activeCategory === 'All' ? 'Support & Awareness Directory' : activeCategory}
          </h1>
          <p className="page-masthead__lead">
            Browse verified entries on legal entitlements, government schemes, emergency
            helplines, and support organizations. Search by title or description, or narrow by
            category.
          </p>
        </div>
      </section>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={handleSearchChange}
        activeCategory={activeCategory}
        onCategoryChange={handleCategoryChange}
        onClearAll={handleClearAll}
      />

      <section className="directory-main">
        <div className="container">
          <div className="directory-status" aria-live="polite">
            <span className="tabular-nums">
              {loading
                ? 'Searching directory...'
                : `Showing ${resources.length} verified ${
                    resources.length === 1 ? 'resource' : 'resources'
                  }${activeCategory !== 'All' ? ` in ${activeCategory}` : ''}${
                    searchTerm.trim() ? ` matching "${searchTerm.trim()}"` : ''
                  }`}
            </span>
          </div>

          {error && (
            <div role="alert" className="alert-banner alert-banner--error">
              {error}
            </div>
          )}

          {loading ? (
            <div className="loading-state" role="status">
              Loading verified resources...
            </div>
          ) : resources.length === 0 ? (
            <div className="empty-state">
              <h2>No matching resources found</h2>
              <p>
                We could not find any verified entries matching your current search or category
                filter. Try broadening your keywords or viewing all categories.
              </p>
              <button type="button" className="btn btn-primary" onClick={handleClearAll}>
                Show All Resources
              </button>
            </div>
          ) : (
            <>
              {leadItem && <ResourceCard resource={leadItem} featured />}
              {remainingItems.length > 0 && (
                <div className="directory-grid">
                  {remainingItems.map((resource) => (
                    <ResourceCard
                      key={resource._id || resource.id}
                      resource={resource}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
