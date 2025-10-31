<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProveedorLocal extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'proveedores_locales';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'empresa_minera_id',
        'user_id',
        'razon_social',
        'cuit',
        'localidad',
        'rubro',
        'categoria',
        'proveedor_principal',
        'categoria_arca',
        'facturacion_anual',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'facturacion_anual' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Validación de CUIT
     */
    public static function validarCuit($cuit)
    {
        // Remover guiones y espacios
        $cuit = preg_replace('/[^0-9]/', '', $cuit);
        
        if (strlen($cuit) != 11) {
            return false;
        }

        // Algoritmo de validación de CUIT
        $multipliers = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
        $sum = 0;

        for ($i = 0; $i < 10; $i++) {
            $sum += intval($cuit[$i]) * $multipliers[$i];
        }

        $verifier = 11 - ($sum % 11);
        if ($verifier == 11) $verifier = 0;
        if ($verifier == 10) $verifier = 9;

        return $verifier == intval($cuit[10]);
    }

    /**
     * Formatear CUIT para mostrar
     */
    public function getCuitFormateadoAttribute()
    {
        $cuit = $this->cuit;
        return substr($cuit, 0, 2) . '-' . substr($cuit, 2, 8) . '-' . substr($cuit, 10, 1);
    }

    /**
     * Scope para filtrar por localidad de proveedores
     */
    public function scopePorLocalidad($query, $localidad)
    {
        return $query->where('localidad', $localidad);
    }

    /**
     * Relación con empresa minera
     */
    public function empresaMinera()
    {
        return $this->belongsTo(EmpresaMinera::class, 'empresa_minera_id');
    }

    /**
     * Relación con usuario
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    
    /**
     * Obtener las opciones válidas de localidad
     */
    public static function getOpcionesLocalidad()
    {
        return [
            'Proveedores Locales de la Comunidad',
            'Proveedores Locales Provinciales',
            'Proveedores del Resto de Argentina',
            'Proveedores Extranjeros'
        ];
    }
    
    /**
     * Obtener las opciones válidas de rubro
     */
    public static function getOpcionesRubro()
    {
        return [
            'Servicios',
            'Bienes'
        ];
    }
    
    /**
     * Obtener categorías de Bienes
     */
    public static function getCategoriasBienes()
    {
        return [
            'Productos Químicos, Combustibles y Lubricantes',
            'Maquinaria Pesada, Equipos de Obra y Repuestos',
            'Indumentaria y Equipos de Protección Personal',
            'Productos para Administración y Soporte Operativo',
            'Componentes Técnicos e Infraestructura Industrial',
            'Insumos Menores',
            'Otros Bienes No Contemplados'
        ];
    }
    
    /**
     * Obtener categorías de Servicios
     */
    public static function getCategoriasServicios()
    {
        return [
            'Servicios de Transporte, Logística y Warehouse',
            'Servicios de Telecomunicaciones',
            'Servicio de Alquiler de Vehículos',
            'Servicios de Alquiler de Maquinaria y Equipos',
            'Servicios Generales de Construcción y Mantenimiento',
            'Servicio de Perforación',
            'Servicio de Movimiento de Suelos',
            'Servicios Gastronómico, Hotelería y Limpieza',
            'Servicios Profesionales y Técnicos',
            'Servicio de Reclutamiento y Capacitación',
            'Servicios de Laboratorio',
            'Servicios de Salud',
            'Servicios Seguridad',
            'Otros Servicios No Contemplados',
        ];
    }
    
    /**
     * Obtener todas las categorías válidas (bienes + servicios)
     */
    public static function getTodasCategorias()
    {
        return array_merge(
            self::getCategoriasBienes(),
            self::getCategoriasServicios()
        );
    }
    
    /**
     * Obtener categorías válidas de ARCA
     */
    public static function getCategoriasArca()
    {
        return ['A', 'B', 'C', 'D', 'E', 'F'];
    }
}
