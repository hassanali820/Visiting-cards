import logo from '../assets/averox-logo.png';

export default function Logo({ className = 'logo' }) {
  return <img src={logo} alt="Averox" className={className} />;
}
