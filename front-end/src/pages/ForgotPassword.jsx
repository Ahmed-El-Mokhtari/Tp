import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';
import * as auth from '../services/authService.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Saisissez une adresse e-mail valide.'); return; }
    setBusy(true);
    try { await auth.forgotPassword(email.trim()); setSent(true); }
    catch (ex) { setError(auth.apiError(ex).message); setBusy(false); }
  };

  return (
    <AuthLayout>
      {sent ? (
        <div className="text-center">
          <div className="sent-icon"><i className="bi bi-envelope-check" /></div>
          <h2 className="auth-title">Consultez votre boîte mail</h2>
          <p className="auth-sub">Si un compte existe pour <strong>{email}</strong>, vous recevrez un lien pour choisir un nouveau mot de passe.</p>
          <Link to="/login" className="btn btn-primary w-100">Retour à la connexion</Link>
        </div>
      ) : (
        <>
          <h2 className="auth-title">Mot de passe oublié</h2>
          <p className="auth-sub">Saisissez votre adresse e-mail, nous vous envoyons un lien de réinitialisation.</p>
          <form onSubmit={submit} noValidate>
            <TextField id="email" label="Adresse e-mail" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error} />
            <button className="btn btn-primary w-100" disabled={busy}>
              {busy ? <span className="spinner-border spinner-border-sm" /> : 'Envoyer le lien'}
            </button>
          </form>
          <p className="auth-foot"><Link to="/login" className="auth-link"><i className="bi bi-arrow-left" /> Retour à la connexion</Link></p>
        </>
      )}
    </AuthLayout>
  );
}
