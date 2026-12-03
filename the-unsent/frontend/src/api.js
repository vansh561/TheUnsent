import axios from 'axios';

// In production (Vercel), calls go to the Render backend directly.
// In development, Vite proxies /api to localhost:5000.
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL, withCredentials: true });

// Turns any axios error into a friendly message
export const errMsg = (e) => e.response?.data?.message || 'Something went wrong. Please try again.';

export default api;
