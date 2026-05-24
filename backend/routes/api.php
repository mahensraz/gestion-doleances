<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartographieController;
use App\Http\Controllers\DoleanceController;
use App\Http\Controllers\MAPIController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\TechnicienController;
use App\Http\Controllers\TypeDoleanceController;
use App\Http\Controllers\UtilisateurController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::get('/todoLists', [TypeDoleanceController::class, 'index']);        // Lister tous les types de doléances


Route::post('login', [AuthController::class, 'login']);        // Route pour la connexion
//Route::post('register', [AuthController::class, 'register']);  // Route pour l'inscription
Route::post('register', [AuthController::class, 'register']);  // Route pour l'inscription
Route::post('upload-image', [AuthController::class, 'uploadImage']);
Route::post('/uploadfile', [DoleanceController::class, 'uploadfile']);
Route::get('/cartographie', [DoleanceController::class, 'map']);



// Authentification
Route::group([
    "middleware" => ["auth:api"]
], function () {
    Route::get('/profile', [AuthController::class, 'getAuthenticatedUser']);  // Route pour obtenir l'utilisateur connecté
    Route::post('/refresh', [AuthController::class, 'refreshToken']);
    Route::post('/logout', [AuthController::class, 'logout']);
});


// Utilisateur
Route::group([
    "middleware" => ["auth:api"]
], function () {
    Route::get('/utilisateurs', [UtilisateurController::class, 'index']); // Lister les utilisateurs
    Route::get('/technicien', [UtilisateurController::class, 'technicien']); // Lister les utilisateurs de role technicien
    Route::get('/utilisateurs/{id}', [UtilisateurController::class, 'show']); // Récupérer un utilisateur spécifique
    Route::put('/utilisateurs/{id}', [UtilisateurController::class, 'update']); // Mettre à jour un utilisateur
    Route::delete('/utilisateurs/{id}', [UtilisateurController::class, 'destroy']); // Supprimer un utilisateur

});

// Type_utilisateur
Route::group(['middleware' => ['auth:api']], function () {
    Route::get('/types', [TypeDoleanceController::class, 'index']);        // Lister tous les types de doléances
    Route::get('/types/{id}', [TypeDoleanceController::class, 'show']);    // Récupérer un type de doléance spécifique
    Route::post('/types', [TypeDoleanceController::class, 'store']);       // Ajouter un type de doléance
    Route::put('/types/{id}', [TypeDoleanceController::class, 'update']);  // Mettre à jour un type de doléance
    Route::delete('/types/{id}', [TypeDoleanceController::class, 'destroy']); // Supprimer un type de doléance
});

// Doleances
Route::group(['middleware' => ['auth:api']], function () {
    Route::get('/doleances', [DoleanceController::class, 'index']);        // Lister toutes les doléances
    Route::get('/doleances_enCours', [DoleanceController::class, 'indexEnAttente']);        // Lister toutes les doléances en attente
    Route::get('/doleances_historique', [DoleanceController::class, 'index_historique']);        // Lister toutes les doléances
    Route::get('/doleances/{id}', [DoleanceController::class, 'show']);    // Récupérer une doléance spécifique
    Route::post('/doleances', [DoleanceController::class, 'store']);       // Ajouter une doléance
    Route::put('/doleances/{id}', [DoleanceController::class, 'update']);  // Mettre à jour une doléance
    Route::delete('/doleances/{id}', [DoleanceController::class, 'destroy']); // Supprimer une doléance

    // Technicien
    Route::get('/techniciens', [TechnicienController::class, 'index']);
    Route::post('assignerTechnicien', [DoleanceController::class, 'assignerTechnicien']);
    Route::post('traitement', [DoleanceController::class, 'traitementTechnicien']);

    // stat 
    Route::get('/dashboard-stats', [DoleanceController::class, 'getStatxs']);


    // cartographie
    //Route::get('/cartographie', [CartographieController::class,'index']);

});

// Notiffication
Route::group([
    "middleware" => ["auth:api"]
], function () {
    Route::post('/notifications/mark-as-read/{id}', [NotificationController::class, 'markAsRead']);
    Route::put('/notifications/mark-all-as-read/{id_user}', [NotificationController::class, 'markAllAsRead']);
    Route::get('/notifications/unread-count/{id_user}', [NotificationController::class, 'getUnreadCount']);

    Route::get('/notifications/{id_user}', [NotificationController::class, 'getUserNotifications']);
    Route::post('/notifications/mark-all-read/{id_user}', [NotificationController::class, 'markAllAsRead']);

    // Route::post('/send-sms', [NotificationController::class, 'sendSms']);


    // Route::get('/mapi/token', [MAPIController::class, 'getToken']);
    // Route::post('/mapi/send-message', [MAPIController::class, 'sendMessage']);

    Route::post('/send-notification', [MAPIController::class, 'sendNotification']);
});
