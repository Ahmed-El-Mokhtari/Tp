import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';
import * as auth from '../services/authService.js';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const token = params.get('token');
  const email = params.get('email');
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!token || !email) {
    return (
      <AuthLayout>
        <h2 className="auth-title">Lien invalide</h2>
        <p className="auth-sub">Ce lien de réinitialisation est incomplet. Faites une nouvelle demande.</p>
        <Link to="/forgot-password" className="btn btn-primary w-100">Demander un nouveau lien</Link>
      </AuthLayout>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      err.password = 'Au moins 8 caractères, avec une lettre et un chiffre.';
    if (form.confirm !== form.password) err.confirm = 'Les mots de passe ne correspondent pas.';
    setErrors(err); setAlert('');
    if (Object.keys(err).length) return;
    setBusy(true);
    try { await auth.resetPassword({ token, email, ...form }); setDone(true); }
    catch (ex) { const er = auth.apiError(ex); setErrors(er.fields); setAlert(er.message); setBusy(false); }
  };

  if (done) {
    return (
      <AuthLayout>
        <div className="text-center">
          <div className="sent-icon"><i className="bi bi-check2-circle" /></div>
          <h2 className="auth-title">Mot de passe modifié</h2>
          <p className="auth-sub">Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
          <button className="btn btn-primary w-100" onClick={() => nav('/login')}>Se connecter</button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h2 className="auth-title">Nouveau mot de passe</h2>
      <p className="auth-sub">Choisissez un nouveau mot de passe pour <strong>{email}</strong>.</p>
      {alert && <div className="alert alert-danger py-2" role="alert">{alert}</div>}
      <form onSubmit={submit} noValidate>
        <PasswordField id="password" label="Nouveau mot de passe" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
        <PasswordField id="confirm" label="Confirmer le mot de passe" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        <button className="btn btn-primary w-100 mt-2" disabled={busy}>
          {busy ? <span className="spinner-border spinner-border-sm" /> : 'Enregistrer'}
        </button>
      </form>
    </AuthLayout>
  );
}
