#!/bin/bash

# Script de instalación rápida para el backend
# Sistema de Indicadores Socioeconómicos

echo "========================================="
echo "  Instalación del Backend (Laravel)     "
echo "========================================="
echo ""

# Verificar si PostgreSQL está instalado
echo "🔍 Verificando PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL no está instalado"
    echo "Instalando PostgreSQL..."
    sudo apt update
    sudo apt install -y postgresql postgresql-contrib php-pgsql
else
    echo "✅ PostgreSQL está instalado"
fi

# Verificar si Composer está instalado
echo ""
echo "🔍 Verificando Composer..."
if ! command -v composer &> /dev/null; then
    echo "❌ Composer no está instalado"
    echo "Por favor instale Composer desde: https://getcomposer.org/"
    exit 1
else
    echo "✅ Composer está instalado"
fi

# Crear base de datos
echo ""
echo "📦 Creando base de datos..."
sudo -u postgres psql <<EOF
-- Crear base de datos si no existe
SELECT 'CREATE DATABASE indicadores_socioeconomicos'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'indicadores_socioeconomicos')\gexec

-- Mensaje
\echo 'Base de datos creada o ya existe'
EOF

echo ""
echo "📝 Por favor ingrese la contraseña para PostgreSQL (usuario postgres):"
read -s DB_PASSWORD

# Actualizar archivo .env
echo ""
echo "⚙️  Configurando .env..."
sed -i "s/DB_PASSWORD=.*/DB_PASSWORD=$DB_PASSWORD/" .env

# Instalar dependencias (si es necesario)
if [ ! -d "vendor" ]; then
    echo ""
    echo "📥 Instalando dependencias de Composer..."
    composer install
else
    echo "✅ Dependencias ya instaladas"
fi

# Ejecutar migraciones
echo ""
echo "🔄 Ejecutando migraciones..."
php artisan migrate

# Configurar CORS
echo ""
echo "⚙️  Configurando CORS..."
php artisan config:clear

echo ""
echo "========================================="
echo "  ✅ Instalación completada              "
echo "========================================="
echo ""
echo "Para iniciar el servidor ejecute:"
echo "  php artisan serve"
echo ""
echo "El backend estará disponible en:"
echo "  http://localhost:8000"
echo ""
