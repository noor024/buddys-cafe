import { Link } from "react-router-dom";
import { Clock3, Instagram, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand footer-brand">☕ Buddy <b>Cafe</b></Link>
          <p>Fresh food, great coffee and good vibes. A friendly place to eat, relax and spend time with your buddies.</p>
        </div>

        <div>
          <h4>Quick Links</h4>
          <Link to="/menu">Menu</Link>
          <Link to="/booking">Book a Table</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div>
          <h4>Contact</h4>
          <p><MapPin size={16} /> Govind Vatika, Integral University, Lucknow</p>
          <p><Phone size={16} /> Phone number to be verified</p>
          <p><Clock3 size={16} /> Hours to be verified</p>
        </div>

        <div>
          <h4>Follow Us</h4>
          <p>Get café updates and new offers.</p>
          <a href="#" onClick={(e) => e.preventDefault()}><Instagram size={18} /> Instagram</a>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Buddy Cafe. All rights reserved.</div>
    </footer>
  );
}