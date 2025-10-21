# Instalación Rápida del Backend

## 🚀 Opción 1: Script Automático (Recomendado)

```bash
cd backend
./install.sh
```

El script hará:
- ✅ Verificar instalación de PostgreSQL
- ✅ Crear la base de datos
- ✅ Configurar el archivo .env
- ✅ Instalar dependencias
- ✅ Ejecutar migraciones

---

## 📝 Opción 2: Instalación Manual

### 1. Instalar PostgreSQL (si no está instalado)

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib php-pgsql

# Verificar instalación
psql --version
```

### 2. Crear la Base de Datos

```bash
# Conectarse a PostgreSQL
sudo -u postgres psql

# Ejecutar en psql:
CREATE DATABASE indicadores_socioeconomicos;
\q
```

### 3. Configurar Laravel

```bash
cd backend

# El archivo .env ya existe, solo necesitas actualizar la contraseña
# Editar .env y cambiar:
# DB_PASSWORD=tu_password_de_postgres
nano .env
```

### 4. Instalar Dependencias (si es necesario)

```bash
# Solo si la carpeta vendor no existe
composer install
```

### 5. Ejecutar Migraciones

```bash
php artisan migrate
```

### 6. Iniciar el Servidor

```bash
php artisan serve
```

El backend estará disponible en `http://localhost:8000`

---

## 🧪 Probar la API

```bash
# Listar proveedores
curl http://localhost:8000/api/proveedores-locales

# Crear un proveedor
curl -X POST http://localhost:8000/api/proveedores-locales \
  -H "Content-Type: application/json" \
  -d '{
    "razon_social": "Empresa Test",
    "cuit": "20123456789",
    "domicilio": "Calle 123",
    "localidad": "Buenos Aires",
    "provincia": "Buenos Aires",
    "rubro": "Servicios",
    "productos_servicios": "Servicios de prueba",
    "certificacion_calidad": "no",
    "estado": "activo"
  }'
```

---

## ❓ Problemas Comunes

### Error: "could not connect to server"

PostgreSQL no está corriendo:
```bash
sudo systemctl start postgresql
sudo systemctl status postgresql
```

### Error: "FATAL: password authentication failed"

Contraseña incorrecta en `.env`:
```bash
# Verificar usuario postgres tiene contraseña
sudo -u postgres psql
\password postgres
\q
```

Luego actualizar `DB_PASSWORD` en `.env`

### Error: "php-pgsql not found"

Instalar extensión PHP PostgreSQL:
```bash
sudo apt install php-pgsql
sudo systemctl restart apache2  # o nginx
```

---

## 📚 Más Información

Para instrucciones detalladas, consultar:
- `INSTALL_POSTGRESQL.md` - Guía completa de PostgreSQL
- `../README.md` - Documentación general del proyecto
