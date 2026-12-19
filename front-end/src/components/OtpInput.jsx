import { useRef } from 'react';

export default function OtpInput({ value, onChange, hasError }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const update = (next) => onChange(next.join('').slice(0, 6));

  const handleChange = (i, e) => {
    const d = e.target.value.replace(/\D/g, '').slice(-1);
    const next = [...digits]; next[i] = d; update(next);
    if (d && i < 5) refs.current[i + 1].focus();
  };
  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1].focus();
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1].focus();
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1].focus();
  };
  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    e.preventDefault();
    onChange(text);
    refs.current[Math.min(text.length, 5)].focus();
  };

  return (
    <div className="otp-row" onPaste={handlePaste}>
      {digits.map((d, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={1}
          className={`form-control otp-box ${hasError ? 'is-invalid' : ''}`}
          aria-label={`Chiffre ${i + 1} sur 6`}
          onChange={(e) => handleChange(i, e)} onKeyDown={(e) => handleKey(i, e)} />
      ))}
    </div>
  );
}
