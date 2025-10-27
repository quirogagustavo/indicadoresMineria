# Sistema de Gestión de Proveedores Locales

Sistema completo de registro y gestión de proveedores locales con frontend en React y backend en Laravel. Incluye autenticación, importación CSV masiva y gestión de categorías fiscales ARCA.

## 📋 Características

### Frontend (React 18.2.0)
- ✅ Sistema de autenticación (Login/Registro)
- ✅ **Sistema de navegación por pestañas** (Proveedores / Fichas de Acción)
- ✅ Formulario completo de registro de proveedores
- ✅ **Formulario de Fichas de Acción/Proyecto/Programa** ⭐ NUEVO
- ✅ Validación en tiempo real de CUIT
- ✅ Categorías dinámicas según rubro (Bienes/Servicios)
- ✅ **Selección múltiple de rubros económicos** ⭐ NUEVO
- ✅ Campo de categoría fiscal ARCA (A-F)
- ✅ Lista de proveedores con filtros y búsqueda
- ✅ **Lista de fichas de acción con información resumida** ⭐ NUEVO
- ✅ Edición y eliminación de registros
- ✅ **Importación CSV masiva** con validación
- ✅ Modal de ayuda con formato CSV
- ✅ Descarga de plantilla CSV
- ✅ Interfaz responsive y moderna
- ✅ Manejo de errores detallado
- ✅ Paginación
- ✅ Vista pública vs autenticada

### Backend (Laravel + PostgreSQL)
- ✅ API RESTful completa
- ✅ Autenticación con Laravel Sanctum
- ✅ Gestión de usuarios y tokens
- ✅ **Módulo de Proveedores Locales**
  - Validación de datos en servidor
  - Validación de CUIT con algoritmo oficial AFIP
  - Importación CSV masiva con reporte de errores
  - Categorías ARCA (Agencia de Recaudación y Control Aduanero)
  - Formato argentino para facturación (punto/coma)
- ✅ **Módulo de Fichas de Acción/Proyecto/Programa** ⭐ NUEVO
  - Gestión completa de acciones y proyectos
  - Rubros económicos múltiples
  - Información de responsables
  - Planificación temporal y presupuesto
  - Registro de metas y riesgos
- ✅ Soft deletes
- ✅ Filtros y búsqueda avanzada
- ✅ Estadísticas
- ✅ Asociación de registros por usuario
- ✅ Endpoints organizados y documentados

## 🚀 Instalación

### Backend (Laravel)

1. **Requisitos previos**
   - PHP >= 8.1
   - Composer
   - PostgreSQL >= 13

2. **Instalación**

```bash
cd backend

# Instalar dependencias
composer install

# Copiar archivo de configuración
cp .env.example .env

# Configurar base de datos PostgreSQL en .env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=indicadores_socioeconomicos
DB_USERNAME=postgres
DB_PASSWORD=tu_password

# Generar key de la aplicación
php artisan key:generate

# Ejecutar migraciones
php artisan migrate

# Iniciar servidor
php artisan serve
```

El backend estará disponible en `http://localhost:8000`

### Frontend (React)

1. **Requisitos previos**
   - Node.js >= 16
   - npm o yarn

2. **Instalación**

```bash
cd frontend

# Instalar dependencias
npm install

# Copiar archivo de configuración
cp .env.example .env

# Configurar URL del backend en .env
REACT_APP_API_URL=http://localhost:8000/api

# Iniciar servidor de desarrollo
npm start
```

El frontend estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
indicadoresSocioEconomico/
│
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   └── Controllers/
│   │   │       └── ProveedorLocalController.php
│   │   └── Models/
│   │       └── ProveedorLocal.php
│   ├── database/
│   │   └── migrations/
│   │       └── 2025_10_21_000001_create_proveedores_locales_table.php
│   └── routes/
│       └── api.php
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ProveedorForm.jsx
    │   │   ├── ProveedorForm.css
    │   │   ├── ProveedorList.jsx
    │   │   └── ProveedorList.css
    │   └── services/
    │       └── proveedorService.js
    └── package.json
```

## 🔌 API Endpoints

### Autenticación

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/api/register` | Registrar nuevo usuario | No |
| POST | `/api/login` | Iniciar sesión | No |
| POST | `/api/logout` | Cerrar sesión | Sí |
| GET | `/api/me` | Obtener usuario actual | Sí |

### Proveedores

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| GET | `/api/proveedores-locales` | Listar proveedores | No |
| GET | `/api/proveedores-locales/{id}` | Obtener un proveedor | No |
| POST | `/api/proveedores-locales` | Crear proveedor | **Sí** |
| PUT | `/api/proveedores-locales/{id}` | Actualizar proveedor | **Sí** |
| DELETE | `/api/proveedores-locales/{id}` | Eliminar proveedor | **Sí** |
| GET | `/api/proveedores-locales/estadisticas` | Estadísticas | No |
| GET | `/api/proveedores-locales/localidades` | Listar localidades | No |
| GET | `/api/proveedores-locales/rubros` | Listar rubros | No |
| GET | `/api/proveedores-locales/categorias-bienes` | Categorías de bienes | No |
| GET | `/api/proveedores-locales/categorias-servicios` | Categorías de servicios | No |
| GET | `/api/proveedores-locales/categorias-arca` | Categorías fiscales ARCA | No |

### Importación CSV

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/api/proveedores-locales/importar` | Importar desde CSV | **Sí** |
| GET | `/api/proveedores-locales/csv-formato` | Obtener formato CSV | **Sí** |

### Ejemplo de Request - Login

```json
POST /api/login
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "password123"
}
```

### Ejemplo de Request - Crear Proveedor

```json
POST /api/proveedores-locales
Content-Type: application/json
Authorization: Bearer {token}

{
  "razon_social": "Empresa Ejemplo S.A.",
  "cuit": "20123456789",
  "localidad": "Proveedores Locales de la Comunidad",
  "rubro": "Servicios",
  "categoria": "Servicios de Salud",
  "proveedor_principal": "si",
  "categoria_arca": "A",
  "facturacion_anual": 1500000.50
}
```

### Ejemplo de Response

```json
{
  "message": "Proveedor registrado exitosamente",
  "data": {
    "id": 1,
    "razon_social": "Empresa Ejemplo S.A.",
    "cuit": "20123456789",
    "domicilio": "Av. Ejemplo 123",
    "localidad": "Buenos Aires",
    "provincia": "Buenos Aires",
    ...
    "created_at": "2025-10-21T10:30:00.000000Z",
    "updated_at": "2025-10-21T10:30:00.000000Z"
  }
}
```

## 🎨 Componentes Frontend

### ProveedorForm

Formulario completo para crear/editar proveedores con:
- Validación en tiempo real
- Validación de CUIT
- Campos organizados por secciones
- Manejo de errores
- Estados de carga

**Uso:**

```jsx
import ProveedorForm from './components/ProveedorForm';

function App() {
  const handleSuccess = () => {
    console.log('Proveedor guardado');
  };

  return (
    <ProveedorForm 
      proveedorId={null} // null para crear, ID para editar
      onSuccess={handleSuccess}
      onCancel={() => console.log('Cancelado')}
    />
  );
}
```

### ProveedorList

Lista de proveedores con:
- Tabla responsive
- Filtros de búsqueda
- Paginación
- Acciones de edición/eliminación
- Estados visuales

**Uso:**

```jsx
import ProveedorList from './components/ProveedorList';

function App() {
  return <ProveedorList />;
}
```

## 📊 Validaciones

### Campos Obligatorios
- Razón Social
- CUIT (11 dígitos válidos)
- Domicilio
- Localidad
- Provincia
- Rubro
- Productos/Servicios
- Certificación de Calidad

### Validación de CUIT

El sistema valida el CUIT usando el algoritmo oficial de AFIP:

```javascript
// Ejemplo de CUIT válido: 20-12345678-9
// El último dígito es el verificador calculado
```

## 🔒 Seguridad

### Backend
- Validación de datos en servidor
- Protección contra SQL Injection (Eloquent ORM)
- Validación de tipos de datos
- Sanitización de inputs

### Frontend
- Validación en cliente antes de enviar
- Manejo seguro de errores
- Prevención de XSS

## 🧪 Testing

### Backend (Laravel)

```bash
# Ejecutar tests
php artisan test

# Crear un test
php artisan make:test ProveedorLocalTest
```

### Frontend (React)

```bash
# Ejecutar tests
npm test
```

## 📝 Modelo de Datos

### Tabla: proveedores_locales

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | BIGINT | ID único |
| user_id | BIGINT | ID del usuario propietario |
| razon_social | VARCHAR(255) | Nombre de la empresa |
| cuit | VARCHAR(11) | CUIT único (11 dígitos) |
| localidad | VARCHAR(255) | Localidad de proveedores |
| rubro | VARCHAR(50) | Servicios o Bienes |
| categoria | VARCHAR(255) | Categoría específica |
| proveedor_principal | ENUM | si/no |
| categoria_arca | ENUM | A, B, C, D, E, F |
| facturacion_anual | DECIMAL(15,2) | Facturación anual (obligatorio) |
| created_at | TIMESTAMP | Fecha de creación |
| updated_at | TIMESTAMP | Fecha de actualización |
| deleted_at | TIMESTAMP | Soft delete |

### Localidades Válidas
1. Proveedores Locales de la Comunidad
2. Proveedores Locales Provinciales
3. Proveedores del Resto de Argentina
4. Proveedores Extranjeros

### Rubros y Categorías
- **Servicios**: 14 categorías (Transporte, Telecomunicaciones, Salud, etc.)
- **Bienes**: 7 categorías (Químicos, Maquinaria, Indumentaria, etc.)

### Categorías ARCA (Fiscales)
- **A, B, C, D, E, F**: Clasificación según Agencia de Recaudación y Control Aduanero

## 🛠️ Personalización

### Agregar Nuevos Campos

1. **Backend**: Crear migración
```bash
php artisan make:migration add_nuevo_campo_to_proveedores_locales_table
```

2. **Agregar campo al modelo**
```php
protected $fillable = [
    // ... campos existentes
    'nuevo_campo'
];
```

3. **Frontend**: Agregar al formulario
```jsx
<div className="form-group">
  <label>Nuevo Campo</label>
  <input 
    name="nuevo_campo"
    value={formData.nuevo_campo}
    onChange={handleChange}
  />
</div>
```

## 🐛 Troubleshooting

### Error CORS

Si encuentras errores de CORS, agrega en `backend/config/cors.php`:

```php
'paths' => ['api/*'],
'allowed_origins' => ['http://localhost:3000'],
```

### Error de Conexión a Base de Datos PostgreSQL

Verifica la configuración en `.env` del backend:
- Credenciales correctas
- Base de datos creada
- Servicio de PostgreSQL corriendo: `sudo systemctl status postgresql`
- Puerto 5432 abierto
- Extensión PHP PostgreSQL instalada: `php -m | grep pgsql`

Ver la guía completa en: `backend/INSTALL_POSTGRESQL.md`

### Frontend no se conecta al Backend

Verifica que la URL en `.env` del frontend sea correcta:
```
REACT_APP_API_URL=http://localhost:8000/api
```

## 📄 Licencia

Este proyecto es parte del sistema de Indicadores Socioeconómicos.

## 👥 Contribución

Para contribuir al proyecto:
1. Fork del repositorio
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit de cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📞 Soporte

Para preguntas o problemas, crear un issue en el repositorio del proyecto.
