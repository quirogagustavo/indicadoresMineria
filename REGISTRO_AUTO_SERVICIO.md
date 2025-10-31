# Registro Auto-Servicio de Empresas Mineras

## Descripción General

Esta funcionalidad permite que nuevas empresas mineras se registren en el sistema de forma autónoma, sin necesidad de intervención del super administrador. Al completar el proceso de registro:

1. Se crea automáticamente la empresa minera en el sistema
2. Se crea el usuario como **administrador de la empresa** (`admin_empresa`)
3. El usuario recibe acceso inmediato al sistema con su token de autenticación

## Flujo de Registro

### 1. Acceso al Formulario de Registro

Desde la pantalla de login, los usuarios verán un botón prominente:

```
🏢 Registrar Nueva Empresa Minera
```

Al hacer clic, se abre el formulario de registro con dos secciones:

### 2. Datos de la Empresa Minera

**Campos obligatorios:**
- **Nombre de la Empresa**: Razón social completa
- **CUIT**: 11 dígitos sin guiones (se valida unicidad)

**Campos opcionales:**
- Domicilio
- Localidad
- Teléfono
- Email de la empresa

### 3. Datos del Usuario

**Campos obligatorios:**
- **Nombre Completo**: Nombre del representante
- **Email**: Correo electrónico (se valida unicidad y formato)
- **Contraseña**: Mínimo 6 caracteres
- **Confirmar Contraseña**: Debe coincidir con la contraseña

## Endpoint Backend

### POST `/api/register-with-company`

**Ruta pública** (no requiere autenticación)

**Request Body:**
```json
{
  "user": {
    "name": "Juan Pérez",
    "email": "juan.perez@minera.com",
    "password": "password123",
    "password_confirmation": "password123"
  },
  "empresa": {
    "nombre": "Minera San Jorge S.A.",
    "cuit": "30123456789",
    "domicilio": "Av. Libertador 1234",
    "localidad": "San Juan",
    "telefono": "+54 264 4123456",
    "email": "info@minerasanjorge.com"
  }
}
```

**Response exitoso (201 Created):**
```json
{
  "message": "Registro exitoso",
  "empresa": {
    "id": 1,
    "nombre": "Minera San Jorge S.A.",
    "cuit": "30123456789",
    ...
  },
  "user": {
    "id": 1,
    "name": "Juan Pérez",
    "email": "juan.perez@minera.com",
    "rol": "admin_empresa",
    "empresa_minera_id": 1,
    ...
  },
  "access_token": "1|xyz...",
  "token_type": "Bearer"
}
```

**Response con errores (422 Unprocessable Entity):**
```json
{
  "message": "Error de validación",
  "errors": {
    "user.email": ["Este email ya está registrado"],
    "empresa.cuit": ["Esta empresa ya está registrada"]
  }
}
```

## Validaciones

### Empresa
- `nombre`: requerido, máximo 255 caracteres
- `cuit`: requerido, exactamente 11 dígitos, único en el sistema
- `domicilio`: opcional, máximo 255 caracteres
- `localidad`: opcional, máximo 100 caracteres
- `telefono`: opcional, máximo 50 caracteres
- `email`: opcional, formato email válido, máximo 255 caracteres

### Usuario
- `name`: requerido, máximo 255 caracteres
- `email`: requerido, formato email válido, único en el sistema
- `password`: requerido, mínimo 6 caracteres
- `password_confirmation`: requerido, debe coincidir con password

## Seguridad y Transacciones

### Atomicidad
El proceso usa `DB::transaction()` para garantizar que:
- Si la creación de la empresa falla, no se crea el usuario
- Si la creación del usuario falla, se revierte la empresa
- Ambas operaciones son atómicas

### Permisos Automáticos
Al registrarse, el usuario recibe automáticamente:
- Rol: `admin_empresa`
- Permisos completos sobre su empresa:
  - Gestionar proveedores locales
  - Gestionar fichas de acción
  - Gestionar políticas de contratación
  - Gestionar capacitaciones
  - Gestionar empleados
  - Crear y gestionar usuarios de su empresa

### Aislamiento de Datos
Los datos están completamente aislados por `empresa_minera_id`:
- Un `admin_empresa` solo ve y gestiona datos de su propia empresa
- No puede acceder a datos de otras empresas
- Los filtros se aplican automáticamente en todos los controladores

## Interfaz de Usuario

### Componente: `RegisterWithCompany.jsx`

**Características:**
- Formulario de dos secciones claramente diferenciadas
- Validación en tiempo real de campos
- Mensajes de error descriptivos
- Formateo automático del CUIT (solo números)
- Diseño responsive (mobile-friendly)
- Feedback visual durante el envío
- Botón para volver al login

### Estilos Visuales
- Secciones con iconos: 🏢 (Empresa) y 👤 (Usuario)
- Campos obligatorios marcados con asterisco rojo
- Errores mostrados debajo de cada campo
- Nota informativa sobre privilegios del administrador
- Gradiente corporativo consistente con el login

## Flujo Post-Registro

1. **Registro exitoso** → El usuario es redirigido automáticamente al dashboard
2. **Token guardado** → Se almacena en `localStorage` para sesión persistente
3. **Usuario autenticado** → Acceso inmediato a todas las funcionalidades
4. **Dashboard personalizado** → Muestra el nombre de su empresa en el sidebar
5. **Gestión completa** → Puede empezar a cargar datos inmediatamente

## Roles y Jerarquía

### `super_admin`
- Acceso global al sistema
- Gestiona todas las empresas
- Crea y gestiona usuarios de todas las empresas
- Accede a estadísticas globales

### `admin_empresa` (creado por auto-registro)
- Acceso limitado a su empresa
- Gestiona usuarios de su empresa
- Gestiona todos los indicadores de su empresa
- No ve datos de otras empresas

### `usuario`
- Acceso limitado a su empresa
- Solo lectura o permisos específicos
- Creado por el `admin_empresa` de su compañía

## Casos de Uso

### Caso 1: Nueva Empresa se Registra
```
1. Representante de "Minera del Sur" visita la aplicación
2. Hace clic en "Registrar Nueva Empresa Minera"
3. Completa datos de la empresa y sus datos personales
4. Sistema crea empresa con ID=5
5. Sistema crea usuario vinculado a empresa ID=5 con rol admin_empresa
6. Usuario accede inmediatamente con token generado
7. Comienza a cargar proveedores locales de su empresa
```

### Caso 2: CUIT Duplicado
```
1. Usuario intenta registrar empresa con CUIT ya existente
2. Backend valida y rechaza con error 422
3. Frontend muestra: "Esta empresa ya está registrada"
4. Usuario puede corregir o contactar soporte
```

### Caso 3: Email Duplicado
```
1. Usuario intenta usar email ya registrado
2. Backend valida y rechaza
3. Frontend muestra: "Este email ya está registrado"
4. Usuario puede usar otro email o hacer login
```

## Testing

### Pruebas Manuales Recomendadas

1. **Registro exitoso:**
   - Completar todos los campos obligatorios
   - Verificar creación de empresa en BD
   - Verificar creación de usuario con rol correcto
   - Verificar vinculación empresa-usuario
   - Verificar auto-login

2. **Validaciones:**
   - CUIT incorrecto (menos de 11 dígitos)
   - CUIT duplicado
   - Email inválido
   - Email duplicado
   - Contraseñas no coinciden
   - Campos vacíos

3. **Transaccionalidad:**
   - Simular error en creación de usuario
   - Verificar que empresa no se crea
   - Verificar rollback completo

### Pruebas con Postman/cURL

```bash
# Registro exitoso
curl -X POST http://localhost:8001/api/register-with-company \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "name": "Test User",
      "email": "test@example.com",
      "password": "password123",
      "password_confirmation": "password123"
    },
    "empresa": {
      "nombre": "Empresa Test",
      "cuit": "30987654321",
      "localidad": "San Juan"
    }
  }'

# Verificar CUIT duplicado
curl -X POST http://localhost:8001/api/register-with-company \
  -H "Content-Type: application/json" \
  -d '{
    "empresa": {
      "cuit": "30987654321",
      ...
    }
  }'
```

## Mantenimiento y Monitoreo

### Logs a Revisar
- Errores de validación frecuentes
- CUITs duplicados (posibles intentos de re-registro)
- Emails duplicados
- Fallos en transacciones

### Métricas Importantes
- Tasa de registro exitoso vs rechazado
- Tiempo promedio de registro
- Empresas registradas por período
- Errores de validación más comunes

## Consideraciones de Producción

1. **Rate Limiting**: Implementar límite de intentos por IP
2. **CAPTCHA**: Agregar verificación anti-bot
3. **Email Verification**: Enviar email de confirmación (futuro)
4. **Logs**: Registrar todos los intentos de registro
5. **Monitoreo**: Alertas sobre registros sospechosos masivos
6. **Backup**: Asegurar respaldo de empresas recién creadas

## Soporte y Troubleshooting

### Problema: Usuario no puede registrarse
**Posibles causas:**
- CUIT ya existe → Verificar en BD si empresa existe
- Email ya existe → Usuario puede haber olvidado que se registró
- Error de validación → Revisar formato de datos

### Problema: Registro exitoso pero no puede acceder
**Posibles causas:**
- Token no guardado correctamente
- Error en localStorage del navegador
- Sesión expirada

**Solución:** Usar la función de login normal con las credenciales recién creadas

## Futuras Mejoras

- [ ] Verificación de email por correo electrónico
- [ ] Validación de CUIT contra AFIP
- [ ] Carga de documentación legal (estatuto, poder, etc.)
- [ ] Proceso de aprobación por super_admin
- [ ] Onboarding wizard post-registro
- [ ] Envío de email de bienvenida
- [ ] Dashboard de métricas de registro para super_admin

---

**Última actualización:** 30 de octubre de 2025
**Versión del sistema:** 1.0.0
**Autor:** Sistema de Indicadores Socioeconómicos - Minería
