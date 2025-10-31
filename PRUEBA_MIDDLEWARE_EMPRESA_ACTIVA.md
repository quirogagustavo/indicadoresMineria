# Prueba de Middleware de Empresa Activa

## Problema Identificado

El usuario `juan@sanjorge.com` (empresa "Minera San Ignacio S.A.") podía registrar información de proveedores aunque su empresa estaba en estado `pendiente_aprobacion`.

## Solución Implementada

1. **Middleware `EmpresaActivaMiddleware`**: Ya existía pero no estaba aplicado a las rutas
2. **Registro del middleware**: Agregado en `bootstrap/app.php` con alias `empresa.activa`
3. **Aplicación a rutas**: Agregado el middleware a todas las rutas que modifican datos

## Rutas Protegidas

Ahora las siguientes rutas requieren que la empresa del usuario esté en estado `activo`:

### Proveedores Locales (TODAS las operaciones)
- `GET /api/proveedores-locales` - Listar proveedores
- `POST /api/proveedores-locales` - Crear proveedor
- `PUT /api/proveedores-locales/{id}` - Actualizar proveedor
- `DELETE /api/proveedores-locales/{id}` - Eliminar proveedor
- `POST /api/proveedores-locales/importar` - Importar CSV

### Fichas de Acción (TODAS las operaciones)
- `GET /api/fichas-accion` - Listar fichas
- `POST /api/fichas-accion` - Crear ficha
- `PUT /api/fichas-accion/{id}` - Actualizar ficha
- `DELETE /api/fichas-accion/{id}` - Eliminar ficha

### Políticas de Contratación (TODAS las operaciones)
- `GET /api/politicas-contratacion`
- `POST /api/politicas-contratacion`
- `PUT /api/politicas-contratacion/{id}`
- `DELETE /api/politicas-contratacion/{id}`

### Capacitaciones (TODAS las operaciones)
- `GET /api/capacitaciones`
- `POST /api/capacitaciones`
- `PUT /api/capacitaciones/{id}`
- `DELETE /api/capacitaciones/{id}`

### Empleados (TODAS las operaciones)
- `GET /api/empleados`
- `POST /api/empleados`
- `PUT /api/empleados/{id}`
- `DELETE /api/empleados/{id}`

### Empresas Mineras (solo operaciones de escritura)
- `POST /api/empresas-mineras` - Crear empresa
- `PUT /api/empresas-mineras/{id}` - Actualizar empresa
- `DELETE /api/empresas-mineras/{id}` - Eliminar empresa

### Usuarios (solo operaciones de escritura)
- `POST /api/usuarios` - Crear usuario
- `PUT /api/usuarios/{id}` - Actualizar usuario
- `DELETE /api/usuarios/{id}` - Eliminar usuario
- `POST /api/usuarios/{id}/vincular-empresa` - Vincular a empresa

## Excepciones

El middleware NO se aplica a:
1. **Super Admin**: Los usuarios con rol `super_admin` pueden acceder a todo independientemente del estado de su empresa
2. **Rutas públicas**: Rutas de login, registro, opciones de selección (localidades, rubros, etc.)
3. **Rutas de autenticación**: `/api/me`, `/api/logout`
4. **Rutas de verificación**: Solo para super_admin pero no necesitan empresa activa

## Respuestas del Middleware

Cuando una empresa NO está activa, el middleware retorna HTTP 403 con uno de estos mensajes:

### Estado: `pendiente_aprobacion`
```json
{
  "message": "Su empresa está pendiente de aprobación. Recibirá un email cuando sea activada.",
  "estado_empresa": "pendiente_aprobacion",
  "info": "Por favor aguarde la verificación por parte del administrador."
}
```

### Estado: `rechazado`
```json
{
  "message": "Su empresa fue rechazada. Contacte al administrador para más información.",
  "estado_empresa": "rechazado",
  "notas": "Motivo del rechazo..."
}
```

### Estado: `suspendido`
```json
{
  "message": "Su empresa está suspendida. Contacte al administrador.",
  "estado_empresa": "suspendido",
  "notas": "Motivo de la suspensión..."
}
```

## Pasos para Probar

### 1. Verificar Estado de Empresa
```bash
# En tinker
php artisan tinker

# Verificar empresa
$empresa = EmpresaMinera::where('razon_social', 'Minera San Ignacio S.A.')->first();
echo "Estado: " . $empresa->estado;
```

### 2. Intentar Acceso con Empresa Pendiente

**Login como usuario con empresa pendiente:**
```bash
# POST http://localhost:8001/api/login
{
  "email": "juan@sanjorge.com",
  "password": "tu_password"
}
```

**Intentar crear proveedor:**
```bash
# POST http://localhost:8001/api/proveedores-locales
# Headers: Authorization: Bearer {token}
{
  "razon_social": "Proveedor Test",
  "cuit": "20123456789",
  ...
}
```

**Resultado esperado:** HTTP 403 con mensaje de empresa pendiente

### 3. Aprobar Empresa

**Login como super_admin:**
```bash
# POST http://localhost:8001/api/login
{
  "email": "admin@sistema.com",
  "password": "admin123"
}
```

**Aprobar la empresa:**
```bash
# POST http://localhost:8001/api/verificacion/{empresa_id}/aprobar
# Headers: Authorization: Bearer {token_super_admin}
{
  "notas": "Empresa verificada correctamente"
}
```

### 4. Verificar Acceso Después de Aprobación

**Login nuevamente como juan@sanjorge.com y repetir el intento de crear proveedor**

**Resultado esperado:** HTTP 200/201 - Proveedor creado exitosamente

## Testing desde el Frontend

### Escenario 1: Usuario con Empresa Pendiente
1. Abrir http://localhost:3000
2. Login con `juan@sanjorge.com`
3. Intentar acceder a "Proveedores Locales"
4. **Resultado esperado**: Mensaje de error o redirección con aviso de empresa pendiente

### Escenario 2: Super Admin
1. Login con `admin@sistema.com / admin123`
2. Ir a "Verificar Empresas"
3. Ver empresas pendientes
4. Aprobar "Minera San Ignacio S.A."

### Escenario 3: Usuario con Empresa Aprobada
1. Logout y login nuevamente con `juan@sanjorge.com`
2. Intentar acceder a "Proveedores Locales"
3. **Resultado esperado**: Acceso normal al módulo

## Archivos Modificados

1. `backend/bootstrap/app.php` - Registro del middleware
2. `backend/routes/api.php` - Aplicación del middleware a rutas protegidas
3. `backend/app/Http/Middleware/EmpresaActivaMiddleware.php` - Ya existía

## Notas Importantes

- El middleware verifica el estado de la empresa en **cada request**
- Si el super_admin cambia el estado de una empresa a "suspendido", los usuarios pierden acceso inmediatamente
- El frontend debe manejar las respuestas 403 y mostrar mensajes apropiados al usuario
- El token sigue siendo válido, solo se bloquea el acceso por estado de empresa

## Logs para Debug

Si necesitas verificar que el middleware se está ejecutando:

```php
// En EmpresaActivaMiddleware.php agregar:
\Log::info('Verificando empresa activa', [
    'user_id' => $user->id,
    'empresa_id' => $user->empresa_minera_id,
    'estado' => $user->empresaMinera?->estado
]);
```

Luego revisar: `storage/logs/laravel.log`
