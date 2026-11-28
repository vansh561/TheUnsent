import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const close = () => setOpen(false);
  const link = 'text-sm text-brown hover:text-ink';

  const handleLogout = async () => { await logout(); close(); toast('You have been logged out'); navigate('/'); };

  const items = (
    <>
      <NavLink to="/" end className={link} onClick={close}>Home</NavLink>
      <NavLink to="/explore" className={link} onClick={close}>Explore Ideas</NavLink>
      <Link to="/#how" className={link} onClick={close}>How It Works</Link>
      <Link to="/#about" className={link} onClick={close}>About</Link>
      {user ? (
        <>
          <NavLink to="/dashboard" className={link} onClick={close}>Dashboard</NavLink>
          <Link to="/submit" className="btn-primary" onClick={close}>Submit Idea</Link>
          <button className="btn-ghost" onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <NavLink to="/login" className={link} onClick={close}>Login</NavLink>
          <Link to="/register" className="btn-primary" onClick={close}>Sign Up</Link>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-30 bg-ivory/90 backdrop-blur border-b border-cream">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="font-serif text-2xl tracking-[0.2em] text-ink">THE UNSENT</Link>
        <nav className="hidden md:flex items-center gap-6">{items}</nav>
        <button className="md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav className="md:hidden flex flex-col items-start gap-4 px-5 pb-5">{items}</nav>}
    </header>
  );
}
