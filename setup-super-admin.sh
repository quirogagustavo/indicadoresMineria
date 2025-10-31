#!/bin/bash

# Script para configurar el primer super admin del sistema
# Uso: ./setup-super-admin.sh

echo "🔧 Configuración Inicial - Sistema de Empresas Mineras"
echo "======================================================"
echo ""

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

cd "$(dirname "$0")/backend"

echo -e "${BLUE}📝 Este script te ayudará a:${NC}"
echo "  1. Crear la primera empresa minera"
echo "  2. Crear el usuario super_admin"
echo "  3. Verificar la configuración"
echo ""

read -p "¿Deseas continuar? (s/n): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Ss]$ ]]; then
    echo "Cancelado por el usuario."
    exit 1
fi

echo ""
echo -e "${YELLOW}📋 Datos de la Primera Empresa Minera${NC}"
echo "---------------------------------------"
read -p "Nombre de la empresa: " EMPRESA_NOMBRE
read -p "CUIT (11 dígitos sin guiones): " EMPRESA_CUIT
read -p "Domicilio: " EMPRESA_DOMICILIO
read -p "Localidad: " EMPRESA_LOCALIDAD
read -p "Teléfono (opcional): " EMPRESA_TELEFONO
read -p "Email (opcional): " EMPRESA_EMAIL

echo ""
echo -e "${YELLOW}👤 Datos del Super Administrador${NC}"
echo "--------------------------------"
read -p "Nombre completo: " ADMIN_NAME
read -p "Email: " ADMIN_EMAIL
read -sp "Contraseña: " ADMIN_PASSWORD
echo ""
read -sp "Confirmar contraseña: " ADMIN_PASSWORD_CONFIRM
echo ""

if [ "$ADMIN_PASSWORD" != "$ADMIN_PASSWORD_CONFIRM" ]; then
    echo -e "${YELLOW}❌ Las contraseñas no coinciden${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}🚀 Creando configuración...${NC}"

# Crear empresa minera
php artisan tinker <<EOF
\$empresa = App\Models\EmpresaMinera::create([
    'nombre' => '$EMPRESA_NOMBRE',
    'cuit' => '$EMPRESA_CUIT',
    'domicilio' => '$EMPRESA_DOMICILIO',
    'localidad' => '$EMPRESA_LOCALIDAD',
    'telefono' => '$EMPRESA_TELEFONO',
    'email' => '$EMPRESA_EMAIL'
]);

echo "✅ Empresa creada con ID: " . \$empresa->id . "\n";

\$user = App\Models\User::create([
    'name' => '$ADMIN_NAME',
    'email' => '$ADMIN_EMAIL',
    'password' => bcrypt('$ADMIN_PASSWORD'),
    'empresa_minera_id' => \$empresa->id,
    'rol' => 'super_admin'
]);

echo "✅ Usuario super_admin creado con ID: " . \$user->id . "\n";
echo "\n📊 Resumen:\n";
echo "  Empresa: " . \$empresa->nombre . " (CUIT: " . \$empresa->cuit . ")\n";
echo "  Usuario: " . \$user->name . " (" . \$user->email . ")\n";
echo "  Rol: " . \$user->rol . "\n";
exit
EOF

echo ""
echo -e "${GREEN}✅ Configuración completada!${NC}"
echo ""
echo -e "${BLUE}📝 Credenciales de acceso:${NC}"
echo "  Email: $ADMIN_EMAIL"
echo "  Contraseña: (la que ingresaste)"
echo ""
echo -e "${BLUE}🌐 URLs:${NC}"
echo "  Backend: http://localhost:8001"
echo "  Frontend: http://localhost:3000"
echo ""
echo -e "${YELLOW}⚠️  Guarda estas credenciales en un lugar seguro${NC}"
echo ""
