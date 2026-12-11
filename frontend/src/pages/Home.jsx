import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';

export default function Home() {
  useEffect(() => {
    document.title = 'Averox Digital Cards';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = '#060912';
    return () => {
      if (meta) meta.content = '#f4f6fb';
    };
  }, []);

  return (
    <main className="public-page">
      <section className="public-card home-card">
        <Logo className="public-logo" />
        <h1>Digital business cards</h1>
        <p>
          Open the personal link you were given, or scan an Averox QR code with your phone camera.
          No application or account is required.
        </p>
        <Link className="text-link" to="/login">Administrator sign in</Link>
      </section>
      <footer className="public-footer">Powered by Averox</footer>
    </main>
  );
}
