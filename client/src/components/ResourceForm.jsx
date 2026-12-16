import { useEffect, useRef, useState } from 'react';
import { RESOURCE_CATEGORIES } from '../data/verifiedResources';

function isValidHttpUrl(value) {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function ResourceForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save Resource',
  isSubmitting = false,
  serverError = '',
}) {
  const [values, setValues] = useState({
    title: initialValues?.title || '',
    category: initialValues?.category || RESOURCE_CATEGORIES[0],
    description: initialValues?.description || '',
    contactNumber: initialValues?.contactNumber || '',
    websiteLink: initialValues?.websiteLink || '',
  });

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  useEffect(() => {
    if (initialValues) {
      setValues({
        title: initialValues.title || '',
        category: initialValues.category || RESOURCE_CATEGORIES[0],
        description: initialValues.description || '',
        contactNumber: initialValues.contactNumber || '',
        websiteLink: initialValues.websiteLink || '',
      });
    }
  }, [initialValues]);

  function validateField(name, val) {
    const trimmed = (val || '').trim();
    switch (name) {
      case 'title':
        if (!trimmed) return 'Please enter a resource title.';
        if (trimmed.length < 3) return 'Title must be at least 3 characters long.';
        return '';
      case 'category':
        if (!RESOURCE_CATEGORIES.includes(val)) {
          return 'Please select one of the four verified categories.';
        }
        return '';
      case 'description':
        if (!trimmed) return 'Please provide a clear description.';
        if (trimmed.length < 20) {
          return `Description must be at least 20 characters (currently ${trimmed.length}).`;
        }
        return '';
      case 'websiteLink':
        if (trimmed && !isValidHttpUrl(trimmed)) {
          return 'Enter a valid URL starting with https:// or http:// (or leave blank).';
        }
        return '';
      default:
        return '';
    }
  }

  function validateAll(currentValues) {
    const nextErrors = {};
    ['title', 'category', 'description', 'websiteLink'].forEach((field) => {
      const msg = validateField(field, currentValues[field]);
      if (msg) nextErrors[field] = msg;
    });
    return nextErrors;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      const nextErr = validateField(name, value);
      setErrors((prev) => {
        const copy = { ...prev };
        if (nextErr) copy[name] = nextErr;
        else delete copy[name];
        return copy;
      });
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, value);
    setErrors((prev) => {
      const copy = { ...prev };
      if (err) copy[name] = err;
      else delete copy[name];
      return copy;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateAll(values);
    setTouched({
      title: true,
      category: true,
      description: true,
      contactNumber: true,
      websiteLink: true,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0];
      const targetEl = formRef.current?.querySelector(`[name="${firstErrorField}"]`);
      targetEl?.focus();
      return;
    }

    onSubmit({
      title: values.title.trim(),
      category: values.category,
      description: values.description.trim(),
      contactNumber: values.contactNumber.trim(),
      websiteLink: values.websiteLink.trim(),
    });
  }

  const descLength = values.description.trim().length;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div role="alert" className="alert-banner alert-banner--error">
          {serverError}
        </div>
      )}

      <div className="form-field">
        <label htmlFor="res-title" className="form-label">
          Resource Title <span className="required-mark" aria-hidden="true">*</span>
        </label>
        <span id="res-title-hint" className="form-hint">
          Use the official act, scheme, helpline, or organization name.
        </span>
        <input
          id="res-title"
          name="title"
          type="text"
          className={`form-control ${touched.title && errors.title ? 'field-invalid' : ''}`}
          value={values.title}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          aria-invalid={Boolean(touched.title && errors.title)}
          aria-describedby={
            touched.title && errors.title ? 'res-title-hint res-title-error' : 'res-title-hint'
          }
          placeholder="e.g., Sakhi One Stop Centre Scheme"
        />
        {touched.title && errors.title && (
          <div id="res-title-error" className="form-error">
            Error: {errors.title}
          </div>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="res-category" className="form-label">
          Category <span className="required-mark" aria-hidden="true">*</span>
        </label>
        <span id="res-category-hint" className="form-hint">
          Select the section where visitors should discover this resource.
        </span>
        <select
          id="res-category"
          name="category"
          className={`form-control ${touched.category && errors.category ? 'field-invalid' : ''}`}
          value={values.category}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          aria-invalid={Boolean(touched.category && errors.category)}
          aria-describedby={
            touched.category && errors.category
              ? 'res-category-hint res-category-error'
              : 'res-category-hint'
          }
        >
          {RESOURCE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {touched.category && errors.category && (
          <div id="res-category-error" className="form-error">
            Error: {errors.category}
          </div>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="res-description" className="form-label">
          Full Description <span className="required-mark" aria-hidden="true">*</span>
        </label>
        <span id="res-description-hint" className="form-hint">
          Minimum 20 characters ({descLength}/20). Explain eligibility, rights covered, or how to reach help.
        </span>
        <textarea
          id="res-description"
          name="description"
          className={`form-control ${touched.description && errors.description ? 'field-invalid' : ''}`}
          value={values.description}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          minLength={20}
          aria-invalid={Boolean(touched.description && errors.description)}
          aria-describedby={
            touched.description && errors.description
              ? 'res-description-hint res-description-error'
              : 'res-description-hint'
          }
          placeholder="Describe who this resource helps, key benefits or legal provisions, and steps to access support..."
        />
        {touched.description && errors.description && (
          <div id="res-description-error" className="form-error">
            Error: {errors.description}
          </div>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="res-contact" className="form-label">
          Contact Number (Optional)
        </label>
        <span id="res-contact-hint" className="form-hint">
          Toll-free helpline or office telephone number, if available.
        </span>
        <input
          id="res-contact"
          name="contactNumber"
          type="tel"
          className="form-control"
          value={values.contactNumber}
          onChange={handleChange}
          aria-describedby="res-contact-hint"
          placeholder="e.g., 181 or 011-26944880"
        />
      </div>

      <div className="form-field">
        <label htmlFor="res-website" className="form-label">
          Official Website Link (Optional)
        </label>
        <span id="res-website-hint" className="form-hint">
          Full URL beginning with https:// or http://.
        </span>
        <input
          id="res-website"
          name="websiteLink"
          type="url"
          className={`form-control ${touched.websiteLink && errors.websiteLink ? 'field-invalid' : ''}`}
          value={values.websiteLink}
          onChange={handleChange}
          onBlur={handleBlur}
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(touched.websiteLink && errors.websiteLink)}
          aria-describedby={
            touched.websiteLink && errors.websiteLink
              ? 'res-website-hint res-website-error'
              : 'res-website-hint'
          }
          placeholder="https://wcd.gov.in/"
        />
        {touched.websiteLink && errors.websiteLink && (
          <div id="res-website-error" className="form-error">
            Error: {errors.websiteLink}
          </div>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
      </div>
    </form>
  );
}
