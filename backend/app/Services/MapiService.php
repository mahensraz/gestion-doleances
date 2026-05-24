<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class MapiService
{
    // URL pour l'authentification de l'API
    private $authUrl = 'https://messaging.mapi.mg/api/authentication/login';

    private function getToken()
    {
        // Vérifie si un token valide existe en cache
        $cachedToken = Cache::get('mapi_token');

        if ($cachedToken && !$this->isTokenExpired($cachedToken)) {
            // Vérifiez si le token a bien un 'access_token'
            return is_array($cachedToken) && isset($cachedToken['access_token'])
                ? $cachedToken['access_token']
                : $this->getNewToken()['access_token'];
        }

        // Si pas de token valide en cache, récupérez un nouveau token
        return $this->getNewToken()['access_token'];
    }

    private function isTokenExpired($token)
    {
        // Ajoutez des vérifications supplémentaires
        if (!is_array($token)) {
            return true;
        }

        // Vérifiez si le token a une date d'expiration
        return !isset($token['expires_at']) || now()->greaterThan($token['expires_at']);
    }

    public function sendMessage($recipient, $message)
    {
        try {
            // Log le début de l'envoi de message
            Log::info('Tentative d\'envoi de SMS', [
                'recipient' => $recipient,
                'message' => $message
            ]);

            $token = $this->getToken();

            // Log le token pour vérification
            Log::info('Token récupéré', [
                'token' => $token ? 'Présent' : 'Null'
            ]);

            $response = Http::withHeaders([
                'Authorization' => "Bearer $token"  // Ajout du préfixe Bearer
            ])
                ->withOptions([
                    'verify' => false  // Désactive la vérification SSL (à utiliser avec précaution)
                ])
                ->post('https://messaging.mapi.mg/api/msg/send', [
                    'Recipient' => $recipient,
                    'Message' => $message,
                    'Channel' => 'sms'
                ]);

            // Vérifiez la réponse
            if ($response->failed()) {
                Log::error('Échec de l\'envoi du SMS', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                throw new \Exception('Échec de l\'envoi du SMS : ' . $response->body());
            }

            Log::info('SMS envoyé avec succès', [
                'recipient' => $recipient
            ]);

            return $response->json();
        } catch (\Exception $e) {
            Log::error('Erreur lors de l\'envoi du SMS', [
                'recipient' => $recipient,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            throw $e;
        }
    }

    private function getNewToken()
    {
        try {
            Log::info('Tentative de récupération de nouveau token');

            $response = Http::withOptions([
                'verify' => false  // Désactive la vérification SSL
            ])
                ->timeout(20)
                ->post($this->authUrl, [
                    'Username' => 'mahenina03',
                    'Password' => 'Mahenina_03'
                ]);

            // Vérifiez la réponse
            if ($response->failed()) {
                Log::error('Échec de récupération du token', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                throw new \Exception('Échec de récupération du token');
            }

            $token = $response->json();

            // Vérifiez que le token contient bien un access_token
            if (!isset($token['access_token'])) {
                Log::error('Token invalide', [
                    'token_content' => $token
                ]);
                throw new \Exception('Token invalide : access_token manquant');
            }

            // Stockez le token avec une durée de vie
            Cache::put('mapi_token', $token, now()->addMinutes(15));

            Log::info('Nouveau token récupéré avec succès');
            return $token;
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération du token', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            throw $e;
        }
    }


    // private function isTokenExpired($token)
    // {
    //     // Vérifie si le token a expiré en fonction de son expiration
    //     $expirationTime = Cache::get('mapi_token_expiration');

    //     return !$expirationTime || now()->greaterThan($expirationTime);
    // }
}
