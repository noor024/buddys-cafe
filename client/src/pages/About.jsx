import SectionTitle from "../components/SectionTitle";
import { Heart, Leaf, Users } from "lucide-react";

export default function About() {
  return (
    <main>
      <section className="page-banner"><div className="container"><span className="eyebrow light">ABOUT US</span><h1>More than a café.</h1><p>A place for food, friends and everyday moments.</p></div></section>

      <section className="section">
        <div className="container story-grid">
          <div className="story-image"><img src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80" alt="Cafe seating" /></div>
          <div className="story-copy">
            <span className="eyebrow">OUR STORY</span>
            <h2>Made for buddies, built around good food.</h2>
            <p>Buddy Cafe is a relaxed neighborhood café where students, friends and families can enjoy affordable food and drinks in a welcoming space.</p>
            <p>This website is designed as a complete digital experience: browse the menu, order online, reserve a table and discover café updates.</p>
          </div>
        </div>
      </section>

      <section className="section soft-bg">
        <div className="container">
          <SectionTitle eyebrow="WHAT MATTERS" title="Simple things, done with care" />
          <div className="values-grid">
            <div className="value-card"><Leaf /><h3>Freshness</h3><p>Food should taste best when it is prepared fresh.</p></div>
            <div className="value-card"><Heart /><h3>Care</h3><p>Friendly service and thoughtful presentation.</p></div>
            <div className="value-card"><Users /><h3>Community</h3><p>A comfortable space for people to connect.</p></div>
          </div>
        </div>
      </section>
    </main>
  );
}