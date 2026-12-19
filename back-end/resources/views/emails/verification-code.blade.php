<!doctype html>
<html lang="fr">
<body style="margin:0;padding:24px;background:#f6f4ef;font-family:Arial,Helvetica,sans-serif;color:#1d2b2e;">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;">
    <p style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#1f5f6b;">Atelia</p>
    <p>Bonjour {{ $firstName }},</p>
    <p>Voici votre code pour vérifier votre adresse e-mail :</p>
    <p style="margin:24px 0;padding:16px;text-align:center;background:#e8ebec;border-radius:8px;font-size:32px;font-weight:bold;letter-spacing:8px;color:#1f5f6b;">{{ $code }}</p>
    <p>Ce code est valable {{ $minutes }} minutes et ne peut être utilisé qu’une seule fois.</p>
    <p style="color:#5b6b6e;font-size:13px;">Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.</p>
  </div>
</body>
</html>
