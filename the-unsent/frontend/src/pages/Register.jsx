import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../api';
import { Page, ErrorBox } from '../components/ui';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: '', skills: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    // Quick client-side checks (the server validates again)
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    setBusy(true);
    try {
      await register({ ...form, skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean) });
      toast('Account created. Welcome to THE UNSENT!');
      navigate('/dashboard');
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <Page className="max-w-md">
      <h1 className="text-5xl mb-6">Join THE UNSENT</h1>
      <form onSubmit={submit} className="card p-6 space-y-4">
        {error && <ErrorBox message={error} />}
        <div><label className="label">Full name</label><input className="input" required value={form.name} onChange={set('name')} /></div>
        <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={set('email')} /></div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input className="input pr-10" type={show ? 'text' : 'password'} required value={form.password} onChange={set('password')} />
            <button type="button" className="absolute right-3 top-3 text-taupe" aria-label="Toggle password" onClick={() => setShow(!show)}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
        </div>
        <div><label className="label">Confirm password</label><input className="input" type={show ? 'text' : 'password'} required value={form.confirmPassword} onChange={set('confirmPassword')} /></div>
        <div><label className="label">Professional role</label><input className="input" placeholder="e.g. UI/UX Designer" value={form.role} onChange={set('role')} /></div>
        <div><label className="label">Skills (comma separated)</label><input className="input" placeholder="React, Figma, Marketing" value={form.skills} onChange={set('skills')} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Sign Up'}</button>
        <p className="text-sm text-brown text-center">Already a member? <Link to="/login" className="underline">Login</Link></p>
      </form>
    </Page>
  );
}
