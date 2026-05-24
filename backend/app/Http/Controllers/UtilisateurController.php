<?php

namespace App\Http\Controllers;

use App\Http\Requests\UserRequest;
use App\Models\Utilisateur;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class UtilisateurController extends Controller
{
    // Lister tous les utilisateurs
    public function index()
    {
        $utilisateurs = Utilisateur::orderBy('created_at', 'desc')->get();

        return response()->json($utilisateurs);
    }
    public function technicien()
    {
        $technicien = Utilisateur::where('role','technicien')
        ->orderBy('created_at', 'desc')
        ->get();
        return response()->json($technicien);
    }

    // Récupérer un utilisateur par ID
    public function show($id)
    {
        $utilisateur = Utilisateur::with('technicien')->find($id);

        if (!$utilisateur) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        return response()->json($utilisateur);
    }

    // Mise à jour d'un utilisateur
    public function update(UserRequest $request, $id)
    {
        $utilisateur = Utilisateur::find($id);

        if (!$utilisateur) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        $utilisateur->nom = $request->nom;
        $utilisateur->prenom = $request->prenom;
        $utilisateur->email = $request->email;
        $utilisateur->telephone = $request->telephone;
        $utilisateur->adresse = $request->adresse;
        $utilisateur->sexe = $request->sexe;
        $utilisateur->a_enfants = $request->a_enfants;
        $utilisateur->nbr_enfants = $request->nbr_enfants;
        $utilisateur->latitude = $request->latitude;
        $utilisateur->longitude = $request->longitude;
        $utilisateur->role = $request->role;

        if ($request->image) {
            //public storage
            $storage = Storage::disk('public');

            // old image delete
            if ($storage->exists($utilisateur->image))
                $storage->delete($utilisateur->image);

            //image name
            $imageName = Str::random(32) . "." . $request->image->getClientOriginalExtension();
            $utilisateur->image = $imageName;

            //image save in public storage
            $storage->put($imageName, file_get_contents($request->image));
        }

        // update
        $utilisateur->save();

        return response()->json([
            'message' => 'Utilisateur mis à jour avec succès',
            'utilisateur' => $utilisateur
        ]);
    }


    // Suppression d'un utilisateur
    public function destroy($id)
    {
        $utilisateur = Utilisateur::find($id);

        if (!$utilisateur) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        //public storage
        $storage = Storage::disk('public');

        //delete image
        if (!empty($utilisateur->image) && $storage->exists($utilisateur->image)){
            $storage->delete($utilisateur->image);
        }

        // delete user
        $utilisateur->delete();

        return response()->json(['message' => 'Utilisateur supprimé avec succès']);
    }
}
