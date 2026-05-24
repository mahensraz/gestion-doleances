<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Doleance extends Model
{
    use HasFactory;

    protected $fillable = ['id_user', 'titre', 'id_type', 'description', 'adresse',
        'photo_preuve', 'pices_justificatives', 'latitude', 'longitude', 'priorite',
        'statut', 'commentaireAdmin', 'motif_traitement', 'photo_traitement', 
        'rapport_traitement', 'id_technicien', 'created_at', 'update_at',
    ];

    // Relation avec l'utilisateur
    public function utilisateur()
    {
        return $this->belongsTo(Utilisateur::class, 'id_user');
    }

    // Relation avec le type de doléance
    public function typeDoleance()
    {
        return $this->belongsTo(TypeDoleance::class, 'id_type');
    }
}
