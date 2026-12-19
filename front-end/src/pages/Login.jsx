import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as auth from '../services/authService.js';

export default function Login() {
  const nav = useNavigate();
  const { signIn } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState('');
  const [busy, setBusy] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Saisissez une adresse e-mail valide.';
    if (!form.password) err.password = 'Saisissez votre mot de passe.';
    setErrors(err); setAlert('');
    if (Object.keys(err).length) return;
    setBusy('login');
    try { signIn(await auth.login(form), form.remember); nav('/dashboard'); }
    catch (ex) { const e = auth.apiError(ex); setErrors(e.fields); setAlert(e.message); setBusy(''); }
  };

  const demo = async () => {
    setBusy('demo'); setAlert('');
    try { signIn(await auth.loginDemo(), false); nav('/dashboard'); }
    catch (ex) { setAlert(auth.apiError(ex).message); setBusy(''); }
  };

  return (
    <AuthLayout variant="login">
      <h2 className="auth-title">Bon retour</h2>
      <p className="auth-sub">Connectez-vous pour accéder à votre compte.</p>
      {alert && <div className="alert alert-danger py-2" role="alert">{alert}</div>}
      <form onSubmit={submit} noValidate>
        <TextField id="email" label="Adresse e-mail" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="vous@exemple.com" />
        <PasswordField id="password" label="Mot de passe" autoComplete="current-password" value={form.password} onChange={set('password')} error={errors.password} placeholder=".........." />
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="form-check">
            <input id="remember" type="checkbox" className="form-check-input" checked={form.remember} onChange={set('remember')} />
            <label htmlFor="remember" className="form-check-label">Se souvenir de moi</label>
          </div>
          <Link to="/forgot-password" className="auth-link">Mot de passe oublié ?</Link>
        </div>
        <button className="btn btn-primary w-100" disabled={!!busy}>
          {busy === 'login' ? <span className="spinner-border spinner-border-sm" /> : 'Se connecter'}
        </button>
      </form>
      <div className="divider"><span>ou</span></div>
      <button type="button" className="btn btn-outline-petrol w-100" onClick={demo} disabled={!!busy}>
        {busy === 'demo' ? <span className="spinner-border spinner-border-sm" /> : <><i className="bi bi-play-circle me-2" />Compte démo</>}
      </button>
      <p className="auth-foot">Pas encore de compte ? <Link to="/register" className="auth-link">Créer un compte</Link></p>
    </AuthLayout>
  );
}
