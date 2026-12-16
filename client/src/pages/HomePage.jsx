import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';
import { formatResourceDate } from '../components/ResourceCard';
import { CATEGORY_META } from '../data/verifiedResources';
import { fetchResources } from '../services/api';

const EMERGENCY_LINES = [
  {
    label: 'National Women Helpline',
    number: '181',
    note: '24x7 toll-free crisis support, police, and One Stop Centre referrals.',
  },
  {
    label: 'Unified Emergency Response',
    number: '112',
    note: 'Immediate police, medical, and fire dispatch across all states.',
  },
  {
    label: 'NCW 24x7 Distress Line',
    number: '7827170170',
    note: 'National Commission for Women urgent complaint intervention.',
  },
  {
    label: 'Free Legal Aid (NALSA)',
    number: '15100',
    note: 'Connects callers to district legal services and free representation.',
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState('');

  useEffect(() => {
    document.title = 'Samata | Women Support & Awareness Portal';
    let active = true;

    fetchResources()
      .then(({ resources }) => {
        if (active) {
          setFeatured(resources.slice(0, 4));
          setFeaturedError('');
        }
      })
      .catch((err) => {
        if (active) {
          setFeatured([]);
          setFeaturedError(err.message || 'Unable to load featured resources.');
        }
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const leadResource = featured[0];
  const secondaryResources = featured.slice(1, 4);

  return (
    <>
      {/* 1. Asymmetrical Editorial Hero */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">Public Information &amp; Support Archive</span>
            <h1 className="hero-headline">
              Know Your Rights. Find Your Support. Shape Your Future.
            </h1>
            <p className="hero-lead">
              A verified, barrier-free civic portal bringing together women&apos;s legal
              protections, public welfare schemes, 24-hour emergency helplines, and trusted support
              organizations in one calm, searchable place—no account or login required.
            </p>
            <div className="hero-actions">
              <Link to="/resources" className="btn btn-primary">
                Explore Resources
              </Link>
              <a href="#emergency-support" className="btn btn-secondary">
                Find Support
              </a>
            </div>
          </div>

          <figure className="hero-figure">
            <img
              src="/images/hero-support.jpg"
              alt="Two women sitting together at a sunlit wooden table reviewing a printed legal information booklet in a community support center"
              width="1200"
              height="900"
              fetchPriority="high"
              className="hero-figure__img"
            />
            <figcaption className="hero-figure__caption">
              Community legal literacy and peer support at a neighborhood women&apos;s resource desk.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2. Portal Introduction Band */}
      <section className="mission-band" aria-labelledby="mission-heading">
        <div className="container">
          <div className="mission-grid">
            <div>
              <span className="eyebrow">About This Portal</span>
              <h2 id="mission-heading" className="mission-title">
                Clarity when you need dependable answers, without friction.
              </h2>
            </div>
            <div>
              <p className="mission-copy">
                Critical information about legal safeguards, maternity entitlements, crisis shelters,
                and helpline numbers is often scattered across dense statutes and separate ministry
                pages. Samata curates verified public records in plain language so women, family
                members, and community helpers can locate accurate help within seconds.
              </p>
              <div className="mission-pillars">
                <div>
                  <h3 className="mission-pillar__title">Open Access First</h3>
                  <p className="mission-pillar__desc">
                    Browse, search, and read every guide immediately without creating an account.
                  </p>
                </div>
                <div>
                  <h3 className="mission-pillar__title">Verified Records</h3>
                  <p className="mission-pillar__desc">
                    Each entry cites official helpline numbers, statutory frameworks, or public portals.
                  </p>
                </div>
                <div>
                  <h3 className="mission-pillar__title">Maintained Directory</h3>
                  <p className="mission-pillar__desc">
                    Curated and updated by portal administrators to keep contact details current.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Four Distinct Category Sections */}
      <section className="categories-section" aria-labelledby="categories-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Browse By Pillar</span>
              <h2 id="categories-heading" className="section-header__title">
                Four pillars of verified support
              </h2>
            </div>
            <p className="section-header__aside">
              Select a pillar below to open the resource directory filtered directly to the area
              you need.
            </p>
          </div>

          <div className="categories-mosaic">
            <Link
              to={`/resources?category=${encodeURIComponent("Women's Rights")}`}
              className="category-panel category-panel--rights"
            >
              <div>
                <div className="category-panel__num">01</div>
                <h3 className="category-panel__title">Women&apos;s Rights</h3>
                <p className="category-panel__desc">
                  {CATEGORY_META["Women's Rights"].shortDesc} Understand protection orders,
                  workplace Internal Committees, Zero FIR filings, and free legal representation
                  under national law.
                </p>
              </div>
              <span className="category-panel__cta">
                Read Legal Protections <span aria-hidden="true">-&gt;</span>
              </span>
            </Link>

            <div className="categories-mosaic__right">
              <Link
                to={`/resources?category=${encodeURIComponent('Government Schemes')}`}
                className="category-panel category-panel--schemes"
              >
                <div>
                  <div className="category-panel__num">02</div>
                  <h3 className="category-panel__title">Government Schemes</h3>
                  <p className="category-panel__desc">
                    {CATEGORY_META['Government Schemes'].shortDesc}
                  </p>
                </div>
                <span className="category-panel__cta">
                  Explore Welfare Schemes <span aria-hidden="true">-&gt;</span>
                </span>
              </Link>

              <Link
                to={`/resources?category=${encodeURIComponent('Helplines')}`}
                className="category-panel category-panel--helplines"
              >
                <div>
                  <div className="category-panel__num">03</div>
                  <h3 className="category-panel__title">Helplines</h3>
                  <p className="category-panel__desc">
                    {CATEGORY_META.Helplines.shortDesc}
                  </p>
                </div>
                <span className="category-panel__cta">
                  View Emergency Numbers <span aria-hidden="true">-&gt;</span>
                </span>
              </Link>
            </div>

            <div className="categories-mosaic__bottom">
              <Link
                to={`/resources?category=${encodeURIComponent('Support Organizations')}`}
                className="category-panel category-panel--organizations"
                style={{ gridColumn: '1 / -1' }}
              >
                <div>
                  <div className="category-panel__num">04</div>
                  <h3 className="category-panel__title">Support Organizations</h3>
                  <p className="category-panel__desc">
                    {CATEGORY_META['Support Organizations'].shortDesc} Locate statutory commissions,
                    district legal services clinics, and crisis intervention offices.
                  </p>
                </div>
                <span className="category-panel__cta">
                  Browse Support Organizations <span aria-hidden="true">-&gt;</span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Resources Section */}
      <section className="featured-section" aria-labelledby="featured-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Recently Verified</span>
              <h2 id="featured-heading" className="section-header__title">
                Featured resources
              </h2>
            </div>
            <Link to="/resources" className="btn btn-ghost btn-sm">
              View Complete Directory
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="loading-state" role="status">
              Loading featured resources...
            </div>
          ) : featuredError ? (
            <div role="alert" className="alert-banner alert-banner--error">
              {featuredError}
            </div>
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <p>No resources are currently published.</p>
            </div>
          ) : (
            <div className="featured-layout">
              {leadResource && (
                <article className="featured-lead">
                  <CategoryBadge category={leadResource.category} />
                  <h3 className="featured-lead__title">{leadResource.title}</h3>
                  <p className="featured-lead__desc">{leadResource.description}</p>
                  <div className="featured-item__meta">
                    <span className="tabular-nums">
                      Added {formatResourceDate(leadResource.dateAdded)}
                    </span>
                    <Link
                      to={`/resources/${encodeURIComponent(leadResource._id || leadResource.id)}`}
                      className="btn btn-primary btn-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              )}

              <div className="featured-list">
                {secondaryResources.map((item) => {
                  const id = item._id || item.id;
                  return (
                    <article key={id} className="featured-item">
                      <CategoryBadge category={item.category} />
                      <h3 className="featured-item__title">{item.title}</h3>
                      <p className="featured-item__desc">
                        {item.description.length > 150
                          ? `${item.description.slice(0, 150).trimEnd()}...`
                          : item.description}
                      </p>
                      <div className="featured-item__meta">
                        <span className="tabular-nums">
                          {item.contactNumber
                            ? `Contact: ${item.contactNumber}`
                            : `Added ${formatResourceDate(item.dateAdded)}`}
                        </span>
                        <Link
                          to={`/resources/${encodeURIComponent(id)}`}
                          className="text-link"
                          aria-label={`View Details for ${item.title}`}
                        >
                          View Details <span aria-hidden="true">-&gt;</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Emergency Support Section */}
      <section
        id="emergency-support"
        className="emergency-band"
        aria-labelledby="emergency-heading"
      >
        <div className="container emergency-grid">
          <div>
            <span className="eyebrow eyebrow--light">Immediate Assistance</span>
            <h2 id="emergency-heading" className="emergency-band__title">
              If you or someone near you needs urgent help
            </h2>
            <p className="emergency-band__copy">
              National toll-free helplines operate 24 hours a day and connect callers directly with
              police dispatch, One Stop Centres, legal counseling, and emergency shelter. Calls to
              181 and 112 are free from mobile and landline networks.
            </p>
            <Link to="/resources?category=Helplines" className="btn btn-light">
              View All Verified Helplines
            </Link>
          </div>

          <div className="helpline-board" role="list" aria-label="National emergency helplines">
            {EMERGENCY_LINES.map((line) => (
              <div key={line.number} className="helpline-cell" role="listitem">
                <div>
                  <div className="helpline-cell__label">{line.label}</div>
                  <a
                    href={`tel:${line.number}`}
                    className="helpline-cell__number"
                    aria-label={`Call ${line.label} at ${line.number}`}
                  >
                    {line.number}
                  </a>
                </div>
                <p className="helpline-cell__note">{line.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Editorial Awareness Section */}
      <section className="awareness-section" aria-labelledby="awareness-heading">
        <div className="container awareness-grid">
          <figure className="awareness-media">
            <img
              src="/images/editorial-counseling.jpg"
              alt="A woman legal advisor speaking calmly with a visitor in a warm, book-lined community counseling room"
              width="1200"
              height="900"
              loading="lazy"
              className="awareness-media__img"
            />
            <figcaption className="awareness-media__caption">
              Legal aid clinics and One Stop Centres offer confidential guidance without court fees.
            </figcaption>
          </figure>

          <div className="awareness-body">
            <span className="eyebrow eyebrow--forest">Practical Awareness</span>
            <h2 id="awareness-heading">
              Knowing your options before a crisis makes action possible
            </h2>
            <p>
              Many women hesitate to seek institutional support because procedures appear complex
              or intimidating. Understanding three foundational protections can help you or a
              trusted companion act quickly and safely:
            </p>

            <ul className="awareness-checklist">
              <li>
                <strong>Zero FIR Right:</strong> You can report a serious offense at any police
                station regardless of where the incident occurred; police must register it and
                transfer jurisdiction later.
              </li>
              <li>
                <strong>Free Legal Representation:</strong> Every woman qualifies for free legal
                aid through District Legal Services Authorities (call 15100), regardless of
                income.
              </li>
              <li>
                <strong>Integrated Crisis Care:</strong> Sakhi One Stop Centres bring medical
                attention, police coordination, temporary shelter, and counseling into one unit.
              </li>
            </ul>

            <Link
              to={`/resources?category=${encodeURIComponent("Women's Rights")}`}
              className="btn btn-forest"
            >
              Read Full Rights Guides
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
