<?php

namespace App\Http\Controllers;

use App\Services\MapiService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class MAPIController extends Controller
{
    protected $mapiService;

    // Injecter le service MapiService via le constructeur
    public function __construct(MapiService $mapiService)
    {
        $this->mapiService = $mapiService;
    }

    public function sendNotification(Request $request)
    {
        // Données du message à envoyer (par exemple, numéro et texte)
        $messageData = [
            'Recipient' => $request->input('to'),       // Destinataire
            'Message' => $request->input('message'),  // Contenu du message
            // Autres paramètres nécessaires pour l'API MAPI
        ];

        try {
            // Appeler la méthode du service pour envoyer le message
            $response = $this->mapiService->sendMessage($messageData);

            // Retourne la réponse JSON en cas de succès
            return response()->json($response);
        } catch (\Exception $e) {
            // En cas d'erreur, retourne un message d'erreur
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}