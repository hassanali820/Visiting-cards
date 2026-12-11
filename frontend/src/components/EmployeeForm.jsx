import { useEffect, useState } from 'react';
import Notice from './Notice';

const EMPTY = {
  fullName: '',
  designation: '',
  department: '',
  email: '',
  phone: '',
  whatsapp: '',
  linkedinUrl: '',
  website: '',
  officeAddress: '',
  additionalContact: '',
  slug: '',
};

const phonePattern = /^[0-9+\-().\s]{6,30}$/;

function isHttpUrl(value) {
  if (!value) return true;
  try {
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const url = new URL(withProtocol);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function validate(values, showSlug) {
  const errors = {};
  if (values.fullName.trim().length < 2) errors.fullName = 'Enter the full name';
  if (values.designation.trim().length < 2) errors.designation = 'Enter the designation';
  if (values.department.trim().length < 2) errors.department = 'Enter the department';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid official email';
  }
  if (!phonePattern.test(values.phone.trim())) errors.phone = 'Enter a valid mobile number';
  if (values.whatsapp.trim() && !phonePattern.test(values.whatsapp.trim())) {
    errors.whatsapp = 'Enter a valid WhatsApp number';
  }
  if (!isHttpUrl(values.linkedinUrl.trim())) errors.linkedinUrl = 'Enter a valid LinkedIn URL';
  if (!isHttpUrl(values.website.trim())) errors.website = 'Enter a valid website URL';
  if (showSlug && values.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
    errors.slug = 'Use lowercase letters, numbers, and single hyphens';
  }
  return errors;
}

export default function EmployeeForm({
  initialValues,
  showSlug = false,
  originalSlug = '',
  currentPhotoUrl = '',
  submitLabel,
  pending = false,
  serverError = '',
  serverErrors = {},
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [clientErrors, setClientErrors] = useState({});
  const [cleared, setCleared] = useState({});
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(currentPhotoUrl);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setCleared((current) => ({ ...current, [name]: true }));
    setClientErrors((current) => ({ ...current, [name]: '' }));
  }

  function messageFor(name) {
    if (clientErrors[name]) return clientErrors[name];
    if (!cleared[name] && serverErrors[name]) return serverErrors[name];
    return '';
  }

  function onPhotoChange(event) {
    const file = event.target.files?.[0];
    setPhotoError('');
    if (!file) {
      setPhoto(null);
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type) || file.size > 2 * 1024 * 1024) {
      setPhoto(null);
      setPhotoError('Photo must be a JPG, PNG, or WebP image under 2 MB');
      event.target.value = '';
      return;
    }
    setPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate(values, showSlug);
    setClientErrors(errors);
    if (Object.keys(errors).length || photoError) return;

    const formData = new FormData();
    const keys = [
      'fullName',
      'designation',
      'department',
      'email',
      'phone',
      'whatsapp',
      'linkedinUrl',
      'website',
      'officeAddress',
      'additionalContact',
    ];
    if (showSlug) keys.push('slug');
    keys.forEach((key) => formData.append(key, values[key] ?? ''));
    if (photo) formData.append('photo', photo);
    await onSubmit(formData);
  }

  const slugChanged = showSlug && originalSlug && values.slug.trim() && values.slug.trim() !== originalSlug;

  return (
    <form className="panel form-panel" onSubmit={handleSubmit} noValidate>
      <Notice type="error">{serverError}</Notice>
      {!showSlug && (
        <p className="hint">
          A permanent public link is created from the employee name. Later edits keep that same link and QR code.
        </p>
      )}
      <div className="form-grid">
        <Field label="Full name" name="fullName" required value={values.fullName} error={messageFor('fullName')} onChange={update} />
        <Field label="Designation" name="designation" required value={values.designation} error={messageFor('designation')} onChange={update} />
        <Field label="Department" name="department" required value={values.department} error={messageFor('department')} onChange={update} />
        <Field label="Official email" name="email" type="email" required value={values.email} error={messageFor('email')} onChange={update} />
        <Field label="Mobile number" name="phone" type="tel" required value={values.phone} error={messageFor('phone')} onChange={update} />
        <Field label="WhatsApp number" name="whatsapp" type="tel" value={values.whatsapp} error={messageFor('whatsapp')} onChange={update} hint="Include the country code, for example +92 300 0000000." />
        <Field label="LinkedIn URL" name="linkedinUrl" value={values.linkedinUrl} error={messageFor('linkedinUrl')} onChange={update} />
        <Field label="Company website" name="website" value={values.website} error={messageFor('website')} onChange={update} hint="Leave blank to use the official Averox website." />
        <Field label="Office address" name="officeAddress" value={values.officeAddress} error={messageFor('officeAddress')} onChange={update} wide />
        <Field label="Additional contact information" name="additionalContact" value={values.additionalContact} error={messageFor('additionalContact')} onChange={update} wide />
        {showSlug && (
          <label className="field span-2">
            <span>Profile URL slug</span>
            <input
              value={values.slug}
              onChange={(event) => update('slug', event.target.value)}
              autoComplete="off"
              spellCheck="false"
            />
            {messageFor('slug') && <small className="field-error">{messageFor('slug')}</small>}
            <small className={slugChanged ? 'hint hint-warn' : 'hint'}>
              Changing the slug changes the public link. Printed QR codes that use the old link will stop opening this profile. Leave the slug unchanged unless you must correct it.
            </small>
          </label>
        )}
        <div className="field span-2">
          <span>Profile photo</span>
          <div className="photo-row">
            {previewUrl ? (
              <img src={previewUrl} alt="" className="photo-preview" />
            ) : (
              <div className="photo-preview photo-empty">No photo</div>
            )}
            <label className="file-picker">
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhotoChange} />
              <span>Upload JPG, PNG, or WebP under 2 MB</span>
            </label>
          </div>
          {photoError && <small className="field-error">{photoError}</small>}
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({ label, name, value, onChange, error, type = 'text', required = false, hint, wide = false }) {
  return (
    <label className={wide ? 'field span-2' : 'field'}>
      <span>
        {label}
        {required && <abbr title="required"> *</abbr>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        required={required}
        maxLength={name === 'officeAddress' || name === 'additionalContact' ? 500 : 200}
      />
      {error && <small className="field-error">{error}</small>}
      {hint && !error && <small className="hint">{hint}</small>}
    </label>
  );
}
