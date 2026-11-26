import { useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, Users } from "lucide-react";
import { apiRequest } from "../api/api";

export default function Booking() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const date = formData.get("date");
    const time = formData.get("time");
    const occasion = formData.get("occasion");
    const specialRequest = formData.get("message");

    try {
      setLoading(true);
      await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          bookingDate: new Date(`${date}T${time}`).toISOString(),
          guests: Number(formData.get("guests")),
          message: [occasion, specialRequest].filter(Boolean).join(" — ") || null,
        }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Unable to request a booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="page-banner"><div className="container"><span className="eyebrow light">RESERVE YOUR SPOT</span><h1>Book a Table</h1><p>Plan your next café hangout.</p></div></section>
      <section className="section"><div className="container narrow">
        {submitted ? (
          <div className="success-card"><CheckCircle2 size={56} /><h2>Table request received!</h2><p>We have saved your reservation request.</p><button className="btn btn-dark" onClick={() => setSubmitted(false)}>Make Another Booking</button></div>
        ) : (
          <form className="form-card" onSubmit={submit}>
            <div className="form-heading"><h2>Reserve a table</h2><p>Fill in your details and we'll handle the rest.</p></div>
            <div className="form-grid">
              <label>Name<input required name="name" placeholder="Your name" autoComplete="name" /></label>
              <label>Email<input required name="email" type="email" placeholder="you@example.com" autoComplete="email" /></label>
              <label>Phone<input required name="phone" type="tel" placeholder="10-digit phone number" autoComplete="tel" /></label>
              <label><CalendarDays size={16} /> Date<input required name="date" type="date" min={new Date().toISOString().slice(0, 10)} /></label>
              <label><Clock3 size={16} /> Time<input required name="time" type="time" /></label>
              <label><Users size={16} /> Guests<select name="guests" defaultValue="2"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5+</option></select></label>
              <label>Occasion<select name="occasion" defaultValue="Casual"><option>Casual</option><option>Birthday</option><option>Friends meetup</option><option>Family</option></select></label>
              <label className="full">Special request<textarea name="message" rows="4" placeholder="Anything we should know?" /></label>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn btn-dark full-btn" disabled={loading}>{loading ? "Submitting..." : "Request Reservation"}</button>
          </form>
        )}
      </div></section>
    </main>
  );
}