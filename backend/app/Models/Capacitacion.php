<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Capacitacion extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'capacitaciones';

    protected $fillable = [
        'empresa_minera_id',
        'user_id',
        'tematica',
        'cantidad_asistentes',
        'horas_capacitacion',
        'tipo_capacitacion',
        'impartida_por',
        'genera_certificacion',
        'archivo_adjunto',
        'plan_12_meses',
        'acreditacion_oficial'
    ];

    protected $casts = [
        'cantidad_asistentes' => 'integer',
        'horas_capacitacion' => 'decimal:2',
        'genera_certificacion' => 'boolean',
        'plan_12_meses' => 'boolean',
        'acreditacion_oficial' => 'boolean'
    ];

    public function empresaMinera()
    {
        return $this->belongsTo(EmpresaMinera::class, 'empresa_minera_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
