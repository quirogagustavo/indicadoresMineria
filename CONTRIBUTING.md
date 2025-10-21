# 🤝 Guía de Contribución

¡Gracias por tu interés en contribuir al Sistema de Gestión de Proveedores Locales! Aquí encontrarás toda la información necesaria para colaborar con el proyecto.

## 📋 Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [¿Cómo puedo contribuir?](#cómo-puedo-contribuir)
- [Proceso de Desarrollo](#proceso-de-desarrollo)
- [Estándares de Código](#estándares-de-código)
- [Commits](#commits)
- [Pull Requests](#pull-requests)

## 📜 Código de Conducta

Este proyecto se adhiere a un código de conducta. Al participar, se espera que mantengas este código. Por favor:

- Usa un lenguaje inclusivo y acogedor
- Respeta los diferentes puntos de vista y experiencias
- Acepta críticas constructivas con gracia
- Enfócate en lo que es mejor para la comunidad

## 🚀 ¿Cómo puedo contribuir?

### Reportar Bugs

Antes de crear un reporte de bug, verifica que no exista uno similar. Si encuentras un bug:

1. **Usa un título claro y descriptivo**
2. **Describe los pasos exactos para reproducir el problema**
3. **Proporciona ejemplos específicos**
4. **Describe el comportamiento que observaste y qué esperabas ver**
5. **Incluye capturas de pantalla si es relevante**
6. **Incluye tu entorno**: SO, versiones de PHP, PostgreSQL, Node.js

**Ejemplo de reporte:**

```markdown
**Descripción del Bug:**
Al intentar importar un CSV con más de 100 registros, la importación falla.

**Pasos para Reproducir:**
1. Ir a 'Importar CSV'
2. Seleccionar archivo con 150 proveedores
3. Click en 'Importar'
4. Ver error

**Comportamiento Esperado:**
El sistema debería importar los 150 registros correctamente.

**Comportamiento Actual:**
Se muestra error "Timeout" después de 30 segundos.

**Entorno:**
- SO: Ubuntu 22.04
- PHP: 8.2.12
- PostgreSQL: 13.8
- Node: 18.17.0
```

### Sugerir Mejoras

Si tienes ideas para mejorar el proyecto:

1. **Usa un título claro y descriptivo**
2. **Proporciona una descripción detallada de la mejora sugerida**
3. **Explica por qué esta mejora sería útil**
4. **Proporciona ejemplos de cómo funcionaría**

### Tu Primer Contribución de Código

¿No sabes por dónde empezar? Puedes comenzar revisando issues etiquetados como:

- `good first issue` - Issues que deberían requerir solo unas pocas líneas de código
- `help wanted` - Issues que pueden ser más involucrados

## 🔧 Proceso de Desarrollo

### 1. Fork del Repositorio

Haz un fork del proyecto a tu cuenta de GitHub.

### 2. Clona el Fork

```bash
git clone https://github.com/TU-USUARIO/indicadoresSocioEconomico.git
cd indicadoresSocioEconomico
```

### 3. Configura el Upstream

```bash
git remote add upstream https://github.com/USUARIO-ORIGINAL/indicadoresSocioEconomico.git
```

### 4. Crea una Rama

```bash
git checkout -b feature/mi-nueva-funcionalidad
# o
git checkout -b fix/correccion-bug
```

### 5. Realiza tus Cambios

- Sigue los estándares de código del proyecto
- Agrega tests si es aplicable
- Actualiza la documentación si es necesario

### 6. Commit de tus Cambios

```bash
git add .
git commit -m "feat: descripción breve del cambio"
```

### 7. Push a tu Fork

```bash
git push origin feature/mi-nueva-funcionalidad
```

### 8. Abre un Pull Request

Ve a GitHub y abre un Pull Request desde tu rama hacia `main` del repositorio original.

## 📝 Estándares de Código

### Backend (Laravel/PHP)

- Sigue las convenciones PSR-12
- Usa nombres descriptivos para variables y funciones
- Comenta código complejo
- Mantén las funciones cortas y enfocadas

```php
// ✅ Bueno
public function getProveedoresByLocalidad(string $localidad): Collection
{
    return ProveedorLocal::where('localidad', $localidad)
        ->where('estado', 'activo')
        ->get();
}

// ❌ Malo
public function getP($l)
{
    return ProveedorLocal::where('localidad', $l)->get();
}
```

### Frontend (React/JavaScript)

- Usa componentes funcionales con hooks
- Nombra componentes en PascalCase
- Usa const para declaraciones
- Mantén los componentes pequeños y reutilizables

```jsx
// ✅ Bueno
const ProveedorCard = ({ proveedor, onEdit, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleEdit = () => {
    setIsLoading(true);
    onEdit(proveedor.id);
  };
  
  return (
    <div className="card">
      <h3>{proveedor.razon_social}</h3>
      <button onClick={handleEdit} disabled={isLoading}>
        Editar
      </button>
    </div>
  );
};

// ❌ Malo
function card(props) {
  return <div>{props.p.rs}</div>
}
```

### Base de Datos

- Usa migraciones para cambios en la estructura
- Nombra tablas en plural y snake_case
- Usa índices para campos de búsqueda frecuente
- Documenta las relaciones

```php
// ✅ Bueno
Schema::create('proveedores_locales', function (Blueprint $table) {
    $table->id();
    $table->string('razon_social')->index();
    $table->string('cuit', 13)->unique();
    $table->timestamps();
    $table->softDeletes();
});

// ❌ Malo
Schema::create('proveedor', function (Blueprint $table) {
    $table->id();
    $table->string('rs');
    $table->string('c');
});
```

## 💬 Commits

Usa mensajes de commit descriptivos siguiendo [Conventional Commits](https://www.conventionalcommits.org/):

### Formato

```
<tipo>(<alcance>): <descripción>

[cuerpo opcional]

[footer opcional]
```

### Tipos

- `feat`: Nueva funcionalidad
- `fix`: Corrección de bug
- `docs`: Cambios en documentación
- `style`: Cambios de formato (espacios, punto y coma, etc.)
- `refactor`: Refactorización de código
- `test`: Agregar o modificar tests
- `chore`: Tareas de mantenimiento

### Ejemplos

```bash
feat(proveedores): agregar filtro por categoría ARCA

Implementa un nuevo filtro en la lista de proveedores
que permite filtrar por categoría ARCA (A-F).

Closes #123
```

```bash
fix(csv): corregir validación de CUIT en importación

El validador no aceptaba CUITs con guiones.
Ahora acepta formatos: 20123456789 y 20-12345678-9

Fixes #456
```

```bash
docs(readme): actualizar instrucciones de instalación
```

## 🔀 Pull Requests

### Checklist antes de enviar

- [ ] El código funciona correctamente
- [ ] Se agregaron tests si es aplicable
- [ ] La documentación está actualizada
- [ ] El código sigue los estándares del proyecto
- [ ] Los commits son descriptivos
- [ ] No hay conflictos con main

### Plantilla de Pull Request

```markdown
## Descripción

Describe los cambios realizados y la motivación detrás de ellos.

## Tipo de Cambio

- [ ] Bug fix (cambio que corrige un issue)
- [ ] Nueva funcionalidad (cambio que agrega funcionalidad)
- [ ] Breaking change (cambio que podría romper funcionalidad existente)
- [ ] Documentación

## ¿Cómo se ha probado?

Describe las pruebas realizadas para verificar tus cambios.

- [ ] Test A
- [ ] Test B

## Checklist

- [ ] Mi código sigue los estándares del proyecto
- [ ] He realizado una auto-revisión de mi código
- [ ] He comentado mi código, especialmente en áreas difíciles de entender
- [ ] He actualizado la documentación
- [ ] Mis cambios no generan nuevas advertencias
- [ ] He agregado tests que prueban que mi cambio funciona
- [ ] Tests nuevos y existentes pasan localmente

## Capturas de Pantalla (si aplica)

Agrega capturas de pantalla para ayudar a explicar tus cambios.

## Issues Relacionados

Fixes #(issue)
Closes #(issue)
```

## 🧪 Testing

### Backend

```bash
# Ejecutar todos los tests
php artisan test

# Ejecutar tests específicos
php artisan test --filter=ProveedorLocalTest

# Con coverage
php artisan test --coverage
```

### Frontend

```bash
# Ejecutar tests
npm test

# Modo watch
npm test -- --watch

# Con coverage
npm test -- --coverage
```

## 📚 Recursos Adicionales

- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Conventional Commits](https://www.conventionalcommits.org/)

## ❓ ¿Preguntas?

Si tienes preguntas sobre cómo contribuir, no dudes en:

- Abrir un issue con la etiqueta `question`
- Contactar a los maintainers del proyecto

---

¡Gracias por contribuir! 🎉
