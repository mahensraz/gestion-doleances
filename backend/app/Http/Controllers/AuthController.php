<?php

namespace App\Http\Controllers;

use App\Models\Technicien;
use Illuminate\Http\Request;
use App\Models\Utilisateur;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Routing\Controller;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    //inscription
    public function register(Request $request)
    {
        // Valider les données d'inscription
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:100',
            'prenom' => 'nullable|string|max:100',
            'email' => 'required|string|email|max:100|unique:utilisateurs',
            'password' => 'required|string|min:6',
            'telephone' => 'required|string|max:15',
            'adresse' => 'required|string|max:255',
            'sexe' => 'required|in:masculin,féminin,autre',
            'a_enfants' => 'nullable|boolean',
            'nbr_enfants' => 'nullable|integer|min:0|required_if:a_enfants,true',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:5120',
            'role' => 'nullable|in:plaignant,technicien,admin',
            'specialite' => 'required_if:role,technicien|string|max:100',
        ]);

        // Si la validation échoue, retourner les erreurs et arrêter l'exécution
        if ($validator->fails()) {
            // Renvoyer un message d'erreur JSON
            return response()->json([
                'message' => 'Adresse email déjas utiliser',
                'errors' => $validator->errors()
            ], 422);
        }

        $imageName = null;
        try {
            // Vérifier si une image a été envoyée
            if ($request->hasFile('image')) {
                // Récupérer l'image envoyée
                $image = $request->file('image');
                // Générer un nom unique pour l'image
                $imageName = Str::random(32) . '.' . $image->getClientOriginalExtension();
                // Stocker l'image dans le dossier public/user
                $path = $image->storeAs('user', $imageName, 'public');
            }

            // Création de l'utilisateur
            $utilisateur = Utilisateur::create([
                'nom' => $request->get('nom'),
                'prenom' => $request->get('prenom'),
                'email' => $request->get('email'),
                'password' => bcrypt($request->password),
                'telephone' => $request->get('telephone'),
                'adresse' => $request->get('adresse'),
                'sexe' => $request->get('sexe'),
                'a_enfants' => $request->get('a_enfants'),
                'nbr_enfants' => $request->get('nbr_enfants'),
                'latitude' => $request->get('latitude'),
                'longitude' => $request->get('longitude'),
                'image' => $imageName,
                'role' => $request->get('role', 'plaignant'),
            ]);

            // Création du technicien si le rôle est 'technicien'
            if ($request->get('role') === 'technicien') {
                Technicien::create([
                    'id_user' => $utilisateur->id,
                    'specialite' => $request->get('specialite'),
                ]);
            }

            // Retourner la réponse une seule fois
            return response()->json([
                'status' => true,
                'message' => 'Inscription réussie',
                'user' => $utilisateur
            ], 201);
        } catch (\Exception $e) {
            // Si une erreur se produit, gérer l'exception et retourner un message d'erreur unique
            return response()->json([
                'message' => 'Une erreur est survenue lors de l\'inscription',
                'error' => $e->getMessage()
            ], 500);
        }
    }




    // Fonction pour la connexion
    public function login(Request $request)
    {
        // data validation
        $request->validate([
            'email' => 'required|string|email|max:100',
            'password' => 'required|string|min:6',
        ]);

        // JWTAuth
        $token = JWTAuth::attempt([
            'email' => $request->get('email'),
            'password' => $request->password,
        ]);

        if (!empty($token)) {
            $utilisateur = Auth::user();
            return response()->json([
                "status" => true,
                "message" => "Connexion réussi",
                "token" => $token,
                "id" => $utilisateur->id,
                "role" => $utilisateur->role,
                "nom" => $utilisateur->nom,
                "prenom" => $utilisateur->prenom,
                "adresse" => $utilisateur->adresse,
                "telephone" => $utilisateur->telephone,
                "mail" => $utilisateur->email,
                'expires_in' => auth()->factory()->getTTL() * 60, // Temps d'expiration en secondes
                "image" => $utilisateur->image
            ]);
        }

        return response()->json([
            "status" => false,
            "message" => "Mot de passe ou adresse email invalide"
        ]);
    }

    // Fonction pour obtenir l'utilisateur authentifié
    public function getAuthenticatedUser()
    {
        $userdata = auth()->user();

        return response()->json([
            "status" => true,
            "message" => "Profile data",
            "data" => $userdata
        ]);
    }

    // To generate refresh token value
    public function refreshToken()
    {

        $newToken = auth()->refresh();

        return response()->json([
            "status" => true,
            "message" => "New access token",
            "token" => $newToken
        ]);
    }

    // User Logout (GET)
    public function logout()
    {

        auth()->logout();

        return response()->json([
            "status" => true,
            "message" => "User logged out successfully"
        ]);
    }




    public function uploadImage(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:5120',
            'userId' => 'required|integer|exists:utilisateurs,id',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        try {
            $user = Utilisateur::find($request->userId);
            $image = $request->file('image');
            $imageName = Str::random(32) . '.' . $image->getClientOriginalExtension();
            Storage::disk('public')->put($imageName, file_get_contents($image));

            $user->update(['image' => $imageName]);

            return response()->json(['message' => 'Image téléchargée avec succès', 'image' => $imageName], 200);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to upload image: ' . $e->getMessage()], 500);
        }
    }
}
