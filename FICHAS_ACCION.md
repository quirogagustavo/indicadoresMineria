# Módulo de Fichas de Acción/Proyecto/Programa

## Descripción

Este módulo permite registrar y gestionar fichas de acción, proyectos o programas con información detallada sobre rubros económicos, responsables, tiempos de ejecución, presupuesto y riesgos.

## Estructura de la Ficha

Cada ficha de acción contiene la siguiente información:

### 1. Información General
- **Título de la acción**: Nombre identificatorio del programa, proyecto o acción específica
- **Rubros económicos involucrados**: Selección múltiple de rubros (STLW, MEyR, IEPP, SGCM, PQCL, SS, SL, SIT, SA, SSYGA, SAyL, EPP, Otros)
- **Área de la empresa responsable**: Compras, Desarrollo de Proveedores, Sustentabilidad, etc.

### 2. Responsable Designado
- Nombre completo
- Cargo
- Email de contacto
- Teléfono

### 3. Descripción y Planificación
- **Descripción de la acción**: Contenido, alcance y lógica de intervención
- **Tiempo de ejecución estimado**: Duración en meses
- **Fecha de inicio** (opcional)
- **Fecha de finalización** (opcional)

### 4. Metas y Presupuesto
- **Metas o resultados esperados**: Indicadores cuantificables y/o cualitativos
- **Asignación presupuestaria estimada**: Monto en pesos argentinos

### 5. Riesgos
- **Factores críticos**: Riesgos que podrían afectar la ejecución y resultados

## Endpoints API

### Obtener Rubros Económicos (Público)
```
GET /api/fichas-accion/rubros-economicos
```

### Listar Fichas de Acción (Autenticado)
```
GET /api/fichas-accion
Parámetros opcionales:
- search: Buscar por título, área o responsable
- page: Número de página
- per_page: Resultados por página
```

### Crear Ficha de Acción (Autenticado)
```
POST /api/fichas-accion
Body:
{
  "titulo": "string",
  "rubros_economicos": ["STLW", "MEyR"],
  "area_responsable": "string",
  "responsable_nombre": "string",
  "responsable_cargo": "string",
  "responsable_email": "email",
  "responsable_telefono": "string",
  "descripcion": "string",
  "tiempo_ejecucion_meses": 12,
  "fecha_inicio": "2025-01-01",
  "fecha_fin": "2025-12-31",
  "metas_resultados": "string",
  "presupuesto_estimado": 1000000.00,
  "riesgos": "string"
}
```

### Obtener Ficha por ID (Autenticado)
```
GET /api/fichas-accion/{id}
```

### Actualizar Ficha (Autenticado)
```
PUT /api/fichas-accion/{id}
Body: Similar a POST
```

### Eliminar Ficha (Autenticado)
```
DELETE /api/fichas-accion/{id}
```

## Rubros Económicos Disponibles

| Código | Descripción |
|--------|-------------|
| STLW | Servicios de Transporte, Logística y Warehouse |
| MEyR | Maquinaria Pesada, Equipos de Obra y Repuestos |
| IEPP | Insumos Eléctricos, Plomería y Pintura |
| SGCM | Servicios Generales de Construcción y Mantenimiento |
| PQCL | Productos Químicos, Combustibles y Lubricantes |
| SS | Servicios Seguridad |
| SL | Servicios de Laboratorio |
| SIT | Servicios IT |
| SA | Servicios Ambientales |
| SSYGA | Servicios de Salud y Gestión Ambulatoria |
| SAyL | Servicios de Alimentación y Limpieza |
| EPP | Elementos de Protección Personal |
| Otros | Otros servicios o bienes |

## Validaciones

### Campos Obligatorios
- Título
- Al menos un rubro económico
- Área responsable
- Datos completos del responsable (nombre, cargo, email, teléfono)
- Descripción
- Tiempo de ejecución (mínimo 1 mes)
- Metas y resultados
- Presupuesto (mayor o igual a 0)

### Validaciones Especiales
- Email debe ser válido
- Fecha de fin debe ser posterior o igual a fecha de inicio
- Rubros económicos deben existir en el catálogo
- Solo el propietario puede editar/eliminar sus fichas

## Uso en el Frontend

### Navegación
El sistema incluye pestañas de navegación entre:
- 📋 Proveedores Locales
- 📑 Fichas de Acción

### Características
- ✅ Selección múltiple de rubros económicos
- ✅ Validación de formularios en tiempo real
- ✅ Formateo automático de montos en pesos argentinos
- ✅ Búsqueda por título, área o responsable
- ✅ Paginación
- ✅ Edición y eliminación con confirmación
- ✅ Vista resumida en tabla con información clave

## Seguridad

- Todas las rutas de creación, edición y eliminación requieren autenticación
- Cada usuario solo puede ver y modificar sus propias fichas
- Validación de permisos en backend antes de cualquier operación
- Soft deletes para mantener historial
