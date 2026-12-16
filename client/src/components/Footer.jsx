import { Link } from 'react-router-dom';
import { RESOURCE_CATEGORIES } from '../data/verifiedResources';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <div className="site-footer__brand">Samata</div>
            <p className="site-footer__about">
              An open-access civic information archive dedicated to connecting women and families
              with verified legal rights, public welfare schemes, emergency helplines, and trusted
              support organizations—without registration or barriers.
            </p>
          </div>

          <div>
            <h2 className="site-footer__heading">Resource Directory</h2>
            <ul className="site-footer__list">
              <li>
                <Link to="/resources" className="site-footer__link">
                  Browse All Resources
                </Link>
              </li>
              {RESOURCE_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/resources?category=${encodeURIComponent(category)}`}
                    className="site-footer__link"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="site-footer__heading">Portal Access</h2>
            <ul className="site-footer__list">
              <li>
                <Link to="/" className="site-footer__link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/resources?category=Helplines" className="site-footer__link">
                  Immediate Helplines
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="site-footer__link">
                  Administrator Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="site-footer__heading">Urgent National Helplines</h2>
            <ul className="site-footer__list">
              <li className="site-footer__helpline">
                Women Helpline (24x7):{' '}
                <a href="tel:181" className="site-footer__link">
                  <strong>181</strong>
                </a>
              </li>
              <li className="site-footer__helpline">
                Emergency Police / Response:{' '}
                <a href="tel:112" className="site-footer__link">
                  <strong>112</strong>
                </a>
              </li>
              <li className="site-footer__helpline">
                NCW Distress Line:{' '}
                <a href="tel:7827170170" className="site-footer__link">
                  <strong>7827170170</strong>
                </a>
              </li>
              <li className="site-footer__helpline">
                Free Legal Aid (NALSA):{' '}
                <a href="tel:15100" className="site-footer__link">
                  <strong>15100</strong>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>Samata Women Support &amp; Awareness Portal — Public Information Archive</span>
          <span>For medical or physical emergencies, call 112 immediately.</span>
        </div>
      </div>
    </footer>
  );
}
