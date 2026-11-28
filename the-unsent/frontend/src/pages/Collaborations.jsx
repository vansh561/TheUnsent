import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Page, Spinner, Empty } from '../components/ui';
import { fmtDate } from '../utils';

export default function Collaborations() {
  const toast = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState('received');
  const [data, setData] = useState({ received: null, sent: null });
  const [projects, setProjects] = useState([]);

  const load = () => {
    api.get('/collaborations/received').then((r) => setData((d) => ({ ...d, received: r.data }))).catch((e) => toast(errMsg(e), 'error'));
    api.get('/collaborations/sent').then((r) => setData((d) => ({ ...d, sent: r.data }))).catch(() => {});
    api.get('/projects').then((r) => setProjects(r.data)).catch(() => {});
  };
  useEffect(load, []);

  const respond = async (id, status) => {
    try { await api.put(`/collaborations/${id}/respond`, { status }); toast(`Request ${status}`); load(); }
    catch (e) { toast(errMsg(e), 'error'); }
  };

  // Open the project for this idea, or create it if it doesn't exist yet
  const openProject = async (ideaId) => {
    const existing = projects.find((p) => p.idea?._id === ideaId);
    if (existing) return navigate(`/projects/${existing._id}`);
    try { const { data: p } = await api.post('/projects', { ideaId }); toast('Project created'); navigate(`/projects/${p._id}`); }
    catch (e) { toast(errMsg(e), 'error'); }
  };

  const items = data[tab];
  return (
    <Page className="max-w-3xl">
      <h1 className="text-5xl">Collaborations</h1>
      <div className="flex gap-2 mt-6">{[['received', 'Incoming'], ['sent', 'Outgoing']].map(([k, l]) => (
        <button key={k} onClick={() => setTab(k)} className={tab === k ? 'btn-primary' : 'btn-ghost'}>{l}</button>))}</div>
      <div className="mt-6 space-y-4">
        {!items && <Spinner />}
        {items?.length === 0 && <Empty title={tab === 'received' ? 'No incoming requests' : 'No outgoing requests'}>{tab === 'sent' ? <Link to="/explore" className="underline">Find an idea to join</Link> : 'Requests will appear when someone wants to join your idea.'}</Empty>}
        {items?.map((c) => {
          const other = tab === 'received' ? c.requester : c.creator;
          return (
            <div key={c._id} className="card p-5">
              <div className="flex justify-between gap-3">
                <div><Link to={`/ideas/${c.idea?._id}`} className="font-serif text-2xl hover:text-brown">{c.idea?.title}</Link>
                  <p className="text-xs text-taupe">{tab === 'received' ? 'From' : 'To'} {other?.name} · {fmtDate(c.createdAt)}</p></div>
                <span className="chip h-fit capitalize">{c.status}</span>
              </div>
              <p className="text-sm text-brown mt-3">{c.message}</p>
              <div className="flex gap-2 mt-4">
                {tab === 'received' && c.status === 'pending' && <>
                  <button className="btn-primary" onClick={() => respond(c._id, 'accepted')}>Accept</button>
                  <button className="btn-ghost" onClick={() => respond(c._id, 'rejected')}>Decline</button></>}
                {c.status === 'accepted' && <button className="btn-primary" onClick={() => openProject(c.idea._id)}>{projects.some((p) => p.idea?._id === c.idea._id) ? 'Open project' : 'Create project'}</button>}
              </div>
            </div>
          );
        })}
      </div>
    </Page>
  );
}
