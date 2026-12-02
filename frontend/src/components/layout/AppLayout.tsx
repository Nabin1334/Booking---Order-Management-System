import { CalendarDays, ChevronDown, ClipboardList, Home, LogOut, Menu, Settings2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export function AppLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/"><span className="brand-mark"><Sparkles size={18} /></span>goodhands<span className="brand-period">.</span></Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end><Home size={16} /> Overview</NavLink>
          <NavLink to="/services"><Sparkles size={16} /> Services</NavLink>
          <NavLink to="/bookings"><CalendarDays size={16} /> My bookings</NavLink>
          {user?.role === "admin" && <><NavLink to="/admin/services"><Settings2 size={16} /> Manage services</NavLink><NavLink to="/admin/bookings"><ClipboardList size={16} /> All bookings</NavLink></>}
        </nav>
        <div className="account-wrap">
          <button className="account-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
            <span className="avatar">{user?.name.slice(0, 1).toUpperCase()}</span>
            <span className="account-name">{user?.name.split(" ")[0]}</span><ChevronDown size={15} />
          </button>
          {menuOpen && <div className="account-menu"><div className="account-email">{user?.email}</div><button onClick={signOut}><LogOut size={15} /> Sign out</button></div>}
        </div>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation"><Menu /></button>
      </header>
      {menuOpen && <nav className="mobile-nav">
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>Overview</NavLink>
        <NavLink to="/services" onClick={() => setMenuOpen(false)}>Services</NavLink>
        <NavLink to="/bookings" onClick={() => setMenuOpen(false)}>My bookings</NavLink>
        {user?.role === "admin" && <><NavLink to="/admin/services" onClick={() => setMenuOpen(false)}>Manage services</NavLink><NavLink to="/admin/bookings" onClick={() => setMenuOpen(false)}>All bookings</NavLink></>}
        <button onClick={signOut}><LogOut size={15} /> Sign out</button>
      </nav>}
      <main className="page-main"><Outlet /></main>
      <footer className="site-footer"><span>goodhands<span className="brand-period">.</span></span><span>Care for your home, made easy.</span></footer>
    </div>
  );
}
