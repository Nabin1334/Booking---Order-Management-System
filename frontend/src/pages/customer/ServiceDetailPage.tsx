import { ArrowLeft, ArrowRight, Clock3, ShieldCheck, Sparkles } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { ErrorMessage, Loading } from "../../components/shared/Feedback";
import { api } from "../../lib/api";
import type { Service } from "../../types";

export function ServiceDetailPage() {
  const { serviceId } = useParams();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!serviceId) return;
    api.service(Number(serviceId)).then(setService).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load this service.")).finally(() => setLoading(false));
  }, [serviceId]);
  if (loading) return <div className="content-wrap"><Loading label="Getting the details…" /></div>;
  if (error || !service) return <div className="content-wrap"><ErrorMessage message={error || "Service not found."} /><Link className="subtle-link" to="/services"><ArrowLeft size={15} /> Back to services</Link></div>;
  return <div className="content-wrap detail-page">
    <Link className="back-link" to="/services"><ArrowLeft size={16} /> All services</Link>
    <div className="detail-layout"><section className="detail-main"><span className="detail-icon"><Sparkles size={23} /></span><span className="eyebrow">{service.category} · GOODHANDS SERVICE</span><h1>{service.name}</h1><p className="detail-copy">{service.description}</p><div className="detail-points"><span><ShieldCheck size={18} /> A trusted, thoughtful professional</span><span><Clock3 size={18} /> About {service.duration_minutes} minutes</span><span><Sparkles size={18} /> Clear pricing, no surprises</span></div></section>
      <aside className="booking-aside"><span className="eyebrow">SIMPLE, UPFRONT PRICING</span><strong>${(service.price_cents / 100).toFixed(2)}</strong><span className="aside-duration"><Clock3 size={15} /> Around {service.duration_minutes} minutes</span><Link className="button button-primary button-wide" to={`/services/${service.id}/book`}>Book this service <ArrowRight size={17} /></Link><p>Choose a time that works for you. We’ll take it from there.</p></aside></div>
  </div>;
}
