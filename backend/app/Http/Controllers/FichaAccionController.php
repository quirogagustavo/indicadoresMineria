<?php

namespace App\Http\Controllers;

use App\Models\FichaAccion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FichaAccionController extends Controller
{
    /**
     * Listar todas las fichas de acción del usuario autenticado
     */
    public function index(Request $request)
    {
        $query = FichaAccion::with('user:id,name,email');

        // Filtrar por empresa_minera_id del usuario autenticado
        if ($request->user()) {
            $query->where('empresa_minera_id', $request->user()->empresa_minera_id);
        }

        // Filtro por título
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('titulo', 'like', "%{$search}%")
                  ->orWhere('area_responsable', 'like', "%{$search}%")
                  ->orWhere('responsable_nombre', 'like', "%{$search}%");
            });
        }

        // Ordenamiento
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Paginación
        $perPage = $request->get('per_page', 15);
        $fichas = $query->paginate($perPage);

        return response()->json($fichas);
    }

    /**
     * Crear una nueva ficha de acción
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'titulo' => 'required|string|max:255',
            'rubro' => 'required|string|in:Servicios,Bienes',
            'actividad' => 'required|string|max:255',
            'area_responsable' => 'required|string|max:255',
            'responsable_nombre' => 'required|string|max:255',
            'responsable_cargo' => 'required|string|max:255',
            'responsable_email' => 'required|email|max:255',
            'responsable_telefono' => 'required|string|max:50',
            'descripcion' => 'required|string',
            'tiempo_ejecucion_meses' => 'required|integer|min:1',
            'fecha_inicio' => 'nullable|date',
            'fecha_fin' => 'nullable|date|after_or_equal:fecha_inicio',
            'metas_resultados' => 'required|string',
            'presupuesto_estimado' => 'required|numeric|min:0',
            'riesgos' => 'nullable|string',
        ], [
            'titulo.required' => 'El título es obligatorio',
            'rubro.required' => 'El rubro es obligatorio',
            'rubro.in' => 'El rubro debe ser Servicios o Bienes',
            'actividad.required' => 'La actividad es obligatoria',
            'area_responsable.required' => 'El área responsable es obligatoria',
            'responsable_nombre.required' => 'El nombre del responsable es obligatorio',
            'responsable_cargo.required' => 'El cargo del responsable es obligatorio',
            'responsable_email.required' => 'El email del responsable es obligatorio',
            'responsable_email.email' => 'El email debe ser válido',
            'responsable_telefono.required' => 'El teléfono del responsable es obligatorio',
            'descripcion.required' => 'La descripción es obligatoria',
            'tiempo_ejecucion_meses.required' => 'El tiempo de ejecución es obligatorio',
            'tiempo_ejecucion_meses.min' => 'El tiempo de ejecución debe ser al menos 1 mes',
            'fecha_fin.after_or_equal' => 'La fecha de fin debe ser posterior o igual a la fecha de inicio',
            'metas_resultados.required' => 'Las metas y resultados esperados son obligatorios',
            'presupuesto_estimado.required' => 'El presupuesto estimado es obligatorio',
            'presupuesto_estimado.min' => 'El presupuesto debe ser mayor o igual a cero',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $data = $request->all();
            $data['user_id'] = $request->user()->id;
            $data['empresa_minera_id'] = $request->user()->empresa_minera_id;
            
            $ficha = FichaAccion::create($data);

            return response()->json([
                'message' => 'Ficha de acción creada exitosamente',
                'data' => $ficha
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al crear la ficha de acción',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener una ficha de acción por ID
     */
    public function show(Request $request, string $id)
    {
        try {
            $ficha = FichaAccion::with('user:id,name,email')->findOrFail($id);
            
            // Verificar que la ficha pertenezca a la empresa del usuario
            if ($ficha->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para ver esta ficha de acción'
                ], 403);
            }
            
            return response()->json($ficha);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Ficha de acción no encontrada'
            ], 404);
        }
    }

    /**
     * Actualizar una ficha de acción
     */
    public function update(Request $request, string $id)
    {
        try {
            $ficha = FichaAccion::findOrFail($id);

            // Verificar que la ficha pertenezca a la empresa del usuario
            if ($ficha->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para modificar esta ficha'
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'titulo' => 'sometimes|required|string|max:255',
                'rubro' => 'sometimes|required|string|in:Servicios,Bienes',
                'actividad' => 'sometimes|required|string|max:255',
                'area_responsable' => 'sometimes|required|string|max:255',
                'responsable_nombre' => 'sometimes|required|string|max:255',
                'responsable_cargo' => 'sometimes|required|string|max:255',
                'responsable_email' => 'sometimes|required|email|max:255',
                'responsable_telefono' => 'sometimes|required|string|max:50',
                'descripcion' => 'sometimes|required|string',
                'tiempo_ejecucion_meses' => 'sometimes|required|integer|min:1',
                'fecha_inicio' => 'nullable|date',
                'fecha_fin' => 'nullable|date|after_or_equal:fecha_inicio',
                'metas_resultados' => 'sometimes|required|string',
                'presupuesto_estimado' => 'sometimes|required|numeric|min:0',
                'riesgos' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $ficha->update($request->all());

            return response()->json([
                'message' => 'Ficha de acción actualizada exitosamente',
                'data' => $ficha
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al actualizar la ficha de acción',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Eliminar una ficha de acción
     */
    public function destroy(Request $request, $id)
    {
        try {
            $ficha = FichaAccion::findOrFail($id);

            // Verificar que la ficha pertenezca a la empresa del usuario
            if ($ficha->empresa_minera_id !== $request->user()->empresa_minera_id) {
                return response()->json([
                    'message' => 'No tiene permiso para eliminar esta ficha'
                ], 403);
            }

            $ficha->delete();
            
            return response()->json([
                'message' => 'Ficha de acción eliminada correctamente'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al eliminar la ficha de acción',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener rubros económicos disponibles
     */
    public function rubrosEconomicos()
    {
        return response()->json(FichaAccion::getRubrosEconomicos());
    }

    /**
     * Importar fichas de acción desde CSV
     */
    public function importarCSV(Request $request)
    {
        try {
            $request->validate([
                'file' => 'required|file|mimes:csv,txt|max:10240',
            ]);

            $file = $request->file('file');
            $path = $file->getRealPath();
            $data = array_map(function($line) {
                return str_getcsv($line, ',', '"');
            }, file($path));

            // Obtener encabezados
            $headers = array_shift($data);
            
            // Verificar que tenga los campos requeridos
            $requiredHeaders = ['titulo', 'rubro', 'actividad', 'area_responsable', 'responsable_nombre', 
                              'responsable_cargo', 'responsable_email', 'responsable_telefono', 'descripcion',
                              'tiempo_ejecucion_meses', 'fecha_inicio', 'fecha_fin', 'metas_resultados', 
                              'presupuesto_estimado'];
            
            foreach ($requiredHeaders as $required) {
                if (!in_array($required, $headers)) {
                    return response()->json([
                        'message' => "Falta la columna requerida: {$required}",
                    ], 422);
                }
            }

            $importados = 0;
            $errores = [];
            $userId = $request->user()->id;

            foreach ($data as $index => $row) {
                $fila = $index + 2; // +2 porque el índice empieza en 0 y la primera fila es el header
                
                // Saltar filas vacías
                if (empty(array_filter($row))) {
                    continue;
                }

                try {
                    $fichaData = [];
                    foreach ($headers as $i => $header) {
                        $fichaData[$header] = $row[$i] ?? null;
                    }

                    // Convertir presupuesto de formato argentino a decimal
                    if (isset($fichaData['presupuesto_estimado'])) {
                        $presupuesto = $fichaData['presupuesto_estimado'];
                        $presupuesto = str_replace('.', '', $presupuesto); // Eliminar puntos de miles
                        $presupuesto = str_replace(',', '.', $presupuesto); // Convertir coma decimal a punto
                        $fichaData['presupuesto_estimado'] = floatval($presupuesto);
                    }

                    // Validar datos
                    $validator = Validator::make($fichaData, [
                        'titulo' => 'required|string|max:255',
                        'rubro' => 'required|string|in:Servicios,Bienes',
                        'actividad' => 'required|string|max:255',
                        'area_responsable' => 'required|string|max:255',
                        'responsable_nombre' => 'required|string|max:255',
                        'responsable_cargo' => 'required|string|max:255',
                        'responsable_email' => 'required|email|max:255',
                        'responsable_telefono' => 'required|string|max:50',
                        'descripcion' => 'required|string',
                        'tiempo_ejecucion_meses' => 'required|integer|min:1',
                        'fecha_inicio' => 'nullable|date',
                        'fecha_fin' => 'nullable|date|after_or_equal:fecha_inicio',
                        'metas_resultados' => 'required|string',
                        'presupuesto_estimado' => 'required|numeric|min:0',
                        'riesgos' => 'nullable|string',
                    ]);

                    if ($validator->fails()) {
                        $errores[] = [
                            'fila' => $fila,
                            'errores' => $validator->errors()->all(),
                        ];
                        continue;
                    }

                    // Crear la ficha de acción
                    $fichaData['user_id'] = $userId;
                    FichaAccion::create($fichaData);
                    $importados++;

                } catch (\Exception $e) {
                    $errores[] = [
                        'fila' => $fila,
                        'errores' => [$e->getMessage()],
                    ];
                }
            }

            $mensaje = "Importación completada. {$importados} planes de acción importados.";
            if (count($errores) > 0) {
                $mensaje .= " " . count($errores) . " filas con errores.";
            }

            return response()->json([
                'message' => $mensaje,
                'importados' => $importados,
                'errores' => $errores,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al procesar el archivo CSV',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}

