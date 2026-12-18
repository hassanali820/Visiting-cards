import logoBlack from '../assets/averox-logo-black.png';
import logoWhite from '../assets/averox-logo-white.png';

export default function Logo({ className = 'logo', tone = 'dark' }) {
  return <img src={tone === 'light' ? logoWhite : logoBlack} alt="Averox" className={className} />;
}
