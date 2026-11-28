import axios from 'axios';

// All calls go to /api (proxied to the backend). withCredentials sends the login cookie.
const api = axios.create({ baseURL: '/api', withCredentials: true });

// Turns any axios error into a friendly message
export const errMsg = (e) => e.response?.data?.message || 'Something went wrong. Please try again.';

export default api;
