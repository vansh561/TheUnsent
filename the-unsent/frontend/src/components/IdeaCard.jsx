import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';

// `onSave` is optional: when omitted (e.g. on the landing page) the bookmark is hidden.
export default function IdeaCard({ idea, saved, onSave }) {
  return (
    <article className="card p-6 flex flex-col hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <span className="chip">{idea.category}</span>
        {onSave && (
          <button aria-label={saved ? 'Remove bookmark' : 'Save idea'} onClick={() => onSave(idea._id)}>
            <Bookmark size={18} className={saved ? 'fill-brown text-brown' : 'text-taupe'} />
          </button>
        )}
      </div>
      <Link to={`/ideas/${idea._id}`}><h3 className="text-2xl mt-3 leading-tight hover:text-brown">{idea.title}</h3></Link>
      <p className="text-sm text-brown mt-2 flex-1">{idea.shortDescription}</p>
      <div className="flex flex-wrap gap-1.5 mt-4">
        {idea.requiredSkills?.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}
      </div>
      <div className="flex justify-between items-center text-xs text-taupe mt-4 pt-4 border-t border-cream">
        <span>by {idea.owner?.name || 'Unknown'}</span>
        <span>{idea.developmentStage} · {idea.lookingForCollaborators ? 'Open to collaborators' : 'Team full'}</span>
      </div>
    </article>
  );
}
