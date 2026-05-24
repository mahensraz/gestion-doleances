<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UserRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        //return false;
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        if (request()->isMethod('post')) {
            return [
                'nom' => 'required|string|max:50',
                'prenom' => 'nullable|string|max:50',
                'email' => 'required|string|email|max:100|unique:utilisateurs',
                'password' => 'required|string|min:6',
                'telephone' => 'required|string|max:15',
                'adresse' => 'required|string|max:255',
                'sexe' => 'required|in:masculin,féminin,autre',
                'a_enfants' => 'required|boolean',
                'nbr_enfants' => 'nullable|integer|min:0',
                'latitude' => 'nullable|numeric',
                'longitude' => 'nullable|numeric',
                'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg:2048',
                'role' => 'nullable|in:plaignant,technicien,admin',
                'specialite' => 'required_if:role,technicien|string|max:100', // Spécialité requise si role est technicien
            ];
        } else {
            return [
                'nom' => 'string|max:50',
                'prenom' => 'string|max:50',
                'email' => 'string|email|max:100|unique:utilisateurs,email,'.$this->route('id'),
                'telephone' => 'string|max:15',
                'adresse' => 'string|max:255',
                'sexe' => 'in:masculin,féminin,autre',
                'a_enfants' => 'boolean',
                'nbr_enfants' => 'nullable|integer|min:0',
                'latitude' => 'nullable|numeric',
                'longitude' => 'nullable|numeric',
                'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg:2048',
                'role' => 'in:plaignant,technicien,admin',
            ];
        }
    }

    public function messages()
    {
        if (request()->isMethod('post')) {
            return [
                'nom.requiried' => 'Le champ nom ne doit pas être vide! ',
                'email.requiried' => 'Le champ email ne doit pas être vide! ',
                'password.requiried' => 'Le champ password ne doit pas être vide! ',
                'telephone.requiried' => 'Le champ telephone ne doit pas être vide! ',
                'adresse.requiried' => 'Le champ adresse ne doit pas être vide! ',
                'sexe.requiried' => 'Le champ sexe ne doit pas être vide! ',
                'a_enfants.requiried' => 'Le champ a_enfants ne doit pas être vide! ',
                'specialite.requiried' => 'Le champ specialite ne doit pas être vide! ',
            ];
        } else {
            return [
                'nom.requiried' => 'Le champ nom ne doit pas être vide! ',
                'email.requiried' => 'Le champ email ne doit pas être vide! ',
                'password.requiried' => 'Le champ password ne doit pas être vide! ',
                'telephone.requiried' => 'Le champ telephone ne doit pas être vide! ',
                'adresse.requiried' => 'Le champ adresse ne doit pas être vide! ',
                'sexe.requiried' => 'Le champ sexe ne doit pas être vide! ',
                'a_enfants.requiried' => 'Le champ a_enfants ne doit pas être vide! ',
                'specialite.requiried' => 'Le champ specialite ne doit pas être vide! ',
            ];
        }
    }
}
