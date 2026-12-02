import { ArrowRight, Check, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) { setError("Your passwords don't match. Please check and try again."); return; }
    if (password.length < 8) { setError("Choose a password with at least 8 characters."); return; }
    setBusy(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate("/", { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't create your account. Please try again.");
    } finally { setBusy(false); }
  }
  return <div className="auth-page">
    <section className="auth-story">
      <Link className="brand brand-light" to="/"><span className="brand-mark"><Sparkles size={18} /></span>goodhands<span className="brand-period">.</span></Link>
      <div className="story-content"><span className="story-kicker">Make room for what matters</span><h1>More time for<br />the good stuff.</h1><p>Let us take a few things off your list. Your home deserves good care.</p><div className="story-points"><span><Check size={16} /> Thoughtful local professionals</span><span><Check size={16} /> Convenient online booking</span><span><Check size={16} /> Support when you need it</span></div></div>
      <div className="story-foot">A happier home starts here.</div>
    </section>
    <section className="auth-panel"><div className="auth-form-wrap">
      <span className="auth-small">LET'S GET STARTED</span><h2>Create your account.</h2><p className="auth-subtitle">A better kind of to-do list starts here.</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <form onSubmit={submit} className="form-stack">
        <label>Your name<input autoComplete="name" required minLength={2} maxLength={120} placeholder="How should we call you?" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>Email address<input type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <div className="form-two"><label>Password<input type="password" autoComplete="new-password" required minLength={8} maxLength={128} placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} /></label><label>Confirm password<input type="password" autoComplete="new-password" required placeholder="Type it again" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label></div>
        <button className="button button-primary button-wide" disabled={busy}>{busy ? "Creating your account…" : <>Create account <ArrowRight size={17} /></>}</button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
    </div><div className="auth-bottom"><span>Made for the place you call home.</span><span>© 2025 goodhands</span></div></section>
  </div>;
}
