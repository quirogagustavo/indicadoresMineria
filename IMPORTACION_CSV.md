# Importación de Proveedores desde CSV

## Descripción
Esta funcionalidad permite importar múltiples proveedores de forma masiva mediante un archivo CSV.

## Características
- ✅ Importación masiva de proveedores
- ✅ Validación de datos en tiempo real
- ✅ Reporte de errores detallado (línea por línea)
- ✅ Descarga de plantilla CSV
- ✅ Ayuda integrada con formato y valores válidos
- ✅ Asociación automática con el usuario autenticado

## Formato del archivo CSV

### Columnas requeridas (en orden):
1. **razon_social** - Nombre de la empresa (obligatorio)
2. **cuit** - 11 dígitos sin guiones (obligatorio)
3. **localidad** - Una de las 4 opciones válidas (obligatorio)
4. **rubro** - "Servicios" o "Bienes" (obligatorio)
5. **categoria** - Debe corresponder al rubro seleccionado (obligatorio)
6. **proveedor_principal** - "si" o "no" (obligatorio)
7. **categoria_arca** - Categoría fiscal ARCA: A, B, C, D, E o F (obligatorio)
8. **facturacion_anual** - Formato argentino con punto como separador de miles y coma como decimal (obligatorio)

### Ejemplo de archivo CSV:
```csv
razon_social,cuit,localidad,rubro,categoria,proveedor_principal,categoria_arca,facturacion_anual
Proveedor Ejemplo SA,20123456789,Proveedores Locales de la Comunidad,Servicios,Servicios de Salud,si,A,"1.500.000,00"
Transporte del Sur SRL,20987654321,Proveedores Locales Provinciales,Servicios,"Servicios de Transporte, Logística y Warehouse",no,B,"2.500.000,50"
```

## Localidades válidas:
1. Proveedores Locales de la Comunidad
2. Proveedores Locales Provinciales
3. Proveedores del Resto de Argentina
4. Proveedores Extranjeros

## Rubros y Categorías

### Rubro: Servicios
Categorías válidas:
- Servicios de Transporte, Logística y Warehouse
- Servicios de Telecomunicaciones
- Servicio de Alquiler de Vehículos
- Servicios de Alquiler de Maquinaria y Equipos
- Servicios Generales de Construcción y Mantenimiento
- Servicio de Perforación
- Servicio de Movimiento de Suelos
- Servicios Gastronómico, Hotelería y Limpieza
- Servicios Profesionales y Técnicos
- Servicio de Reclutamiento y Capacitación
- Servicios de Laboratorio
- Servicios de Salud
- Servicios Seguridad
- Otros Servicios No Contemplados

### Rubro: Bienes
Categorías válidas:
- Productos Químicos, Combustibles y Lubricantes
- Maquinaria Pesada, Equipos de Obra y Repuestos
- Indumentaria y Equipos de Protección Personal
- Productos para Administración y Soporte Operativo
- Componentes Técnicos e Infraestructura Industrial
- Insumos Menores
- Otros Bienes No Contemplados

## Validaciones aplicadas:
- ✅ CUIT debe tener 11 dígitos y pasar validación de dígito verificador
- ✅ CUIT no debe estar duplicado en la base de datos
- ✅ Localidad debe ser una de las 4 opciones válidas
- ✅ Rubro debe ser "Servicios" o "Bienes"
- ✅ Categoría debe corresponder al rubro seleccionado
- ✅ Proveedor principal debe ser "si" o "no"
- ✅ **Categoría ARCA es OBLIGATORIA** y debe ser: A, B, C, D, E o F
  - Estas categorías corresponden a la clasificación fiscal de ARCA (Agencia de Recaudación y Control Aduanero de Argentina)
- ✅ Facturación anual es OBLIGATORIA y debe usar formato argentino
  - Punto (.) como separador de miles
  - Coma (,) como separador decimal
  - Ejemplos válidos: `1.500.000,00` o `2.350.750,50` o `850.000,00`

## Uso desde la interfaz:

1. **Iniciar sesión** en el sistema
2. En el listado de proveedores, hacer clic en **"📥 Importar CSV"**
3. Opciones disponibles:
   - **ℹ️ Ver Formato CSV**: Muestra una ventana con toda la información sobre el formato
   - **📥 Descargar Plantilla**: Descarga un archivo CSV de ejemplo
4. **Seleccionar archivo CSV** desde tu computadora
5. Hacer clic en **"📤 Importar Proveedores"**
6. Ver el resultado:
   - Cantidad de proveedores importados exitosamente
   - Lista de errores (si los hay) con el número de línea

## Manejo de errores:
Si hay errores en el archivo CSV, el sistema mostrará:
- Número de línea donde ocurrió el error
- Descripción detallada del problema
- Los proveedores correctos se importarán igual
- Los proveedores con errores se omitirán

## Ejemplo de errores comunes:
```
Línea 3: El CUIT es inválido
Línea 5: El CUIT ya existe en la base de datos
Línea 7: La categoría debe corresponder al rubro seleccionado
```

## Endpoints de API

### POST /api/proveedores-locales/importar
Importa proveedores desde un archivo CSV.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Body:**
```
file: archivo CSV
```

**Respuesta exitosa:**
```json
{
  "message": "Importación completada. 5 proveedores importados.",
  "importados": 5,
  "errores": [],
  "total_errores": 0
}
```

**Respuesta con errores:**
```json
{
  "message": "Importación completada. 3 proveedores importados.",
  "importados": 3,
  "errores": [
    {
      "linea": 2,
      "errores": ["El CUIT es inválido"]
    },
    {
      "linea": 5,
      "errores": ["El CUIT ya existe en la base de datos"]
    }
  ],
  "total_errores": 2
}
```

### GET /api/proveedores-locales/csv-formato
Obtiene información sobre el formato del CSV.

**Headers:**
```
Authorization: Bearer {token}
```

**Respuesta:**
```json
{
  "encabezados": ["razon_social", "cuit", "localidad", "rubro", "categoria", "proveedor_principal", "facturacion_anual"],
  "ejemplo": {
    "razon_social": "Proveedor Ejemplo SA",
    "cuit": "20123456789",
    "localidad": "Proveedores Locales de la Comunidad",
    "rubro": "Servicios",
    "categoria": "Servicios de Salud",
    "proveedor_principal": "si",
    "facturacion_anual": "1500000"
  },
  "localidades_validas": [...],
  "rubros_validos": [...],
  "categorias_bienes": [...],
  "categorias_servicios": [...],
  "notas": [...]
}
```

## Notas importantes:
- ⚠️ El archivo CSV no debe superar los 2MB
- ⚠️ Los proveedores importados se asocian automáticamente al usuario autenticado
- ⚠️ Si una categoría tiene comas, debe ir entre comillas: `"Servicios de Transporte, Logística y Warehouse"`
- ⚠️ El CUIT debe ser válido según el algoritmo de verificación argentino
- ⚠️ **La facturación anual es OBLIGATORIA** y debe usar formato argentino
- ⚠️ Ejemplos de facturación válida: `"1.500.000,00"` o `"2.350.750,50"` (entre comillas en el CSV)
- ⚠️ Si el valor tiene punto o coma, debe ir entre comillas en el CSV
- ✅ Se proporciona un archivo de ejemplo: `plantilla_proveedores_ejemplo.csv`
