import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Page, Spinner, Empty, ErrorBox } from '../components/ui';
import IdeaCard from '../components/IdeaCard';

const CATEGORIES = ['Technology', 'Education', 'Healthcare', 'Business', 'Sustainability', 'Entertainment', 'Lifestyle', 'Other'];
const STAGES = ['Concept', 'Research', 'Prototype', 'MVP', 'Launched'];

export default function Explore() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ search: '', category: '', stage: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState(new Set());
  const [error, setError] = useState('');

  // Reload whenever filters/page change. The timer waits 300ms after typing stops (debounce).
  useEffect(() => {
    setData(null); setError('');
    const t = setTimeout(() => {
      api.get('/ideas', { params: { ...filters, page } }).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page]);

  // Which ideas has this user bookmarked?
  useEffect(() => {
    if (user) api.get('/ideas/saved').then((r) => setSaved(new Set(r.data.map((i) => i._id)))).catch(() => {});
  }, [user]);

  const change = (k) => (e) => { setFilters({ ...filters, [k]: e.target.value }); setPage(1); };

  const toggleSave = useCallback(async (id) => {
    if (!user) return navigate('/login', { state: { from: '/explore' } });
    try {
      const { data: r } = await api.post(`/ideas/${id}/save`);
      setSaved((s) => { const n = new Set(s); r.saved ? n.add(id) : n.delete(id); return n; });
      toast(r.saved ? 'Idea saved' : 'Removed from saved');
    } catch (e) { toast(errMsg(e), 'error'); }
  }, [user, navigate, toast]);

  return (
    <Page>
      <h1 className="text-5xl">Explore ideas</h1>
      <p className="text-brown mt-2">Public ideas from the community. Find one worth finishing.</p>

      <div className="grid gap-3 mt-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="relative"><Search size={16} className="absolute left-3.5 top-3.5 text-taupe" />
          <input className="input pl-10" placeholder="Search title, description or skill" value={filters.search} onChange={change('search')} /></div>
        <select className="input" value={filters.category} onChange={change('category')}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select className="input" value={filters.stage} onChange={change('stage')}><option value="">All stages</option>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input" value={filters.sort} onChange={change('sort')}><option value="newest">Newest</option><option value="popular">Most popular</option></select>
      </div>

      <div className="mt-8">
        {error && <ErrorBox message={error} />}
        {!data && !error && <Spinner />}
        {data && data.ideas.length === 0 && <Empty title="No ideas found">Try different filters, or share the first idea in this space.</Empty>}
        {data && data.ideas.length > 0 && (
          <>
            <p className="text-xs text-taupe mb-4">{data.total} idea{data.total === 1 ? '' : 's'}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.ideas.map((i) => <IdeaCard key={i._id} idea={i} saved={saved.has(i._id)} onSave={toggleSave} />)}
            </div>
            {data.pages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-10 text-sm">
                <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span className="text-brown">Page {data.page} of {data.pages}</span>
                <button className="btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </Page>
  );
}
