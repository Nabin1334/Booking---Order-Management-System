import { ArrowUpRight, Clock3, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { Service } from "../../types";

export function ServiceCard({ service, index = 0 }: { service: Service; index?: number }) {
  return (
    <article className={`service-card tone-${index % 3}`}>
      <div className="service-card-top"><span className="service-icon"><Sparkles size={19} /></span><span className="eyebrow">{service.category}</span></div>
      <h3>{service.name}</h3>
      <p>{service.description}</p>
      <div className="service-meta"><span><Clock3 size={15} /> {service.duration_minutes} min</span><strong>${(service.price_cents / 100).toFixed(2)}</strong></div>
      <Link className="service-link" to={`/services/${service.id}`}>Explore service <ArrowUpRight size={16} /></Link>
    </article>
  );
}
