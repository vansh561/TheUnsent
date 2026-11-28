import { createContext, useCallback, useContext, useState } from 'react';

const Ctx = createContext();
export const useToast = () => useContext(Ctx); // toast('Saved!') or toast('Oops', 'error')

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const id = Math.random();
    setItems((i) => [...i, { id, message, type }]);
    setTimeout(() => setItems((i) => i.filter((t) => t.id !== id)), 3500);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 space-y-2" role="status">
        {items.map((t) => (
          <div key={t.id} className={`card px-4 py-3 text-sm ${t.type === 'error' ? 'border-blush bg-blush/20' : ''}`}>{t.message}</div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
