export const csv = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
export const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
