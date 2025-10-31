<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\EmpresaMinera;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    /**
     * Registro de nuevo usuario
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6|confirmed',
            'empresa_minera_id' => 'required|exists:empresas_mineras,id',
            'rol' => 'sometimes|in:admin_empresa,usuario',
        ], [
            'name.required' => 'El nombre es obligatorio',
            'email.required' => 'El email es obligatorio',
            'email.email' => 'Debe proporcionar un email válido',
            'email.unique' => 'Este email ya está registrado',
            'password.required' => 'La contraseña es obligatoria',
            'password.min' => 'La contraseña debe tener al menos 6 caracteres',
            'password.confirmed' => 'Las contraseñas no coinciden',
            'empresa_minera_id.required' => 'Debe seleccionar una empresa minera',
            'empresa_minera_id.exists' => 'La empresa minera seleccionada no existe',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'empresa_minera_id' => $request->empresa_minera_id,
                'rol' => $request->rol ?? 'usuario',
            ]);

            $token = $user->createToken('auth_token')->plainTextToken;

            // Cargar la relación con empresa_minera
            $user->load('empresaMinera');

            return response()->json([
                'message' => 'Usuario registrado exitosamente',
                'user' => $user,
                'token' => $token,
                'token_type' => 'Bearer'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al registrar usuario',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Login de usuario
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required',
        ], [
            'email.required' => 'El email es obligatorio',
            'email.email' => 'Debe proporcionar un email válido',
            'password.required' => 'La contraseña es obligatoria',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json([
                'message' => 'Credenciales incorrectas'
            ], 401);
        }

        $user = User::where('email', $request->email)->with('empresaMinera')->firstOrFail();
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login exitoso',
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer'
        ], 200);
    }

    /**
     * Logout de usuario
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sesión cerrada exitosamente'
        ], 200);
    }

    /**
     * Obtener usuario autenticado
     */
    public function me(Request $request)
    {
        // Carga la relación empresaMinera
        $user = $request->user()->load('empresaMinera');
        
        return response()->json([
            'user' => $user
        ]);
    }

    /**
     * Registro de usuario con creación de empresa minera
     * Permite que un nuevo usuario se registre creando su propia empresa
     */
    public function registerWithCompany(Request $request)
    {
        // Validar los datos del usuario y de la empresa
        $validator = Validator::make($request->all(), [
            // Datos del usuario
            'user.name' => 'required|string|max:255',
            'user.email' => 'required|string|email|max:255|unique:users,email',
            'user.password' => 'required|string|min:6|confirmed',
            
            // Datos de la empresa
            'empresa.nombre' => 'required|string|max:255',
            'empresa.cuit' => 'required|string|size:11|unique:empresas_mineras,cuit',
            'empresa.domicilio' => 'nullable|string|max:255',
            'empresa.localidad' => 'nullable|string|max:100',
            'empresa.telefono' => 'nullable|string|max:50',
            'empresa.email' => 'nullable|string|email|max:255',
        ], [
            // Mensajes personalizados
            'user.name.required' => 'El nombre es obligatorio',
            'user.email.required' => 'El email es obligatorio',
            'user.email.email' => 'El email debe ser válido',
            'user.email.unique' => 'Este email ya está registrado',
            'user.password.required' => 'La contraseña es obligatoria',
            'user.password.min' => 'La contraseña debe tener al menos 6 caracteres',
            'user.password.confirmed' => 'Las contraseñas no coinciden',
            'empresa.nombre.required' => 'El nombre de la empresa es obligatorio',
            'empresa.cuit.required' => 'El CUIT es obligatorio',
            'empresa.cuit.size' => 'El CUIT debe tener 11 dígitos',
            'empresa.cuit.unique' => 'Esta empresa ya está registrada',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            // Usar transacción para asegurar que ambas operaciones se completen o ninguna
            DB::beginTransaction();

            // Crear la empresa minera
            $empresa = EmpresaMinera::create([
                'nombre' => $request->input('empresa.nombre'),
                'cuit' => $request->input('empresa.cuit'),
                'domicilio' => $request->input('empresa.domicilio'),
                'localidad' => $request->input('empresa.localidad'),
                'telefono' => $request->input('empresa.telefono'),
                'email' => $request->input('empresa.email'),
                'estado' => 'pendiente_aprobacion', // Estado inicial pendiente
            ]);

            // Crear el usuario vinculado a la empresa con rol de admin_empresa
            $user = User::create([
                'name' => $request->input('user.name'),
                'email' => $request->input('user.email'),
                'password' => Hash::make($request->input('user.password')),
                'empresa_minera_id' => $empresa->id,
                'rol' => 'admin_empresa', // Automáticamente es administrador de su empresa
            ]);

            // Cargar la relación de empresa en el usuario
            $user->load('empresaMinera');

            // Crear token de autenticación
            $token = $user->createToken('auth_token')->plainTextToken;

            DB::commit();

            return response()->json([
                'message' => 'Registro exitoso. Su empresa está en proceso de verificación.',
                'empresa' => $empresa,
                'user' => $user,
                'access_token' => $token,
                'token_type' => 'Bearer',
                'estado_empresa' => 'pendiente_aprobacion',
                'info' => 'Recibirá un email cuando su empresa sea aprobada (1-3 días hábiles).'
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'message' => 'Error al crear la empresa y el usuario',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
