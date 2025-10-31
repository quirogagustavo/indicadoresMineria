<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\EmpresaMinera;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Listar todos los usuarios (solo super_admin)
     */
    public function index(Request $request)
    {
        // Verificar que sea super_admin
        if ($request->user()->rol !== 'super_admin') {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $query = User::with('empresaMinera');

        // Búsqueda
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'ILIKE', "%{$search}%")
                  ->orWhere('email', 'ILIKE', "%{$search}%");
            });
        }

        // Filtro por empresa
        if ($request->has('empresa_minera_id')) {
            $query->where('empresa_minera_id', $request->empresa_minera_id);
        }

        // Filtro por rol
        if ($request->has('rol')) {
            $query->where('rol', $request->rol);
        }

        $usuarios = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json($usuarios);
    }

    /**
     * Obtener un usuario específico
     */
    public function show($id, Request $request)
    {
        $user = User::with('empresaMinera')->find($id);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        // Solo super_admin puede ver cualquier usuario
        // Admin_empresa puede ver usuarios de su empresa
        // Usuarios pueden ver su propio perfil
        if ($request->user()->rol !== 'super_admin' && 
            $request->user()->empresa_minera_id !== $user->empresa_minera_id &&
            $request->user()->id !== $user->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        return response()->json($user);
    }

    /**
     * Crear un nuevo usuario (super_admin o admin_empresa)
     */
    public function store(Request $request)
    {
        // Solo super_admin y admin_empresa pueden crear usuarios
        if (!in_array($request->user()->rol, ['super_admin', 'admin_empresa'])) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'empresa_minera_id' => 'required|exists:empresas_mineras,id',
            'rol' => ['required', Rule::in(['super_admin', 'admin_empresa', 'usuario'])],
        ]);

        // Admin_empresa solo puede crear usuarios para su empresa
        if ($request->user()->rol === 'admin_empresa') {
            if ($validated['empresa_minera_id'] != $request->user()->empresa_minera_id) {
                return response()->json(['message' => 'Solo puedes crear usuarios para tu empresa'], 403);
            }
            // Admin_empresa no puede crear super_admin
            if ($validated['rol'] === 'super_admin') {
                return response()->json(['message' => 'No puedes crear super administradores'], 403);
            }
        }

        $validated['password'] = Hash::make($validated['password']);

        $user = User::create($validated);

        return response()->json($user->load('empresaMinera'), 201);
    }

    /**
     * Actualizar usuario (vincular con empresa, cambiar rol)
     */
    public function update(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        // Solo super_admin puede actualizar cualquier usuario
        // Admin_empresa puede actualizar usuarios de su empresa
        if ($request->user()->rol !== 'super_admin' && 
            $request->user()->empresa_minera_id !== $user->empresa_minera_id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => ['sometimes', 'email', Rule::unique('users')->ignore($user->id)],
            'password' => 'sometimes|string|min:6',
            'empresa_minera_id' => 'sometimes|exists:empresas_mineras,id',
            'rol' => ['sometimes', Rule::in(['super_admin', 'admin_empresa', 'usuario'])],
        ]);

        // Admin_empresa no puede cambiar ciertos campos
        if ($request->user()->rol === 'admin_empresa') {
            // No puede cambiar la empresa
            if (isset($validated['empresa_minera_id']) && 
                $validated['empresa_minera_id'] != $request->user()->empresa_minera_id) {
                return response()->json(['message' => 'No puedes transferir usuarios a otra empresa'], 403);
            }
            // No puede crear super_admin
            if (isset($validated['rol']) && $validated['rol'] === 'super_admin') {
                return response()->json(['message' => 'No puedes asignar rol de super administrador'], 403);
            }
        }

        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }

        $user->update($validated);

        return response()->json($user->fresh('empresaMinera'));
    }

    /**
     * Eliminar usuario
     */
    public function destroy($id, Request $request)
    {
        // Solo super_admin puede eliminar usuarios
        if ($request->user()->rol !== 'super_admin') {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        // No permitir eliminar el propio usuario
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'No puedes eliminar tu propio usuario'], 400);
        }

        $user->delete();

        return response()->json(['message' => 'Usuario eliminado correctamente']);
    }

    /**
     * Vincular/desvincular usuario con empresa (super_admin)
     */
    public function vincularEmpresa(Request $request, $id)
    {
        // Solo super_admin puede vincular/desvincular
        if ($request->user()->rol !== 'super_admin') {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $validated = $request->validate([
            'empresa_minera_id' => 'required|exists:empresas_mineras,id',
            'rol' => ['sometimes', Rule::in(['super_admin', 'admin_empresa', 'usuario'])],
        ]);

        $user->empresa_minera_id = $validated['empresa_minera_id'];
        
        if (isset($validated['rol'])) {
            $user->rol = $validated['rol'];
        }

        $user->save();

        return response()->json([
            'message' => 'Usuario vinculado correctamente',
            'user' => $user->fresh('empresaMinera')
        ]);
    }

    /**
     * Listar usuarios de una empresa específica
     */
    public function porEmpresa($empresaId, Request $request)
    {
        $empresa = EmpresaMinera::find($empresaId);

        if (!$empresa) {
            return response()->json(['message' => 'Empresa no encontrada'], 404);
        }

        // Verificar permisos
        if ($request->user()->rol !== 'super_admin' && 
            $request->user()->empresa_minera_id != $empresaId) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $usuarios = User::where('empresa_minera_id', $empresaId)
            ->orderBy('name')
            ->get();

        return response()->json($usuarios);
    }
}
