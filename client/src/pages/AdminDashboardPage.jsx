import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';
import { formatResourceDate } from '../components/ResourceCard';
import { useAuth } from '../context/AuthContext';
import { RESOURCE_CATEGORIES } from '../data/verifiedResources';
import { deleteResource, fetchResources } from '../services/api';

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState(location.state?.statusMessage || '');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const dialogRef = useRef(null);

  useEffect(() => {
    document.title = 'Admin Dashboard | Samata';
    loadAllResources();
  }, []);

  async function loadAllResources() {
    setLoading(true);
    setError('');
    try {
      const { resources: list } = await fetchResources();
      setResources(list);
    } catch (err) {
      setError(err.message || 'Could not load resources.');
    } finally {
      setLoading(false);
    }
  }

  function openDeleteConfirm(resource) {
    setPendingDelete(resource);
    dialogRef.current?.showModal();
  }

  function closeDeleteConfirm() {
    dialogRef.current?.close();
    setPendingDelete(null);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const targetId = pendingDelete._id || pendingDelete.id;
    const targetTitle = pendingDelete.title;
    setDeleting(true);
    setError('');

    try {
      await deleteResource(targetId);
      setResources((prev) => prev.filter((item) => (item._id || item.id) !== targetId));
      setStatusMessage(`Deleted "${targetTitle}".`);
      closeDeleteConfirm();
    } catch (err) {
      setError(err.message || 'Unable to delete resource.');
      closeDeleteConfirm();
    } finally {
      setDeleting(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/admin/login', { replace: true });
  }

  const categoryCounts = RESOURCE_CATEGORIES.reduce((acc, category) => {
    acc[category] = resources.filter((r) => r.category === category).length;
    return acc;
  }, {});

  return (
    <div className="container admin-shell">
      <div className="admin-topbar">
        <div>
          <span className="admin-topbar__badge">Admin Console</span>
          <h1 className="admin-topbar__title">Resource Management</h1>
          <div className="admin-topbar__meta">
            Signed in as {admin?.name || admin?.email || 'Administrator'}
          </div>
        </div>

        <div className="admin-topbar__actions">
          <Link to="/admin/resources/new" className="btn btn-primary btn-sm">
            + Add Resource
          </Link>
          <Link to="/resources" className="btn btn-light btn-sm">
            View Public Directory
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ color: '#FAF6F0', borderColor: 'rgba(250, 246, 240, 0.45)' }}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>

      {statusMessage && (
        <div role="status" className="alert-banner alert-banner--success">
          {statusMessage}
        </div>
      )}

      {error && (
        <div role="alert" className="alert-banner alert-banner--error">
          {error}
        </div>
      )}

      {/* Summary Counts */}
      <section aria-label="Resource statistics" className="stats-strip">
        <div className="stat-box stat-box--total">
          <div className="stat-box__label">Total Resources</div>
          <div className="stat-box__value">{resources.length}</div>
        </div>
        {RESOURCE_CATEGORIES.map((category) => (
          <div key={category} className="stat-box">
            <div className="stat-box__label">{category}</div>
            <div className="stat-box__value">{categoryCounts[category] || 0}</div>
          </div>
        ))}
      </section>

      {/* Published Resources Data Table */}
      {loading ? (
        <div className="loading-state" role="status">
          Loading published resources...
        </div>
      ) : resources.length === 0 ? (
        <div className="empty-state">
          <h2>No resources published yet</h2>
          <p>Create the first verified entry to populate the public directory.</p>
          <Link to="/admin/resources/new" className="btn btn-primary">
            Add New Resource
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="admin-table">
            <caption>All Published Portal Resources ({resources.length})</caption>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Category</th>
                <th scope="col">Contact</th>
                <th scope="col">Date Added</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((resource) => {
                const id = resource._id || resource.id;
                return (
                  <tr key={id}>
                    <td>
                      <strong>{resource.title}</strong>
                    </td>
                    <td>
                      <CategoryBadge category={resource.category} />
                    </td>
                    <td className="tabular-nums">
                      {resource.contactNumber || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td className="tabular-nums">{formatResourceDate(resource.dateAdded)}</td>
                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/admin/resources/${encodeURIComponent(id)}/edit`}
                          className="btn btn-ghost btn-sm"
                          aria-label={`Edit ${resource.title}`}
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          aria-label={`Delete ${resource.title}`}
                          onClick={() => openDeleteConfirm(resource)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Native Accessible Delete Confirmation Dialog */}
      <dialog
        ref={dialogRef}
        className="confirm-dialog"
        aria-labelledby="delete-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          closeDeleteConfirm();
        }}
      >
        <h2 id="delete-dialog-title" className="confirm-dialog__title">
          Confirm Resource Deletion
        </h2>
        <p>
          Are you sure you want to permanently delete{' '}
          <strong>{pendingDelete?.title}</strong>? Visitors will no longer see this entry in the
          public directory.
        </p>
        <div className="confirm-dialog__actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={closeDeleteConfirm}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            style={{ backgroundColor: 'var(--color-error)', color: '#ffffff' }}
            onClick={confirmDelete}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete Resource'}
          </button>
        </div>
      </dialog>
    </div>
  );
}
