<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PoliticaContratacion extends Model
{
    use SoftDeletes;

    protected $table = 'politicas_contratacion';

    protected $fillable = [
        'user_id',
        'igualdad_genero',
        'conciliacion_trabajo_familia',
        'lucha_discriminacion',
        'profesionalizacion_capacitacion',
        'gestion_compliance',
        'inclusion_zona_influencia',
        'observaciones',
    ];

    protected $casts = [
        'igualdad_genero' => 'boolean',
        'conciliacion_trabajo_familia' => 'boolean',
        'lucha_discriminacion' => 'boolean',
        'profesionalizacion_capacitacion' => 'boolean',
        'gestion_compliance' => 'boolean',
        'inclusion_zona_influencia' => 'boolean',
    ];

    // Relación con Usuario
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
