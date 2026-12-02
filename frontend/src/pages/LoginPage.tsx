import { ArrowRight, Check, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from?.pathname ?? "/", { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't sign you in. Please try again.");
    } finally { setBusy(false); }
  }
  return <div className="auth-page">
    <section className="auth-story">
      <Link className="brand brand-light" to="/"><span className="brand-mark"><Sparkles size={18} /></span>goodhands<span className="brand-period">.</span></Link>
      <div className="story-content"><span className="story-kicker">A little more breathing room</span><h1>Your home,<br />in good hands.</h1><p>Book trusted help for the things that make your house feel like home.</p><div className="story-points"><span><Check size={16} /> People you can count on</span><span><Check size={16} /> Simple, upfront pricing</span><span><Check size={16} /> Care on your schedule</span></div></div>
      <div className="story-foot">Thoughtful help, whenever you need it.</div>
    </section>
    <section className="auth-panel"><div className="auth-form-wrap">
      <span className="auth-small">WELCOME BACK</span><h2>Good to see you.</h2><p className="auth-subtitle">Sign in to pick up where you left off.</p>
      {error && <div className="form-error" role="alert">{error}</div>}
      <form onSubmit={submit} className="form-stack">
        <label>Email address<input type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required placeholder="Your password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        <button className="button button-primary button-wide" disabled={busy}>{busy ? "Signing you in…" : <>Sign in <ArrowRight size={17} /></>}</button>
      </form>
      <p className="auth-switch">New to goodhands? <Link to="/register">Create an account</Link></p>
    </div><div className="auth-bottom"><span>Made for the place you call home.</span><span>© 2025 goodhands</span></div></section>
  </div>;
}
