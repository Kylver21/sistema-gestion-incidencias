# 🔐 Guía Rápida: Configurar Usuarios de Prueba

## El problema actual
El error de "Timeout" indica que el sistema no encuentra el perfil del usuario en la base de datos `public.users`.

## ✅ Solución en 5 Pasos

### PASO 1: Crear usuarios en Supabase Authentication

1. Abre [Supabase Dashboard](https://app.supabase.com)
2. Selecciona tu proyecto
3. Ve a **Authentication** → **Users** (en el menú lateral izquierdo)
4. Haz clic en **"Add User"** o **"Invite"**

Crea estos dos usuarios:

**👨‍💼 Usuario Admin:**
- Email: `admin@rednova.com`
- Password: `admin123`
- ✅ Marca "Auto Confirm User" si está disponible

**👤 Usuario Regular:**
- Email: `usuario@rednova.com`  
- Password: `user123`
- ✅ Marca "Auto Confirm User" si está disponible

---

### PASO 2: Ejecutar SQL para configurar roles

1. Ve a **SQL Editor** en el menú lateral
2. Haz clic en **"New Query"**
3. Copia y pega este código:

```sql
-- Ver usuarios creados
SELECT id, email FROM auth.users ORDER BY created_at DESC;

-- Actualizar roles (si los usuarios YA existen en public.users)
UPDATE public.users 
SET role = 'admin', full_name = 'Administrador RedNova'
WHERE email = 'admin@rednova.com';

UPDATE public.users 
SET role = 'user', full_name = 'Usuario Regular'
WHERE email = 'usuario@rednova.com';

-- Confirmar emails
UPDATE auth.users
SET confirmed_at = NOW(), email_confirmed_at = NOW()
WHERE email IN ('admin@rednova.com', 'usuario@rednova.com');

-- Verificar resultado
SELECT u.email, u.role, u.full_name, au.confirmed_at
FROM public.users u
LEFT JOIN auth.users au ON u.id = au.id;
```

4. Haz clic en **RUN** (botón verde)
5. Verifica que veas los usuarios con sus roles correctos

---

### PASO 3: Si los usuarios NO aparecen en public.users

Si el query anterior no muestra usuarios, ejecuta este SQL para crearlos manualmente:

```sql
-- Primero, obtén los IDs de auth.users
SELECT id, email FROM auth.users;

-- Copia los UUIDs y reemplázalos abajo
-- Insertar admin (REEMPLAZA 'UUID_AQUI' con el ID real)
INSERT INTO public.users (id, email, full_name, role)
SELECT id, email, 'Administrador RedNova', 'admin'
FROM auth.users 
WHERE email = 'admin@rednova.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- Insertar usuario regular
INSERT INTO public.users (id, email, full_name, role)
SELECT id, email, 'Usuario Regular', 'user'
FROM auth.users 
WHERE email = 'usuario@rednova.com'
ON CONFLICT (id) DO UPDATE SET role = 'user';
```

---

### PASO 4: Verificar en la aplicación

1. Abre tu aplicación: `http://localhost:3000`
2. Deberías ver la página de login

**Probar como ADMIN:**
- Email: `admin@rednova.com`
- Password: `admin123`
- ➡️ Debería redirigir a `/it` (Panel de TI)

**Probar como USUARIO:**
- Email: `usuario@rednova.com`
- Password: `user123`
- ➡️ Debería redirigir a `/user` (Portal de Usuario)

---

### PASO 5: Si aún hay errores

#### Error: "Invalid login credentials"
- Ve a Authentication → Users en Supabase
- Busca el usuario
- Haz clic en los 3 puntos → "Send Magic Link" o "Reset Password"

#### Error: "User not confirmed"
```sql
UPDATE auth.users
SET confirmed_at = NOW(), email_confirmed_at = NOW()
WHERE email = 'admin@rednova.com';
```

#### Error: "Profile not found" / Timeout
```sql
-- Verificar que el usuario exista en public.users
SELECT * FROM public.users WHERE email = 'admin@rednova.com';

-- Si no existe, crearlo:
INSERT INTO public.users (id, email, full_name, role)
SELECT id, 'admin@rednova.com', 'Admin', 'admin'
FROM auth.users WHERE email = 'admin@rednova.com';
```

---

## 🎯 Verificación Final

Ejecuta este query para confirmar que todo está bien:

```sql
SELECT 
  u.email,
  u.role,
  u.full_name,
  CASE WHEN au.confirmed_at IS NOT NULL THEN '✅' ELSE '❌' END as confirmado
FROM public.users u
JOIN auth.users au ON u.id = au.id
ORDER BY u.role DESC;
```

Deberías ver:
```
email                  | role  | full_name           | confirmado
-----------------------|-------|---------------------|------------
admin@rednova.com      | admin | Administrador       | ✅
usuario@rednova.com    | user  | Usuario Regular     | ✅
```

---

## 📝 Credenciales de Prueba

| Tipo | Email | Password | Acceso |
|------|-------|----------|--------|
| 👨‍💼 Admin | admin@rednova.com | admin123 | `/it` - Panel de TI |
| 👤 Usuario | usuario@rednova.com | user123 | `/user` - Portal Usuario |

---

## 🆘 ¿Aún no funciona?

1. Limpia la caché del navegador (Ctrl+Shift+Del)
2. Abre la consola del navegador (F12) y busca errores
3. Revisa los logs de Supabase en: Logs → Auth Logs
4. Verifica que las políticas RLS estén configuradas correctamente

---

**Siguiente paso:** Una vez que puedas iniciar sesión, prueba crear incidencias como usuario y gestionarlas como admin.
