<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class Utilisateur extends Authenticatable implements JWTSubject
{
    protected $table = 'utilisateurs';

    // Champs mass assignable
    protected $fillable = [
        'nom', 'prenom', 'email', 'password', 'telephone', 'adresse',
        'latitude', 'longitude', 'image', 'sexe', 'a_enfants', 'nbr_enfants',
        'role', 'created_at', 'update_at'
    ];

    // Champs cachés (mot de passe, token)
    protected $hidden = [
        'password',
    ];

    // casts
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    // Implémentation des méthodes JWTSubject
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }
    


    // Relation avec les doléances
    public function doleances()
    {
        return $this->hasMany(Doleance::class, 'id_user');
    }

    // Relation avec les notifications
    public function notifications()
    {
        return $this->hasMany(Notification::class, 'id_user');
    }

    // Relation pour les techniciens
    public function technicien()
    {
        return $this->hasOne(Technicien::class, 'id_user');
    }
}
