import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import { Page } from '../components/ui';
import IdeaCard from '../components/IdeaCard';

const steps = [
  ['Share', 'Write down the idea you never got to finish. Keep it private, public, or restricted.'],
  ['Discover', 'Browse ideas from others and find the ones that match your skills.'],
  ['Build', 'Send a collaboration request, form a team, and plan the work together.'],
];
// Clearly sample content, not real users
const samples = [
  ['"I had a half-finished idea for two years. Writing it down was the first step."', 'Sample testimonial'],
  ['"Finding a designer who cared about the same problem changed everything."', 'Sample testimonial'],
];

export default function Landing() {
  const [featured, setFeatured] = useState([]);
  const [stats, setStats] = useState(null);
  const { hash } = useLocation();

  useEffect(() => {
    api.get('/ideas', { params: { sort: 'popular', limit: 3 } }).then((r) => setFeatured(r.data.ideas)).catch(() => {});
    api.get('/stats').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  // Smooth-scroll to #how / #about when arriving from the navbar
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }); }, [hash]);

  return (
    <Page className="space-y-24">
      <section className="text-center max-w-3xl mx-auto pt-10">
        <h1 className="text-5xl md:text-7xl leading-[1.05]">Every great thing starts somewhere.</h1>
        <p className="mt-6 text-brown text-lg">THE UNSENT is a quiet place for unfinished ideas. Share yours, discover someone else's, and find the people who can help turn a concept into a real project.</p>
        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          <Link to="/explore" className="btn-primary">Explore Ideas</Link>
          <Link to="/submit" className="btn-ghost">Submit Your Idea</Link>
        </div>
      </section>

      <section>
        <h2 className="text-4xl mb-6">Featured ideas</h2>
        {featured.length ? (
          <div className="grid gap-5 md:grid-cols-3">{featured.map((i) => <IdeaCard key={i._id} idea={i} />)}</div>
        ) : <p className="text-brown text-sm">No public ideas yet. Be the first to share one.</p>}
      </section>

      <section id="how" className="scroll-mt-24">
        <h2 className="text-4xl mb-6">How it works</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(([t, d], n) => (
            <div key={t} className="card p-6"><p className="font-serif text-4xl text-blush">0{n + 1}</p><h3 className="text-2xl mt-2">{t}</h3><p className="text-sm text-brown mt-2">{d}</p></div>
          ))}
        </div>
      </section>

      {stats && (
        <section className="card p-8 grid grid-cols-3 text-center bg-cream/60">
          {[['Public ideas', stats.ideas], ['Members', stats.members], ['Collaborations formed', stats.collaborations]].map(([l, v]) => (
            <div key={l}><p className="font-serif text-5xl">{v}</p><p className="text-sm text-brown">{l}</p></div>
          ))}
        </section>
      )}

      <section id="about" className="scroll-mt-24 max-w-2xl">
        <h2 className="text-4xl">About</h2>
        <p className="mt-3 text-brown">Most ideas never get built, not because they are bad, but because the person with the idea lacks the right collaborator. THE UNSENT connects developers, designers, marketers, students and entrepreneurs around ideas worth finishing.</p>
      </section>

      <section>
        <h2 className="text-4xl mb-1">Voices</h2>
        <p className="text-xs text-taupe mb-5">Sample content for demonstration, not real customers.</p>
        <div className="grid gap-5 md:grid-cols-2">
          {samples.map(([q, who]) => <blockquote key={q} className="card p-6"><p className="font-serif text-2xl">{q}</p><p className="text-xs text-taupe mt-3">{who}</p></blockquote>)}
        </div>
      </section>

      <section className="card p-10 text-center bg-blush/30">
        <h2 className="text-4xl">Got something unfinished?</h2>
        <p className="text-brown mt-2">Someone out there might be waiting for exactly that idea.</p>
        <Link to="/submit" className="btn-primary mt-6">Submit Your Idea</Link>
      </section>
    </Page>
  );
}
