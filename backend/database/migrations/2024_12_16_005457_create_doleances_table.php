<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('doleances', function (Blueprint $table) {
            $table->id();
            $table->string('titre', 100);
            $table->text('description');
            $table->foreignId('id_user')->references('id')->on('utilisateurs')->onDelete('cascade')->onUpdate('cascade');
            $table->foreignId('id_type')->references('id')->on('type_doleances')->onDelete('cascade')->onUpdate('cascade');
            $table->string('adresse', 255);
            $table->double('latitude')->nullable();
            $table->double('longitude')->nullable();
            $table->string('photo_preuve')->nullable();
            $table->string('pices_justificatives')->nullable();
            $table->enum('priorite', ['faible', 'moyen', 'forte', 'Urgent']);
            $table->enum('statut', ['en attente', 'en cours', 'résoulu', 'rejeté', 'non resolu','fermé'])->default('en attente');
            $table->text('commentaireAdmin')->nullable();
            $table->text('motif_traitement')->nullable();
            $table->string('photo_traitement')->nullable();
            $table->string('rapport_traitement')->nullable();
            $table->foreignID('id_technicien')->nullable()->references('id')->on('techniciens');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('doleances');
    }
};
