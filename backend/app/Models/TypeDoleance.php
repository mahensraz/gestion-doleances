<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TypeDoleance extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom','description','score_priorite',
    ];

    // Relation avec les doléances
    public function doleances()
    {
        return $this->hasMany(Doleance::class, 'id_type');
    }
}
