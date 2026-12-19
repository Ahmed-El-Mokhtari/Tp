import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import OtpInput from '../components/OtpInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as auth from '../services/authService.js';

const COOLDOWN = 60;

export default function VerifyEmail() {
  const { state } = useLocation();
  const nav = useNavigate();
  const { signIn } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(COOLDOWN);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  if (!state?.email) return <Navigate to="/register" replace />;
  const { email } = state;

  const submit = async (e) => {
    e.preventDefault();
    if (code.length < 6) { setError('Saisissez les 6 chiffres du code.'); return; }
    setBusy(true); setError('');
    try { signIn(await auth.verifyEmail({ email, code }), true); nav('/dashboard'); }
    catch (ex) { setError(auth.apiError(ex).message); setBusy(false); }
  };
  const resend = async () => {
    try {
      await auth.resendCode(email);
      setCode(''); setError(''); setLeft(COOLDOWN);
      setInfo('Un nouveau code vient d’être envoyé.');
    } catch (ex) {
      const er = auth.apiError(ex);
      if (er.retryAfter) setLeft(er.retryAfter);
      setInfo(''); setError(er.message);
    }
  };

  return (
    <AuthLayout variant="register">
      <h2 className="auth-title">Vérifiez votre e-mail</h2>
      <p className="auth-sub">Saisissez le code à 6 chiffres envoyé à <strong>{email}</strong>. Il expire dans 10 minutes.</p>
      <form onSubmit={submit} noValidate>
        <OtpInput value={code} onChange={(v) => { setCode(v); setError(''); }} hasError={!!error} />
        {error && <div className="text-danger small mt-2" role="alert">{error}</div>}
        {info && !error && <div className="text-success small mt-2">{info}</div>}
        <button className="btn btn-primary w-100 mt-4" disabled={busy}>
          {busy ? <span className="spinner-border spinner-border-sm" /> : 'Vérifier mon compte'}
        </button>
      </form>
      <div className="text-center mt-3 small">
        {left > 0
          ? <span className="text-muted">Renvoyer le code dans {left} s</span>
          : <button type="button" className="btn btn-link auth-link p-0" onClick={resend}>Renvoyer le code</button>}
      </div>
      <p className="auth-foot"><Link to="/register" className="auth-link"><i className="bi bi-arrow-left" /> Modifier mes informations</Link></p>
    </AuthLayout>
  );
}
