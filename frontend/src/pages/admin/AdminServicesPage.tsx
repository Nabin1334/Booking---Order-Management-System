import { Pencil, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { ErrorMessage, Loading, EmptyState } from "../../components/shared/Feedback";
import { api } from "../../lib/api";
import type { Service, ServiceInput } from "../../types";

const emptyForm: ServiceInput = { name: "", description: "", category: "", price_cents: 0, duration_minutes: 60, active: true };

export function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<ServiceInput>(emptyForm);
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    setLoading(true);
    try { setServices(await api.allServices()); setError(""); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load services."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);
  const startCreate = () => { setEditing(null); setForm(emptyForm); setCreating(true); };
  const startEdit = (service: Service) => { setCreating(false); setEditing(service); setForm({ name: service.name, description: service.description, category: service.category, price_cents: service.price_cents, duration_minutes: service.duration_minutes, active: service.active }); };
  const closeForm = () => { setCreating(false); setEditing(null); setError(""); };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (editing) await api.updateService(editing.id, form);
      else await api.createService(form);
      closeForm();
      await refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save this service."); }
    finally { setBusy(false); }
  };
  const remove = async (service: Service) => {
    if (!window.confirm(`Remove ${service.name} from the service list?`)) return;
    try { await api.deleteService(service.id); await refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not remove this service."); }
  };
  const isFormOpen = creating || Boolean(editing);
  return <div className="content-wrap">
    <div className="admin-heading"><div><span className="eyebrow">KEEP THINGS RUNNING SMOOTHLY</span><h1>Your services.</h1><p>Add, update, and organise what goodhands has to offer.</p></div><button className="button button-primary" onClick={startCreate}><Plus size={17} /> Add a service</button></div>
    {error && <ErrorMessage message={error} retry={isFormOpen ? undefined : () => void refresh()} />}
    {isFormOpen && <form className="admin-form" onSubmit={(event) => void save(event)}><div className="admin-form-heading"><div><span className="eyebrow">{editing ? "EDIT SERVICE" : "NEW SERVICE"}</span><h2>{editing ? "A little update" : "Add something good"}</h2></div><button type="button" className="text-button" onClick={closeForm}>Close</button></div>
      <div className="form-two"><label>Service name<input required minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Category<input required minLength={2} maxLength={80} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></label></div>
      <label>Description<textarea required minLength={10} maxLength={3000} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
      <div className="form-two"><label>Price (USD)<input type="number" min="0" step="0.01" required value={(form.price_cents / 100).toFixed(2)} onChange={(e) => setForm({ ...form, price_cents: Math.round(Number(e.target.value) * 100) })} /></label><label>Duration (minutes)<input type="number" min="15" max="1440" step="15" required value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })} /></label></div>
      <label className="checkbox-label"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Available for customers</label>
      <button className="button button-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add service"}</button>
    </form>}
    {loading ? <Loading /> : services.length === 0 ? <EmptyState title="A clean slate" message="Add your first service and customers can book it here." /> : <div className="admin-service-list">{services.map((service) => <article className={`admin-service-row ${!service.active ? "is-inactive" : ""}`} key={service.id}><div className="service-mini-icon">✳</div><div className="admin-service-copy"><span className="eyebrow">{service.category}{!service.active && " · HIDDEN"}</span><h3>{service.name}</h3><p>{service.description}</p></div><div className="admin-service-price"><strong>${(service.price_cents / 100).toFixed(2)}</strong><span>{service.duration_minutes} min</span></div><div className="admin-actions"><button className="icon-button" aria-label={`Edit ${service.name}`} onClick={() => startEdit(service)}><Pencil size={16} /></button><button className="icon-button danger-icon" aria-label={`Remove ${service.name}`} onClick={() => void remove(service)}><Trash2 size={16} /></button></div></article>)}</div>}
  </div>;
}
