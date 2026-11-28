import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Page, Spinner } from '../components/ui';
import { csv } from '../utils';

const CATEGORIES = ['Technology', 'Education', 'Healthcare', 'Business', 'Sustainability', 'Entertainment', 'Lifestyle', 'Other'];
const STAGES = ['Concept', 'Research', 'Prototype', 'MVP', 'Launched'];
const VIS = [['private', 'Private', 'Only you can see it.'], ['public', 'Public', 'Discoverable on the marketplace.'], ['restricted', 'Restricted', 'Only approved collaborators can see it.']];
const EMPTY = { title: '', shortDescription: '', detailedDescription: '', problem: '', solution: '', category: 'Technology', requiredSkills: '', targetAudience: '', developmentStage: 'Concept', collaborationPreferences: '', lookingForCollaborators: true, visibility: 'private' };

// Used for both creating (/submit) and editing (/ideas/:id/edit)
export default function SubmitIdea() {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/ideas/${id}`).then((r) => {
      if (!r.data.isOwner) { toast('You can only edit your own ideas', 'error'); return navigate('/vault'); }
      setForm({ ...EMPTY, ...r.data, requiredSkills: (r.data.requiredSkills || []).join(', ') });
      setLoading(false);
    }).catch((e) => { toast(errMsg(e), 'error'); navigate('/vault'); });
  }, [id]);

  const next = () => {
    if (step === 0 && (!form.title.trim() || !form.shortDescription.trim())) return toast('Please add a title and short description', 'error');
    setStep(step + 1);
  };

  const submit = async () => {
    setBusy(true);
    const payload = { ...form, requiredSkills: csv(form.requiredSkills) };
    try {
      const { data } = id ? await api.put(`/ideas/${id}`, payload) : await api.post('/ideas', payload);
      setDone(data);
      toast(id ? 'Idea updated' : 'Idea submitted');
    } catch (e) { toast(errMsg(e), 'error'); }
    finally { setBusy(false); }
  };

  if (loading) return <Page><Spinner /></Page>;

  if (done) return (
    <Page className="max-w-xl text-center">
      <h1 className="text-5xl">{id ? 'Idea updated' : 'Your idea is in the vault'}</h1>
      <p className="text-brown mt-3">"{done.title}" is saved as <b>{done.visibility}</b>. Ideas shared here are not legally protected.</p>
      <div className="flex flex-wrap gap-3 justify-center mt-8">
        <Link to={`/ideas/${done._id}/insights`} className="btn-primary">See its Idea DNA</Link>
        <Link to="/vault" className="btn-ghost">Go to Vault</Link>
        <Link to="/explore" className="btn-ghost">Explore ideas</Link>
      </div>
    </Page>
  );

  const field = (label, key, props = {}) => (
    <div><label className="label">{label}</label>
      {props.area ? <textarea className="input h-28" value={form[key]} onChange={set(key)} {...props.attrs} /> : <input className="input" value={form[key]} onChange={set(key)} {...props.attrs} />}</div>
  );

  return (
    <Page className="max-w-2xl">
      <h1 className="text-5xl">{id ? 'Edit idea' : 'Submit an idea'}</h1>
      <div className="flex gap-2 mt-5">{['The idea', 'The details', 'Settings'].map((s, n) => (
        <div key={s} className={`flex-1 text-xs pb-2 border-b-2 ${n <= step ? 'border-brown text-ink' : 'border-cream text-taupe'}`}>{n + 1}. {s}</div>))}</div>

      <div className="card p-6 mt-6 space-y-4">
        {step === 0 && <>
          {field('Idea title', 'title', { attrs: { maxLength: 120 } })}
          {field('Short description (max 280 characters)', 'shortDescription', { area: true, attrs: { maxLength: 280 } })}
          <div><label className="label">Category</label><select className="input" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        </>}
        {step === 1 && <>
          {field('Problem being solved', 'problem', { area: true })}
          {field('Proposed solution', 'solution', { area: true })}
          {field('Detailed explanation', 'detailedDescription', { area: true })}
          {field('Target audience', 'targetAudience')}
          {field('Required skills (comma separated)', 'requiredSkills', { attrs: { placeholder: 'React, Figma, Marketing' } })}
        </>}
        {step === 2 && <>
          <div><label className="label">Current development stage</label><select className="input" value={form.developmentStage} onChange={set('developmentStage')}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></div>
          {field('Collaboration preferences', 'collaborationPreferences', { area: true, attrs: { placeholder: 'e.g. remote, part-time, equity discussion' } })}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.lookingForCollaborators} onChange={set('lookingForCollaborators')} /> I am looking for collaborators</label>
          <div><label className="label">Visibility</label>
            <div className="space-y-2">{VIS.map(([v, t, d]) => (
              <label key={v} className={`flex gap-3 p-3 rounded-xl border cursor-pointer ${form.visibility === v ? 'border-brown bg-cream/50' : 'border-taupe/30'}`}>
                <input type="radio" name="vis" checked={form.visibility === v} onChange={() => setForm({ ...form, visibility: v })} />
                <span><b className="text-sm">{t}</b><br /><span className="text-xs text-brown">{d}</span></span></label>))}</div></div>
        </>}
        <div className="flex justify-between pt-2">
          <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          {step < 2 ? <button className="btn-primary" onClick={next}>Next</button>
            : <button className="btn-primary" disabled={busy} onClick={submit}>{busy ? 'Saving…' : id ? 'Save changes' : 'Submit idea'}</button>}
        </div>
      </div>
    </Page>
  );
}
