import { CalendarDays } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { ErrorMessage, Loading, EmptyState } from "../../components/shared/Feedback";
import { StatusBadge } from "../../components/shared/StatusBadge";
import { useBookings } from "../../hooks/useBookings";
import { api } from "../../lib/api";

export function MyBookingsPage() {
  const { bookings, loading, error, refresh } = useBookings();
  const location = useLocation();
  const [actionError, setActionError] = useState("");
  const cancel = async (id: number) => {
    if (!window.confirm("Cancel this booking?")) return;
    setActionError("");
    try { await api.cancelBooking(id); await refresh(); }
    catch (reason) { setActionError(reason instanceof Error ? reason.message : "Could not cancel booking."); }
  };
  return <div className="content-wrap">
    <div className="page-intro"><span className="eyebrow"><CalendarDays size={14} /> YOUR PLANS</span><h1>Time well spent.</h1><p>All your home-care appointments, together in one place.</p></div>
    {location.state?.booked && <div className="success-banner"><span>✓</span><div><strong>Your booking request is in.</strong><p>We’ll get back to you with a confirmation shortly.</p></div></div>}
    {error && <ErrorMessage message={error} retry={() => void refresh()} />}
    {actionError && <ErrorMessage message={actionError} />}
    {loading ? <Loading label="Gathering your bookings…" /> : bookings.length === 0 ? <EmptyState title="Your calendar is looking fresh" message="When you book a service, you’ll find all the details here." /> : <div className="booking-list">{bookings.map((booking) => <article className="booking-row" key={booking.id}><div className="booking-date"><strong>{new Date(booking.scheduled_for).toLocaleDateString(undefined, { day: "2-digit" })}</strong><span>{new Date(booking.scheduled_for).toLocaleDateString(undefined, { month: "short" })}</span></div><div className="booking-info"><span className="eyebrow">{booking.service.category}</span><h3>{booking.service.name}</h3><p>{new Date(booking.scheduled_for).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })}</p><p>{booking.address}</p></div><div className="booking-row-side"><strong>${(booking.service.price_cents / 100).toFixed(2)}</strong><StatusBadge status={booking.status} />{["pending", "confirmed"].includes(booking.status) && <button className="text-button cancel-link" onClick={() => void cancel(booking.id)}>Cancel booking</button>}</div></article>)}</div>}
  </div>;
}
