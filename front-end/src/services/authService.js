import api from './api.js';

const FIELD_MAP = { last_name: 'lastName', first_name: 'firstName', password_confirmation: 'confirm' };

export const mapUser = (u) => ({
  id: u.id, firstName: u.first_name, lastName: u.last_name,
  email: u.email, phone: u.phone, city: u.city,
});

/** Transforme une erreur Axios en { message, fields, status, code, retryAfter }. */
export function apiError(err) {
  if (!err.response) {
    return { message: 'Impossible de joindre le serveur. Vérifiez que l’API Laravel est démarrée.', fields: {}, status: 0 };
  }
  const { status, data = {}, headers } = err.response;
  const fields = {};
  Object.entries(data.errors || {}).forEach(([k, v]) => { fields[FIELD_MAP[k] || k] = v[0]; });
  const retryAfter = data.retry_after ?? (Number(headers?.['retry-after']) || 0);
  let message = data.message || 'Une erreur est survenue.';
  if (status === 429 && !data.code && !data.retry_after) message = `Trop de tentatives. Réessayez dans ${retryAfter || 60} secondes.`;
  if (status === 422 && Object.keys(fields).length) message = Object.values(fields)[0];
  return { message, fields, status, code: data.code, retryAfter };
}

const session = ({ data }) => ({ user: mapUser(data.user), token: data.token });

export const register = (f) => api.post('/auth/register', {
  last_name: f.lastName, first_name: f.firstName, email: f.email, phone: f.phone,
  city: f.city, password: f.password, password_confirmation: f.confirm,
}).then((r) => r.data);

export const verifyEmail = ({ email, code }) => api.post('/auth/verify-email', { email, code }).then(session);
export const resendCode = (email) => api.post('/auth/resend-code', { email }).then((r) => r.data);
export const login = ({ email, password, remember }) => api.post('/auth/login', { email, password, remember }).then(session);
export const loginDemo = () => api.post('/auth/demo').then(session);
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data);
export const resetPassword = ({ token, email, password, confirm }) =>
  api.post('/auth/reset-password', { token, email, password, password_confirmation: confirm }).then((r) => r.data);
export const logout = () => api.post('/auth/logout').then((r) => r.data);
export const getCurrentUser = () => api.get('/auth/me').then((r) => mapUser(r.data.user));
