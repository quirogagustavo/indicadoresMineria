<?php

namespace App\Http\Controllers;

use App\Models\ProveedorLocal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ProveedorLocalController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = ProveedorLocal::with('user:id,name,email');

        // Filtrar por empresa_minera_id del usuario autenticado
        if ($request->user()) {
            $query->where('empresa_minera_id', $request->user()->empresa_minera_id);
        }

        // Filtros
        if ($request->filled('localidad')) {
            $query->where('localidad', $request->localidad);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('razon_social', 'like', "%{$search}%")
                  ->orWhere('cuit', 'like', "%{$search}%")
                  ->orWhere('rubro', 'like', "%{$search}%");
            });
        }

        // Ordenamiento
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Paginación
        $perPage = $request->get('per_page', 15);
        $proveedores = $query->paginate($perPage);

        return response()->json($proveedores);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'razon_social' => 'required|string|max:255',
            'cuit' => 'required|string|size:11|unique:proveedores_locales,cuit',
            'localidad' => [
                'required',
                'string',
                Rule::in(ProveedorLocal::getOpcionesLocalidad())
            ],
            'rubro' => [
                'required',
                'string',
                Rule::in(ProveedorLocal::getOpcionesRubro())
            ],
            'categoria' => [
                'required',
                'string',
                Rule::in(ProveedorLocal::getTodasCategorias())
            ],
            'proveedor_principal' => 'required|in:si,no',
            'categoria_arca' => [
                'required',
                Rule::in(ProveedorLocal::getCategoriasArca())
            ],
            'facturacion_anual' => 'required|numeric|min:0',
        ], [
            'razon_social.required' => 'La razón social es obligatoria',
            'cuit.required' => 'El CUIT es obligatorio',
            'cuit.size' => 'El CUIT debe tener 11 dígitos',
            'cuit.unique' => 'Este CUIT ya está registrado',
            'localidad.required' => 'La localidad de proveedores es obligatoria',
            'localidad.in' => 'La localidad seleccionada no es válida',
            'rubro.required' => 'El rubro es obligatorio',
            'rubro.in' => 'El rubro seleccionado no es válido',
            'categoria.required' => 'La categoría es obligatoria',
            'categoria.in' => 'La categoría seleccionada no es válida',
            'proveedor_principal.required' => 'Debe indicar si es proveedor principal',
            'proveedor_principal.in' => 'El valor de proveedor principal no es válido',
            'categoria_arca.required' => 'La categoría ARCA es obligatoria',
            'categoria_arca.in' => 'La categoría ARCA debe ser A, B, C, D, E o F',
            'facturacion_anual.required' => 'La facturación anual es obligatoria',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        // Validar CUIT con algoritmo
        $cuit = preg_replace('/[^0-9]/', '', $request->cuit);
        if (!ProveedorLocal::validarCuit($cuit)) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => ['cuit' => ['El CUIT ingresado no es válido']]
            ], 422);
        }

        try {
            $data = $request->all();
            $data['user_id'] = $request->user()->id;
            $data['empresa_minera_id'] = $request->user()->empresa_minera_id;
            
            $proveedor = ProveedorLocal::create($data);

            return response()->json([
                'message' => 'Proveedor registrado exitosamente',
                'data' => $proveedor
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al registrar el proveedor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        try {
            $proveedor = ProveedorLocal::findOrFail($id);
            
            // Verificar que el proveedor pertenezca a la empresa del usuario
            if ($proveedor->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para ver este proveedor'
                ], 403);
            }
            
            return response()->json($proveedor);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Proveedor no encontrado'
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        try {
            $proveedor = ProveedorLocal::findOrFail($id);

            // Verificar que el proveedor pertenezca a la empresa del usuario
            if ($proveedor->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para modificar este proveedor'
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'razon_social' => 'sometimes|required|string|max:255',
                'cuit' => [
                    'sometimes',
                    'required',
                    'string',
                    'size:11',
                    Rule::unique('proveedores_locales', 'cuit')->ignore($id)
                ],
                'localidad' => [
                    'sometimes',
                    'required',
                    'string',
                    Rule::in(ProveedorLocal::getOpcionesLocalidad())
                ],
                'rubro' => [
                    'sometimes',
                    'required',
                    'string',
                    Rule::in(ProveedorLocal::getOpcionesRubro())
                ],
                'categoria' => [
                    'sometimes',
                    'required',
                    'string',
                    Rule::in(ProveedorLocal::getTodasCategorias())
                ],
                'proveedor_principal' => 'sometimes|required|in:si,no',
                'categoria_arca' => [
                    'sometimes',
                    'required',
                    Rule::in(ProveedorLocal::getCategoriasArca())
                ],
                'facturacion_anual' => 'sometimes|required|numeric|min:0',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Validar CUIT si se está actualizando
            if ($request->has('cuit')) {
                $cuit = preg_replace('/[^0-9]/', '', $request->cuit);
                if (!ProveedorLocal::validarCuit($cuit)) {
                    return response()->json([
                        'message' => 'Error de validación',
                        'errors' => ['cuit' => ['El CUIT ingresado no es válido']]
                    ], 422);
                }
            }

            $proveedor->update($request->all());

            return response()->json([
                'message' => 'Proveedor actualizado exitosamente',
                'data' => $proveedor
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al actualizar el proveedor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, $id)
    {
        try {
            $proveedor = ProveedorLocal::findOrFail($id);
            
            // Verificar que el proveedor pertenezca a la empresa del usuario
            if ($proveedor->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para eliminar este proveedor'
                ], 403);
            }
            
            $proveedor->delete();
            
            return response()->json([
                'message' => 'Proveedor eliminado correctamente'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al eliminar el proveedor',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    public function getCategoriasBienes()
    {
        return response()->json([
            'categorias' => ProveedorLocal::getCategoriasBienes()
        ], 200);
    }
    
    public function getCategoriasServicios()
    {
        return response()->json([
            'categorias' => ProveedorLocal::getCategoriasServicios()
        ], 200);
    }

    /**
     * Get estadísticas de proveedores
     */
    public function estadisticas()
    {
        $stats = [
            'total' => ProveedorLocal::count(),
            'proveedores_principales' => ProveedorLocal::where('proveedor_principal', 'si')->count(),
            'por_localidad' => ProveedorLocal::selectRaw('localidad, COUNT(*) as total')
                ->groupBy('localidad')
                ->get(),
            'por_rubro' => ProveedorLocal::selectRaw('rubro, COUNT(*) as total')
                ->groupBy('rubro')
                ->get(),
        ];

        return response()->json($stats);
    }

    /**
     * Obtener opciones válidas de localidad de proveedores
     */
    public function localidades()
    {
        return response()->json(ProveedorLocal::getOpcionesLocalidad());
    }
    
    /**
     * Obtener opciones válidas de rubro
     */
    public function rubros()
    {
        return response()->json(ProveedorLocal::getOpcionesRubro());
    }
    
    /**
     * Obtener categorías ARCA válidas
     */
    public function categoriasArca()
    {
        return response()->json(ProveedorLocal::getCategoriasArca());
    }
}
