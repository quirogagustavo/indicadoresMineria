# Credenciales del Sistema

## Super Administrador

**Email:** admin@sistema.com  
**Password:** admin123  
**Rol:** super_admin  
**Empresa:** Administración Central del Sistema  

---

## Acceso al Sistema

1. Abrir: http://localhost:3000
2. Hacer clic en "Iniciar Sesión"
3. Ingresar credenciales de arriba
4. Acceder al menú "Administración" → "Verificar Empresas"

---

## Funcionalidades del Super Admin

✅ **Verificar Empresas**
- Ver empresas pendientes de aprobación
- Aprobar empresas (las activa para uso completo)
- Rechazar empresas (con motivo obligatorio)
- Suspender empresas activas
- Reactivar empresas suspendidas

✅ **Gestionar Empresas Mineras**
- Crear, editar y eliminar empresas
- Ver todas las empresas del sistema

✅ **Gestionar Usuarios**
- Crear usuarios para cualquier empresa
- Editar y eliminar usuarios
- Vincular usuarios con empresas
- Asignar roles

✅ **Acceso Total**
- Ver datos de todas las empresas
- Sin restricciones de empresa_minera_id
- Bypass del middleware de verificación

---

## Flujo de Prueba

### 1. Probar Registro de Nueva Empresa

1. Abrir otra ventana en modo incógnito o usar otro navegador
2. Ir a http://localhost:3000
3. Hacer clic en "🏢 Registrar Nueva Empresa Minera"
4. Completar el formulario:
   ```
   Empresa:
   - Nombre: Minera Ejemplo S.A.
   - CUIT: 30123456789 (11 dígitos)
   - Domicilio: Av. Libertador 1234
   - Localidad: San Juan
   - Teléfono: +54 264 4123456
   - Email: info@mineraejemplo.com

   Usuario:
   - Nombre: Juan Pérez
   - Email: juan@mineraejemplo.com
   - Contraseña: test123
   - Confirmar: test123
   ```
5. Click en "Registrar Empresa y Usuario"
6. Debería ver mensaje: "Su empresa está en proceso de verificación"

### 2. Verificar como Super Admin

1. En la ventana principal, hacer login como admin@sistema.com
2. Ir a menú "Administración" → "Verificar Empresas"
3. Ver la empresa "Minera Ejemplo S.A." en la lista
4. Revisar datos de la empresa y del usuario solicitante
5. Click en "✅ Aprobar"
6. Agregar notas (opcional): "Verificación completada"
7. Confirmar aprobación

### 3. Probar Acceso de Empresa Aprobada

1. En la ventana incógnito, hacer logout si está logueado
2. Login con: juan@mineraejemplo.com / test123
3. Verificar que ahora tiene acceso completo al sistema
4. Puede ver todas las funcionalidades sin restricciones

### 4. Probar Rechazo (Opcional)

1. Registrar otra empresa desde frontend
2. Como super admin, ir a "Verificar Empresas"
3. Click en "❌ Rechazar"
4. Ingresar motivo: "CUIT no coincide con registros oficiales"
5. Confirmar rechazo
6. Intentar login con usuario de empresa rechazada
7. Debería ver mensaje de rechazo

---

## Troubleshooting

### No puedo ver "Verificar Empresas" en el menú
- Verificar que estás logueado como admin@sistema.com
- Verificar que el rol es "super_admin" en la base de datos

### Empresa no aparece en pendientes
- Verificar que el estado sea "pendiente_aprobacion" en la BD
- Hacer refresh en el navegador
- Click en botón "🔄 Actualizar"

### Error al aprobar empresa
- Verificar que el backend esté corriendo (port 8001)
- Revisar logs del backend en la terminal
- Verificar que la migración se ejecutó correctamente

---

## Comandos Útiles

### Ver empresas en la base de datos
```bash
cd backend
php artisan tinker

# Ejecutar:
App\Models\EmpresaMinera::with('users')->get();
```

### Ver usuarios
```bash
App\Models\User::with('empresaMinera')->get();
```

### Cambiar estado de una empresa manualmente
```bash
$empresa = App\Models\EmpresaMinera::find(1);
$empresa->update(['estado' => 'activo']);
```

### Crear otro super admin
```bash
$admin2 = App\Models\User::create([
    'name' => 'Otro Admin',
    'email' => 'admin2@sistema.com',
    'password' => bcrypt('password'),
    'rol' => 'super_admin',
    'empresa_minera_id' => 2  // ID de Administración Central
]);
```

---

## Notas Importantes

⚠️ **Seguridad:**
- Cambiar la contraseña del super admin en producción
- Usar contraseñas fuertes
- No compartir credenciales de super admin

📧 **Pendiente:**
- Implementar envío de emails (aprobación/rechazo)
- Agregar upload de documentos
- Integración con API de AFIP para verificar CUIT

🔐 **Backup:**
- Hacer backup regular de la base de datos
- Guardar estas credenciales en lugar seguro

---

**Última actualización:** 31 de octubre de 2025
**Estado del sistema:** ✅ Funcional y listo para pruebas
