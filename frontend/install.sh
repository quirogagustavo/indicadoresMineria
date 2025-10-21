#!/bin/bash

# Script de instalación rápida para el frontend
# Sistema de Indicadores Socioeconómicos

echo "========================================="
echo "  Instalación del Frontend (React)      "
echo "========================================="
echo ""

# Verificar si Node.js está instalado
echo "🔍 Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado"
    echo "Por favor instale Node.js desde: https://nodejs.org/"
    exit 1
else
    NODE_VERSION=$(node --version)
    echo "✅ Node.js está instalado: $NODE_VERSION"
fi

# Verificar si npm está instalado
echo ""
echo "🔍 Verificando npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ npm no está instalado"
    exit 1
else
    NPM_VERSION=$(npm --version)
    echo "✅ npm está instalado: $NPM_VERSION"
fi

# Crear archivo .env si no existe
if [ ! -f ".env" ]; then
    echo ""
    echo "⚙️  Creando archivo .env..."
    cp .env.example .env
    echo "✅ Archivo .env creado"
else
    echo ""
    echo "✅ Archivo .env ya existe"
fi

# Instalar dependencias
echo ""
echo "📥 Instalando dependencias de npm..."
npm install

echo ""
echo "========================================="
echo "  ✅ Instalación completada              "
echo "========================================="
echo ""
echo "Para iniciar el servidor de desarrollo ejecute:"
echo "  npm start"
echo ""
echo "El frontend estará disponible en:"
echo "  http://localhost:3000"
echo ""
echo "Asegúrese de que el backend esté corriendo en:"
echo "  http://localhost:8000"
echo ""
