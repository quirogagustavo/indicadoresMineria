# Gestión de Empresas Mineras - Guía de Implementación

## 📋 Resumen de Cambios

Se ha implementado un **sistema multi-tenant** basado en empresas mineras. Ahora todas las entidades (proveedores, empleados, fichas de acción, políticas, capacitaciones) pertenecen a una empresa minera específica.

## 🏗️ Arquitectura

### Modelo de Datos

```
empresas_mineras (nueva tabla principal)
├── users (modificada: empresa_minera_id, rol)
└── Todas las entidades vinculadas:
    ├── proveedores_locales
    ├── fichas_accion
    ├── politicas_contratacion
    ├── capacitaciones
    └── empleados
```

### Sistema de Roles

1. **super_admin**: 
   - Puede gestionar todas las empresas mineras
   - Puede crear nuevas empresas
   - Tiene acceso completo al sistema

2. **admin_empresa**:
   - Administra su propia empresa
   - Puede ver/editar datos de su empresa

3. **usuario**:
   - Usuario regular dentro de una empresa
   - Puede crear/editar registros de su empresa

## 🚀 Backend (Completado)

### Migraciones Ejecutadas

```bash
✅ 2025_10_30_161933_create_empresas_mineras_table.php
✅ 2025_10_30_162046_add_empresa_minera_id_and_rol_to_users_table.php
✅ 2025_10_30_162121_add_empresa_minera_id_to_all_tables.php
```

### Modelos Actualizados

- ✅ `EmpresaMinera` (nuevo)
- ✅ `User` - añadido `empresa_minera_id` y `rol`
- ✅ Todos los modelos de entidades tienen relación con `EmpresaMinera`

### Controladores

**Nuevo:**
- ✅ `EmpresaMineraController` - CRUD completo + estadísticas

**Actualizados (filtran por empresa_minera_id):**
- ✅ `AuthController` - retorna datos de empresa en login
- ✅ `ProveedorLocalController`
- ✅ `FichaAccionController`
- ✅ `PoliticaContratacionController`
- ✅ `CapacitacionController`
- ✅ `EmpleadoController`

### Rutas API

```php
// Empresas Mineras (autenticación requerida)
GET    /api/empresas-mineras           - Listar todas (super_admin)
GET    /api/empresas-mineras/{id}      - Ver una empresa
POST   /api/empresas-mineras           - Crear (super_admin)
PUT    /api/empresas-mineras/{id}      - Actualizar
DELETE /api/empresas-mineras/{id}      - Eliminar (super_admin)
GET    /api/empresas-mineras/{id}/estadisticas - Ver estadísticas
```

## 💻 Frontend (Completado)

### Servicios

- ✅ `empresaMineraService.js` - CRUD completo

### Componentes Nuevos

1. **EmpresaMineraForm.jsx**
   - Formulario para crear/editar empresas
   - Validación de CUIT (11 dígitos)
   - Campos: nombre, cuit, domicilio, localidad, teléfono, email

2. **EmpresaMineraList.jsx**
   - Listado en tarjetas (cards)
   - Búsqueda por nombre/CUIT/localidad
   - Vista de estadísticas expandible
   - Paginación

3. **AuthContext.jsx**
   - Context centralizado de autenticación
   - Maneja datos de usuario y empresa
   - Métodos de verificación de roles

### Componentes Actualizados

1. **Sidebar.jsx**
   - Nueva sección "Administración" (solo super_admin)
   - Muestra empresa del usuario en el footer
   - Muestra rol del usuario

2. **App.js**
   - Integración de vistas de empresas mineras
   - Handlers para CRUD de empresas
   - Verificación de permisos

## 📝 Uso del Sistema

### 1. Crear Primera Empresa (Super Admin)

```javascript
// Login como super_admin
POST /api/login
{
  "email": "admin@sistema.com",
  "password": "password"
}

// Crear empresa
POST /api/empresas-mineras
{
  "nombre": "Minera San Juan S.A.",
  "cuit": "30123456789",
  "domicilio": "Av. San Martín 123",
  "localidad": "San Juan",
  "telefono": "2644123456",
  "email": "contacto@minerasj.com"
}
```

### 2. Asignar Empresa a Usuario

```sql
-- Actualizar usuario existente
UPDATE users 
SET empresa_minera_id = 1, 
    rol = 'admin_empresa'
WHERE id = 1;

-- O crear nuevo usuario con empresa
INSERT INTO users (name, email, password, empresa_minera_id, rol)
VALUES ('Juan Pérez', 'juan@minerasj.com', ..., 1, 'usuario');
```

### 3. Uso en Frontend

**Acceso a Empresas Mineras:**
1. Login como `super_admin`
2. Sidebar → Administración → Empresas Mineras
3. Click en "Nueva Empresa"
4. Completar formulario
5. Guardar

**Ver Estadísticas:**
- Click en icono 📊 en la tarjeta de empresa
- Muestra: usuarios, proveedores, fichas, políticas, capacitaciones, empleados

## 🔒 Seguridad Implementada

### Backend

```php
// Filtrado automático por empresa
$query->where('empresa_minera_id', $request->user()->empresa_minera_id);

// Verificación en show/update/delete
if ($entity->empresa_minera_id !== $request->user()->empresa_minera_id) {
    return response()->json(['message' => 'No autorizado'], 403);
}

// Verificación de rol para gestión de empresas
if ($request->user()->rol !== 'super_admin') {
    return response()->json(['message' => 'No autorizado'], 403);
}
```

### Frontend

```javascript
// Verificación en handlers
if (currentUser?.rol !== 'super_admin') {
  alert('Solo los super administradores pueden gestionar empresas');
  return;
}

// Renderizado condicional en Sidebar
{isSuperAdmin && (
  <li className="menu-item">
    <div>⚙️ Administración</div>
  </li>
)}
```

## 🧪 Testing

### Casos de Prueba

1. **Super Admin puede:**
   - ✅ Ver todas las empresas
   - ✅ Crear nuevas empresas
   - ✅ Editar cualquier empresa
   - ✅ Eliminar empresas
   - ✅ Ver estadísticas de todas las empresas

2. **Admin Empresa puede:**
   - ✅ Ver su propia empresa
   - ✅ Editar datos de su empresa
   - ❌ No puede crear empresas
   - ❌ No puede ver otras empresas

3. **Usuario puede:**
   - ✅ Ver datos de su empresa en el sidebar
   - ✅ Crear/editar entidades de su empresa
   - ❌ No puede ver otras empresas
   - ❌ No puede gestionar empresas

4. **Aislamiento de Datos:**
   - ✅ Usuario de Empresa A solo ve datos de Empresa A
   - ✅ Usuario de Empresa B solo ve datos de Empresa B
   - ✅ Super admin ve todo

## 📊 Datos de Ejemplo

```sql
-- Crear empresas de ejemplo
INSERT INTO empresas_mineras (nombre, cuit, domicilio, localidad, telefono, email)
VALUES 
  ('Minera San Juan S.A.', '30123456789', 'Av. Libertador 100', 'San Juan', '2644111111', 'info@minerasj.com'),
  ('Minera del Valle', '30987654321', 'Ruta 40 Km 5', 'Jáchal', '2644222222', 'contacto@mineravalle.com');

-- Asignar usuarios a empresas
UPDATE users SET empresa_minera_id = 1, rol = 'admin_empresa' WHERE email = 'admin1@test.com';
UPDATE users SET empresa_minera_id = 2, rol = 'admin_empresa' WHERE email = 'admin2@test.com';

-- Los datos existentes necesitan migración manual
UPDATE proveedores_locales SET empresa_minera_id = 1 WHERE user_id IN (SELECT id FROM users WHERE empresa_minera_id = 1);
UPDATE fichas_accion SET empresa_minera_id = 1 WHERE user_id IN (SELECT id FROM users WHERE empresa_minera_id = 1);
-- Repetir para todas las tablas...
```

## 🔄 Migración de Datos Existentes

Si ya tienes datos en el sistema:

```sql
-- 1. Crear una empresa por defecto
INSERT INTO empresas_mineras (nombre, cuit, domicilio, localidad)
VALUES ('Empresa Principal', '30000000000', 'Dirección Principal', 'San Juan');

-- 2. Asignar todos los usuarios a esa empresa
UPDATE users SET empresa_minera_id = 1, rol = 'usuario';

-- 3. Asignar todas las entidades existentes
UPDATE proveedores_locales p 
SET empresa_minera_id = (SELECT empresa_minera_id FROM users WHERE id = p.user_id);

UPDATE fichas_accion f 
SET empresa_minera_id = (SELECT empresa_minera_id FROM users WHERE id = f.user_id);

-- Repetir para: politicas_contratacion, capacitaciones, empleados
```

## 🎨 Estilos y UI

- **Cards modernas** con gradientes para empresas
- **Búsqueda en tiempo real** con debounce
- **Estadísticas expandibles** en las tarjetas
- **Validación de CUIT** con formato automático (XX-XXXXXXXX-X)
- **Responsive design** para móviles

## 🚧 Próximos Pasos (Opcional)

1. **Middleware de verificación de empresa**
   - Crear middleware Laravel para verificar empresa automáticamente

2. **Invitaciones por email**
   - Sistema para invitar usuarios a una empresa

3. **Dashboard de empresa**
   - Vista dedicada con métricas y gráficos

4. **Exportación de datos**
   - Exportar datos de una empresa completa

5. **Logs de auditoría**
   - Registrar cambios en empresas y datos

## 📞 Soporte

Para dudas sobre la implementación:
1. Revisar este README
2. Consultar la documentación técnica del backend
3. Revisar los comentarios en el código

---

**Implementación Completada**: 30 de Octubre de 2025
**Versión del Sistema**: 2.0 (Multi-tenant)
