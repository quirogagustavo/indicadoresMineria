# Solución: Middleware de Empresa Activa

## Problema Detectado

El usuario `juan@sanjorge.com` de la empresa "Minera San Ignacio S.A." (estado: `pendiente_aprobacion`) podía acceder al sistema y registrar información de proveedores, cuando NO debería tener acceso hasta que su empresa sea aprobada por el super admin.

## Causa Raíz

El middleware `EmpresaActivaMiddleware` existía y funcionaba correctamente, pero **NO estaba siendo aplicado a las rutas protegidas**. Las rutas solo tenían el middleware `auth:sanctum` que verifica autenticación, pero no verificaba el estado de la empresa.

## Solución Implementada

### 1. Registro del Middleware (bootstrap/app.php)

Se registró el middleware con un alias para poder usarlo en las rutas:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'empresa.activa' => \App\Http\Middleware\EmpresaActivaMiddleware::class,
    ]);
})
```

### 2. Aplicación a Rutas Protegidas (routes/api.php)

Se aplicó el middleware `empresa.activa` a todas las rutas que requieren que la empresa esté aprobada:

#### Rutas con Middleware Completo (auth + empresa.activa)
- **Proveedores Locales**: Todas las operaciones (GET, POST, PUT, DELETE)
- **Fichas de Acción**: Todas las operaciones
- **Políticas de Contratación**: Todas las operaciones
- **Capacitaciones**: Todas las operaciones
- **Empleados**: Todas las operaciones

```php
Route::middleware(['auth:sanctum', 'empresa.activa'])->prefix('proveedores-locales')->group(function () {
    // Todas las rutas...
});
```

#### Rutas con Middleware Parcial (escritura solamente)
- **Empresas Mineras**: Solo operaciones de escritura (POST, PUT, DELETE)
- **Usuarios**: Solo operaciones de escritura (POST, PUT, DELETE)

Las operaciones de lectura (GET) están disponibles sin verificación de estado para permitir consultas.

```php
Route::middleware('auth:sanctum')->prefix('empresas-mineras')->group(function () {
    // GET sin restricción
    Route::get('/', [EmpresaMineraController::class, 'index']);
    
    // POST, PUT, DELETE con restricción de empresa activa
    Route::middleware('empresa.activa')->group(function () {
        Route::post('/', [EmpresaMineraController::class, 'store']);
        // ...
    });
});
```

### 3. Mejora del Manejo de Errores en Frontend

Se actualizaron los componentes para mostrar mensajes específicos cuando se recibe un error 403 por empresa no activa:

#### ProveedorList.jsx

**Función `loadProveedores()`:**
```javascript
catch (error) {
  // Verificar si es error de empresa no activa
  if (error.estado_empresa) {
    const mensajes = {
      'pendiente_aprobacion': 'Su empresa está pendiente de aprobación...',
      'rechazado': 'Su empresa fue rechazada...',
      'suspendido': 'Su empresa está suspendida...'
    };
    alert(mensajes[error.estado_empresa] || error.message);
  }
}
```

**Función `handleDelete()`:**
Similar manejo de errores específicos para cuando se intenta eliminar.

#### ProveedorForm.jsx

**Función `handleSubmit()`:**
```javascript
catch (error) {
  // Verificar si es error de empresa no activa
  if (error.estado_empresa) {
    const mensajes = {
      'pendiente_aprobacion': 'Su empresa está pendiente de aprobación. No puede registrar proveedores...',
      // ...
    };
    alert(mensajes[error.estado_empresa] || error.message);
  }
}
```

## Archivos Modificados

1. **backend/bootstrap/app.php** - Registro del middleware
2. **backend/routes/api.php** - Aplicación del middleware a rutas protegidas
3. **frontend/src/components/ProveedorList.jsx** - Manejo de errores 403
4. **frontend/src/components/ProveedorForm.jsx** - Manejo de errores 403

## Comportamiento Actual

### Usuario con Empresa Pendiente (juan@sanjorge.com)

✅ **Puede hacer:**
- Login exitoso
- Ver su información de perfil (`/api/me`)
- Consultar información pública (localidades, rubros, etc.)

❌ **NO puede hacer:**
- Listar proveedores (`GET /api/proveedores-locales`)
- Crear proveedores (`POST /api/proveedores-locales`)
- Actualizar proveedores (`PUT /api/proveedores-locales/{id}`)
- Eliminar proveedores (`DELETE /api/proveedores-locales/{id}`)
- Cualquier operación en: fichas de acción, políticas, capacitaciones, empleados

**Mensaje mostrado:**
```
Su empresa está pendiente de aprobación. Por favor aguarde la verificación por parte del administrador.
```

### Usuario Super Admin (admin@sistema.com)

✅ **Puede hacer TODO:**
- El middleware detecta `rol === 'super_admin'` y bypasea todas las validaciones
- Acceso completo a todas las rutas, incluyendo verificación de empresas

### Usuario con Empresa Aprobada

✅ **Puede hacer TODO:**
- Una vez que el super admin aprueba la empresa, el estado cambia a `activo`
- El middleware permite el acceso a todas las rutas
- Operaciones normales en todos los módulos

## Respuestas HTTP del Middleware

### Empresa Pendiente (HTTP 403)
```json
{
  "message": "Su empresa está pendiente de aprobación. Recibirá un email cuando sea activada.",
  "estado_empresa": "pendiente_aprobacion",
  "info": "Por favor aguarde la verificación por parte del administrador."
}
```

### Empresa Rechazada (HTTP 403)
```json
{
  "message": "Su empresa fue rechazada. Contacte al administrador para más información.",
  "estado_empresa": "rechazado",
  "notas": "Razón del rechazo proporcionada por el admin"
}
```

### Empresa Suspendida (HTTP 403)
```json
{
  "message": "Su empresa está suspendida. Contacte al administrador.",
  "estado_empresa": "suspendido",
  "notas": "Razón de la suspensión"
}
```

## Testing

### Verificar que el Middleware Funciona

```bash
# 1. Verificar estado de empresa
cd backend
php artisan tinker

$empresa = EmpresaMinera::where('razon_social', 'Minera San Ignacio S.A.')->first();
echo $empresa->estado; // Debería mostrar: pendiente_aprobacion

# 2. Intentar acceso con Postman/curl
# Login
curl -X POST http://localhost:8001/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan@sanjorge.com","password":"PASSWORD"}'

# Intentar listar proveedores (debería fallar con 403)
curl -X GET http://localhost:8001/api/proveedores-locales \
  -H "Authorization: Bearer TOKEN_OBTENIDO"

# Resultado esperado: HTTP 403 con mensaje de empresa pendiente
```

### Aprobar Empresa y Verificar Acceso

```bash
# 3. Login como super_admin
curl -X POST http://localhost:8001/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sistema.com","password":"admin123"}'

# 4. Aprobar empresa
curl -X POST http://localhost:8001/api/verificacion/EMPRESA_ID/aprobar \
  -H "Authorization: Bearer SUPER_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"notas":"Empresa verificada"}'

# 5. Repetir intento de listar proveedores con usuario juan@sanjorge.com
# Resultado esperado: HTTP 200 con lista de proveedores
```

## Flujo Completo de Uso

1. **Registro de Empresa** → Estado automático: `pendiente_aprobacion`
2. **Intentos de Acceso** → Bloqueados con mensaje claro
3. **Super Admin Aprueba** → Estado cambia a `activo`
4. **Acceso Habilitado** → Usuario puede usar el sistema normalmente
5. **(Opcional) Suspensión** → Super admin puede suspender empresa y acceso se bloquea inmediatamente

## Ventajas de la Solución

✅ **Seguridad**: Previene fraude al requerir aprobación manual
✅ **Mensajes Claros**: Usuario sabe exactamente por qué no puede acceder
✅ **Granular**: Super admin puede aprobar, rechazar, suspender y reactivar
✅ **Inmediato**: Cambio de estado afecta en el próximo request
✅ **Flexible**: Algunas rutas (GET) pueden ser accesibles sin estado activo
✅ **Trazable**: Registra quién aprobó y cuándo (`aprobado_por`, `fecha_aprobacion`)

## Mejoras Futuras

1. **Notificaciones por Email**: Enviar email cuando empresa es aprobada/rechazada
2. **Dashboard de Estado**: Mostrar banner en frontend cuando empresa está pendiente
3. **Historial de Estados**: Registrar todos los cambios de estado en tabla separada
4. **Tiempo de Espera**: Mostrar tiempo estimado de aprobación
5. **Documentación Requerida**: Lista de documentos necesarios para aprobación
