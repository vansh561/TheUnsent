import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Page, Spinner } from '../components/ui';
import { csv } from '../utils';

const LISTS = ['skills', 'interests', 'preferredRoles', 'portfolio'];

export default function Profile() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/users/profile').then((r) => {
      const f = { ...r.data };
      LISTS.forEach((k) => { f[k] = (f[k] || []).join(', '); });
      setForm(f);
    }).catch((e) => toast(errMsg(e), 'error'));
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const payload = { name: form.name, role: form.role, bio: form.bio, experience: form.experience };
    LISTS.forEach((k) => { payload[k] = csv(form[k]); });
    try { await api.put('/users/profile', payload); toast('Profile saved'); }
    catch (err) { toast(errMsg(err), 'error'); }
    finally { setBusy(false); }
  };

  if (!form) return <Page><Spinner /></Page>;
  const row = (label, key, area) => (
    <div><label className="label">{label}</label>
      {area ? <textarea className="input h-24" value={form[key] || ''} onChange={set(key)} /> : <input className="input" value={form[key] || ''} onChange={set(key)} />}</div>
  );
  return (
    <Page className="max-w-xl">
      <h1 className="text-5xl">Your profile</h1>
      <p className="text-brown mt-2 text-sm">Skill Match uses your skills, interests and role to suggest you as a collaborator.</p>
      <form onSubmit={save} className="card p-6 mt-6 space-y-4">
        {row('Full name', 'name')}{row('Professional role', 'role')}{row('Bio', 'bio', true)}{row('Experience', 'experience', true)}
        {row('Skills (comma separated)', 'skills')}{row('Professional interests', 'interests')}
        {row('Preferred collaboration roles', 'preferredRoles')}{row('Portfolio links', 'portfolio')}
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      </form>
    </Page>
  );
}
