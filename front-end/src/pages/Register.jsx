import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';
import PasswordField from '../components/PasswordField.jsx';
import * as auth from '../services/authService.js';

const EMPTY = { lastName: '', firstName: '', email: '', phone: '', city: '', password: '', confirm: '' };

function validate(f) {
  const e = {};
  if (!f.lastName.trim()) e.lastName = 'Saisissez votre nom.';
  if (!f.firstName.trim()) e.firstName = 'Saisissez votre prénom.';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Saisissez une adresse e-mail valide.';
  if (!/^\+?[0-9 ]{8,15}$/.test(f.phone.trim())) e.phone = 'Numéro invalide (8 à 15 chiffres, ex. 0612345678).';
  if (!f.city.trim()) e.city = 'Saisissez votre ville.';
  if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password))
    e.password = 'Au moins 8 caractères, avec une lettre et un chiffre.';
  if (f.confirm !== f.password) e.confirm = 'Les mots de passe ne correspondent pas.';
  return e;
}

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const err = validate(form);
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true); setAlert('');
    try {
      const res = await auth.register(form);
      nav('/verify-email', { state: { email: res.email } });
    } catch (ex) {
      const er = auth.apiError(ex);
      setErrors(er.fields);
      setAlert(Object.keys(er.fields).length ? '' : er.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout variant="register">
      <h2 className="auth-title">Créer un compte</h2>
      <p className="auth-sub">Renseignez vos informations pour créer votre compte.</p>
      {alert && <div className="alert alert-danger py-2" role="alert">{alert}</div>}
      <form onSubmit={submit} noValidate>
        <div className="row">
          <div className="col-sm-6"><TextField id="lastName" label="Nom" autoComplete="family-name" value={form.lastName} onChange={set('lastName')} error={errors.lastName} /></div>
          <div className="col-sm-6"><TextField id="firstName" label="Prénom" autoComplete="given-name" value={form.firstName} onChange={set('firstName')} error={errors.firstName} /></div>
        </div>
        <TextField id="email" label="Adresse e-mail" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
        <div className="row">
          <div className="col-sm-7"><TextField id="phone" label="Téléphone" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} error={errors.phone} /></div>
          <div className="col-sm-5"><TextField id="city" label="Ville" autoComplete="address-level2" value={form.city} onChange={set('city')} error={errors.city} /></div>
        </div>
        <PasswordField id="password" label="Mot de passe" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
        <PasswordField id="confirm" label="Confirmer le mot de passe" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        <button className="btn btn-primary w-100 mt-2" disabled={busy}>
          {busy ? <span className="spinner-border spinner-border-sm" /> : 'Continuer'}
        </button>
      </form>
      <p className="auth-foot">Déjà inscrit ? <Link to="/login" className="auth-link">Se connecter</Link></p>
    </AuthLayout>
  );
}
