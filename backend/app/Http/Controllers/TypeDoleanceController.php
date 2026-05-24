<?php

namespace App\Http\Controllers;

use App\Models\TypeDoleance;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Validator;

class TypeDoleanceController extends Controller
{
    // Ajouter un nouveau type de doléance
        public function store(Request $request)
        {
            $validator = Validator::make($request->all(), [
                'nom' => 'required|string|max:50',
                'description' => 'required|string',
                'score_priorite' => 'required|integer',
            ]);

            if ($validator->fails()) {
                return response()->json($validator->errors()->toJson(), 400);
            }

            $typeDoleance = TypeDoleance::create([
                'nom' => $request->get('nom'),
                'description' => $request->get('description'),
                'score_priorite' => $request->get('score_priorite'),
            ]);

            return response()->json([
                'message' => 'Type de doléance créé avec succès',
                'type_doleance' => $typeDoleance
            ], 201);
        }

    // Lister tous les types de doléances
    public function index()
    {
        $types = TypeDoleance::orderBy('created_at', 'desc')->get();
        return response()->json($types);
    }

    // Récupérer un type de doléance par ID
    public function show($id)
    {
        $type = TypeDoleance::find($id);

        if (!$type) {
            return response()->json(['message' => 'Type de doléance non trouvé'], 404);
        }

        return response()->json($type);
    }

    // Mise à jour d'un type de doléance
    public function update(Request $request, $id)
    {
        $type = TypeDoleance::find($id);

        if (!$type) {
            return response()->json(['message' => 'Type de doléance non trouvé'], 404);
        }

        $validator = Validator::make($request->all(), [
            'nom' => 'string|max:50',
            'description' => 'string',
            'score_priorite' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors()->toJson(), 400);
        }

        $type->update($request->all());

        return response()->json([
            'message' => 'Type de doléance mis à jour avec succès',
            'type_doleance' => $type
        ]);
    }

     // Suppression d'un type de doléance
     public function destroy($id)
     {
         $type = TypeDoleance::find($id);
 
         if (!$type) {
             return response()->json(['message' => 'Type de doléance non trouvé'], 404);
         }
 
         $type->delete();
 
         return response()->json(['message' => 'Type de doléance supprimé avec succès']);
     }
}
