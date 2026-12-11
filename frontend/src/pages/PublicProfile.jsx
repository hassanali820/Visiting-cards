import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Logo from '../components/Logo';
import { ChatIcon, GlobeIcon, LinkIcon, MailIcon, PhoneIcon, PinIcon } from '../components/Icons';
import api, { errorMessage } from '../services/api';
import { initials, mailHref, telHref, whatsappHref } from '../utils/contact';

export default function PublicProfile() {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = '#060912';
    return () => {
      if (meta) meta.content = '#f4f6fb';
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setProfile(null);
    setPhotoFailed(false);
    api
      .get(`/public/${slug}`)
      .then((response) => {
        if (!active) return;
        setProfile(response.data.data);
        const name = response.data.data.fullName;
        document.title = name ? `${name} — Averox` : 'Averox Digital Card';
      })
      .catch((err) => {
        if (!active) return;
        setError(errorMessage(err));
        document.title = 'Card unavailable — Averox';
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <main className="public-page">
      <article className="public-card">
        <Logo className="public-logo" />
        {loading && <p className="public-status">Loading card…</p>}
        {!loading && error && (
          <div className="unavailable">
            <h1>Card not found</h1>
            <p>This digital business card could not be found.</p>
          </div>
        )}
        {!loading && profile?.unavailable && (
          <div className="unavailable">
            <h1>Unavailable</h1>
            <p>This digital business card is currently unavailable.</p>
          </div>
        )}
        {!loading && profile && !profile.unavailable && (
          <ProfileBody profile={profile} photoFailed={photoFailed} onPhotoError={() => setPhotoFailed(true)} />
        )}
      </article>
      <footer className="public-footer">
        Powered by {profile?.companyName || 'Averox'}
        {(profile?.companyWebsite) && (
          <>
            {' · '}
            <a href={profile.companyWebsite} target="_blank" rel="noopener noreferrer">
              {profile.companyWebsite.replace(/^https?:\/\//, '')}
            </a>
          </>
        )}
      </footer>
    </main>
  );
}

function ProfileBody({ profile, photoFailed, onPhotoError }) {
  const showPhoto = profile.profilePhotoUrl && !photoFailed;

  return (
    <>
      <div className="avatar">
        {showPhoto ? (
          <img src={profile.profilePhotoUrl} alt="" onError={onPhotoError} />
        ) : (
          <span className="avatar-fallback">{initials(profile.fullName)}</span>
        )}
      </div>
      <h1 className="profile-name">{profile.fullName}</h1>
      <p className="profile-role">{profile.designation}</p>
      <p className="profile-dept">{profile.department}</p>
      <p className="profile-company">{profile.companyName}</p>

      <ul className="contact-list">
        <Contact icon={<MailIcon />} label="Email" value={profile.email} href={mailHref(profile.email)} />
        <Contact icon={<PhoneIcon />} label="Phone" value={profile.phone} href={telHref(profile.phone)} />
        {profile.whatsapp && (
          <Contact icon={<ChatIcon />} label="WhatsApp" value={profile.whatsapp} href={whatsappHref(profile.whatsapp)} external />
        )}
        {profile.website && (
          <Contact icon={<GlobeIcon />} label="Website" value={profile.website.replace(/^https?:\/\//, '')} href={profile.website} external />
        )}
        {profile.linkedinUrl && (
          <Contact icon={<LinkIcon />} label="LinkedIn" value="LinkedIn profile" href={profile.linkedinUrl} external />
        )}
        {profile.officeAddress && (
          <li className="contact-row">
            <span className="contact-icon"><PinIcon /></span>
            <span>
              <small>Office</small>
              <strong>{profile.officeAddress}</strong>
            </span>
          </li>
        )}
      </ul>
      {profile.additionalContact && <p className="extra-note">{profile.additionalContact}</p>}

      <div className="action-grid">
        <a className="action-btn" href={telHref(profile.phone)}>Call</a>
        <a className="action-btn" href={mailHref(profile.email)}>Email</a>
        {profile.whatsapp && (
          <a className="action-btn" href={whatsappHref(profile.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        )}
        {profile.website && (
          <a className="action-btn" href={profile.website} target="_blank" rel="noopener noreferrer">Website</a>
        )}
        {profile.linkedinUrl && (
          <a className="action-btn" href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        )}
      </div>
      <a className="btn btn-primary btn-block save-contact" href={`/api/public/${profile.slug}/vcard`}>
        Save Contact
      </a>
    </>
  );
}

function Contact({ icon, label, value, href, external = false }) {
  return (
    <li className="contact-row">
      <span className="contact-icon">{icon}</span>
      <span>
        <small>{label}</small>
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          <strong>{value}</strong>
        </a>
      </span>
    </li>
  );
}
