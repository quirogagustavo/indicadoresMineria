<?php

namespace App\Http\Controllers;

use App\Models\EmpresaMinera;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EmpresaMineraController extends Controller
{
    /**
     * Listar todas las empresas mineras (solo super_admin)
     */
    public function index(Request $request)
    {
        // Verificar que el usuario sea super_admin
        if ($request->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No tiene permisos para ver esta información'
            ], 403);
        }

        $query = EmpresaMinera::query();

        // Filtro por búsqueda
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('nombre', 'like', "%{$search}%")
                  ->orWhere('cuit', 'like', "%{$search}%")
                  ->orWhere('localidad', 'like', "%{$search}%");
            });
        }

        // Ordenamiento
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Paginación
        $perPage = $request->get('per_page', 15);
        $empresas = $query->paginate($perPage);

        return response()->json($empresas);
    }

    /**
     * Mostrar una empresa minera específica
     */
    public function show(Request $request, string $id)
    {
        try {
            $empresa = EmpresaMinera::findOrFail($id);

            // Super admin puede ver cualquier empresa
            // Admin de empresa y usuarios solo pueden ver su propia empresa
            if ($request->user()->rol !== 'super_admin' && $request->user()->empresa_minera_id !== $empresa->id) {
                return response()->json([
                    'message' => 'No tiene permiso para ver esta empresa'
                ], 403);
            }

            return response()->json($empresa);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Empresa minera no encontrada'
            ], 404);
        }
    }

    /**
     * Crear una nueva empresa minera (solo super_admin)
     */
    public function store(Request $request)
    {
        // Verificar que el usuario sea super_admin
        if ($request->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No tiene permisos para crear empresas mineras'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'nombre' => 'required|string|max:255',
            'cuit' => 'required|string|size:11|unique:empresas_mineras,cuit',
            'domicilio' => 'required|string|max:255',
            'localidad' => 'required|string|max:100',
            'telefono' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
        ], [
            'nombre.required' => 'El nombre de la empresa es obligatorio',
            'cuit.required' => 'El CUIT es obligatorio',
            'cuit.size' => 'El CUIT debe tener 11 dígitos',
            'cuit.unique' => 'Este CUIT ya está registrado',
            'domicilio.required' => 'El domicilio es obligatorio',
            'localidad.required' => 'La localidad es obligatoria',
            'email.email' => 'Debe proporcionar un email válido',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $empresa = EmpresaMinera::create($request->all());

            return response()->json([
                'message' => 'Empresa minera creada exitosamente',
                'data' => $empresa
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al crear la empresa minera',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar una empresa minera (solo super_admin o admin_empresa de esa empresa)
     */
    public function update(Request $request, string $id)
    {
        try {
            $empresa = EmpresaMinera::findOrFail($id);

            // Verificar permisos: super_admin o admin_empresa de esta empresa
            if ($request->user()->rol !== 'super_admin' && 
                !($request->user()->rol === 'admin_empresa' && $request->user()->empresa_minera_id === $empresa->id)) {
                return response()->json([
                    'message' => 'No tiene permiso para modificar esta empresa'
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'nombre' => 'sometimes|required|string|max:255',
                'cuit' => 'sometimes|required|string|size:11|unique:empresas_mineras,cuit,' . $id,
                'domicilio' => 'sometimes|required|string|max:255',
                'localidad' => 'sometimes|required|string|max:100',
                'telefono' => 'nullable|string|max:50',
                'email' => 'nullable|email|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $empresa->update($request->all());

            return response()->json([
                'message' => 'Empresa minera actualizada exitosamente',
                'data' => $empresa
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al actualizar la empresa minera',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Eliminar una empresa minera (solo super_admin)
     */
    public function destroy(Request $request, $id)
    {
        // Verificar que el usuario sea super_admin
        if ($request->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No tiene permisos para eliminar empresas mineras'
            ], 403);
        }

        try {
            $empresa = EmpresaMinera::findOrFail($id);
            $empresa->delete();
            
            return response()->json([
                'message' => 'Empresa minera eliminada correctamente'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al eliminar la empresa minera',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener estadísticas de una empresa minera
     */
    public function estadisticas(Request $request, $id)
    {
        try {
            $empresa = EmpresaMinera::findOrFail($id);

            // Verificar permisos
            if ($request->user()->rol !== 'super_admin' && $request->user()->empresa_minera_id !== $empresa->id) {
                return response()->json([
                    'message' => 'No tiene permiso para ver estadísticas de esta empresa'
                ], 403);
            }

            $estadisticas = [
                'usuarios' => $empresa->users()->count(),
                'proveedores' => $empresa->proveedoresLocales()->count(),
                'fichas_accion' => $empresa->fichasAccion()->count(),
                'politicas_contratacion' => $empresa->politicasContratacion()->count(),
                'capacitaciones' => $empresa->capacitaciones()->count(),
                'empleados' => $empresa->empleados()->count(),
            ];

            return response()->json([
                'empresa' => $empresa,
                'estadisticas' => $estadisticas
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al obtener estadísticas',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
