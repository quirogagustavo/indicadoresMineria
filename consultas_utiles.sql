-- ============================================
-- CONSULTAS ÚTILES - SISTEMA EMPRESAS MINERAS
-- ============================================

-- 1. VER TODAS LAS EMPRESAS CON SUS USUARIOS
-- --------------------------------------------
SELECT 
    em.id AS empresa_id,
    em.nombre AS empresa,
    em.cuit,
    em.localidad,
    COUNT(u.id) AS total_usuarios,
    COUNT(CASE WHEN u.rol = 'super_admin' THEN 1 END) AS super_admins,
    COUNT(CASE WHEN u.rol = 'admin_empresa' THEN 1 END) AS admin_empresas,
    COUNT(CASE WHEN u.rol = 'usuario' THEN 1 END) AS usuarios
FROM empresas_mineras em
LEFT JOIN users u ON em.id = u.empresa_minera_id
GROUP BY em.id, em.nombre, em.cuit, em.localidad
ORDER BY em.nombre;


-- 2. VER ESTADÍSTICAS COMPLETAS DE UNA EMPRESA
-- --------------------------------------------
SELECT 
    em.nombre AS empresa,
    (SELECT COUNT(*) FROM users WHERE empresa_minera_id = em.id) AS usuarios,
    (SELECT COUNT(*) FROM proveedores_locales WHERE empresa_minera_id = em.id) AS proveedores,
    (SELECT COUNT(*) FROM fichas_accion WHERE empresa_minera_id = em.id) AS fichas,
    (SELECT COUNT(*) FROM politicas_contratacion WHERE empresa_minera_id = em.id) AS politicas,
    (SELECT COUNT(*) FROM capacitaciones WHERE empresa_minera_id = em.id) AS capacitaciones,
    (SELECT COUNT(*) FROM empleados WHERE empresa_minera_id = em.id) AS empleados
FROM empresas_mineras em
WHERE em.id = 1;  -- Cambiar ID según necesidad


-- 3. CREAR PRIMERA EMPRESA Y SUPER ADMIN
-- --------------------------------------------
-- Paso 1: Crear empresa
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

-- Paso 2: Crear usuario super_admin
-- NOTA: La contraseña debe hashearse con bcrypt. 
-- Usar el script setup-super-admin.sh o desde tinker:
-- User::create(['name' => '...', 'email' => '...', 'password' => bcrypt('password'), 'empresa_minera_id' => 1, 'rol' => 'super_admin']);


-- 4. ASIGNAR EMPRESA A USUARIOS EXISTENTES
-- --------------------------------------------
-- Asignar todos los usuarios sin empresa a empresa ID 1
UPDATE users 
SET empresa_minera_id = 1, 
    rol = 'usuario'
WHERE empresa_minera_id IS NULL;


-- 5. MIGRAR DATOS EXISTENTES A UNA EMPRESA
-- --------------------------------------------
-- Asignar proveedores a la empresa del usuario que los creó
UPDATE proveedores_locales p
SET empresa_minera_id = (
    SELECT empresa_minera_id 
    FROM users 
    WHERE id = p.user_id
)
WHERE empresa_minera_id IS NULL;

-- Asignar fichas de acción
UPDATE fichas_accion f
SET empresa_minera_id = (
    SELECT empresa_minera_id 
    FROM users 
    WHERE id = f.user_id
)
WHERE empresa_minera_id IS NULL;

-- Asignar políticas de contratación
UPDATE politicas_contratacion pc
SET empresa_minera_id = (
    SELECT empresa_minera_id 
    FROM users 
    WHERE id = pc.user_id
)
WHERE empresa_minera_id IS NULL;

-- Asignar capacitaciones
UPDATE capacitaciones c
SET empresa_minera_id = (
    SELECT empresa_minera_id 
    FROM users 
    WHERE id = c.user_id
)
WHERE empresa_minera_id IS NULL;

-- Asignar empleados
UPDATE empleados e
SET empresa_minera_id = (
    SELECT empresa_minera_id 
    FROM users 
    WHERE id = e.user_id
)
WHERE empresa_minera_id IS NULL;


-- 6. CAMBIAR ROL DE UN USUARIO
-- --------------------------------------------
-- Hacer admin_empresa
UPDATE users 
SET rol = 'admin_empresa' 
WHERE email = 'usuario@ejemplo.com';

-- Hacer super_admin
UPDATE users 
SET rol = 'super_admin' 
WHERE email = 'admin@sistema.com';


-- 7. TRANSFERIR USUARIO A OTRA EMPRESA
-- --------------------------------------------
UPDATE users 
SET empresa_minera_id = 2  -- ID de la nueva empresa
WHERE id = 5;  -- ID del usuario


-- 8. VER USUARIOS SIN EMPRESA ASIGNADA
-- --------------------------------------------
SELECT id, name, email, rol, created_at
FROM users
WHERE empresa_minera_id IS NULL
ORDER BY created_at DESC;


-- 9. VER DATOS HUÉRFANOS (sin empresa)
-- --------------------------------------------
-- Proveedores sin empresa
SELECT COUNT(*) AS proveedores_huerfanos 
FROM proveedores_locales 
WHERE empresa_minera_id IS NULL;

-- Fichas sin empresa
SELECT COUNT(*) AS fichas_huerfanas 
FROM fichas_accion 
WHERE empresa_minera_id IS NULL;

-- Políticas sin empresa
SELECT COUNT(*) AS politicas_huerfanas 
FROM politicas_contratacion 
WHERE empresa_minera_id IS NULL;

-- Capacitaciones sin empresa
SELECT COUNT(*) AS capacitaciones_huerfanas 
FROM capacitaciones 
WHERE empresa_minera_id IS NULL;

-- Empleados sin empresa
SELECT COUNT(*) AS empleados_huerfanos 
FROM empleados 
WHERE empresa_minera_id IS NULL;


-- 10. AUDITORÍA: VER QUIÉN CREÓ QUÉ
-- --------------------------------------------
SELECT 
    u.name AS usuario,
    em.nombre AS empresa,
    COUNT(DISTINCT p.id) AS proveedores_creados,
    COUNT(DISTINCT f.id) AS fichas_creadas,
    COUNT(DISTINCT pc.id) AS politicas_creadas,
    COUNT(DISTINCT c.id) AS capacitaciones_creadas,
    COUNT(DISTINCT e.id) AS empleados_creados
FROM users u
LEFT JOIN empresas_mineras em ON u.empresa_minera_id = em.id
LEFT JOIN proveedores_locales p ON p.user_id = u.id
LEFT JOIN fichas_accion f ON f.user_id = u.id
LEFT JOIN politicas_contratacion pc ON pc.user_id = u.id
LEFT JOIN capacitaciones c ON c.user_id = u.id
LEFT JOIN empleados e ON e.user_id = u.id
GROUP BY u.id, u.name, em.nombre
ORDER BY u.name;


-- 11. ELIMINAR EMPRESA (CUIDADO!)
-- --------------------------------------------
-- ADVERTENCIA: Esto eliminará en cascada todos los datos relacionados
-- DELETE FROM empresas_mineras WHERE id = 1;


-- 12. EXPORTAR DATOS DE UNA EMPRESA
-- --------------------------------------------
-- Para PostgreSQL (guardar en archivo CSV)
\copy (SELECT * FROM proveedores_locales WHERE empresa_minera_id = 1) TO '/tmp/proveedores_empresa_1.csv' CSV HEADER;
\copy (SELECT * FROM fichas_accion WHERE empresa_minera_id = 1) TO '/tmp/fichas_empresa_1.csv' CSV HEADER;
\copy (SELECT * FROM empleados WHERE empresa_minera_id = 1) TO '/tmp/empleados_empresa_1.csv' CSV HEADER;


-- 13. VERIFICAR INTEGRIDAD DE DATOS
-- --------------------------------------------
-- Verificar que todos los proveedores tienen empresa
SELECT 
    'OK' AS status,
    COUNT(*) AS total_proveedores,
    COUNT(CASE WHEN empresa_minera_id IS NULL THEN 1 END) AS sin_empresa
FROM proveedores_locales;

-- Verificar que todos los usuarios tienen empresa (excepto super_admin puede ser nulo)
SELECT 
    COUNT(*) AS usuarios_sin_empresa
FROM users
WHERE empresa_minera_id IS NULL 
  AND rol != 'super_admin';


-- 14. CREAR EMPRESA DE PRUEBA CON DATOS
-- --------------------------------------------
-- 1. Crear empresa
INSERT INTO empresas_mineras (nombre, cuit, domicilio, localidad, created_at, updated_at)
VALUES ('Empresa de Prueba', '30999999999', 'Calle Falsa 123', 'Ciudad Test', NOW(), NOW())
RETURNING id;  -- Guardar este ID

-- 2. Usar el ID retornado para crear usuario de prueba
-- Hacerlo desde tinker o aplicación

-- 3. Crear datos de prueba (reemplazar EMPRESA_ID y USER_ID)
INSERT INTO proveedores_locales (empresa_minera_id, user_id, nombre_razon_social, cuit, localidad)
VALUES (EMPRESA_ID, USER_ID, 'Proveedor Test', '20111111111', 'San Juan');


-- ============================================
-- NOTAS IMPORTANTES
-- ============================================
-- 1. Siempre hacer BACKUP antes de ejecutar UPDATE o DELETE masivos
-- 2. Las contraseñas DEBEN hashearse con bcrypt (usar tinker o la app)
-- 3. El campo deleted_at se usa para soft deletes (no eliminar manualmente)
-- 4. Los IDs son auto-incrementales, no asignarlos manualmente
-- 5. Verificar constraints de FK antes de insertar datos
