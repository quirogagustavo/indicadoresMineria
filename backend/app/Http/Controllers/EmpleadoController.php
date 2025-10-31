<?php

namespace App\Http\Controllers;

use App\Models\Empleado;
use Illuminate\Http\Request;

class EmpleadoController extends Controller
{
    public function index(Request $request)
    {
        $empleados = Empleado::where('empresa_minera_id', $request->user()->empresa_minera_id)
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json($empleados);
    }

    public function show($id, Request $request)
    {
        $empleado = Empleado::find($id);

        if (!$empleado) {
            return response()->json(['message' => 'Empleado no encontrado'], 404);
        }

        if ($empleado->empresa_minera_id !== $request->user()->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        return response()->json($empleado);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'dni' => 'required|string|max:20',
            'cuil' => 'required|string|max:20',
            'direccion' => 'required|string|max:255',
            'codigo_postal' => 'required|string|max:20',
            'origen_empleado' => 'required|in:Empleado Local de la Comunidad,Empleado Local de la Provincia de San Juan,Empleado del Resto de Argentina,Empleado Extranjero',
            'genero' => 'required|in:Femenino,Masculino,Otro',
            'nivel_educativo' => 'required|in:Sin instrucción formal - Primaria incompleta,Primaria completa,Secundaria incompleta,Secundaria completa,Terciario incompleto,Terciario completo,Universitario incompleto,Universitario completo (grado),Posgrado incompleto (especialización\, maestría\, doctorado),Posgrado completo (especialización\, maestría\, doctorado)',
            'jerarquia_empresa' => 'required|in:Operarias,Personal técnico - profesional no jerárquico,Administrativo,Personal jerárquico'
        ]);

        $validated['user_id'] = $request->user()->id;
        $validated['empresa_minera_id'] = $request->user()->empresa_minera_id;

        $empleado = Empleado::create($validated);

        return response()->json($empleado, 201);
    }

    public function update(Request $request, $id)
    {
        $empleado = Empleado::find($id);

        if (!$empleado) {
            return response()->json(['message' => 'Empleado no encontrado'], 404);
        }

        if ($empleado->empresa_minera_id !== $request->user()->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'dni' => 'required|string|max:20',
            'cuil' => 'required|string|max:20',
            'direccion' => 'required|string|max:255',
            'codigo_postal' => 'required|string|max:20',
            'origen_empleado' => 'required|in:Empleado Local de la Comunidad,Empleado Local de la Provincia de San Juan,Empleado del Resto de Argentina,Empleado Extranjero',
            'genero' => 'required|in:Femenino,Masculino,Otro',
            'nivel_educativo' => 'required|in:Sin instrucción formal - Primaria incompleta,Primaria completa,Secundaria incompleta,Secundaria completa,Terciario incompleto,Terciario completo,Universitario incompleto,Universitario completo (grado),Posgrado incompleto (especialización\, maestría\, doctorado),Posgrado completo (especialización\, maestría\, doctorado)',
            'jerarquia_empresa' => 'required|in:Operarias,Personal técnico - profesional no jerárquico,Administrativo,Personal jerárquico'
        ]);

        $empleado->update($validated);

        return response()->json($empleado);
    }

    public function destroy($id, Request $request)
    {
        $empleado = Empleado::find($id);

        if (!$empleado) {
            return response()->json(['message' => 'Empleado no encontrado'], 404);
        }

        if ($empleado->empresa_minera_id !== $request->user()->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $empleado->delete();

        return response()->json(['message' => 'Empleado eliminado correctamente']);
    }
}
