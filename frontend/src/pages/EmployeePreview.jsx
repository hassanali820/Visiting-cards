import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Logo from '../components/Logo';
import Notice from '../components/Notice';
import StatusBadge from '../components/StatusBadge';
import api, { errorMessage } from '../services/api';

export default function EmployeePreview() {
  const { id } = useParams();
  const location = useLocation();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [copied, setCopied] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setError('');
    api
      .get(`/employees/${id}`)
      .then((response) => {
        if (!active) return;
        setEmployee(response.data.data);
        document.title = `${response.data.data.fullName} — Averox`;
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      });
    return () => {
      active = false;
    };
  }, [id, frameKey]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(employee.profileUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function toggleStatus() {
    const next = employee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const warning = next === 'INACTIVE'
      ? 'Deactivate this card? The public profile will hide contact details until you activate it again.'
      : 'Activate this card?';
    if (!window.confirm(warning)) return;
    setBusy(true);
    setError('');
    try {
      const response = await api.patch(`/employees/${id}/status`, { status: next });
      setEmployee(response.data.data);
      setNotice(response.data.message);
      setFrameKey((value) => value + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (error && !employee) {
    return (
      <section>
        <Notice type="error">{error}</Notice>
        <Link to="/employees">Back to employees</Link>
      </section>
    );
  }

  if (!employee) return <p className="muted">Loading card…</p>;

  const website = (employee.website || employee.companyWebsite || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>{employee.fullName}</h1>
          <p>{employee.designation} · {employee.department}</p>
        </div>
        <div className="header-actions">
          <StatusBadge status={employee.status} />
          <Link className="btn btn-secondary" to={`/employees/${employee.id}/edit`}>Edit</Link>
          <button type="button" className="btn btn-secondary" onClick={toggleStatus} disabled={busy}>
            {employee.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </header>
      <Notice type="success">{notice}</Notice>
      <Notice type="error">{error}</Notice>

      <section className="panel">
        <h2>Public link and QR code</h2>
        <div className="url-row">
          <input readOnly value={employee.profileUrl} aria-label="Public profile URL" />
          <button type="button" className="btn btn-secondary" onClick={copyUrl}>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <a className="btn btn-secondary" href={`/${employee.slug}`} target="_blank" rel="noopener noreferrer">
            Open card
          </a>
        </div>
        <div className="header-actions export-actions">
          <a className="btn btn-primary" href={`/api/employees/${employee.id}/qr/download?format=png`} download={`${employee.slug}-qr.png`}>
            Download QR PNG
          </a>
          <a className="btn btn-secondary" href={`/api/employees/${employee.id}/qr/download?format=svg`} download={`${employee.slug}-qr.svg`}>
            Download QR SVG
          </a>
          <a className="btn btn-secondary" href={`/api/employees/${employee.id}/business-card?disposition=inline`} target="_blank" rel="noopener noreferrer">
            Preview PDF
          </a>
          <a className="btn btn-secondary" href={`/api/employees/${employee.id}/business-card`} download={`${employee.slug}-business-card.pdf`}>
            Download business card PDF
          </a>
          <a className="btn btn-secondary" href={`/api/employees/${employee.id}/vcard`}>
            Download contact file
          </a>
        </div>
        <div className="preview-grid">
          <figure className="qr-preview">
            <img src={`/api/employees/${employee.id}/qr?format=png`} alt={`QR code for ${employee.profileUrl}`} />
            <figcaption>Scan opens {employee.profileUrl}</figcaption>
          </figure>
          <iframe
            key={`${employee.slug}-${employee.status}-${frameKey}`}
            className="card-frame"
            title="Public card preview"
            src={`/${employee.slug}`}
          />
        </div>
      </section>

      <section className="panel">
        <h2>Print layout preview</h2>
        <p className="hint">Actual card size is 90 × 50 mm. Download the PDF for print-ready output.</p>
        <div className="sheets">
          <article className="sheet" aria-label="Card front">
            <div className="sheet-body">
              <Logo className="sheet-logo" />
              <div className="sheet-rule" />
              <strong className="sheet-name">{employee.fullName}</strong>
              <p className="sheet-role">{employee.designation}</p>
              <p className="sheet-dept">{employee.department}</p>
              <p className="sheet-brand">{employee.companyName}</p>
            </div>
          </article>
          <article className="sheet" aria-label="Card back">
            <div className="sheet-body sheet-back">
              <div>
                <p><span>Phone</span>{employee.phone}</p>
                <p><span>Email</span>{employee.email}</p>
                <p><span>Website</span>{website}</p>
                {employee.officeAddress && <p><span>Address</span>{employee.officeAddress}</p>}
              </div>
              <div className="sheet-qr">
                <img src={`/api/employees/${employee.id}/qr?format=png`} alt="" />
                <strong>Scan to Save Contact</strong>
              </div>
            </div>
          </article>
        </div>
      </section>
    </section>
  );
}
