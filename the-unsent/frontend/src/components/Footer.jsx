import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-cream mt-20 py-10 text-sm text-brown">
      <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <p className="font-serif text-xl tracking-[0.2em] text-ink">THE UNSENT</p>
          <p className="mt-1">Your unfinished idea could be someone else's beginning.</p>
        </div>
        <div className="flex gap-6">
          <Link to="/explore">Explore</Link><Link to="/#how">How it works</Link><Link to="/register">Join</Link>
        </div>
      </div>
      <p className="max-w-6xl mx-auto px-5 mt-6 text-taupe">© {new Date().getFullYear()} THE UNSENT. A student MVP: ideas shared here are not legally protected.</p>
    </footer>
  );
}
