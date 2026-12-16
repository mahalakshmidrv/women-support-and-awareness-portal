import { CATEGORY_META } from '../data/verifiedResources';

export default function CategoryBadge({ category }) {
  const meta = CATEGORY_META[category] || { tagClass: 'category-tag--organizations' };
  return <span className={`category-tag ${meta.tagClass}`}>{category}</span>;
}
