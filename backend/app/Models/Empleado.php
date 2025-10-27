<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Empleado extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'dni',
        'cuil',
        'direccion',
        'codigo_postal',
        'origen_empleado',
        'genero',
        'nivel_educativo',
        'jerarquia_empresa'
    ];

    protected $casts = [
        //
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
