<?php

namespace App\Http\Controllers;

use App\Models\notification;
use App\Services\MapiService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller as RoutingController;
use Illuminate\Support\Facades\Log;

class NotificationController extends RoutingController
{
    private $mapiService;

    public function __construct(MapiService $mapiService)
    {
        $this->mapiService = $mapiService;
    }

    // public function sendSms(Request $request)
    // {
    //     $request->validate([
    //         'recipient' => 'required|string',
    //         'message' => 'required|string|max:160',
    //     ]);

    //     try {
    //         $result = $this->mapiService->sendSms($request->recipient, $request->message);
    //         return response()->json(['success' => true, 'message' => $result], 200);
    //     } catch (\Exception $e) {
    //         Log::error('Erreur de contrôleur lors de l\'envoi de SMS : ' . $e->getMessage());
    //         return response()->json([
    //             'success' => false,
    //             'error' => $e->getMessage()
    //         ], 500);
    //     }
    // }



    public function markAsRead($id)
    {
        $notification = notification::findOrFail($id);

        // Marquer comme lu
        $notification->statut = 'lu';
        $notification->save();

        return response()->json([
            'status' => true,
            'message' => 'Notification marquée comme lu.'
        ]);
    }

    public function markAllAsRead($id_user)
    {
        // Mettre à jour toutes les notifications de l'utilisateur en "lu"

        Notification::where('id_user', $id_user)->where('statut', 'non lu')->update(['statut' => 'lu']);

        return response()->json(['message' => 'Toutes les notifications ont été marquées comme lues']);
    }


    public function getUnreadCount($id_user)
    {
        // Compter les notifications non lues pour l'utilisateur
        $unreadCount = Notification::where('id_user', $id_user)
            ->where('statut', 'non lu')
            ->count();

        return response()->json(['unreadCount' => $unreadCount]);
    }

    public static function generateNotifications($id_doleance, $user_ids, $message)
    {
        foreach ($user_ids as $user_id) {
            Notification::create([
                'id_doleance' => $id_doleance,
                'id_user' => $user_id,
                'message' => $message,
                'statut' => 'non lu',
            ]);
        }
    }


    // Notifier l'user
    public static function notifyUsers($id_doleance, $user_ids, $message)
    {
        foreach ($user_ids as $user_id) {
            Notification::create([
                'id_doleance' => $id_doleance,
                'id_user' => $user_id,
                'message' => $message,
                'statut' => 'non lu',
            ]);
        }
    }

    public function getUserNotifications($id_user)
    {
        $notifications = Notification::where('id_user', $id_user)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['notifications' => $notifications]);
    }
}
