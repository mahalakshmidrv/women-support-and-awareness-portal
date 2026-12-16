import { Link } from 'react-router-dom';
import CategoryBadge from './CategoryBadge';

export function formatResourceDate(isoDate) {
  if (!isoDate) return 'Recently added';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Recently added';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function truncateExcerpt(text, maxLength = 175) {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

export default function ResourceCard({ resource, featured = false }) {
  const id = resource._id || resource.id;

  return (
    <article className={featured ? 'directory-lead' : 'resource-card'}>
      <div>
        <CategoryBadge category={resource.category} />
        <h3 className={featured ? 'directory-lead__title' : 'resource-card__title'}>
          {resource.title}
        </h3>
        <p className="resource-card__desc">
          {truncateExcerpt(resource.description, featured ? 280 : 175)}
        </p>
      </div>

      <div className="resource-card__footer">
        <div className="tabular-nums">
          {resource.contactNumber ? (
            <span>
              Helpline / Contact: <strong>{resource.contactNumber}</strong>
            </span>
          ) : (
            <span>Added {formatResourceDate(resource.dateAdded)}</span>
          )}
        </div>
        <Link
          to={`/resources/${encodeURIComponent(id)}`}
          className="text-link"
          aria-label={`View Details for ${resource.title}`}
        >
          View Details <span aria-hidden="true">-&gt;</span>
        </Link>
      </div>
    </article>
  );
}
