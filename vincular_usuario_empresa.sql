-- ============================================
-- SCRIPT PARA VINCULAR USUARIOS CON EMPRESAS
-- ============================================

-- 1. PRIMERO: Ver todas las empresas disponibles
SELECT id, nombre, cuit, localidad 
FROM empresas_mineras 
ORDER BY nombre;

-- 2. Ver todos los usuarios
SELECT id, name, email, empresa_minera_id, rol 
FROM users 
ORDER BY created_at DESC;

-- ============================================
-- EJEMPLO 1: Asignar empresa a un usuario existente
-- ============================================
-- Reemplaza 1 con el ID del usuario
-- Reemplaza 1 con el ID de la empresa minera
-- Reemplaza 'usuario' con el rol deseado: 'super_admin', 'admin_empresa', o 'usuario'

UPDATE users 
SET empresa_minera_id = 1,  -- ID de la empresa
    rol = 'usuario'          -- Rol del usuario
WHERE id = 1;                -- ID del usuario

-- ============================================
-- EJEMPLO 2: Crear nueva empresa primero
-- ============================================
INSERT INTO empresas_mineras (nombre, cuit, domicilio, localidad, telefono, email, created_at, updated_at)
VALUES (
    'Minera San Juan S.A.',
    '30123456789',
    'Av. San Martín 123',
    'San Juan',
    '2644123456',
    'info@minerasj.com',
    NOW(),
    NOW()
);

-- Ver el ID de la empresa recién creada
SELECT id, nombre FROM empresas_mineras ORDER BY id DESC LIMIT 1;

-- ============================================
-- EJEMPLO 3: Crear usuario y asignarlo a empresa
-- ============================================
-- NOTA: Para crear un usuario nuevo con contraseña, debes usar Laravel
-- porque la contraseña debe hashearse con bcrypt.
-- Usa este comando en tinker:

-- App\Models\User::create([
--     'name' => 'Juan Pérez',
--     'email' => 'juan@ejemplo.com',
--     'password' => bcrypt('password123'),
--     'empresa_minera_id' => 1,
--     'rol' => 'usuario'
-- ]);

-- ============================================
-- VERIFICACIÓN
-- ============================================
-- Ver usuarios con sus empresas
SELECT 
    u.id,
    u.name,
    u.email,
    u.rol,
    em.nombre AS empresa,
    em.cuit
FROM users u
LEFT JOIN empresas_mineras em ON u.empresa_minera_id = em.id
ORDER BY u.created_at DESC;
