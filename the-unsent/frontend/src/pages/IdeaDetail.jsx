import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bookmark, Send } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Page, Spinner, ErrorBox, Modal } from '../components/ui';

const Section = ({ title, children }) => children ? (
  <section className="mt-8"><h2 className="text-2xl">{title}</h2><p className="text-brown mt-2 whitespace-pre-line">{children}</p></section>
) : null;

export default function IdeaDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [idea, setIdea] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // 'collab' | 'contact' | null
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/ideas/${id}`).then((r) => setIdea(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  const needLogin = () => { navigate('/login', { state: { from: `/ideas/${id}` } }); };

  const save = async () => {
    if (!user) return needLogin();
    try {
      const { data } = await api.post(`/ideas/${id}/save`);
      setIdea({ ...idea, isSaved: data.saved });
      toast(data.saved ? 'Idea saved' : 'Removed from saved');
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const openModal = (type) => user ? setModal(type) : needLogin();

  const send = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await api.post('/collaborations', { ideaId: id, message });
      toast('Message sent to the creator'); setModal(null); setMessage('');
    } catch (err) { toast(errMsg(err), 'error'); }
    finally { setBusy(false); }
  };

  if (error) return <Page><ErrorBox message={error} /><Link to="/explore" className="btn-ghost mt-4">Back to Explore</Link></Page>;
  if (!idea) return <Page><Spinner /></Page>;

  return (
    <Page className="max-w-3xl">
      <span className="chip">{idea.category}</span>
      <h1 className="text-5xl mt-3 leading-tight">{idea.title}</h1>
      <p className="text-brown text-lg mt-3">{idea.shortDescription}</p>
      <div className="flex flex-wrap gap-2 mt-4 text-xs">
        <span className="chip">Stage: {idea.developmentStage}</span>
        <span className="chip">Status: {idea.status}</span>
        <span className="chip">{idea.lookingForCollaborators ? 'Open to collaborators' : 'Team full'}</span>
        <span className="chip">Visibility: {idea.visibility}</span>
      </div>

      <div className="flex flex-wrap gap-3 mt-6">
        <button className="btn-ghost" onClick={save}><Bookmark size={16} className={idea.isSaved ? 'fill-brown' : ''} />{idea.isSaved ? 'Saved' : 'Save Idea'}</button>
        <Link to={`/ideas/${id}/insights`} className="btn-ghost">Idea DNA</Link>
        {idea.isOwner ? <Link to="/vault" className="btn-primary">Manage in Vault</Link> : (
          <>
            <button className="btn-primary" onClick={() => openModal('collab')}>Request Collaboration</button>
            <button className="btn-ghost" onClick={() => openModal('contact')}><Send size={16} />Contact Creator</button>
          </>
        )}
      </div>

      <Section title="The problem">{idea.problem}</Section>
      <Section title="Proposed solution">{idea.solution}</Section>
      <Section title="In detail">{idea.detailedDescription}</Section>
      <Section title="Target audience">{idea.targetAudience}</Section>
      <Section title="Collaboration preferences">{idea.collaborationPreferences}</Section>

      {idea.requiredSkills?.length > 0 && (
        <section className="mt-8"><h2 className="text-2xl">Skills needed</h2>
          <div className="flex flex-wrap gap-2 mt-3">{idea.requiredSkills.map((s) => <span key={s} className="chip">{s}</span>)}</div></section>
      )}

      <section className="card p-5 mt-10">
        <p className="text-xs text-taupe">Shared by</p>
        <p className="font-serif text-2xl">{idea.owner.name}</p>
        <p className="text-sm text-brown">{idea.owner.role}</p>
        {idea.owner.bio && <p className="text-sm text-brown mt-2">{idea.owner.bio}</p>}
      </section>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'contact' ? 'Contact the creator' : 'Request collaboration'}>
        <form onSubmit={send} className="space-y-4">
          <p className="text-sm text-brown">{modal === 'contact' ? 'Introduce yourself or ask a question. ' : 'Explain how you could help. '}The creator will see this in their requests and can accept or decline.</p>
          <textarea className="input h-32" required minLength={10} maxLength={1000} placeholder="Write a short, personal message…" value={message} onChange={(e) => setMessage(e.target.value)} />
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn-ghost" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send'}</button>
          </div>
        </form>
      </Modal>
    </Page>
  );
}
