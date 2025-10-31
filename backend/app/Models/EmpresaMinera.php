<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class EmpresaMinera extends Model
{
    use SoftDeletes;

    protected $table = 'empresas_mineras';

    protected $fillable = [
        'nombre',
        'cuit',
        'domicilio',
        'localidad',
        'telefono',
        'email',
        'estado',
        'notas_verificacion',
        'fecha_aprobacion',
        'aprobado_por',
    ];

    protected $casts = [
        'fecha_aprobacion' => 'datetime',
    ];

    /**
     * Verifica si la empresa está pendiente de aprobación
     */
    public function isPendiente()
    {
        return $this->estado === 'pendiente_aprobacion';
    }

    /**
     * Verifica si la empresa está activa
     */
    public function isActiva()
    {
        return $this->estado === 'activo';
    }

    /**
     * Verifica si la empresa fue rechazada
     */
    public function isRechazada()
    {
        return $this->estado === 'rechazado';
    }

    /**
     * Verifica si la empresa está suspendida
     */
    public function isSuspendida()
    {
        return $this->estado === 'suspendido';
    }

    /**
     * Relación con el usuario que aprobó la empresa
     */
    public function aprobador()
    {
        return $this->belongsTo(User::class, 'aprobado_por');
    }

    /**
     * Relación con usuarios
     */
    public function users()
    {
        return $this->hasMany(User::class, 'empresa_minera_id');
    }

    /**
     * Relación con proveedores locales
     */
    public function proveedoresLocales()
    {
        return $this->hasMany(ProveedorLocal::class, 'empresa_minera_id');
    }

    /**
     * Relación con fichas de acción
     */
    public function fichasAccion()
    {
        return $this->hasMany(FichaAccion::class, 'empresa_minera_id');
    }

    /**
     * Relación con políticas de contratación
     */
    public function politicasContratacion()
    {
        return $this->hasMany(PoliticaContratacion::class, 'empresa_minera_id');
    }

    /**
     * Relación con capacitaciones
     */
    public function capacitaciones()
    {
        return $this->hasMany(Capacitacion::class, 'empresa_minera_id');
    }

    /**
     * Relación con empleados
     */
    public function empleados()
    {
        return $this->hasMany(Empleado::class, 'empresa_minera_id');
    }
}
