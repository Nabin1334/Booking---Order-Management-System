import { Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { ErrorMessage, Loading, EmptyState } from "../../components/shared/Feedback";
import { ServiceCard } from "../../components/ui/ServiceCard";
import { useServices } from "../../hooks/useServices";

export function ServicesPage() {
  const { services, loading, error, refresh } = useServices();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...new Set(services.map((service) => service.category))], [services]);
  const filtered = services.filter((service) => (category === "All" || service.category === category) && `${service.name} ${service.description}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="content-wrap">
    <div className="page-intro"><span className="eyebrow"><Sparkles size={14} /> THE GOODHANDS COLLECTION</span><h1>Good care for<br />every corner.</h1><p>Find thoughtful help for the jobs you’d rather leave to someone else.</p></div>
    <div className="service-controls"><label className="search-field"><Search size={17} /><input placeholder="What can we help with?" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search services" /></label><div className="filter-list" aria-label="Filter by category">{categories.map((item) => <button key={item} className={`filter-chip ${category === item ? "selected" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
    {error && <ErrorMessage message={error} retry={() => void refresh()} />}
    {loading ? <Loading label="Gathering the good stuff…" /> : filtered.length ? <div className="service-grid">{filtered.map((service, index) => <ServiceCard key={service.id} service={service} index={index} />)}</div> : <EmptyState title="Nothing on that list just yet" message="Try a different search or category. We might have just the thing." />}
  </div>;
}
