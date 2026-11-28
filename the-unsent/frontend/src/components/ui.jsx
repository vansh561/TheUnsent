import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export const Spinner = () => <div className="flex justify-center py-16"><Loader2 className="animate-spin text-taupe" /></div>;

export const Empty = ({ title, children }) => (
  <div className="card text-center py-14 px-6">
    <h3 className="text-2xl">{title}</h3>
    <div className="text-sm text-brown mt-2">{children}</div>
  </div>
);

export const ErrorBox = ({ message }) => <div className="card border-blush bg-blush/20 p-4 text-sm">{message}</div>;

// Subtle fade-in used by every page
export const Page = ({ children, className = '' }) => (
  <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
    className={`max-w-6xl mx-auto px-5 py-10 ${className}`}>{children}</motion.main>
);

export const Modal = ({ open, onClose, title, children }) => open ? (
  <div className="fixed inset-0 z-40 bg-ink/40 flex items-center justify-center p-4" onClick={onClose}>
    <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
      <h3 className="text-2xl mb-4">{title}</h3>
      {children}
    </div>
  </div>
) : null;
