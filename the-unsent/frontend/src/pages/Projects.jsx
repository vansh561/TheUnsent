import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { Page, Spinner, Empty, ErrorBox } from '../components/ui';

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/projects').then((r) => setProjects(r.data)).catch((e) => setError(errMsg(e))); }, []);
  if (error) return <Page><ErrorBox message={error} /></Page>;
  if (!projects) return <Page><Spinner /></Page>;
  return (
    <Page>
      <h1 className="text-5xl">Projects</h1>
      <div className="grid gap-5 sm:grid-cols-2 mt-8">
        {projects.length === 0 && <div className="sm:col-span-2"><Empty title="No projects yet">Once a collaboration request is accepted, start a project from the <Link to="/collaborations" className="underline">Collaborations</Link> page.</Empty></div>}
        {projects.map((p) => (
          <Link key={p._id} to={`/projects/${p._id}`} className="card p-5 hover:shadow-md transition">
            <h3 className="text-2xl">{p.title}</h3><p className="text-sm text-brown mt-1">{p.description}</p>
            <div className="h-1.5 bg-cream rounded-full mt-4"><div className="h-1.5 bg-brown rounded-full" style={{ width: `${p.progress}%` }} /></div>
            <p className="text-xs text-taupe mt-1">{p.progress}% complete · {p.members.length} members</p>
          </Link>))}
      </div>
    </Page>
  );
}
