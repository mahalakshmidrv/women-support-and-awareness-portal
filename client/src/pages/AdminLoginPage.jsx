import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const formRef = useRef(null);
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/admin/dashboard';

  useEffect(() => {
    document.title = 'Admin Login | Samata';
    if (isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  function validateField(name, value) {
    const trimmed = value.trim();
    if (name === 'email') {
      if (!trimmed) return 'Please enter your administrator email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return 'Enter an email address in the format admin@example.org.';
      }
    }
    if (name === 'password') {
      if (!value) return 'Please enter your password.';
    }
    return '';
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const msg = validateField(name, value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (msg) next[name] = msg;
      else delete next[name];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setAuthError('');

    const nextErrors = {};
    const emailErr = validateField('email', email);
    const passwordErr = validateField('password', password);
    if (emailErr) nextErrors.email = emailErr;
    if (passwordErr) nextErrors.password = passwordErr;

    setTouched({ email: true, password: true });
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      formRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="admin-login-section">
      <div className="container">
        <div className="admin-login-card">
          <span className="eyebrow">Restricted Portal Management</span>
          <h1 className="admin-login-card__title">Administrator Sign In</h1>
          <p className="admin-login-card__subtitle">
            Authorized portal curators can sign in below to publish, update, or remove verified
            resources.
          </p>

          {authError && (
            <div role="alert" className="alert-banner alert-banner--error">
              {authError}
            </div>
          )}

          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="admin-email" className="form-label">
                Email Address <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <span id="admin-email-hint" className="form-hint">
                Format: curator@organization.org
              </span>
              <input
                id="admin-email"
                name="email"
                type="email"
                className={`form-control ${
                  touched.email && fieldErrors.email ? 'field-invalid' : ''
                }`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    const nextMsg = validateField('email', e.target.value);
                    setFieldErrors((prev) => {
                      const copy = { ...prev };
                      if (nextMsg) copy.email = nextMsg;
                      else delete copy.email;
                      return copy;
                    });
                  }
                }}
                onBlur={handleBlur}
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                aria-invalid={Boolean(touched.email && fieldErrors.email)}
                aria-describedby={
                  touched.email && fieldErrors.email
                    ? 'admin-email-hint admin-email-error'
                    : 'admin-email-hint'
                }
              />
              {touched.email && fieldErrors.email && (
                <div id="admin-email-error" className="form-error">
                  Error: {fieldErrors.email}
                </div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="admin-password" className="form-label">
                Password <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <span id="admin-password-hint" className="form-hint">
                Enter your administrator passphrase.
              </span>
              <div className="password-input-wrap">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${
                    touched.password && fieldErrors.password ? 'field-invalid' : ''
                  }`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      const nextMsg = validateField('password', e.target.value);
                      setFieldErrors((prev) => {
                        const copy = { ...prev };
                        if (nextMsg) copy.password = nextMsg;
                        else delete copy.password;
                        return copy;
                      });
                    }
                  }}
                  onBlur={handleBlur}
                  autoComplete="current-password"
                  required
                  aria-invalid={Boolean(touched.password && fieldErrors.password)}
                  aria-describedby={
                    touched.password && fieldErrors.password
                      ? 'admin-password-hint admin-password-error'
                      : 'admin-password-hint'
                  }
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {touched.password && fieldErrors.password && (
                <div id="admin-password-error" className="form-error">
                  Error: {fieldErrors.password}
                </div>
              )}
            </div>

            <div className="form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
              <Link to="/" className="text-link">
                Return to Public Portal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
