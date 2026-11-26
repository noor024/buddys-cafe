import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Heart, Leaf, MapPin, Sparkles, Users } from "lucide-react";
import FoodCard from "../components/FoodCard";
import SectionTitle from "../components/SectionTitle";
import { apiRequest } from "../api/api";

export default function Home() {
  const [popular, setPopular] = useState([]);
  const [menuError, setMenuError] = useState("");

  useEffect(() => {
    apiRequest("/menu?available=true")
      .then((data) => setPopular((data.menu || []).slice(0, 4)))
      .catch((error) => {
        console.error("Failed to load popular menu items:", error);
        setMenuError("Menu items are temporarily unavailable.");
      });
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <span className="eyebrow light">WELCOME TO BUDDY CAFE</span>
          <h1>Good food.<br /><span>Great vibes.</span></h1>
          <p>Freshly prepared bites, delicious coffee and a cozy place to make memories with your buddies.</p>
          <div className="hero-actions">
            <Link to="/menu" className="btn btn-primary">Explore Menu <ArrowRight size={18} /></Link>
            <Link to="/booking" className="btn btn-light">Book a Table</Link>
          </div>
          <div className="hero-info">
            <span><Leaf size={17} /> Freshly prepared</span>
            <span><Heart size={17} /> Made with care</span>
            <span><Users size={17} /> Family friendly</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle
            eyebrow="OUR FAVORITES"
            title="Popular at Buddy Cafe"
            text="A few customer-favorite picks to get you started."
          />
          {menuError ? (
            <div className="empty-state"><p>{menuError}</p><Link to="/menu" className="text-link">Browse menu</Link></div>
          ) : popular.length ? (
            <div className="food-grid">{popular.map(item => <FoodCard key={item.id} item={item} />)}</div>
          ) : (
            <div className="empty-state"><p>Menu items are being prepared.</p></div>
          )}
          <div className="center"><Link to="/menu" className="text-link">View full menu <ArrowRight size={17} /></Link></div>
        </div>
      </section>

      <section className="feature-strip">
        <div className="container feature-grid">
          <div><Coffee size={28} /><h3>Fresh Coffee</h3><p>Hot and chilled coffee for every mood.</p></div>
          <div><Sparkles size={28} /><h3>Fresh Food</h3><p>Prepared to order with quality ingredients.</p></div>
          <div><Heart size={28} /><h3>Good Vibes</h3><p>A comfortable spot for friends and family.</p></div>
          <div><MapPin size={28} /><h3>Easy to Find</h3><p>Located around Integral University, Lucknow.</p></div>
        </div>
      </section>

      <section className="story-preview section">
        <div className="container story-grid">
          <div className="story-image">
            <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80" alt="Cozy cafe interior" />
          </div>
          <div className="story-copy">
            <span className="eyebrow">THE BUDDY CAFE EXPERIENCE</span>
            <h2>Your everyday place to chill.</h2>
            <p>Whether you're grabbing a quick coffee, meeting friends or enjoying a casual meal, Buddy Cafe is designed around simple food and good company.</p>
            <Link to="/about" className="btn btn-dark">Discover Our Story</Link>
          </div>
        </div>
      </section>
    </>
  );
}