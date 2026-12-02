import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorMessage, Loading } from "../../components/shared/Feedback";
import { api } from "../../lib/api";
import type { Service } from "../../types";

export function BookingCreatePage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const earliestBooking = new Date(Date.now() + 60_000);
  earliestBooking.setMinutes(earliestBooking.getMinutes() - earliestBooking.getTimezoneOffset());
  useEffect(() => {
    if (!serviceId) return;
    api.service(Number(serviceId)).then(setService).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load this service.")).finally(() => setLoading(false));
  }, [serviceId]);
  if (loading) return <div className="content-wrap"><Loading /></div>;
  if (!service) return <div className="content-wrap"><ErrorMessage message={error || "Service not found."} /><Link to="/services">Back to services</Link></div>;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.createBooking({ service_id: service.id, scheduled_for: new Date(date).toISOString(), address: address.trim(), notes: notes.trim() || undefined });
      navigate("/bookings", { replace: true, state: { booked: true } });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your booking couldn't be created.");
    } finally { setBusy(false); }
  }
  return <div className="content-wrap booking-page">
    <Link className="back-link" to={`/services/${service.id}`}><ArrowLeft size={16} /> Back to service</Link>
    <div className="booking-layout"><section><div className="page-intro booking-intro"><span className="eyebrow"><CalendarDays size={14} /> MAKE IT YOURS</span><h1>Pick a time.<br />We’ll take it from here.</h1><p>Tell us what works and we’ll get everything lined up.</p></div>
      {error && <ErrorMessage message={error} />}
      <form className="form-stack booking-form" onSubmit={submit}>
        <label>When should we come?<input type="datetime-local" required min={earliestBooking.toISOString().slice(0, 16)} value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <label>Where can we find you?<input required minLength={5} maxLength={300} placeholder="Street address, city, and postcode" value={address} onChange={(event) => setAddress(event.target.value)} /></label>
        <label>A little more detail <span className="optional">(optional)</span><textarea rows={4} maxLength={2000} placeholder="Anything helpful for your professional to know?" value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
        <button className="button button-primary" disabled={busy}>{busy ? "Confirming your booking…" : <>Request this booking <ArrowRight size={17} /></>}</button>
      </form>
    </section>
    <aside className="booking-summary"><span className="eyebrow">YOUR SERVICE</span><h3>{service.name}</h3><p>{service.description}</p><div className="summary-rule" /><div className="summary-line"><span>Estimated time</span><strong>{service.duration_minutes} min</strong></div><div className="summary-line"><span>Service price</span><strong>${(service.price_cents / 100).toFixed(2)}</strong></div><div className="summary-rule" /><div className="summary-line summary-total"><span>Total</span><strong>${(service.price_cents / 100).toFixed(2)}</strong></div><span className="summary-note">No hidden fees. Final details confirmed after booking.</span></aside>
    </div>
  </div>;
}
