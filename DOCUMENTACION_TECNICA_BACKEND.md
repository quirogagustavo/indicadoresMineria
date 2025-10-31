# Documentación Técnica - Backend API

## Información General

**Sistema:** Indicadores Socioeconómicos para Minería  
**Framework:** Laravel 12.34.0  
**Base de Datos:** PostgreSQL 13+  
**Puerto:** 8001  
**URL Base:** http://localhost:8001/api  
**Autenticación:** Laravel Sanctum (Bearer Token)

---

## Índice

1. [Modelo de Datos](#modelo-de-datos)
2. [Sistema de Roles y Aprobación de Empresas](#sistema-de-roles-y-aprobación-de-empresas)
3. [Endpoints de Autenticación](#endpoints-de-autenticación)
4. [Endpoints de Verificación de Empresas](#endpoints-de-verificación-de-empresas)
5. [Endpoints de Empresas Mineras](#endpoints-de-empresas-mineras)
6. [Endpoints de Usuarios](#endpoints-de-usuarios)
7. [Endpoints de Proveedores Locales](#endpoints-de-proveedores-locales)
8. [Endpoints de Fichas de Acción](#endpoints-de-fichas-de-acción)
9. [Endpoints de Políticas de Contratación](#endpoints-de-políticas-de-contratación)
10. [Endpoints de Capacitaciones](#endpoints-de-capacitaciones)
11. [Endpoints de Empleados](#endpoints-de-empleados)
12. [Códigos de Estado HTTP](#códigos-de-estado-http)
13. [Validaciones y Reglas de Negocio](#validaciones-y-reglas-de-negocio)
14. [Middleware y Seguridad](#middleware-y-seguridad)

---

## Modelo de Datos

### 1. Tabla: `users`

**Descripción:** Usuarios del sistema que pueden registrar información.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único |
| name | VARCHAR(255) | NOT NULL | Nombre completo del usuario |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Correo electrónico |
| email_verified_at | TIMESTAMP | NULLABLE | Fecha de verificación de email |
| password | VARCHAR(255) | NOT NULL | Contraseña hasheada |
| rol | ENUM | NOT NULL, DEFAULT: usuario | Rol del usuario |
| empresa_minera_id | BIGINT | FK → empresas_mineras, NULLABLE | Empresa asociada |
| remember_token | VARCHAR(100) | NULLABLE | Token de "recordar sesión" |
| created_at | TIMESTAMP | AUTO | Fecha de creación |
| updated_at | TIMESTAMP | AUTO | Fecha de última actualización |

**Valores ENUM para `rol`:**
```
super_admin    - Administrador del sistema (aprueba empresas)
admin_empresa  - Administrador de empresa minera
usuario        - Usuario regular de una empresa
```

**Relaciones:**
- `belongsTo` → empresas_mineras
- `hasMany` → proveedores_locales
- `hasMany` → fichas_accion
- `hasMany` → politicas_contratacion
- `hasMany` → capacitaciones
- `hasMany` → empleados

---

### 1.1. Tabla: `empresas_mineras`

**Descripción:** Empresas mineras que se registran en el sistema.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único |
| nombre | VARCHAR(255) | NOT NULL | Nombre/Razón social de la empresa |
| cuit | VARCHAR(13) | NOT NULL, UNIQUE | CUIT de la empresa |
| domicilio | VARCHAR(255) | NOT NULL | Domicilio de la empresa |
| localidad | VARCHAR(100) | NOT NULL | Localidad |
| telefono | VARCHAR(50) | NOT NULL | Teléfono de contacto |
| email | VARCHAR(255) | NOT NULL | Email de contacto |
| estado | ENUM | NOT NULL, DEFAULT: pendiente_aprobacion | Estado de verificación |
| notas_verificacion | TEXT | NULLABLE | Notas del proceso de verificación |
| fecha_aprobacion | TIMESTAMP | NULLABLE | Fecha de aprobación/rechazo |
| aprobado_por | BIGINT | FK → users, NULLABLE | Usuario que aprobó/rechazó |
| created_at | TIMESTAMP | AUTO | Fecha de registro |
| updated_at | TIMESTAMP | AUTO | Fecha de última actualización |
| deleted_at | TIMESTAMP | NULLABLE | Fecha de borrado lógico |

**Valores ENUM para `estado`:**
```
pendiente_aprobacion - Empresa registrada, esperando verificación (DEFAULT)
activo              - Empresa aprobada y activa
rechazado           - Empresa rechazada por el super admin
suspendido          - Empresa suspendida temporalmente
```

**Relaciones:**
- `hasMany` → users
- `belongsTo` → users (aprobador)

**Métodos del Modelo:**
- `isPendiente()` - Verifica si está pendiente de aprobación
- `isActiva()` - Verifica si está activa
- `isRechazada()` - Verifica si fue rechazada
- `isSuspendida()` - Verifica si está suspendida
- `aprobador()` - Relación con el usuario que aprobó

---

### 2. Tabla: `proveedores_locales`

**Descripción:** Proveedores locales de bienes y servicios.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único |
| user_id | BIGINT | FK → users, NOT NULL | Usuario propietario |
| razon_social | VARCHAR(255) | NOT NULL | Razón social de la empresa |
| cuit | VARCHAR(13) | NOT NULL, UNIQUE | CUIT (11 dígitos) |
| localidad | VARCHAR(100) | NOT NULL | Localidad del proveedor |
| rubro | TEXT | NOT NULL | Rubro principal |
| categoria | TEXT | NOT NULL | Categoría (Bienes/Servicios) |
| proveedor_principal | VARCHAR(2) | NOT NULL, CHECK(si/no) | Si es proveedor principal |
| categoria_arca | ENUM | A/B/C/D/E/F | Categoría ARCA |
| facturacion_anual | DECIMAL(15,2) | NOT NULL | Facturación anual |
| created_at | TIMESTAMP | AUTO | Fecha de creación |
| updated_at | TIMESTAMP | AUTO | Fecha de actualización |
| deleted_at | TIMESTAMP | NULLABLE | Fecha de borrado lógico |

**Valores ENUM para `localidad`:**
```
Albardón, Angaco, Calingasta, Capital, Caucete, Chimbas, 
Iglesia, Jáchal, 9 de Julio, Pocito, Rawson, Rivadavia, 
San Martín, Santa Lucía, Sarmiento, Ullum, Valle Fértil, 
25 de Mayo, Zonda
```

**Valores ENUM para `rubro`:**
```
Bienes, Servicios
```

**Valores para `categoria` (depende del rubro):**

*Si rubro = "Bienes":*
```
Alimentos y Bebidas, Insumos de Oficina, 
Equipamiento de Oficina, Productos de Limpieza, 
Materiales de Construcción, Herramientas, 
Equipos de Protección Personal, Insumos Industriales, Otros
```

*Si rubro = "Servicios":*
```
Mantenimiento y Reparación, Limpieza, Consultoría, 
Transporte de Carga, Transporte de Pasajeros, Catering, 
Servicios Profesionales, Capacitación, Otros
```

**Índices:**
- `user_id`, `cuit`, `localidad`, `rubro`

---

### 3. Tabla: `fichas_accion`

**Descripción:** Planes de acción para desarrollo local de empleo.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único |
| user_id | BIGINT | FK → users, NOT NULL | Usuario propietario |
| titulo | VARCHAR(255) | NOT NULL | Título del plan |
| rubro | VARCHAR(255) | NOT NULL, IN(Servicios,Bienes) | Rubro del plan |
| actividad | VARCHAR(255) | NOT NULL | Actividad específica |
| area_responsable | VARCHAR(255) | NOT NULL | Área responsable |
| responsable_nombre | VARCHAR(255) | NOT NULL | Nombre del responsable |
| responsable_cargo | VARCHAR(255) | NOT NULL | Cargo del responsable |
| responsable_email | VARCHAR(255) | NOT NULL, EMAIL | Email del responsable |
| responsable_telefono | VARCHAR(50) | NOT NULL | Teléfono del responsable |
| descripcion | TEXT | NOT NULL | Descripción del plan |
| tiempo_ejecucion_meses | INTEGER | NOT NULL, MIN:1 | Duración en meses |
| fecha_inicio | DATE | NULLABLE | Fecha de inicio |
| fecha_fin | DATE | NULLABLE, >= fecha_inicio | Fecha de finalización |
| metas_resultados | TEXT | NOT NULL | Metas y resultados esperados |
| presupuesto_estimado | DECIMAL(15,2) | NOT NULL, MIN:0 | Presupuesto estimado |
| riesgos | TEXT | NULLABLE | Riesgos identificados |
| created_at | TIMESTAMP | AUTO | Fecha de creación |
| updated_at | TIMESTAMP | AUTO | Fecha de actualización |
| deleted_at | TIMESTAMP | NULLABLE | Fecha de borrado lógico |

**Valores para `actividad` según rubro:**

*Si rubro = "Servicios":*
```
Técnicos y profesionales, Salud, Transporte, 
Alojamiento y comidas, Comunicación e Información, 
Financieros y seguros, Actividades inmobiliarias, 
Actividades científicas y técnicas, Administrativas y de apoyo, 
Sociales y otros
```

*Si rubro = "Bienes":*
```
Agricultura y ganadería, Silvicultura y pesca, 
Extracción de petróleo, gas y minerales, Manufactura, 
Suministros de electricidad, agua y gas, Construcción
```

---

### 4. Tabla: `politicas_contratacion`

**Descripción:** Políticas de contratación implementadas por las empresas.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único |
| user_id | BIGINT | FK → users, NOT NULL | Usuario propietario |
| igualdad_genero | BOOLEAN | NOT NULL, DEFAULT:false | Políticas de igualdad de género |
| conciliacion_trabajo_familia | BOOLEAN | NOT NULL, DEFAULT:false | Conciliación trabajo-familia |
| lucha_discriminacion | BOOLEAN | NOT NULL, DEFAULT:false | Lucha contra discriminación |
| profesionalizacion_capacitacion | BOOLEAN | NOT NULL, DEFAULT:false | Profesionalización y capacitación |
| gestion_compliance | BOOLEAN | NOT NULL, DEFAULT:false | Gestión y compliance |
| inclusion_zona_influencia | BOOLEAN | NOT NULL, DEFAULT:false | Inclusión zona de influencia |
| observaciones | TEXT | NULLABLE | Observaciones adicionales |
| created_at | TIMESTAMP | AUTO | Fecha de creación |
| updated_at | TIMESTAMP | AUTO | Fecha de actualización |
| deleted_at | TIMESTAMP | NULLABLE | Fecha de borrado lógico |

---

### 5. Tabla: `capacitaciones`

**Descripción:** Registro de capacitaciones realizadas.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único |
| user_id | BIGINT | FK → users, NOT NULL | Usuario propietario |
| tematica | VARCHAR(255) | NOT NULL | Temática de la capacitación |
| cantidad_asistentes | INTEGER | NOT NULL, MIN:1 | Cantidad de asistentes |
| horas_capacitacion | DECIMAL(8,2) | NOT NULL, MIN:0 | Horas de duración |
| tipo_capacitacion | ENUM | NOT NULL | Tipo de capacitación |
| impartida_por | ENUM | NOT NULL | Quién impartió la capacitación |
| genera_certificacion | BOOLEAN | NOT NULL | Si genera certificación |
| archivo_adjunto | VARCHAR(255) | NULLABLE | Ruta del archivo adjunto |
| plan_12_meses | BOOLEAN | NOT NULL | Está en plan de 12 meses |
| acreditacion_oficial | BOOLEAN | NOT NULL | Tiene acreditación oficial |
| created_at | TIMESTAMP | AUTO | Fecha de creación |
| updated_at | TIMESTAMP | AUTO | Fecha de actualización |
| deleted_at | TIMESTAMP | NULLABLE | Fecha de borrado lógico |

**Valores ENUM para `tipo_capacitacion`:**
```
Obligatoria por norma
Mejora de capacidades
```

**Valores ENUM para `impartida_por`:**
```
Personal interno
Instituciones educativas
Consultores independientes
```

**Formatos de archivo permitidos:** PDF, DOC, DOCX, XLS, XLSX (max 10MB)

---

### 6. Tabla: `empleados`

**Descripción:** Registro de empleados con información sociodemográfica.

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | Identificador único |
| user_id | BIGINT | FK → users, NOT NULL | Usuario propietario |
| dni | VARCHAR(20) | NOT NULL | Documento Nacional de Identidad |
| cuil | VARCHAR(20) | NOT NULL | CUIL (calculado automáticamente) |
| direccion | VARCHAR(255) | NOT NULL | Dirección del empleado |
| codigo_postal | VARCHAR(20) | NOT NULL | Código postal |
| origen_empleado | ENUM | NOT NULL | Origen del empleado |
| genero | ENUM | NOT NULL | Género |
| nivel_educativo | ENUM | NOT NULL | Nivel educativo |
| jerarquia_empresa | ENUM | NOT NULL | Jerarquía en la empresa |
| created_at | TIMESTAMP | AUTO | Fecha de creación |
| updated_at | TIMESTAMP | AUTO | Fecha de actualización |
| deleted_at | TIMESTAMP | NULLABLE | Fecha de borrado lógico |

**Valores ENUM para `origen_empleado`:**
```
Empleado Local de la Comunidad
Empleado Local de la Provincia de San Juan
Empleado del Resto de Argentina
Empleado Extranjero
```

**Valores ENUM para `genero`:**
```
Femenino
Masculino
Otro
```

**Valores ENUM para `nivel_educativo`:**
```
Sin instrucción formal - Primaria incompleta
Primaria completa
Secundaria incompleta
Secundaria completa
Terciario incompleto
Terciario completo
Universitario incompleto
Universitario completo (grado)
Posgrado incompleto (especialización, maestría, doctorado)
Posgrado completo (especialización, maestría, doctorado)
```

**Valores ENUM para `jerarquia_empresa`:**
```
Operarias
Personal técnico - profesional no jerárquico
Administrativo
Personal jerárquico
```

**Nota:** El CUIL se calcula automáticamente en el frontend usando el algoritmo oficial argentino basado en DNI y género.

---

## Sistema de Roles y Aprobación de Empresas

### Descripción General

El sistema implementa un **flujo de aprobación manual** para prevenir fraude y garantizar que solo empresas mineras legítimas puedan registrar información socioeconómica.

### Roles del Sistema

#### 1. Super Admin (`super_admin`)
- **Propósito:** Administrador del sistema con acceso total
- **Permisos:**
  - Acceso a TODOS los endpoints sin restricciones
  - Aprobar, rechazar, suspender y reactivar empresas
  - Ver lista de empresas pendientes de aprobación
  - Gestionar usuarios y empresas
- **Creación:** Solo por línea de comandos o tinker
- **Bypass:** El middleware `EmpresaActivaMiddleware` no aplica a super_admin

#### 2. Admin Empresa (`admin_empresa`)
- **Propósito:** Administrador de una empresa minera específica
- **Permisos:**
  - Registrar y gestionar datos de su empresa
  - Acceso solo cuando la empresa está en estado `activo`
  - Puede crear y gestionar usuarios de su empresa
- **Creación:** Al registrar una nueva empresa con `registerWithCompany()`
- **Restricción:** Bloqueado si la empresa no está `activo`

#### 3. Usuario (`usuario`)
- **Propósito:** Usuario regular de una empresa minera
- **Permisos:**
  - Registrar datos (proveedores, capacitaciones, etc.)
  - Acceso solo cuando la empresa está en estado `activo`
  - No puede crear otros usuarios
- **Creación:** Por un admin_empresa o super_admin
- **Restricción:** Bloqueado si la empresa no está `activo`

### Flujo de Registro y Aprobación

```
1. REGISTRO
   Usuario se registra con datos de su empresa
   ↓
   POST /api/register-with-company
   ↓
   Se crea:
   - EmpresaMinera (estado: pendiente_aprobacion)
   - User (rol: admin_empresa, vinculado a empresa)
   ↓
   Usuario recibe token pero NO puede usar el sistema

2. VERIFICACIÓN
   Super Admin revisa empresas pendientes
   ↓
   GET /api/verificacion/pendientes
   ↓
   Verifica información de la empresa
   ↓
   DECISIÓN:

   A) APROBAR
      POST /api/verificacion/{id}/aprobar
      ↓
      Estado: pendiente_aprobacion → activo
      ↓
      Usuario puede usar el sistema ✅

   B) RECHAZAR
      POST /api/verificacion/{id}/rechazar
      ↓
      Estado: pendiente_aprobacion → rechazado
      ↓
      Usuario bloqueado permanentemente ❌

   C) SUSPENDER (después de estar activo)
      POST /api/verificacion/{id}/suspender
      ↓
      Estado: activo → suspendido
      ↓
      Usuario bloqueado temporalmente ⏸️

3. ACCESO AL SISTEMA
   Usuario con empresa activa:
   ↓
   Puede acceder a todos los módulos:
   - Proveedores Locales
   - Fichas de Acción
   - Políticas de Contratación
   - Capacitaciones
   - Empleados
```

### Estados de Empresa

| Estado | Descripción | Acceso al Sistema | Mensaje al Usuario |
|--------|-------------|-------------------|-------------------|
| `pendiente_aprobacion` | Recién registrada, esperando verificación | ❌ BLOQUEADO | "Su empresa está pendiente de aprobación. Por favor aguarde la verificación por parte del administrador." |
| `activo` | Empresa verificada y aprobada | ✅ PERMITIDO | Acceso normal a todos los módulos |
| `rechazado` | Empresa rechazada por verificación fallida | ❌ BLOQUEADO | "Su empresa fue rechazada. Contacte al administrador para más información." |
| `suspendido` | Empresa suspendida temporalmente | ❌ BLOQUEADO | "Su empresa está suspendida. Contacte al administrador." |

### Middleware de Verificación

El sistema utiliza `EmpresaActivaMiddleware` que:

1. **Se aplica automáticamente** a todas las rutas protegidas
2. **Verifica el estado** de la empresa del usuario en cada request
3. **Retorna HTTP 403** si la empresa no está activa
4. **Bypasea super_admin** permitiéndole acceso total
5. **Incluye información** sobre el estado y las notas de verificación

---

## Endpoints de Autenticación

### POST `/api/register-with-company`

Registrar una nueva empresa minera con su administrador.

**Autenticación:** No requerida

**Request Body:**
```json
{
  "empresa": {
    "nombre": "Minera San Ignacio S.A.",
    "cuit": "30123456789",
    "domicilio": "Av. Libertador 1234",
    "localidad": "Capital",
    "telefono": "2644123456",
    "email": "info@sanjorge.com"
  },
  "usuario": {
    "name": "Juan Pérez",
    "email": "juan@sanjorge.com",
    "password": "password123",
    "password_confirmation": "password123"
  }
}
```

**Validaciones:**
- **Empresa:**
  - `nombre`: requerido, string, máximo 255 caracteres
  - `cuit`: requerido, exactamente 11 caracteres, único
  - `domicilio`: requerido, string, máximo 255 caracteres
  - `localidad`: requerido, string, máximo 100 caracteres
  - `telefono`: requerido, string, máximo 50 caracteres
  - `email`: requerido, email válido

- **Usuario:**
  - `name`: requerido, string, máximo 255 caracteres
  - `email`: requerido, email válido, único
  - `password`: requerido, mínimo 6 caracteres, confirmación requerida

**Response 201 (Success):**
```json
{
  "message": "Empresa y usuario registrados exitosamente. Su empresa está pendiente de aprobación.",
  "empresa": {
    "id": 3,
    "nombre": "Minera San Ignacio S.A.",
    "cuit": "30123456789",
    "estado": "pendiente_aprobacion",
    "created_at": "2025-10-31T10:00:00.000000Z"
  },
  "user": {
    "id": 5,
    "name": "Juan Pérez",
    "email": "juan@sanjorge.com",
    "rol": "admin_empresa",
    "empresa_minera_id": 3,
    "created_at": "2025-10-31T10:00:00.000000Z"
  },
  "token": "3|abcd1234efgh5678ijkl9012mnop3456qrst7890",
  "token_type": "Bearer"
}
```

**Response 422 (Validation Error):**
```json
{
  "message": "Error de validación",
  "errors": {
    "empresa.cuit": ["Este CUIT ya está registrado"],
    "usuario.email": ["Este email ya está registrado"]
  }
}
```

**Notas Importantes:**
- El usuario recibe un token válido pero NO puede acceder a los módulos del sistema
- Debe esperar la aprobación del super_admin
- El estado inicial de la empresa es siempre `pendiente_aprobacion`
- El rol del usuario es siempre `admin_empresa`

---

### POST `/api/register`

Registrar un nuevo usuario **sin empresa** (deprecado - usar `register-with-company`).

> ⚠️ **Nota:** Este endpoint está deprecado. Se recomienda usar `/api/register-with-company` para nuevas empresas.

---

### POST `/api/login`

Iniciar sesión en el sistema.

**Autenticación:** No requerida

**Request Body:**
```json
{
  "email": "juan@sanjorge.com",
  "password": "password123"
}
```

**Validaciones:**
- `email`: requerido, email válido
- `password`: requerido

**Response 200 (Success):**
```json
{
  "message": "Login exitoso",
  "user": {
    "id": 5,
    "name": "Juan Pérez",
    "email": "juan@sanjorge.com",
    "rol": "admin_empresa",
    "empresa_minera_id": 3,
    "created_at": "2025-10-31T10:00:00.000000Z",
    "updated_at": "2025-10-31T10:00:00.000000Z",
    "empresa_minera": {
      "id": 3,
      "nombre": "Minera San Ignacio S.A.",
      "estado": "pendiente_aprobacion"
    }
  },
  "token": "4|wxyz9876vuts5432ponm1098lkji6543hgfe2109",
  "token_type": "Bearer"
}
```

**Response 401 (Unauthorized):**
```json
{
  "message": "Credenciales incorrectas"
}
```

**Notas:**
- El login es exitoso incluso si la empresa está `pendiente_aprobacion`
- El bloqueo de acceso ocurre al intentar usar los endpoints protegidos
- La respuesta incluye información de la empresa y su estado

---

### POST `/api/logout`

Cerrar sesión del usuario autenticado.

**Autenticación:** Requerida (Bearer Token)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200 (Success):**
```json
{
  "message": "Sesión cerrada exitosamente"
}
```

---

### GET `/api/me`

Obtener información del usuario autenticado.

**Autenticación:** Requerida (Bearer Token)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200 (Success):**
```json
{
  "user": {
    "id": 5,
    "name": "Juan Pérez",
    "email": "juan@sanjorge.com",
    "rol": "admin_empresa",
    "empresa_minera_id": 3,
    "created_at": "2025-10-31T10:00:00.000000Z",
    "updated_at": "2025-10-31T10:00:00.000000Z",
    "empresa_minera": {
      "id": 3,
      "nombre": "Minera San Ignacio S.A.",
      "cuit": "30123456789",
      "estado": "pendiente_aprobacion",
      "notas_verificacion": null
    }
  }
}
```

---

## Endpoints de Verificación de Empresas

> 🔒 **Acceso:** Solo usuarios con rol `super_admin`

### GET `/api/verificacion/pendientes`

Obtener lista de empresas pendientes de aprobación.

**Autenticación:** Requerida (Super Admin)

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
[
  {
    "id": 3,
    "nombre": "Minera San Ignacio S.A.",
    "cuit": "30123456789",
    "domicilio": "Av. Libertador 1234",
    "localidad": "Capital",
    "telefono": "2644123456",
    "email": "info@sanjorge.com",
    "estado": "pendiente_aprobacion",
    "created_at": "2025-10-31T10:00:00.000000Z",
    "usuario_solicitante": {
      "id": 5,
      "name": "Juan Pérez",
      "email": "juan@sanjorge.com"
    }
  }
]
```

**Response 403:**
```json
{
  "message": "No autorizado. Solo super administradores pueden acceder."
}
```

---

### GET `/api/verificacion/empresas`

Obtener lista de todas las empresas con cualquier estado.

**Autenticación:** Requerida (Super Admin)

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `estado` (opcional): Filtrar por estado (pendiente_aprobacion, activo, rechazado, suspendido)
- `search` (opcional): Buscar por nombre o CUIT
- `per_page` (opcional, default: 15): Registros por página

**Response 200:**
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 1,
      "nombre": "Minera Demo S.A.",
      "cuit": "30123456789",
      "estado": "activo",
      "fecha_aprobacion": "2025-10-30T12:00:00.000000Z",
      "aprobado_por": 1,
      "aprobador": {
        "id": 1,
        "name": "Admin Sistema",
        "email": "admin@sistema.com"
      }
    },
    {
      "id": 3,
      "nombre": "Minera San Ignacio S.A.",
      "cuit": "30987654321",
      "estado": "pendiente_aprobacion",
      "fecha_aprobacion": null,
      "aprobado_por": null
    }
  ],
  "per_page": 15,
  "total": 2
}
```

---

### POST `/api/verificacion/{id}/aprobar`

Aprobar una empresa minera.

**Autenticación:** Requerida (Super Admin)

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "notas": "Empresa verificada correctamente. Documentación completa."
}
```

**Validaciones:**
- `notas`: opcional, string

**Response 200:**
```json
{
  "message": "Empresa aprobada exitosamente",
  "empresa": {
    "id": 3,
    "nombre": "Minera San Ignacio S.A.",
    "estado": "activo",
    "notas_verificacion": "Empresa verificada correctamente. Documentación completa.",
    "fecha_aprobacion": "2025-10-31T14:30:00.000000Z",
    "aprobado_por": 1,
    "aprobador": {
      "id": 1,
      "name": "Admin Sistema",
      "email": "admin@sistema.com"
    }
  }
}
```

**Response 404:**
```json
{
  "message": "Empresa no encontrada"
}
```

**Response 400:**
```json
{
  "message": "La empresa ya está activa"
}
```

---

### POST `/api/verificacion/{id}/rechazar`

Rechazar una empresa minera.

**Autenticación:** Requerida (Super Admin)

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "notas": "CUIT no válido. Documentación incompleta."
}
```

**Validaciones:**
- `notas`: **requerido**, string, mínimo 10 caracteres

**Response 200:**
```json
{
  "message": "Empresa rechazada",
  "empresa": {
    "id": 3,
    "nombre": "Minera San Ignacio S.A.",
    "estado": "rechazado",
    "notas_verificacion": "CUIT no válido. Documentación incompleta.",
    "fecha_aprobacion": "2025-10-31T14:35:00.000000Z",
    "aprobado_por": 1
  }
}
```

**Response 422:**
```json
{
  "message": "El motivo del rechazo es requerido (mínimo 10 caracteres)"
}
```

---

### POST `/api/verificacion/{id}/suspender`

Suspender una empresa que estaba activa.

**Autenticación:** Requerida (Super Admin)

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "notas": "Empresa suspendida por actividades sospechosas. Investigación en curso."
}
```

**Validaciones:**
- `notas`: **requerido**, string, mínimo 10 caracteres

**Response 200:**
```json
{
  "message": "Empresa suspendida",
  "empresa": {
    "id": 3,
    "nombre": "Minera San Ignacio S.A.",
    "estado": "suspendido",
    "notas_verificacion": "Empresa suspendida por actividades sospechosas. Investigación en curso.",
    "fecha_aprobacion": "2025-10-31T14:40:00.000000Z",
    "aprobado_por": 1
  }
}
```

---

### POST `/api/verificacion/{id}/reactivar`

Reactivar una empresa suspendida o rechazada.

**Autenticación:** Requerida (Super Admin)

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "notas": "Investigación completada. Empresa habilitada nuevamente."
}
```

**Validaciones:**
- `notas`: opcional, string

**Response 200:**
```json
{
  "message": "Empresa reactivada exitosamente",
  "empresa": {
    "id": 3,
    "nombre": "Minera San Ignacio S.A.",
    "estado": "activo",
    "notas_verificacion": "Investigación completada. Empresa habilitada nuevamente.",
    "fecha_aprobacion": "2025-10-31T15:00:00.000000Z",
    "aprobado_por": 1
  }
}
```

---

## Endpoints de Empresas Mineras

> 🔒 **Lectura:** Autenticación requerida  
> 🔒 **Escritura:** Requiere autenticación + empresa activa

### GET `/api/empresas-mineras`

Listar empresas mineras.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `search` (opcional): Buscar por nombre o CUIT
- `localidad` (opcional): Filtrar por localidad
- `per_page` (opcional, default: 15)

**Response 200:**
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Minera Demo S.A.",
      "cuit": "30123456789",
      "localidad": "Capital",
      "estado": "activo"
    }
  ]
}
```

---

### GET `/api/empresas-mineras/{id}`

Obtener una empresa minera específica.

**Autenticación:** Requerida

---

### POST `/api/empresas-mineras`

Crear una nueva empresa minera.

**Autenticación:** Requerida + **Empresa Activa**

**Middleware:** `['auth:sanctum', 'empresa.activa']`

---

### PUT `/api/empresas-mineras/{id}`

Actualizar una empresa minera.

**Autenticación:** Requerida + **Empresa Activa**

**Middleware:** `['auth:sanctum', 'empresa.activa']`

---

### DELETE `/api/empresas-mineras/{id}`

Eliminar una empresa minera.

**Autenticación:** Requerida + **Empresa Activa**

**Middleware:** `['auth:sanctum', 'empresa.activa']`

---

## Endpoints de Usuarios

> 🔒 **Lectura:** Autenticación requerida  
> 🔒 **Escritura:** Requiere autenticación + empresa activa

### GET `/api/usuarios`

Listar usuarios.

**Autenticación:** Requerida

---

### POST `/api/usuarios`

Crear un nuevo usuario.

**Autenticación:** Requerida + **Empresa Activa**

**Middleware:** `['auth:sanctum', 'empresa.activa']`

---

### PUT `/api/usuarios/{id}`

Actualizar un usuario.

**Autenticación:** Requerida + **Empresa Activa**

**Middleware:** `['auth:sanctum', 'empresa.activa']`

---

### DELETE `/api/usuarios/{id}`

Eliminar un usuario.

**Autenticación:** Requerida + **Empresa Activa**

**Middleware:** `['auth:sanctum', 'empresa.activa']`

---

## Endpoints de Proveedores Locales

> 🔒 **Todos los endpoints requieren:** Autenticación + **Empresa Activa**  
> **Middleware:** `['auth:sanctum', 'empresa.activa']`

### GET `/api/proveedores-locales`

Listar proveedores locales del usuario autenticado con paginación y filtros.

**Autenticación:** Requerida + **Empresa Activa**

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `localidad` (opcional): Filtrar por localidad
- `search` (opcional): Buscar por razón social, CUIT o rubro
- `sort_by` (opcional, default: created_at): Campo para ordenar
- `sort_order` (opcional, default: desc): Orden (asc/desc)
- `per_page` (opcional, default: 15): Cantidad de registros por página

**Ejemplo de Request:**
```
GET /api/proveedores-locales?localidad=Capital&search=construcción&per_page=20
```

**Response 200:**
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "razon_social": "Constructora San Juan SA",
      "cuit": "30123456789",
      "localidad": "Capital",
      "rubro": "Bienes",
      "categoria": "Materiales de Construcción",
      "proveedor_principal": "si",
      "categoria_arca": "A",
      "facturacion_anual": "5000000.00",
      "created_at": "2025-10-29T10:00:00.000000Z",
      "updated_at": "2025-10-29T10:00:00.000000Z",
      "user": {
        "id": 1,
        "name": "Juan Pérez",
        "email": "juan.perez@example.com"
      }
    }
  ],
  "first_page_url": "http://localhost:8001/api/proveedores-locales?page=1",
  "from": 1,
  "last_page": 1,
  "last_page_url": "http://localhost:8001/api/proveedores-locales?page=1",
  "next_page_url": null,
  "path": "http://localhost:8001/api/proveedores-locales",
  "per_page": 15,
  "prev_page_url": null,
  "to": 1,
  "total": 1
}
```

---

### GET `/api/proveedores-locales/{id}`

Obtener un proveedor local específico.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": 1,
  "user_id": 1,
  "razon_social": "Constructora San Juan SA",
  "cuit": "30123456789",
  "localidad": "Capital",
  "rubro": "Bienes",
  "categoria": "Materiales de Construcción",
  "proveedor_principal": "si",
  "categoria_arca": "A",
  "facturacion_anual": "5000000.00",
  "created_at": "2025-10-29T10:00:00.000000Z",
  "updated_at": "2025-10-29T10:00:00.000000Z"
}
```

**Response 404:**
```json
{
  "message": "Proveedor no encontrado"
}
```

**Response 403:**
```json
{
  "message": "No tiene permiso para ver este proveedor"
}
```

---

### POST `/api/proveedores-locales`

Crear un nuevo proveedor local.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "razon_social": "Constructora San Juan SA",
  "cuit": "30123456789",
  "localidad": "Capital",
  "rubro": "Bienes",
  "categoria": "Materiales de Construcción",
  "proveedor_principal": "si",
  "categoria_arca": "A",
  "facturacion_anual": 5000000.00
}
```

**Validaciones:**
- `razon_social`: requerido, string, máximo 255 caracteres
- `cuit`: requerido, string, exactamente 11 caracteres, único
- `localidad`: requerido, debe ser una de las localidades válidas
- `rubro`: requerido, debe ser "Bienes" o "Servicios"
- `categoria`: requerido, debe ser una categoría válida según el rubro
- `proveedor_principal`: requerido, "si" o "no"
- `categoria_arca`: requerido, A/B/C/D/E/F
- `facturacion_anual`: requerido, numérico, mínimo 0

**Response 201:**
```json
{
  "message": "Proveedor creado exitosamente",
  "data": {
    "id": 1,
    "user_id": 1,
    "razon_social": "Constructora San Juan SA",
    "cuit": "30123456789",
    "localidad": "Capital",
    "rubro": "Bienes",
    "categoria": "Materiales de Construcción",
    "proveedor_principal": "si",
    "categoria_arca": "A",
    "facturacion_anual": "5000000.00",
    "created_at": "2025-10-29T10:00:00.000000Z",
    "updated_at": "2025-10-29T10:00:00.000000Z"
  }
}
```

**Response 422:**
```json
{
  "message": "Error de validación",
  "errors": {
    "cuit": ["Este CUIT ya está registrado"],
    "localidad": ["La localidad seleccionada no es válida"]
  }
}
```

---

### PUT `/api/proveedores-locales/{id}`

Actualizar un proveedor local existente.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:** (mismos campos que POST, todos opcionales)

**Response 200:**
```json
{
  "message": "Proveedor actualizado exitosamente",
  "data": {
    "id": 1,
    "user_id": 1,
    "razon_social": "Constructora San Juan SA",
    "cuit": "30123456789",
    "localidad": "Capital",
    "rubro": "Bienes",
    "categoria": "Materiales de Construcción",
    "proveedor_principal": "si",
    "categoria_arca": "B",
    "facturacion_anual": "6000000.00",
    "created_at": "2025-10-29T10:00:00.000000Z",
    "updated_at": "2025-10-29T11:00:00.000000Z"
  }
}
```

---

### DELETE `/api/proveedores-locales/{id}`

Eliminar un proveedor local (borrado lógico).

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "message": "Proveedor eliminado correctamente"
}
```

**Response 404:**
```json
{
  "message": "Proveedor no encontrado"
}
```

**Response 403:**
```json
{
  "message": "No tiene permiso para eliminar este proveedor"
}
```

---

### GET `/api/proveedores-locales/localidades`

Obtener la lista de localidades válidas.

**Autenticación:** No requerida

**Response 200:**
```json
[
  "Albardón",
  "Angaco",
  "Calingasta",
  "Capital",
  "Caucete",
  "Chimbas",
  "Iglesia",
  "Jáchal",
  "9 de Julio",
  "Pocito",
  "Rawson",
  "Rivadavia",
  "San Martín",
  "Santa Lucía",
  "Sarmiento",
  "Ullum",
  "Valle Fértil",
  "25 de Mayo",
  "Zonda"
]
```

---

### GET `/api/proveedores-locales/rubros`

Obtener la lista de rubros válidos.

**Autenticación:** No requerida

**Response 200:**
```json
[
  "Bienes",
  "Servicios"
]
```

---

### GET `/api/proveedores-locales/categorias-bienes`

Obtener las categorías válidas para el rubro "Bienes".

**Autenticación:** No requerida

**Response 200:**
```json
[
  "Alimentos y Bebidas",
  "Insumos de Oficina",
  "Equipamiento de Oficina",
  "Productos de Limpieza",
  "Materiales de Construcción",
  "Herramientas",
  "Equipos de Protección Personal",
  "Insumos Industriales",
  "Otros"
]
```

---

### GET `/api/proveedores-locales/categorias-servicios`

Obtener las categorías válidas para el rubro "Servicios".

**Autenticación:** No requerida

**Response 200:**
```json
[
  "Mantenimiento y Reparación",
  "Limpieza",
  "Consultoría",
  "Transporte de Carga",
  "Transporte de Pasajeros",
  "Catering",
  "Servicios Profesionales",
  "Capacitación",
  "Otros"
]
```

---

### GET `/api/proveedores-locales/categorias-arca`

Obtener las categorías ARCA válidas.

**Autenticación:** No requerida

**Response 200:**
```json
[
  "A",
  "B",
  "C",
  "D",
  "E",
  "F"
]
```

---

### GET `/api/proveedores-locales/csv-formato`

Descargar archivo CSV de ejemplo para importación.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response:** Archivo CSV con formato de ejemplo

---

### POST `/api/proveedores-locales/importar`

Importar proveedores desde un archivo CSV.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body:**
- `file`: Archivo CSV con proveedores

**Response 200:**
```json
{
  "message": "Importación exitosa",
  "importados": 10,
  "errores": []
}
```

---

## Endpoints de Fichas de Acción

> 🔒 **Todos los endpoints requieren:** Autenticación + **Empresa Activa**  
> **Middleware:** `['auth:sanctum', 'empresa.activa']`

### GET `/api/fichas-accion`

Listar fichas de acción del usuario autenticado.

**Autenticación:** Requerida + **Empresa Activa**

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `search` (opcional): Buscar por título, área responsable o responsable
- `sort_by` (opcional, default: created_at)
- `sort_order` (opcional, default: desc)
- `per_page` (opcional, default: 15)

**Response 200:**
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "titulo": "Plan de Capacitación en Soldadura",
      "rubro": "Servicios",
      "actividad": "Capacitación",
      "area_responsable": "Recursos Humanos",
      "responsable_nombre": "María González",
      "responsable_cargo": "Jefe de RRHH",
      "responsable_email": "maria.gonzalez@example.com",
      "responsable_telefono": "2644123456",
      "descripcion": "Plan de capacitación en técnicas de soldadura...",
      "tiempo_ejecucion_meses": 6,
      "fecha_inicio": "2025-11-01",
      "fecha_fin": "2026-04-30",
      "metas_resultados": "Capacitar a 20 empleados en soldadura...",
      "presupuesto_estimado": "150000.00",
      "riesgos": "Posible falta de instructores calificados",
      "created_at": "2025-10-29T10:00:00.000000Z",
      "updated_at": "2025-10-29T10:00:00.000000Z",
      "user": {
        "id": 1,
        "name": "Juan Pérez",
        "email": "juan.perez@example.com"
      }
    }
  ],
  "per_page": 15,
  "total": 1
}
```

---

### GET `/api/fichas-accion/{id}`

Obtener una ficha de acción específica.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": 1,
  "user_id": 1,
  "titulo": "Plan de Capacitación en Soldadura",
  "rubro": "Servicios",
  "actividad": "Capacitación",
  "area_responsable": "Recursos Humanos",
  "responsable_nombre": "María González",
  "responsable_cargo": "Jefe de RRHH",
  "responsable_email": "maria.gonzalez@example.com",
  "responsable_telefono": "2644123456",
  "descripcion": "Plan de capacitación en técnicas de soldadura...",
  "tiempo_ejecucion_meses": 6,
  "fecha_inicio": "2025-11-01",
  "fecha_fin": "2026-04-30",
  "metas_resultados": "Capacitar a 20 empleados en soldadura...",
  "presupuesto_estimado": "150000.00",
  "riesgos": "Posible falta de instructores calificados",
  "created_at": "2025-10-29T10:00:00.000000Z",
  "updated_at": "2025-10-29T10:00:00.000000Z"
}
```

---

### POST `/api/fichas-accion`

Crear una nueva ficha de acción.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "titulo": "Plan de Capacitación en Soldadura",
  "rubro": "Servicios",
  "actividad": "Capacitación",
  "area_responsable": "Recursos Humanos",
  "responsable_nombre": "María González",
  "responsable_cargo": "Jefe de RRHH",
  "responsable_email": "maria.gonzalez@example.com",
  "responsable_telefono": "2644123456",
  "descripcion": "Plan de capacitación en técnicas de soldadura avanzada para empleados del sector industrial.",
  "tiempo_ejecucion_meses": 6,
  "fecha_inicio": "2025-11-01",
  "fecha_fin": "2026-04-30",
  "metas_resultados": "Capacitar a 20 empleados en técnicas de soldadura y certificarlos.",
  "presupuesto_estimado": 150000.00,
  "riesgos": "Posible falta de instructores calificados"
}
```

**Validaciones:**
- `titulo`: requerido, string, máximo 255 caracteres
- `rubro`: requerido, debe ser "Servicios" o "Bienes"
- `actividad`: requerido, string, máximo 255 caracteres
- `area_responsable`: requerido, string, máximo 255 caracteres
- `responsable_nombre`: requerido, string, máximo 255 caracteres
- `responsable_cargo`: requerido, string, máximo 255 caracteres
- `responsable_email`: requerido, email válido
- `responsable_telefono`: requerido, string, máximo 50 caracteres
- `descripcion`: requerido, texto
- `tiempo_ejecucion_meses`: requerido, entero, mínimo 1
- `fecha_inicio`: opcional, fecha válida
- `fecha_fin`: opcional, fecha válida, debe ser >= fecha_inicio
- `metas_resultados`: requerido, texto
- `presupuesto_estimado`: requerido, numérico, mínimo 0
- `riesgos`: opcional, texto

**Response 201:**
```json
{
  "message": "Ficha de acción creada exitosamente",
  "data": {
    "id": 1,
    "user_id": 1,
    "titulo": "Plan de Capacitación en Soldadura",
    ...
  }
}
```

---

### PUT `/api/fichas-accion/{id}`

Actualizar una ficha de acción existente.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:** (mismos campos que POST)

**Response 200:**
```json
{
  "message": "Ficha de acción actualizada exitosamente",
  "data": { ... }
}
```

---

### DELETE `/api/fichas-accion/{id}`

Eliminar una ficha de acción.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "message": "Ficha de acción eliminada correctamente"
}
```

---

### GET `/api/fichas-accion/rubros-economicos`

Obtener los rubros económicos disponibles.

**Autenticación:** No requerida

**Response 200:**
```json
{
  "Servicios": [
    "Técnicos y profesionales",
    "Salud",
    "Transporte",
    "Alojamiento y comidas",
    "Comunicación e Información",
    "Financieros y seguros",
    "Actividades inmobiliarias",
    "Actividades científicas y técnicas",
    "Administrativas y de apoyo",
    "Sociales y otros"
  ],
  "Bienes": [
    "Agricultura y ganadería",
    "Silvicultura y pesca",
    "Extracción de petróleo, gas y minerales",
    "Manufactura",
    "Suministros de electricidad, agua y gas",
    "Construcción"
  ]
}
```

---

### POST `/api/fichas-accion/importar`

Importar fichas de acción desde un archivo CSV.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body:**
- `file`: Archivo CSV

**Response 200:**
```json
{
  "message": "Importación exitosa",
  "importados": 5,
  "errores": []
}
```

---

## Endpoints de Políticas de Contratación

> 🔒 **Todos los endpoints requieren:** Autenticación + **Empresa Activa**  
> **Middleware:** `['auth:sanctum', 'empresa.activa']`

### GET `/api/politicas-contratacion`

Listar políticas de contratación del usuario autenticado.

**Autenticación:** Requerida + **Empresa Activa**

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `sort_by` (opcional, default: created_at)
- `sort_order` (opcional, default: desc)
- `per_page` (opcional, default: 15)

**Response 200:**
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "igualdad_genero": true,
      "conciliacion_trabajo_familia": true,
      "lucha_discriminacion": true,
      "profesionalizacion_capacitacion": false,
      "gestion_compliance": true,
      "inclusion_zona_influencia": false,
      "observaciones": "Estamos trabajando en implementar políticas de capacitación",
      "created_at": "2025-10-29T10:00:00.000000Z",
      "updated_at": "2025-10-29T10:00:00.000000Z",
      "user": {
        "id": 1,
        "name": "Juan Pérez",
        "email": "juan.perez@example.com"
      }
    }
  ],
  "per_page": 15,
  "total": 1
}
```

---

### GET `/api/politicas-contratacion/{id}`

Obtener una política de contratación específica.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": 1,
  "user_id": 1,
  "igualdad_genero": true,
  "conciliacion_trabajo_familia": true,
  "lucha_discriminacion": true,
  "profesionalizacion_capacitacion": false,
  "gestion_compliance": true,
  "inclusion_zona_influencia": false,
  "observaciones": "Estamos trabajando en implementar políticas de capacitación",
  "created_at": "2025-10-29T10:00:00.000000Z",
  "updated_at": "2025-10-29T10:00:00.000000Z"
}
```

---

### POST `/api/politicas-contratacion`

Crear una nueva política de contratación.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "igualdad_genero": true,
  "conciliacion_trabajo_familia": true,
  "lucha_discriminacion": true,
  "profesionalizacion_capacitacion": false,
  "gestion_compliance": true,
  "inclusion_zona_influencia": false,
  "observaciones": "Estamos trabajando en implementar políticas de capacitación"
}
```

**Validaciones:**
- Todos los campos booleanos son requeridos
- `observaciones`: opcional, texto

**Response 201:**
```json
{
  "message": "Política de contratación registrada exitosamente",
  "data": {
    "id": 1,
    "user_id": 1,
    "igualdad_genero": true,
    ...
  }
}
```

---

### PUT `/api/politicas-contratacion/{id}`

Actualizar una política de contratación.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:** (mismos campos que POST)

**Response 200:**
```json
{
  "message": "Política de contratación actualizada exitosamente",
  "data": { ... }
}
```

---

### DELETE `/api/politicas-contratacion/{id}`

Eliminar una política de contratación.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "message": "Política de contratación eliminada correctamente"
}
```

---

## Endpoints de Capacitaciones

> 🔒 **Todos los endpoints requieren:** Autenticación + **Empresa Activa**  
> **Middleware:** `['auth:sanctum', 'empresa.activa']`

### GET `/api/capacitaciones`

Listar capacitaciones del usuario autenticado.

**Autenticación:** Requerida + **Empresa Activa**

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "tematica": "Seguridad e Higiene en el Trabajo",
      "cantidad_asistentes": 25,
      "horas_capacitacion": "16.00",
      "tipo_capacitacion": "Obligatoria por norma",
      "impartida_por": "Instituciones educativas",
      "genera_certificacion": true,
      "archivo_adjunto": "capacitaciones/1730203200_certificado.pdf",
      "plan_12_meses": true,
      "acreditacion_oficial": true,
      "created_at": "2025-10-29T10:00:00.000000Z",
      "updated_at": "2025-10-29T10:00:00.000000Z"
    }
  ],
  "per_page": 10,
  "total": 1
}
```

---

### GET `/api/capacitaciones/{id}`

Obtener una capacitación específica.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": 1,
  "user_id": 1,
  "tematica": "Seguridad e Higiene en el Trabajo",
  "cantidad_asistentes": 25,
  "horas_capacitacion": "16.00",
  "tipo_capacitacion": "Obligatoria por norma",
  "impartida_por": "Instituciones educativas",
  "genera_certificacion": true,
  "archivo_adjunto": "capacitaciones/1730203200_certificado.pdf",
  "plan_12_meses": true,
  "acreditacion_oficial": true,
  "created_at": "2025-10-29T10:00:00.000000Z",
  "updated_at": "2025-10-29T10:00:00.000000Z"
}
```

---

### POST `/api/capacitaciones`

Crear una nueva capacitación.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body (FormData):**
```
tematica: "Seguridad e Higiene en el Trabajo"
cantidad_asistentes: 25
horas_capacitacion: 16.00
tipo_capacitacion: "Obligatoria por norma"
impartida_por: "Instituciones educativas"
genera_certificacion: true
archivo_adjunto: [archivo PDF/DOC/DOCX/XLS/XLSX]
plan_12_meses: true
acreditacion_oficial: true
```

**Validaciones:**
- `tematica`: requerido, string, máximo 255 caracteres
- `cantidad_asistentes`: requerido, entero, mínimo 1
- `horas_capacitacion`: requerido, numérico, mínimo 0
- `tipo_capacitacion`: requerido, "Obligatoria por norma" o "Mejora de capacidades"
- `impartida_por`: requerido, "Personal interno", "Instituciones educativas" o "Consultores independientes"
- `genera_certificacion`: requerido, booleano
- `archivo_adjunto`: opcional, archivo PDF/DOC/DOCX/XLS/XLSX, máximo 10MB
- `plan_12_meses`: requerido, booleano
- `acreditacion_oficial`: requerido, booleano

**Response 201:**
```json
{
  "id": 1,
  "user_id": 1,
  "tematica": "Seguridad e Higiene en el Trabajo",
  "cantidad_asistentes": 25,
  ...
}
```

---

### PUT `/api/capacitaciones/{id}`

Actualizar una capacitación existente.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body:** (mismos campos que POST)

**Nota:** Si se envía un nuevo archivo, el anterior se elimina automáticamente.

**Response 200:**
```json
{
  "id": 1,
  "user_id": 1,
  ...
}
```

---

### DELETE `/api/capacitaciones/{id}`

Eliminar una capacitación.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Nota:** El archivo adjunto también se elimina automáticamente.

**Response 200:**
```json
{
  "message": "Capacitación eliminada correctamente"
}
```

---

### GET `/api/capacitaciones/{id}/descargar`

Descargar el archivo adjunto de una capacitación.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response:** Descarga del archivo

**Response 404:**
```json
{
  "message": "No hay archivo adjunto"
}
```

---

## Endpoints de Empleados

> 🔒 **Todos los endpoints requieren:** Autenticación + **Empresa Activa**  
> **Middleware:** `['auth:sanctum', 'empresa.activa']`

### GET `/api/empleados`

Listar empleados del usuario autenticado.

**Autenticación:** Requerida + **Empresa Activa**

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "current_page": 1,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "dni": "12345678",
      "cuil": "20-12345678-9",
      "direccion": "Av. Libertador 1234",
      "codigo_postal": "5400",
      "origen_empleado": "Empleado Local de la Comunidad",
      "genero": "Masculino",
      "nivel_educativo": "Universitario completo (grado)",
      "jerarquia_empresa": "Personal técnico - profesional no jerárquico",
      "created_at": "2025-10-29T10:00:00.000000Z",
      "updated_at": "2025-10-29T10:00:00.000000Z"
    }
  ],
  "per_page": 10,
  "total": 1
}
```

---

### GET `/api/empleados/{id}`

Obtener un empleado específico.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "id": 1,
  "user_id": 1,
  "dni": "12345678",
  "cuil": "20-12345678-9",
  "direccion": "Av. Libertador 1234",
  "codigo_postal": "5400",
  "origen_empleado": "Empleado Local de la Comunidad",
  "genero": "Masculino",
  "nivel_educativo": "Universitario completo (grado)",
  "jerarquia_empresa": "Personal técnico - profesional no jerárquico",
  "created_at": "2025-10-29T10:00:00.000000Z",
  "updated_at": "2025-10-29T10:00:00.000000Z"
}
```

---

### POST `/api/empleados`

Crear un nuevo empleado.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "dni": "12345678",
  "cuil": "20-12345678-9",
  "direccion": "Av. Libertador 1234",
  "codigo_postal": "5400",
  "origen_empleado": "Empleado Local de la Comunidad",
  "genero": "Masculino",
  "nivel_educativo": "Universitario completo (grado)",
  "jerarquia_empresa": "Personal técnico - profesional no jerárquico"
}
```

**Validaciones:**
- `dni`: requerido, string, máximo 20 caracteres
- `cuil`: requerido, string, máximo 20 caracteres
- `direccion`: requerido, string, máximo 255 caracteres
- `codigo_postal`: requerido, string, máximo 20 caracteres
- `origen_empleado`: requerido, uno de los valores ENUM válidos
- `genero`: requerido, "Femenino", "Masculino" o "Otro"
- `nivel_educativo`: requerido, uno de los valores ENUM válidos
- `jerarquia_empresa`: requerido, uno de los valores ENUM válidos

**Nota:** El CUIL se calcula automáticamente en el frontend usando el algoritmo oficial argentino.

**Response 201:**
```json
{
  "id": 1,
  "user_id": 1,
  "dni": "12345678",
  "cuil": "20-12345678-9",
  ...
}
```

---

### PUT `/api/empleados/{id}`

Actualizar un empleado existente.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:** (mismos campos que POST)

**Response 200:**
```json
{
  "id": 1,
  "user_id": 1,
  ...
}
```

---

### DELETE `/api/empleados/{id}`

Eliminar un empleado.

**Autenticación:** Requerida

**Headers:**
```
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "message": "Empleado eliminado correctamente"
}
```

---

## Códigos de Estado HTTP

| Código | Descripción | Uso |
|--------|-------------|-----|
| 200 | OK | Petición exitosa |
| 201 | Created | Recurso creado exitosamente |
| 401 | Unauthorized | No autenticado o token inválido |
| 403 | Forbidden | Autenticado pero sin permisos o empresa no activa |
| 404 | Not Found | Recurso no encontrado |
| 422 | Unprocessable Entity | Error de validación |
| 500 | Internal Server Error | Error del servidor |

**Respuestas 403 por Empresa No Activa:**

Cuando una empresa no está en estado `activo`, el middleware retorna HTTP 403 con información específica:

```json
{
  "message": "Su empresa está pendiente de aprobación. Recibirá un email cuando sea activada.",
  "estado_empresa": "pendiente_aprobacion",
  "info": "Por favor aguarde la verificación por parte del administrador."
}
```

```json
{
  "message": "Su empresa fue rechazada. Contacte al administrador para más información.",
  "estado_empresa": "rechazado",
  "notas": "Motivo del rechazo..."
}
```

```json
{
  "message": "Su empresa está suspendida. Contacte al administrador.",
  "estado_empresa": "suspendido",
  "notas": "Motivo de la suspensión..."
}
```

---

## Middleware y Seguridad

### EmpresaActivaMiddleware

**Propósito:** Garantizar que solo usuarios de empresas aprobadas puedan acceder a los módulos del sistema.

**Ubicación:** `app/Http/Middleware/EmpresaActivaMiddleware.php`

**Alias:** `empresa.activa`

**Registro:** `bootstrap/app.php`

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'empresa.activa' => \App\Http\Middleware\EmpresaActivaMiddleware::class,
    ]);
})
```

#### Funcionamiento

1. **Verificación de rol:**
   - Si el usuario es `super_admin` → **PERMITE** acceso sin verificar empresa
   
2. **Verificación de empresa:**
   - Obtiene la empresa del usuario (`$user->empresaMinera`)
   - Verifica el estado de la empresa
   
3. **Bloqueo por estado:**
   - `pendiente_aprobacion` → HTTP 403
   - `rechazado` → HTTP 403
   - `suspendido` → HTTP 403
   
4. **Acceso permitido:**
   - `activo` → ✅ Continúa la petición

#### Aplicación en Rutas

**Rutas con middleware completo (TODAS las operaciones bloqueadas):**

```php
Route::middleware(['auth:sanctum', 'empresa.activa'])->prefix('proveedores-locales')->group(function () {
    Route::get('/', [ProveedorLocalController::class, 'index']);
    Route::post('/', [ProveedorLocalController::class, 'store']);
    Route::put('/{id}', [ProveedorLocalController::class, 'update']);
    Route::delete('/{id}', [ProveedorLocalController::class, 'destroy']);
    // ...
});
```

**Módulos afectados:**
- ✅ Proveedores Locales
- ✅ Fichas de Acción
- ✅ Políticas de Contratación
- ✅ Capacitaciones
- ✅ Empleados

**Rutas con middleware parcial (solo escritura bloqueada):**

```php
Route::middleware('auth:sanctum')->prefix('empresas-mineras')->group(function () {
    // Lectura permitida sin empresa activa
    Route::get('/', [EmpresaMineraController::class, 'index']);
    Route::get('/{id}', [EmpresaMineraController::class, 'show']);
    
    // Escritura requiere empresa activa
    Route::middleware('empresa.activa')->group(function () {
        Route::post('/', [EmpresaMineraController::class, 'store']);
        Route::put('/{id}', [EmpresaMineraController::class, 'update']);
        Route::delete('/{id}', [EmpresaMineraController::class, 'destroy']);
    });
});
```

**Módulos afectados:**
- 📖 Empresas Mineras (lectura libre, escritura bloqueada)
- 📖 Usuarios (lectura libre, escritura bloqueada)

**Rutas sin middleware (acceso público):**
- ✅ `/api/register-with-company` - Registro de empresas
- ✅ `/api/login` - Inicio de sesión
- ✅ `/api/logout` - Cierre de sesión
- ✅ `/api/me` - Información del usuario
- ✅ `/api/proveedores-locales/localidades` - Datos de opciones
- ✅ `/api/proveedores-locales/rubros` - Datos de opciones
- ✅ `/api/fichas-accion/rubros-economicos` - Datos de opciones

**Rutas solo para super_admin:**
- 🔒 `/api/verificacion/*` - Todos los endpoints de verificación

#### Respuestas del Middleware

**Estado: pendiente_aprobacion**
```json
{
  "message": "Su empresa está pendiente de aprobación. Recibirá un email cuando sea activada.",
  "estado_empresa": "pendiente_aprobacion",
  "info": "Por favor aguarde la verificación por parte del administrador."
}
```

**Estado: rechazado**
```json
{
  "message": "Su empresa fue rechazada. Contacte al administrador para más información.",
  "estado_empresa": "rechazado",
  "notas": "CUIT no válido. Documentación incompleta."
}
```

**Estado: suspendido**
```json
{
  "message": "Su empresa está suspendida. Contacte al administrador.",
  "estado_empresa": "suspendido",
  "notas": "Actividades sospechosas detectadas."
}
```

### Sanctum Authentication

**Token Generation:**
- Los tokens se generan en `/api/login` y `/api/register-with-company`
- Tipo: Bearer Token
- Almacenamiento frontend: localStorage
- Header requerido: `Authorization: Bearer {token}`

**Token Validation:**
- Middleware: `auth:sanctum`
- Verifica que el token sea válido
- Carga el usuario autenticado en `$request->user()`

**Token Expiration:**
- Los tokens no expiran automáticamente
- Se pueden revocar con `/api/logout`

### Protección CSRF

Laravel Sanctum maneja automáticamente la protección CSRF para peticiones desde el mismo dominio.

**Configuración en `.env`:**
```env
SANCTUM_STATEFUL_DOMAINS=localhost:3000
SESSION_DOMAIN=localhost
```

### Seguridad de Archivos

**Subida de archivos (Capacitaciones):**
- Tamaño máximo: 10MB
- Formatos permitidos: PDF, DOC, DOCX, XLS, XLSX
- Almacenamiento: `storage/app/public/capacitaciones/`
- Nombrado: `{timestamp}_{nombre_original}`
- Validación: Mediante tipos MIME

**Acceso a archivos:**
```php
Route::get('/capacitaciones/{id}/descargar', [CapacitacionController::class, 'descargarArchivo'])
    ->middleware(['auth:sanctum', 'empresa.activa']);
```

---

## Validaciones y Reglas de Negocio

### Autenticación y Autorización

1. **Todos los endpoints protegidos requieren un token de autenticación válido**
   - El token se obtiene mediante `/api/login` o `/api/register-with-company`
   - Se envía en el header: `Authorization: Bearer {token}`

2. **Propiedad de recursos**
   - Los usuarios solo pueden ver, editar y eliminar sus propios registros
   - El campo `user_id` se asigna automáticamente al crear un recurso
   - No se puede modificar el `user_id` de un recurso existente

3. **Verificación de estado de empresa**
   - La mayoría de endpoints requieren que la empresa esté en estado `activo`
   - Los usuarios de empresas `pendiente_aprobacion`, `rechazado` o `suspendido` reciben HTTP 403
   - El `super_admin` tiene acceso total sin verificación de estado de empresa

4. **Roles y permisos**
   - `super_admin`: Acceso completo, puede aprobar/rechazar empresas
   - `admin_empresa`: Puede gestionar datos de su empresa (si está activa)
   - `usuario`: Puede registrar datos de su empresa (si está activa)

### Validaciones Globales

1. **Campos requeridos**
   - Todos los campos marcados como "required" deben estar presentes en la petición
   - Los campos string no pueden estar vacíos

2. **Tipos de datos**
   - Los campos numéricos deben ser números válidos
   - Los campos booleanos deben ser `true` o `false`
   - Las fechas deben tener formato ISO 8601 (YYYY-MM-DD)

3. **Longitudes máximas**
   - Los campos string tienen longitudes máximas específicas
   - Las violaciones resultan en error 422

### Validaciones Específicas

**Proveedores Locales:**
- El CUIT debe tener exactamente 11 dígitos
- El CUIT debe ser único en todo el sistema
- La categoría debe corresponder al rubro seleccionado
- La facturación anual debe ser >= 0

**Fichas de Acción:**
- El tiempo de ejecución debe ser >= 1 mes
- La fecha de fin debe ser >= fecha de inicio
- El presupuesto estimado debe ser >= 0
- El email del responsable debe ser válido

**Capacitaciones:**
- La cantidad de asistentes debe ser >= 1
- Las horas de capacitación deben ser >= 0
- Los archivos adjuntos tienen un tamaño máximo de 10MB
- Solo se aceptan archivos PDF, DOC, DOCX, XLS, XLSX

**Empleados:**
- El CUIL se calcula automáticamente en el frontend
- El cálculo usa el algoritmo oficial argentino
- El prefijo es 20 para Masculino/Otro, 27 para Femenino
- El dígito verificador se calcula con multiplicadores [5,4,3,2,7,6,5,4,3,2]

### Borrado Lógico

Todas las entidades usan **soft deletes**:
- Los registros eliminados no se borran físicamente
- Se marca el campo `deleted_at` con la fecha de eliminación
- Los registros eliminados no aparecen en listados
- Se pueden restaurar manualmente desde la base de datos

---

## Notas Técnicas

### Paginación

Todos los endpoints que listan recursos devuelven resultados paginados:

```json
{
  "current_page": 1,
  "data": [...],
  "first_page_url": "...",
  "from": 1,
  "last_page": 5,
  "last_page_url": "...",
  "next_page_url": "...",
  "path": "...",
  "per_page": 15,
  "prev_page_url": null,
  "to": 15,
  "total": 73
}
```

### Archivos

Los archivos se almacenan en:
- **Directorio:** `storage/app/public/capacitaciones/`
- **Nombrado:** `{timestamp}_{nombre_original}`
- **Acceso público:** Requiere ejecutar `php artisan storage:link`

### CORS

El backend debe configurar CORS para aceptar peticiones desde el frontend (puerto 3000):

```php
// config/cors.php
'paths' => ['api/*'],
'allowed_origins' => ['http://localhost:3000'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

### Variables de Entorno

Configurar en `.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=indicadores_mineria
DB_USERNAME=postgres
DB_PASSWORD=tu_password

SANCTUM_STATEFUL_DOMAINS=localhost:3000
SESSION_DOMAIN=localhost
```

---

## Ejemplos de Uso con cURL

### Registro de Usuario

```bash
curl -X POST http://localhost:8001/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan.perez@example.com",
    "password": "password123",
    "password_confirmation": "password123"
  }'
```

### Login

```bash
curl -X POST http://localhost:8001/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan.perez@example.com",
    "password": "password123"
  }'
```

### Crear Proveedor

```bash
curl -X POST http://localhost:8001/api/proveedores-locales \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {tu_token}" \
  -d '{
    "razon_social": "Constructora San Juan SA",
    "cuit": "30123456789",
    "localidad": "Capital",
    "rubro": "Bienes",
    "categoria": "Materiales de Construcción",
    "proveedor_principal": "si",
    "categoria_arca": "A",
    "facturacion_anual": 5000000.00
  }'
```

### Listar Empleados

```bash
curl -X GET http://localhost:8001/api/empleados \
  -H "Authorization: Bearer {tu_token}"
```

---

## Diagrama de Relaciones

```
empresas_mineras
  ├─ hasMany → users
  └─ belongsTo → users (aprobador)

users
  ├─ belongsTo → empresas_mineras
  ├─ hasMany → proveedores_locales
  ├─ hasMany → fichas_accion
  ├─ hasMany → politicas_contratacion
  ├─ hasMany → capacitaciones
  └─ hasMany → empleados

proveedores_locales
  └─ belongsTo → users

fichas_accion
  └─ belongsTo → users

politicas_contratacion
  └─ belongsTo → users

capacitaciones
  └─ belongsTo → users

empleados
  └─ belongsTo → users
```

---

## Credenciales de Prueba

### Super Administrador (Sistema)

```
Email: admin@sistema.com
Password: admin123
Rol: super_admin
Empresa: Administración Central del Sistema (activo)
```

**Permisos:**
- Acceso total al sistema
- Aprobar, rechazar, suspender y reactivar empresas
- Ver todas las empresas registradas
- Gestionar usuarios y datos sin restricciones

### Empresa de Prueba (Pendiente de Aprobación)

```
Empresa: Minera San Ignacio S.A.
CUIT: 30xxxxxxxxx
Estado: pendiente_aprobacion

Usuario Admin:
Email: juan@sanjorge.com
Password: [según configuración]
Rol: admin_empresa
```

**Estado:**
- Puede hacer login ✅
- NO puede acceder a módulos del sistema ❌
- Debe esperar aprobación del super_admin

---

## Comandos Útiles

### Migrar Base de Datos

```bash
cd backend
php artisan migrate
```

### Verificar Estado de Empresas

```bash
php artisan tinker

# Ver todas las empresas con sus estados
\App\Models\EmpresaMinera::all()->each(function($e) {
    echo "ID: $e->id | $e->nombre | Estado: $e->estado\n";
});

# Ver empresa específica
$empresa = \App\Models\EmpresaMinera::find(3);
echo $empresa->estado;
```

### Aprobar Empresa Manualmente

```bash
php artisan tinker

$empresa = \App\Models\EmpresaMinera::find(3);
$empresa->estado = 'activo';
$empresa->fecha_aprobacion = now();
$empresa->aprobado_por = 1; // ID del super_admin
$empresa->notas_verificacion = 'Aprobado manualmente';
$empresa->save();
```

### Limpiar Caché

```bash
php artisan route:clear
php artisan config:clear
php artisan cache:clear
```

### Crear Super Admin

```bash
php artisan tinker

# Crear empresa del sistema
$empresa = \App\Models\EmpresaMinera::create([
    'nombre' => 'Administración Central del Sistema',
    'cuit' => '30000000001',
    'domicilio' => 'Av. Sistema 100',
    'localidad' => 'Capital',
    'telefono' => '2644000000',
    'email' => 'sistema@admin.com',
    'estado' => 'activo'
]);

# Crear super admin
$user = \App\Models\User::create([
    'name' => 'Super Admin',
    'email' => 'admin@sistema.com',
    'password' => bcrypt('admin123'),
    'rol' => 'super_admin',
    'empresa_minera_id' => $empresa->id
]);

echo "Super Admin creado exitosamente!\n";
echo "Email: admin@sistema.com\n";
echo "Password: admin123\n";
```

---

**Última actualización:** 31 de octubre de 2025  
**Versión del documento:** 2.0  
**Cambios principales:**
- Sistema de roles (super_admin, admin_empresa, usuario)
- Tabla empresas_mineras con estados de aprobación
- Middleware EmpresaActivaMiddleware
- Endpoints de verificación de empresas
- Flujo de aprobación manual
- Bloqueo de acceso para empresas no activas
