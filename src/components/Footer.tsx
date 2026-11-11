import { Link } from 'react-router-dom';
import { Plane, Instagram, Facebook, Linkedin } from 'lucide-react';
import './Footer.css';
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <Link to="/" className="logo light-logo">
            <i>
              <Plane />
            </i>
            skyroute<span>.ai</span>
          </Link>
          <p>Better journeys begin with a smarter way to fly.</p>
          <div className="social">
            <Instagram />
            <Facebook />
            <Linkedin />
          </div>
        </div>
        <div>
          <b>Discover</b>
          <Link to="/search">Flights</Link>
          <Link to="/airlines">Airlines</Link>
          <Link to="/routes">Popular routes</Link>
        </div>
        <div>
          <b>Travel tools</b>
          <Link to="/assistant">AI assistant</Link>
          <Link to="/my-bookings">My bookings</Link>
          <Link to="/profile">Profile</Link>
        </div>
        <div>
          <b>Support</b>
          <a href="mailto:hello@skyroute.ai">Contact us</a>
          <a href="mailto:support@skyroute.ai">Help centre</a>
        </div>
      </div>
      <div className="footer-bottom">
        © 2026 SkyRoute AI. All rights reserved.<span>Made for journeys that matter.</span>
      </div>
    </footer>
  );
}
