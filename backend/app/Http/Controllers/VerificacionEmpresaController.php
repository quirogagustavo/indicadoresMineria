<?php

namespace App\Http\Controllers;

use App\Models\EmpresaMinera;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class VerificacionEmpresaController extends Controller
{
    /**
     * Listar empresas pendientes de aprobación
     * Solo accesible para super_admin
     */
    public function pendientes()
    {
        // Verificar que el usuario sea super_admin
        if (auth()->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No autorizado. Solo super admins pueden acceder.'
            ], 403);
        }

        $empresas = EmpresaMinera::where('estado', 'pendiente_aprobacion')
            ->with(['users' => function($query) {
                $query->select('id', 'name', 'email', 'empresa_minera_id', 'created_at');
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($empresas);
    }

    /**
     * Listar todas las empresas con su estado
     */
    public function index()
    {
        // Verificar que el usuario sea super_admin
        if (auth()->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No autorizado. Solo super admins pueden acceder.'
            ], 403);
        }

        $empresas = EmpresaMinera::with(['users', 'aprobador'])
            ->orderBy('estado')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($empresas);
    }

    /**
     * Aprobar una empresa
     */
    public function aprobar(Request $request, $id)
    {
        // Verificar que el usuario sea super_admin
        if (auth()->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No autorizado. Solo super admins pueden aprobar empresas.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'notas' => 'nullable|string|max:1000'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        $empresa = EmpresaMinera::findOrFail($id);

        // Verificar que la empresa esté pendiente
        if (!$empresa->isPendiente()) {
            return response()->json([
                'message' => 'La empresa no está en estado pendiente',
                'estado_actual' => $empresa->estado
            ], 400);
        }

        DB::beginTransaction();
        try {
            // Actualizar estado de la empresa
            $empresa->update([
                'estado' => 'activo',
                'fecha_aprobacion' => now(),
                'aprobado_por' => auth()->id(),
                'notas_verificacion' => $request->notas ?? 'Empresa aprobada correctamente'
            ]);

            // Asegurarse que los usuarios tengan rol admin_empresa
            $empresa->users()->update(['rol' => 'admin_empresa']);

            DB::commit();

            // Cargar relaciones para la respuesta
            $empresa->load(['users', 'aprobador']);

            return response()->json([
                'message' => 'Empresa aprobada exitosamente',
                'empresa' => $empresa
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Error al aprobar la empresa',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Rechazar una empresa
     */
    public function rechazar(Request $request, $id)
    {
        // Verificar que el usuario sea super_admin
        if (auth()->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No autorizado. Solo super admins pueden rechazar empresas.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'motivo' => 'required|string|min:10|max:1000'
        ], [
            'motivo.required' => 'Debe especificar el motivo del rechazo',
            'motivo.min' => 'El motivo debe tener al menos 10 caracteres',
            'motivo.max' => 'El motivo no puede exceder 1000 caracteres'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        $empresa = EmpresaMinera::findOrFail($id);

        // Verificar que la empresa esté pendiente
        if (!$empresa->isPendiente()) {
            return response()->json([
                'message' => 'La empresa no está en estado pendiente',
                'estado_actual' => $empresa->estado
            ], 400);
        }

        DB::beginTransaction();
        try {
            // Actualizar estado a rechazado (no eliminar, mantener registro)
            $empresa->update([
                'estado' => 'rechazado',
                'notas_verificacion' => $request->motivo,
                'aprobado_por' => auth()->id(), // Quien rechazó
            ]);

            // TODO: Enviar email al usuario notificando el rechazo
            // Mail::to($empresa->users->first()->email)->send(new EmpresaRechazada($empresa, $request->motivo));

            DB::commit();

            $empresa->load(['users', 'aprobador']);

            return response()->json([
                'message' => 'Empresa rechazada',
                'empresa' => $empresa
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Error al rechazar la empresa',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Suspender una empresa activa
     */
    public function suspender(Request $request, $id)
    {
        // Verificar que el usuario sea super_admin
        if (auth()->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No autorizado.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'motivo' => 'required|string|min:10|max:1000'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        $empresa = EmpresaMinera::findOrFail($id);

        if (!$empresa->isActiva()) {
            return response()->json([
                'message' => 'Solo se pueden suspender empresas activas',
                'estado_actual' => $empresa->estado
            ], 400);
        }

        $empresa->update([
            'estado' => 'suspendido',
            'notas_verificacion' => $request->motivo,
        ]);

        return response()->json([
            'message' => 'Empresa suspendida',
            'empresa' => $empresa
        ]);
    }

    /**
     * Reactivar una empresa suspendida
     */
    public function reactivar(Request $request, $id)
    {
        // Verificar que el usuario sea super_admin
        if (auth()->user()->rol !== 'super_admin') {
            return response()->json([
                'message' => 'No autorizado.'
            ], 403);
        }

        $empresa = EmpresaMinera::findOrFail($id);

        if (!$empresa->isSuspendida()) {
            return response()->json([
                'message' => 'Solo se pueden reactivar empresas suspendidas',
                'estado_actual' => $empresa->estado
            ], 400);
        }

        $empresa->update([
            'estado' => 'activo',
            'notas_verificacion' => $request->notas ?? 'Empresa reactivada',
        ]);

        return response()->json([
            'message' => 'Empresa reactivada',
            'empresa' => $empresa
        ]);
    }
}
