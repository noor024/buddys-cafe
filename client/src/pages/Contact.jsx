import { useState } from "react";
import { Clock3, Instagram, Mail, MapPin, Phone } from "lucide-react";
import SectionTitle from "../components/SectionTitle";
import { apiRequest } from "../api/api";
import { contactDetails } from "../data/contact";

const CAFE_ADDRESS =
  "Govind Vatika, Integral University, 231, Lucknow, Uttar Pradesh 226026";
const MAP_QUERY = encodeURIComponent(CAFE_ADDRESS);

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      setLoading(true);
      await apiRequest("/contact", {
        method: "POST",
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone") || null,
          message: formData.get("message"),
        }),
      });
      form.reset();
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Unable to send your message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="page-banner"><div className="container"><span className="eyebrow light">GET IN TOUCH</span><h1>Contact Buddy Cafe</h1><p>Come by, call or send us a message.</p></div></section>
      <section className="section"><div className="container contact-grid">
        <div>
          <SectionTitle title="We'd love to hear from you" text="Call, email, or follow us on Instagram." />
          <div className="contact-list">
            <div><MapPin /><div><b>Address</b><p>{CAFE_ADDRESS}</p></div></div>
            <div><Phone /><div><b>Phone</b><p><a className="contact-link" href={`tel:${contactDetails.phone}`}>{contactDetails.phone}</a></p></div></div>
            <div><Mail /><div><b>Email</b><p><a className="contact-link" href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a></p></div></div>
            <div><Instagram /><div><b>Instagram</b><p><a className="contact-link" href={contactDetails.instagramUrl} target="_blank" rel="noopener noreferrer">{contactDetails.instagramHandle}</a></p></div></div>
            <div><Clock3 /><div><b>Opening hours</b><p>Hours to be verified</p></div></div>
          </div>
          <div className="contact-map">
            <iframe
              title="Buddy Cafe location on Google Maps"
              src={`https://www.google.com/maps?q=${MAP_QUERY}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <a
              className="btn btn-dark"
              href={`https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`}
              target="_blank"
              rel="noreferrer"
            >
              Get Directions
            </a>
          </div>
        </div>
        <form className="form-card" onSubmit={submit}>
          <div className="form-heading"><h2>Send us a message</h2><p>We’ll get back to you as soon as we can.</p></div>
          <label>Name<input required name="name" autoComplete="name" /></label>
          <label>Email<input required name="email" type="email" autoComplete="email" /></label>
          <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>
          <label>Message<textarea required name="message" rows="5" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          {submitted && <p className="form-success" role="status">Your message has been sent.</p>}
          <button className="btn btn-dark full-btn" disabled={loading}>{loading ? "Sending..." : "Send Message"}</button>
        </form>
      </div></section>
    </main>
  );
}