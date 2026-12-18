import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <div className="footer-brand">
          <Link to="/" className="brand">
            Kreol<span>Culture</span>
          </Link>
          <p>Celebrating Creole stories, languages, music, food, and community.</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/stories">Stories</Link>
        </nav>
      </div>
      <div className="container footer-copy">
        © {new Date().getFullYear()} KreolCulture. All rights reserved.
      </div>
    </footer>
  );
}
