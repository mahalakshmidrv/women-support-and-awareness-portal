import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ResourceForm from '../components/ResourceForm';
import { createResource, fetchResourceById, updateResource } from '../services/api';

export default function AdminResourceFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = isEditMode
      ? 'Edit Resource | Samata Admin'
      : 'Add New Resource | Samata Admin';

    if (!isEditMode) return;

    let active = true;
    setLoading(true);
    fetchResourceById(id)
      .then(({ resource }) => {
        if (active) setInitialValues(resource);
      })
      .catch((err) => {
        if (active) setLoadError(err.message || 'Unable to load the selected resource.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  async function handleSave(formData) {
    setSubmitting(true);
    setSubmitError('');

    try {
      if (isEditMode) {
        await updateResource(id, formData);
        navigate('/admin/dashboard', {
          replace: true,
          state: { statusMessage: `Updated "${formData.title}".` },
        });
      } else {
        await createResource(formData);
        navigate('/admin/dashboard', {
          replace: true,
          state: { statusMessage: `Published "${formData.title}".` },
        });
      }
    } catch (err) {
      setSubmitError(err.message || 'Unable to save resource. Please review and try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="container admin-shell">
      <div style={{ maxWidth: '720px', marginInline: 'auto' }}>
        <Link to="/admin/dashboard" className="back-link">
          <span aria-hidden="true">&lt;-</span> Back to Admin Dashboard
        </Link>
      </div>

      <div className="resource-form-card">
        <span className="eyebrow">Administrator Editor</span>
        <h1 style={{ fontSize: 'var(--text-2xl)', marginBlock: 'var(--space-3) var(--space-2)' }}>
          {isEditMode ? 'Edit Published Resource' : 'Add New Verified Resource'}
        </h1>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-umber)', marginBottom: 'var(--space-5)' }}>
          All required fields are marked with an asterisk. Published entries appear immediately in
          the public directory.
        </p>

        {loading ? (
          <div className="loading-state" role="status">
            Loading resource record...
          </div>
        ) : loadError ? (
          <div role="alert" className="alert-banner alert-banner--error">
            {loadError}
          </div>
        ) : (
          <ResourceForm
            initialValues={initialValues}
            onSubmit={handleSave}
            onCancel={() => navigate('/admin/dashboard')}
            submitLabel={isEditMode ? 'Save Changes' : 'Publish Resource'}
            isSubmitting={submitting}
            serverError={submitError}
          />
        )}
      </div>
    </div>
  );
}
