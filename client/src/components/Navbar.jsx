import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RESOURCE_CATEGORIES } from '../data/verifiedResources';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const searchParams = new URLSearchParams(location.search);
  const activeCategory = searchParams.get('category') || '';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const isHomeActive = location.pathname === '/';
  const isCategoryActive = (cat) =>
    location.pathname === '/resources' && activeCategory === cat;

  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div className="container site-header__inner">
        <Link to="/" className="brand-mark" aria-label="Samata Women Support and Awareness Portal Home">
          <span className="brand-mark__emblem" aria-hidden="true">
            S
          </span>
          <span className="brand-mark__text">
            <span className="brand-mark__name">Samata</span>
            <span className="brand-mark__subtitle">Women Support &amp; Awareness</span>
          </span>
        </Link>

        <nav className="primary-nav" aria-label="Primary">
          <ul className="primary-nav__list">
            <li>
              <Link
                to="/"
                className={`primary-nav__link ${isHomeActive ? 'primary-nav__link--active' : ''}`}
                aria-current={isHomeActive ? 'page' : undefined}
              >
                Home
              </Link>
            </li>
            {RESOURCE_CATEGORIES.map((category) => {
              const active = isCategoryActive(category);
              return (
                <li key={category}>
                  <Link
                    to={`/resources?category=${encodeURIComponent(category)}`}
                    className={`primary-nav__link ${active ? 'primary-nav__link--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {category}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="header-actions header-actions--desktop">
          <Link
            to={isAuthenticated ? '/admin/dashboard' : '/admin/login'}
            className="admin-nav-link"
          >
            {isAuthenticated ? 'Admin Dashboard' : 'Admin Login'}
          </Link>
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-navigation" className="mobile-drawer">
          <div className="container">
            <nav aria-label="Mobile navigation">
              <ul className="mobile-drawer__list">
                <li>
                  <Link
                    to="/"
                    className={`mobile-drawer__link ${isHomeActive ? 'mobile-drawer__link--active' : ''}`}
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/resources"
                    className={`mobile-drawer__link ${
                      location.pathname === '/resources' && !activeCategory
                        ? 'mobile-drawer__link--active'
                        : ''
                    }`}
                  >
                    All Resources
                  </Link>
                </li>
                {RESOURCE_CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link
                      to={`/resources?category=${encodeURIComponent(category)}`}
                      className={`mobile-drawer__link ${
                        isCategoryActive(category) ? 'mobile-drawer__link--active' : ''
                      }`}
                    >
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mobile-drawer__footer">
              <Link
                to={isAuthenticated ? '/admin/dashboard' : '/admin/login'}
                className="btn btn-secondary btn-sm"
              >
                {isAuthenticated ? 'Admin Dashboard' : 'Admin Login'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
