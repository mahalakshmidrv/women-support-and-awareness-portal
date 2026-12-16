import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';
import { formatResourceDate } from '../components/ResourceCard';
import { fetchResourceById } from '../services/api';

export default function ResourceDetailPage() {
  const { id } = useParams();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    fetchResourceById(id)
      .then(({ resource: found }) => {
        if (active) {
          setResource(found);
          document.title = `${found.title} | Samata`;
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Resource could not be found.');
          document.title = 'Resource Not Found | Samata';
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="container detail-page">
      <Link to="/resources" className="back-link">
        <span aria-hidden="true">&lt;-</span> Back to Resources
      </Link>

      {loading ? (
        <div className="loading-state" role="status">
          Loading resource details...
        </div>
      ) : error || !resource ? (
        <div className="empty-state" role="alert">
          <h1>Resource unavailable</h1>
          <p>{error || 'The requested resource could not be located.'}</p>
          <Link to="/resources" className="btn btn-primary">
            Return to Directory
          </Link>
        </div>
      ) : (
        <div className="detail-layout">
          <article className="detail-article">
            <CategoryBadge category={resource.category} />
            <h1 className="detail-article__title">{resource.title}</h1>
            <div className="detail-article__meta tabular-nums">
              <span>Published / Date Added: {formatResourceDate(resource.dateAdded)}</span>
            </div>
            <div className="detail-article__body">{resource.description}</div>
          </article>

          <aside className="detail-sidebar" aria-label="Contact and official website details">
            <h2 className="detail-sidebar__title">Contact &amp; Official Links</h2>

            <dl className="detail-info-list">
              <div className="detail-info-item">
                <dt>Category</dt>
                <dd>{resource.category}</dd>
              </div>

              <div className="detail-info-item">
                <dt>Contact Number</dt>
                <dd className="tabular-nums">
                  {resource.contactNumber ? (
                    <a href={`tel:${resource.contactNumber.replace(/[^+\d]/g, '')}`}>
                      {resource.contactNumber}
                    </a>
                  ) : (
                    'Not specified for this entry'
                  )}
                </dd>
              </div>

              <div className="detail-info-item">
                <dt>Official Website</dt>
                <dd>
                  {resource.websiteLink ? (
                    <a
                      href={resource.websiteLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit Official Portal (opens in new tab)
                    </a>
                  ) : (
                    'No external website listed'
                  )}
                </dd>
              </div>

              <div className="detail-info-item">
                <dt>Date Added</dt>
                <dd className="tabular-nums">{formatResourceDate(resource.dateAdded)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      )}
    </div>
  );
}
