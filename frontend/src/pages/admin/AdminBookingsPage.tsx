import { ClipboardList } from "lucide-react";
import { useState } from "react";
import { ErrorMessage, Loading, EmptyState } from "../../components/shared/Feedback";
import { StatusBadge } from "../../components/shared/StatusBadge";
import { useBookings } from "../../hooks/useBookings";
import { api } from "../../lib/api";
import type { Booking } from "../../types";

const statusTransitions: Record<Booking["status"], Booking["status"][]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function AdminBookingsPage() {
  const { bookings, loading, error, refresh } = useBookings();
  const [actionError, setActionError] = useState("");
  const update = async (id: number, status: Booking["status"]) => {
    setActionError("");
    try { await api.updateBookingStatus(id, status); await refresh(); }
    catch (reason) { setActionError(reason instanceof Error ? reason.message : "Could not update booking."); }
  };
  return <div className="content-wrap">
    <div className="page-intro"><span className="eyebrow"><ClipboardList size={14} /> THE DAY-TO-DAY</span><h1>All the plans.</h1><p>Keep an eye on every appointment and make sure everything is in good hands.</p></div>
    {error && <ErrorMessage message={error} retry={() => void refresh()} />}
    {actionError && <ErrorMessage message={actionError} />}
    {loading ? <Loading label="Loading the booking list…" /> : bookings.length === 0 ? <EmptyState title="Nothing booked just yet" message="New customer bookings will show up here." /> : <div className="admin-booking-list">{bookings.map((booking) => <article className="admin-booking-row" key={booking.id}><div className="booking-date"><strong>{new Date(booking.scheduled_for).toLocaleDateString(undefined, { day: "2-digit" })}</strong><span>{new Date(booking.scheduled_for).toLocaleDateString(undefined, { month: "short" })}</span></div><div className="booking-info"><span className="eyebrow">BOOKING #{booking.id} · {booking.service.category}</span><h3>{booking.service.name}</h3><p>{booking.customer.name} · {booking.customer.email}</p><p>{new Date(booking.scheduled_for).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })} · {booking.address}</p>{booking.notes && <p className="booking-note">“{booking.notes}”</p>}</div><div className="admin-booking-side"><strong>${(booking.service.price_cents / 100).toFixed(2)}</strong><StatusBadge status={booking.status} />{statusTransitions[booking.status].length > 0 && <label className="status-select-label">Update status<select value={booking.status} onChange={(event) => void update(booking.id, event.target.value as Booking["status"])}><option value={booking.status}>{booking.status[0].toUpperCase() + booking.status.slice(1)}</option>{statusTransitions[booking.status].map((status) => <option value={status} key={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}</select></label>}</div></article>)}</div>}
  </div>;
}
