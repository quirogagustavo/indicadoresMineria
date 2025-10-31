<?php

namespace App\Http\Controllers;

use App\Models\PoliticaContratacion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PoliticaContratacionController extends Controller
{
    /**
     * Listar todas las políticas de contratación del usuario autenticado
     */
    public function index(Request $request)
    {
        $query = PoliticaContratacion::with('user:id,name,email');

        // Filtrar por empresa_minera_id del usuario autenticado
        if ($request->user()) {
            $query->where('empresa_minera_id', $request->user()->empresa_minera_id);
        }

        // Ordenamiento
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Paginación
        $perPage = $request->get('per_page', 15);
        $politicas = $query->paginate($perPage);

        return response()->json($politicas);
    }

    /**
     * Mostrar una política de contratación específica
     */
    public function show(Request $request, string $id)
    {
        try {
            $politica = PoliticaContratacion::findOrFail($id);

            // Verificar que la política pertenezca a la empresa del usuario
            if ($politica->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para ver esta política'
                ], 403);
            }

            return response()->json($politica);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Política de contratación no encontrada'
            ], 404);
        }
    }

    /**
     * Crear una nueva política de contratación
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'igualdad_genero' => 'required|boolean',
            'conciliacion_trabajo_familia' => 'required|boolean',
            'lucha_discriminacion' => 'required|boolean',
            'profesionalizacion_capacitacion' => 'required|boolean',
            'gestion_compliance' => 'required|boolean',
            'inclusion_zona_influencia' => 'required|boolean',
            'observaciones' => 'nullable|string',
        ], [
            'igualdad_genero.required' => 'Debe indicar si tiene políticas de igualdad de género',
            'conciliacion_trabajo_familia.required' => 'Debe indicar si tiene políticas de conciliación trabajo y familia',
            'lucha_discriminacion.required' => 'Debe indicar si tiene políticas de lucha contra la discriminación',
            'profesionalizacion_capacitacion.required' => 'Debe indicar si tiene políticas de profesionalización y capacitación',
            'gestion_compliance.required' => 'Debe indicar si tiene políticas de gestión y compliance',
            'inclusion_zona_influencia.required' => 'Debe indicar si tiene políticas de inclusión de zona de influencia',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $politica = new PoliticaContratacion($request->all());
            $politica->user_id = $request->user()->id;
            $politica->empresa_minera_id = $request->user()->empresa_minera_id;
            $politica->save();

            return response()->json([
                'message' => 'Política de contratación registrada exitosamente',
                'data' => $politica
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al crear la política de contratación',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar una política de contratación
     */
    public function update(Request $request, string $id)
    {
        try {
            $politica = PoliticaContratacion::findOrFail($id);

            // Verificar que la política pertenezca a la empresa del usuario
            if ($politica->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para modificar esta política'
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'igualdad_genero' => 'sometimes|required|boolean',
                'conciliacion_trabajo_familia' => 'sometimes|required|boolean',
                'lucha_discriminacion' => 'sometimes|required|boolean',
                'profesionalizacion_capacitacion' => 'sometimes|required|boolean',
                'gestion_compliance' => 'sometimes|required|boolean',
                'inclusion_zona_influencia' => 'sometimes|required|boolean',
                'observaciones' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $politica->update($request->all());

            return response()->json([
                'message' => 'Política de contratación actualizada exitosamente',
                'data' => $politica
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al actualizar la política de contratación',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Eliminar una política de contratación
     */
    public function destroy(Request $request, $id)
    {
        try {
            $politica = PoliticaContratacion::findOrFail($id);

            // Verificar que la política pertenezca a la empresa del usuario
            if ($politica->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para eliminar esta política'
                ], 403);
            }

            $politica->delete();
            
            return response()->json([
                'message' => 'Política de contratación eliminada correctamente'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al eliminar la política de contratación',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
