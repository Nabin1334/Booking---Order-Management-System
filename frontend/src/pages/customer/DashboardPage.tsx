import { ArrowRight, CalendarCheck2, Clock3, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useBookings } from "../../hooks/useBookings";
import { useServices } from "../../hooks/useServices";
import { ErrorMessage, Loading } from "../../components/shared/Feedback";
import { StatusBadge } from "../../components/shared/StatusBadge";
import { ServiceCard } from "../../components/ui/ServiceCard";

export function DashboardPage() {
  const { user } = useAuth();
  const { bookings, loading: bookingsLoading, error: bookingsError, refresh } = useBookings();
  const { services, loading: servicesLoading, error: servicesError } = useServices();
  const nextBooking = bookings.find((booking) => booking.status === "pending" || booking.status === "confirmed");
  return <div className="content-wrap">
    <section className="welcome-banner"><div><span className="eyebrow eyebrow-light">YOUR HOME, WELL LOOKED AFTER</span><h1>A little help goes<br />a long way, {user?.name.split(" ")[0]}.</h1><p>Get back to the things you love. We’ll take care of the rest.</p><Link className="button button-cream" to="/services">Find a service <ArrowRight size={17} /></Link></div><div className="welcome-art" aria-hidden="true"><span className="art-sun" /><span className="art-house">⌂</span><span className="art-caption">HOME, HAPPY HOME</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">YOUR GOODHANDS</span><h2>At a glance</h2></div></div>
    {bookingsError && <ErrorMessage message={bookingsError} retry={() => void refresh()} />}
    <div className="overview-grid">
      <article className="overview-card"><span className="overview-icon icon-green"><CalendarCheck2 size={20} /></span><span className="overview-label">Total bookings</span><strong>{bookingsLoading ? "—" : bookings.length}</strong><span className="overview-note">Your home-care history</span></article>
      <article className="overview-card"><span className="overview-icon icon-peach"><Clock3 size={20} /></span><span className="overview-label">Next appointment</span><strong className="overview-date">{bookingsLoading ? "Loading" : nextBooking ? new Date(nextBooking.scheduled_for).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "Nothing booked"}</strong><span className="overview-note">{nextBooking ? nextBooking.service.name : "A good time to book something"}</span></article>
      <Link to="/services" className="overview-card overview-cta"><span className="overview-icon icon-purple"><Sparkles size={20} /></span><span className="overview-label">A little inspiration</span><strong className="overview-date">Book something good</strong><span className="overview-note">See how we can help <ArrowRight size={14} /></span></Link>
    </div>
    {nextBooking && <section className="next-booking"><div><span className="eyebrow">COMING UP</span><h3>{nextBooking.service.name}</h3><p>{new Date(nextBooking.scheduled_for).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })} · {nextBooking.address}</p></div><StatusBadge status={nextBooking.status} /></section>}
    <div className="section-heading section-heading-spaced"><div><span className="eyebrow">A FRESH START</span><h2>Something for your home</h2></div><Link className="subtle-link" to="/services">See all services <ArrowRight size={15} /></Link></div>
    {servicesError && <ErrorMessage message={servicesError} />}
    {servicesLoading ? <Loading label="Finding the right help…" /> : <div className="service-grid">{services.slice(0, 3).map((service, index) => <ServiceCard key={service.id} service={service} index={index} />)}</div>}
  </div>;
}
