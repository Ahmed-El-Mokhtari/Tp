import { useState } from 'react';

export default function PasswordField({ id, label, error, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      <div className="input-group has-validation">
        <input id={id} type={show ? 'text' : 'password'} className={`form-control ${error ? 'is-invalid' : ''}`} {...props} />
        <button type="button" className="btn btn-toggle" onClick={() => setShow(!show)}
          aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
          <i className={`bi ${show ? 'bi-eye-slash' : 'bi-eye'}`} />
        </button>
        {error && <div className="invalid-feedback">{error}</div>}
      </div>
    </div>
  );
}
