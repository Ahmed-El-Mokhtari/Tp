const PERKS = [
  ['bi-bag-check', 'Suivez chaque commande, de la validation à la livraison.'],
  ['bi-shield-lock', 'Un code de vérification protège votre compte.'],
  ['bi-geo-alt', 'Enregistrez votre ville pour des frais de livraison clairs.'],
];

export default function AuthLayout({ children, variant }) {
  const isLogin = variant === 'login';
  const isRegister = variant === 'register';
  const hasVisibleAside = isLogin || isRegister;

  return (
    <div className={`container-fluid auth-shell${isLogin ? ' auth-shell--login' : ''}${isRegister ? ' auth-shell--register' : ''}`}>
      <div className={`row g-0 min-vh-100${isLogin ? ' auth-layout--login' : ''}${isRegister ? ' auth-layout--register' : ''}`}>
        <aside className={`${hasVisibleAside ? 'col-12 col-lg-5 d-flex' : 'col-lg-5 d-none d-lg-flex'} auth-aside`}>
          <div className="arches" aria-hidden="true"><span /><span /><span /></div>
          <div className="aside-content">
            <div className="brand"><i className="bi bi-basket"></i> Luminary <span>CMS</span></div>
            <h1 className="aside-title">Vos achats, simplement.</h1>
            <p className="aside-text">Créez votre compte pour commander, suivre vos livraisons et retrouver vos favoris.</p>
            <ul className="perks list-unstyled">
              {PERKS.map(([icon, text]) => (
                <li key={text}><i className={`bi ${icon}`} /><span>{text}</span></li>
              ))}
            </ul>
          </div>
        </aside>
        <main className="col-12 col-lg-7 auth-main">
          <div className={`brand brand-mobile${hasVisibleAside ? ' d-none' : ' d-lg-none'}`}><i className="bi bi-basket3" /> Atelia</div>
          <div className="auth-card">{children}</div>
        </main>
      </div>
    </div>
  );
}
