<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FichaAccion extends Model
{
    use SoftDeletes;

    protected $table = 'fichas_accion';

    protected $fillable = [
        'empresa_minera_id',
        'user_id',
        'titulo',
        'rubro',
        'actividad',
        'area_responsable',
        'responsable_nombre',
        'responsable_cargo',
        'responsable_email',
        'responsable_telefono',
        'descripcion',
        'tiempo_ejecucion_meses',
        'fecha_inicio',
        'fecha_fin',
        'metas_resultados',
        'presupuesto_estimado',
        'riesgos',
    ];

    protected $casts = [
        'fecha_inicio' => 'date',
        'fecha_fin' => 'date',
        'presupuesto_estimado' => 'decimal:2',
        'tiempo_ejecucion_meses' => 'integer',
    ];

    // Relación con Empresa Minera
    public function empresaMinera()
    {
        return $this->belongsTo(EmpresaMinera::class, 'empresa_minera_id');
    }

    // Relación con Usuario
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Obtener rubros económicos disponibles
     */
    public static function getRubrosEconomicos()
    {
        return [
            'STLW' => 'Servicios de Transporte, Logística y Warehouse',
            'MEyR' => 'Maquinaria Pesada, Equipos de Obra y Repuestos',
            'IEPP' => 'Insumos Eléctricos, Plomería y Pintura',
            'SGCM' => 'Servicios Generales de Construcción y Mantenimiento',
            'PQCL' => 'Productos Químicos, Combustibles y Lubricantes',
            'SS' => 'Servicios Seguridad',
            'SL' => 'Servicios de Laboratorio',
            'SIT' => 'Servicios IT',
            'SA' => 'Servicios Ambientales',
            'SSYGA' => 'Servicios de Salud y Gestión Ambulatoria',
            'SAyL' => 'Servicios de Alimentación y Limpieza',
            'EPP' => 'Elementos de Protección Personal',
            'Otros' => 'Otros servicios o bienes',
        ];
    }
}
