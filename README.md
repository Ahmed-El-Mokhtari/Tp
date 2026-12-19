# Atelia – React + Bootstrap 5 + Laravel + MySQL

```
atelia/
├── frontend/        projet React (Vite)
└── backend-files/   fichiers à copier dans un projet Laravel neuf (étape 2)
```

## Prérequis (Windows)
PHP 8.2+, Composer, Node.js 18+, MySQL (XAMPP : démarrer « MySQL » dans le panneau de contrôle).
Vérifier : `php -v`, `composer -V`, `node -v`.
Dans `php.ini` (XAMPP : C:\xampp\php\php.ini), les extensions `openssl`, `pdo_mysql`, `mbstring`, `fileinfo` doivent être activées (sans « ; » devant).

## 1. Base de données
Dans phpMyAdmin (http://localhost/phpmyadmin) → Nouvelle base : `atelia`, interclassement `utf8mb4_unicode_ci`.

## 2. Backend Laravel (dans le dossier atelia\)
```
composer create-project laravel/laravel backend
cd backend
php artisan install:api
```
`install:api` installe Sanctum. S'il propose de lancer les migrations, répondre **non**.

Copier les fichiers fournis par-dessus le projet (depuis atelia\) :
```
cd ..
xcopy /E /Y backend-files\* backend\
```
(Cela remplace `User.php`, `AppServiceProvider.php`, `routes\api.php`, `DatabaseSeeder.php` et la migration users, et ajoute le reste.)

## 3. Fichier backend\.env
Modifier ces lignes (elles existent déjà, sauf les 3 dernières) :
```
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=atelia
DB_USERNAME=root
DB_PASSWORD=

MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SCHEME=null
MAIL_USERNAME=votre.adresse@gmail.com
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=votre.adresse@gmail.com
MAIL_FROM_NAME="Atelia"

DEMO_EMAIL=demo@atelia.com
DEMO_PASSWORD=Demo1234
```
(Laravel 10 ou antérieur : remplacer `MAIL_SCHEME=null` par `MAIL_ENCRYPTION=tls`.)

### Mot de passe d'application Gmail
1. Compte Google → Sécurité → activer la **validation en deux étapes**.
2. Ouvrir https://myaccount.google.com/apppasswords, créer un mot de passe d'application (nom : Atelia).
3. Copier les 16 caractères **sans espaces** dans `MAIL_PASSWORD`. `MAIL_USERNAME` et `MAIL_FROM_ADDRESS` = votre adresse Gmail complète.
4. Ne jamais utiliser votre vrai mot de passe Gmail, ne jamais mettre ces valeurs dans React ou dans un README, et ne jamais committer `.env`.

Pour tester sans Gmail : `MAIL_MAILER=log`. Les e-mails (donc le code à 6 chiffres) s'écrivent alors dans `backend\storage\logs\laravel.log`.

## 4. Migrations, compte démo, lancement
```
cd backend
php artisan config:clear
php artisan migrate:fresh --seed
php artisan serve
```
L'API tourne sur http://localhost:8000. Vérification rapide : `http://localhost:8000/up` doit répondre.

## 5. Frontend (nouveau terminal)
```
cd frontend
npm install
npm run dev
```
Ouvrir http://localhost:5173. L'URL de l'API est dans `frontend\.env` (`VITE_API_URL=http://localhost:8000/api`).
Pour le compte démo, `DEMO_PASSWORD` est une valeur de développement : définissez-la localement et ne gardez pas le compte démo activé en production.

## 6. Scénarios de test
1. **Compte démo** : bouton « Compte démo » → Dashboard avec Sofia Demo (lu depuis MySQL).
2. **Inscription** : formulaire → e-mail reçu avec 6 chiffres → saisie → Dashboard. Table `users` remplie, ligne supprimée de `pending_registrations`.
3. **Code faux** : 5 essais maximum, puis l'inscription temporaire est supprimée.
4. **Code expiré** : attendre 10 min (ou mettre `expires_at` dans le passé dans phpMyAdmin) → message « code expiré » → Renvoyer.
5. **Renvoi** : bouton actif après 60 s ; 5 renvois maximum.
6. **Connexion / déconnexion** : le token est révoqué côté Laravel (table `personal_access_tokens`).
7. **Mot de passe oublié** : e-mail avec lien → page « Nouveau mot de passe » → connexion avec le nouveau mot de passe.
8. **Route privée** : ouvrir /dashboard sans être connecté → retour à /login.

## Erreurs fréquentes
- « Impossible de joindre le serveur » : `php artisan serve` n'est pas lancé ou `VITE_API_URL` est faux (redémarrer `npm run dev` après modification du .env).
- `could not find driver` : activer `pdo_mysql` dans php.ini.
- `SQLSTATE[HY000] [1049] Unknown database` : créer la base `atelia`.
- `Failed to authenticate on SMTP server` : mot de passe d'application faux ou espaces dans la valeur.
- Erreur de certificat SSL à l'envoi : activer `openssl` dans php.ini, puis relancer `php artisan serve`.
- Après toute modification de .env : `php artisan config:clear`.
