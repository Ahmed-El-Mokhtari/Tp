<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // E-mail de réinitialisation en français, avec un lien vers la page React.
        ResetPassword::toMailUsing(function ($notifiable, string $token) {
            $url = rtrim(config('atelia.frontend_url'), '/')
                . '/reset-password?token=' . $token
                . '&email=' . urlencode($notifiable->getEmailForPasswordReset());

            return (new MailMessage)
                ->subject('Réinitialisation de votre mot de passe de Luminary CMS')
                ->greeting('Bonjour ' . $notifiable->first_name . ',')
                ->line('Vous avez demandé à choisir un nouveau mot de passe.')
                ->action('Choisir un nouveau mot de passe', $url)
                ->line('Ce lien expire dans 60 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.')
                ->salutation('L’équipe Atelia');
        });
    }
}
