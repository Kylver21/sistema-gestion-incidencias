# Guía para Crear Usuario Administrador

## Problema
No puedes acceder como administrador porque no existe un usuario con rol `admin` en la base de datos.

## Soluciones Disponibles

### ✅ Opción 1: Crear usuario desde la aplicación (MÁS FÁCIL)

1. **Abre la aplicación** en `http://localhost:3000`
2. En la pantalla de login, haz clic en la pestaña **"Crear Usuario"**
3. Llena el formulario:
   - **Nombre Completo**: Tu nombre (ej: "Admin RedNova")
   - **Email**: admin@rednova.com (o el que prefieras)
   - **Contraseña**: Mínimo 6 caracteres
   - **Rol**: Selecciona "Administrador (TI)"
4. Haz clic en **"Crear Usuario"**
5. Cuando veas el mensaje de éxito, cambia a la pestaña **"Iniciar Sesión"**
6. Ingresa el email y contraseña que acabas de crear
7. ¡Listo! Ahora tienes acceso al panel de administración

---

### 🔧 Opción 2: Crear desde Supabase Dashboard

Si la Opción 1 no funciona, usa este método:

#### Paso 1: Crear usuario en Authentication
1. Ve a [Supabase Dashboard](https://app.supabase.com)
2. Selecciona tu proyecto
3. Ve a **Authentication > Users**
4. Haz clic en **"Add User"** o **"Invite User"**
5. Ingresa:
   - Email: `admin@rednova.com`
   - Password: Tu contraseña segura
6. Haz clic en **"Send"** o **"Create User"**

#### Paso 2: Asignar rol de admin
1. Ve a **SQL Editor** en el menú lateral
2. Haz clic en **"New Query"**
3. Copia y pega este SQL:

```sql
-- Ver todos los usuarios actuales
SELECT id, email, full_name, role, created_at 
FROM public.users 
ORDER BY created_at DESC;

-- Actualizar el usuario a admin (reemplaza el email)
UPDATE public.users 
SET role = 'admin' 
WHERE email = 'admin@rednova.com';

-- Verificar que se actualizó
SELECT email, role FROM public.users WHERE email = 'admin@rednova.com';
```

4. Haz clic en **RUN**
5. Verifica que el usuario ahora tiene `role = 'admin'`

#### Paso 3: Iniciar sesión
1. Ve a tu aplicación en `http://localhost:3000`
2. Usa las credenciales que creaste
3. Deberías ser redirigido al panel `/it`

---

### 🔍 Verificar si ya tienes usuarios

Ejecuta este SQL en Supabase SQL Editor:

```sql
SELECT email, role, full_name 
FROM public.users;
```

Si ves usuarios pero ninguno es admin, usa el UPDATE de arriba.

---

### ⚠️ Problemas Comunes

#### El usuario se crea pero no puedo iniciar sesión
- **Causa**: Email no confirmado
- **Solución**: En Supabase Dashboard > Authentication > Users, busca tu usuario y haz clic en "Confirm email"

#### "Could not find user profile"
- **Causa**: El trigger no creó el perfil automáticamente
- **Solución**: Ejecuta este SQL reemplazando el UUID:

```sql
-- Primero obtén el ID del usuario de auth.users
SELECT id, email FROM auth.users WHERE email = 'admin@rednova.com';

-- Luego inserta manualmente (reemplaza el UUID)
INSERT INTO public.users (id, email, full_name, role)
VALUES (
  'uuid-que-obtuviste-arriba',
  'admin@rednova.com',
  'Administrador RedNova',
  'admin'
);
```

#### La aplicación no reconoce mi rol de admin
- Cierra sesión completamente
- Limpia las cookies del navegador (Ctrl+Shift+Del)
- Vuelve a iniciar sesión

---

## Usuarios de Prueba Sugeridos

### Usuario Admin
- **Email**: admin@rednova.com
- **Nombre**: Admin RedNova
- **Rol**: admin
- **Acceso**: Panel de TI (/it)

### Usuario Regular
- **Email**: usuario@rednova.com
- **Nombre**: Usuario Test
- **Rol**: user
- **Acceso**: Portal de Usuario (/user)

---

## Verificación Final

Para verificar que todo funciona:

```sql
-- Este query debe mostrar al menos un usuario con role = 'admin'
SELECT email, role, full_name 
FROM public.users 
WHERE role = 'admin';
```

Si el query devuelve resultados, ¡ya tienes un admin configurado! 🎉
