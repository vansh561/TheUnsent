import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Page, Spinner, Empty } from '../components/ui';

const Box = ({ title, link, linkText, children }) => (
  <section className="card p-5"><div className="flex justify-between items-baseline mb-3"><h2 className="text-2xl">{title}</h2>{link && <Link to={link} className="text-xs text-brown underline">{linkText}</Link>}</div>{children}</section>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);

  const load = () => {
    const get = (url, fb) => api.get(url).then((r) => r.data).catch(() => fb);
    Promise.all([get('/users/profile', {}), get('/ideas/my-ideas', []), get('/ideas/saved', []), get('/collaborations/received', []),
      get('/collaborations/sent', []), get('/projects', []), get('/notifications', { notifications: [], unread: 0 })])
      .then(([profile, mine, saved, received, sent, projects, notes]) => setD({ profile, mine, saved, received, sent, projects, notes }));
  };
  useEffect(load, []);

  const markRead = async (id) => { await api.put(`/notifications/${id}/read`).catch(() => {}); load(); };

  if (!d) return <Page><Spinner /></Page>;
  const pending = d.received.filter((c) => c.status === 'pending');
  const List = ({ items, render, empty }) => items.length ? <ul className="space-y-2 text-sm">{items.slice(0, 4).map(render)}</ul> : <p className="text-sm text-taupe">{empty}</p>;

  return (
    <Page>
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div><p className="text-sm text-taupe">Dashboard</p><h1 className="text-5xl">Welcome, {user.name.split(' ')[0]}</h1></div>
        <Link to="/submit" className="btn-primary"><Plus size={16} />Submit an idea</Link>
      </div>

      <div className="grid gap-5 mt-8 md:grid-cols-3">
        <Box title="Profile" link="/profile" linkText="Edit">
          <p className="font-medium">{d.profile.name}</p><p className="text-sm text-brown">{d.profile.role || 'Add your professional role'}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">{d.profile.skills?.length ? d.profile.skills.map((s) => <span key={s} className="chip">{s}</span>) : <span className="text-sm text-taupe">No skills yet</span>}</div>
        </Box>
        <Box title="Collaboration requests" link="/collaborations" linkText="View all">
          <p className="text-sm text-brown"><b className="font-serif text-3xl text-ink">{pending.length}</b> waiting for your answer</p>
          <p className="text-sm text-taupe mt-1">{d.sent.length} sent · {d.received.length} received</p>
        </Box>
        <Box title="Active projects" link="/projects" linkText="View all">
          <List items={d.projects} empty="No projects yet. Accept a collaboration to start one." render={(p) => (
            <li key={p._id}><Link to={`/projects/${p._id}`} className="hover:underline">{p.title}</Link> <span className="text-taupe">· {p.progress}%</span></li>)} />
        </Box>
        <Box title="My ideas" link="/vault" linkText="Open vault">
          <List items={d.mine} empty="You haven't submitted any ideas." render={(i) => (
            <li key={i._id}><Link to={`/ideas/${i._id}`} className="hover:underline">{i.title}</Link> <span className="chip ml-1">{i.visibility}</span></li>)} />
        </Box>
        <Box title="Saved ideas" link="/explore" linkText="Explore">
          <List items={d.saved} empty="Bookmark ideas on the marketplace to find them here." render={(i) => (
            <li key={i._id}><Link to={`/ideas/${i._id}`} className="hover:underline">{i.title}</Link></li>)} />
        </Box>
        <Box title={`Notifications${d.notes.unread ? ` (${d.notes.unread})` : ''}`}>
          <List items={d.notes.notifications} empty="Nothing new." render={(n) => (
            <li key={n._id} className={`flex justify-between gap-2 ${n.read ? 'text-taupe' : ''}`}><span>{n.message}</span>
              {!n.read && <button className="text-xs underline shrink-0" onClick={() => markRead(n._id)}>Mark read</button>}</li>)} />
        </Box>
      </div>
      {d.mine.length === 0 && <div className="mt-8"><Empty title="Start with one unfinished thought">Your first idea takes about two minutes to write down.</Empty></div>}
    </Page>
  );
}
