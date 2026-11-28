import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Page, Spinner, Empty, Modal } from '../components/ui';
import { fmtDate } from '../utils';

export default function Vault() {
  const toast = useToast();
  const [ideas, setIdeas] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => { api.get('/ideas/my-ideas').then((r) => setIdeas(r.data)).catch((e) => { toast(errMsg(e), 'error'); setIdeas([]); }); }, []);

  const setVisibility = async (idea, visibility) => {
    try {
      const { data } = await api.put(`/ideas/${idea._id}`, { visibility });
      setIdeas(ideas.map((i) => (i._id === idea._id ? data : i)));
      toast(`Now ${visibility}`);
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const remove = async () => {
    try {
      await api.delete(`/ideas/${toDelete._id}`);
      setIdeas(ideas.filter((i) => i._id !== toDelete._id));
      toast('Idea deleted');
    } catch (e) { toast(errMsg(e), 'error'); }
    setToDelete(null);
  };

  if (!ideas) return <Page><Spinner /></Page>;
  return (
    <Page>
      <div className="flex justify-between items-end"><div><h1 className="text-5xl">Idea Vault</h1><p className="text-brown mt-2">Your private space for unfinished thoughts.</p></div>
        <Link to="/submit" className="btn-primary">New idea</Link></div>
      <div className="mt-8 space-y-4">
        {ideas.length === 0 && <Empty title="Your vault is empty">Add your first idea to get started.</Empty>}
        {ideas.map((i) => (
          <div key={i._id} className="card p-5 flex flex-wrap gap-4 justify-between items-center">
            <div className="min-w-0 flex-1">
              <Link to={`/ideas/${i._id}`} className="font-serif text-2xl hover:text-brown">{i.title}</Link>
              <p className="text-xs text-taupe mt-1">{i.category} · {i.developmentStage} · Created {fmtDate(i.createdAt)} · Last edited {fmtDate(i.updatedAt)}</p>
            </div>
            <select className="input !w-auto" value={i.visibility} onChange={(e) => setVisibility(i, e.target.value)} aria-label="Visibility">
              <option value="private">Private</option><option value="public">Public</option><option value="restricted">Restricted</option></select>
            <div className="flex gap-2 text-sm">
              <Link to={`/ideas/${i._id}/insights`} className="btn-ghost">Insights</Link>
              <Link to={`/ideas/${i._id}/edit`} className="btn-ghost">Edit</Link>
              <button className="btn-ghost" onClick={() => setToDelete(i)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete this idea?">
        <p className="text-sm text-brown">"{toDelete?.title}" will be permanently removed. This cannot be undone.</p>
        <div className="flex gap-3 justify-end mt-5"><button className="btn-ghost" onClick={() => setToDelete(null)}>Cancel</button><button className="btn-primary" onClick={remove}>Delete</button></div>
      </Modal>
    </Page>
  );
}
