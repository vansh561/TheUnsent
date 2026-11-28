import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Page, Spinner, ErrorBox } from '../components/ui';

const List = ({ title, items }) => (
  <section className="card p-5"><h3 className="text-2xl">{title}</h3>
    <ul className="list-disc pl-5 mt-2 text-sm text-brown space-y-1">{items?.length ? items.map((x) => <li key={x}>{x}</li>) : <li className="list-none -ml-5 text-taupe">Nothing to show</li>}</ul></section>
);

// Idea DNA (rule-based report) + Skill Match (owner only)
export default function IdeaInsights() {
  const { id } = useParams();
  const [dna, setDna] = useState(null);
  const [idea, setIdea] = useState(null);
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/ideas/${id}`).then((r) => setIdea(r.data)).catch((e) => setError(errMsg(e)));
    api.get(`/ideas/${id}/dna`).then((r) => setDna(r.data)).catch((e) => setError(errMsg(e)));
    api.get(`/users/matches/${id}`).then((r) => setMatches(r.data)).catch(() => {}); // 403 for non-owners: just hidden
  }, [id]);

  if (error) return <Page><ErrorBox message={error} /></Page>;
  if (!dna || !idea) return <Page><Spinner /></Page>;
  const f = dna.feasibility;

  return (
    <Page className="max-w-4xl">
      <Link to={`/ideas/${id}`} className="text-sm text-brown underline">← {idea.title}</Link>
      <h1 className="text-5xl mt-2">Idea DNA</h1>
      <p className="text-xs text-taupe mt-2 max-w-2xl">{dna.disclaimer}</p>

      <div className="grid gap-5 md:grid-cols-2 mt-8">
        <section className="card p-5"><h3 className="text-2xl">Feasibility</h3>
          <p className="font-serif text-5xl mt-1">{f.readinessScore}<span className="text-lg text-taupe">/100 readiness</span></p>
          <p className="text-sm text-brown mt-1">{f.summary}</p>
          {f.missing.length > 0 && <ul className="list-disc pl-5 mt-2 text-sm text-brown">{f.missing.map((m) => <li key={m}>{m}</li>)}</ul>}</section>
        <section className="card p-5"><h3 className="text-2xl">Potential target market</h3><p className="text-sm text-brown mt-2">{dna.targetMarket}</p></section>
        <List title="Skills required" items={dna.skillsRequired} />
        <List title="Possible challenges" items={dna.challenges} />
        <List title="Development roadmap" items={dna.roadmap} />
        <section className="card p-5"><h3 className="text-2xl">Similar concepts to investigate</h3><p className="text-xs text-taupe mt-1">{dna.similarConcepts.note}</p>
          <ul className="list-disc pl-5 mt-2 text-sm text-brown">{dna.similarConcepts.searchTerms.map((t) => <li key={t}>{t}</li>)}</ul></section>
      </div>

      {matches && (
        <section className="mt-12"><h2 className="text-4xl">Skill Match</h2>
          <p className="text-xs text-taupe mt-1">Method: {matches.method}</p>
          {matches.matches.length === 0 ? <p className="text-sm text-brown mt-4">No members match yet. Check back as more people join.</p> : (
            <div className="grid gap-4 sm:grid-cols-2 mt-5">{matches.matches.map(({ user, score, matchedSkills, reasons }) => (
              <div key={user._id} className="card p-5">
                <div className="flex justify-between"><div><p className="font-serif text-2xl">{user.name}</p><p className="text-xs text-brown">{user.role}</p></div><p className="font-serif text-3xl">{score}</p></div>
                <p className="text-xs text-taupe mt-2">{reasons.join(' · ')}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">{matchedSkills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                {user.portfolio?.map((p) => <p key={p} className="text-xs mt-2 break-all">{p}</p>)}
              </div>))}</div>)}
        </section>
      )}
    </Page>
  );
}
