<?php

namespace App\Http\Controllers;

use App\Models\Capacitacion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CapacitacionController extends Controller
{
    public function index(Request $request)
    {
        $capacitaciones = Capacitacion::where('empresa_minera_id', $request->user()->empresa_minera_id)
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json($capacitaciones);
    }

    public function show($id, Request $request)
    {
        $capacitacion = Capacitacion::find($id);

        if (!$capacitacion) {
            return response()->json(['message' => 'Capacitación no encontrada'], 404);
        }

        if ($capacitacion->empresa_minera_id !== $request->user()->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        return response()->json($capacitacion);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'tematica' => 'required|string|max:255',
            'cantidad_asistentes' => 'required|integer|min:1',
            'horas_capacitacion' => 'required|numeric|min:0',
            'tipo_capacitacion' => 'required|in:Obligatoria por norma,Mejora de capacidades',
            'impartida_por' => 'required|in:Personal interno,Instituciones educativas,Consultores independientes',
            'genera_certificacion' => 'required|boolean',
            'archivo_adjunto' => 'nullable|file|mimes:pdf,doc,docx,xls,xlsx|max:10240',
            'plan_12_meses' => 'required|boolean',
            'acreditacion_oficial' => 'required|boolean'
        ]);

        $validated['user_id'] = $request->user()->id;
        $validated['empresa_minera_id'] = $request->user()->empresa_minera_id;

        // Manejo del archivo adjunto
        if ($request->hasFile('archivo_adjunto')) {
            $file = $request->file('archivo_adjunto');
            $filename = time() . '_' . $file->getClientOriginalName();
            $path = $file->storeAs('capacitaciones', $filename, 'public');
            $validated['archivo_adjunto'] = $path;
        }

        $capacitacion = Capacitacion::create($validated);

        return response()->json($capacitacion, 201);
    }

    public function update(Request $request, $id)
    {
        $capacitacion = Capacitacion::find($id);

        if (!$capacitacion) {
            return response()->json(['message' => 'Capacitación no encontrada'], 404);
        }

        if ($capacitacion->empresa_minera_id !== $request->user()->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'tematica' => 'required|string|max:255',
            'cantidad_asistentes' => 'required|integer|min:1',
            'horas_capacitacion' => 'required|numeric|min:0',
            'tipo_capacitacion' => 'required|in:Obligatoria por norma,Mejora de capacidades',
            'impartida_por' => 'required|in:Personal interno,Instituciones educativas,Consultores independientes',
            'genera_certificacion' => 'required|boolean',
            'archivo_adjunto' => 'nullable|file|mimes:pdf,doc,docx,xls,xlsx|max:10240',
            'plan_12_meses' => 'required|boolean',
            'acreditacion_oficial' => 'required|boolean'
        ]);

        // Manejo del archivo adjunto
        if ($request->hasFile('archivo_adjunto')) {
            // Eliminar archivo anterior si existe
            if ($capacitacion->archivo_adjunto) {
                Storage::disk('public')->delete($capacitacion->archivo_adjunto);
            }

            $file = $request->file('archivo_adjunto');
            $filename = time() . '_' . $file->getClientOriginalName();
            $path = $file->storeAs('capacitaciones', $filename, 'public');
            $validated['archivo_adjunto'] = $path;
        }

        $capacitacion->update($validated);

        return response()->json($capacitacion);
    }

    public function destroy($id, Request $request)
    {
        $capacitacion = Capacitacion::find($id);

        if (!$capacitacion) {
            return response()->json(['message' => 'Capacitación no encontrada'], 404);
        }

        if ($capacitacion->empresa_minera_id !== $request->user()->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        // Eliminar archivo adjunto si existe
        if ($capacitacion->archivo_adjunto) {
            Storage::disk('public')->delete($capacitacion->archivo_adjunto);
        }

        $capacitacion->delete();

        return response()->json(['message' => 'Capacitación eliminada correctamente']);
    }

    public function descargarArchivo($id, Request $request)
    {
        $capacitacion = Capacitacion::find($id);

        if (!$capacitacion) {
            return response()->json(['message' => 'Capacitación no encontrada'], 404);
        }

        if ($capacitacion->empresa_minera_id !== $request->user()->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        if (!$capacitacion->archivo_adjunto) {
            return response()->json(['message' => 'No hay archivo adjunto'], 404);
        }

        $filePath = storage_path('app/public/' . $capacitacion->archivo_adjunto);

        if (!file_exists($filePath)) {
            return response()->json(['message' => 'Archivo no encontrado'], 404);
        }

        return response()->download($filePath);
    }
}
