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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_doleance')->references('id')->on('doleances')->onDelete('cascade');
            $table->foreignId('id_user')->references('id')->on('utilisateurs')->onDelete('cascade');
            $table->string('message', 255);
            $table->enum('statut', ['lu', 'non lu']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
