<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EmpresaActivaMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        
        // Si es super_admin, no verificar estado de empresa
        if ($user && $user->rol === 'super_admin') {
            return $next($request);
        }
        
        // Verificar que el usuario tenga empresa
        if ($user && $user->empresaMinera) {
            // Si la empresa está pendiente de aprobación
            if ($user->empresaMinera->isPendiente()) {
                return response()->json([
                    'message' => 'Su empresa está pendiente de aprobación. Recibirá un email cuando sea activada.',
                    'estado_empresa' => 'pendiente_aprobacion',
                    'info' => 'Por favor aguarde la verificación por parte del administrador.'
                ], 403);
            }
            
            // Si la empresa fue rechazada
            if ($user->empresaMinera->isRechazada()) {
                return response()->json([
                    'message' => 'Su empresa fue rechazada. Contacte al administrador para más información.',
                    'estado_empresa' => 'rechazado',
                    'notas' => $user->empresaMinera->notas_verificacion
                ], 403);
            }
            
            // Si la empresa está suspendida
            if ($user->empresaMinera->isSuspendida()) {
                return response()->json([
                    'message' => 'Su empresa está suspendida. Contacte al administrador.',
                    'estado_empresa' => 'suspendido',
                    'notas' => $user->empresaMinera->notas_verificacion
                ], 403);
            }
        }
        
        return $next($request);
    }
}
