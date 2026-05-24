<?php

namespace App\Http\Controllers;

use App\Models\cartographie;
use App\Models\Doleance;
use App\Models\notification;
use App\Models\Technicien;
use App\Models\TypeDoleance;
use App\Models\Utilisateur;
use App\Services\MapiService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;


class DoleanceController extends Controller
{
    // Ajouter une nouvelle doléance
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'titre' => 'required|string|max:100',
            'description' => 'required|string',
            'id_user' => 'required|exists:utilisateurs,id',
            'id_type' => 'required|exists:type_doleances,id',
            'adresse' => 'required|string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'photo_preuve' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg|max:5120',
            'pices_justificatives' => 'nullable|file|mimes:doc,docx,xls,xlsx,pdf,txt|max:5120',
            'id_technicien' => 'nullable|exists:techniciens,id',
            'commentaireAdmin' => 'nullable|string',
            'motif_traitement' => 'nullable|string',
            'photo_traitement' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg|max:5120',
            'rapport_traitement' => 'nullable|file|mimes:doc,docx,xls,xlsx,pdf,txt|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors()->toJson(), 400);
        }

        // Récupérer le type de doléance
        $type = TypeDoleance::find($request->get('id_type'));
        $user = Utilisateur::find($request->get('id_user'));
        $technicien = Technicien::find($request->get('id_technicien'));


        // Définition des scores de priorité
        $scoreType = $type->score_priorite;
        $scoreEnfants = $user->a_enfants ? 10 : 4;

        // Coordonnées du centre de service
        $lat2 = -25.0220899;
        $lon2 = 46.9796034;

        $scoreLocalisation = DoleanceController::calculateProximity(
            $request->get('latitude'),
            $request->get('longitude'),
            $lat2,
            $lon2
        );  // Appel de la méthode statique


        // Calcul du score total avec les pondérations
        $total_score = ($scoreType * 0.5) + ($scoreEnfants * 0.3) + ($scoreLocalisation * 0.2);

        // Détermination de la priorité basée sur le score total
        if ($total_score >= 0 && $total_score < 3) {
            $priorite = 'faible';
        } elseif ($total_score >= 3 && $total_score < 5) {
            $priorite = 'moyen';
        } elseif ($total_score >= 5 && $total_score < 8) {
            $priorite = 'forte';
        } else {
            $priorite = 'Urgent';
        }

        $doleance = Doleance::create([
            'titre' => $request->get('titre'),
            'description' => $request->get('description'),
            'id_user' => $request->get('id_user'),
            'id_type' => $request->get('id_type'),
            'adresse' => $request->get('adresse'),
            'latitude' => $request->get('latitude'),
            'longitude' => $request->get('longitude'),
            'priorite' => $priorite,
            'statut' => 'en attente',
            'id_technicien' => $request->get('id_technicien'),
            'commentaireAdmin' => $request->get('commentaireAdmin'),
            'motif_traitement' => $request->get('motif_traitement'),
        ]);

        // Créer une notification
        $user = Utilisateur::find($request->get('id_user'));

        // Notifier les administrateurs
        $adminUsers = Utilisateur::where('role', 'admin')->pluck('id')->toArray();
        NotificationController::notifyUsers(
            $doleance->id,
            $adminUsers,
            "Une nouvelle doléance a été soumise : \" {$doleance->titre} \". Veuillez vérifier les détails."
        );
        // Réponse
        return response()->json([
            'statut' => true,
            'message' => 'Doléance créée avec succès.',
            'doleance' => $doleance,
        ], 201);
    }

    //  calcule de distance
    public static function calculateProximity($lat1, $lon1, $lat2, $lon2)
    {

        // Rayon de la Terre en kilomètres
        $R = 6371;

        // Calcul des différences de latitude et de longitude en radians
        $lat1 = deg2rad($lat1);
        $lon1 = deg2rad($lon1);
        $lat2 = deg2rad($lat2);
        $lon2 = deg2rad($lon2);

        $dlat = $lat2 - $lat1;
        $dlon = $lon2 - $lon1;

        // Formule de Haversine
        $a = sin($dlat / 2) * sin($dlat / 2) + cos($lat1) * cos($lat2) * sin($dlon / 2) * sin($dlon / 2);
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        // Distance en kilomètres
        $distance = $R * $c;

        // Conversion de la distance en un score de proximité de 0 à 10
        if ($distance < 5) {
            return 10; // Très proche
        } elseif ($distance >= 5 && $distance < 10) {
            return 8;
        } elseif ($distance >= 10 && $distance < 20) {
            return 6;
        } elseif ($distance >= 20 && $distance < 50) {
            return 4;
        } else {
            return 2; // Très éloigné
        }
    }

    // doleance en attente 
    public function indexEnAttente(Request $request)
    {
        $doleances = Doleance::where('statut', 'en cours')
            ->with('utilisateur', 'typeDoleance')
            ->orderByRaw("FIELD(priorite, 'Urgent', 'forte', 'moyen', 'faible')")
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($doleances);
    }


    // Lister toutes les doléances
    public function index(Request $request)
    {
        // Récupérer l'utilisateur authentifié
        $user = auth()->user();

        // Récupérer les doléances en fonction du rôle
        if ($user->role == 'admin') {
            $doleances = Doleance::where('statut', 'en attente')
                ->with('utilisateur', 'typeDoleance')
                ->orderByRaw("FIELD(priorite, 'Urgent', 'forte', 'moyen', 'faible')")
                ->orderBy('created_at', 'desc')
                ->get();
        } elseif ($user->role == 'plaignant') {
            $doleances = Doleance::whereIn('statut', ['en cours', 'en attente'])
                ->where('id_user', $user->id)
                ->with('utilisateur', 'typeDoleance')
                // ->orderByRaw("FIELD(priorite, 'Urgent', 'forte', 'moyen', 'faible')")
                ->orderBy('created_at', 'desc')
                ->get();
        } elseif ($user->role == 'technicien') {
            $technicien = Technicien::where('id_user', $user->id)->first();
            $doleances = Doleance::where('statut', 'en cours')
                ->where('id_technicien', $technicien->id)
                ->with('utilisateur', 'typeDoleance')
                ->orderByRaw("FIELD(priorite, 'Urgent', 'forte', 'moyen', 'faible')")
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            return response()->json(['message' => 'Rôle non autorisé'], 403);
        }

        $doleances->each(function ($doleance) {
            // Recalculer uniquement si le statut est "en attente"
            if ($doleance->statut == 'en attente' || $doleance->statut == 'en cours') {
                // Calcul du temps écoulé depuis la création de la doléance
                $tempsEcoule = Carbon::parse($doleance->created_at)->diffInDays(Carbon::now());

                // Logique de calcul de la priorité basée sur le temps écoulé
                $scoreTemps = 0;
                if ($tempsEcoule >= 1 && $tempsEcoule < 3) {
                    $scoreTemps = 4;
                } elseif ($tempsEcoule >= 3 && $tempsEcoule < 7) {
                    $scoreTemps = 6;
                } elseif ($tempsEcoule >= 7) {
                    $scoreTemps = 8;
                }

                $scoreType = $doleance->typeDoleance->score_priorite;
                $scoreEnfants = $doleance->utilisateur->a_enfants ? 15 : 6;

                // Coordonnées du centre de service
                $lat2 = -25.0220899;
                $lon2 = 46.9796034;

                // Calcul de la proximité avec la fonction
                $scoreProximite = DoleanceController::calculateProximity(
                    $doleance->latitude,
                    $doleance->longitude,
                    $lat2,
                    $lon2
                );

                // Calcul du score total en fonction des pondérations ajustées
                $total_score = ($scoreType * 0.5) + ($scoreEnfants * 0.2) + ($scoreTemps * 0.3) + ($scoreProximite * 0.2);


                // Définir la nouvelle priorité
                if ($total_score >= 0 && $total_score < 3) {
                    $nouvellePriorite = 'faible';
                } elseif ($total_score >= 3 && $total_score < 5) {
                    $nouvellePriorite = 'moyen';
                } elseif ($total_score >= 5 && $total_score < 8) {
                    $nouvellePriorite = 'forte';
                } else {
                    $nouvellePriorite = 'Urgent';
                }

                // Mettre à jour la priorité de la doléance
                $doleance->priorite = $nouvellePriorite;

                $doleance->save();
            }
        });

        // Retourner les doléances avec la priorité mise à jour
        return response()->json($doleances);
    }

    public function index_historique(Request $request)
    {
        // Récupérer l'utilisateur authentifié
        $user = auth()->user();

        // Récupérer les doléances en fonction du rôle
        if ($user->role == 'admin') {
            // Admin peut voir toutes les doléances sauf celles avec le statut "en attente"
            $doleances = Doleance::whereNotIn('statut', ['en cours', 'en attente'])
                ->with('utilisateur', 'typeDoleance')
                ->orderBy('updated_at', 'desc')
                ->get();
        } elseif ($user->role == 'plaignant') {
            // Le plaignant ne peut voir que ses propres doléances sauf celles avec le statut "en attente"
            $doleances = Doleance::where('id_user', $user->id)
                ->whereNotIn('statut', ['en cours', 'en attente'])
                ->with('utilisateur', 'typeDoleance')
                ->orderBy('updated_at', 'desc')
                ->get();
        } elseif ($user->role == 'technicien') {
            // Le technicien ne peut voir que les doléances qui lui sont assignées sauf celles avec le statut "en cours" ou "en attente"
            $technicien = Technicien::where('id_user', $user->id)->first();
            $doleances = Doleance::where('id_technicien', $technicien->id)
                ->whereNotIn('statut', ['en cours', 'en attente'])
                ->with('utilisateur', 'typeDoleance')
                ->orderBy('updated_at', 'desc')
                ->get();
        } else {
            // Si le rôle ne correspond à aucun cas, retourner une erreur
            return response()->json(['message' => 'Rôle non autorisé'], 403);
        }

        return response()->json($doleances);
    }



    public function map(Request $request)
    {
        $user = auth()->user();

        if ($user->role == 'admin') {
            $doleances = Doleance::with('utilisateur', 'typeDoleance')
                ->select('id', 'adresse', 'latitude', 'longitude')
                ->get();
        } else {
            $technicien = Technicien::where('id_user', $user->id)->first();

            if (!$technicien) {
                return response()->json([], 200);
            }

            $doleances = Doleance::where('id_technicien', $technicien->id)
                ->with('utilisateur', 'typeDoleance')
                ->select('id', 'adresse', 'latitude', 'longitude')
                ->get();
        }

        return response()->json($doleances);
    }



    // Récupérer une doléance par ID
    public function show($id)
    {
        $doleance = Doleance::with('utilisateur', 'typedoleance')->find($id);

        if (!$doleance) {
            return response()->json(['message' => 'Doléance non trouvée'], 404);
        }

        return response()->json($doleance);
    }

    // Mise à jour d'une doléance
    public function update(Request $request, $id)
    {
        $doleance = Doleance::find($id);

        if (!$doleance) {
            return response()->json(['message' => 'Doléance non trouvée'], 404);
        }

        $validator = Validator::make($request->all(), [
            'titre' => 'string|max:100',
            'description' => 'string',
            'id_type' => 'exists:type_doleances,id',
            'adresse' => 'string|max:255',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors()->toJson(), 400);
        }

        $doleance->update($request->all());

        // Recalculer la priorité uniquement si la doléance est en statut "en attente"
        if ($doleance->statut === 'en attente') {
            $type = $doleance->typeDoleance; // Relation TypeDoleance
            $user = $doleance->utilisateur; // Relation Utilisateur

            if ($type && $user) {
                // Calcul du temps écoulé depuis la création de la doléance
                $tempsEcoule = Carbon::parse($doleance->created_at)->diffInDays(Carbon::now());

                // Logique de calcul de la priorité basée sur le temps écoulé
                $scoreTemps = 0;
                if ($tempsEcoule >= 1 && $tempsEcoule < 3) {
                    $scoreTemps = 4;
                } elseif ($tempsEcoule >= 3 && $tempsEcoule < 7) {
                    $scoreTemps = 6;
                } elseif ($tempsEcoule >= 7) {
                    $scoreTemps = 8;
                }

                $scoreType = $type->score_priorite;
                $scoreEnfants = $user->a_enfants ? 15 : 6;

                // Coordonnées du centre de service
                $lat2 = -25.0312799;
                $lon2 = 46.9899092;

                // Calcul de la proximité avec la fonction
                $scoreProximite = DoleanceController::calculateProximity(
                    $doleance->latitude,
                    $doleance->longitude,
                    $lat2,
                    $lon2
                );

                // Calcul du score total en fonction des pondérations ajustées
                $total_score = ($scoreType * 0.5) + ($scoreEnfants * 0.2) + ($scoreTemps * 0.3) + ($scoreProximite * 0.2);


                // Définir la nouvelle priorité
                if ($total_score >= 0 && $total_score < 3) {
                    $nouvellePriorite = 'faible';
                } elseif ($total_score >= 3 && $total_score < 5) {
                    $nouvellePriorite = 'moyen';
                } elseif ($total_score >= 5 && $total_score < 8) {
                    $nouvellePriorite = 'forte';
                } else {
                    $nouvellePriorite = 'Urgent';
                }

                // Mettre à jour la priorité de la doléance
                $doleance->priorite = $nouvellePriorite;

                $doleance->save();
            }
        }

        return response()->json([
            'message' => 'Doléance mise à jour avec succès',
            'doleance' => $doleance
        ]);
    }


    // Suppression d'une doléance
    public function destroy($id)
    {
        // Recherche de la doléance par ID
        $doleance = Doleance::find($id);

        // Vérifier si la doléance existe
        if (!$doleance) {
            return response()->json(['message' => 'Doléance non trouvée'], 404);
        }

        $storage = Storage::disk('public');

        // Suppression de la photo_preuve si elle existe
        if (!empty($doleance->photo_preuve) && $storage->exists($doleance->photo_preuve)) {
            $storage->delete($doleance->photo_preuve);
        }

        // Suppression des pièces justificatives si elles existent
        if (!empty($doleance->pices_justificatives) && $storage->exists($doleance->pieces_justificatives)) {
            $storage->delete($doleance->pieces_justificatives);
        }

        // Suppression de la doléance
        $doleance->delete();

        return response()->json(['message' => 'Doléance supprimée avec succès']);
    }


    // Ajout photo preuve et pieces_justificatives
    public function uploadfile(Request $request)
    {
        // Validation des entrées
        $validator = Validator::make($request->all(), [
            'photo_preuve' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg|max:5120',
            'pices_justificatives' => 'nullable|file|mimes:doc,docx,xls,xlsx,pdf,txt|max:5120',
            'idDoleance' => 'required|integer|exists:doleances,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'errors' => $validator->errors(),
            ], 400);
        }

        try {
            // Recherche de la Doleance
            $doleance = Doleance::find($request->idDoleance);

            // Si la Doleance n'existe pas
            if (!$doleance) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Doleance not found.',
                ], 404);
            }

            $responseData = [];

            // Vérification et stockage de photo_preuve
            if ($request->hasFile('photo_preuve')) {
                $photoPreuve = $request->file('photo_preuve');
                $photoPreuveName = Str::random(32) . '.' . $photoPreuve->getClientOriginalExtension();
                $photoPreuvePath = $photoPreuve->storeAs('doleances/photo_preuve', $photoPreuveName, 'public');
                $doleance->update(['photo_preuve' => $photoPreuveName]);
                $responseData['photo_preuve_url'] = asset('storage/' . $photoPreuvePath);
            }

            // Vérification et stockage de pices_justificatives
            if ($request->hasFile('pices_justificatives')) {
                $picesJustificatives = $request->file('pices_justificatives');
                $picesJustificativesName = Str::random(32) . '.' . $picesJustificatives->getClientOriginalExtension();
                $picesJustificativesPath = $picesJustificatives->storeAs('doleances/pieces_justificatives', $picesJustificativesName, 'public');
                $doleance->update(['pices_justificatives' => $picesJustificativesName]);
                $responseData['pices_justificatives_url'] = asset('storage/' . $picesJustificativesPath);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Fichiers téléchargés avec succès.',
                'data' => $responseData,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Échec du téléchargement des fichiers.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }


    // public function assignerTechnicien(Request $request, MapiService $messageService)
    // {
    //     $validator = Validator::make($request->all(), [
    //         'commentaireAdmin' => 'nullable|string|max:255',
    //         'id_technicien' => 'required|integer|exists:techniciens,id',
    //         'id_doleance' => 'required|integer|exists:doleances,id',
    //     ]);

    //     if ($validator->fails()) {
    //         return response()->json(['errors' => $validator->errors()], 400);
    //     }

    //     try {
    //         // Vérification de l'existence de la doléance
    //         $doleance = Doleance::find($request->id_doleance);
    //         if (!$doleance) {
    //             return response()->json(['error' => "Doléance introuvable"], 404);
    //         }

    //         // Vérification de l'existence du technicien
    //         $technicien = Technicien::find($request->id_technicien);
    //         if (!$technicien) {
    //             return response()->json(['error' => "Technicien introuvable"], 404);
    //         }

    //         // Vérification de l'existence de l'utilisateur
    //         $user = Utilisateur::find($doleance->id_user);
    //         if (!$user) {
    //             return response()->json(['error' => "Utilisateur introuvable"], 404);
    //         }

    //         // Mise à jour de la doléance
    //         $doleance->update([
    //             'commentaireAdmin' => $request->input('commentaireAdmin', ''),
    //             'id_technicien' => $request->id_technicien,
    //             'statut' => 'en cours',
    //         ]);

    //         // Vérification du numéro de téléphone
    //         $recipient = $user->telephone ?? null;
    //         if (!$recipient) {
    //             Log::warning('Numéro de téléphone manquant', [
    //                 'user_id' => $user->id,
    //                 'doleance_id' => $doleance->id
    //             ]);
    //         }

    //         // Notifications
    //         NotificationController::notifyUsers(
    //             $doleance->id,
    //             [$technicien->id_user],
    //             "Une doléance vous a été assignée : \"" . ($doleance->titre ?? 'Doléance sans titre') . "\". Veuillez commencer le traitement."
    //         );

    //         NotificationController::notifyUsers(
    //             $doleance->id,
    //             [$doleance->id_user],
    //             "Votre doléance \"" . ($doleance->titre ?? 'Doléance sans titre') . "\" est désormais en cours de traitement par un technicien."
    //         );

    //         // Envoi de SMS (avec vérification supplémentaire)
    //         if ($recipient) {
    //             $message = "Votre doléance \"" . ($doleance->titre ?? 'Doléance sans titre') . "\" est désormais en cours de traitement par un technicien.";

    //             try {
    //                 $messageService->sendMessage($recipient, $message);
    //             } catch (\Exception $e) {
    //                 Log::error('Échec envoi SMS', [
    //                     'recipient' => $recipient,
    //                     'error' => $e->getMessage()
    //                 ]);
    //                 // Ne pas bloquer le processus si l'envoi de SMS échoue
    //             }
    //         }

    //         return response()->json([
    //             'message' => 'Technicien assigné avec succès',
    //             'doleance' => $doleance
    //         ], 200);
    //     } catch (\Throwable $th) {
    //         Log::error('Erreur lors de l\'assignation du technicien', [
    //             'message' => $th->getMessage(),
    //             'trace' => $th->getTraceAsString()
    //         ]);

    //         return response()->json([
    //             'error' => "Échec d'assignation à un technicien : " . $th->getMessage()
    //         ], 500);
    //     }
    // }


    public function assignerTechnicien(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'commentaireAdmin' => 'nullable|string|max:255',
            'id_technicien' => 'required|integer|exists:techniciens,id',
            'id_doleance' => 'required|integer|exists:doleances,id',
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 400);
        }
        try {
            // Vérification de l'existence de la doléance
            $doleance = Doleance::find($request->id_doleance);
            if (!$doleance) {
                return response()->json(['error' => "Doléance introuvable"], 404);
            }
            // Vérification de l'existence du technicien
            $technicien = Technicien::find($request->id_technicien);
            if (!$technicien) {
                return response()->json(['error' => "Technicien introuvable"], 404);
            }
            // Vérification de l'existence de l'utilisateur
            $user = Utilisateur::find($doleance->id_user);
            if (!$user) {
                return response()->json(['error' => "Utilisateur introuvable"], 404);
            }
            // Mise à jour de la doléance
            $doleance->update([
                'commentaireAdmin' => $request->input('commentaireAdmin', ''),
                'id_technicien' => $request->id_technicien,
                'statut' => 'en cours',
            ]);
            // Notification pour le technicien
            NotificationController::notifyUsers(
                $doleance->id,
                [$technicien->id_user],
                "Une doléance vous a été assignée : \"" . ($doleance->titre ?? 'Doléance sans titre') . "\". Veuillez commencer le traitement."
            );
            // Notification pour le plaignant
            NotificationController::notifyUsers(
                $doleance->id,
                [$doleance->id_user],
                "Votre doléance \"" . ($doleance->titre ?? 'Doléance sans titre') . "\" est désormais en cours de traitement par un technicien."
            );
            // Reponse
            return response()->json(['message' => 'Technicien assigné avec succès', 'doleance' => $doleance], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'error' => "Échec d'assignation à un technicien : " . $th->getMessage()
            ], 500);
        }
    }
    // Traitement de doleance par le technicien
    public function traitementTechnicien(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'motif_traitement' => 'nullable|string',
            'photo_traitement' => 'nullable|file|mimes:jpeg,png,jpg,gif,svg|max:5120',
            'rapport_traitement' => 'nullable|file|mimes:doc,docx,xls,xlsx,pdf,txt|max:5120',
            'statut' => 'required|string',
            'id_doleance' => 'required|integer|exists:doleances,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 400);
        }

        try {
            $doleance = Doleance::find($request->id_doleance);
            if (!$doleance) {
                return response()->json(['error' => "Doléance introuvable"], 404);
            }

            if ($request->hasFile('photo_traitement')) {
                $photoTraitement = $request->file('photo_traitement');
                $photoTraitementName = Str::random(32) . '.' . $photoTraitement->getClientOriginalExtension();
                $photoTraitementPath = $photoTraitement->storeAs('traitement/photoTraitement', $photoTraitementName, 'public');
                $doleance->update(['photo_traitement' => $photoTraitementName]);
                $responseData['photo_traitement_url'] = asset('storage/' . $photoTraitementPath);
            }

            if ($request->hasFile('rapport_traitement')) {
                $rapportTraitement = $request->file('rapport_traitement');
                $rapportTraitementName = Str::random(32) . '.' . $rapportTraitement->getClientOriginalExtension();
                $rapportTraitementPath = $rapportTraitement->storeAs('traitement/rapportTraitement', $rapportTraitementName, 'public');
                $doleance->update(['rapport_traitement' => $rapportTraitementName]);
                $responseData['rapport_traitement_url'] = asset('storage/' . $rapportTraitementPath);
            }

            // Définir un motif automatique selon le statut
            $statut = $request->get('statut');
            $motif_traitement = match ($statut) {
                'résoulu' => 'Problème corrigé avec succès.',
                'non resolu' => 'Problème non résolu après intervention.',
                'fermé' => 'Dossier clos sans suite.',
                default => $request->get('motif_traitement'),
            };

            $doleance->update([
                'motif_traitement' => $motif_traitement,
                'statut' => $statut,
            ]);

            $adminMessage = match ($statut) {
                'résoulu' => "La doléance \" {$doleance->titre} \" a été résolue avec succès.",
                'rejeté' => "La doléance \" {$doleance->titre} \" a été rejetée. Veuillez examiner les raisons du rejet.",
                'non resolu' => "La doléance \" {$doleance->titre} \" n'a pas pu être résolue. Veuillez évaluer les prochaines étapes possibles.",
                'fermé' => "La doléance \" {$doleance->titre} \" a été clôturée. Aucun suivi supplémentaire n'est requis.",
                default => "Statut inconnu pour la doléance \" {$doleance->titre} \".",
            };

            $plaignantMessage = match ($statut) {
                'résoulu' => "Votre doléance \" {$doleance->titre} \" a été résolue. Nous restons à votre disposition si vous avez d'autres besoins.",
                'rejeté' => "Votre doléance \" {$doleance->titre} \" a été rejetée. Veuillez contacter notre service pour plus d'informations.",
                'non resolu' => "Votre doléance \" {$doleance->titre} \" n'a pas pu être résolue. Nous vous contacterons pour discuter d'autres solutions.",
                'fermé' => "Votre doléance \" {$doleance->titre} \" a été clôturée. Merci de nous avoir fait part de vos préoccupations.",
                default => "Statut inconnu pour votre doléance \" {$doleance->titre} \".",
            };

            $adminUsers = Utilisateur::where('role', 'admin')->pluck('id')->toArray();
            NotificationController::notifyUsers($doleance->id, $adminUsers, $adminMessage);
            NotificationController::notifyUsers($doleance->id, [$doleance->id_user], $plaignantMessage);

            return response()->json([
                'status' => 'success',
                'message' => 'Traitement enregistré avec succès',
                'data' => $responseData ?? null,
                'doleance' => $doleance,
            ], 200);
        } catch (\Throwable $th) {
            return response()->json([
                'status' => 'error',
                'message' => "Échec du traitement",
                'error' => $th->getMessage(),
            ], 500);
        }
    }


    // Statistique
    public function getStatxs()
    {

        $user = auth()->user();

        if ($user->role === "admin") {

            $totalDoleances = Doleance::count();
            $doleancesEnCours = Doleance::where('statut', 'en cours')->count();
            $doleancesResolues = Doleance::where('statut', 'résoulu')->count();
            $doleancesEnAttente = Doleance::where('statut', 'en attente')->count();
            $doleancesTraiter = Doleance::whereIn('statut', ['résoulu', 'rejeté', 'non resolu', 'fermé'])->count();
            $doleancesPrioritaires = Doleance::whereIn('priorite', ['forte', 'Urgent'])->where('statut', 'en attente')->count();

            return response()->json([
                'total' => $totalDoleances,
                'enCours' => $doleancesEnCours,
                'enAttente' => $doleancesEnAttente,
                'traiter' => $doleancesTraiter,
                'resolues' => $doleancesResolues,
                'prioritaires' => $doleancesPrioritaires,
            ]);
        }

        if ($user->role === "technicien") {


            $technicien = Technicien::where('id_user', $user->id)->first();

            if (!$technicien) {
                return response()->json([], 200);
            }

            $totalAssigner = Doleance::where('id_technicien', $technicien->id)->count();
            $doleancesEnCours = Doleance::where('id_technicien', $technicien->id)->where('statut', 'en cours')->count();
            $doleancesTraiter = Doleance::where('id_technicien', $technicien->id)->whereIn('statut', ['résoulu', 'rejeté', 'non resolu', 'fermé'])->count();
            $doleancesResolues = Doleance::where('id_technicien', $technicien->id)->where('statut', 'résoulu')->count();
            $doleancesPrioritaires = Doleance::where('id_technicien', $technicien->id)->whereIn('priorite', ['forte', 'Urgent'])->where('statut', 'en cours')->count();


            // Journalisation des variables
            Log::info("Utilisateur authentifié :", ['user_id' => $user->id]);
            Log::info('Total Assigné: ', ['totalAssigner' => $totalAssigner]);
            Log::info('En Attente: ', ['doleancesEnCours' => $doleancesEnCours]);
            Log::info('Traitée: ', ['doleancesTraiter' => $doleancesTraiter]);
            Log::info('Résolues: ', ['doleancesResolues' => $doleancesResolues]);
            Log::info('Prioritaires: ', ['doleancesPrioritaires' => $doleancesPrioritaires]);

            return response()->json([
                'total' => $totalAssigner,
                'enAttente' => $doleancesEnCours,
                'traiter' => $doleancesTraiter,
                'resolues' => $doleancesResolues,
                'prioritaires' => $doleancesPrioritaires,
            ]);
        }

        if ($user->role === "plaignant") {

            $totalDoleances = Doleance::where('id_user', $user->id)->count();
            $doleancesEnCours = Doleance::where('id_user', $user->id)->where('statut', 'en cours')->count();
            $doleancesTraiter = Doleance::where('id_user', $user->id)->whereIn('statut', ['résoulu', 'rejeté', 'non resolu', 'fermé'])->count();
            $doleancesResolues = Doleance::where('id_user', $user->id)->where('statut', 'résoulu')->count();
            $doleancesEnAttente = Doleance::where('id_user', $user->id)->where('statut', 'en attente')->count();
            // $doleancesPrioritaires = Doleance::whereIn('priorite', ['forte', 'Urgent'])->where('statut', 'résoulu')->count();

            return response()->json([
                'total' => $totalDoleances,
                'enCours' => $doleancesEnCours,
                'traiter' => $doleancesTraiter,
                'resolues' => $doleancesResolues,
                'enAttente' => $doleancesEnAttente,
                // 'prioritaires' => $doleancesPrioritaires,
            ]);
        }
    }
}
