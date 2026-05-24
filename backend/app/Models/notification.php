<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'id_user',
        'id_doleance',
        'message',
        'statut',
    ];

    // Relation avec l'utilisateur
    public function utilisateur()
    {
        return $this->belongsTo(Utilisateur::class, 'id_user');
    }

    // Relation avec la doléance
    public function doleance()
    {
        return $this->belongsTo(Doleance::class, 'id_doleance');
    }
}
