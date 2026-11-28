import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Page, Spinner, ErrorBox } from '../components/ui';
import { fmtDate } from '../utils';

const COLS = [['todo', 'To Do'], ['in-progress', 'In Progress'], ['completed', 'Completed']];

export default function Project() {
  const { id } = useParams();
  const toast = useToast();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [ms, setMs] = useState({ title: '', dueDate: '' });

  useEffect(() => { api.get(`/projects/${id}`).then((r) => setP(r.data)).catch((e) => setError(errMsg(e))); }, [id]);

  // Send a change to the server; keep the populated member list the update response doesn't include
  const save = async (patch) => {
    try {
      const { data } = await api.put(`/projects/${id}`, patch);
      setP((old) => ({ ...old, ...data, members: old.members, idea: old.idea }));
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const addTask = (e) => { e.preventDefault(); if (!taskTitle.trim()) return; save({ tasks: [...p.tasks, { title: taskTitle.trim() }] }); setTaskTitle(''); };
  const move = (t, dir) => { const i = COLS.findIndex(([k]) => k === t.status) + dir; if (i >= 0 && i < 3) save({ tasks: p.tasks.map((x) => (x._id === t._id ? { ...x, status: COLS[i][0] } : x)) }); };
  const delTask = (t) => { if (window.confirm(`Delete task "${t.title}"?`)) save({ tasks: p.tasks.filter((x) => x._id !== t._id) }); };
  const addMs = (e) => { e.preventDefault(); if (!ms.title.trim()) return; save({ milestones: [...p.milestones, { title: ms.title.trim(), dueDate: ms.dueDate || undefined }] }); setMs({ title: '', dueDate: '' }); };
  const toggleMs = (m) => save({ milestones: p.milestones.map((x) => (x._id === m._id ? { ...x, done: !x.done } : x)) });
  const delMs = (m) => { if (window.confirm(`Delete milestone "${m.title}"?`)) save({ milestones: p.milestones.filter((x) => x._id !== m._id) }); };

  if (error) return <Page><ErrorBox message={error} /></Page>;
  if (!p) return <Page><Spinner /></Page>;

  return (
    <Page>
      <Link to="/projects" className="text-sm text-brown underline">← Projects</Link>
      <h1 className="text-5xl mt-2">{p.title}</h1>
      <p className="text-brown mt-2 max-w-2xl">{p.description}</p>
      <div className="flex flex-wrap gap-2 mt-3">{p.members.map((m) => <span key={m._id} className="chip">{m.name}{m.role ? ` · ${m.role}` : ''}</span>)}</div>
      <div className="mt-5 max-w-md"><div className="h-2 bg-cream rounded-full"><div className="h-2 bg-brown rounded-full transition-all" style={{ width: `${p.progress}%` }} /></div><p className="text-xs text-taupe mt-1">{p.progress}% of tasks completed</p></div>

      <form onSubmit={addTask} className="flex gap-2 mt-8 max-w-md"><input className="input" placeholder="New task…" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} /><button className="btn-primary">Add</button></form>
      <div className="grid gap-5 md:grid-cols-3 mt-5">
        {COLS.map(([key, label]) => (
          <div key={key} className="bg-cream/60 rounded-2xl p-4 min-h-40">
            <h3 className="text-xl mb-3">{label} <span className="text-xs text-taupe font-sans">{p.tasks.filter((t) => t.status === key).length}</span></h3>
            <div className="space-y-2">{p.tasks.filter((t) => t.status === key).map((t) => (
              <div key={t._id} className="card p-3 text-sm flex items-center justify-between gap-2">
                <span>{t.title}</span>
                <span className="flex shrink-0">
                  <button aria-label="Move back" disabled={key === 'todo'} onClick={() => move(t, -1)} className="disabled:opacity-20"><ChevronLeft size={16} /></button>
                  <button aria-label="Move forward" disabled={key === 'completed'} onClick={() => move(t, 1)} className="disabled:opacity-20"><ChevronRight size={16} /></button>
                  <button aria-label="Delete task" onClick={() => delTask(t)}><Trash2 size={14} className="text-taupe" /></button>
                </span>
              </div>))}</div>
          </div>))}
      </div>

      <section className="mt-12 max-w-xl"><h2 className="text-3xl">Milestones</h2>
        <ul className="mt-3 space-y-2">{p.milestones.length === 0 && <li className="text-sm text-taupe">No milestones yet.</li>}
          {p.milestones.map((m) => (
            <li key={m._id} className="card p-3 flex items-center gap-3 text-sm">
              <input type="checkbox" checked={m.done} onChange={() => toggleMs(m)} aria-label="Done" />
              <span className={`flex-1 ${m.done ? 'line-through text-taupe' : ''}`}>{m.title}</span>
              {m.dueDate && <span className="text-xs text-taupe">{fmtDate(m.dueDate)}</span>}
              <button aria-label="Delete milestone" onClick={() => delMs(m)}><Trash2 size={14} className="text-taupe" /></button>
            </li>))}</ul>
        <form onSubmit={addMs} className="flex gap-2 mt-3"><input className="input" placeholder="New milestone…" value={ms.title} onChange={(e) => setMs({ ...ms, title: e.target.value })} />
          <input className="input !w-auto" type="date" value={ms.dueDate} onChange={(e) => setMs({ ...ms, dueDate: e.target.value })} /><button className="btn-primary">Add</button></form>
      </section>
    </Page>
  );
}
